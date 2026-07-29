import { processWarriorPlusWebhook } from '../../server/webhookService';
import { logSystemEvent } from '../../server/loggerService';

function getAppUrl(req: any): string {
  if (process.env.APP_URL) return process.env.APP_URL;
  const host = (req.headers && req.headers.host) || 'localhost:3000';
  const protocol = (req.headers && req.headers['x-forwarded-proto']) || 'https';
  return `${protocol}://${host}`;
}

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS, HEAD');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization, WP_SECURITY_KEY');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method === 'GET' || req.method === 'HEAD') {
    return res.status(200).send('WarriorPlus IPN Webhook Endpoint Active & Ready');
  }

  try {
    const appUrl = getAppUrl(req);
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const payload = { ...req.query, ...body };
    const result = await processWarriorPlusWebhook(payload, appUrl);
    return res.status(200).send(result.message || 'OK');
  } catch (err: any) {
    console.error('Error processing WarriorPlus IPN webhook:', err);
    await logSystemEvent('ERROR', `Webhook error: ${err.message}`, undefined, undefined, { error: err.stack });
    return res.status(200).send('OK (Logged with error)');
  }
}
