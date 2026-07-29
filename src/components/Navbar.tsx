/**
 * Number Search Studio - Top Navigation Bar (Amazon Branded)
 */

import React, { useState } from 'react';
import { 
  BookOpen, 
  Sparkles, 
  Crown, 
  PlusCircle, 
  User as UserIcon,
  CheckCircle2,
  ShoppingBag,
  LogOut
} from 'lucide-react';
import { UserProfile } from '../types';

interface NavbarProps {
  user: UserProfile;
  activeTab: string;
  onNavigate: (tab: string) => void;
  onTogglePlan: () => void;
  onOpenAuth: () => void;
  onSignOut: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  user,
  onNavigate,
  onTogglePlan,
  onOpenAuth,
  onSignOut
}) => {
  const [showUserMenu, setShowUserMenu] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#131921] border-b border-[#232F3E] text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        
        {/* Brand & Logo */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => onNavigate('/app')}>
          <div className="w-10 h-10 rounded-lg bg-[#232F3E] border border-[#FF9900]/40 flex items-center justify-center text-[#FF9900] shadow-sm font-black text-xl">
            a
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="font-extrabold text-lg text-white tracking-tight">
                Number Search <span className="text-[#FF9900]">Studio</span>
              </span>
              <span className="bg-[#FF9900] text-[#131921] text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wide">
                KDP Direct
              </span>
            </div>
            <p className="text-xs text-slate-300 hidden sm:block">
              Amazon KDP Ready Puzzle Book Generator
            </p>
          </div>
        </div>

        {/* Center - Quick Create */}
        <div className="hidden md:flex items-center space-x-4">
          <button
            onClick={() => onNavigate('/app/create')}
            className="flex items-center space-x-2 bg-[#FF9900] hover:bg-[#E68A00] text-[#131921] font-extrabold text-sm px-4 py-2 rounded-md shadow-sm transition-all hover:shadow-md active:scale-98"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New Book</span>
          </button>
        </div>

        {/* Right Controls */}
        <div className="flex items-center space-x-3 relative">
          
          {/* Book Credits Counter Pill */}
          <button
            onClick={() => onNavigate('/app/credits')}
            title="Book Credits Remaining"
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-xs font-black transition-all border bg-[#232F3E] text-[#FF9900] border-[#FF9900]/30 hover:bg-[#37475A]"
          >
            <CheckCircle2 className="w-3.5 h-3.5 text-[#FF9900]" />
            <span>{user.book_credits_remaining ?? (user.book_credits_total - user.book_credits_used)} / {user.book_credits_total || 100} Credits</span>
          </button>

          {/* User Profile Menu */}
          <div className="relative">
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="flex items-center space-x-2 bg-[#232F3E] hover:bg-[#37475A] border border-slate-700 text-slate-200 text-xs font-medium px-3 py-1.5 rounded-md transition-colors"
            >
              <div className="w-6 h-6 rounded-full bg-[#FF9900] text-[#131921] flex items-center justify-center font-bold text-xs">
                {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
              </div>
              <span className="hidden sm:inline font-semibold">{user.name || user.email}</span>
            </button>

            {showUserMenu && (
              <div className="absolute right-0 mt-2 w-48 bg-[#232F3E] border border-slate-700 rounded-xl shadow-xl py-2 z-50 text-xs">
                <div className="px-4 py-2 border-b border-slate-700 text-slate-300">
                  <p className="font-bold text-white truncate">{user.name}</p>
                  <p className="text-[10px] text-slate-400 truncate">{user.email}</p>
                  <p className="text-[10px] text-[#FF9900] font-bold mt-0.5">Role: {user.role || 'User'}</p>
                </div>

                <button
                  onClick={() => { setShowUserMenu(false); onNavigate('/app/settings'); }}
                  className="w-full text-left px-4 py-2 text-slate-200 hover:bg-[#37475A] font-semibold"
                >
                  Account Settings
                </button>

                <button
                  onClick={() => { setShowUserMenu(false); onSignOut(); }}
                  className="w-full text-left px-4 py-2 text-rose-400 hover:bg-rose-950/40 font-bold flex items-center space-x-2 border-t border-slate-700/60 mt-1 pt-2"
                >
                  <LogOut className="w-3.5 h-3.5 text-rose-400" />
                  <span>Log Out</span>
                </button>
              </div>
            )}
          </div>

        </div>
      </div>
    </header>
  );
};
