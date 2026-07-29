import { processWarriorPlusWebhook } from '../services/warriorplus.js';
import { logError, logInfo } from '../utils/logger.js';

function getAppUrl(req: any): string {
  if (process.env.APP_URL) return process.env.APP_URL;
  const host = (req.headers && req.headers.host) || 'localhost:3000';
  const protocol = (req.headers && req.headers['x-forwarded-proto']) || 'https';
  return `${protocol}://${host}`;
}

export async function handleWebhookAction(req: any, body: any) {
  const query = req.query || {};
  const payload = { ...query, ...body };
  const appUrl = getAppUrl(req);

  // Check if WarriorPlus IPN / webhook
  if (payload.WP_ACTION || payload.WP_BUYER_EMAIL || payload.WP_SECURITY_KEY || req.headers['wp_security_key']) {
    try {
      const result = await processWarriorPlusWebhook(payload, appUrl);
      return {
        provider: 'warriorplus',
        action: payload.WP_ACTION || 'sale',
        status: 'processed',
        message: result.message || 'OK',
        duplicate: result.duplicate
      };
    } catch (err: any) {
      await logError('WARRIORPLUS_WEBHOOK_ERROR', err.message, err);
      return {
        provider: 'warriorplus',
        status: 'error',
        message: err.message
      };
    }
  }

  // Future Stripe support
  if (payload.type && payload.type.startsWith('payment_intent.')) {
    await logInfo('STRIPE_WEBHOOK', `Received Stripe event ${payload.type}`);
    return { provider: 'stripe', status: 'received' };
  }

  // Future Paddle support
  if (payload.event_type || payload.p_signature) {
    await logInfo('PADDLE_WEBHOOK', `Received Paddle event ${payload.event_type || 'event'}`);
    return { provider: 'paddle', status: 'received' };
  }

  // Generic / Default IPN handler
  await logInfo('GENERIC_WEBHOOK', 'Received generic webhook payload');
  return { provider: 'generic', status: 'active', message: 'Webhook received' };
}
