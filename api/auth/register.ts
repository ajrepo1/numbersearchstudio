import { handleServerRegister } from '../../server/authService';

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
    const { email, password, name } = body;
    if (!email) {
      return res.status(400).json({ error: 'Email is required.' });
    }
    const result = await handleServerRegister(email, password, name);
    if (result.success) {
      return res.status(200).json(result);
    } else {
      return res.status(400).json({ error: result.error });
    }
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Server error' });
  }
}
