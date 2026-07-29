/**
 * Number Search Studio - Sales Page Component
 * Modeled strictly after Fast AI Factory FE Product Launch Sales Pages
 * Theme: Warm White/Cream background, Serif headlines with pastel yellow highlight boxes
 */

import React, { useState } from 'react';
import { 
  Sparkles, 
  CheckCircle2, 
  Zap, 
  BookOpen, 
  Download, 
  ShieldCheck, 
  ArrowRight, 
  Star, 
  Award, 
  Layers, 
  Sliders, 
  Clock, 
  Grid, 
  FileText, 
  DollarSign, 
  HelpCircle, 
  ChevronDown, 
  ChevronUp, 
  Check, 
  X, 
  Gift, 
  Globe, 
  Flame, 
  Eye,
  RefreshCw,
  AlertTriangle,
  Lightbulb,
  MousePointerClick
} from 'lucide-react';
import { generateSinglePuzzle } from '../lib/puzzleEngine';
import { GeneratedPuzzle } from '../types';

interface SalesPageViewProps {
  onNavigate: (path: string) => void;
}

export const SalesPageView: React.FC<SalesPageViewProps> = ({ onNavigate }) => {
  // Demo State for Interactive Puzzle Generator
  const [demoDifficulty, setDemoDifficulty] = useState<'Easy' | 'Medium' | 'Hard' | 'Extreme' | 'Ultra Extreme'>('Medium');
  const [demoPuzzle, setDemoPuzzle] = useState<GeneratedPuzzle | null>(() => 
    generateSinglePuzzle(1, 'Demo Puzzle', {
      gridSize: 20,
      numberCount: 15,
      allowedDirections: ['H', 'V', 'D'],
      density: 'Medium'
    }, 'Random Numbers', '5 Digits')
  );
  const [showSolution, setShowSolution] = useState<boolean>(false);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Generate new demo puzzle
  const handleGenerateDemo = (level: 'Easy' | 'Medium' | 'Hard' | 'Extreme' | 'Ultra Extreme') => {
    setDemoDifficulty(level);
    setShowSolution(false);
    
    let size = 15;
    let count = 10;
    if (level === 'Medium') { size = 20; count = 15; }
    if (level === 'Hard') { size = 25; count = 20; }
    if (level === 'Extreme') { size = 30; count = 30; }
    if (level === 'Ultra Extreme') { size = 32; count = 50; }

    const newPuz = generateSinglePuzzle(1, `Demo ${level} Puzzle`, {
      gridSize: size,
      numberCount: count,
      allowedDirections: ['H', 'HR', 'V', 'VR', 'D', 'DR'],
      density: 'Maximum'
    }, 'Random Numbers', level === 'Ultra Extreme' ? '5 Digits' : '4 Digits');

    setDemoPuzzle(newPuz);
  };

  // Helper to check if a cell is part of a placement for solutions
  const isCellInPlacement = (r: number, c: number): boolean => {
    if (!demoPuzzle || !showSolution) return false;
    return demoPuzzle.placements.some(p => p.cells.some(([cr, cc]) => cr === r && cc === c));
  };

  const toggleFaq = (idx: number) => {
    setOpenFaq(openFaq === idx ? null : idx);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-slate-800 font-sans selection:bg-amber-200 selection:text-slate-900 relative">
      
      {/* Background Dot Pattern Overlay */}
      <div 
        className="absolute inset-0 opacity-40 pointer-events-none"
        style={{
          backgroundImage: `radial-gradient(#CBD5E1 1px, transparent 1px)`,
          backgroundSize: '24px 24px'
        }}
      ></div>

      {/* 🚀 Top Navigation Header */}
      <nav className="border-b border-amber-200/60 bg-[#FAF8F5]/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-slate-900 flex items-center justify-center text-amber-300 shadow-md">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <span className="font-serif font-black text-xl text-slate-950 tracking-tight">
                Number Search <span className="text-amber-600">Studio</span>
              </span>
              <span className="ml-2 bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-200 hidden sm:inline-block">
                FE Launch Edition
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <a
              href="#pricing"
              className="text-xs font-bold text-slate-700 hover:text-slate-950 hidden sm:inline-block px-3 py-2"
            >
              Pricing
            </a>
            <button
              onClick={() => onNavigate('/login')}
              className="bg-white hover:bg-slate-100 text-slate-900 border border-slate-300 font-extrabold text-xs px-4 py-2 rounded-xl shadow-xs transition-all"
            >
              Member Login
            </button>
            <button
              onClick={() => {
                const el = document.getElementById('pricing');
                if (el) el.scrollIntoView({ behavior: 'smooth' });
                else onNavigate('/login');
              }}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm px-4 py-2 rounded-xl shadow-md border border-amber-400 transition-all flex items-center space-x-1.5"
            >
              <span>Buy Now ($17)</span>
              <ArrowRight className="w-4 h-4 text-slate-950" />
            </button>
          </div>
        </div>
      </nav>

      {/* 🌟 HERO SECTION */}
      <section className="pt-10 pb-16 px-4 sm:px-6 max-w-5xl mx-auto text-center relative">
        
        {/* ⚠️ Attention Pill Badge */}
        <div className="inline-flex items-center space-x-2 bg-[#FFFBEB] border border-[#FDE68A] text-[#B45309] px-5 py-2 rounded-full text-xs sm:text-sm font-extrabold tracking-wide shadow-sm mb-8">
          <AlertTriangle className="w-4 h-4 text-[#D97706] flex-shrink-0" />
          <span className="uppercase">ATTENTION: FINALLY... THE ULTIMATE NUMBER SEARCH PUZZLE BOOK CREATOR HAS ARRIVED</span>
        </div>

        {/* 📜 Main Headline in Playfair Display Serif with Pastel Highlights */}
        <h1 className="font-serif font-black text-3xl sm:text-5xl lg:text-6xl text-slate-950 leading-[1.25] sm:leading-[1.2] max-w-4xl mx-auto tracking-tight">
          Publish A Complete{' '}
          <span className="bg-[#FEF3C7] px-3 py-0.5 rounded-xl text-slate-950 border border-[#FDE68A] inline-block my-1 shadow-xs">
            Number Search
          </span>{' '}
          <span className="bg-[#FEF3C7] px-3 py-0.5 rounded-xl text-slate-950 border border-[#FDE68A] inline-block my-1 shadow-xs">
            Puzzle Book
          </span>{' '}
          In Minutes Without Designing A Single Page
        </h1>

        {/* Subheadline */}
        <p className="mt-6 text-slate-600 text-base sm:text-xl max-w-2xl mx-auto font-normal leading-relaxed">
          Generate 100% KDP-compliant interior PDFs with up to <strong className="text-slate-900 font-black bg-amber-100/80 px-1.5 py-0.5 rounded">10,000 numbers per book</strong>, automatic indexed answer keys, custom pattern generators, and full commercial rights included.
        </p>

        {/* 4 Feature Badges Grid (Matching User Screenshot Layout) */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-4xl mx-auto">
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 text-center shadow-xs hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl inline-flex items-center justify-center mb-3">
              <BookOpen className="w-6 h-6" />
            </div>
            <h4 className="font-serif font-bold text-slate-900 text-base">Ready to Publish</h4>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 text-center shadow-xs hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl inline-flex items-center justify-center mb-3">
              <Clock className="w-6 h-6" />
            </div>
            <h4 className="font-serif font-bold text-slate-900 text-base">Save Time And Effort</h4>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 text-center shadow-xs hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl inline-flex items-center justify-center mb-3">
              <Lightbulb className="w-6 h-6" />
            </div>
            <h4 className="font-serif font-bold text-slate-900 text-base">No Skills Needed</h4>
          </div>

          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 text-center shadow-xs hover:shadow-md transition-shadow">
            <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl inline-flex items-center justify-center mb-3">
              <MousePointerClick className="w-6 h-6" />
            </div>
            <h4 className="font-serif font-bold text-slate-900 text-base">Easy To Use</h4>
          </div>
        </div>

        {/* Big Action Button */}
        <div className="mt-10 flex flex-col items-center justify-center space-y-3">
          <button
            onClick={() => {
              const el = document.getElementById('pricing');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
              else onNavigate('/login');
            }}
            className="w-full sm:w-auto bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-lg sm:text-xl px-10 py-4 rounded-2xl shadow-xl shadow-amber-500/20 border-2 border-amber-400 transition-all hover:scale-105 active:scale-95 flex items-center justify-center space-x-3 group"
          >
            <span>GET INSTANT ACCESS TO NUMBER SEARCH STUDIO</span>
            <ArrowRight className="w-6 h-6 group-hover:translate-x-1 transition-transform" />
          </button>

          <p className="text-xs text-slate-500 font-medium">
            🔒 30-Day Money Back Guarantee • Commercial License Included • Zero Monthly Fees
          </p>
        </div>

      </section>

      {/* 🖼️ SOFTWARE INTERFACE SHOWCASE */}
      <section className="py-8 px-4 sm:px-6 max-w-5xl mx-auto">
        <div className="bg-white border border-slate-200 rounded-3xl p-4 sm:p-6 shadow-2xl shadow-slate-200">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100 text-xs text-slate-400">
            <div className="flex space-x-1.5">
              <div className="w-3 h-3 rounded-full bg-rose-400"></div>
              <div className="w-3 h-3 rounded-full bg-amber-400"></div>
              <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
            </div>
            <span className="font-mono text-slate-500 font-bold">Number Search Studio - Interactive PDF Creator</span>
            <span className="bg-emerald-100 text-emerald-800 font-bold text-[10px] px-2.5 py-0.5 rounded-full border border-emerald-200">
              KDP PDF READY
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
            
            {/* Control Panel Mock */}
            <div className="bg-slate-50 border border-slate-200/80 p-5 rounded-2xl space-y-4 text-left">
              <span className="text-xs font-black text-slate-900 uppercase tracking-wider block">1. Select Preset</span>
              <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                <div className="p-2 bg-white border border-slate-200 rounded-lg text-slate-700 text-center">Easy (15×15)</div>
                <div className="p-2 bg-white border border-slate-200 rounded-lg text-slate-700 text-center">Medium (20×20)</div>
                <div className="p-2 bg-white border border-slate-200 rounded-lg text-slate-700 text-center">Hard (25×25)</div>
                <div className="p-2 bg-white border border-slate-200 rounded-lg text-slate-700 text-center">Extreme (30×30)</div>
              </div>

              <div className="p-3 bg-amber-100/80 border border-amber-200 rounded-xl text-center space-y-1">
                <span className="text-xs font-extrabold text-amber-900 block">🔥 ULTRA EXTREME PRESET</span>
                <span className="text-[11px] text-amber-800">32×32 Grid • 50 Numbers/Puzzle • <strong>10,000 Numbers in 1 Book</strong></span>
              </div>

              <span className="text-xs font-black text-slate-900 uppercase tracking-wider block pt-2">2. Pattern Type</span>
              <div className="text-xs text-slate-600 space-y-1 font-medium">
                <div>• Random Numbers (3 to 6 digits)</div>
                <div>• Historical Years (1920-2026)</div>
                <div>• Palindromes & Primes</div>
                <div>• Phone Numbers & Math Constants</div>
              </div>

              <button 
                onClick={() => onNavigate('/login')}
                className="w-full bg-slate-900 text-white font-bold text-xs py-2.5 rounded-xl shadow-md hover:bg-slate-800 transition-colors"
              >
                Generate Interior PDF (Member Login Required)
              </button>
            </div>

            {/* Live Interior PDF Output Mock */}
            <div className="md:col-span-2 bg-[#FAFAFA] border border-slate-200 p-6 rounded-2xl text-left space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <span className="font-serif font-black text-slate-900 text-base">PUZZLE #1</span>
                <span className="text-xs text-slate-500 font-medium">Find 50 Numbers in Grid</span>
              </div>

              {/* Grid Box */}
              <div className="bg-white p-4 rounded-xl border border-slate-300 font-mono text-[10px] leading-relaxed tracking-widest text-center font-bold text-slate-800 shadow-xs">
                7 4 1 9 0 2 8 3 7 1 9 4 0 2 8 4 7 1 9 3 0 2 8 4 7 1 0 2 9 3 8 1<br/>
                1 0 4 8 2 9 3 8 1 0 4 7 2 9 1 0 4 8 2 9 3 8 1 0 4 8 2 9 1 0 4 8<br/>
                9 3 8 1 0 4 8 2 9 1 0 4 8 2 9 3 8 1 0 4 8 2 9 1 0 4 8 2 9 3 8 1<br/>
                4 8 2 9 3 8 1 0 4 8 2 9 1 0 4 8 2 9 3 8 1 0 4 8 2 9 1 0 4 8 2 9<br/>
                0 4 8 2 9 1 0 4 8 2 9 3 8 1 0 4 8 2 9 1 0 4 8 2 9 3 8 1 0 4 8 2
              </div>

              {/* Number Bank */}
              <div className="border-t border-slate-200 pt-3">
                <span className="text-[11px] font-bold text-slate-800 block mb-1">NUMBER BANK (Compact 6-Column Layout):</span>
                <div className="grid grid-cols-6 gap-1 text-[9px] font-bold text-slate-700 font-mono">
                  <span>☐ 1984</span> <span>☐ 2024</span> <span>☐ 1092</span> <span>☐ 3849</span> <span>☐ 5012</span> <span>☐ 8891</span>
                  <span>☐ 7721</span> <span>☐ 9012</span> <span>☐ 4410</span> <span>☐ 6129</span> <span>☐ 8301</span> <span>☐ 1945</span>
                </div>
              </div>

              <div className="text-[11px] text-emerald-700 font-semibold flex items-center space-x-1 pt-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>100% KDP Bleed & Margin Safety Boundaries Built-In</span>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 📈 THE MARKET OPPORTUNITY */}
      <section className="py-16 bg-white border-y border-slate-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <span className="text-xs font-black text-amber-800 uppercase tracking-widest bg-amber-100 px-3 py-1 rounded-full border border-amber-200">
              MASSIVE KDP DEMAND
            </span>
            <h2 className="font-serif font-black text-2xl sm:text-4xl text-slate-950">
              Why Number Search Books Sell Out On Amazon Every Single Month
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Standard word search books are limited by language. But numbers? <strong className="text-slate-900">Numbers are universally understood by buyers in all 15 Amazon marketplaces!</strong>
            </p>
          </div>

          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#FAF8F5] border border-slate-200 p-6 rounded-2xl space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 font-black flex items-center justify-center text-lg">
                1
              </div>
              <h3 className="font-serif font-bold text-lg text-slate-900">Global Audience Sales</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Publish once and tap into Amazon US, UK, Germany, Japan, France, and Canada without paying a single dollar in translation fees.
              </p>
            </div>

            <div className="bg-[#FAF8F5] border border-slate-200 p-6 rounded-2xl space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 font-black flex items-center justify-center text-lg">
                2
              </div>
              <h3 className="font-serif font-bold text-lg text-slate-900">Addictive Senior Demand</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Seniors, adults, and puzzle enthusiasts buy number search books in bulk to maintain focus, brain agility, and short-term memory.
              </p>
            </div>

            <div className="bg-[#FAF8F5] border border-slate-200 p-6 rounded-2xl space-y-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 font-black flex items-center justify-center text-lg">
                3
              </div>
              <h3 className="font-serif font-bold text-lg text-slate-900">High Royalty Series</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Number search fans finish books rapidly and buy entire series (Volume 1 to 10). Create an entire catalog in a single afternoon.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 🧪 LIVE INTERACTIVE GENERATOR TEST DRIVE */}
      <section className="py-16 px-4 sm:px-6 max-w-4xl mx-auto text-center space-y-8">
        <div className="space-y-2">
          <span className="text-xs font-black text-blue-700 uppercase tracking-widest bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
            Interactive Software Engine
          </span>
          <h2 className="font-serif font-black text-2xl sm:text-4xl text-slate-950">
            Try Generating A Live Puzzle Right Here!
          </h2>
          <p className="text-xs sm:text-sm text-slate-600">
            Click any difficulty preset below to generate a live, error-free puzzle grid with its answer key!
          </p>
        </div>

        {/* Buttons */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {(['Easy', 'Medium', 'Hard', 'Extreme', 'Ultra Extreme'] as const).map((lvl) => (
            <button
              key={lvl}
              onClick={() => handleGenerateDemo(lvl)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                demoDifficulty === lvl
                  ? 'bg-amber-500 text-slate-950 shadow-md font-extrabold'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
              }`}
            >
              {lvl} {lvl === 'Ultra Extreme' && '🔥 (32×32 Grid)'}
            </button>
          ))}

          <button
            onClick={() => handleGenerateDemo(demoDifficulty)}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-900 hover:bg-slate-800 text-white flex items-center space-x-1.5 transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5 text-amber-400" />
            <span>Regenerate Grid</span>
          </button>
        </div>

        {/* Demo Grid Output */}
        {demoPuzzle && (
          <div className="bg-white border border-slate-200 p-6 rounded-3xl max-w-2xl mx-auto text-left space-y-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h4 className="font-serif font-extrabold text-slate-900 text-base">
                  Live Preview: {demoPuzzle.title} ({demoPuzzle.gridSize}×{demoPuzzle.gridSize})
                </h4>
                <p className="text-xs text-slate-500">{demoPuzzle.numbers.length} Numbers To Find</p>
              </div>

              <button
                onClick={() => setShowSolution(!showSolution)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center space-x-1.5 ${
                  showSolution
                    ? 'bg-amber-400 text-slate-950 font-extrabold'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <Eye className="w-3.5 h-3.5" />
                <span>{showSolution ? 'Hide Solution' : 'Show Answer Key'}</span>
              </button>
            </div>

            {/* Grid Cells */}
            <div className="overflow-x-auto pb-2 flex justify-center">
              <div 
                className="grid gap-0.5 font-mono text-[10px] sm:text-xs font-bold select-none p-3 bg-slate-50 text-slate-900 rounded-xl border border-slate-200"
                style={{
                  gridTemplateColumns: `repeat(${demoPuzzle.gridSize}, minmax(0, 1fr))`
                }}
              >
                {demoPuzzle.grid.map((row, r) =>
                  row.map((char, c) => {
                    const isSolved = isCellInPlacement(r, c);
                    return (
                      <span
                        key={`${r}-${c}`}
                        className={`w-5 h-5 sm:w-5.5 sm:h-5.5 flex items-center justify-center rounded-xs transition-colors ${
                          isSolved
                            ? 'bg-amber-400 text-slate-950 font-black ring-1 ring-amber-500'
                            : 'text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        {char}
                      </span>
                    );
                  })
                )}
              </div>
            </div>

            {/* Number List */}
            <div className="border-t border-slate-100 pt-3">
              <span className="text-xs font-bold text-slate-800 block mb-2">NUMBER BANK:</span>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 text-xs font-mono font-medium text-slate-700">
                {demoPuzzle.numbers.map((n) => (
                  <span key={n} className="bg-slate-50 px-2 py-1 rounded border border-slate-200 text-center">
                    {n}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* 🆚 COMPARISON TABLE */}
      <section className="py-16 bg-white border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-10">
          <div className="text-center space-y-2">
            <h2 className="font-serif font-black text-2xl sm:text-4xl text-slate-950">
              Manual Designing vs. Number Search Studio
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">See why smart publishers choose automation</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Old Way */}
            <div className="bg-rose-50/60 border border-rose-200 p-6 rounded-2xl space-y-4">
              <div className="flex items-center space-x-2 text-rose-700 font-serif font-bold text-lg border-b border-rose-200 pb-2">
                <X className="w-5 h-5 text-rose-600" />
                <span>The Manual Old Way</span>
              </div>
              <ul className="space-y-3 text-xs text-slate-700">
                <li className="flex items-start space-x-2">
                  <X className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                  <span>40+ grueling hours in Canva or Illustrator attempting to align number grids manually.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <X className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                  <span>Accidental duplicates causing unsolvable puzzles and 1-star negative reviews on Amazon.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <X className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                  <span>Hiring expensive freelancers on Fiverr charging $150 to $300 per interior file.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <X className="w-4 h-4 text-rose-500 flex-shrink-0 mt-0.5" />
                  <span>KDP interior uploads rejected due to margin errors, missing bleed, or cut-off numbers.</span>
                </li>
              </ul>
            </div>

            {/* New Way */}
            <div className="bg-emerald-50/60 border border-emerald-200 p-6 rounded-2xl space-y-4 shadow-sm">
              <div className="flex items-center space-x-2 text-emerald-800 font-serif font-bold text-lg border-b border-emerald-200 pb-2">
                <Check className="w-5 h-5 text-emerald-600" />
                <span>Number Search Studio</span>
              </div>
              <ul className="space-y-3 text-xs text-slate-800">
                <li className="flex items-start space-x-2">
                  <Check className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>Generate a complete 200-page interior with answer keys in under 60 seconds!</span>
                </li>
                <li className="flex items-start space-x-2">
                  <Check className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>100% mathematically verified placement logic guarantees solvable, zero-error grids.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <Check className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>Zero monthly fees. Pay once and keep 100% of your royalties and profits forever.</span>
                </li>
                <li className="flex items-start space-x-2">
                  <Check className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                  <span>Instant 300 DPI vector PDF exports ready for 8.5×11, 6×9 & 7×10 trim sizes.</span>
                </li>
              </ul>
            </div>

          </div>
        </div>
      </section>

      {/* 🚀 3-STEP WORKFLOW */}
      <section className="py-16 px-4 sm:px-6 max-w-5xl mx-auto text-center space-y-12">
        <div className="space-y-2">
          <span className="text-xs font-black text-amber-800 uppercase tracking-widest bg-amber-100 px-3 py-1 rounded-full border border-amber-200">
            EASY 3-STEP PROCESS
          </span>
          <h2 className="font-serif font-black text-2xl sm:text-4xl text-slate-950">
            How To Create Your First Bestseller In 3 Minutes
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-3 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 font-black flex items-center justify-center text-base">
              1
            </div>
            <h3 className="font-serif font-bold text-slate-900 text-lg">Pick Book Settings</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Select trim size (8.5×11, 6×9, 7×10), puzzle count (25-200), and choose from 5 difficulty presets including Ultra Extreme.
            </p>
          </div>

          <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-3 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 font-black flex items-center justify-center text-base">
              2
            </div>
            <h3 className="font-serif font-bold text-slate-900 text-lg">Choose Pattern Type</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Choose from 12 built-in number algorithms (Random, Historical Years, Palindromes, Prime Numbers, or custom list upload).
            </p>
          </div>

          <div className="bg-white border border-slate-200 p-6 rounded-2xl space-y-3 shadow-xs">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-slate-950 font-black flex items-center justify-center text-base">
              3
            </div>
            <h3 className="font-serif font-bold text-slate-900 text-lg">Download Print PDF</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Click export to get a 300 DPI print-ready PDF complete with title page, instructions, puzzles, and indexed answer keys.
            </p>
          </div>
        </div>
      </section>

      {/* 🎁 EXCLUSIVE BONUSES */}
      <section className="py-16 bg-white border-t border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-8">
          <div className="text-center space-y-2">
            <span className="text-xs font-black text-amber-800 uppercase tracking-widest bg-amber-100 px-3 py-1 rounded-full border border-amber-200">
              FREE LAUNCH BONUSES
            </span>
            <h2 className="font-serif font-black text-2xl sm:text-4xl text-slate-950">
              Included Free With Your Software Access Today
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#FAF8F5] border border-slate-200 p-6 rounded-2xl space-y-3">
              <span className="text-[10px] font-black text-amber-700 uppercase tracking-wide">BONUS #1 ($47 VALUE)</span>
              <h3 className="font-serif font-bold text-slate-900 text-base">KDP Book Cover Template Matrix</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Exact pixel and millimeter spine calculation templates for 8.5×11 and 6×9 inch books so your covers fit perfectly.
              </p>
            </div>

            <div className="bg-[#FAF8F5] border border-slate-200 p-6 rounded-2xl space-y-3">
              <span className="text-[10px] font-black text-amber-700 uppercase tracking-wide">BONUS #2 ($67 VALUE)</span>
              <h3 className="font-serif font-bold text-slate-900 text-base">Top 50 KDP Keywords List</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                High-converting, low-competition keywords ready to copy-paste directly into your 7 Amazon KDP keyword slots.
              </p>
            </div>

            <div className="bg-[#FAF8F5] border border-slate-200 p-6 rounded-2xl space-y-3">
              <span className="text-[10px] font-black text-amber-700 uppercase tracking-wide">BONUS #3 ($97 VALUE)</span>
              <h3 className="font-serif font-bold text-slate-900 text-base">Full Commercial License</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Publish on Amazon KDP, sell digital printables on Etsy, or distribute PDFs on your store and keep 100% of profits.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 🏷️ PRICING CARD SECTION */}
      <section className="py-20 px-4 sm:px-6 max-w-3xl mx-auto text-center" id="pricing">
        <div className="bg-white border-2 border-slate-900 p-8 sm:p-12 rounded-3xl shadow-2xl space-y-8 relative overflow-hidden">
          
          <div className="bg-amber-400 text-slate-950 font-black text-[10px] uppercase tracking-widest px-6 py-1.5 rounded-b-xl inline-block">
            SPECIAL INAUGURAL LAUNCH DEAL
          </div>

          <div className="space-y-3">
            <h2 className="font-serif font-black text-3xl sm:text-5xl text-slate-950">
              Get Lifetime Access To Number Search Studio
            </h2>
            <p className="text-slate-600 text-xs sm:text-sm max-w-md mx-auto">
              Includes 100 Complete Book Generation Credits (1 credit = 1 full book interior up to 200 pages with solutions!).
            </p>
          </div>

          {/* Pricing Box */}
          <div className="py-4 border-y border-slate-200 flex items-center justify-center space-x-4">
            <span className="text-slate-400 text-2xl font-bold line-through">$197</span>
            <span className="text-5xl sm:text-6xl font-black text-slate-950 tracking-tight">$17</span>
            <span className="text-xs text-slate-600 font-semibold text-left">
              One-Time Payment<br/>No Recurring Fees
            </span>
          </div>

          {/* Inclusions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-700 text-left max-w-lg mx-auto">
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>100 Full Book Generation Credits</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>Ultra Extreme 10k Number Preset</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>12 Dynamic Number Patterns</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>300 DPI Vector PDF Exports</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>Automatic Answer Key Generator</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>Full Commercial License Included</span>
            </div>
          </div>

          {/* Button */}
          <div className="space-y-3 pt-2">
            <button
              onClick={() => onNavigate('/login')}
              className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xl py-4 rounded-2xl shadow-xl shadow-amber-500/20 border-2 border-amber-400 transition-all hover:scale-[1.02] active:scale-98 flex items-center justify-center space-x-3"
            >
              <span>ACCESS SOFTWARE NOW ($17) →</span>
            </button>

            <div className="flex items-center justify-center space-x-2 text-slate-500 text-xs">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              <span>30-Day Money Back Guarantee • Risk-Free Instant Access</span>
            </div>
          </div>

        </div>
      </section>

      {/* ❓ FAQs */}
      <section className="py-16 bg-white border-t border-slate-200 px-4 sm:px-6">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-2">
            <h2 className="font-serif font-black text-2xl sm:text-3xl text-slate-950">
              Frequently Asked Questions
            </h2>
            <p className="text-xs text-slate-500">Everything you need to know before joining</p>
          </div>

          <div className="space-y-3">
            {[
              {
                q: "Are the generated PDFs 100% KDP ready?",
                a: "Yes! Every generated PDF is in 300 DPI vector format adhering strictly to Amazon KDP bleed, margin safety boundaries, and trim size specifications (8.5x11, 6x9, 7x10)."
              },
              {
                q: "Can I sell the puzzle books on Amazon KDP or Etsy?",
                a: "Yes! Full Commercial Rights are included with your purchase. You can publish physical books on Amazon KDP, sell digital PDF printables on Etsy, or distribute on Shopify."
              },
              {
                q: "What is the maximum number of numbers in a book?",
                a: "With our Ultra Extreme preset (32x32 grid with 50 numbers per puzzle in a 200-page book), you can pack up to 10,000 numbers in a single puzzle book!"
              },
              {
                q: "Are there any monthly subscription fees?",
                a: "No! This Front-End launch deal provides lifetime access for a single one-time payment of $17."
              },
              {
                q: "Does the software automatically generate answer keys?",
                a: "Yes! Indexed answer keys are automatically generated and appended at the back of the book (1, 2, or 4 per page)."
              }
            ].map((item, idx) => (
              <div key={idx} className="bg-[#FAF8F5] border border-slate-200 rounded-2xl overflow-hidden">
                <button
                  onClick={() => toggleFaq(idx)}
                  className="w-full text-left p-4 sm:p-5 flex items-center justify-between font-serif font-bold text-sm text-slate-900 hover:bg-slate-100/60 transition-colors"
                >
                  <span>{item.q}</span>
                  {openFaq === idx ? <ChevronUp className="w-4 h-4 text-amber-600" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </button>
                {openFaq === idx && (
                  <div className="p-4 sm:p-5 pt-0 text-xs text-slate-600 leading-relaxed border-t border-slate-200/60">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 🏁 Footer */}
      <footer className="py-10 bg-[#FAF8F5] border-t border-slate-200 text-center text-xs text-slate-500 space-y-3 pb-24 sm:pb-12">
        <div className="flex items-center justify-center space-x-4 text-xs font-bold text-slate-700">
          <button onClick={() => onNavigate('/privacy')} className="hover:underline">Privacy Policy</button>
          <span>•</span>
          <button onClick={() => onNavigate('/terms')} className="hover:underline">Terms of Service</button>
          <span>•</span>
          <button onClick={() => onNavigate('/refund')} className="hover:underline">Refund Policy</button>
          <span>•</span>
          <button onClick={() => onNavigate('/support')} className="hover:underline">Support</button>
          <span>•</span>
          <button onClick={() => onNavigate('/login')} className="hover:underline text-amber-700">Member Login</button>
        </div>
        <p>© 2026 Number Search Studio. All Rights Reserved.</p>
        <p className="text-[11px] text-slate-400 max-w-xl mx-auto">
          Amazon and KDP are registered trademarks of Amazon.com, Inc. This product is independently developed and not affiliated with or endorsed by Amazon.
        </p>
      </footer>

      {/* 📱 Sticky Bottom Bar */}
      <div className="fixed bottom-0 inset-x-0 bg-white/95 border-t border-slate-200 p-3 z-40 backdrop-blur-md flex items-center justify-between max-w-6xl mx-auto px-4 sm:px-6 shadow-2xl">
        <div className="hidden sm:block">
          <span className="text-xs font-serif font-black text-slate-950 block">Number Search Studio FE Edition</span>
          <span className="text-[10px] text-emerald-700 font-bold">Includes 100 Credits + Commercial Rights ($17 One-Time)</span>
        </div>

        <button
          onClick={() => onNavigate('/login')}
          className="w-full sm:w-auto bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm px-6 py-2.5 rounded-xl shadow-md border border-amber-400 transition-all flex items-center justify-center space-x-2 ml-auto"
        >
          <span>LAUNCH SOFTWARE ($17)</span>
          <ArrowRight className="w-4 h-4 text-slate-950" />
        </button>
      </div>

    </div>
  );
};
