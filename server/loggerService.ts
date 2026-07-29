import { adminDb } from './firebaseAdmin.js';
import { addFirestoreDoc } from './firestoreRest.js';

export interface SystemLogEntry {
  event: 'WEBHOOK_RECEIVED' | 'VERIFICATION_PASSED' | 'VERIFICATION_FAILED' | 'ACCOUNT_CREATED' | 'EMAIL_SENT' | 'CREDIT_DEDUCTED' | 'REFUND' | 'CHARGEBACK' | 'ERROR' | 'PASSWORD_RESET' | 'AUTH_FAILED' | 'USER_LOGIN';
  email?: string;
  transactionId?: string;
  message: string;
  details?: any;
  timestamp: string;
}

export async function logSystemEvent(
  event: SystemLogEntry['event'],
  message: string,
  email?: string,
  transactionId?: string,
  details?: any
): Promise<void> {
  const cleanEntry: any = {
    event,
    message,
    timestamp: new Date().toISOString()
  };
  if (email !== undefined) cleanEntry.email = email;
  if (transactionId !== undefined) cleanEntry.transactionId = transactionId;
  if (details !== undefined) cleanEntry.details = details;

  console.log(`[SYSTEM LOG - ${event}] ${message}`, details || '');

  try {
    const res = await addFirestoreDoc('systemLogs', cleanEntry);
    if (!res.success) {
      await adminDb.collection('systemLogs').add(cleanEntry);
    }
  } catch (err) {
    console.warn('Failed writing systemLog to Firestore:', err);
  }
}
