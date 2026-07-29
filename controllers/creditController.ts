import { checkUserCredits, consumeUserCreditAtomic } from '../services/credits.js';

export async function handleCreditAction(action: string, req: any, body: any) {
  const uid = body.uid || req.query.uid;
  const projectId = body.projectId || req.query.projectId;
  const title = body.title || req.query.title;

  switch (action) {
    case 'credits':
    case 'check':
    case 'check-credits': {
      if (!uid) throw new Error('UID is required.');
      const result = await checkUserCredits(uid, projectId);
      return result;
    }
    case 'consume':
    case 'consume-credits': {
      if (!uid || !projectId) throw new Error('UID and projectId are required.');
      const result = await consumeUserCreditAtomic(uid, projectId, title);
      return result;
    }
    default:
      throw new Error(`Unsupported credit action: ${action}`);
  }
}
