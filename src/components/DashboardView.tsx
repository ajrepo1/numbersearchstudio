/**
 * Number Search Studio - Dashboard View
 */

import React from 'react';
import { 
  BookMarked, 
  Download, 
  Crown, 
  PlusCircle, 
  ArrowRight, 
  Sparkles, 
  CheckCircle2, 
  FileText,
  Clock,
  Layers
} from 'lucide-react';
import { BookProjectConfig, UserProfile } from '../types';
import { BOOK_TEMPLATES } from '../lib/templatesData';

interface DashboardViewProps {
  user: UserProfile;
  projects: BookProjectConfig[];
  onNavigate: (tab: string) => void;
  onUseTemplate: (templateId: string) => void;
  onSelectProject: (project: BookProjectConfig) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  user,
  projects,
  onNavigate,
  onUseTemplate,
  onSelectProject,
}) => {
  const remaining = user.book_credits_remaining ?? (user.book_credits_total - user.book_credits_used);
  const total = user.book_credits_total || 100;
  const used = user.book_credits_used || 0;
  const progressPercent = Math.min(100, Math.max(0, (remaining / total) * 100));

  // Progress Bar Color Logic:
  // Green when above 25 credits
  // Orange below or equal to 25
  // Red at 10 or fewer
  let progressBarColor = 'bg-emerald-500';
  let badgeColor = 'bg-emerald-50 text-emerald-700 border-emerald-200';
  if (remaining <= 10) {
    progressBarColor = 'bg-rose-500';
    badgeColor = 'bg-rose-50 text-rose-700 border-rose-200';
  } else if (remaining <= 25) {
    progressBarColor = 'bg-amber-500';
    badgeColor = 'bg-amber-50 text-amber-700 border-amber-200';
  }

  return (
    <div className="space-y-8">
      
      {/* BOOK CREDITS TOP CARD (PRIMARY REQUIREMENT) */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2">
              <span className="text-xs font-black uppercase tracking-wider text-blue-600 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
                PRO COMMERCIAL LICENSE
              </span>
              <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${badgeColor}`}>
                {remaining > 0 ? `${remaining} Credits Left` : '0 Credits Left'}
              </span>
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center space-x-2">
              <span>Book Credits</span>
            </h2>
            <p className="text-xs text-slate-500">
              Each completed KDP-ready book uses exactly 1 credit regardless of puzzle count (25 to 200 puzzles).
            </p>
          </div>

          <div className="flex items-center space-x-6 sm:text-right">
            <div>
              <p className="text-3xl font-black text-slate-900 tracking-tight">
                {remaining} <span className="text-slate-400 text-lg font-bold">/ {total}</span>
              </p>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Remaining</p>
            </div>
            <div className="h-10 w-px bg-slate-200 hidden sm:block"></div>
            <div>
              <p className="text-3xl font-black text-slate-700 tracking-tight">{used}</p>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Used</p>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="w-full h-3.5 bg-slate-100 rounded-full overflow-hidden p-0.5 border border-slate-200">
            <div
              className={`h-full rounded-full transition-all duration-500 ${progressBarColor}`}
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
          <div className="flex justify-between items-center text-[11px] font-semibold text-slate-500">
            <span>{remaining} / {total} Remaining</span>
            <span>{used} Used</span>
          </div>
        </div>

        {/* NO CREDITS WARNING BANNER */}
        {remaining <= 0 && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 text-rose-800 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
            <div className="space-y-1">
              <p className="font-extrabold text-sm text-rose-900">
                You have used all 100 Book Credits included with your purchase.
              </p>
              <p className="text-rose-700">
                Existing projects remain fully accessible. You can view, edit, download, duplicate, and delete existing projects anytime. Only NEW book generation is disabled.
              </p>
            </div>
            <button
              onClick={() => onNavigate('my-books')}
              className="bg-rose-600 hover:bg-rose-700 text-white font-bold px-4 py-2 rounded-xl whitespace-nowrap shadow-xs transition-colors text-xs"
            >
              Access Existing Books
            </button>
          </div>
        )}
      </div>

      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-blue-800 rounded-3xl p-6 sm:p-8 text-white shadow-xl shadow-blue-500/10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-xl">
          <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-md px-3 py-1 rounded-full text-xs font-semibold text-blue-100">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>KDP Interior Engine Ready</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Create Unlimited KDP Number Search Books in Minutes
          </h1>
          <p className="text-blue-100 text-sm leading-relaxed">
            Generate 100% print-ready interior PDFs for Amazon KDP with validated grids, embedded solutions, and zero design hassle.
          </p>
        </div>

        <button
          onClick={() => onNavigate('create')}
          className="flex items-center space-x-3 bg-white text-blue-700 hover:bg-blue-50 font-bold px-6 py-3.5 rounded-2xl shadow-lg transition-all hover:scale-102 active:scale-98 text-sm"
        >
          <PlusCircle className="w-5 h-5 text-blue-600" />
          <span>Launch Generator</span>
          <ArrowRight className="w-4 h-4 text-blue-600" />
        </button>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Books Created */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500">Books Created</p>
            <p className="text-2xl font-extrabold text-slate-900">{user.booksCreatedCount || projects.length}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <BookMarked className="w-6 h-6" />
          </div>
        </div>

        {/* Total Downloads */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500">Total PDF Downloads</p>
            <p className="text-2xl font-extrabold text-slate-900">{user.totalDownloadsCount}</p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Download className="w-6 h-6" />
          </div>
        </div>

        {/* Current Plan */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500">Current Plan</p>
            <p className="text-2xl font-extrabold text-slate-900 flex items-center space-x-2">
              <span>{user.plan}</span>
              {user.plan === 'Pro' && <Crown className="w-5 h-5 text-amber-500 fill-amber-500" />}
            </p>
          </div>
          <button
            onClick={() => onNavigate('billing')}
            className="text-xs font-bold text-blue-600 hover:text-blue-700 bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200"
          >
            Manage
          </button>
        </div>

        {/* Validation Status */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-slate-500">Grid Algorithm</p>
            <p className="text-sm font-bold text-emerald-600 flex items-center space-x-1">
              <CheckCircle2 className="w-4 h-4" />
              <span>100% Deterministic</span>
            </p>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
            <Layers className="w-6 h-6" />
          </div>
        </div>

      </div>

      {/* Quick Template Launch */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Start from a Best-Selling KDP Template</h2>
            <p className="text-xs text-slate-500">One-click setup configured for high converting Amazon niches</p>
          </div>
          <button
            onClick={() => onNavigate('templates')}
            className="text-xs font-bold text-blue-600 hover:text-blue-700 flex items-center space-x-1"
          >
            <span>View All Templates</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {BOOK_TEMPLATES.slice(0, 3).map((tpl) => (
            <div
              key={tpl.id}
              className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-blue-300 hover:shadow-md transition-all flex flex-col justify-between space-y-4 group"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    {tpl.badge}
                  </span>
                  <span className="text-xs font-medium text-slate-400">
                    {tpl.config.metadata?.trimSize}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900 text-sm group-hover:text-blue-600 transition-colors">
                  {tpl.title}
                </h3>
                <p className="text-xs text-slate-500 line-clamp-2">
                  {tpl.description}
                </p>
              </div>

              <button
                onClick={() => onUseTemplate(tpl.id)}
                className="w-full flex items-center justify-center space-x-2 bg-slate-100 hover:bg-blue-600 hover:text-white text-slate-700 font-semibold text-xs py-2.5 rounded-xl transition-all"
              >
                <span>Use This Template</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Books Section */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-blue-600" />
            <h2 className="text-lg font-bold text-slate-900">Recent Projects</h2>
          </div>
          {projects.length > 0 && (
            <button
              onClick={() => onNavigate('my-books')}
              className="text-xs font-bold text-blue-600 hover:text-blue-700"
            >
              View All ({projects.length})
            </button>
          )}
        </div>

        {projects.length === 0 ? (
          <div className="text-center py-12 space-y-3 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
            <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
              <FileText className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <p className="font-bold text-slate-800 text-sm">No Puzzle Books Generated Yet</p>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Create your first Amazon KDP ready Number Search book in less than 2 minutes.
              </p>
            </div>
            <button
              onClick={() => onNavigate('create')}
              className="inline-flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2.5 rounded-xl shadow-sm transition-all"
            >
              <PlusCircle className="w-4 h-4" />
              <span>Create First Book</span>
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-bold text-slate-400 uppercase tracking-wider">
                  <th className="py-3 px-4">Book Title</th>
                  <th className="py-3 px-4">Trim Size</th>
                  <th className="py-3 px-4">Puzzles</th>
                  <th className="py-3 px-4">Difficulty</th>
                  <th className="py-3 px-4">Created Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {projects.slice(0, 5).map((project) => (
                  <tr key={project.id} className="hover:bg-slate-50 transition-colors">
                    <td className="py-3.5 px-4 font-semibold text-slate-900">
                      {project.metadata.title || 'Untitled Book'}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-mono text-xs">
                      {project.metadata.trimSize}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-semibold">
                      {project.metadata.puzzleCount}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-block bg-slate-100 text-slate-700 text-xs font-bold px-2.5 py-0.5 rounded-md border border-slate-200">
                        {project.difficulty}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 text-xs">
                      {new Date(project.createdAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <button
                        onClick={() => onSelectProject(project)}
                        className="text-xs font-bold text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded-lg border border-blue-200 transition-colors"
                      >
                        Open Workspace
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
};
