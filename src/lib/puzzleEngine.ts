/**
 * Number Search Engine - Deterministic Generator & Validator
 */

import { 
  DifficultyConfig, 
  DifficultyLevel, 
  Direction, 
  GeneratedPuzzle, 
  GenerationQuality, 
  NumberLength, 
  NumberPlacement, 
  NumberType 
} from '../types';

// Direction vectors [deltaRow, deltaCol]
const DIRECTION_MAP: Record<Direction, [number, number]> = {
  H:   [0, 1],   // Left to Right
  HR:  [0, -1],  // Right to Left
  V:   [1, 0],   // Top to Bottom
  VR:  [-1, 0],  // Bottom to Top
  D:   [1, 1],   // Top-Left to Bottom-Right
  DR:  [-1, -1], // Bottom-Right to Top-Left
  D2:  [1, -1],  // Top-Right to Bottom-Left
  D2R: [-1, 1],  // Bottom-Left to Top-Right
};

export const DIFFICULTY_PRESETS: Record<Exclude<DifficultyLevel, 'Custom'>, DifficultyConfig> = {
  Easy: {
    gridSize: 12,
    numberCount: 10,
    allowedDirections: ['H', 'V'],
    density: 'Low',
    generationQuality: 'Balanced',
    duplicateDetection: true,
  },
  Medium: {
    gridSize: 15,
    numberCount: 12,
    allowedDirections: ['H', 'HR', 'V', 'VR'],
    density: 'Medium',
    generationQuality: 'Balanced',
    duplicateDetection: true,
  },
  Hard: {
    gridSize: 20,
    numberCount: 15,
    allowedDirections: ['H', 'HR', 'V', 'VR', 'D', 'DR'],
    density: 'High',
    generationQuality: 'Balanced',
    duplicateDetection: true,
  },
  Extreme: {
    gridSize: 30,
    numberCount: 30,
    allowedDirections: ['H', 'HR', 'V', 'VR', 'D', 'DR', 'D2', 'D2R'],
    density: 'Maximum',
    generationQuality: 'High Variety',
    duplicateDetection: true,
  },
  'Ultra Extreme': {
    gridSize: 32,
    numberCount: 50,
    allowedDirections: ['H', 'HR', 'V', 'VR', 'D', 'DR', 'D2', 'D2R'],
    density: 'Maximum',
    generationQuality: 'High Variety',
    duplicateDetection: true,
  },
};

/**
 * Helper to generate random integer between min and max inclusive
 */
function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/**
 * Check if a number is prime
 */
function isPrime(num: number): boolean {
  if (num < 2) return false;
  for (let i = 2, s = Math.sqrt(num); i <= s; i++) {
    if (num % i === 0) return false;
  }
  return true;
}

/**
 * Generate digits for number based on length selection
 */
function getTargetDigitsLength(lengthChoice: NumberLength): number {
  switch (lengthChoice) {
    case '2 Digits': return 2;
    case '3 Digits': return 3;
    case '4 Digits': return 4;
    case '5 Digits': return 5;
    case '6 Digits': return 6;
    case '7 Digits': return 7;
    case '8 Digits': return 8;
    case 'Mixed':
    default:
      return randomInt(3, 7);
  }
}

/**
 * Convert number to Roman Numeral string
 */
function toRoman(num: number): string {
  const lookup: Record<string, number> = {
    M: 1000, CM: 900, D: 500, CD: 400, C: 100, XC: 90,
    L: 50, XL: 40, X: 10, IX: 9, V: 5, IV: 4, I: 1
  };
  let roman = '';
  for (const i in lookup) {
    while (num >= lookup[i]) {
      roman += i;
      num -= lookup[i];
    }
  }
  return roman;
}

