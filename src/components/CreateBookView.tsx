/**
 * Number Search Studio - Simple 5-Step Book Creator (Amazon KDP Styled Flow)
 */

import React, { useState, useMemo } from 'react';
import { 
  Sparkles, 
  CheckCircle2, 
  AlertCircle, 
  ChevronLeft, 
  ChevronRight, 
  Download, 
  BookOpen, 
  Check, 
  HelpCircle,
  Type,
  Grid as GridIcon,
  RotateCcw,
  FileText,
  Save,
  Sliders,
  ShieldCheck,
  Layers,
  Settings,
  Hash,
  ArrowRight,
  ArrowLeft,
  Info,
  CheckCircle,
  FileCheck,
  ShoppingBag,
  ChevronDown,
  ChevronUp,
  Palette,
  CheckSquare
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { 
  BookProjectConfig, 
  DifficultyLevel, 
  Direction, 
  GenerationQuality,
  InteriorTheme,
  InteriorType, 
  LayoutStyle, 
  NumberLength, 
  NumberType, 
  SolutionPlacement, 
  TrimSize, 
  UserProfile 
} from '../types';
import { DIFFICULTY_PRESETS, generateAllBookPuzzles } from '../lib/puzzleEngine';
import { generateKdpPdfBlob } from '../lib/pdfGenerator';

interface CreateBookViewProps {
  user: UserProfile;
  initialConfig?: BookProjectConfig | null;
  onSaveProject: (project: BookProjectConfig) => void;
  onNavigate: (tab: string) => void;
  onUpdateUser?: (updated: UserProfile) => void;
}

const STEPS = [
  { id: 1, title: 'Book Details', desc: 'Title, Author & Interior Theme', icon: BookOpen },
  { id: 2, title: 'Difficulty', desc: 'Presets & Advanced Engine', icon: GridIcon },
  { id: 3, title: 'Number Collection', desc: 'Themes, Patterns & Lengths', icon: Hash },
  { id: 4, title: 'Layout', desc: 'Styles, Extras & Solutions', icon: FileText },
  { id: 5, title: 'Review & Generate', desc: 'Validation & PDF Download', icon: Download },
];

export const CreateBookView: React.FC<CreateBookViewProps> = ({
  user,
  initialConfig,
  onSaveProject,
  onNavigate,
  onUpdateUser,
}) => {
  // Wizard Navigation
  const [currentStep, setCurrentStep] = useState<number>(1);

  // --- STEP 1: BOOK METADATA & INTERIOR THEME ---
  const [title, setTitle] = useState(initialConfig?.metadata.title || '100 Large Print Number Search Puzzles');
  const [subtitle, setSubtitle] = useState(initialConfig?.metadata.subtitle || 'Brain Training Number Finder Book for Adults & Seniors');
  const [author, setAuthor] = useState(initialConfig?.metadata.author || 'Mindful Puzzle Press');
  const [publisher, setPublisher] = useState(initialConfig?.metadata.publisher || 'KDP Studio Press');
  const [trimSize, setTrimSize] = useState<TrimSize>(initialConfig?.metadata.trimSize || '8.5x11');
  const [interiorType, setInteriorType] = useState<InteriorType>(initialConfig?.metadata.interiorType || 'Standard');
  const [puzzleCount, setPuzzleCount] = useState<number>(initialConfig?.metadata.puzzleCount || 100);
  const [interiorTheme, setInteriorTheme] = useState<InteriorTheme>(initialConfig?.metadata.interiorTheme || 'Classic');

  // --- STEP 2: DIFFICULTY & ADVANCED SETTINGS ---
  const [difficulty, setDifficulty] = useState<DifficultyLevel>(initialConfig?.difficulty || 'Medium');
  const [showAdvancedSettings, setShowAdvancedSettings] = useState<boolean>(false);
  const [customGridSize, setCustomGridSize] = useState<number>(initialConfig?.customDifficulty?.gridSize || 15);
  const [customNumberCount, setCustomNumberCount] = useState<number>(initialConfig?.customDifficulty?.numberCount || 12);
  const [customDirections, setCustomDirections] = useState<Direction[]>(
    initialConfig?.customDifficulty?.allowedDirections || ['H', 'HR', 'V', 'VR']
  );
  const [placementDensity, setPlacementDensity] = useState<'Low' | 'Medium' | 'High' | 'Maximum'>(
    initialConfig?.customDifficulty?.density || 'Medium'
  );
  const [generationQuality, setGenerationQuality] = useState<GenerationQuality>(
    initialConfig?.customDifficulty?.generationQuality || 'Balanced'
  );
  const [duplicateDetection, setDuplicateDetection] = useState<boolean>(
    initialConfig?.customDifficulty?.duplicateDetection ?? true
  );

  // --- STEP 3: NUMBER COLLECTION & LENGTH ---
  const [numberType, setNumberType] = useState<NumberType>(initialConfig?.numberType || 'Random Numbers');
  const [customNumbersText, setCustomNumbersText] = useState<string>(
    initialConfig?.customNumbersText || '12345\n92817\n445566\n889900\n102938\n774411'
  );
  const [numberLength, setNumberLength] = useState<NumberLength>(initialConfig?.numberLength || '5 Digits');
  const [layoutStyle, setLayoutStyle] = useState<LayoutStyle>(initialConfig?.layoutStyle || 'Classic');

  // --- STEP 4: EXTRAS & SOLUTIONS ---
  const [includeTitlePage, setIncludeTitlePage] = useState(initialConfig?.extras.includeTitlePage ?? true);
  const [includeCopyright, setIncludeCopyright] = useState(initialConfig?.extras.includeCopyright ?? true);
  const [includeHowToPlay, setIncludeHowToPlay] = useState(initialConfig?.extras.includeHowToPlay ?? true);
  const [includeSolutions, setIncludeSolutions] = useState(initialConfig?.extras.includeSolutions ?? true);
  const [includePageNumbers, setIncludePageNumbers] = useState(initialConfig?.extras.includePageNumbers ?? true);
  const [solutionPlacement, setSolutionPlacement] = useState<SolutionPlacement>(
    initialConfig?.extras.solutionPlacement || 'All In Back (4 Per Page)'
  );
  const [showBleedGuide, setShowBleedGuide] = useState(true);

  // --- STEP 5: GENERATION & EXPORT ---
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);
  const [progressStatus, setProgressStatus] = useState({ current: 0, total: 0, text: '' });
  const [downloadSuccess, setDownloadSuccess] = useState(false);
  const [lastDownloadedUrl, setLastDownloadedUrl] = useState<string | null>(null);

  // Active grid dimensions helper
  const activeGridSize = useMemo(() => {
    if (difficulty === 'Custom') return customGridSize;
    return DIFFICULTY_PRESETS[difficulty as keyof typeof DIFFICULTY_PRESETS]?.gridSize || 15;
  }, [difficulty, customGridSize]);

  // Construct current project config object
  const currentConfig: BookProjectConfig = useMemo(() => ({
    id: initialConfig?.id || `proj_${Date.now()}`,
    ownerUid: user.id || initialConfig?.ownerUid,
    user_id: user.id || initialConfig?.user_id,
    title: title || 'Untitled Book',
    name: title || 'Untitled Book',
    createdAt: initialConfig?.createdAt || new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    metadata: {
      title,
      subtitle,
      author,
      publisher,
      trimSize,
      interiorType,
      puzzleCount,
      interiorTheme,
    },
    difficulty,
    customDifficulty: {
      gridSize: difficulty === 'Custom' ? customGridSize : (DIFFICULTY_PRESETS[difficulty as keyof typeof DIFFICULTY_PRESETS]?.gridSize || 15),
      numberCount: difficulty === 'Custom' ? customNumberCount : (DIFFICULTY_PRESETS[difficulty as keyof typeof DIFFICULTY_PRESETS]?.numberCount || 12),
      allowedDirections: difficulty === 'Custom' ? customDirections : (DIFFICULTY_PRESETS[difficulty as keyof typeof DIFFICULTY_PRESETS]?.allowedDirections || ['H', 'HR', 'V', 'VR']),
      density: placementDensity,
      generationQuality,
      duplicateDetection,
    },
    numberType,
    customNumbersText,
    numberLength,
    layoutStyle,
    extras: {
      includeTitlePage,
      includeCopyright,
      includeHowToPlay,
      includeSolutions,
      includePageNumbers,
      includeBleedGuide: showBleedGuide,
      solutionPlacement
    }
  }), [
    initialConfig, title, subtitle, author, publisher, trimSize, interiorType, puzzleCount, interiorTheme,
    difficulty, customGridSize, customNumberCount, customDirections, placementDensity, generationQuality, duplicateDetection,
    numberType, customNumbersText, numberLength, layoutStyle, includeTitlePage, includeCopyright, includeHowToPlay,
    includeSolutions, includePageNumbers, showBleedGuide, solutionPlacement
  ]);

  // Page Count Estimation Breakdown
  const pageBreakdown = useMemo(() => {
    let frontMatter = 0;
    if (includeTitlePage) frontMatter++;
    if (includeCopyright) frontMatter++;
    if (includeHowToPlay) frontMatter++;

    const puzzlePages = puzzleCount;

    let solutionPages = 0;
    if (includeSolutions) {
      if (solutionPlacement === 'All In Back (4 Per Page)') {
        solutionPages = Math.ceil(puzzleCount / 4);
      } else {
        solutionPages = puzzleCount;
      }
    }

    const totalPages = frontMatter + puzzlePages + solutionPages;
    return { frontMatter, puzzlePages, solutionPages, totalPages };
  }, [includeTitlePage, includeCopyright, includeHowToPlay, puzzleCount, includeSolutions, solutionPlacement]);

  // Credit checks
  const isExistingProjectWithCredit = !!initialConfig?.credit_used;
  const remainingCredits = user.book_credits_remaining ?? (user.book_credits_total - user.book_credits_used);
  const isGenerationDisabled = !isExistingProjectWithCredit && remainingCredits <= 0;

  // Toggle for direction checkboxes
  const toggleDirection = (dir: Direction) => {
    if (customDirections.includes(dir)) {
      if (customDirections.length > 1) {
        setCustomDirections(customDirections.filter(d => d !== dir));
      }
    } else {
      setCustomDirections([...customDirections, dir]);
    }
  };

  // Generate PDF and Download
  const handleGenerateBook = async () => {
    if (isGenerationDisabled) {
      alert("You have used all book credits included with your account.");
      return;
    }

    setIsGeneratingPdf(true);
    setDownloadSuccess(false);
    setProgressStatus({ current: 0, total: puzzleCount + 5, text: 'Generating Puzzles & Validating Uniqueness...' });

    try {
      // 1. Credit Pre-check
      const checkRes = await fetch('/api/index?action=check-credits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: currentConfig.id,
          credit_used: currentConfig.credit_used
        })
      });

      if (!checkRes.ok) {
        const contentType = checkRes.headers.get('content-type') || '';
        let errData: any = {};
        if (contentType.includes('application/json')) {
          errData = await checkRes.json().catch(() => ({}));
        }
        alert(errData.message || errData.error || "You have used all 100 Book Credits included with your purchase.");
        setIsGeneratingPdf(false);
        return;
      }

      // 2. Generate Puzzles
      setProgressStatus({ current: 1, total: puzzleCount + 5, text: 'Generating Unique Puzzles...' });
      const puzzles = generateAllBookPuzzles(
        puzzleCount,
        difficulty,
        difficulty === 'Custom' ? { gridSize: customGridSize, numberCount: customNumberCount, allowedDirections: customDirections, density: placementDensity, generationQuality, duplicateDetection } : undefined,
        numberType,
        numberLength,
        customNumbersText
      );

      // 3. Build KDP PDF
      setProgressStatus({ current: 2, total: puzzleCount + 5, text: 'Building KDP PDF Interior...' });
      const result = await generateKdpPdfBlob({
        project: currentConfig,
        puzzles,
        isPro: true,
        watermarkText: '',
        onProgress: (current, total, text) => {
          setProgressStatus({ current, total, text });
        }
      });

      // 4. Consume Credit
      setProgressStatus({ current: puzzleCount + 4, total: puzzleCount + 5, text: 'Preparing Download...' });
      const consumeRes = await fetch('/api/index?action=consume-credits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: currentConfig.id,
          projectTitle: title || 'Untitled Book',
          puzzleCount
        })
      });

      if (consumeRes.ok) {
        const consumeData = await consumeRes.json();
        currentConfig.credit_used = true;
        currentConfig.status = 'Completed';

        if (consumeData.creditsTotal !== undefined) {
          const updatedUser: UserProfile = {
            ...user,
            book_credits_total: consumeData.creditsTotal,
            book_credits_used: consumeData.creditsUsed,
            book_credits_remaining: consumeData.creditsRemaining
          };
          onUpdateUser?.(updatedUser);
        }
      }

      // Save Project
      onSaveProject(currentConfig);

      // Trigger Download
      const link = document.createElement('a');
      link.href = result.url;
      const cleanTitle = (title || 'Number_Search_Book').replace(/[^a-zA-Z0-9]/g, '_');
      link.download = `${cleanTitle}_KDP_Interior_${trimSize}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setLastDownloadedUrl(result.url);
      setDownloadSuccess(true);
      setProgressStatus({ current: puzzleCount + 5, total: puzzleCount + 5, text: 'Finished.' });

      // Confetti Effect
      confetti({
        particleCount: 120,
        spread: 90,
        origin: { y: 0.6 },
        colors: ['#FF9900', '#146EB4', '#232F3E', '#FFFFFF']
      });

    } catch (err) {
      console.error('PDF Generation Error:', err);
      alert('Failed generating PDF interior. Book credits were NOT deducted.');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const handleSaveDraft = () => {
    onSaveProject(currentConfig);
    alert('Project configuration saved successfully!');
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 flex flex-col font-sans">
      {/* BRANDED HEADER BAR */}
      <header className="bg-[#131921] border-b border-[#232F3E] px-6 py-3.5 flex items-center justify-between sticky top-0 z-30 shadow-md">
        <div className="flex items-center gap-4">
          <button
            onClick={() => onNavigate('projects')}
            className="p-2 rounded-md bg-[#232F3E] hover:bg-[#37475A] text-slate-200 transition flex items-center gap-1.5 text-xs font-bold border border-slate-700/60"
          >
            <ChevronLeft className="w-4 h-4 text-[#FF9900]" />
            <span>Dashboard</span>
          </button>
          
          <div className="h-6 w-px bg-[#232F3E]" />
          
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-md bg-[#232F3E] border border-[#FF9900]/40 flex items-center justify-center text-[#FF9900] font-black text-base shadow-sm">
              a
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-sm font-bold text-white leading-none tracking-tight">
                  {title || 'Create Number Search Book'}
                </h1>
                <span className="bg-[#FF9900] text-[#131921] text-[10px] font-black px-2 py-0.5 rounded uppercase tracking-wide">
                  KDP Direct
                </span>
              </div>
              <p className="text-[11px] text-slate-300 mt-0.5">
                {puzzleCount} Puzzles • {trimSize} • {difficulty} • Theme: {interiorTheme}
              </p>
            </div>
          </div>
        </div>

        {/* Top Right Actions */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleSaveDraft}
            className="px-3.5 py-1.5 rounded-md bg-[#232F3E] hover:bg-[#37475A] text-slate-200 border border-slate-700 text-xs font-semibold flex items-center gap-2 transition"
          >
            <Save className="w-3.5 h-3.5 text-[#FF9900]" />
            <span>Save Draft</span>
          </button>

          <button
            onClick={() => setCurrentStep(5)}
            className="px-4 py-1.5 rounded-md bg-[#FF9900] hover:bg-[#E68A00] text-[#131921] text-xs font-extrabold flex items-center gap-2 transition shadow-sm"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Jump to Export</span>
          </button>
        </div>
      </header>

      {/* STEPPER PROGRESS BAR */}
      <div className="bg-white border-b border-slate-200 px-6 py-3.5 shadow-sm">
        <div className="max-w-4xl mx-auto">
          <div className="grid grid-cols-5 gap-2 relative">
            {STEPS.map((step) => {
              const Icon = step.icon;
              const isActive = currentStep === step.id;
              const isCompleted = currentStep > step.id;

              return (
                <button
                  key={step.id}
                  onClick={() => setCurrentStep(step.id)}
                  className={`flex flex-col items-center text-center p-2.5 rounded-md transition border text-left ${
                    isActive
                      ? 'bg-[#131921] border-[#FF9900] text-[#FF9900] font-bold shadow-sm'
                      : isCompleted
                      ? 'bg-emerald-50 border-emerald-300 text-emerald-800 hover:bg-emerald-100'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-extrabold ${
                        isActive
                          ? 'bg-[#FF9900] text-[#131921]'
                          : isCompleted
                          ? 'bg-emerald-600 text-white'
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {isCompleted ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : step.id}
                    </div>
                    <Icon className={`w-4 h-4 hidden sm:block ${isActive ? 'text-[#FF9900]' : ''}`} />
                  </div>
                  <span className="text-xs font-bold leading-tight line-clamp-1">{step.title}</span>
                  <span className={`text-[10px] hidden md:block mt-0.5 ${isActive ? 'text-slate-300' : 'text-slate-500'}`}>{step.desc}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* MAIN STEP CONTENT AREA */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-6 md:p-8 flex flex-col justify-between">
        <div className="bg-white border border-slate-200 rounded-xl p-6 md:p-8 shadow-sm text-slate-800">
          
          {/* STEP 1: BOOK DETAILS & INTERIOR THEME */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <div className="border-b border-slate-200 pb-4 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2 text-[#E67A00] font-extrabold text-xs uppercase tracking-wider mb-1">
                    <BookOpen className="w-4 h-4" /> Step 1 of 5
                  </div>
                  <h2 className="text-xl font-extrabold text-slate-900">Book Details</h2>
                  <p className="text-xs text-slate-600 mt-1">
                    Enter basic book details and select an interior theme to apply typography, titles, spacing, and page formatting.
                  </p>
                </div>
                <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 bg-[#131921] border border-[#FF9900]/30 rounded text-xs text-[#FF9900] font-bold">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>300 DPI Ready</span>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                    Book Title <span className="text-[#E67A00]">*</span>
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. 100 Large Print Number Search Puzzles"
                    className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#FF9900] focus:ring-1 focus:ring-[#FF9900] transition"
                  />
                  <p className="text-[11px] text-slate-500">Appears on Title Page & Page Headers.</p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-800">Subtitle</label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="e.g. Brain Training Finder Book for Adults"
                    className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#FF9900] focus:ring-1 focus:ring-[#FF9900] transition"
                  />
                  <p className="text-[11px] text-slate-500">Secondary description line.</p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-800">Author Name</label>
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="e.g. Mindful Puzzle Press"
                    className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#FF9900] focus:ring-1 focus:ring-[#FF9900] transition"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-800">Publisher Name</label>
                  <input
                    type="text"
                    value={publisher}
                    onChange={(e) => setPublisher(e.target.value)}
                    placeholder="e.g. KDP Studio Press"
                    className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#FF9900] focus:ring-1 focus:ring-[#FF9900] transition"
                  />
                </div>
              </div>

              <div className="pt-2 border-t border-slate-200 grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-800">Trim Size</label>
                  <select
                    value={trimSize}
                    onChange={(e) => setTrimSize(e.target.value as TrimSize)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#FF9900] focus:ring-1 focus:ring-[#FF9900] transition cursor-pointer"
                  >
                    <option value="8.5x11">8.5" x 11" (Standard KDP Large Print)</option>
                    <option value="7x10">7" x 10" (Medium Book Size)</option>
                    <option value="6x9">6" x 9" (Pocket Size)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-800">Interior Ink</label>
                  <select
                    value={interiorType}
                    onChange={(e) => setInteriorType(e.target.value as InteriorType)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#FF9900] focus:ring-1 focus:ring-[#FF9900] transition cursor-pointer"
                  >
                    <option value="Standard">Black & White (Standard Paper)</option>
                    <option value="Premium Color">Premium Color Interior</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-800">Puzzle Count</label>
                  <select
                    value={puzzleCount}
                    onChange={(e) => setPuzzleCount(Number(e.target.value))}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#FF9900] focus:ring-1 focus:ring-[#FF9900] transition cursor-pointer"
                  >
                    <option value={20}>20 Puzzles (Quick Sampler)</option>
                    <option value={50}>50 Puzzles (Standard Booklet)</option>
                    <option value={100}>100 Puzzles (Best Seller)</option>
                    <option value={150}>150 Puzzles (Mega Collection)</option>
                    <option value={200}>200 Puzzles (Giant Activity Book)</option>
                  </select>
                </div>
              </div>

              {/* INTERIOR THEME SELECTION WITH VISUAL PREVIEW CARDS */}
              <div className="pt-4 border-t border-slate-200 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                    <Palette className="w-4 h-4 text-[#E67A00]" /> Interior Theme
                  </label>
                  <span className="text-[11px] text-slate-500">Changes page design & typography</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {[
                    { id: 'Classic' as InteriorTheme, name: 'Classic', desc: 'Traditional double border & serif titles', bg: 'bg-amber-50/50', border: 'border-slate-800' },
                    { id: 'Modern' as InteriorTheme, name: 'Modern', desc: 'Sleek sans-serif headers & sky line accent', bg: 'bg-sky-50/50', border: 'border-sky-500' },
                    { id: 'Minimal' as InteriorTheme, name: 'Minimal', desc: 'Spacious margin & clean thin grid lines', bg: 'bg-slate-50', border: 'border-slate-300' },
                    { id: 'Bold' as InteriorTheme, name: 'Bold', desc: 'Heavy high-contrast borders & dark titles', bg: 'bg-stone-100', border: 'border-black' },
                    { id: 'Elegant' as InteriorTheme, name: 'Elegant', desc: 'Fine double frame & violet decorative rules', bg: 'bg-purple-50/40', border: 'border-purple-600' },
                    { id: 'Kids' as InteriorTheme, name: 'Kids', desc: 'Teal borders & playful readable digits', bg: 'bg-teal-50/50', border: 'border-teal-500' },
                    { id: 'Seniors' as InteriorTheme, name: 'Seniors', desc: 'Extra large font & maximum bold contrast', bg: 'bg-[#FFFBEB]', border: 'border-amber-600' },
                  ].map((thm) => {
                    const isSelected = interiorTheme === thm.id;
                    return (
                      <button
                        key={thm.id}
                        type="button"
                        onClick={() => setInteriorTheme(thm.id)}
                        className={`p-3 rounded-xl border text-left transition flex flex-col justify-between relative overflow-hidden ${
                          isSelected
                            ? 'bg-[#FFFBEB] border-[#FF9900] text-slate-900 ring-2 ring-[#FF9900] shadow-sm'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                        }`}
                      >
                        {/* Miniature Preview Box */}
                        <div className={`w-full h-12 rounded border mb-2 flex flex-col justify-between p-1.5 ${thm.bg} ${thm.border}`}>
                          <div className="flex items-center justify-between border-b border-slate-300 pb-0.5">
                            <span className="text-[8px] font-black uppercase tracking-tighter text-slate-800">PUZZLE #1</span>
                            <span className="text-[7px] text-slate-500">10 Numbers</span>
                          </div>
                          <div className="grid grid-cols-4 gap-0.5 text-center text-[7px] font-mono text-slate-700">
                            <span>8</span><span>4</span><span>9</span><span>2</span>
                          </div>
                        </div>

                        <div>
                          <div className="flex items-center justify-between">
                            <span className="font-extrabold text-xs text-slate-900">{thm.name}</span>
                            {isSelected && <Check className="w-3.5 h-3.5 text-[#E67A00] stroke-[3]" />}
                          </div>
                          <p className="text-[10px] text-slate-500 mt-0.5 leading-tight">{thm.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: DIFFICULTY */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <div className="border-b border-slate-200 pb-4">
                <div className="flex items-center gap-2 text-[#E67A00] font-extrabold text-xs uppercase tracking-wider mb-1">
                  <GridIcon className="w-4 h-4" /> Step 2 of 5
                </div>
                <h2 className="text-xl font-extrabold text-slate-900">Difficulty</h2>
                <p className="text-xs text-slate-600 mt-1">
                  Select a beginner-friendly difficulty preset. Each preset automatically configures grid dimensions, search directions, and target numbers.
                </p>
              </div>

              {/* VISIBLE PRESETS (Custom hidden from primary preset cards) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {[
                  { id: 'Easy', name: 'Easy', size: '12x12 Grid', count: '10 Numbers', dirs: 'Horizontal & Vertical → ↓' },
                  { id: 'Medium', name: 'Medium', size: '15x15 Grid', count: '12 Numbers', dirs: 'Includes Reverse ← ↑' },
                  { id: 'Hard', name: 'Hard', size: '20x20 Grid', count: '15 Numbers', dirs: 'All Directions + Diagonals ↘ ↖' },
                  { id: 'Extreme', name: 'Extreme', size: '30x30 Grid', count: '30 Numbers', dirs: 'All 8 Directions ↘ ↖ ↙ ↗' },
                  { id: 'Ultra Extreme', name: 'Ultra Extreme', size: '32x32 Grid', count: '50 Numbers', dirs: 'Maximum Density All 8 Dirs' },
                ].map((preset) => {
                  const isSelected = difficulty === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setDifficulty(preset.id as DifficultyLevel)}
                      className={`p-4 rounded-xl border text-left transition flex flex-col justify-between relative ${
                        isSelected
                          ? 'bg-[#FFFBEB] border-[#FF9900] text-slate-900 shadow-md ring-2 ring-[#FF9900]'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-100/80'
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="font-extrabold text-sm text-slate-900">{preset.name}</span>
                          {isSelected && <CheckCircle className="w-4 h-4 text-[#E67A00] flex-shrink-0" />}
                        </div>
                        <p className="text-xs font-black text-[#E67A00] mt-1">{preset.size}</p>
                      </div>
                      <div className="mt-3 pt-2 border-t border-slate-200/80 text-[11px] text-slate-600 space-y-0.5">
                        <div className="font-semibold">{preset.count}</div>
                        <div>{preset.dirs}</div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* COLLAPSIBLE ADVANCED SETTINGS PANEL */}
              <div className="pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowAdvancedSettings(!showAdvancedSettings)}
                  className="w-full p-3 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-xl flex items-center justify-between text-xs font-extrabold text-slate-800 transition"
                >
                  <div className="flex items-center gap-2">
                    <Settings className="w-4 h-4 text-[#E67A00]" />
                    <span>⚙ Advanced Settings</span>
                    <span className="text-[10px] text-slate-500 font-normal">(Grid Size, Directions, Randomness & Density)</span>
                  </div>
                  {showAdvancedSettings ? <ChevronUp className="w-4 h-4 text-slate-600" /> : <ChevronDown className="w-4 h-4 text-slate-600" />}
                </button>

                {showAdvancedSettings && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-5 mt-3 animate-in fade-in duration-200">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                          <span>Grid Size ({activeGridSize} x {activeGridSize})</span>
                        </div>
                        <input
                          type="range"
                          min={10}
                          max={32}
                          value={customGridSize}
                          onChange={(e) => {
                            setDifficulty('Custom');
                            setCustomGridSize(Number(e.target.value));
                          }}
                          className="w-full accent-[#FF9900] bg-slate-200 h-2 rounded cursor-pointer"
                        />
                        <p className="text-[11px] text-slate-500">Matrix grid size (10x10 to 32x32).</p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                          <span>Numbers Per Puzzle ({customNumberCount})</span>
                        </div>
                        <input
                          type="range"
                          min={5}
                          max={50}
                          value={customNumberCount}
                          onChange={(e) => {
                            setDifficulty('Custom');
                            setCustomNumberCount(Number(e.target.value));
                          }}
                          className="w-full accent-[#FF9900] bg-slate-200 h-2 rounded cursor-pointer"
                        />
                        <p className="text-[11px] text-slate-500">Target numbers placed per puzzle (5 to 50).</p>
                      </div>
                    </div>

                    {/* 8 DIRECTION CHECKBOXES */}
                    <div className="space-y-2 pt-2 border-t border-slate-200">
                      <label className="text-xs font-bold text-slate-800 block">Allowed Search Directions</label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        {[
                          { id: 'H' as Direction, label: 'Horizontal → (L → R)' },
                          { id: 'HR' as Direction, label: 'Horizontal ← (R → L)' },
                          { id: 'V' as Direction, label: 'Vertical ↓ (T → B)' },
                          { id: 'VR' as Direction, label: 'Vertical ↑ (B → T)' },
                          { id: 'D' as Direction, label: 'Diagonal ↘ (TL → BR)' },
                          { id: 'DR' as Direction, label: 'Diagonal ↖ (BR → TL)' },
                          { id: 'D2' as Direction, label: 'Diagonal ↙ (TR → BL)' },
                          { id: 'D2R' as Direction, label: 'Diagonal ↗ (BL → TR)' },
                        ].map((dir) => (
                          <label
                            key={dir.id}
                            className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer transition ${
                              customDirections.includes(dir.id)
                                ? 'bg-[#FFFBEB] border-[#FF9900] text-slate-900 font-bold'
                                : 'bg-white border-slate-200 text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            <input
                              type="checkbox"
                              checked={customDirections.includes(dir.id)}
                              onChange={() => {
                                setDifficulty('Custom');
                                toggleDirection(dir.id);
                              }}
                              className="rounded border-slate-300 text-[#FF9900] focus:ring-0"
                            />
                            <span>{dir.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* DENSITY & QUALITY & DUPLICATE DETECTION */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-slate-200">
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-800">Placement Density</label>
                        <select
                          value={placementDensity}
                          onChange={(e) => setPlacementDensity(e.target.value as any)}
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#FF9900]"
                        >
                          <option value="Low">Low Density</option>
                          <option value="Medium">Medium Density</option>
                          <option value="High">High Density</option>
                          <option value="Maximum">Maximum Density</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-800">Puzzle Randomness</label>
                        <select
                          value={generationQuality}
                          onChange={(e) => setGenerationQuality(e.target.value as GenerationQuality)}
                          className="w-full bg-white border border-slate-300 rounded-lg px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-[#FF9900]"
                        >
                          <option value="Standard">Standard (Fast generation)</option>
                          <option value="Balanced">Balanced (Recommended)</option>
                          <option value="High Variety">High Variety (Max uniqueness)</option>
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-slate-800">Duplicate Detection</label>
                        <label className="flex items-center gap-2 p-2 bg-white border border-slate-300 rounded-lg text-xs font-bold text-slate-800 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={duplicateDetection}
                            onChange={(e) => setDuplicateDetection(e.target.checked)}
                            className="rounded border-slate-300 text-[#FF9900] focus:ring-0"
                          />
                          <span>Prevent Duplicate Puzzles</span>
                        </label>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: NUMBER COLLECTIONS */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="border-b border-slate-200 pb-4">
                <div className="flex items-center gap-2 text-[#E67A00] font-extrabold text-xs uppercase tracking-wider mb-1">
                  <Hash className="w-4 h-4" /> Step 3 of 5
                </div>
                <h2 className="text-xl font-extrabold text-slate-900">Number Collections</h2>
                <p className="text-xs text-slate-600 mt-1">
                  Choose a collection theme for hidden numbers (Binary, Hexadecimal, Roman Numerals, Sequential, Lucky Numbers, Years, etc.) and digit length.
                </p>
              </div>

              {/* NUMBER COLLECTIONS GRID */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-800 block">Select Number Collection:</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
                  {[
                    { id: 'Random Numbers' as NumberType, label: 'Random Numbers', badge: '0-9', desc: 'Standard random digits' },
                    { id: 'Lucky Numbers' as NumberType, label: 'Lucky Numbers', badge: '777, 888', desc: 'Same repeated digits (777, 888)' },
                    { id: 'Binary Numbers' as NumberType, label: 'Binary Numbers', badge: '0s & 1s', desc: 'Computer binary code (0 & 1)' },
                    { id: 'Hexadecimal' as NumberType, label: 'Hexadecimal', badge: '0-9 A-F', desc: 'Base-16 hex values' },
                    { id: 'Roman Numerals' as NumberType, label: 'Roman Numerals', badge: 'I, V, X...', desc: 'Ancient Roman numerals' },
                    { id: 'Sequential Numbers' as NumberType, label: 'Sequential Numbers', badge: '1001..', desc: 'Ordered counting sequence' },
                    { id: 'Phone Numbers' as NumberType, label: 'Phone Numbers', badge: '10 Digits', desc: 'US telephone numbers' },
                    { id: 'Years' as NumberType, label: 'Years', badge: '1920-2030', desc: 'Historical & modern years' },
                    { id: 'Dates' as NumberType, label: 'Dates', badge: 'MMDDYYYY', desc: 'Calendar date strings' },
                    { id: 'ZIP Codes' as NumberType, label: 'ZIP Codes', badge: '5 Digits', desc: 'US Postal ZIP codes' },
                    { id: 'Prime Numbers' as NumberType, label: 'Prime Numbers', badge: 'Math', desc: 'Prime number digits' },
                    { id: 'Even Numbers' as NumberType, label: 'Even Numbers', badge: '2, 4, 6...', desc: 'Even end digits' },
                    { id: 'Odd Numbers' as NumberType, label: 'Odd Numbers', badge: '1, 3, 5...', desc: 'Odd end digits' },
                    { id: 'Custom List' as NumberType, label: 'Custom List', badge: 'User Text', desc: 'Paste your own number list' },
                  ].map((opt) => {
                    const isSelected = numberType === opt.id || (opt.id === 'Custom List' && numberType === 'Custom Numbers');
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          if (opt.id === 'Custom List') setNumberType('Custom Numbers');
                          else setNumberType(opt.id);
                        }}
                        className={`p-3 rounded-xl border text-left transition flex flex-col justify-between ${
                          isSelected
                            ? 'bg-[#FFFBEB] border-[#FF9900] text-slate-900 shadow-sm ring-2 ring-[#FF9900]'
                            : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-extrabold text-xs text-slate-900">{opt.label}</span>
                            <span className={`text-[9px] font-black px-1.5 py-0.5 rounded ${
                              isSelected ? 'bg-[#FF9900] text-[#131921]' : 'bg-slate-200 text-slate-600'
                            }`}>
                              {opt.badge}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-500 mt-1 leading-snug line-clamp-1">{opt.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* NUMBER LENGTH SELECTION */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-3 border-t border-slate-200">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-800">Number Length</label>
                  <select
                    value={numberLength}
                    onChange={(e) => setNumberLength(e.target.value as NumberLength)}
                    className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#FF9900] focus:ring-1 focus:ring-[#FF9900] transition cursor-pointer"
                  >
                    <option value="2 Digits">2 Digits (e.g. 77)</option>
                    <option value="3 Digits">3 Digits (e.g. 849)</option>
                    <option value="4 Digits">4 Digits (e.g. 8492)</option>
                    <option value="5 Digits">5 Digits (e.g. 59201)</option>
                    <option value="6 Digits">6 Digits (e.g. 918234)</option>
                    <option value="7 Digits">7 Digits (e.g. 9182345)</option>
                    <option value="8 Digits">8 Digits (e.g. 91823456)</option>
                    <option value="Mixed">Mixed (Variable digit lengths)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-slate-800">Active Collection</label>
                  <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-bold text-slate-800 flex items-center justify-between">
                    <span>{numberType}</span>
                    <span className="text-[10px] text-[#E67A00] font-black uppercase bg-[#FFFBEB] px-2 py-0.5 rounded border border-[#FF9900]/40">
                      Selected
                    </span>
                  </div>
                </div>
              </div>

              {(numberType === 'Custom Numbers' || numberType === 'Custom List') && (
                <div className="space-y-1.5 pt-2 bg-slate-50 border border-slate-200 rounded-xl p-4">
                  <label className="text-xs font-bold text-slate-800 block">
                    Paste Custom Numbers / List (One per line or comma separated)
                  </label>
                  <textarea
                    rows={5}
                    value={customNumbersText}
                    onChange={(e) => setCustomNumbersText(e.target.value)}
                    placeholder="12345&#10;92817&#10;445566&#10;889900"
                    className="w-full bg-white border border-slate-300 rounded-lg p-3 text-xs text-slate-900 font-mono focus:outline-none focus:border-[#FF9900] focus:ring-1 focus:ring-[#FF9900] transition"
                  />
                  <p className="text-[11px] text-slate-500">Each custom number will be placed across generated puzzle word banks.</p>
                </div>
              )}
            </div>
          )}

          {/* STEP 4: LAYOUT & EXTRAS */}
          {currentStep === 4 && (
            <div className="space-y-6">
              <div className="border-b border-slate-200 pb-4">
                <div className="flex items-center gap-2 text-[#E67A00] font-extrabold text-xs uppercase tracking-wider mb-1">
                  <FileText className="w-4 h-4" /> Step 4 of 5
                </div>
                <h2 className="text-xl font-extrabold text-slate-900">Layout & Extras</h2>
                <p className="text-xs text-slate-600 mt-1">
                  Configure layout style, front matter pages, instructions, page numbering, and solution answer keys.
                </p>
              </div>

              {/* LAYOUT OPTIONS */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-800">Layout Preset Style</label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {[
                    { id: 'Classic', title: 'Classic', desc: 'Standard KDP Publication Look' },
                    { id: 'Large Print', title: 'Large Print', desc: 'Seniors & High Visibility Bold' },
                    { id: 'Minimal', title: 'Modern', desc: 'Sleek Minimal Grid Formatting' },
                  ].map((style) => (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => setLayoutStyle(style.id as LayoutStyle)}
                      className={`p-3.5 rounded-xl border text-left transition ${
                        layoutStyle === style.id
                          ? 'bg-[#FFFBEB] border-[#FF9900] text-slate-900 font-bold ring-2 ring-[#FF9900]'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <div className="font-bold text-xs">{style.title}</div>
                      <div className="text-[11px] text-slate-500 mt-0.5">{style.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-200">
                <label className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:border-slate-300 transition">
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">Include Title Page</span>
                    <span className="text-[11px] text-slate-500">Front page with Book Title, Subtitle & Author</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={includeTitlePage}
                    onChange={(e) => setIncludeTitlePage(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-[#FF9900] focus:ring-0"
                  />
                </label>

                <label className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:border-slate-300 transition">
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">Include Copyright Page</span>
                    <span className="text-[11px] text-slate-500">Legal disclaimer & publisher details</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={includeCopyright}
                    onChange={(e) => setIncludeCopyright(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-[#FF9900] focus:ring-0"
                  />
                </label>

                <label className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:border-slate-300 transition">
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">Include How To Play</span>
                    <span className="text-[11px] text-slate-500">Instructions page for puzzle solvers</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={includeHowToPlay}
                    onChange={(e) => setIncludeHowToPlay(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-[#FF9900] focus:ring-0"
                  />
                </label>

                <label className="flex items-center justify-between p-4 bg-slate-50 border border-slate-200 rounded-xl cursor-pointer hover:border-slate-300 transition">
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">Page Numbers</span>
                    <span className="text-[11px] text-slate-500">Footer numbers on every interior page</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={includePageNumbers}
                    onChange={(e) => setIncludePageNumbers(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-[#FF9900] focus:ring-0"
                  />
                </label>
              </div>

              {/* Solutions Panel */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">Solutions / Answer Keys</span>
                    <span className="text-[11px] text-slate-500">Include answer grids at the end of the book</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={includeSolutions}
                    onChange={(e) => setIncludeSolutions(e.target.checked)}
                    className="w-4 h-4 rounded border-slate-300 text-[#FF9900] focus:ring-0"
                  />
                </div>

                {includeSolutions && (
                  <div className="space-y-2 pt-1">
                    <label className="text-xs font-bold text-slate-800">Solutions Grid Layout</label>
                    <select
                      value={solutionPlacement}
                      onChange={(e) => setSolutionPlacement(e.target.value as SolutionPlacement)}
                      className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-xs text-slate-900 focus:outline-none focus:border-[#FF9900] transition cursor-pointer"
                    >
                      <option value="All In Back (4 Per Page)">All In Back (4 Solutions Per Page - Compact)</option>
                      <option value="All In Back (1 Per Page)">All In Back (1 Solution Per Page - Large Print)</option>
                      <option value="After Each Puzzle">After Each Puzzle</option>
                    </select>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 5: REVIEW & GENERATE */}
          {currentStep === 5 && (
            <div className="space-y-6">
              <div className="border-b border-slate-200 pb-4">
                <div className="flex items-center gap-2 text-[#E67A00] font-extrabold text-xs uppercase tracking-wider mb-1">
                  <Download className="w-4 h-4" /> Step 5 of 5
                </div>
                <h2 className="text-xl font-extrabold text-slate-900">Review & Instant PDF Export</h2>
                <p className="text-xs text-slate-600 mt-1">
                  Your book specifications are complete. Click below to generate and download your print-ready PDF interior.
                </p>
              </div>

              {/* Book Summary Card */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <h3 className="text-sm font-extrabold text-slate-900">
                    BOOK SPECIFICATIONS SUMMARY
                  </h3>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded bg-emerald-100 text-emerald-800 border border-emerald-300 flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> ✓ {puzzleCount} Unique Puzzles Validated
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                  <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-2xs">
                    <span className="text-slate-500 block text-[10px] uppercase font-bold">Book Title</span>
                    <span className="font-extrabold text-slate-900 text-xs line-clamp-1">{title}</span>
                  </div>

                  <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-2xs">
                    <span className="text-slate-500 block text-[10px] uppercase font-bold">Puzzle Count</span>
                    <span className="font-extrabold text-slate-900 text-sm">{puzzleCount} Puzzles</span>
                  </div>

                  <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-2xs">
                    <span className="text-slate-500 block text-[10px] uppercase font-bold">Difficulty & Grid</span>
                    <span className="font-extrabold text-slate-900 text-xs">{difficulty} ({activeGridSize}x{activeGridSize})</span>
                  </div>

                  <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-2xs">
                    <span className="text-slate-500 block text-[10px] uppercase font-bold">Collection</span>
                    <span className="font-extrabold text-slate-900 text-xs">{numberType}</span>
                  </div>

                  <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-2xs">
                    <span className="text-slate-500 block text-[10px] uppercase font-bold">Estimated Pages</span>
                    <span className="font-extrabold text-emerald-700 text-sm">{pageBreakdown.totalPages} Pages</span>
                  </div>

                  <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-2xs">
                    <span className="text-slate-500 block text-[10px] uppercase font-bold">Trim Size</span>
                    <span className="font-extrabold text-slate-900 text-sm">{trimSize}</span>
                  </div>

                  <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-2xs">
                    <span className="text-slate-500 block text-[10px] uppercase font-bold">Interior Theme</span>
                    <span className="font-extrabold text-[#E67A00] text-sm">{interiorTheme}</span>
                  </div>

                  <div className="bg-white p-3 rounded-lg border border-slate-200 shadow-2xs">
                    <span className="text-slate-500 block text-[10px] uppercase font-bold">Author</span>
                    <span className="font-extrabold text-slate-900 text-xs line-clamp-1">{author}</span>
                  </div>
                </div>

                <div className="flex justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-200 bg-white p-3 rounded-lg border">
                  <span>Front Matter: {pageBreakdown.frontMatter} pages</span>
                  <span>Puzzles: {pageBreakdown.puzzlePages} pages</span>
                  <span>Solutions: {pageBreakdown.solutionPages} pages</span>
                  <span>KDP Ready: Yes</span>
                </div>
              </div>

              {/* Progress & Generation Indicator */}
              {isGeneratingPdf && (
                <div className="bg-[#FFFBEB] border border-[#FF9900]/60 rounded-xl p-5 space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-[#E67A00]">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-[#FF9900] border-t-transparent rounded-full animate-spin" />
                      <span>{progressStatus.text || 'Generating Amazon KDP PDF Interior...'}</span>
                    </div>
                    <span>
                      {progressStatus.current} / {progressStatus.total}
                    </span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden border border-slate-300">
                    <div
                      className="bg-[#FF9900] h-2.5 rounded-full transition-all duration-300"
                      style={{
                        width: `${
                          progressStatus.total > 0
                            ? Math.min(100, Math.round((progressStatus.current / progressStatus.total) * 100))
                            : 5
                        }%`,
                      }}
                    />
                  </div>
                </div>
              )}

              {/* Success Banner */}
              {downloadSuccess && (
                <div className="bg-emerald-50 border border-emerald-300 rounded-xl p-5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <FileCheck className="w-8 h-8 text-emerald-600 flex-shrink-0" />
                    <div>
                      <h4 className="text-sm font-bold text-emerald-900">KDP Interior Generated Successfully!</h4>
                      <p className="text-xs text-emerald-700">Your print-ready PDF has been downloaded to your computer.</p>
                    </div>
                  </div>
                  {lastDownloadedUrl && (
                    <a
                      href={lastDownloadedUrl}
                      download={`${title.replace(/[^a-zA-Z0-9]/g, '_')}_KDP_Interior.pdf`}
                      className="px-4 py-2 rounded-lg bg-[#FF9900] hover:bg-[#E68A00] text-[#131921] font-extrabold text-xs flex items-center gap-2 transition shadow-sm"
                    >
                      <Download className="w-4 h-4" />
                      <span>Download Again</span>
                    </a>
                  )}
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="text-xs text-slate-700">
                  Remaining Book Credits: <strong className="text-[#E67A00] font-extrabold">{remainingCredits}</strong>
                </div>

                <button
                  onClick={handleGenerateBook}
                  disabled={isGeneratingPdf || isGenerationDisabled}
                  className={`w-full sm:w-auto px-8 py-3.5 rounded-lg font-extrabold text-sm flex items-center justify-center gap-2 transition shadow-sm ${
                    isGeneratingPdf || isGenerationDisabled
                      ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                      : 'bg-[#FF9900] hover:bg-[#E68A00] text-[#131921] active:scale-98'
                  }`}
                >
                  <Download className="w-4 h-4" />
                  <span>{isGeneratingPdf ? 'Generating PDF...' : 'Download Print-Ready KDP Interior PDF'}</span>
                </button>
              </div>
            </div>
          )}

        </div>

        {/* BOTTOM WIZARD NAVIGATION BAR */}
        <div className="mt-6 flex items-center justify-between pt-4 border-t border-slate-200">
          <button
            onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
            disabled={currentStep === 1}
            className={`px-5 py-2.5 rounded-lg font-bold text-xs flex items-center gap-2 transition border ${
              currentStep === 1
                ? 'opacity-40 cursor-not-allowed bg-slate-100 border-slate-200 text-slate-400'
                : 'bg-white hover:bg-slate-50 border-slate-300 text-slate-700'
            }`}
          >
            <ArrowLeft className="w-4 h-4 text-[#E67A00]" />
            <span>Previous Step</span>
          </button>

          <div className="text-xs text-slate-500 font-medium hidden sm:block">
            Step {currentStep} of {STEPS.length}: <span className="text-[#E67A00] font-bold">{STEPS[currentStep - 1].title}</span>
          </div>

          {currentStep < 5 ? (
            <button
              onClick={() => setCurrentStep((prev) => Math.min(5, prev + 1))}
              className="px-6 py-2.5 rounded-lg bg-[#FF9900] hover:bg-[#E68A00] text-[#131921] font-extrabold text-xs flex items-center gap-2 transition shadow-sm active:scale-98"
            >
              <span>Next Step</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleGenerateBook}
              disabled={isGeneratingPdf || isGenerationDisabled}
              className={`px-6 py-2.5 rounded-lg font-extrabold text-xs flex items-center gap-2 transition shadow-sm ${
                isGeneratingPdf || isGenerationDisabled
                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed'
                  : 'bg-[#FF9900] hover:bg-[#E68A00] text-[#131921]'
              }`}
            >
              <Download className="w-4 h-4" />
              <span>{isGeneratingPdf ? 'Generating...' : 'Download PDF'}</span>
            </button>
          )}
        </div>
      </main>
    </div>
  );
};

