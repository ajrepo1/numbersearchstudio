import { sendSuccess, sendError } from '../utils/responses.js';
import { handleAuthAction } from '../controllers/authController.js';
import { handleProjectAction } from '../controllers/projectController.js';
import { handleCreditAction } from '../controllers/creditController.js';
import { handleGenerationAction } from '../controllers/generationController.js';
import { handleDashboardAction } from '../controllers/dashboardController.js';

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

function resolveAction(req: any, body: any): string {
  if (req.query && req.query.action) return String(req.query.action).toLowerCase();
  if (body && body.action) return String(body.action).toLowerCase();

  // Route fallback based on pathname if hit directly or rewritten
  const rawUrl = req.url || '';
  const pathname = rawUrl.split('?')[0];
  const parts = pathname.split('/').filter(Boolean);

  if (parts.length >= 2) {
    const lastPart = parts[parts.length - 1].toLowerCase();
    if (lastPart !== 'index' && lastPart !== 'api') {
      return lastPart;
    }
  }
  return 'dashboard';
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
    const action = resolveAction(req, body);

    let resultData: any;

    // Dispatch to corresponding controller
    if (['login', 'logout', 'register', 'forgot-password', 'reset-password', 'change-password', 'profile'].includes(action)) {
      resultData = await handleAuthAction(action, req, body);
    } else if (['projects', 'download'].includes(action)) {
      resultData = await handleProjectAction(action, req, body);
    } else if (['credits', 'check', 'check-credits', 'consume', 'consume-credits'].includes(action)) {
      resultData = await handleCreditAction(action, req, body);
    } else if (['generate'].includes(action)) {
      resultData = await handleGenerationAction(action, req, body);
    } else if (['dashboard', 'health'].includes(action)) {
      resultData = await handleDashboardAction(action, req, body);
    } else {
      // Default to health or dashboard if unknown
      resultData = await handleDashboardAction('health', req, body);
    }

    return sendSuccess(res, resultData);
  } catch (err: any) {
    console.error('Error in /api/index handler:', err);
    return sendError(res, err.message || 'Internal server error', 400);
  }
}
