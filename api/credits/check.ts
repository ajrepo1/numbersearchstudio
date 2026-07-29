import { checkUserCredits } from '../../server/creditService';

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
    const { uid, projectId } = body;
    const result = await checkUserCredits(uid, projectId);
    return res.status(200).json(result);
  } catch (err: any) {
    return res.status(500).json({ allowed: false, message: err.message || 'Server error' });
  }
}
