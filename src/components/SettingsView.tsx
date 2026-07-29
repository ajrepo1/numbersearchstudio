/**
 * Number Search Studio - Settings View
 */

import React, { useState } from 'react';
import { Save, CheckCircle2, Building, ShieldCheck } from 'lucide-react';
import { DefaultSettings, TrimSize } from '../types';

interface SettingsViewProps {
  settings: DefaultSettings;
  onSaveSettings: (settings: DefaultSettings) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ settings, onSaveSettings }) => {
  const [defaultAuthor, setDefaultAuthor] = useState(settings.defaultAuthor);
  const [defaultPublisher, setDefaultPublisher] = useState(settings.defaultPublisher);
  const [copyrightText, setCopyrightText] = useState(settings.copyrightText);
  const [defaultTrimSize, setDefaultTrimSize] = useState<TrimSize>(settings.defaultTrimSize);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveSettings({
      defaultAuthor,
      defaultPublisher,
      copyrightText,
      defaultTrimSize,
      watermarkFree: true
    });
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Publisher Branding & Defaults</h1>
        <p className="text-xs text-slate-500 mt-1">
          Configure default author names, publisher details, and copyright notices automatically used for every new book.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6 shadow-xs">
        
        {/* Author & Publisher */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Default Author Name</label>
            <input
              type="text"
              value={defaultAuthor}
              onChange={(e) => setDefaultAuthor(e.target.value)}
              placeholder="e.g. Mindful Puzzle Press"
              className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-bold text-slate-700">Default Publisher Name</label>
            <input
              type="text"
              value={defaultPublisher}
              onChange={(e) => setDefaultPublisher(e.target.value)}
              placeholder="e.g. KDP Studio Press"
              className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
        </div>

        {/* Trim Size */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-700">Default Trim Size</label>
          <select
            value={defaultTrimSize}
            onChange={(e) => setDefaultTrimSize(e.target.value as TrimSize)}
            className="w-full text-sm px-3.5 py-2.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 bg-white outline-none"
          >
            <option value="8.5x11">8.5 × 11 inches (Standard Large Format)</option>
            <option value="6x9">6 × 9 inches (Pocket Edition)</option>
            <option value="7x10">7 × 10 inches (Handbook)</option>
          </select>
        </div>

        {/* Copyright Text */}
        <div className="space-y-1">
          <label className="text-xs font-bold text-slate-700">Copyright Notice Template</label>
          <textarea
            rows={3}
            value={copyrightText}
            onChange={(e) => setCopyrightText(e.target.value)}
            className="w-full text-xs p-3.5 rounded-xl border border-slate-300 focus:ring-2 focus:ring-blue-500 outline-none"
          />
        </div>

        {/* Save Button */}
        <div className="pt-2 flex items-center justify-between">
          <button
            type="submit"
            className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs px-6 py-3 rounded-xl shadow-md transition-all"
          >
            <Save className="w-4 h-4" />
            <span>Save Branding Defaults</span>
          </button>

          {savedSuccess && (
            <div className="flex items-center space-x-1.5 text-emerald-600 text-xs font-bold animate-fade-in">
              <CheckCircle2 className="w-4 h-4" />
              <span>Settings saved!</span>
            </div>
          )}
        </div>

      </form>

    </div>
  );
};
