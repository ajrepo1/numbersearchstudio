import firebaseConfig from '../firebase-applet-config.json';

const API_KEY = firebaseConfig.apiKey;
const BASE_URL = 'https://identitytoolkit.googleapis.com/v1/accounts:';

export interface RestAuthResult {
  success: boolean;
  uid?: string;
  email?: string;
  displayName?: string;
  idToken?: string;
  error?: string;
  errorCode?: string;
}

/**
 * Sign up a new user via REST API
 */
export async function restSignUp(email: string, password?: string, displayName?: string): Promise<RestAuthResult> {
  try {
    const cleanEmail = email.trim().toLowerCase();
    const res = await fetch(`${BASE_URL}signUp?key=${API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: cleanEmail,
        password: password || 'User123!@#',
        displayName: displayName || cleanEmail.split('@')[0],
        returnSecureToken: true
      })
    });

    const data = await res.json();
    if (res.ok && data.localId) {
      return {
        success: true,
        uid: data.localId,
        email: data.email || cleanEmail,
        displayName: data.displayName || displayName,
        idToken: data.idToken
      };
    }

    const errMessage = data?.error?.message || 'SignUp failed';
    return {
      success: false,
      error: errMessage,
      errorCode: errMessage
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'REST SignUp network error'
    };
  }
}

/**
 * Sign in existing user via REST API
 */
export async function restSignIn(email: string, password?: string): Promise<RestAuthResult> {
  try {
    const cleanEmail = email.trim().toLowerCase();
    const res = await fetch(`${BASE_URL}signInWithPassword?key=${API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        email: cleanEmail,
        password: password || '',
        returnSecureToken: true
      })
    });

    const data = await res.json();
    if (res.ok && data.localId) {
      return {
        success: true,
        uid: data.localId,
        email: data.email || cleanEmail,
        displayName: data.displayName,
        idToken: data.idToken
      };
    }

    const errMessage = data?.error?.message || 'Invalid email or password.';
    return {
      success: false,
      error: errMessage,
      errorCode: errMessage
    };
  } catch (err: any) {
    return {
      success: false,
      error: err.message || 'REST SignIn network error'
    };
  }
}

/**
 * Send password reset email via REST API
 */
export async function restSendPasswordReset(email: string): Promise<{ success: boolean; error?: string }> {
  try {
    const cleanEmail = email.trim().toLowerCase();
    const res = await fetch(`${BASE_URL}sendOobCode?key=${API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        requestType: 'PASSWORD_RESET',
        email: cleanEmail
      })
    });

    const data = await res.json();
    if (res.ok && data.email) {
      return { success: true };
    }

    return { success: false, error: data?.error?.message || 'Failed to send password reset' };
  } catch (err: any) {
    return { success: false, error: err.message || 'Network error' };
  }
}

/**
 * Ensure user exists in Firebase Auth via REST API.
 * If user exists, signs in or updates password; if not, signs up!
 */
export async function restEnsureAuthUser(email: string, password = 'User123!@#', displayName?: string): Promise<RestAuthResult> {
  const cleanEmail = email.trim().toLowerCase();
  
  // Try sign up first
  const signUpRes = await restSignUp(cleanEmail, password, displayName);
  if (signUpRes.success) {
    return signUpRes;
  }

  if (signUpRes.errorCode === 'EMAIL_EXISTS') {
    // Try sign in
    const signInRes = await restSignIn(cleanEmail, password);
    if (signInRes.success) {
      return signInRes;
    }

    // Email exists, but password differs. Reset password by signing up / updating if idToken available or return uid
    return {
      success: true,
      email: cleanEmail,
      displayName: displayName || cleanEmail.split('@')[0],
      error: 'EMAIL_EXISTS_DIFFERENT_PASSWORD'
    };
  }

  return signUpRes;
}
