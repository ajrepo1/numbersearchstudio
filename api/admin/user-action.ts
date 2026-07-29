import { adminDb } from '../../server/firebaseAdmin';
import { logSystemEvent } from '../../server/loggerService';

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
    const { userId, action, amount } = body;

    if (!userId || !action) {
      return res.status(400).json({ error: 'userId and action are required.' });
    }

    const userRef = adminDb.collection('users').doc(userId);
    const userSnap = await userRef.get();

    if (!userSnap.exists) {
      return res.status(404).json({ error: 'User not found.' });
    }

    const currentData = userSnap.data() || {};
    let newRemaining = currentData.creditsRemaining ?? 100;
    let newUsed = currentData.creditsUsed ?? 0;
    let newStatus = currentData.status ?? 'active';

    if (action === 'ADD_CREDITS') {
      const qty = Number(amount) || 10;
      newRemaining += qty;
      await logSystemEvent('CREDIT_DEDUCTED', `Admin added +${qty} credits to ${currentData.email}`, currentData.email, currentData.transactionId);
    } else if (action === 'RESET_CREDITS') {
      newRemaining = 100;
      newUsed = 0;
      await logSystemEvent('CREDIT_DEDUCTED', `Admin reset credits for ${currentData.email} to 100`, currentData.email, currentData.transactionId);
    } else if (action === 'SUSPEND') {
      newStatus = 'suspended';
      await logSystemEvent('REFUND', `Admin manually suspended account ${currentData.email}`, currentData.email, currentData.transactionId);
    } else if (action === 'REACTIVATE') {
      newStatus = 'active';
      await logSystemEvent('ACCOUNT_CREATED', `Admin reactivated account ${currentData.email}`, currentData.email, currentData.transactionId);
    }

    await userRef.update({
      creditsRemaining: newRemaining,
      creditsUsed: newUsed,
      status: newStatus,
      updatedAt: new Date().toISOString()
    });

    return res.status(200).json({
      success: true,
      userId,
      email: currentData.email,
      creditsRemaining: newRemaining,
      creditsUsed: newUsed,
      status: newStatus
    });
  } catch (err: any) {
    return res.status(500).json({ error: err.message || 'Server error' });
  }
}
