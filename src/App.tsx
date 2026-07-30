/**
 * Number Search Studio - Main Application Entry Point & SaaS Router
 */

import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { DashboardView } from './components/DashboardView';
import { CreateBookView } from './components/CreateBookView';
import { MyBooksView } from './components/MyBooksView';
import { TemplatesView } from './components/TemplatesView';
import { DownloadsView } from './components/DownloadsView';
import { BillingView } from './components/BillingView';
import { SettingsView } from './components/SettingsView';
import { AdminView } from './components/AdminView';
import { SalesPageView } from './components/SalesPageView';
import { AuthPageView } from './components/AuthPageView';
import { LegalPages } from './components/LegalPages';
import { FirstLoginChangePasswordModal } from './components/FirstLoginChangePasswordModal';

import { 
  BookProjectConfig, 
  DefaultSettings, 
  UserProfile 
} from './types';
import { 
  getStoredUser, 
  DEFAULT_USER,
  saveStoredUser, 
  syncUserCreditsWithServer,
  getStoredProjects, 
  fetchProjectsFromFirestore,
  saveProject, 
  deleteProject, 
  getStoredSettings, 
  saveStoredSettings 
} from './lib/storage';
import { BOOK_TEMPLATES } from './lib/templatesData';
import { auth, onAuthStateChanged, db, doc, getDoc, signOut } from './lib/firebase';
import { Loader2, ShieldAlert } from 'lucide-react';

