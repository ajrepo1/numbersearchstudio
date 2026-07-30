import { handleServerLogin, handleServerRegister, handleServerResetPassword } from '../server/authService.js';
import { adminAuth, getUserProfile } from '../services/firebase.js';

export async function handleAuthAction(action: string, req: any, body: any) {
  const email = body.email || req.query.email;
  const password = body.password || req.query.password;
  const name = body.name || req.query.name;
  const uid = body.uid || req.query.uid;

  switch (action) {
    case 'login': {
      if (!email) {
        return { success: false, error: 'Email is required.' };
      }
      const result = await handleServerLogin(email, password);
      if (!result.success) {
        return { success: false, error: result.error || 'Invalid email or password.' };
      }
      return result;
    }
    case 'logout': {
      return { message: 'Logged out successfully.' };
    }
    case 'register': {
      if (!email) throw new Error('Email is required.');
      const result = await handleServerRegister(email, password, name);
      if (!result.success) throw new Error(result.error || 'Registration failed.');
      return result;
    }
    case 'forgot-password':
    case 'reset-password': {
      if (!email) throw new Error('Email is required.');
      const result = await handleServerResetPassword(email);
      if (!result.success) throw new Error(result.error || 'Password reset failed.');
      return result;
    }
    case 'change-password': {
      const newPassword = body.newPassword || body.password;
      if (!uid && !email) throw new Error('UID or Email is required.');
      if (!newPassword || newPassword.length < 6) throw new Error('New password must be at least 6 characters.');
      
      let targetUid = uid;
      if (!targetUid && email) {
        const userRecord = await adminAuth.getUserByEmail(email);
        targetUid = userRecord.uid;
      }
      await adminAuth.updateUser(targetUid, { password: newPassword });
      return { message: 'Password updated successfully.' };
    }
    case 'profile': {
      if (!uid && !email) throw new Error('UID or Email is required.');
      let targetUid = uid;
      if (!targetUid && email) {
        const userRecord = await adminAuth.getUserByEmail(email);
        targetUid = userRecord.uid;
      }
      const profile = await getUserProfile(targetUid);
      return { profile };
    }
    default:
      throw new Error(`Unsupported auth action: ${action}`);
  }
}
