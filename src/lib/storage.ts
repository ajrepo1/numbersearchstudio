/**
 * Number Search Studio - Local & Firestore Persistence Manager
 */

import { BookProjectConfig, DefaultSettings, UserProfile } from '../types';
import { db, doc, setDoc, getDocs, collection, query, where, deleteDoc } from './firebase';

const STORAGE_KEY_USER = 'numstudio_user';
const STORAGE_KEY_PROJECTS = 'numstudio_projects';
const STORAGE_KEY_SETTINGS = 'numstudio_settings';

export const DEFAULT_USER: UserProfile = {
  id: '',
  email: '',
  name: '',
  creditsRemaining: 100,
  creditsUsed: 0,
  purchaseDate: new Date().toISOString(),
  transactionId: 'WP-384739',
  status: 'active',
  role: 'User',
  plan: 'Pro',
  book_credits_total: 100,
  book_credits_used: 0,
  book_credits_remaining: 100,
  booksCreatedCount: 0,
  totalDownloadsCount: 0
};

export const DEFAULT_GLOBAL_SETTINGS: DefaultSettings = {
  defaultAuthor: 'Mindful Puzzle Press',
  defaultPublisher: 'KDP Studio Press',
  copyrightText: 'All rights reserved. Printed in the United States of America.',
  defaultTrimSize: '8.5x11',
  watermarkFree: true
};

export function getStoredUser(): UserProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_USER);
    if (raw) {
      const parsed = JSON.parse(raw);
      parsed.creditsRemaining = parsed.creditsRemaining ?? parsed.book_credits_remaining ?? 100;
      parsed.creditsUsed = parsed.creditsUsed ?? parsed.book_credits_used ?? 0;
      parsed.book_credits_total = parsed.creditsRemaining + parsed.creditsUsed;
      parsed.book_credits_used = parsed.creditsUsed;
      parsed.book_credits_remaining = parsed.creditsRemaining;
      return parsed;
    }
  } catch (e) {
    console.warn('Failed reading stored user:', e);
  }
  return DEFAULT_USER;
}

export function saveStoredUser(user: UserProfile): void {
  try {
    user.creditsRemaining = user.creditsRemaining ?? user.book_credits_remaining ?? 100;
    user.creditsUsed = user.creditsUsed ?? user.book_credits_used ?? 0;
    user.book_credits_total = user.creditsRemaining + user.creditsUsed;
    user.book_credits_used = user.creditsUsed;
    user.book_credits_remaining = user.creditsRemaining;
    localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));

    if (user.id) {
      setDoc(doc(db, 'users', user.id), {
        email: user.email,
        name: user.name,
        creditsRemaining: user.creditsRemaining,
        creditsUsed: user.creditsUsed,
        purchaseDate: user.purchaseDate || new Date().toISOString(),
        transactionId: user.transactionId || 'WP-384739',
        status: user.status || 'active',
        role: user.role || 'User',
        plan: user.plan || 'Pro'
      }, { merge: true }).catch(err => console.warn('Firestore sync user error:', err));
    }
  } catch (e) {
    console.warn('Failed saving user:', e);
  }
}

// Fetch credits from server and update local storage
export async function syncUserCreditsWithServer(): Promise<UserProfile> {
  const user = getStoredUser();
  try {
    const res = await fetch(`/api/index?action=dashboard&uid=${user.uid || user.id || ''}`);
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const respObj = await res.json();
      const serverData = respObj.data || respObj;
      user.creditsRemaining = serverData.creditsRemaining ?? serverData.book_credits_remaining ?? 100;
      user.creditsUsed = serverData.creditsUsed ?? serverData.book_credits_used ?? 0;
      user.book_credits_total = user.creditsRemaining + user.creditsUsed;
      user.book_credits_used = user.creditsUsed;
      user.book_credits_remaining = user.creditsRemaining;
      saveStoredUser(user);
    }
  } catch (e) {
    console.warn('Could not sync credits with server, using local state:', e);
  }
  return user;
}

export function getStoredProjects(): BookProjectConfig[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_PROJECTS);
    if (raw) {
      const list: BookProjectConfig[] = JSON.parse(raw);
      return list.map(p => ({
        ...p,
        ownerUid: p.ownerUid || p.user_id,
        user_id: p.ownerUid || p.user_id,
        title: p.title || p.metadata?.title || p.name,
        status: p.status || (p.credit_used ? 'Completed' : 'Draft'),
        credit_used: p.credit_used ?? false
      }));
    }
  } catch (e) {
    console.warn('Failed reading stored projects:', e);
  }
  return [];
}

