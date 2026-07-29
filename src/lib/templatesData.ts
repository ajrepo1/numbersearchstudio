/**
 * Number Search Studio - Pre-made Book Templates
 */

import { TemplatePreset } from '../types';

export const BOOK_TEMPLATES: TemplatePreset[] = [
  {
    id: 'classic-kdp-100',
    title: 'Standard KDP Best-Seller (8.5×11)',
    description: 'The standard Amazon KDP format. 100 medium-to-hard puzzles with 20 hidden numbers each.',
    category: 'Popular KDP',
    previewColor: 'from-blue-600 to-indigo-700',
    badge: 'TOP SELLER',
    config: {
      metadata: {
        title: 'Ultimate 100 Number Search Puzzles for Adults',
        subtitle: 'Brain Training Number Finder Book with 1,500 Hidden Sequences & Full Solutions',
        author: 'Mindful Puzzle Press',
        publisher: 'KDP Studio Press',
        trimSize: '8.5x11',
        interiorType: 'Standard',
        puzzleCount: 100,
      },
      difficulty: 'Hard',
      numberType: 'Random Numbers',
      numberLength: '5 Digits',
      layoutStyle: 'Classic',
      extras: {
        includeTitlePage: true,
        includeCopyright: true,
        includeHowToPlay: true,
        includeSolutions: true,
        includePageNumbers: true,
        includeBleedGuide: false,
        solutionPlacement: 'All In Back (4 Per Page)'
      }
    }
  },
  {
    id: 'senior-large-print',
    title: 'Large Print Senior Edition (8.5×11)',
    description: 'Large clear font, high contrast 15×15 grids. Designed for seniors and low-vision readers.',
    category: 'Seniors',
    previewColor: 'from-emerald-600 to-teal-700',
    badge: 'LARGE PRINT',
    config: {
      metadata: {
        title: 'Large Print Number Search Puzzles for Seniors',
        subtitle: 'Easy to Read Big Letter Grid Puzzles for Relaxation and Mind Fitness',
        author: 'Clarity Media',
        publisher: 'Senior Mind Press',
        trimSize: '8.5x11',
        interiorType: 'Large Print',
        puzzleCount: 50,
      },
      difficulty: 'Easy',
      numberType: 'Random Numbers',
      numberLength: '4 Digits',
      layoutStyle: 'Large Print',
      extras: {
        includeTitlePage: true,
        includeCopyright: true,
        includeHowToPlay: true,
        includeSolutions: true,
        includePageNumbers: true,
        includeBleedGuide: false,
        solutionPlacement: 'All In Back (1 Per Page)'
      }
    }
  },
  {
    id: 'compact-pocket-6x9',
    title: 'Travel Pocket Edition (6×9)',
    description: 'Compact 6×9 trim size perfect for on-the-go solving in cars, flights, and travel.',
    category: 'Pocket Size',
    previewColor: 'from-amber-500 to-orange-600',
    badge: 'TRAVEL 6x9',
    config: {
      metadata: {
        title: 'Pocket Number Search Puzzle Book',
        subtitle: '100 Compact Number Finder Puzzles for Travel and On-the-Go Fun',
        author: 'Nomad Puzzles',
        publisher: 'KDP Studio Press',
        trimSize: '6x9',
        interiorType: 'Standard',
        puzzleCount: 75,
      },
      difficulty: 'Medium',
      numberType: 'Random Numbers',
      numberLength: '4 Digits',
      layoutStyle: 'Minimal',
      extras: {
        includeTitlePage: true,
        includeCopyright: true,
        includeHowToPlay: true,
        includeSolutions: true,
        includePageNumbers: true,
        includeBleedGuide: false,
        solutionPlacement: 'All In Back (4 Per Page)'
      }
    }
  },
  {
    id: 'math-primes-binary',
    title: 'Math & Tech Binary & Primes (8.5×11)',
    description: 'Specialty niche puzzle book containing Prime Numbers, Binary sequences, and Hexadecimal.',
    category: 'Math & Science',
    previewColor: 'from-cyan-600 to-blue-800',
    badge: 'NICHE SPECIALTY',
    config: {
      metadata: {
        title: 'The Geeky Number Search Book: Primes & Binary',
        subtitle: 'Hidden Binary, Prime Numbers, Hexadecimal Codes & Roman Numerals for Tech Lovers',
        author: 'Byte Mind Publishing',
        publisher: 'KDP Studio Press',
        trimSize: '8.5x11',
        interiorType: 'Standard',
        puzzleCount: 50,
      },
      difficulty: 'Hard',
      numberType: 'Prime Numbers',
      numberLength: '5 Digits',
      layoutStyle: 'Professional',
      extras: {
        includeTitlePage: true,
        includeCopyright: true,
        includeHowToPlay: true,
        includeSolutions: true,
        includePageNumbers: true,
        includeBleedGuide: false,
        solutionPlacement: 'All In Back (4 Per Page)'
      }
    }
  },
  {
    id: 'zip-phone-book',
    title: 'ZIP Code & Phone Number Fun (7×10)',
    description: 'Realistic 5-digit ZIP Codes and 10-digit Phone numbers that feel like real directory searches.',
    category: 'Popular KDP',
    previewColor: 'from-purple-600 to-indigo-800',
    badge: 'TRENDING',
    config: {
      metadata: {
        title: 'ZIP Code & Phone Number Search Book',
        subtitle: '1,000 Real US ZIP Codes and Phone Sequences Hidden in 70 Mind-Bending Grids',
        author: 'Data Quest Press',
        publisher: 'KDP Studio Press',
        trimSize: '7x10',
        interiorType: 'Standard',
        puzzleCount: 70,
      },
      difficulty: 'Medium',
      numberType: 'ZIP Codes',
      numberLength: '5 Digits',
      layoutStyle: 'Classic',
      extras: {
        includeTitlePage: true,
        includeCopyright: true,
        includeHowToPlay: true,
        includeSolutions: true,
        includePageNumbers: true,
        includeBleedGuide: false,
        solutionPlacement: 'All In Back (4 Per Page)'
      }
    }
  },
  {
    id: 'extreme-30x30-challenge',
    title: 'Extreme 30×30 Master Challenge (8.5×11)',
    description: 'Massive 30×30 grid size, 30 numbers per puzzle, all 8 directions with maximum density.',
    category: 'Extreme Challenge',
    previewColor: 'from-rose-600 to-red-800',
    badge: 'EXTREME HARD',
    config: {
      metadata: {
        title: 'Extreme 30x30 Number Search Book',
        subtitle: 'For True Master Solvers — Giant 30x30 Grids with Maximum Density',
        author: 'Apex Mind Press',
        publisher: 'KDP Studio Press',
        trimSize: '8.5x11',
        interiorType: 'Standard',
        puzzleCount: 100,
      },
      difficulty: 'Extreme',
      numberType: 'Random Numbers',
      numberLength: 'Mixed',
      layoutStyle: 'Professional',
      extras: {
        includeTitlePage: true,
        includeCopyright: true,
        includeHowToPlay: true,
        includeSolutions: true,
        includePageNumbers: true,
        includeBleedGuide: false,
        solutionPlacement: 'All In Back (4 Per Page)'
      }
    }
  }
];
