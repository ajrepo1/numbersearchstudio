import { adminDb } from '../../server/firebaseAdmin';

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const queryStr = ((req.query?.q as string) || '').trim().toLowerCase();
    const usersRef = adminDb.collection('users');
    const snap = await usersRef.get();

    const usersList: any[] = [];
    snap.forEach((doc) => {
      const data = doc.data();
      const match =
        !queryStr ||
        (data.email && data.email.toLowerCase().includes(queryStr)) ||
        (data.name && data.name.toLowerCase().includes(queryStr)) ||
        (data.transactionId && data.transactionId.toLowerCase().includes(queryStr)) ||
        (doc.id && doc.id.toLowerCase().includes(queryStr));

      if (match) {
        usersList.push({ id: doc.id, ...data });
      }
    });

    return res.status(200).json({ users: usersList });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Server error' });
  }
}
