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
    const logsSnap = await adminDb.collection('systemLogs').orderBy('timestamp', 'desc').limit(50).get();
    const logs: any[] = [];
    logsSnap.forEach((doc) => logs.push({ id: doc.id, ...doc.data() }));
    return res.status(200).json({ logs });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Server error' });
  }
}
