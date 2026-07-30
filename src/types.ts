/**
 * Number Search Studio - Core Types
 */

export type TrimSize = '6x9' | '7x10' | '8.5x11';

export type InteriorType = 'Standard' | 'Large Print';

export type DifficultyLevel = 'Easy' | 'Medium' | 'Hard' | 'Extreme' | 'Ultra Extreme' | 'Custom';

export type InteriorTheme = 'Classic' | 'Modern' | 'Minimal' | 'Bold' | 'Elegant' | 'Kids' | 'Seniors';

export type NumberCollection = 
  | 'Random Numbers'
  | 'Years'
  | 'Dates'
  | 'ZIP Codes'
  | 'Lottery Numbers'
  | 'Lucky Numbers'
  | 'Prime Numbers'
  | 'Even Numbers'
  | 'Odd Numbers'
  | 'Custom List'
  | 'Sequential Numbers'
  | 'Phone Numbers';

// NumberType for backwards compatibility
export type NumberType = NumberCollection | 'Binary Numbers' | 'Hexadecimal' | 'Roman Numerals' | 'Custom Numbers';

export type NumberLength = '2 Digits' | '3 Digits' | '4 Digits' | '5 Digits' | '6 Digits' | '7 Digits' | '8 Digits' | 'Mixed';

export type GenerationQuality = 'Standard' | 'Balanced' | 'High Variety';

export type LayoutStyle = 'Classic' | 'Large Print' | 'Minimal' | 'Professional';

export type SolutionPlacement = 'After Each Puzzle' | 'All In Back (4 Per Page)' | 'All In Back (1 Per Page)';

export type Direction = 
  | 'H'    // Horizontal → (Left → Right)
  | 'HR'   // Horizontal ← (Right → Left)
  | 'V'    // Vertical ↓ (Top → Bottom)
  | 'VR'   // Vertical ↑ (Bottom → Top)
  | 'D'    // Diagonal ↘ (Top Left → Bottom Right)
  | 'DR'   // Diagonal ↖ (Bottom Right → Top Left)
  | 'D2'   // Diagonal ↙ (Top Right → Bottom Left)
  | 'D2R';  // Diagonal ↗ (Bottom Left → Top Right)

export interface BookMetadata {
  title: string;
  subtitle: string;
  author: string;
  publisher: string;
  trimSize: TrimSize;
  interiorType: InteriorType;
  puzzleCount: number;
  interiorTheme?: InteriorTheme;
}

export interface DifficultyConfig {
  gridSize: number; // e.g., 15 for 15x15
  numberCount: number; // e.g., 10 numbers per puzzle
  allowedDirections: Direction[];
  density: 'Low' | 'Medium' | 'High' | 'Maximum';
  generationQuality?: GenerationQuality;
  duplicateDetection?: boolean;
}

export interface BookExtras {
  includeTitlePage: boolean;
  includeCopyright: boolean;
  includeHowToPlay: boolean;
  includeSolutions: boolean;
  includePageNumbers: boolean;
  includeBleedGuide: boolean;
  solutionPlacement: SolutionPlacement;
}

export interface BookProjectConfig {
  id: string; // projectId
  ownerUid?: string; // ownerUid matching request.auth.uid
  user_id?: string;
  title?: string;
  settings?: any;
  pdfUrl?: string;
  name: string;
  status?: 'Draft' | 'Generated' | 'Completed';
  credit_used?: boolean; // whether 1 book credit was consumed for this project
  pdf_path?: string;
  settings_json?: string;
  generation_hash?: string;
  createdAt: string;
  updatedAt: string;
  
  // Section 1
  metadata: BookMetadata;
  
  // Section 2
  difficulty: DifficultyLevel;
  customDifficulty?: DifficultyConfig;
  
  // Section 3
  numberType: NumberType;
  customNumbersText?: string;
  
  // Section 4
  numberLength: NumberLength;
  
  // Section 5
  layoutStyle: LayoutStyle;
  
  // Section 6
  extras: BookExtras;
}

export interface NumberPlacement {
  number: string;
  startRow: number;
  startCol: number;
  endRow: number;
  endCol: number;
  direction: Direction;
  cells: [number, number][]; // [row, col][]
}

export interface GeneratedPuzzle {
  puzzleIndex: number;
  title: string;
  gridSize: number;
  grid: string[][]; // 2D array of characters/digits
  numbers: string[]; // List of numbers to find
  placements: NumberPlacement[];
  isValid: boolean;
  validationError?: string;
}

export interface BookBuildResult {
  projectId: string;
  generatedAt: string;
  totalPageCount: number;
  puzzles: GeneratedPuzzle[];
  pdfBlobUrl?: string;
  validationPassed: boolean;
  validationDetails: {
    totalNumbersCount: number;
    placedNumbersCount: number;
    errors: string[];
  };
}

export interface UserProfile {
  id: string; // uid
  uid?: string;
  email: string;
  name: string;
  creditsRemaining: number;
  creditsUsed: number;
  purchaseDate?: string;
  transactionId?: string;
  status: 'active' | 'suspended' | string;
  role: 'User' | 'Admin';
  plan: 'Free' | 'Pro';
  mustChangePassword?: boolean;
  lastLogin?: string;
  
  // Backwards compatibility / convenience computed properties
  book_credits_total?: number;
  book_credits_used?: number;
  book_credits_remaining?: number;
  booksCreatedCount?: number;
  totalDownloadsCount?: number;
}

export interface CreditHistoryLog {
  id: string;
  userId: string;
  action: 'INITIAL' | 'BOOK_GENERATED' | 'ADMIN_INCREASE' | 'ADMIN_DECREASE' | 'ADMIN_RESET' | 'ADMIN_SET';
  amount: number;
  description: string;
  timestamp: string;
}

export interface DefaultSettings {
  defaultAuthor: string;
  defaultPublisher: string;
  copyrightText: string;
  defaultTrimSize: TrimSize;
  logoUrl?: string;
  watermarkFree: boolean;
}

export interface TemplatePreset {
  id: string;
  title: string;
  description: string;
  category: 'Popular KDP' | 'Seniors' | 'Math & Science' | 'Pocket Size' | 'Extreme Challenge';
  config: Partial<BookProjectConfig>;
  previewColor: string;
  badge?: string;
}
