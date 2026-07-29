import { processWarriorPlusWebhook } from '../../server/webhookService';

function getAppUrl(req: any): string {
  if (process.env.APP_URL) return process.env.APP_URL;
  const host = (req.headers && req.headers.host) || 'localhost:3000';
  const protocol = (req.headers && req.headers['x-forwarded-proto']) || 'https';
  return `${protocol}://${host}`;
}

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
    const appUrl = getAppUrl(req);
    const body = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const testEmail = body.email || `testbuyer_${Date.now()}@example.com`;
    const testName = body.name || 'Test WarriorPlus Buyer';
    const testTxnId = body.txnId || `WP-TEST-${Date.now()}`;

    const mockPayload = {
      WP_ACTION: 'sale',
      WP_BUYER_EMAIL: testEmail,
      WP_BUYER_NAME: testName,
      WP_TXN_ID: testTxnId,
      WP_ITEM_NAME: 'Number Search Studio Pro',
      WP_ITEM_PRICE: '17.00',
      WP_CURRENCY: 'USD'
    };

    const result = await processWarriorPlusWebhook(mockPayload, appUrl);

    return res.status(200).json({
      success: result.success,
      message: result.message,
      simulatedTransaction: {
        email: testEmail,
        name: testName,
        transactionId: testTxnId,
        creditsGranted: 100,
        status: 'active',
        appUrl
      },
      duplicate: result.duplicate
    });
  } catch (err: any) {
    console.error('Test WarriorPlus endpoint error:', err);
    return res.status(500).json({ success: false, error: err.message || 'Server error' });
  }
}
