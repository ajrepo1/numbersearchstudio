import { createAdminCustomToken } from '../../server/adminService';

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
    const result = await createAdminCustomToken();
    if (result.success) {
      return res.status(200).json({ success: true, token: result.token });
    } else {
      return res.status(500).json({ error: result.error });
    }
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Server error' });
  }
}
