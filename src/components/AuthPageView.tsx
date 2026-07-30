import React, { useState, useEffect } from 'react';
import { 
  BookOpen, 
  Key, 
  Mail, 
  ArrowLeft, 
  AlertCircle, 
  CheckCircle2, 
  Loader2, 
  ShoppingBag,
  Info
} from 'lucide-react';
import { 
  auth, 
  db, 
  signInWithEmailAndPassword, 
  signInWithCustomToken,
  sendPasswordResetEmail,
  doc,
  getDoc,
  setDoc
} from '../lib/firebase';
import { UserProfile } from '../types';
import { saveStoredUser } from '../lib/storage';

interface AuthPageViewProps {
  mode: 'login' | 'register' | 'forgot-password';
  onNavigate: (path: string) => void;
  onUpdateUser: (user: UserProfile) => void;
  isAuthenticated: boolean;
}

export const AuthPageView: React.FC<AuthPageViewProps> = ({
  mode,
  onNavigate,
  onUpdateUser,
  isAuthenticated
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // If already authenticated, redirect to /app
  useEffect(() => {
    if (isAuthenticated) {
      onNavigate('/app');
    }
  }, [isAuthenticated, onNavigate]);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setLoading(true);

    try {
      const serverRes = await fetch('/api/index?action=login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      
      const contentType = serverRes.headers.get('content-type') || '';
      let serverData: any = {};
      if (contentType.includes('application/json')) {
        serverData = await serverRes.json();
      } else {
        const textResp = await serverRes.text();
        console.error('Non-JSON login response:', textResp);
        setErrorMsg('Server error: The authentication endpoint returned an unexpected response format. Please ensure Vercel backend routing is deployed.');
        return;
      }

      if (!serverData.success) {
        setErrorMsg(serverData.error || 'Invalid email or password. Please try again.');
        return;
      }

      if (serverData.customToken) {
        try {
          await signInWithCustomToken(auth, serverData.customToken);
        } catch (tokenErr) {
          console.warn('Client custom token sign-in error:', tokenErr);
        }
      }

      const profile: UserProfile = serverData.user;
      saveStoredUser(profile);
      onUpdateUser(profile);

      setSuccessMsg('Successfully logged in! Redirecting...');
      setTimeout(() => {
        if (profile.role === 'Admin') {
          onNavigate('/admin');
        } else {
          onNavigate('/app');
        }
      }, 500);
    } catch (err: any) {
      console.error('Login Error:', err);
      setErrorMsg(err.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!email || !email.includes('@')) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    setLoading(true);

    try {
      try {
        await sendPasswordResetEmail(auth, email);
      } catch (fbErr: any) {
        console.warn('Firebase client password reset error, trying server fallback:', fbErr);
      }

      const res = await fetch('/api/index?action=reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const contentType = res.headers.get('content-type') || '';
      let data: any = {};
      if (contentType.includes('application/json')) {
        data = await res.json();
      } else {
        setErrorMsg('Server error: Unrecognized response format.');
        return;
      }

      if (data.success) {
        setSuccessMsg(data.message || 'Password reset request processed! Please check your email inbox.');
      } else {
        setErrorMsg(data.error || data.message || 'Failed to send reset email. Please try again or contact support.');
      }
    } catch (err: any) {
      console.error('Password reset error:', err);
      setErrorMsg(err.message || 'Failed to send reset email.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] flex flex-col justify-between font-sans text-slate-800 relative selection:bg-amber-200">
      
      {/* Background Dot Overlay */}
      <div 
        className="absolute inset-0 opacity-30 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(#CBD5E1 1px, transparent 1px)`,
          backgroundSize: '24px 24px'
        }}
      ></div>

      {/* Top Header */}
      <header className="border-b border-amber-200/60 bg-[#FAF8F5]/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <button 
            onClick={() => onNavigate('/')} 
            className="flex items-center space-x-3 text-left focus:outline-none"
          >
            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-amber-300 shadow-md">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <span className="font-serif font-black text-xl text-slate-950 tracking-tight">
                Number Search <span className="text-amber-600">Studio</span>
              </span>
            </div>
          </button>

          <button
            onClick={() => onNavigate('/')}
            className="text-xs font-bold text-slate-700 hover:text-slate-950 flex items-center space-x-1.5 bg-white px-3.5 py-2 rounded-xl border border-slate-200 shadow-xs"
          >
            <ArrowLeft className="w-4 h-4 text-amber-600" />
            <span>Sales Page</span>
          </button>
        </div>
      </header>

      {/* Main Authentication Card Container */}
      <main className="flex-1 flex items-center justify-center p-4 py-12 relative z-10">
        <div className="bg-white border border-slate-200/80 rounded-3xl max-w-md w-full p-8 shadow-2xl relative space-y-6">
          
          {/* Header Icon & Title */}
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-slate-950 text-amber-400 flex items-center justify-center mx-auto shadow-md">
              <BookOpen className="w-6 h-6" />
            </div>
            <h1 className="text-2xl font-serif font-black text-slate-950">
              {mode === 'login' && 'Member Login'}
              {mode === 'register' && 'Account Registration'}
              {mode === 'forgot-password' && 'Password Reset'}
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              {mode === 'login' && 'Sign in to access your KDP Number Search Studio'}
              {mode === 'register' && 'WarriorPlus Purchase Account Status'}
              {mode === 'forgot-password' && 'Reset password using your WarriorPlus purchase email'}
            </p>
          </div>

          {/* Feedback Alerts */}
          {errorMsg && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-800 rounded-xl text-xs font-bold flex items-center space-x-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center space-x-2.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {/* MODE = LOGIN */}
          {mode === 'login' && (
            <div className="space-y-6">
              
              {/* WarriorPlus Purchased Note Banner */}
              <div className="p-4 bg-amber-50 border border-amber-200 rounded-2xl space-y-1.5 text-left">
                <div className="flex items-center space-x-2 text-amber-900 font-bold text-xs">
                  <Info className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <span>Purchased from WarriorPlus?</span>
                </div>
                <p className="text-[11px] text-amber-800 leading-relaxed font-medium">
                  Check your email for your login details. If you don't receive them, use <strong>Forgot Password</strong> with the email address used during checkout.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleLoginSubmit} className="space-y-4 text-left">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your.email@example.com"
                      className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-700">Password</label>
                    <button
                      type="button"
                      onClick={() => onNavigate('/forgot-password')}
                      className="text-[11px] text-amber-700 hover:underline font-semibold"
                    >
                      Forgot Password?
                    </button>
                  </div>
                  <div className="relative">
                    <Key className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-amber-500 outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-amber-500 hover:bg-amber-400 disabled:bg-amber-200 text-slate-950 font-black text-xs py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center space-x-2 border border-amber-400"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin text-slate-950" />}
                  <span>{loading ? 'Logging in...' : 'LOG IN TO SAAS DASHBOARD →'}</span>
                </button>
              </form>

              <div className="text-center pt-2 border-t border-slate-100">
                <p className="text-xs text-slate-500">
                  Don't have an account yet?{' '}
                  <button 
                    onClick={() => onNavigate('/register')} 
                    className="text-amber-700 font-bold hover:underline"
                  >
                    View Registration Info
                  </button>
                </p>
              </div>

            </div>
          )}

          {/* MODE = REGISTER */}
          {mode === 'register' && (
            <div className="space-y-6 text-center">
              
              <div className="p-5 bg-slate-50 border border-slate-200 rounded-2xl space-y-3">
                <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
                  <ShoppingBag className="w-5 h-5" />
                </div>
                <h3 className="font-serif font-bold text-slate-900 text-sm">Automatic Account Provisioning</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Accounts are created automatically after your WarriorPlus purchase.
                </p>
              </div>

              <div className="space-y-3 pt-2">
                <button
                  onClick={() => onNavigate('/login')}
                  className="w-full bg-slate-950 hover:bg-slate-800 text-white font-bold text-xs py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center space-x-2"
                >
                  <span>Already Purchased? Log In Below</span>
                </button>

                <button
                  onClick={() => onNavigate('/#pricing')}
                  className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs py-3.5 rounded-xl shadow-md transition-all border border-amber-400 flex items-center justify-center space-x-2"
                >
                  <span>Buy Now on WarriorPlus ($17) →</span>
                </button>
              </div>

            </div>
          )}

          {/* MODE = FORGOT PASSWORD */}
          {mode === 'forgot-password' && (
            <div className="space-y-6 text-left">
              
              <p className="text-xs text-slate-600 leading-relaxed">
                Enter the email address you used during your WarriorPlus purchase to receive a password reset link.
              </p>

              <form onSubmit={handleForgotSubmit} className="space-y-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="your.email@example.com"
                      className="w-full text-xs pl-9 pr-3 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-amber-500 outline-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-slate-950 hover:bg-slate-800 disabled:bg-slate-400 text-white font-bold text-xs py-3.5 rounded-xl shadow-md transition-all flex items-center justify-center space-x-2"
                >
                  {loading && <Loader2 className="w-4 h-4 animate-spin text-white" />}
                  <span>{loading ? 'Sending Link...' : 'SEND PASSWORD RESET LINK'}</span>
                </button>
              </form>

              <div className="text-center pt-2 border-t border-slate-100">
                <button
                  onClick={() => onNavigate('/login')}
                  className="text-xs text-amber-700 font-bold hover:underline"
                >
                  ← Back to Login
                </button>
              </div>

            </div>
          )}

        </div>
      </main>

      {/* Footer */}
      <footer className="py-6 border-t border-slate-200 text-center text-xs text-slate-500 space-y-1">
        <div className="flex items-center justify-center space-x-4 text-[11px] font-semibold text-slate-600">
          <button onClick={() => onNavigate('/privacy')} className="hover:underline">Privacy Policy</button>
          <span>•</span>
          <button onClick={() => onNavigate('/terms')} className="hover:underline">Terms of Service</button>
          <span>•</span>
          <button onClick={() => onNavigate('/refund')} className="hover:underline">Refund Policy</button>
          <span>•</span>
          <button onClick={() => onNavigate('/support')} className="hover:underline">Support</button>
        </div>
        <p>© 2026 Number Search Studio. All Rights Reserved.</p>
      </footer>

    </div>
  );
};
