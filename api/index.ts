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

function resolveAction(req: any, body: any): string {
  if (req.query && req.query.action) return String(req.query.action).toLowerCase();
  if (body && body.action) return String(body.action).toLowerCase();

  const rawUrl = req.url || '';
  const pathname = rawUrl.split('?')[0];
  const parts = pathname.split('/').filter(Boolean);

  if (parts.length >= 2) {
    const lastPart = parts[parts.length - 1].toLowerCase();
    if (lastPart !== 'index' && lastPart !== 'api') {
      return lastPart;
    }
  }
  return 'health';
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

    // Health check action executes instantly with zero external dependencies or imports
    if (action === 'health') {
      res.setHeader('Content-Type', 'application/json');
      const isFirebaseConfigured = Boolean(process.env.FIREBASE_PROJECT_ID || process.env.GCP_PROJECT) &&
                                   Boolean(process.env.FIREBASE_CLIENT_EMAIL) &&
                                   Boolean(process.env.FIREBASE_PRIVATE_KEY);
      return res.status(200).json({
        success: true,
        status: 'healthy',
        api: true,
        version: '2.0.0-serverless',
        timestamp: new Date().toISOString(),
        firebaseAdminConfigured: isFirebaseConfigured,
        env: {
          firebaseProjectIdConfigured: Boolean(process.env.FIREBASE_PROJECT_ID || process.env.GCP_PROJECT),
          firebaseClientEmailConfigured: Boolean(process.env.FIREBASE_CLIENT_EMAIL),
          firebasePrivateKeyConfigured: Boolean(process.env.FIREBASE_PRIVATE_KEY)
        }
      });
    }

    // Lazy load corresponding controllers dynamically on request
    let resultData: any;

    if (['login', 'logout', 'register', 'forgot-password', 'reset-password', 'change-password', 'profile'].includes(action)) {
      const { handleAuthAction } = await import('../controllers/authController.js');
      resultData = await handleAuthAction(action, req, body);
      if (resultData && resultData.success === false) {
        const statusCode = action === 'login' ? 401 : 400;
        return res.status(statusCode).json({
          success: false,
          message: resultData.error || resultData.message || 'Authentication failed',
          error: resultData.error || resultData.message || 'Authentication failed'
        });
      }
    } else if (['projects', 'download'].includes(action)) {
      const { handleProjectAction } = await import('../controllers/projectController.js');
      resultData = await handleProjectAction(action, req, body);
    } else if (['credits', 'check', 'check-credits', 'consume', 'consume-credits'].includes(action)) {
      const { handleCreditAction } = await import('../controllers/creditController.js');
      resultData = await handleCreditAction(action, req, body);
    } else if (['generate'].includes(action)) {
      const { handleGenerationAction } = await import('../controllers/generationController.js');
      resultData = await handleGenerationAction(action, req, body);
    } else if (['dashboard'].includes(action)) {
      const { handleDashboardAction } = await import('../controllers/dashboardController.js');
      resultData = await handleDashboardAction(action, req, body);
    } else {
      const { handleDashboardAction } = await import('../controllers/dashboardController.js');
      resultData = await handleDashboardAction('health', req, body);
    }

    return sendSuccess(res, resultData);
  } catch (err: any) {
    console.error('Error in /api/index handler:', err);
    return sendError(res, err.message || 'Internal server error', 400);
  }
}
