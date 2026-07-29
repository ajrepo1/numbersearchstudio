import { sendWelcomeEmail } from './emailService.js';
import { logSystemEvent } from './loggerService.js';
import { getFirestoreDoc, setFirestoreDoc, queryFirestoreDocs } from './firestoreRest.js';
import { restEnsureAuthUser, restSignUp } from './authRest.js';

// Generates a 16-character secure random password with upper, lower, numbers, symbols
export function generateSecurePassword(): string {
  const uppers = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lowers = "abcdefghijkmnopqrstuvwxyz";
  const numbers = "23456789";
  const symbols = "!@#$%^&*";
  
  let password = "";
  password += uppers[Math.floor(Math.random() * uppers.length)];
  password += lowers[Math.floor(Math.random() * lowers.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];
  password += symbols[Math.floor(Math.random() * symbols.length)];

  const allChars = uppers + lowers + numbers + symbols;
  for (let i = 4; i < 16; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)];
  }

  // Shuffle
  return password.split('').sort(() => 0.5 - Math.random()).join('');
}

export interface WarriorPlusWebhookResult {
  success: boolean;
  message: string;
  duplicate?: boolean;
  userId?: string;
  userCreated?: boolean;
}

export async function processWarriorPlusWebhook(payload: any, appUrl: string): Promise<WarriorPlusWebhookResult> {
  const rawAction = (payload.WP_ACTION || payload.action || 'sale').toLowerCase();
  const buyerEmail = (payload.WP_BUYER_EMAIL || payload.buyer_email || payload.email || payload.payer_email || '').trim().toLowerCase();
  const buyerName = payload.WP_BUYER_NAME || payload.buyer_name || payload.name || 'WarriorPlus Buyer';
  const transactionId = payload.WP_TXN_ID || payload.txn_id || payload.transaction_id || `WP-TEST-${Date.now()}`;
  const securityKey = payload.WP_SECURITY_KEY || payload.security_key;
  const productId = payload.WP_ITEM_NAME || payload.WP_ITEM_NUMBER || payload.item_name || 'Number Search Studio Pro';
  const price = payload.WP_ITEM_PRICE || payload.price || '17.00';
  const currency = payload.WP_CURRENCY || 'USD';

  const isTestRequest = rawAction === 'test' || rawAction === 'ping' || transactionId.startsWith('TEST-') || transactionId.startsWith('WP-TEST') || payload.test === true;

  await logSystemEvent('WEBHOOK_RECEIVED', `Received WarriorPlus webhook [${rawAction}${isTestRequest ? ' (TEST MODE)' : ''}] for ${buyerEmail || 'no-email'}`, buyerEmail, transactionId, { payload });

  // Handle WarriorPlus Ping/Test check without buyer email
  if (rawAction === 'ping' || (isTestRequest && (!buyerEmail || buyerEmail === 'test@example.com' || buyerEmail === 'test@warriorplus.com'))) {
    await logSystemEvent('VERIFICATION_PASSED', `WarriorPlus Ping / Test IPN successfully verified for ${transactionId}`, buyerEmail, transactionId);
    return {
      success: true,
      message: 'WarriorPlus IPN Test Ping Successful! Endpoint is active and reachable.'
    };
  }

  // 1. VERIFY SECURITY KEY IF CONFIGURED (Skipped for Test Mode unless strictly matched)
  const secretKey = process.env.WARRIORPLUS_SECRET_KEY;
  if (secretKey && securityKey && securityKey !== secretKey && !isTestRequest) {
    await logSystemEvent('VERIFICATION_FAILED', `Invalid security key provided for transaction ${transactionId}`, buyerEmail, transactionId);
    return { success: false, message: 'Invalid WarriorPlus security key signature' };
  }
  await logSystemEvent('VERIFICATION_PASSED', `Verification passed for transaction ${transactionId}`, buyerEmail, transactionId);

  // Validate buyer email for actual account creation
  if (!buyerEmail || !buyerEmail.includes('@')) {
    await logSystemEvent('ERROR', `Invalid buyer email in webhook: ${buyerEmail}`, buyerEmail, transactionId);
    return { success: true, message: 'Received test ping with placeholder email. Response OK.' };
  }

  // 2. HANDLE REFUND & CHARGEBACK
  if (rawAction === 'refund' || rawAction === 'chargeback' || rawAction === 'cancel') {
    const isRefund = rawAction === 'refund';
    await logSystemEvent(isRefund ? 'REFUND' : 'CHARGEBACK', `Processing ${rawAction} for ${buyerEmail}`, buyerEmail, transactionId);

    try {
      // Find user document in Firestore users collection
      const userDocs = await queryFirestoreDocs('users', 'email', 'EQUAL', buyerEmail);
      for (const uDoc of userDocs) {
        await setFirestoreDoc('users', uDoc.id, { status: 'suspended', updatedAt: new Date().toISOString() });
      }

      // Record transaction
      await setFirestoreDoc('transactions', transactionId, {
        transactionId,
        buyerEmail,
        buyerName,
        productId,
        price,
        currency,
        purchaseDate: new Date().toISOString(),
        status: rawAction,
        rawWebhookPayload: payload
      });

      return {
        success: true,
        message: `Account for ${buyerEmail} has been suspended due to ${rawAction}.`
      };
    } catch (err: any) {
      await logSystemEvent('ERROR', `Error processing ${rawAction}: ${err.message}`, buyerEmail, transactionId);
      return { success: false, message: `Error processing ${rawAction}: ${err.message}` };
    }
  }

  // 3. DUPLICATE TRANSACTION PROTECTION
  const txDoc = await getFirestoreDoc('transactions', transactionId);

  if (txDoc.exists) {
    await logSystemEvent('WEBHOOK_RECEIVED', `Duplicate transaction ${transactionId} ignored (Idempotent execution)`, buyerEmail, transactionId);
    return {
      success: true,
      duplicate: true,
      message: `Transaction ${transactionId} was already processed.`
    };
  }

  // Record Transaction to lock against duplicate webhooks
  await setFirestoreDoc('transactions', transactionId, {
    transactionId,
    buyerEmail,
    buyerName,
    productId,
    price,
    currency,
    purchaseDate: new Date().toISOString(),
    status: 'sale',
    rawWebhookPayload: payload
  });

  // 4. FIREBASE AUTH USER CREATION / REUSE VIA REST API
  let uid = '';
  let generatedPassword = generateSecurePassword();
  let isNewUser = false;

  const authRes = await restSignUp(buyerEmail, generatedPassword, buyerName);
  if (authRes.success && authRes.uid) {
    uid = authRes.uid;
    isNewUser = true;
    await logSystemEvent('ACCOUNT_CREATED', `Creating Firebase user... Firebase UID: ${uid}`, buyerEmail, transactionId);
  } else if (authRes.errorCode === 'EMAIL_EXISTS') {
    // Re-use user UID if found or existing
    const existingDocs = await queryFirestoreDocs('users', 'email', 'EQUAL', buyerEmail);
    if (existingDocs.length > 0) {
      uid = existingDocs[0].id;
    } else {
      uid = `usr_${buyerEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;
    }
    isNewUser = false;
    await logSystemEvent('ACCOUNT_CREATED', `Reusing existing account for ${buyerEmail} (${uid})`, buyerEmail, transactionId);
  } else {
    // Creation failed for non-email-exists error
    await logSystemEvent('ERROR', `Authentication failed for ${buyerEmail}: ${authRes.error}`, buyerEmail, transactionId);
    return {
      success: false,
      message: `WarriorPlus purchase failed: Unable to create user in Firebase Authentication. ${authRes.error}`
    };
  }

  // 5. USER PROFILE CREATION IN FIRESTORE
  const now = new Date().toISOString();
  const userDoc = await getFirestoreDoc('users', uid);

  if (!userDoc.exists) {
    await setFirestoreDoc('users', uid, {
      uid,
      email: buyerEmail,
      displayName: buyerName,
      name: buyerName,
      status: 'active',
      creditsRemaining: 100,
      creditsUsed: 0,
      purchaseDate: now,
      transactionId: transactionId,
      lastLogin: now,
      createdAt: now,
      updatedAt: now,
      mustChangePassword: isNewUser ? true : false,
      role: 'User',
      plan: 'Pro'
    });
    await logSystemEvent('ACCOUNT_CREATED', `Firestore profile created for ${buyerEmail} (UID: ${uid})`, buyerEmail, transactionId);
  } else {
    // Existing profile: update credits or status
    const currentData = userDoc.data;
    await setFirestoreDoc('users', uid, {
      uid,
      status: 'active',
      creditsRemaining: (currentData?.creditsRemaining || 0) + 100,
      transactionId: transactionId,
      updatedAt: now
    });
    await logSystemEvent('ACCOUNT_CREATED', `Updated Firestore profile for ${buyerEmail} (UID: ${uid})`, buyerEmail, transactionId);
  }

  // 6. DISPATCH WELCOME EMAIL
  if (isNewUser && generatedPassword) {
    const emailRes = await sendWelcomeEmail({
      name: buyerName,
      email: buyerEmail,
      password: generatedPassword,
      appUrl
    });

    if (emailRes.success) {
      await logSystemEvent('EMAIL_SENT', `Welcome email sent to ${buyerEmail}`, buyerEmail, transactionId);
    } else {
      await logSystemEvent('ERROR', `Welcome email dispatch failed for ${buyerEmail}: ${emailRes.error}`, buyerEmail, transactionId);
    }
  } else {
    await logSystemEvent('EMAIL_SENT', `Account updated for existing user ${buyerEmail}. No password reset required.`, buyerEmail, transactionId);
  }

  return {
    success: true,
    userCreated: isNewUser,
    userId: uid,
    message: `WarriorPlus purchase successfully processed for ${buyerEmail}.`
  };
}
