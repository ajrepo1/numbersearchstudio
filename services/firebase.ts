import { adminDb, adminAuth } from '../server/firebaseAdmin.js';

export { adminDb, adminAuth };

export async function getUserProfile(uid: string) {
  const doc = await adminDb.collection('users').doc(uid).get();
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() };
}

export async function updateUserProfile(uid: string, data: Record<string, any>) {
  await adminDb.collection('users').doc(uid).update({
    ...data,
    updatedAt: new Date().toISOString()
  });
}
