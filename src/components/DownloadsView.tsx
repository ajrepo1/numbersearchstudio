/**
 * Number Search Studio - Downloads Hub
 */

import React from 'react';
import { Download, FileText, CheckCircle2, ArrowRight } from 'lucide-react';
import { BookProjectConfig, UserProfile } from '../types';

interface DownloadsViewProps {
  user: UserProfile;
  projects: BookProjectConfig[];
  onNavigate: (tab: string) => void;
  onSelectProject: (project: BookProjectConfig) => void;
}

export const DownloadsView: React.FC<DownloadsViewProps> = ({
  user,
  projects,
  onNavigate,
  onSelectProject,
}) => {
  return (
    <div className="space-y-6">
      
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Downloads Hub</h1>
        <p className="text-xs text-slate-500 mt-1">
          Access all generated KDP Interior PDFs, solution workbooks, and project configuration JSON backups.
        </p>
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-200 space-y-4">
          <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <Download className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="font-extrabold text-slate-900 text-base">No Downloads Available Yet</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Once you generate a puzzle book, your print-ready PDF files will appear here for instant re-download.
            </p>
          </div>
          <button
            onClick={() => onNavigate('create')}
            className="inline-flex items-center space-x-2 bg-blue-600 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md"
          >
            <span>Generate First Book</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
          <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs font-bold text-slate-500 uppercase tracking-wider">
            <span>Project Name</span>
            <span>KDP Specifications</span>
            <span>Download Action</span>
          </div>

          <div className="divide-y divide-slate-100">
            {projects.map((project) => (
              <div key={project.id} className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors">
                <div className="space-y-1">
                  <h3 className="font-bold text-slate-900 text-sm">
                    {project.metadata.title || 'Untitled Book'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Created {new Date(project.createdAt).toLocaleDateString()} • {project.metadata.author || 'Mindful Press'}
                  </p>
                </div>

                <div className="flex items-center space-x-3 text-xs">
                  <span className="bg-slate-100 font-mono text-slate-700 px-2.5 py-1 rounded-md border border-slate-200">
                    {project.metadata.trimSize}
                  </span>
                  <span className="bg-blue-50 text-blue-700 font-bold px-2.5 py-1 rounded-md border border-blue-200">
                    {project.metadata.puzzleCount} Puzzles
                  </span>
                </div>

                <button
                  onClick={() => onSelectProject(project)}
                  className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-xs transition-all"
                >
                  <Download className="w-4 h-4" />
                  <span>Open & Re-Download</span>
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
