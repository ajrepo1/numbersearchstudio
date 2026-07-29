import { adminDb } from '../services/firebase.js';

export async function handleDashboardAction(action: string, req: any, body: any) {
  const uid = body.uid || req.query.uid;

  switch (action) {
    case 'dashboard': {
      let creditsRemaining = 100;
      let creditsUsed = 0;
      let totalProjects = 0;

      if (uid) {
        const userDoc = await adminDb.collection('users').doc(uid).get();
        if (userDoc.exists) {
          const u = userDoc.data() || {};
          creditsRemaining = u.creditsRemaining ?? 100;
          creditsUsed = u.creditsUsed ?? 0;
        }
        const projSnap = await adminDb.collection('users').doc(uid).collection('projects').get();
        totalProjects = projSnap.size;
      }

      return {
        creditsRemaining,
        creditsUsed,
        totalProjects,
        status: 'active',
        serverTime: new Date().toISOString()
      };
    }
    case 'health': {
      return {
        status: 'healthy',
        timestamp: new Date().toISOString(),
        version: '2.0.0-serverless'
      };
    }
    default:
      throw new Error(`Unsupported dashboard action: ${action}`);
  }
}