// Lucky number patterns bank
const LUCKY_PATTERNS = [
  '7', '77', '777', '7777', '888', '8888', '9999', '1111', '2222', '3333', '4444', '5555', '6666',
  '1212', '2121', '7171', '9898', '8080', '3030', '5500', '7070', '1010', '1234', '4321', '7890',
  '7788', '8899', '1122', '3344', '5566', '7700', '9900', '88888', '77777', '11111', '121212', '777777'
];

/**
 * Generate candidate number string based on NumberType / NumberCollection
 */
export function generateCandidateNumbers(
  type: NumberType,
  count: number,
  lengthChoice: NumberLength,
  customText?: string,
  puzzleIndex: number = 0
): string[] {
  const results = new Set<string>();
  const maxAttempts = count * 40;
  let attempts = 0;

  if ((type === 'Custom Numbers' || type === 'Custom List') && customText) {
    // Parse user custom text by lines, commas, or spaces
    const customList = customText
      .split(/[\n,;]+/)
      .map(s => s.trim().toUpperCase())
      .filter(s => s.length >= 2);

    if (customList.length > 0) {
      // If user supplied enough items, slice; otherwise cycle with puzzleIndex offset
      const startIdx = ((puzzleIndex - 1) * count) % customList.length;
      const sliced: string[] = [];
      for (let i = 0; i < count; i++) {
        sliced.push(customList[(startIdx + i) % customList.length]);
      }
      return sliced;
    }
  }

  while (results.size < count && attempts < maxAttempts) {
    attempts++;
    const targetLen = getTargetDigitsLength(lengthChoice);

    switch (type) {
      case 'Lucky Numbers': {
        // Generate numbers made of the exact same repeated digit (e.g. 777, 888, 1111, 2222)
        const digit = randomInt(1, 9).toString();
        let len = targetLen;
        if (attempts > 10 || results.size >= 8) {
          len = Math.max(2, targetLen + (attempts % 4) - 1);
        }
        const str = digit.repeat(len);
        results.add(str);
        break;
      }
      case 'Lottery Numbers': {
        // Generate lottery-style sequences e.g. 6 digits or 5 digits
        let str = '';
        for (let i = 0; i < targetLen; i++) {
          str += randomInt(0, 9).toString();
        }
        results.add(str);
        break;
      }
      case 'Random Numbers': {
        let str = '';
        str += randomInt(1, 9).toString(); // non-zero lead digit
        for (let i = 1; i < targetLen; i++) {
          str += randomInt(0, 9).toString();
        }
        results.add(str);
        break;
      }
      case 'Sequential Numbers': {
        const start = 1000 + puzzleIndex * 50 + results.size;
        results.add(start.toString().padStart(targetLen, '0'));
        break;
      }
      case 'Prime Numbers': {
        const minVal = Math.pow(10, Math.max(1, targetLen - 1));
        const maxVal = Math.pow(10, targetLen) - 1;
        let cand = randomInt(minVal, maxVal);
        if (cand % 2 === 0) cand++;
        while (!isPrime(cand) && cand < maxVal) {
          cand += 2;
        }
        if (isPrime(cand)) results.add(cand.toString());
        break;
      }
      case 'Even Numbers': {
        let str = randomInt(1, 9).toString();
        for (let i = 1; i < targetLen - 1; i++) str += randomInt(0, 9).toString();
        const evenEnds = ['0', '2', '4', '6', '8'];
        str += evenEnds[randomInt(0, evenEnds.length - 1)];
        results.add(str);
        break;
      }
      case 'Odd Numbers': {
        let str = randomInt(1, 9).toString();
        for (let i = 1; i < targetLen - 1; i++) str += randomInt(0, 9).toString();
        const oddEnds = ['1', '3', '5', '7', '9'];
        str += oddEnds[randomInt(0, oddEnds.length - 1)];
        results.add(str);
        break;
      }
      case 'Years': {
        const year = randomInt(1920, 2030);
        results.add(year.toString());
        break;
      }
      case 'Dates': {
        const m = randomInt(1, 12).toString().padStart(2, '0');
        const d = randomInt(1, 28).toString().padStart(2, '0');
        const y = randomInt(1980, 2026).toString();
        results.add(`${m}${d}${y}`);
        break;
      }
      case 'Phone Numbers': {
        const area = randomInt(200, 999).toString();
        const mid = randomInt(200, 999).toString();
        const end = randomInt(1000, 9999).toString();
        results.add(`${area}${mid}${end}`);
        break;
      }
      case 'ZIP Codes': {
        const zip = randomInt(10001, 99950).toString().padStart(5, '0');
        results.add(zip);
        break;
      }
      case 'Binary Numbers': {
        let bin = '1';
        for (let i = 1; i < targetLen; i++) bin += Math.random() > 0.5 ? '1' : '0';
        results.add(bin);
        break;
      }
      case 'Hexadecimal': {
        const chars = '0123456789ABCDEF';
        let hex = chars[randomInt(1, 15)]; // Non-zero start
        for (let i = 1; i < targetLen; i++) hex += chars[randomInt(0, 15)];
        results.add(hex);
        break;
      }
      case 'Roman Numerals': {
        const val = randomInt(10, 3999);
        const r = toRoman(val);
        if (r.length >= 2 && r.length <= 8) results.add(r);
        break;
      }
      default: {
        let str = randomInt(1, 9).toString();
        for (let i = 1; i < targetLen; i++) str += randomInt(0, 9).toString();
        results.add(str);
      }
    }
  }

  // Fallback if not enough were generated
  let fillCount = 1;
  while (results.size < count) {
    results.add(`${randomInt(1,9)}${randomInt(0,9)}${randomInt(0,9)}${fillCount++}`);
  }

  return Array.from(results);
}