export async function fetchProjectsFromFirestore(ownerUid: string): Promise<BookProjectConfig[]> {
  if (!ownerUid) return getStoredProjects();
  try {
    const q = query(collection(db, 'projects'), where('ownerUid', '==', ownerUid));
    const querySnapshot = await getDocs(q);
    const list: BookProjectConfig[] = [];
    querySnapshot.forEach((docSnap) => {
      const data = docSnap.data();
      const settings = data.settings || {};
      const proj: BookProjectConfig = {
        id: data.projectId || docSnap.id,
        ownerUid: data.ownerUid,
        user_id: data.ownerUid,
        title: data.title || 'Untitled Book',
        name: data.title || 'Untitled Book',
        pdfUrl: data.pdfUrl || '',
        pdf_path: data.pdfUrl || '',
        createdAt: data.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        metadata: settings.metadata || {
          title: data.title || 'Number Search Puzzles',
          subtitle: '',
          author: 'KDP Publisher',
          publisher: 'KDP Studio Press',
          trimSize: '8.5x11',
          interiorType: 'Standard',
          puzzleCount: 100
        },
        difficulty: settings.difficulty || 'Medium',
        customDifficulty: settings.customDifficulty,
        numberType: settings.numberType || 'Random Numbers',
        customNumbersText: settings.customNumbersText,
        numberLength: settings.numberLength || '5 Digits',
        layoutStyle: settings.layoutStyle || 'Classic',
        extras: settings.extras || {
          includeTitlePage: true,
          includeCopyright: true,
          includeHowToPlay: true,
          includeSolutions: true,
          includePageNumbers: true,
          includeBleedGuide: false,
          solutionPlacement: 'All In Back (4 Per Page)'
        }
      };
      list.push(proj);
    });
    if (list.length > 0) {
      localStorage.setItem(STORAGE_KEY_PROJECTS, JSON.stringify(list));
    }
    return list;
  } catch (err) {
    console.warn('Error fetching Firestore projects:', err);
    return getStoredProjects();
  }
}

export function saveProject(project: BookProjectConfig): BookProjectConfig[] {
  const projects = getStoredProjects();
  const existingIndex = projects.findIndex(p => p.id === project.id);
  
  const updatedProject: BookProjectConfig = {
    ...project,
    ownerUid: project.ownerUid || project.user_id,
    user_id: project.ownerUid || project.user_id,
    title: project.title || project.metadata?.title || project.name,
    status: project.status || (project.credit_used ? 'Completed' : 'Draft'),
    credit_used: project.credit_used ?? false,
    updatedAt: new Date().toISOString()
  };

  if (existingIndex >= 0) {
    projects[existingIndex] = updatedProject;
  } else {
    updatedProject.createdAt = updatedProject.createdAt || new Date().toISOString();
    projects.unshift(updatedProject);
  }

  try {
    localStorage.setItem(STORAGE_KEY_PROJECTS, JSON.stringify(projects));
  } catch (e) {
    console.warn('Failed saving project locally:', e);
  }

  // Firestore save
  if (updatedProject.ownerUid) {
    const firestoreData = {
      projectId: updatedProject.id,
      ownerUid: updatedProject.ownerUid,
      title: updatedProject.title || updatedProject.name || 'Untitled Book',
      settings: {
        metadata: updatedProject.metadata,
        difficulty: updatedProject.difficulty,
        customDifficulty: updatedProject.customDifficulty,
        numberType: updatedProject.numberType,
        customNumbersText: updatedProject.customNumbersText,
        numberLength: updatedProject.numberLength,
        layoutStyle: updatedProject.layoutStyle,
        extras: updatedProject.extras
      },
      pdfUrl: updatedProject.pdfUrl || updatedProject.pdf_path || '',
      createdAt: updatedProject.createdAt
    };
    setDoc(doc(db, 'projects', updatedProject.id), firestoreData, { merge: true })
      .catch(err => console.warn('Firestore project save error:', err));
  }

  // Update user created books count
  const user = getStoredUser();
  user.booksCreatedCount = projects.length;
  saveStoredUser(user);

  return projects;
}

export function deleteProject(id: string): BookProjectConfig[] {
  const projects = getStoredProjects().filter(p => p.id !== id);
  try {
    localStorage.setItem(STORAGE_KEY_PROJECTS, JSON.stringify(projects));
  } catch (e) {
    console.warn('Failed deleting project:', e);
  }

  deleteDoc(doc(db, 'projects', id)).catch(err => console.warn('Firestore delete project error:', err));

  const user = getStoredUser();
  user.booksCreatedCount = projects.length;
  saveStoredUser(user);

  return projects;
}

export function getStoredSettings(): DefaultSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_SETTINGS);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('Failed reading stored settings:', e);
  }
  return DEFAULT_GLOBAL_SETTINGS;
}

export function saveStoredSettings(settings: DefaultSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.warn('Failed saving settings:', e);
  }
}
