import { initializeApp, getApps } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import firebaseConfig from '../firebase-applet-config.json';

const app = getApps().length === 0 
  ? initializeApp({
      projectId: firebaseConfig.projectId
    })
  : getApps()[0];

export const adminAuth = getAuth(app);
let db: ReturnType<typeof getFirestore>;
try {
  if ((firebaseConfig as any).firestoreDatabaseId) {
    db = getFirestore(app, (firebaseConfig as any).firestoreDatabaseId);
  } else {
    db = getFirestore(app);
  }
} catch {
  db = getFirestore(app);
}

try {
  db.settings({ ignoreUndefinedProperties: true });
} catch {
  // settings already initialized
}

export const adminDb = db;

export function getAdminFirestore() {
  return adminDb;
}

export default app;
