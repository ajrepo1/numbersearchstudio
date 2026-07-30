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

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, HEAD');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, WP_SECURITY_KEY');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'GET' || req.method === 'HEAD') {
    return res.status(200).json({
      success: true,
      message: 'WarriorPlus & Universal Webhook Endpoint Active & Ready'
    });
  }

  try {
    const body = parseBody(req);
    const { handleWebhookAction } = await import('../controllers/webhookController.js');
    const result = await handleWebhookAction(req, body);

    return res.status(200).json({
      success: true,
      data: result,
      message: result.message || 'Webhook processed successfully'
    });
  } catch (err: any) {
    console.error('Error in /api/webhooks handler:', err);
    return res.status(200).json({
      success: false,
      message: err.message || 'Webhook error logged'
    });
  }
}
