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
    const txSnap = await adminDb.collection('transactions').limit(100).get();
    const transactions: any[] = [];
    txSnap.forEach((doc) => transactions.push({ id: doc.id, ...doc.data() }));
    transactions.sort((a, b) => new Date(b.purchaseDate || 0).getTime() - new Date(a.purchaseDate || 0).getTime());
    return res.status(200).json({ transactions });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Server error' });
  }
}
