import { adminAuth, adminDb } from './firebaseAdmin';
import { logSystemEvent } from './loggerService';
import { getFirestoreDoc, setFirestoreDoc, queryFirestoreDocs, listFirestoreDocs } from './firestoreRest';

export const ADMIN_EMAIL = 'md.fahim.sa6@gmail.com';
export const SPECIFIC_ADMIN_UID = 'hLq2zzXV9ESoLSHIat5ylhdG2wd2';
export const DEFAULT_ADMIN_PASSWORD = 'Admin123!@#';

export async function ensureAdminAccountExists() {
  try {
    let uid = SPECIFIC_ADMIN_UID;
    let foundUser = false;

    // 1. Try finding by specific UID
    try {
      const uByUid = await adminAuth.getUser(SPECIFIC_ADMIN_UID);
      uid = uByUid.uid;
      foundUser = true;
    } catch {
      // 2. Try finding by Email
      try {
        const uByEmail = await adminAuth.getUserByEmail(ADMIN_EMAIL);
        uid = uByEmail.uid;
        foundUser = true;
      } catch {
        foundUser = false;
      }
    }

    if (foundUser && uid) {
      // Set custom claims and verify email
      try {
        await adminAuth.setCustomUserClaims(uid, { role: 'Admin', admin: true });
        await adminAuth.updateUser(uid, { emailVerified: true, displayName: 'Md Fahim (Administrator)' });
      } catch (e) {
        console.warn('Set custom claims error:', e);
      }
    } else {
      // Create user if doesn't exist
      try {
        const newUser = await adminAuth.createUser({
          uid: SPECIFIC_ADMIN_UID,
          email: ADMIN_EMAIL,
          password: DEFAULT_ADMIN_PASSWORD,
          displayName: 'Md Fahim (Administrator)',
          emailVerified: true
        });
        uid = newUser.uid;
        await adminAuth.setCustomUserClaims(uid, { role: 'Admin', admin: true });
        await logSystemEvent('ACCOUNT_CREATED', `Creating Firebase user... Firebase UID: ${uid}`, ADMIN_EMAIL, 'ADMIN-INIT-001');
      } catch (createErr: any) {
        console.error('Failed to create admin auth user:', createErr.message);
        await logSystemEvent('ERROR', `Authentication failed for Admin ${ADMIN_EMAIL}: Identity Toolkit or Auth error. ${createErr.message}`, ADMIN_EMAIL, 'ADMIN-INIT-001');
        return; // STRICT RULE: Do not create Firestore-only fallback admin account if Auth fails
      }
    }

    // Update Firestore document at users/{uid} via firestoreRest
    const adminDocData = {
      uid: uid,
      email: ADMIN_EMAIL,
      name: 'Md Fahim (Administrator)',
      displayName: 'Md Fahim (Administrator)',
      status: 'active',
      role: 'Admin',
      creditsRemaining: 10000,
      creditsUsed: 0,
      plan: 'Unlimited Admin',
      purchaseDate: new Date().toISOString(),
      transactionId: 'ADMIN-MASTER-001',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    await setFirestoreDoc('users', uid, adminDocData);
    await logSystemEvent('ACCOUNT_CREATED', `Firestore profile created for ${ADMIN_EMAIL} (UID: ${uid})`, ADMIN_EMAIL, 'ADMIN-INIT-001');
  } catch (e: any) {
    console.warn('Error in ensureAdminAccountExists:', e.message);
  }
}

export async function setAdminPassword(newPassword: string) {
  try {
    const userRecord = await adminAuth.getUserByEmail(ADMIN_EMAIL);
    await adminAuth.updateUser(userRecord.uid, { password: newPassword });
    await logSystemEvent('PASSWORD_RESET', `Updated Admin password for ${ADMIN_EMAIL}`, ADMIN_EMAIL, 'ADMIN-RESET-001');
    return { success: true, message: 'Admin password updated successfully in Firebase Authentication!' };
  } catch (err: any) {
    console.warn('Error resetting admin password:', err);
    return { success: false, error: err.message };
  }
}

export async function ensureUserAccountExists(
  email: string, 
  password = 'User123!@#', 
  displayName = 'AJ Fahim', 
  credits = 100
) {
  try {
    const cleanEmail = email.trim().toLowerCase();
    let uid = '';

    try {
      const uRecord = await adminAuth.getUserByEmail(cleanEmail);
      uid = uRecord.uid;
      await adminAuth.updateUser(uid, {
        password,
        displayName,
        emailVerified: true
      });
    } catch {
      try {
        const newUser = await adminAuth.createUser({
          email: cleanEmail,
          password,
          displayName,
          emailVerified: true
        });
        uid = newUser.uid;
        await logSystemEvent('ACCOUNT_CREATED', `Creating Firebase user... Firebase UID: ${uid}`, cleanEmail);
      } catch (e: any) {
        console.error('Error creating user in Auth:', e.message);
        await logSystemEvent('ERROR', `Authentication failed for ${cleanEmail}: ${e.message}`, cleanEmail);
        return { success: false, error: `Authentication failed: ${e.message}` }; // STRICT RULE: NO FIRESTORE FALLBACK
      }
    }

    const userDocData = {
      uid,
      email: cleanEmail,
      name: displayName,
      displayName,
      status: 'active',
      role: cleanEmail === ADMIN_EMAIL ? 'Admin' : 'User',
      creditsRemaining: credits,
      creditsUsed: 0,
      plan: 'Pro',
      purchaseDate: new Date().toISOString(),
      transactionId: `WP-${Math.floor(100000 + Math.random() * 900000)}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Save strictly to users/{uid} via firestoreRest
    await setFirestoreDoc('users', uid, userDocData);
    await logSystemEvent('ACCOUNT_CREATED', `Firestore profile created for ${cleanEmail} (UID: ${uid})`, cleanEmail, userDocData.transactionId);
    return { success: true, email: cleanEmail, password, uid };
  } catch (e: any) {
    console.warn('Error in ensureUserAccountExists:', e);
    return { success: false, error: e.message };
  }
}

export async function createAdminCustomToken() {
  try {
    let uid = '';
    try {
      const userRecord = await adminAuth.getUserByEmail(ADMIN_EMAIL);
      uid = userRecord.uid;
    } catch {
      await ensureAdminAccountExists();
      const userRecord = await adminAuth.getUserByEmail(ADMIN_EMAIL);
      uid = userRecord.uid;
    }

    const token = await adminAuth.createCustomToken(uid);
    return { success: true, token };
  } catch (err: any) {
    console.warn('Error creating admin custom token:', err);
    return { success: false, error: err.message };
  }
}

export async function getUserSyncDiagnostics() {
  try {
    const authUsers: any[] = [];
    let authApiEnabled = true;
    let identityToolkitApiDisabled = false;
    let authApiError: string | null = null;
    let emailPasswordProviderEnabled = true;

    // Fetch all Firebase Auth users via Admin SDK
    try {
      let nextPageToken: string | undefined;
      do {
        const result = await adminAuth.listUsers(1000, nextPageToken);
        authUsers.push(...result.users);
        nextPageToken = result.pageToken;
      } while (nextPageToken);
    } catch (authErr: any) {
      console.warn('adminAuth.listUsers error:', authErr.message);
      authApiEnabled = false;
      authApiError = authErr.message || String(authErr);
      if (authApiError.includes('identitytoolkit') || authApiError.includes('API has not been used') || authApiError.includes('PERMISSION_DENIED')) {
        identityToolkitApiDisabled = true;
      }
    }

    // Fetch all Firestore documents in 'users' collection via firestoreRest
    let firestoreDocs: any[] = [];
    try {
      const restDocs = await listFirestoreDocs('users', 100);
      firestoreDocs = restDocs.map(d => ({
        docId: d.id,
        ...d.data
      }));
    } catch (fsErr: any) {
      console.warn('firestoreRest fetch users error:', fsErr.message);
    }

    // Maps for cross referencing
    const authByUid = new Map<string, any>();
    const authByEmail = new Map<string, any>();
    authUsers.forEach(u => {
      if (u.uid) authByUid.set(u.uid, u);
      if (u.email) authByEmail.set(u.email.toLowerCase(), u);
    });

    const firestoreByDocId = new Map<string, any>();
    const firestoreByEmail = new Map<string, any>();
    firestoreDocs.forEach(d => {
      firestoreByDocId.set(d.docId, d);
      if (d.email) firestoreByEmail.set(d.email.toLowerCase(), d);
    });

    const allEmails = new Set<string>();
    authUsers.forEach(u => { if (u.email) allEmails.add(u.email.toLowerCase()); });
    firestoreDocs.forEach(d => { if (d.email) allEmails.add(d.email.toLowerCase()); });

    const diagnostics: any[] = [];
    let syncedCount = 0;
    let syncErrorCount = 0;

    for (const email of allEmails) {
      const authUser = authByEmail.get(email);
      const fsDocByAuthUid = authUser ? firestoreByDocId.get(authUser.uid) : null;
      const fsDocByEmail = firestoreByEmail.get(email);

      const existsInAuth = !!authUser;
      const existsInFirestore = !!(fsDocByAuthUid || fsDocByEmail);

      let syncStatus = 'Synced';

      if (!authApiEnabled) {
        syncStatus = 'Identity Toolkit Unavailable';
        syncErrorCount++;
      } else if (!existsInAuth) {
        syncStatus = 'Missing Authentication User';
        syncErrorCount++;
      } else if (!existsInFirestore) {
        syncStatus = 'Missing Firestore Profile';
        syncErrorCount++;
      } else if (authUser && fsDocByEmail && !fsDocByAuthUid) {
        syncStatus = 'ID Mismatch';
        syncErrorCount++;
      } else {
        syncedCount++;
      }

      const effectiveDoc = fsDocByAuthUid || fsDocByEmail || {};

      diagnostics.push({
        email,
        uid: authUser?.uid || fsDocByEmail?.uid || fsDocByEmail?.docId || 'N/A',
        authUid: authUser?.uid || null,
        firestoreDocId: fsDocByAuthUid?.docId || fsDocByEmail?.docId || null,
        existsInAuth,
        existsInFirestore,
        credits: effectiveDoc.creditsRemaining ?? 100,
        status: effectiveDoc.status || 'active',
        role: effectiveDoc.role || (email === ADMIN_EMAIL ? 'Admin' : 'User'),
        syncStatus
      });
    }

    return {
      success: true,
      projectId: 'number-search-studio',
      authProjectId: 'number-search-studio',
      authInitialized: true,
      adminInitialized: true,
      authApiEnabled,
      identityToolkitApiDisabled,
      authApiError,
      identityToolkitEnableUrl: 'https://console.developers.google.com/apis/api/identitytoolkit.googleapis.com/overview?project=number-search-studio',
      emailPasswordProviderEnabled,
      totalAuthUsers: authUsers.length,
      totalFirestoreUsers: firestoreDocs.length,
      syncedUsersCount: syncedCount,
      syncErrorsCount: syncErrorCount,
      diagnostics
    };
  } catch (err: any) {
    console.error('Error in getUserSyncDiagnostics:', err);
    return {
      success: false,
      error: err.message,
      projectId: 'number-search-studio',
      authProjectId: 'number-search-studio',
      authInitialized: true,
      adminInitialized: true,
      authApiEnabled: false,
      identityToolkitApiDisabled: true,
      identityToolkitEnableUrl: 'https://console.developers.google.com/apis/api/identitytoolkit.googleapis.com/overview?project=number-search-studio',
      totalAuthUsers: 0,
      totalFirestoreUsers: 0,
      syncedUsersCount: 0,
      syncErrorsCount: 0,
      diagnostics: []
    };
  }
}

export async function repairUserSync() {
  try {
    const diag = await getUserSyncDiagnostics();
    if (!diag.success) {
      throw new Error(diag.error || 'Failed to fetch user sync diagnostics');
    }

    if (!diag.authApiEnabled || diag.identityToolkitApiDisabled) {
      return {
        success: false,
        error: 'Firebase Authentication is unavailable because the Identity Toolkit API is disabled in Google Cloud Console. Enable it at: https://console.developers.google.com/apis/api/identitytoolkit.googleapis.com/overview?project=number-search-studio'
      };
    }

    let repairedAuthCount = 0;
    let repairedFirestoreCount = 0;
    const errors: string[] = [];

    for (const item of diag.diagnostics) {
      const email = item.email.toLowerCase();

      // Case 1: Exists in Firestore but Missing in Firebase Auth
      if (!item.existsInAuth) {
        let fsData: any = item.firestoreDocId ? (await getFirestoreDoc('users', item.firestoreDocId)).data : null;
        if (!fsData) {
          const docs = await queryFirestoreDocs('users', 'email', 'EQUAL', email);
          if (docs.length > 0) fsData = docs[0].data;
        }

        const defaultPassword = 'User123!@#';
        const displayName = fsData?.name || fsData?.displayName || email.split('@')[0];
        let newUid = '';

        try {
          await logSystemEvent('ACCOUNT_CREATED', `Creating Firebase user...`, email);
          const newUser = await adminAuth.createUser({
            email,
            password: defaultPassword,
            displayName,
            emailVerified: true
          });
          newUid = newUser.uid;
          repairedAuthCount++;
          await logSystemEvent('ACCOUNT_CREATED', `Firebase UID: ${newUid}`, email);
        } catch (createErr: any) {
          try {
            const existingAuth = await adminAuth.getUserByEmail(email);
            newUid = existingAuth.uid;
          } catch {
            console.error('Could not create Auth user during repair:', createErr.message);
            await logSystemEvent('ERROR', `Authentication failed for ${email}: ${createErr.message}`, email);
            errors.push(`Failed to create Auth account for ${email}: ${createErr.message}`);
            continue; // STRICT RULE: Skip Firestore migration if Auth creation failed
          }
        }

        const profileData = {
          uid: newUid,
          email,
          name: displayName,
          displayName,
          status: fsData?.status || 'active',
          role: fsData?.role || (email === ADMIN_EMAIL ? 'Admin' : 'User'),
          creditsRemaining: fsData?.creditsRemaining ?? (email === ADMIN_EMAIL ? 10000 : 100),
          creditsUsed: fsData?.creditsUsed ?? 0,
          plan: fsData?.plan || 'Pro',
          purchaseDate: fsData?.purchaseDate || new Date().toISOString(),
          transactionId: fsData?.transactionId || `WP-${Math.floor(100000 + Math.random() * 900000)}`,
          mustChangePassword: false,
          createdAt: fsData?.createdAt || new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        await setFirestoreDoc('users', newUid, profileData);
        await logSystemEvent('ACCOUNT_CREATED', `Firestore profile created for ${email} (UID: ${newUid})`, email, profileData.transactionId);
      } 
      // Case 2: Exists in Auth, ensure Firestore profile at users/{authUid}
      else if (item.existsInAuth) {
        const authUid = item.authUid;
        let authUser: any = null;
        try {
          authUser = await adminAuth.getUser(authUid);
        } catch {
          // ignore
        }

        const fsDoc = await getFirestoreDoc('users', authUid);
        if (!fsDoc.exists) {
          let legacyData: any = null;
          if (item.firestoreDocId) {
            const legDoc = await getFirestoreDoc('users', item.firestoreDocId);
            if (legDoc.exists) legacyData = legDoc.data;
          }

          if (!legacyData) {
            const emailDocs = await queryFirestoreDocs('users', 'email', 'EQUAL', email);
            if (emailDocs.length > 0) legacyData = emailDocs[0].data;
          }

          const profileData = {
            uid: authUid,
            email,
            name: authUser?.displayName || legacyData?.name || email.split('@')[0],
            displayName: authUser?.displayName || legacyData?.name || email.split('@')[0],
            status: legacyData?.status || 'active',
            role: email === ADMIN_EMAIL ? 'Admin' : (legacyData?.role || 'User'),
            creditsRemaining: legacyData?.creditsRemaining ?? (email === ADMIN_EMAIL ? 10000 : 100),
            creditsUsed: legacyData?.creditsUsed ?? 0,
            plan: legacyData?.plan || 'Pro',
            purchaseDate: legacyData?.purchaseDate || new Date().toISOString(),
            transactionId: legacyData?.transactionId || (email === ADMIN_EMAIL ? 'ADMIN-MASTER-001' : `WP-${Math.floor(100000 + Math.random() * 900000)}`),
            mustChangePassword: false,
            createdAt: legacyData?.createdAt || new Date().toISOString(),
            updatedAt: new Date().toISOString()
          };

          await setFirestoreDoc('users', authUid, profileData);
          repairedFirestoreCount++;
          await logSystemEvent('ACCOUNT_CREATED', `Firestore profile created at users/${authUid} for ${email}`, email, profileData.transactionId);
        }
      }
    }

    const updatedDiag = await getUserSyncDiagnostics();
    return {
      success: true,
      message: `User sync repair processed. Repaired ${repairedAuthCount} Auth user(s) and ${repairedFirestoreCount} Firestore document(s).${errors.length ? ' Warnings: ' + errors.join('; ') : ''}`,
      repairedAuthCount,
      repairedFirestoreCount,
      diagnosticsResult: updatedDiag
    };
  } catch (err: any) {
    console.error('Error in repairUserSync:', err);
    return { success: false, error: err.message };
  }
}

export async function createNewUserByAdmin(data: { email: string; password?: string; displayName?: string; credits?: number; role?: string }) {
  try {
    const cleanEmail = data.email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { success: false, error: 'Valid email address is required.' };
    }

    const password = data.password || 'User123!@#';
    const displayName = data.displayName || cleanEmail.split('@')[0];
    const credits = data.credits ?? 100;
    const role = data.role || (cleanEmail === ADMIN_EMAIL ? 'Admin' : 'User');

    let uid = '';
    let isNewAuth = false;

    try {
      const existingUser = await adminAuth.getUserByEmail(cleanEmail);
      uid = existingUser.uid;
      if (password) {
        await adminAuth.updateUser(uid, { password, displayName, emailVerified: true });
      }
    } catch (err: any) {
      if (err.code === 'auth/user-not-found') {
        try {
          await logSystemEvent('ACCOUNT_CREATED', `Creating Firebase user...`, cleanEmail);
          const newUser = await adminAuth.createUser({
            email: cleanEmail,
            password,
            displayName,
            emailVerified: true
          });
          uid = newUser.uid;
          isNewAuth = true;
          await logSystemEvent('ACCOUNT_CREATED', `Firebase UID: ${uid}`, cleanEmail);
        } catch (createErr: any) {
          console.error('adminAuth.createUser error in admin:', createErr.message);
          await logSystemEvent('ERROR', `Authentication failed: ${createErr.message}`, cleanEmail);
          return { success: false, error: `Failed to create Firebase Authentication user: ${createErr.message}` }; // STRICT RULE: NO FALLBACK
        }
      } else {
        console.error('adminAuth.getUserByEmail error in admin:', err.message);
        await logSystemEvent('ERROR', `Authentication failed: ${err.message}`, cleanEmail);
        return { success: false, error: `Firebase Authentication error: ${err.message}` };
      }
    }

    if (role === 'Admin') {
      try {
        await adminAuth.setCustomUserClaims(uid, { role: 'Admin', admin: true });
      } catch (e) {
        console.warn('Set custom claim error:', e);
      }
    }

    const transactionId = role === 'Admin' ? 'ADMIN-MASTER-001' : `WP-${Math.floor(100000 + Math.random() * 900000)}`;
    const userDocData = {
      uid,
      email: cleanEmail,
      name: displayName,
      displayName,
      status: 'active',
      role,
      creditsRemaining: credits,
      creditsUsed: 0,
      plan: role === 'Admin' ? 'Unlimited Admin' : 'Pro',
      purchaseDate: new Date().toISOString(),
      transactionId,
      mustChangePassword: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // STRICTLY write to users/{uid} where document ID equals Firebase UID via firestoreRest
    await setFirestoreDoc('users', uid, userDocData);
    await logSystemEvent('ACCOUNT_CREATED', `Firestore profile created for ${cleanEmail} (UID: ${uid})`, cleanEmail, transactionId);

    return {
      success: true,
      user: {
        uid,
        email: cleanEmail,
        name: displayName,
        password,
        role,
        credits,
        status: 'active',
        isNewAuth
      },
      message: `Account created in both Firebase Auth and Firestore for ${cleanEmail} with UID: ${uid}`
    };
  } catch (err: any) {
    console.error('Error in createNewUserByAdmin:', err);
    return { success: false, error: err.message };
  }
}