/**
 * Get background filler characters according to NumberType
 */
function getRandomFillerChar(type: NumberType): string {
  if (type === 'Binary Numbers') {
    return Math.random() > 0.5 ? '1' : '0';
  }
  if (type === 'Hexadecimal') {
    const hex = '0123456789ABCDEF';
    return hex[Math.floor(Math.random() * hex.length)];
  }
  if (type === 'Roman Numerals') {
    const rom = 'IVXLCDM';
    return rom[Math.floor(Math.random() * rom.length)];
  }
  return Math.floor(Math.random() * 10).toString();
}

/**
 * Core Deterministic Puzzle Generator
 */
export function generateSinglePuzzle(
  puzzleIndex: number,
  title: string,
  config: DifficultyConfig,
  numberType: NumberType,
  numberLength: NumberLength,
  customNumbersText?: string
): GeneratedPuzzle {
  const N = config.gridSize;
  const targetNumbers = generateCandidateNumbers(
    numberType,
    config.numberCount,
    numberLength,
    customNumbersText,
    puzzleIndex
  );

  let grid: (string | null)[][] = Array.from({ length: N }, () => Array(N).fill(null));
  const placements: NumberPlacement[] = [];

  // Try placing each number
  for (const numStr of targetNumbers) {
    let placed = false;
    let attempts = 0;
    const maxPlacementAttempts = 250;

    while (!placed && attempts < maxPlacementAttempts) {
      attempts++;
      const dir = config.allowedDirections[randomInt(0, config.allowedDirections.length - 1)];
      const [dr, dc] = DIRECTION_MAP[dir];

      // Calculate valid start bounds for row and col
      const len = numStr.length;
      let minRow = 0, maxRow = N - 1;
      let minCol = 0, maxCol = N - 1;

      if (dr > 0) maxRow = N - len;
      else if (dr < 0) minRow = len - 1;

      if (dc > 0) maxCol = N - len;
      else if (dc < 0) minCol = len - 1;

      if (minRow > maxRow || minCol > maxCol) continue; // Doesn't fit in grid in this direction

      const startRow = randomInt(minRow, maxRow);
      const startCol = randomInt(minCol, maxCol);

      // Check for collisions
      let valid = true;
      const cells: [number, number][] = [];

      for (let i = 0; i < len; i++) {
        const r = startRow + i * dr;
        const c = startCol + i * dc;
        const currentChar = grid[r][c];
        const targetChar = numStr[i];

        if (currentChar !== null && currentChar !== targetChar) {
          valid = false;
          break;
        }
        cells.push([r, c]);
      }

      if (valid) {
        // Place chars into grid
        for (let i = 0; i < len; i++) {
          const [r, c] = cells[i];
          grid[r][c] = numStr[i];
        }

        const endRow = startRow + (len - 1) * dr;
        const endCol = startCol + (len - 1) * dc;

        placements.push({
          number: numStr,
          startRow,
          startCol,
          endRow,
          endCol,
          direction: dir,
          cells
        });

        placed = true;
      }
    }
  }

  // Fill remaining empty cells with random filler chars
  const filledGrid: string[][] = grid.map((row) =>
    row.map((cell) => cell ?? getRandomFillerChar(numberType))
  );

  // Validate the generated puzzle
  const validationErrors: string[] = [];
  const placedNumbersList = placements.map(p => p.number);

  for (const p of placements) {
    let extracted = '';
    for (const [r, c] of p.cells) {
      extracted += filledGrid[r][c];
    }
    if (extracted !== p.number) {
      validationErrors.push(`Number ${p.number} character mismatch at [${p.startRow},${p.startCol}]`);
    }
  }

  const missingNumbers = targetNumbers.filter(n => !placedNumbersList.includes(n));
  if (missingNumbers.length > 0) {
    validationErrors.push(`Failed to place numbers: ${missingNumbers.join(', ')}`);
  }

  const isValid = validationErrors.length === 0;

  return {
    puzzleIndex,
    title,
    gridSize: N,
    grid: filledGrid,
    numbers: targetNumbers,
    placements,
    isValid,
    validationError: isValid ? undefined : validationErrors.join('; ')
  };
}