export default function App() {
  const [currentPath, setCurrentPath] = useState<string>(window.location.pathname);
  const [user, setUser] = useState<UserProfile>(getStoredUser());
  const [projects, setProjects] = useState<BookProjectConfig[]>(getStoredProjects());
  const [settings, setSettings] = useState<DefaultSettings>(getStoredSettings());
  
  const [activeEditingProject, setActiveEditingProject] = useState<BookProjectConfig | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(true);

  // Custom Navigation Helper that updates URL history
  const navigate = (path: string) => {
    window.history.pushState({}, '', path);
    setCurrentPath(path);
    window.scrollTo(0, 0);
  };

  // Listen to Browser History Back/Forward events & Sync Firebase Auth
  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(window.location.pathname);
    };

    window.addEventListener('popstate', handlePopState);

    const initialUser = getStoredUser();
    setUser(initialUser);
    if (initialUser && initialUser.email) {
      setIsAuthenticated(true);
    }
    setProjects(getStoredProjects());
    setSettings(getStoredSettings());

    // Sync credits
    syncUserCreditsWithServer().then((u) => {
      if (u && u.email) {
        setUser(u);
        setIsAuthenticated(true);
      }
    });

    // Listen to Firebase Auth state
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser && fbUser.email) {
        setIsAuthenticated(true);
        let profile: UserProfile = getStoredUser();

        // Sync profile with server auth service
        try {
          const res = await fetch('/api/index?action=login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: fbUser.email })
          });
          const contentType = res.headers.get('content-type') || '';
          if (contentType.includes('application/json')) {
            const serverData = await res.json();
            if (serverData.success && serverData.user) {
              profile = serverData.user;
            }
          }
        } catch (e) {
          console.warn('Server user profile sync warning:', e);
        }

        const isAdmin = fbUser.email.toLowerCase() === 'md.fahim.sa6@gmail.com' || profile.role === 'Admin';
        if (isAdmin) {
          profile.role = 'Admin';
        }

        setUser(profile);
        saveStoredUser(profile);

        // Fetch projects for this user
        try {
          const firestoreProjects = await fetchProjectsFromFirestore(fbUser.uid);
          if (firestoreProjects && firestoreProjects.length > 0) {
            setProjects(firestoreProjects);
          }
        } catch (err) {
          console.warn('Error fetching projects:', err);
        }
      } else {
        const stored = getStoredUser();
        if (stored && stored.email) {
          setIsAuthenticated(true);
          setUser(stored);
        } else {
          setIsAuthenticated(false);
        }
      }
      setAuthLoading(false);
    });

    return () => {
      window.removeEventListener('popstate', handlePopState);
      unsubscribe();
    };
  }, []);

  // Route Guards & Protection Enforcement
  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated) {
      // If user is unauthenticated and attempting to access protected SaaS routes (/app, /app/*, /admin)
      if (currentPath.startsWith('/app') || currentPath === '/admin') {
        navigate('/login');
      }
    } else {
      // If user IS authenticated and on public auth pages (/login, /register, /forgot-password)
      if (['/login', '/register', '/forgot-password'].includes(currentPath)) {
        if (user.role === 'Admin' || user.email?.toLowerCase() === 'md.fahim.sa6@gmail.com') {
          navigate('/admin');
        } else {
          navigate('/app');
        }
      }
      // If user is non-admin attempting to access /admin
      if (currentPath === '/admin' && user.role !== 'Admin') {
        navigate('/app');
      }
    }
  }, [isAuthenticated, authLoading, currentPath, user.role]);

  // Save Project Handler
  const handleSaveProject = (proj: BookProjectConfig) => {
    const updated = saveProject(proj);
    setProjects(updated);
  };

  // Delete Project Handler
  const handleDeleteProject = (id: string) => {
    if (confirm('Are you sure you want to delete this puzzle book project?')) {
      const updated = deleteProject(id);
      setProjects(updated);
    }
  };

  // Duplicate Project Handler
  const handleDuplicateProject = (proj: BookProjectConfig) => {
    const duplicated: BookProjectConfig = {
      ...proj,
      id: `proj_${Date.now()}`,
      metadata: {
        ...proj.metadata,
        title: `${proj.metadata.title} (Copy)`,
      },
      status: 'Draft',
      credit_used: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    handleSaveProject(duplicated);
  };

  // Select Project to edit in Create Workspace
  const handleSelectProject = (proj: BookProjectConfig) => {
    setActiveEditingProject(proj);
    navigate('/app/create');
  };

  // Use Template Handler
  const handleUseTemplate = (templateId: string) => {
    const tpl = BOOK_TEMPLATES.find((t) => t.id === templateId);
    if (tpl) {
      const newProj: BookProjectConfig = {
        id: `proj_${Date.now()}`,
        name: tpl.config.metadata?.title || 'New Book',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        metadata: {
          title: tpl.config.metadata?.title || 'Number Search Puzzles',
          subtitle: tpl.config.metadata?.subtitle || '',
          author: settings.defaultAuthor || 'Mindful Press',
          publisher: settings.defaultPublisher || 'KDP Studio Press',
          trimSize: tpl.config.metadata?.trimSize || settings.defaultTrimSize || '8.5x11',
          interiorType: tpl.config.metadata?.interiorType || 'Standard',
          puzzleCount: tpl.config.metadata?.puzzleCount || 100,
        },
        difficulty: tpl.config.difficulty || 'Medium',
        numberType: tpl.config.numberType || 'Random Numbers',
        numberLength: tpl.config.numberLength || '5 Digits',
        layoutStyle: tpl.config.layoutStyle || 'Classic',
        extras: tpl.config.extras || {
          includeTitlePage: true,
          includeCopyright: true,
          includeHowToPlay: true,
          includeSolutions: true,
          includePageNumbers: true,
          includeBleedGuide: false,
          solutionPlacement: 'All In Back (4 Per Page)'
        }
      };
      setActiveEditingProject(newProj);
      navigate('/app/create');
    }
  };

  // Toggle Plan (Free <-> Pro)
  const handleTogglePlan = () => {
    const nextPlan = user.plan === 'Pro' ? 'Free' : 'Pro';
    const updatedUser = { ...user, plan: nextPlan as 'Free' | 'Pro' };
    setUser(updatedUser);
    saveStoredUser(updatedUser);
  };

  // Update User Handler
  const handleUpdateUser = (updatedUser: UserProfile) => {
    if (updatedUser && updatedUser.email) {
      setUser(updatedUser);
      setIsAuthenticated(true);
      saveStoredUser(updatedUser);
    } else {
      setUser(DEFAULT_USER);
      setIsAuthenticated(false);
      localStorage.removeItem('numstudio_user');
    }
  };

  // Save Settings
  const handleSaveSettings = (newSettings: DefaultSettings) => {
    setSettings(newSettings);
    saveStoredSettings(newSettings);
  };

  // Sign out handler
  const handleSignOut = async () => {
    try {
      await signOut(auth);
    } catch (e) {
      console.warn('Sign out error:', e);
    }
    localStorage.removeItem('numstudio_user');
    setUser(DEFAULT_USER);
    setIsAuthenticated(false);
    navigate('/login');
  };

  // --------------------------------------------------------------------------
  // ROUTE DISPATCHING
  // --------------------------------------------------------------------------

  // 1. PUBLIC SALES PAGE (Route '/')
  if (currentPath === '/') {
    return <SalesPageView onNavigate={navigate} />;
  }

  // 2. PUBLIC LEGAL & SUPPORT PAGES
  if (currentPath === '/privacy') return <LegalPages page="privacy" onNavigate={navigate} />;
  if (currentPath === '/terms') return <LegalPages page="terms" onNavigate={navigate} />;
  if (currentPath === '/refund') return <LegalPages page="refund" onNavigate={navigate} />;
  if (currentPath === '/support') return <LegalPages page="support" onNavigate={navigate} />;

  // 3. PUBLIC AUTH PAGES
  if (currentPath === '/login') {
    return <AuthPageView mode="login" onNavigate={navigate} onUpdateUser={handleUpdateUser} isAuthenticated={isAuthenticated} />;
  }
  if (currentPath === '/register') {
    return <AuthPageView mode="register" onNavigate={navigate} onUpdateUser={handleUpdateUser} isAuthenticated={isAuthenticated} />;
  }
  if (currentPath === '/forgot-password') {
    return <AuthPageView mode="forgot-password" onNavigate={navigate} onUpdateUser={handleUpdateUser} isAuthenticated={isAuthenticated} />;
  }

  // 4. PROTECTED SAAS DASHBOARD & SUB-ROUTES (/app, /app/*, /admin)
  if (currentPath.startsWith('/app') || currentPath === '/admin') {
    
    // Auth Verification Spinner
    if (authLoading) {
      return (
        <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white p-4 space-y-4">
          <Loader2 className="w-8 h-8 text-amber-400 animate-spin" />
          <p className="text-sm font-bold tracking-wide">Verifying Member Session...</p>
        </div>
      );
    }

    // Unauthenticated Protection Block
    if (!isAuthenticated) {
      return (
        <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center text-white p-4 space-y-4">
          <ShieldAlert className="w-12 h-12 text-rose-500" />
          <h2 className="text-xl font-bold">Authentication Required</h2>
          <p className="text-xs text-slate-400">Redirecting to member login...</p>
        </div>
      );
    }

    // Authenticated SaaS Dashboard Interface
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col font-sans text-slate-800 antialiased selection:bg-[#FF9900]/20 selection:text-[#131921]">
        
        {/* Top Navbar */}
        <Navbar 
          user={user}
          activeTab={currentPath}
          onNavigate={navigate}
          onTogglePlan={handleTogglePlan}
          onOpenAuth={() => navigate('/app/settings')}
          onSignOut={handleSignOut}
        />

        <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 flex gap-6">
          
          {/* Left Sidebar */}
          <Sidebar 
            currentPath={currentPath}
            onNavigate={navigate}
            user={user}
            onSignOut={handleSignOut}
          />

          {/* Main Workspace Area */}
          <main className="flex-1 min-w-0">
            
            {(currentPath === '/app' || currentPath === '/app/dashboard') && (
              <DashboardView 
                user={user}
                projects={projects}
                onNavigate={(tab) => {
                  if (tab === 'create') navigate('/app/create');
                  else if (tab === 'my-books') navigate('/app/projects');
                  else if (tab === 'templates') navigate('/app/templates');
                  else if (tab === 'downloads') navigate('/app/downloads');
                  else if (tab === 'billing') navigate('/app/credits');
                  else if (tab === 'settings') navigate('/app/settings');
                  else navigate('/app');
                }}
                onSelectProject={handleSelectProject}
                onUseTemplate={handleUseTemplate}
                onOpenAuth={() => navigate('/app/settings')}
              />
            )}

            {currentPath === '/app/create' && (
              <CreateBookView 
                initialConfig={activeEditingProject || undefined}
                onSaveProject={handleSaveProject}
                onNavigate={(tab) => {
                  if (tab === 'my-books') navigate('/app/projects');
                  else navigate('/app');
                }}
                user={user}
                onUpdateUser={(updated) => {
                  setUser(updated);
                  saveStoredUser(updated);
                }}
              />
            )}

            {(currentPath === '/app/projects' || currentPath === '/app/my-books') && (
              <MyBooksView 
                projects={projects}
                onSelectProject={handleSelectProject}
                onDeleteProject={handleDeleteProject}
                onDuplicateProject={handleDuplicateProject}
                onNavigate={(tab) => {
                  if (tab === 'create') navigate('/app/create');
                  else navigate('/app');
                }}
              />
            )}

            {currentPath === '/app/templates' && (
              <TemplatesView 
                onUseTemplate={handleUseTemplate}
              />
            )}

            {currentPath === '/app/downloads' && (
              <DownloadsView 
                projects={projects}
              />
            )}

            {(currentPath === '/app/credits' || currentPath === '/app/billing') && (
              <BillingView 
                user={user}
                onTogglePlan={handleTogglePlan}
              />
            )}

            {currentPath === '/app/settings' && (
              <SettingsView 
                settings={settings}
                onSaveSettings={handleSaveSettings}
              />
            )}

            {currentPath === '/admin' && (
              <AdminView 
                user={user}
                onUpdateUser={(updated) => {
                  setUser(updated);
                  saveStoredUser(updated);
                }}
              />
            )}

          </main>
        </div>

        {/* Mandatory First Login Change Password Modal (Enforced Security) */}
        {user.mustChangePassword && (
          <FirstLoginChangePasswordModal
            user={user}
            onUpdateUser={(updated) => {
              setUser(updated);
              saveStoredUser(updated);
            }}
          />
        )}

      </div>
    );
  }

  // 5. UNKNOWN ROUTES / FALLBACK -> Redirect to Sales Page
  return <SalesPageView onNavigate={navigate} />;
}
