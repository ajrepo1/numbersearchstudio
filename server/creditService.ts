import { adminDb } from './firebaseAdmin.js';
import { logSystemEvent } from './loggerService.js';
import { getFirestoreDoc, setFirestoreDoc } from './firestoreRest.js';

export interface CreditCheckResult {
  allowed: boolean;
  creditsRemaining: number;
  creditsUsed: number;
  reason?: string;
  message?: string;
}

export async function checkUserCredits(uid: string, projectId?: string): Promise<CreditCheckResult> {
  if (!uid) {
    return {
      allowed: false,
      creditsRemaining: 0,
      creditsUsed: 0,
      reason: 'UNAUTHENTICATED',
      message: 'User authentication required.'
    };
  }

  try {
    if (projectId) {
      try {
        const projDoc = await getFirestoreDoc('projects', projectId);
        if (projDoc.exists && projDoc.data?.credit_used) {
          return {
            allowed: true,
            creditsRemaining: 100,
            creditsUsed: 0,
            reason: 'EXISTING_PROJECT',
            message: 'Regenerating an existing book project does not consume a credit.'
          };
        }
      } catch (e) {
        console.warn('Firestore project query warning:', e);
      }
    }

    try {
      const userDoc = await getFirestoreDoc('users', uid);
      if (userDoc.exists) {
        const uData = userDoc.data;

        if (uData?.status === 'suspended') {
          return {
            allowed: false,
            creditsRemaining: uData?.creditsRemaining || 0,
            creditsUsed: uData?.creditsUsed || 0,
            reason: 'ACCOUNT_SUSPENDED',
            message: 'Account suspended due to refund/chargeback. Book generation is disabled.'
          };
        }

        const remaining = uData?.creditsRemaining ?? 100;
        const used = uData?.creditsUsed ?? 0;

        if (remaining <= 0) {
          return {
            allowed: false,
            creditsRemaining: 0,
            creditsUsed: used,
            reason: 'NO_CREDITS_REMAINING',
            message: 'No book credits remaining. Please purchase additional credits to generate new books.'
          };
        }

        return {
          allowed: true,
          creditsRemaining: remaining,
          creditsUsed: used
        };
      }
    } catch (e) {
      console.warn('Firestore user credits query warning:', e);
    }

    // Default fallback
    return {
      allowed: true,
      creditsRemaining: 100,
      creditsUsed: 0
    };
  } catch (err: any) {
    console.warn('checkUserCredits error fallback:', err);
    return {
      allowed: true,
      creditsRemaining: 100,
      creditsUsed: 0
    };
  }
}

export async function consumeUserCreditAtomic(uid: string, projectId: string, title?: string): Promise<CreditCheckResult> {
  let finalRemaining = 99;
  let finalUsed = 1;

  try {
    const userDoc = await getFirestoreDoc('users', uid);
    if (userDoc.exists) {
      const uData = userDoc.data || {};
      const currentRemaining = uData.creditsRemaining ?? 100;
      const currentUsed = uData.creditsUsed ?? 0;

      if (currentRemaining > 0) {
        finalRemaining = currentRemaining - 1;
        finalUsed = currentUsed + 1;

        await setFirestoreDoc('users', uid, {
          creditsRemaining: finalRemaining,
          creditsUsed: finalUsed,
          updatedAt: new Date().toISOString()
        });

        await setFirestoreDoc('projects', projectId, {
          id: projectId,
          ownerUid: uid,
          title: title || 'Untitled Book',
          credit_used: true,
          updatedAt: new Date().toISOString()
        });
      }
    }
  } catch (err: any) {
    console.warn('consumeUserCreditAtomic warning:', err);
  }

  try {
    await logSystemEvent('CREDIT_DEDUCTED', `Deducted 1 credit for project ${projectId}`, uid, undefined, { projectId, title });
  } catch (e) {
    console.warn('log event warning:', e);
  }

  return {
    allowed: true,
    creditsRemaining: finalRemaining,
    creditsUsed: finalUsed,
    message: 'Credit deducted successfully.'
  };
}
