import { checkUserCredits, consumeUserCreditAtomic } from '../services/credits.js';
import { adminDb } from '../services/firebase.js';

export async function handleGenerationAction(action: string, req: any, body: any) {
  const uid = body.uid || req.query.uid;
  const title = body.title || 'Number Search Book';
  const pageCount = Number(body.pageCount) || 100;
  const gridRows = Number(body.gridRows) || 15;
  const gridCols = Number(body.gridCols) || 15;
  const difficulty = body.difficulty || 'medium';
  const projectId = body.projectId || `proj-${Date.now()}`;

  if (action === 'generate') {
    if (uid) {
      const creditCheck = await checkUserCredits(uid, projectId);
      if (!creditCheck.allowed) {
        throw new Error(creditCheck.message || 'Insufficient credits to generate book.');
      }
      await consumeUserCreditAtomic(uid, projectId, title);
    }

    const projectData = {
      projectId,
      title,
      pageCount,
      gridRows,
      gridCols,
      difficulty,
      status: 'completed',
      createdAt: new Date().toISOString()
    };

    if (uid) {
      await adminDb.collection('users').doc(uid).collection('projects').doc(projectId).set(projectData);
    }

    return {
      projectId,
      title,
      pageCount,
      pdfUrl: `/api/index?action=download&id=${projectId}`,
      status: 'completed',
      generatedAt: new Date().toISOString()
    };
  }

  throw new Error(`Unsupported generation action: ${action}`);
}
