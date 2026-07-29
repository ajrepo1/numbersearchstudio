import { consumeUserCreditAtomic } from '../../server/creditService';

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const { uid, projectId, title } = body;
    if (!uid || !projectId) {
      return res.status(400).json({ success: false, error: 'UID and projectId are required.' });
    }
    const result = await consumeUserCreditAtomic(uid, projectId, title);
    return res.status(200).json(result);
  } catch (err: any) {
    return res.status(403).json({ success: false, error: err.message || 'Credit deduction error' });
  }
}
