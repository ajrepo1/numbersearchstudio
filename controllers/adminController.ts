import { adminDb } from '../services/firebase.js';
import {
  setAdminPassword,
  getUserSyncDiagnostics,
  repairUserSync,
  createNewUserByAdmin,
  createAdminCustomToken
} from '../server/adminService.js';
import { processWarriorPlusWebhook } from '../services/warriorplus.js';
import { logSystemEvent } from '../server/loggerService.js';

function getAppUrl(req: any): string {
  if (process.env.APP_URL) return process.env.APP_URL;
  const host = (req.headers && req.headers.host) || 'localhost:3000';
  const protocol = (req.headers && req.headers['x-forwarded-proto']) || 'https';
  return `${protocol}://${host}`;
}

export async function handleAdminAction(action: string, req: any, body: any) {
  const queryStr = ((req.query?.q as string) || body.q || '').trim().toLowerCase();

  switch (action) {
    case 'list-users':
    case 'users': {
      const snap = await adminDb.collection('users').get();
      const usersList: any[] = [];
      snap.forEach((doc) => {
        const data = doc.data();
        const match =
          !queryStr ||
          (data.email && data.email.toLowerCase().includes(queryStr)) ||
          (data.name && data.name.toLowerCase().includes(queryStr)) ||
          (data.transactionId && data.transactionId.toLowerCase().includes(queryStr)) ||
          (doc.id && doc.id.toLowerCase().includes(queryStr));

        if (match) {
          usersList.push({ id: doc.id, ...data });
        }
      });
      return { users: usersList };
    }

    case 'grant-credits':
    case 'suspend-user':
    case 'activate-user':
    case 'user-action': {
      const userId = body.userId || body.id;
      const act = body.action || action;
      const amount = body.amount;

      if (!userId) throw new Error('userId is required.');

      const userRef = adminDb.collection('users').doc(userId);
      const userSnap = await userRef.get();
      if (!userSnap.exists) throw new Error('User not found.');

      const currentData = userSnap.data() || {};
      let newRemaining = currentData.creditsRemaining ?? 100;
      let newUsed = currentData.creditsUsed ?? 0;
      let newStatus = currentData.status ?? 'active';

      if (act === 'grant-credits' || act === 'ADD_CREDITS') {
        const qty = Number(amount) || 10;
        newRemaining += qty;
        await logSystemEvent('CREDIT_DEDUCTED', `Admin added +${qty} credits to ${currentData.email}`, currentData.email, currentData.transactionId);
      } else if (act === 'RESET_CREDITS') {
        newRemaining = 100;
        newUsed = 0;
        await logSystemEvent('CREDIT_DEDUCTED', `Admin reset credits for ${currentData.email} to 100`, currentData.email, currentData.transactionId);
      } else if (act === 'suspend-user' || act === 'SUSPEND') {
        newStatus = 'suspended';
        await logSystemEvent('REFUND', `Admin manually suspended account ${currentData.email}`, currentData.email, currentData.transactionId);
      } else if (act === 'activate-user' || act === 'REACTIVATE') {
        newStatus = 'active';
        await logSystemEvent('ACCOUNT_CREATED', `Admin reactivated account ${currentData.email}`, currentData.email, currentData.transactionId);
      }

      await userRef.update({
        creditsRemaining: newRemaining,
        creditsUsed: newUsed,
        status: newStatus,
        updatedAt: new Date().toISOString()
      });

      return {
        userId,
        email: currentData.email,
        creditsRemaining: newRemaining,
        creditsUsed: newUsed,
        status: newStatus
      };
    }

    case 'system-logs': {
      const logsSnap = await adminDb.collection('systemLogs').orderBy('timestamp', 'desc').limit(50).get();
      const logs: any[] = [];
      logsSnap.forEach((doc) => logs.push({ id: doc.id, ...doc.data() }));
      return { logs };
    }

    case 'transactions': {
      const txSnap = await adminDb.collection('transactions').limit(100).get();
      const transactions: any[] = [];
      txSnap.forEach((doc) => transactions.push({ id: doc.id, ...doc.data() }));
      transactions.sort((a, b) => new Date(b.purchaseDate || 0).getTime() - new Date(a.purchaseDate || 0).getTime());
      return { transactions };
    }

    case 'simulate-warriorplus':
    case 'test-warriorplus': {
      const appUrl = getAppUrl(req);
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
      return {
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
      };
    }

    case 'set-password': {
      const password = body.password;
      if (!password || password.length < 6) throw new Error('Password must be at least 6 characters.');
      const result = await setAdminPassword(password);
      if (!result.success) throw new Error(result.error);
      return { message: 'Admin password updated successfully.' };
    }

    case 'sync-diagnostics': {
      return await getUserSyncDiagnostics();
    }

    case 'repair-user-sync': {
      const result = await repairUserSync();
      if (!result.success) throw new Error(result.error);
      return result;
    }

    case 'create-user': {
      const result = await createNewUserByAdmin(body);
      if (!result.success) throw new Error(result.error);
      return result;
    }

    case 'generate-admin-token': {
      const result = await createAdminCustomToken();
      if (!result.success) throw new Error(result.error);
      return { token: result.token };
    }

    case 'settings': {
      if (req.method === 'POST') {
        await adminDb.collection('settings').doc('adminConfig').set(body, { merge: true });
        return { message: 'Settings updated' };
      }
      const settingsSnap = await adminDb.collection('settings').doc('adminConfig').get();
      return { settings: settingsSnap.data() || {} };
    }

    default:
      throw new Error(`Unsupported admin action: ${action}`);
  }
}
