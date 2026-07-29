/**
 * Number Search Studio - Templates View
 */

import React, { useState } from 'react';
import { Sparkles, ArrowRight, CheckCircle2 } from 'lucide-react';
import { BOOK_TEMPLATES } from '../lib/templatesData';

interface TemplatesViewProps {
  onUseTemplate: (templateId: string) => void;
}

export const TemplatesView: React.FC<TemplatesViewProps> = ({ onUseTemplate }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = ['All', 'Popular KDP', 'Seniors', 'Math & Science', 'Pocket Size', 'Extreme Challenge'];

  const filteredTemplates = BOOK_TEMPLATES.filter((tpl) =>
    selectedCategory === 'All' || tpl.category === selectedCategory
  );

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="pb-4 border-b border-slate-200">
        <h1 className="text-2xl font-black text-slate-900 tracking-tight flex items-center space-x-2">
          <span>KDP Puzzle Book Templates</span>
          <Sparkles className="w-5 h-5 text-amber-500 fill-amber-500" />
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Pre-designed interior configurations benchmarked against top Amazon KDP best-sellers.
        </p>
      </div>

      {/* Category Filter Pills */}
      <div className="flex flex-wrap gap-2">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all border ${
              selectedCategory === cat
                ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Templates Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTemplates.map((tpl) => (
          <div
            key={tpl.id}
            className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-lg transition-all flex flex-col justify-between group"
          >
            {/* Header Gradient Box */}
            <div className={`p-6 bg-gradient-to-br ${tpl.previewColor} text-white space-y-3 relative`}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-white/20 backdrop-blur-md text-white border border-white/30">
                  {tpl.badge}
                </span>
                <span className="text-xs font-mono font-bold opacity-90">
                  {tpl.config.metadata?.trimSize}
                </span>
              </div>

              <div className="space-y-1">
                <h3 className="font-extrabold text-lg leading-snug">{tpl.title}</h3>
                <p className="text-xs opacity-90 line-clamp-2">{tpl.description}</p>
              </div>
            </div>

            {/* Template Specs List */}
            <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
              <div className="space-y-2 text-xs text-slate-600">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400">Puzzle Count</span>
                  <span className="font-bold text-slate-900">{tpl.config.metadata?.puzzleCount} Puzzles</span>
                </div>

                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400">Difficulty</span>
                  <span className="font-bold text-slate-900">{tpl.config.difficulty}</span>
                </div>

                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400">Number System</span>
                  <span className="font-bold text-slate-900">{tpl.config.numberType}</span>
                </div>

                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-400">Digit Length</span>
                  <span className="font-bold text-slate-900">{tpl.config.numberLength}</span>
                </div>
              </div>

              <button
                onClick={() => onUseTemplate(tpl.id)}
                className="w-full flex items-center justify-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs py-3 rounded-xl shadow-md transition-all hover:scale-101 active:scale-99"
              >
                <span>Use This Template</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
