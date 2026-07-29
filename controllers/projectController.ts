import { adminDb } from '../services/firebase.js';

export async function handleProjectAction(action: string, req: any, body: any) {
  const uid = body.uid || req.query.uid;
  const projectId = body.projectId || body.id || req.query.projectId || req.query.id;

  switch (action) {
    case 'projects': {
      if (!uid) {
        // Return public or mock projects if no UID provided, or query all projects for admin
        const snap = await adminDb.collection('projects').limit(20).get();
        const projects: any[] = [];
        snap.forEach(doc => projects.push({ id: doc.id, ...doc.data() }));
        return { projects };
      }
      const snap = await adminDb.collection('users').doc(uid).collection('projects').orderBy('createdAt', 'desc').get();
      const projects: any[] = [];
      snap.forEach(doc => projects.push({ id: doc.id, ...doc.data() }));
      return { projects };
    }
    case 'download': {
      if (!projectId) throw new Error('Project ID is required.');
      return {
        downloadUrl: `/api/index?action=download&id=${projectId}`,
        filename: `number-search-book-${projectId}.pdf`,
        projectId
      };
    }
    default:
      throw new Error(`Unsupported project action: ${action}`);
  }
}