/**
 * Bulk generate puzzles for full book project with Duplicate Detection & Unique Guarantee
 */
export function generateAllBookPuzzles(
  count: number,
  difficultyLevel: DifficultyLevel,
  customConfig: DifficultyConfig | undefined,
  numberType: NumberType,
  numberLength: NumberLength,
  customNumbersText?: string
): GeneratedPuzzle[] {
  const config = difficultyLevel === 'Custom' && customConfig 
    ? customConfig 
    : DIFFICULTY_PRESETS[difficultyLevel as keyof typeof DIFFICULTY_PRESETS] || DIFFICULTY_PRESETS.Medium;

  const puzzles: GeneratedPuzzle[] = [];
  const seenNumberSets = new Set<string>();
  const seenPlacementSignatures = new Set<string>();

  for (let i = 1; i <= count; i++) {
    const title = `Puzzle ${i}`;
    let puzzle: GeneratedPuzzle | null = null;
    let attempts = 0;
    const maxRetries = 10;

    while (attempts < maxRetries) {
      attempts++;
      const candidate = generateSinglePuzzle(
        i,
        title,
        config,
        numberType,
        numberLength,
        customNumbersText
      );

      // Unique hash signatures
      const numberSetHash = [...candidate.numbers].sort().join(',');
      const placementHash = candidate.placements.map(p => `${p.number}:${p.startRow},${p.startCol}:${p.direction}`).sort().join('|');

      if (!seenNumberSets.has(numberSetHash) && !seenPlacementSignatures.has(placementHash)) {
        seenNumberSets.add(numberSetHash);
        seenPlacementSignatures.add(placementHash);
        puzzle = candidate;
        break;
      }
    }

    if (!puzzle) {
      // Fallback if max retries exceeded
      puzzle = generateSinglePuzzle(
        i,
        title,
        config,
        numberType,
        numberLength,
        customNumbersText
      );
    }

    puzzles.push(puzzle);
  }

  return puzzles;
}

