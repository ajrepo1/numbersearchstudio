import { setAdminPassword } from '../../server/adminService';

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
    const { password } = body;
    if (!password || password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters long.' });
    }
    const result = await setAdminPassword(password);
    if (result.success) {
      return res.status(200).json({ success: true, message: 'Admin password updated successfully in Firebase Auth!' });
    } else {
      return res.status(500).json({ error: result.error });
    }
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Server error' });
  }
}
