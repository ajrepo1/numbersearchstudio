import { logSystemEvent } from '../server/loggerService.js';

export async function logError(event: string, message: string, details?: any) {
  console.error(`[${event}] ${message}`, details || '');
  try {
    await logSystemEvent('ERROR', `${event}: ${message}`, undefined, undefined, details);
  } catch (err) {
    // Ignore logging errors
  }
}

export async function logInfo(event: string, message: string, email?: string, txnId?: any) {
  console.log(`[${event}] ${message}`);
  try {
    await logSystemEvent(event as any, message, email, txnId);
  } catch (err) {
    // Ignore logging errors
  }
}
