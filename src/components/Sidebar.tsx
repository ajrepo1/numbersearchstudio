/**
 * Number Search Studio - Sidebar Navigation (Amazon Branded)
 */

import React from 'react';
import { 
  LayoutDashboard, 
  PlusCircle, 
  BookMarked, 
  Sparkles, 
  Download, 
  CreditCard, 
  Settings, 
  ShieldAlert,
  Flame,
  LogOut
} from 'lucide-react';
import { UserProfile } from '../types';

interface SidebarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  user: UserProfile;
  onSignOut: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ currentPath, onNavigate, user, onSignOut }) => {
  const menuItems = [
    { path: '/app', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/app/create', label: 'Create Book', icon: PlusCircle, highlight: true },
    { path: '/app/projects', label: 'My Books', icon: BookMarked },
    { path: '/app/templates', label: 'Templates', icon: Sparkles },
    { path: '/app/downloads', label: 'Downloads', icon: Download },
    { path: '/app/credits', label: 'Billing & Credits', icon: CreditCard },
    { path: '/app/settings', label: 'Settings', icon: Settings },
  ];

  if (user.role === 'Admin') {
    menuItems.push({ path: '/admin', label: 'Admin Panel', icon: ShieldAlert, highlight: false });
  }

  return (
    <aside className="w-64 bg-[#232F3E] text-slate-100 border-r border-[#37475A] flex-shrink-0 min-h-[calc(100vh-4rem)] p-4 flex flex-col justify-between hidden md:flex">
      <div className="space-y-1">
        <div className="px-3 py-2 text-[11px] font-extrabold text-[#FF9900] uppercase tracking-wider flex items-center justify-between">
          <span>Amazon KDP Studio</span>
          <button 
            onClick={() => onNavigate('/')} 
            className="text-[10px] text-slate-400 hover:text-white underline font-semibold"
          >
            Sales Page
          </button>
        </div>

        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentPath === item.path || (item.path === '/app' && (currentPath === '/app' || currentPath === '/app/dashboard'));
          return (
            <button
              key={item.path}
              onClick={() => onNavigate(item.path)}
              className={`w-full flex items-center space-x-3 px-3.5 py-2.5 rounded-md text-sm font-bold transition-all ${
                isActive
                  ? 'bg-[#FF9900] text-[#131921] shadow-md shadow-[#FF9900]/10'
                  : item.highlight
                  ? 'bg-[#131921] text-[#FF9900] border border-[#FF9900]/40 hover:bg-[#131921]/80'
                  : 'text-slate-300 hover:bg-[#37475A] hover:text-white'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-[#131921]' : item.highlight ? 'text-[#FF9900]' : 'text-slate-400'}`} />
              <span>{item.label}</span>
              {item.highlight && !isActive && (
                <span className="ml-auto w-2 h-2 rounded-full bg-[#FF9900] animate-pulse"></span>
              )}
            </button>
          );
        })}
      </div>

      {/* Book Credit License Box & Log Out */}
      <div className="space-y-3">
        <div className="bg-[#131921] border border-[#37475A] rounded-lg p-4 space-y-2 text-xs">
          <div className="flex items-center justify-between font-extrabold text-white">
            <span>Book Credits</span>
            <span className="text-[#FF9900] bg-[#232F3E] px-2 py-0.5 rounded border border-[#FF9900]/30 font-black">
              {user.book_credits_remaining ?? (user.book_credits_total - user.book_credits_used)} / {user.book_credits_total || 100}
            </span>
          </div>
          <div className="w-full h-2 bg-[#232F3E] rounded-full overflow-hidden border border-[#37475A]">
            <div
              className={`h-full transition-all duration-300 ${
                (user.book_credits_remaining ?? 100) <= 10
                  ? 'bg-rose-500'
                  : (user.book_credits_remaining ?? 100) <= 25
                  ? 'bg-amber-500'
                  : 'bg-[#FF9900]'
              }`}
              style={{
                width: `${Math.min(100, Math.max(0, ((user.book_credits_remaining ?? 100) / (user.book_credits_total || 100)) * 100))}%`
              }}
            ></div>
          </div>
          <p className="text-[11px] text-slate-400 leading-snug">
            1 credit per KDP ready PDF generation.
          </p>
        </div>

        <button
          onClick={onSignOut}
          className="w-full flex items-center justify-center space-x-2 bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/60 text-rose-300 font-bold text-xs py-2.5 rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4 text-rose-400" />
          <span>Log Out of SaaS</span>
        </button>
      </div>
    </aside>
  );
};
