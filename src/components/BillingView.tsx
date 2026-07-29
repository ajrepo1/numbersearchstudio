/**
 * Number Search Studio - Billing & Licensing View
 */

import React from 'react';
import { Crown, Check, ShieldCheck, Zap, BookMarked, Sparkles } from 'lucide-react';
import { UserProfile } from '../types';

interface BillingViewProps {
  user: UserProfile;
  onTogglePlan: () => void;
}

export const BillingView: React.FC<BillingViewProps> = ({ user }) => {
  const remaining = user.book_credits_remaining ?? (user.book_credits_total - user.book_credits_used);

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center space-x-2 bg-emerald-50 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full border border-emerald-200">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span>One-Time Purchase Lifetime License</span>
        </div>
        <h1 className="text-3xl font-black text-slate-900 tracking-tight">
          Lifetime License • 100 Complete Book Credits
        </h1>
        <p className="text-sm text-slate-500 max-w-lg mx-auto">
          No monthly subscriptions. No recurring fees. No free plan limits. Generate full 25 to 200 puzzle KDP-ready interior books ready for Amazon.
        </p>
      </div>

      {/* Credit Status Card */}
      <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h2 className="text-xl font-extrabold text-slate-900">Your Book Credit Account Balance</h2>
            <p className="text-xs text-slate-500">
              Generating a NEW complete puzzle book uses 1 credit. Editing, re-downloading, or viewing existing books uses 0 credits.
            </p>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-2xl px-6 py-3 text-right">
            <p className="text-2xl font-black text-blue-700">{remaining} / {user.book_credits_total || 100}</p>
            <p className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">Book Credits Remaining</p>
          </div>
        </div>
      </div>

      {/* Pricing Banner */}
      <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 text-white rounded-3xl p-8 shadow-2xl relative overflow-hidden space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b border-white/10 pb-6">
          <div className="space-y-2">
            <span className="bg-amber-400 text-slate-900 text-[10px] font-black uppercase px-3 py-1 rounded-full tracking-wider">
              COMMERCIAL LICENSE INCLUDED
            </span>
            <h2 className="text-2xl font-black text-white">Complete Number Search Studio Pro</h2>
            <p className="text-xs text-blue-200 leading-relaxed max-w-md">
              Create up to 100 complete print-ready interior PDFs for Amazon KDP. Includes title, copyright, how-to-play, puzzle, and solution pages.
            </p>
          </div>

          <div className="text-right">
            <p className="text-2xl font-black text-white">Full License</p>
            <p className="text-xs text-slate-300 font-medium">Lifetime Access</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-200">
          <div className="flex items-center space-x-2">
            <Check className="w-4 h-4 text-amber-400 font-bold" />
            <span className="font-bold text-white">100 Complete Book Generation Credits</span>
          </div>
          <div className="flex items-center space-x-2">
            <Check className="w-4 h-4 text-amber-400 font-bold" />
            <span>Generate 25, 50, 75, 100, 150, or 200 Puzzle Books</span>
          </div>
          <div className="flex items-center space-x-2">
            <Check className="w-4 h-4 text-amber-400 font-bold" />
            <span>100% Watermark-Free Commercial PDF Exports</span>
          </div>
          <div className="flex items-center space-x-2">
            <Check className="w-4 h-4 text-amber-400 font-bold" />
            <span>Editing & Re-downloading Existing Books = 0 Credits</span>
          </div>
          <div className="flex items-center space-x-2">
            <Check className="w-4 h-4 text-amber-400 font-bold" />
            <span>300 DPI Vector PDF Formatting for 6x9, 7x10, 8.5x11 KDP</span>
          </div>
          <div className="flex items-center space-x-2">
            <Check className="w-4 h-4 text-amber-400 font-bold" />
            <span>13 Number Systems (Primes, Pi, Binary, Random)</span>
          </div>
        </div>
      </div>

    </div>
  );
};
