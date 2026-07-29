/**
 * Number Search Studio - My Books View
 */

import React, { useState } from 'react';
import { 
  BookMarked, 
  Download, 
  Copy, 
  Trash2, 
  Edit, 
  FileText, 
  PlusCircle, 
  Check, 
  Search,
  BookOpen
} from 'lucide-react';
import { BookProjectConfig, UserProfile } from '../types';
import { generateAllBookPuzzles } from '../lib/puzzleEngine';
import { generateKdpPdfBlob } from '../lib/pdfGenerator';

interface MyBooksViewProps {
  user: UserProfile;
  projects: BookProjectConfig[];
  onSelectProject: (project: BookProjectConfig) => void;
  onDuplicateProject: (project: BookProjectConfig) => void;
  onDeleteProject: (id: string) => void;
  onNavigate: (tab: string) => void;
}

export const MyBooksView: React.FC<MyBooksViewProps> = ({
  user,
  projects,
  onSelectProject,
  onDuplicateProject,
  onDeleteProject,
  onNavigate,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const filteredProjects = projects.filter((p) =>
    (p.metadata.title || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
    (p.metadata.subtitle || '').toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Re-generate PDF on the fly for direct download
  const handleDownloadPdf = async (project: BookProjectConfig) => {
    setDownloadingId(project.id);
    try {
      const puzzles = generateAllBookPuzzles(
        project.metadata.puzzleCount,
        project.difficulty,
        project.customDifficulty,
        project.numberType,
        project.numberLength,
        project.customNumbersText
      );

      const result = await generateKdpPdfBlob({
        project,
        puzzles,
        isPro: user.plan === 'Pro'
      });

      const link = document.createElement('a');
      link.href = result.url;
      const cleanTitle = (project.metadata.title || 'Number_Search').replace(/[^a-zA-Z0-9]/g, '_');
      link.download = `${cleanTitle}_KDP_Interior.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (e) {
      console.error(e);
      alert('Failed downloading PDF.');
    } finally {
      setDownloadingId(null);
    }
  };

  // Download JSON Backup
  const handleDownloadBackupJson = (project: BookProjectConfig) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(project, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `${project.metadata.title || 'Project'}_Backup.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6">
      
      {/* Header & Search */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-slate-200">
        <div>
          <h1 className="text-2xl font-black text-slate-900 tracking-tight">My Puzzle Books</h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Manage, edit, duplicate, and download your Amazon KDP interior projects.
          </p>
        </div>

        <div className="flex items-center space-x-3 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search books..."
              className="w-full text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <button
            onClick={() => onNavigate('create')}
            className="flex items-center space-x-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-sm transition-all"
          >
            <PlusCircle className="w-4 h-4" />
            <span>New Book</span>
          </button>
        </div>
      </div>

      {/* Book Grid */}
      {filteredProjects.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-3xl border border-dashed border-slate-200 space-y-4">
          <div className="w-16 h-16 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <BookMarked className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="font-extrabold text-slate-900 text-base">No Books Found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {searchQuery ? 'No books matched your search criteria.' : 'Create your first Number Search book interior now!'}
            </p>
          </div>
          <button
            onClick={() => onNavigate('create')}
            className="inline-flex items-center space-x-2 bg-blue-600 text-white font-bold text-xs px-5 py-2.5 rounded-xl shadow-md"
          >
            <PlusCircle className="w-4 h-4" />
            <span>Create New Book</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <div
              key={project.id}
              className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between group"
            >
              {/* Cover Thumbnail Box */}
              <div className="h-44 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 p-5 text-white flex flex-col justify-between relative overflow-hidden">
                <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-blue-600/10 pointer-events-none"></div>

                <div className="flex items-center justify-between text-xs font-mono">
                  <div className="flex items-center space-x-1.5">
                    <span className="bg-blue-600 text-white font-bold px-2.5 py-0.5 rounded-full text-[10px]">
                      {project.metadata.trimSize}
                    </span>
                    {project.credit_used ? (
                      <span className="bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        Generated (0 Credits)
                      </span>
                    ) : (
                      <span className="bg-amber-500/20 text-amber-300 border border-amber-400/30 text-[10px] font-bold px-2 py-0.5 rounded-full">
                        Draft (Unused)
                      </span>
                    )}
                  </div>
                  <span className="text-slate-400">
                    {project.metadata.puzzleCount} Puzzles
                  </span>
                </div>

                <div className="space-y-1 z-10">
                  <h3 className="font-extrabold text-base leading-tight text-white line-clamp-2">
                    {project.metadata.title || 'Untitled Book'}
                  </h3>
                  {project.metadata.subtitle && (
                    <p className="text-xs text-slate-300 line-clamp-1">
                      {project.metadata.subtitle}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 z-10">
                  <span>Author: {project.metadata.author || 'N/A'}</span>
                  <span>{new Date(project.createdAt).toLocaleDateString()}</span>
                </div>
              </div>

              {/* Specs & Actions */}
              <div className="p-5 space-y-4">
                
                <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  <div>
                    <span className="text-slate-400 block text-[10px]">Difficulty</span>
                    <span className="text-slate-900 font-bold">{project.difficulty}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block text-[10px]">Number System</span>
                    <span className="text-slate-900 font-bold truncate block">{project.numberType}</span>
                  </div>
                </div>

                {/* Main Action Buttons */}
                <div className="space-y-2">
                  <button
                    onClick={() => handleDownloadPdf(project)}
                    disabled={downloadingId === project.id}
                    className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-2.5 rounded-xl shadow-xs transition-all"
                  >
                    <Download className="w-4 h-4" />
                    <span>{downloadingId === project.id ? 'Generating PDF...' : 'Download KDP PDF'}</span>
                  </button>

                  <div className="grid grid-cols-3 gap-1.5 text-xs font-semibold">
                    <button
                      onClick={() => onSelectProject(project)}
                      className="flex items-center justify-center space-x-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 rounded-lg"
                      title="Edit project"
                    >
                      <Edit className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    <button
                      onClick={() => onDuplicateProject(project)}
                      className="flex items-center justify-center space-x-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 rounded-lg"
                      title="Duplicate project"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </button>

                    <button
                      onClick={() => handleDownloadBackupJson(project)}
                      className="flex items-center justify-center space-x-1 bg-slate-100 hover:bg-slate-200 text-slate-700 py-2 rounded-lg"
                      title="Export JSON Backup"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>JSON</span>
                    </button>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex justify-end">
                  <button
                    onClick={() => onDeleteProject(project.id)}
                    className="text-xs text-red-500 hover:text-red-700 font-semibold flex items-center space-x-1 px-2 py-1 hover:bg-red-50 rounded-md"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Book</span>
                  </button>
                </div>

              </div>

            </div>
          ))}
        </div>
      )}

    </div>
  );
};
