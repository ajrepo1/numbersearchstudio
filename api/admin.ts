import { sendSuccess, sendError } from '../utils/responses.js';

function parseBody(req: any) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body);
    } catch (e) {
      return {};
    }
  }
  return req.body;
}

function resolveAdminAction(req: any, body: any): string {
  if (req.query && req.query.action) return String(req.query.action).toLowerCase();
  if (body && body.action) return String(body.action).toLowerCase();

  const rawUrl = req.url || '';
  const pathname = rawUrl.split('?')[0];
  const parts = pathname.split('/').filter(Boolean);

  if (parts.length >= 2) {
    const lastPart = parts[parts.length - 1].toLowerCase();
    if (lastPart !== 'admin' && lastPart !== 'api') {
      return lastPart;
    }
  }
  return 'list-users';
}

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const body = parseBody(req);
    const action = resolveAdminAction(req, body);

    const { handleAdminAction } = await import('../controllers/adminController.js');
    const resultData = await handleAdminAction(action, req, body);

    return sendSuccess(res, resultData);
  } catch (err: any) {
    console.error('Error in /api/admin handler:', err);
    return sendError(res, err.message || 'Admin operation failed', 400);
  }
}
