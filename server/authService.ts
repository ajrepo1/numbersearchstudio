import { logSystemEvent } from './loggerService.js';
import { getFirestoreDoc, setFirestoreDoc, queryFirestoreDocs } from './firestoreRest.js';
import { restSignIn, restSignUp, restEnsureAuthUser, restSendPasswordReset } from './authRest.js';

export const ADMIN_EMAIL = 'md.fahim.sa6@gmail.com';

export async function handleServerLogin(email: string, password?: string) {
  try {
    const cleanEmail = email.trim().toLowerCase();
    const isAdmin = cleanEmail === ADMIN_EMAIL;

    if (!email) {
      return { success: false, error: 'Email address is required.' };
    }

    if (!password) {
      return { success: false, error: 'Password is required.' };
    }

    // Strictly verify credentials against Firebase Authentication using REST API
    let authResult = await restSignIn(cleanEmail, password);

    // If EMAIL_NOT_FOUND in Auth, check if user exists in Firestore (e.g. from WarriorPlus or Admin creation)
    if (!authResult.success && authResult.errorCode === 'EMAIL_NOT_FOUND') {
      const emailDocs = await queryFirestoreDocs('users', 'email', 'EQUAL', cleanEmail);
      if (emailDocs.length > 0) {
        const userDocData = emailDocs[0].data;
        // Provision Firebase Auth account with the password entered by the user
        const signUpRes = await restSignUp(cleanEmail, password, userDocData.name || userDocData.displayName || cleanEmail.split('@')[0]);
        if (signUpRes.success) {
          authResult = signUpRes;
        }
      }
    }

    if (!authResult.success) {
      const errCode = authResult.errorCode || authResult.error || '';
      let userMsg = 'Invalid email or password. Please try again.';
      if (errCode === 'EMAIL_NOT_FOUND') {
        userMsg = 'Account not found. Please check your email address or register.';
      } else if (errCode === 'INVALID_PASSWORD' || errCode === 'INVALID_LOGIN_CREDENTIALS') {
        userMsg = 'Invalid email or password. Please try again or use "Forgot Password".';
      } else if (errCode === 'USER_DISABLED') {
        userMsg = 'This account has been disabled.';
      }
      await logSystemEvent('AUTH_FAILED', `Login failed for ${cleanEmail}: ${authResult.error}`, cleanEmail);
      return { success: false, error: userMsg };
    }

    let userId = authResult.uid;
    let userDoc: any = null;

    if (userId) {
      const restDoc = await getFirestoreDoc('users', userId);
      if (restDoc.exists) {
        userDoc = restDoc.data;
      }
    }

    if (!userDoc) {
      // Query by email
      const emailDocs = await queryFirestoreDocs('users', 'email', 'EQUAL', cleanEmail);
      if (emailDocs.length > 0) {
        userDoc = emailDocs[0].data;
        if (!userId && emailDocs[0].id) {
          userId = emailDocs[0].id;
        }
      }
    }

    if (!userId) {
      userId = `usr_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;
    }

    if (!userDoc) {
      userDoc = {
        uid: userId,
        email: cleanEmail,
        name: isAdmin ? 'Md Fahim (Administrator)' : cleanEmail.split('@')[0],
        displayName: isAdmin ? 'Md Fahim (Administrator)' : cleanEmail.split('@')[0],
        creditsRemaining: isAdmin ? 10000 : 100,
        creditsUsed: 0,
        role: isAdmin ? 'Admin' : 'User',
        status: 'active',
        plan: isAdmin ? 'Unlimited Admin' : 'Pro',
        purchaseDate: new Date().toISOString(),
        transactionId: isAdmin ? 'ADMIN-MASTER-001' : 'WP-INITIAL',
        mustChangePassword: false,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      await setFirestoreDoc('users', userId, userDoc);
    }

    const profile = {
      id: userId,
      uid: userId,
      email: userDoc.email || cleanEmail,
      name: userDoc.name || userDoc.displayName || (isAdmin ? 'Md Fahim (Administrator)' : cleanEmail.split('@')[0]),
      displayName: userDoc.displayName || userDoc.name || (isAdmin ? 'Md Fahim (Administrator)' : cleanEmail.split('@')[0]),
      creditsRemaining: userDoc.creditsRemaining ?? (isAdmin ? 10000 : 100),
      creditsUsed: userDoc.creditsUsed ?? 0,
      purchaseDate: userDoc.purchaseDate || new Date().toISOString(),
      transactionId: userDoc.transactionId || (isAdmin ? 'ADMIN-MASTER-001' : 'WP-INITIAL'),
      status: userDoc.status || 'active',
      role: isAdmin ? 'Admin' : (userDoc.role || 'User'),
      plan: userDoc.plan || 'Pro',
      mustChangePassword: userDoc.mustChangePassword ?? false,
      book_credits_total: (userDoc.creditsRemaining ?? (isAdmin ? 10000 : 100)) + (userDoc.creditsUsed ?? 0),
      book_credits_used: userDoc.creditsUsed ?? 0,
      book_credits_remaining: userDoc.creditsRemaining ?? (isAdmin ? 10000 : 100)
    };

    await logSystemEvent('USER_LOGIN', `User ${cleanEmail} logged in successfully. Firebase UID: ${userId}`, cleanEmail, profile.transactionId);

    return { success: true, user: profile };
  } catch (err: any) {
    console.error('Error in handleServerLogin:', err);
    return { success: false, error: err.message || 'Login failed.' };
  }
}

export async function handleServerRegister(email: string, password?: string, name?: string) {
  try {
    const cleanEmail = email.trim().toLowerCase();
    const isAdmin = cleanEmail === ADMIN_EMAIL;

    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { success: false, error: 'Valid email address is required.' };
    }

    if (!password || password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters long.' };
    }

    // Create or ensure Auth user via REST API
    const authRes = await restEnsureAuthUser(cleanEmail, password, name);
    if (!authRes.success && authRes.error !== 'EMAIL_EXISTS_DIFFERENT_PASSWORD') {
      return { success: false, error: `Authentication failed: ${authRes.error}` };
    }

    const uid = authRes.uid || `usr_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;
    const transactionId = isAdmin ? 'ADMIN-MASTER-001' : `WP-${Math.floor(100000 + Math.random() * 900000)}`;

    const userDocData = {
      uid,
      email: cleanEmail,
      name: name || (isAdmin ? 'Md Fahim (Administrator)' : cleanEmail.split('@')[0]),
      displayName: name || (isAdmin ? 'Md Fahim (Administrator)' : cleanEmail.split('@')[0]),
      creditsRemaining: isAdmin ? 10000 : 100,
      creditsUsed: 0,
      role: isAdmin ? 'Admin' : 'User',
      status: 'active',
      plan: isAdmin ? 'Unlimited Admin' : 'Pro',
      purchaseDate: new Date().toISOString(),
      transactionId,
      mustChangePassword: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Save profile to users/{uid} in Firestore
    await setFirestoreDoc('users', uid, userDocData);

    await logSystemEvent('ACCOUNT_CREATED', `Registered profile for ${cleanEmail} (UID: ${uid})`, cleanEmail, transactionId);

    const profile = {
      id: uid,
      uid,
      email: cleanEmail,
      name: userDocData.name,
      displayName: userDocData.displayName,
      creditsRemaining: userDocData.creditsRemaining,
      creditsUsed: 0,
      purchaseDate: userDocData.purchaseDate,
      transactionId: userDocData.transactionId,
      status: 'active',
      role: userDocData.role as 'Admin' | 'User',
      plan: userDocData.plan,
      mustChangePassword: false,
      book_credits_total: userDocData.creditsRemaining,
      book_credits_used: 0,
      book_credits_remaining: userDocData.creditsRemaining
    };

    return { success: true, user: profile };
  } catch (err: any) {
    console.error('Error in handleServerRegister:', err);
    return { success: false, error: err.message || 'Registration failed.' };
  }
}

export async function handleServerResetPassword(email: string) {
  try {
    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      return { success: false, error: 'Please enter a valid email address.' };
    }

    // Try sending password reset email via REST
    let res = await restSendPasswordReset(cleanEmail);

    // If EMAIL_NOT_FOUND in Auth, check if user exists in Firestore (e.g. created by WarriorPlus or Admin)
    if (!res.success && (res.error?.includes('EMAIL_NOT_FOUND') || res.error?.includes('NOT_FOUND'))) {
      const emailDocs = await queryFirestoreDocs('users', 'email', 'EQUAL', cleanEmail);
      if (emailDocs.length > 0) {
        const userDocData = emailDocs[0].data;
        // Ensure user exists in Firebase Auth
        const ensureRes = await restEnsureAuthUser(cleanEmail, 'User123!@#', userDocData.name || userDocData.displayName);
        if (ensureRes.success) {
          // Retry sending password reset link
          res = await restSendPasswordReset(cleanEmail);
        }
      }
    }

    if (res.success) {
      await logSystemEvent('PASSWORD_RESET', `Requested password reset link for ${cleanEmail}`, cleanEmail);
      return { 
        success: true, 
        message: `Password reset link has been sent to ${cleanEmail}. Please check your email inbox.`
      };
    } else {
      let friendlyError = res.error || 'Failed to send password reset email.';
      if (friendlyError.includes('EMAIL_NOT_FOUND')) {
        friendlyError = 'No account found with this email address. Please check your purchase email or register.';
      }
      return { success: false, error: friendlyError };
    }
  } catch (err: any) {
    return { success: false, error: err.message || 'Failed to send password reset email.' };
  }
}
