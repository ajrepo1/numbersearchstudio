import { initializeApp, getApps, cert, App } from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import firebaseConfig from '../firebase-applet-config.json';

let adminAppInstance: App | null = null;
let adminAuthInstance: Auth | null = null;
let adminDbInstance: Firestore | null = null;

export function getFirebaseAdminApp(): App | null {
  if (adminAppInstance) return adminAppInstance;

  try {
    if (getApps().length > 0) {
      adminAppInstance = getApps()[0];
      return adminAppInstance;
    }

    const projectId = process.env.FIREBASE_PROJECT_ID || process.env.GCP_PROJECT || firebaseConfig.projectId;
    const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
    let rawPrivateKey = process.env.FIREBASE_PRIVATE_KEY;

    if (clientEmail && rawPrivateKey) {
      const privateKey = rawPrivateKey.replace(/\\n/g, '\n');
      adminAppInstance = initializeApp({
        credential: cert({ projectId, clientEmail, privateKey }),
        projectId
      });
    } else if (process.env.FIREBASE_SERVICE_ACCOUNT) {
      try {
        const sa = JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT);
        if (sa.private_key) sa.private_key = sa.private_key.replace(/\\n/g, '\n');
        adminAppInstance = initializeApp({
          credential: cert(sa),
          projectId: sa.project_id || projectId
        });
      } catch (e) {
        console.error('Failed to parse FIREBASE_SERVICE_ACCOUNT JSON:', e);
        adminAppInstance = initializeApp({ projectId });
      }
    } else {
      // Fallback initializing with projectId
      adminAppInstance = initializeApp({ projectId });
    }
    return adminAppInstance;
  } catch (err) {
    console.error('Error initializing Firebase Admin App:', err);
    return null;
  }
}

export function getAdminAuth(): Auth | null {
  if (adminAuthInstance) return adminAuthInstance;
  const app = getFirebaseAdminApp();
  if (!app) return null;
  try {
    adminAuthInstance = getAuth(app);
    return adminAuthInstance;
  } catch (err) {
    console.error('Error getting Firebase Admin Auth:', err);
    return null;
  }
}

export function getAdminDb(): Firestore | null {
  if (adminDbInstance) return adminDbInstance;
  const app = getFirebaseAdminApp();
  if (!app) return null;
  try {
    const dbId = (firebaseConfig as any).firestoreDatabaseId;
    if (dbId) {
      adminDbInstance = getFirestore(app, dbId);
    } else {
      adminDbInstance = getFirestore(app);
    }
    try {
      adminDbInstance.settings({ ignoreUndefinedProperties: true });
    } catch {
      // settings already initialized
    }
    return adminDbInstance;
  } catch (err) {
    console.error('Error getting Firebase Admin Firestore:', err);
    return null;
  }
}

// Proxies for adminAuth and adminDb to ensure backwards compatibility with direct imports
export const adminAuth = new Proxy({} as Auth, {
  get(_target, prop) {
    const auth = getAdminAuth();
    if (!auth) {
      throw new Error('Firebase Admin Auth is not configured or failed to initialize.');
    }
    const val = (auth as any)[prop];
    return typeof val === 'function' ? val.bind(auth) : val;
  }
});

export const adminDb = new Proxy({} as Firestore, {
  get(_target, prop) {
    const db = getAdminDb();
    if (!db) {
      throw new Error('Firebase Admin Firestore is not configured or failed to initialize.');
    }
    const val = (db as any)[prop];
    return typeof val === 'function' ? val.bind(db) : val;
  }
});

export function isFirebaseAdminConfigured(): boolean {
  return Boolean(process.env.FIREBASE_PROJECT_ID || process.env.GCP_PROJECT) &&
         Boolean(process.env.FIREBASE_CLIENT_EMAIL) &&
         Boolean(process.env.FIREBASE_PRIVATE_KEY);
}

export function getAdminFirestore() {
  return adminDb;
}

export default getFirebaseAdminApp;
