/**
 * Number Search Studio - KDP PDF Generator (Vector 300DPI Print-Ready)
 */

import { jsPDF } from 'jspdf';
import { BookProjectConfig, GeneratedPuzzle, InteriorTheme, TrimSize } from '../types';

interface PDFGenOptions {
  project: BookProjectConfig;
  puzzles: GeneratedPuzzle[];
  isPro: boolean;
  watermarkText?: string;
  onProgress?: (current: number, total: number, status: string) => void;
}

// Dimensions in Points (1 in = 72 pt)
const TRIM_DIMENSIONS_PT: Record<TrimSize, { width: number; height: number }> = {
  '6x9': { width: 432, height: 648 },
  '7x10': { width: 504, height: 720 },
  '8.5x11': { width: 612, height: 792 },
};

export interface ThemeConfig {
  primaryColor: [number, number, number];
  accentColor: [number, number, number];
  textColor: [number, number, number];
  subtextColor: [number, number, number];
  borderLineWidth: number;
  drawDoubleBorder: boolean;
  titleFontSizeDelta: number;
  gridLineColor: [number, number, number];
}

const THEME_STYLES: Record<InteriorTheme, ThemeConfig> = {
  Classic: {
    primaryColor: [15, 23, 42],     // Slate 900
    accentColor: [37, 99, 235],    // Blue 600
    textColor: [15, 23, 42],
    subtextColor: [71, 85, 105],
    borderLineWidth: 1.5,
    drawDoubleBorder: true,
    titleFontSizeDelta: 0,
    gridLineColor: [226, 232, 240],
  },
  Modern: {
    primaryColor: [17, 24, 39],     // Gray 900
    accentColor: [14, 165, 233],   // Sky 500
    textColor: [17, 24, 39],
    subtextColor: [100, 116, 139],
    borderLineWidth: 1.2,
    drawDoubleBorder: false,
    titleFontSizeDelta: 1,
    gridLineColor: [203, 213, 225],
  },
  Minimal: {
    primaryColor: [30, 41, 59],     // Slate 800
    accentColor: [100, 116, 139],   // Slate 500
    textColor: [30, 41, 59],
    subtextColor: [148, 163, 184],
    borderLineWidth: 0.8,
    drawDoubleBorder: false,
    titleFontSizeDelta: -1,
    gridLineColor: [226, 232, 240],
  },
  Bold: {
    primaryColor: [0, 0, 0],        // Pure Black
    accentColor: [220, 38, 38],    // Red 600
    textColor: [0, 0, 0],
    subtextColor: [51, 65, 85],
    borderLineWidth: 2.2,
    drawDoubleBorder: true,
    titleFontSizeDelta: 3,
    gridLineColor: [148, 163, 184],
  },
  Elegant: {
    primaryColor: [30, 27, 75],     // Indigo 950
    accentColor: [124, 58, 237],   // Violet 600
    textColor: [30, 27, 75],
    subtextColor: [100, 116, 139],
    borderLineWidth: 1.5,
    drawDoubleBorder: true,
    titleFontSizeDelta: 1,
    gridLineColor: [226, 232, 240],
  },
  Kids: {
    primaryColor: [13, 148, 136],   // Teal 600
    accentColor: [234, 88, 12],    // Orange 600
    textColor: [15, 23, 42],
    subtextColor: [71, 85, 105],
    borderLineWidth: 2.0,
    drawDoubleBorder: true,
    titleFontSizeDelta: 2,
    gridLineColor: [186, 230, 253],
  },
  Seniors: {
    primaryColor: [0, 0, 0],        // Extra High Contrast
    accentColor: [29, 78, 216],    // Blue 700
    textColor: [0, 0, 0],
    subtextColor: [30, 41, 59],
    borderLineWidth: 2.5,
    drawDoubleBorder: true,
    titleFontSizeDelta: 4,          // Extra Large Font
    gridLineColor: [100, 116, 139],
  },
};

/**
 * Main PDF Generation Routine
 */
export async function generateKdpPdfBlob(options: PDFGenOptions): Promise<{ blob: Blob; url: string; pageCount: number }> {
  const { project, puzzles, isPro, watermarkText = 'Created with Number Search Studio Free Edition', onProgress } = options;
  const trimSize = project.metadata.trimSize || '8.5x11';
  const dim = TRIM_DIMENSIONS_PT[trimSize];
  const interiorTheme = project.metadata.interiorTheme || 'Classic';
  const theme = THEME_STYLES[interiorTheme] || THEME_STYLES.Classic;

  // Initialize jsPDF doc
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'pt',
    format: [dim.width, dim.height],
    compress: true,
  });

  const marginX = 36; // 0.5 inches
  const marginTop = 45;
  const marginBottom = 45;
  const printableWidth = dim.width - marginX * 2;
  const printableHeight = dim.height - marginTop - marginBottom;

  let currentPage = 1;
  let isFirstPageUsed = false;

  // Helper: Add Footer Page Number and optional Watermark
  const addPageDecorations = (pageNum: number, isContentPage = true) => {
    if (project.extras.includePageNumbers && isContentPage) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9);
      doc.setTextColor(...theme.subtextColor);
      doc.text(`Page ${pageNum}`, dim.width / 2, dim.height - 20, { align: 'center' });
    }

    if (!isPro) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(180, 180, 180);
      doc.text(watermarkText, dim.width / 2, dim.height - 10, { align: 'center' });
    }
  };

  // Helper: Prepare next page cleanly without overlapping initial page
  const prepareNextPage = () => {
    if (!isFirstPageUsed) {
      isFirstPageUsed = true;
    } else {
      doc.addPage([dim.width, dim.height], 'portrait');
      currentPage++;
    }
  };

  // --- 1. TITLE PAGE ---
  if (project.extras.includeTitlePage) {
    prepareNextPage();
    onProgress?.(1, puzzles.length + 5, 'Generating Title Page...');
    
    // Outer Border
    doc.setDrawColor(...theme.primaryColor);
    doc.setLineWidth(theme.borderLineWidth);
    doc.rect(marginX, marginTop, printableWidth, printableHeight);

    // Inner subtle frame if enabled
    if (theme.drawDoubleBorder) {
      doc.setDrawColor(...theme.gridLineColor);
      doc.setLineWidth(0.75);
      doc.rect(marginX + 6, marginTop + 6, printableWidth - 12, printableHeight - 12);
    }

    let yCursor = marginTop + 100;

    // Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize((trimSize === '6x9' ? 22 : 28) + theme.titleFontSizeDelta);
    doc.setTextColor(...theme.primaryColor);
    const titleLines = doc.splitTextToSize(project.metadata.title || 'NUMBER SEARCH PUZZLES', printableWidth - 40);
    doc.text(titleLines, dim.width / 2, yCursor, { align: 'center' });
    yCursor += titleLines.length * 32 + 15;

    // Subtitle
    if (project.metadata.subtitle) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(trimSize === '6x9' ? 12 : 14);
      doc.setTextColor(...theme.subtextColor);
      const subLines = doc.splitTextToSize(project.metadata.subtitle, printableWidth - 60);
      doc.text(subLines, dim.width / 2, yCursor, { align: 'center' });
      yCursor += subLines.length * 18 + 30;
    } else {
      yCursor += 20;
    }

    // Divider Line
    doc.setDrawColor(...theme.accentColor);
    doc.setLineWidth(1.5);
    doc.line(dim.width / 2 - 50, yCursor, dim.width / 2 + 50, yCursor);
    yCursor += 40;

    // Puzzle Count Badge
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.setTextColor(...theme.accentColor);
    doc.text(`${puzzles.length} LARGE PRINT NUMBER PUZZLES WITH SOLUTIONS`, dim.width / 2, yCursor, { align: 'center' });
    yCursor += 60;

    // Author
    if (project.metadata.author) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(...theme.subtextColor);
      doc.text('CREATED BY', dim.width / 2, yCursor, { align: 'center' });
      yCursor += 18;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(14);
      doc.setTextColor(...theme.primaryColor);
      doc.text(project.metadata.author, dim.width / 2, yCursor, { align: 'center' });
    }

    // Publisher
    if (project.metadata.publisher) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(...theme.subtextColor);
      doc.text(project.metadata.publisher, dim.width / 2, dim.height - marginTop - 30, { align: 'center' });
    }

    addPageDecorations(currentPage, false);
  }

  // --- 2. COPYRIGHT PAGE ---
  if (project.extras.includeCopyright) {
    prepareNextPage();
    onProgress?.(2, puzzles.length + 5, 'Generating Copyright Page...');

    let yCursor = marginTop + 100;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(14);
    doc.setTextColor(...theme.primaryColor);
    doc.text(project.metadata.title || 'Number Search Puzzle Book', marginX, yCursor);
    yCursor += 25;

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(...theme.subtextColor);

    const year = new Date().getFullYear();
    const authorStr = project.metadata.author ? `by ${project.metadata.author}` : '';
    doc.text(`Copyright © ${year} ${authorStr}`, marginX, yCursor);
    yCursor += 15;
    doc.text('All rights reserved.', marginX, yCursor);
    yCursor += 30;

    const copyBody = [
      'No part of this publication may be reproduced, distributed, or transmitted in any form or by any means, including photocopying, recording, or other electronic or mechanical methods, without the prior written permission of the publisher, except in the case of brief quotations embodied in critical reviews and certain other noncommercial uses permitted by copyright law.',
      '',
      `Published by: ${project.metadata.publisher || 'KDP Studio Press'}`,
      'Printed in the United States of America / Amazon KDP',
      'First Edition',
      '',
      'ISBN: 978-X-XXX-XXXXX-X (Assigned by Amazon KDP)'
    ];

    for (const line of copyBody) {
      const split = doc.splitTextToSize(line, printableWidth);
      doc.text(split, marginX, yCursor);
      yCursor += split.length * 14;
    }

    addPageDecorations(currentPage, false);
  }

  // --- 3. HOW TO PLAY PAGE ---
  if (project.extras.includeHowToPlay) {
    prepareNextPage();
    onProgress?.(3, puzzles.length + 5, 'Generating How To Play Page...');

    let yCursor = marginTop + 30;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(...theme.primaryColor);
    doc.text('HOW TO PLAY NUMBER SEARCH', dim.width / 2, yCursor, { align: 'center' });
    yCursor += 35;

    doc.setDrawColor(...theme.accentColor);
    doc.setLineWidth(2);
    doc.line(dim.width / 2 - 40, yCursor - 20, dim.width / 2 + 40, yCursor - 20);

    const rules = [
      { title: '1. Scan the Grid', text: 'Each puzzle contains a grid filled with digits. Search for the hidden sequence of numbers listed in the Number Bank below the grid.' },
      { title: '2. Look in All Directions', text: 'Numbers can be hidden horizontally (left-to-right or right-to-left), vertically (top-to-bottom or bottom-to-top), or diagonally.' },
      { title: '3. Mark Your Progress', text: 'When you spot a number, circle or highlight it in the grid and cross it off your checklist.' },
      { title: '4. Check the Solutions', text: 'Complete solutions for every single puzzle are provided at the end of this book for quick reference.' }
    ];

    for (const rule of rules) {
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(11);
      doc.setTextColor(...theme.accentColor);
      doc.text(rule.title, marginX + 10, yCursor);
      yCursor += 16;

      doc.setFont('helvetica', 'normal');
      doc.setFontSize(9.5);
      doc.setTextColor(...theme.subtextColor);
      const txtLines = doc.splitTextToSize(rule.text, printableWidth - 20);
      doc.text(txtLines, marginX + 10, yCursor);
      yCursor += txtLines.length * 14 + 18;
    }

    addPageDecorations(currentPage, true);
  }

  // --- 4. PUZZLE PAGES ---
  const isLargePrint = project.metadata.interiorType === 'Large Print' || interiorTheme === 'Seniors';

  for (let idx = 0; idx < puzzles.length; idx++) {
    const puzzle = puzzles[idx];
    prepareNextPage();

    onProgress?.(idx + 4, puzzles.length + 5, `Generating Puzzle ${puzzle.puzzleIndex} of ${puzzles.length}...`);

    let yCursor = marginTop + 10;

    // Header Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(isLargePrint ? 18 : 16);
    doc.setTextColor(...theme.primaryColor);
    doc.text(`PUZZLE #${puzzle.puzzleIndex}`, marginX, yCursor);

    // Number count badge on right
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(...theme.subtextColor);
    doc.text(`Find ${puzzle.numbers.length} Numbers`, dim.width - marginX, yCursor, { align: 'right' });

    yCursor += 22;

    // Available vertical space for content (grid + bank), ensuring 35pt buffer before bottom
    const maxY = dim.height - 35;
    const availableHeight = maxY - yCursor;

    const numbersList = puzzle.numbers;
    const maxColsByWidth = Math.floor(printableWidth / (isLargePrint ? 52 : 46));
    const targetColsByRows = Math.ceil(numbersList.length / 6);
    const numCols = Math.max(2, Math.min(maxColsByWidth, targetColsByRows));

    const numRows = Math.ceil(numbersList.length / numCols);
    const rowHeight = isLargePrint ? 13 : (numbersList.length > 30 ? 11 : 12);
    const bankHeaderHeight = 16;
    const gapBetweenGridAndBank = 24;
    const totalBankHeight = gapBetweenGridAndBank + bankHeaderHeight + (numRows * rowHeight);

    const maxGridHeight = Math.max(100, availableHeight - totalBankHeight - 10);
    const maxGridWidth = printableWidth;

    const gridSize = puzzle.gridSize;
    const cellSize = Math.min(maxGridWidth / gridSize, maxGridHeight / gridSize);

    const actualGridWidth = cellSize * gridSize;
    const actualGridHeight = cellSize * gridSize;

    // Center grid horizontally
    const gridStartX = (dim.width - actualGridWidth) / 2;
    const gridStartY = yCursor;

    // Outer Grid Frame
    doc.setDrawColor(...theme.primaryColor);
    doc.setLineWidth(theme.borderLineWidth);
    doc.rect(gridStartX, gridStartY, actualGridWidth, actualGridHeight);

    // Grid cells and numbers
    doc.setFont('courier', 'bold');
    const fontRatio = isLargePrint ? 0.72 : 0.62;
    const fontSize = Math.max(6, Math.min(cellSize * fontRatio, isLargePrint ? 14 : 12));
    doc.setFontSize(fontSize);
    doc.setTextColor(...theme.textColor);

    doc.setDrawColor(...theme.gridLineColor);
    doc.setLineWidth(0.3);

    for (let r = 0; r < gridSize; r++) {
      for (let c = 0; c < gridSize; c++) {
        const cellX = gridStartX + c * cellSize;
        const cellY = gridStartY + r * cellSize;

        doc.rect(cellX, cellY, cellSize, cellSize);

        const char = puzzle.grid[r][c];
        const textX = cellX + cellSize / 2;
        const textY = cellY + cellSize / 2 + fontSize * 0.32;
        doc.text(char, textX, textY, { align: 'center' });
      }
    }

    yCursor = gridStartY + actualGridHeight + gapBetweenGridAndBank;

    // Number Bank Title
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(...theme.primaryColor);
    doc.text('NUMBER BANK:', marginX, yCursor);
    yCursor += bankHeaderHeight;

    // Render Numbers in Clean Columns
    const colWidth = printableWidth / numCols;
    const bankFontSize = Math.max(8, isLargePrint ? 10.5 : 9.5);
    doc.setFont('courier', 'bold');
    doc.setFontSize(bankFontSize);
    doc.setTextColor(...theme.textColor);

    const boxSize = Math.min(7.5, bankFontSize * 0.75);

    for (let i = 0; i < numbersList.length; i++) {
      const col = i % numCols;
      const row = Math.floor(i / numCols);
      const itemX = marginX + col * colWidth;
      const itemY = yCursor + row * rowHeight;

      // Draw checkbox square
      doc.setDrawColor(...theme.subtextColor);
      doc.setLineWidth(0.7);
      doc.rect(itemX, itemY - boxSize, boxSize, boxSize);

      // Number string
      doc.text(numbersList[i], itemX + boxSize + 5, itemY);
    }

    addPageDecorations(currentPage, true);

    // If solution option is "After Each Puzzle", render solution right after
    if (project.extras.includeSolutions && project.extras.solutionPlacement === 'After Each Puzzle') {
      prepareNextPage();
      renderSingleSolutionPage(doc, puzzle, dim, marginX, marginTop, printableWidth, printableHeight, isLargePrint, theme);
      addPageDecorations(currentPage, true);
    }
  }

  // --- 5. SOLUTIONS SECTION (If collected at back) ---
  if (project.extras.includeSolutions && project.extras.solutionPlacement !== 'After Each Puzzle') {
    if (project.extras.solutionPlacement === 'All In Back (1 Per Page)') {
      for (const puzzle of puzzles) {
        prepareNextPage();
        renderSingleSolutionPage(doc, puzzle, dim, marginX, marginTop, printableWidth, printableHeight, isLargePrint, theme);
        addPageDecorations(currentPage, true);
      }
    } else if (project.extras.solutionPlacement === 'All In Back (4 Per Page)') {
      // 4 solutions per page in 2x2 grid
      for (let i = 0; i < puzzles.length; i += 4) {
        prepareNextPage();
        onProgress?.(puzzles.length + Math.floor(i / 4), puzzles.length + 5, `Generating Solution Page ${Math.floor(i / 4) + 1}...`);

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(14);
        doc.setTextColor(...theme.primaryColor);
        doc.text(`SOLUTIONS: PUZZLES ${i + 1} TO ${Math.min(i + 4, puzzles.length)}`, marginX, marginTop + 15);

        const subPuzzles = puzzles.slice(i, i + 4);
        const cellW = (printableWidth - 20) / 2;
        const cellH = (printableHeight - 40) / 2;

        subPuzzles.forEach((p, idx) => {
          const col = idx % 2;
          const row = Math.floor(idx / 2);
          const startX = marginX + col * (cellW + 20);
          const startY = marginTop + 35 + row * (cellH + 10);

          renderMiniSolutionGrid(doc, p, startX, startY, cellW, cellH, theme);
        });

        addPageDecorations(currentPage, true);
      }
    }
  }

  onProgress?.(puzzles.length + 5, puzzles.length + 5, 'Finalizing PDF document...');

  const pdfArrayBuffer = doc.output('arraybuffer');
  const blob = new Blob([pdfArrayBuffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);

  return {
    blob,
    url,
    pageCount: currentPage
  };
}

/**
 * Render Full Page Solution with Highlighted Numbers
 */
function renderSingleSolutionPage(
  doc: jsPDF,
  puzzle: GeneratedPuzzle,
  dim: { width: number; height: number },
  marginX: number,
  marginTop: number,
  printableWidth: number,
  printableHeight: number,
  isLargePrint: boolean,
  theme: ThemeConfig
) {
  let yCursor = marginTop + 10;

  // Header Title
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(16);
  doc.setTextColor(...theme.accentColor);
  doc.text(`SOLUTION — PUZZLE #${puzzle.puzzleIndex}`, marginX, yCursor);

  yCursor += 22;

  const maxY = dim.height - 35;
  const availableHeight = maxY - yCursor;

  // Placement list height calculation
  const placements = puzzle.placements;
  const maxPlacementsCols = Math.floor(printableWidth / 55);
  const numCols = Math.max(3, Math.min(maxPlacementsCols, Math.ceil(placements.length / 6)));
  const numRows = Math.ceil(placements.length / numCols);
  const rowHeight = 12;
  const placementsHeaderHeight = 16;
  const gapBetweenGridAndPlacements = 24;
  const totalPlacementsHeight = gapBetweenGridAndPlacements + placementsHeaderHeight + (numRows * rowHeight);

  const maxGridHeight = Math.max(100, availableHeight - totalPlacementsHeight - 10);
  const gridSize = puzzle.gridSize;
  const cellSize = Math.min(printableWidth / gridSize, maxGridHeight / gridSize);

  const actualGridWidth = cellSize * gridSize;
  const actualGridHeight = cellSize * gridSize;
  const gridStartX = (dim.width - actualGridWidth) / 2;
  const gridStartY = yCursor;

  // Build solution cell set
  const solutionCellSet = new Set<string>();
  puzzle.placements.forEach(p => {
    p.cells.forEach(([r, c]) => solutionCellSet.add(`${r},${c}`));
  });

  // Background Grid Frame
  doc.setDrawColor(...theme.primaryColor);
  doc.setLineWidth(theme.borderLineWidth);
  doc.rect(gridStartX, gridStartY, actualGridWidth, actualGridHeight);

  doc.setFont('courier', 'bold');
  const fontRatio = isLargePrint ? 0.72 : 0.62;
  const fontSize = Math.max(6, Math.min(cellSize * fontRatio, isLargePrint ? 14 : 12));
  doc.setFontSize(fontSize);

  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      const cellX = gridStartX + c * cellSize;
      const cellY = gridStartY + r * cellSize;
      const isSolution = solutionCellSet.has(`${r},${c}`);

      if (isSolution) {
        // Highlight solution cell in light blue / accent
        doc.setFillColor(219, 234, 254); // Blue 100
        doc.rect(cellX, cellY, cellSize, cellSize, 'F');
        doc.setTextColor(...theme.accentColor);
      } else {
        doc.setTextColor(203, 213, 225); // Faded grey for non-solution chars
      }

      // Cell border
      doc.setDrawColor(...theme.gridLineColor);
      doc.rect(cellX, cellY, cellSize, cellSize);

      const char = puzzle.grid[r][c];
      const textX = cellX + cellSize / 2;
      const textY = cellY + cellSize / 2 + fontSize * 0.32;
      doc.text(char, textX, textY, { align: 'center' });
    }
  }

  yCursor = gridStartY + actualGridHeight + gapBetweenGridAndPlacements;

  // Placed number directions list
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...theme.primaryColor);
  doc.text('SOLUTION PLACEMENTS:', marginX, yCursor);
  yCursor += placementsHeaderHeight;

  doc.setFont('courier', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(...theme.subtextColor);

  const colWidth = printableWidth / numCols;
  puzzle.placements.forEach((p, idx) => {
    const col = idx % numCols;
    const row = Math.floor(idx / numCols);
    const itemX = marginX + col * colWidth;
    const itemY = yCursor + row * rowHeight;

    doc.text(`${p.number} [${p.direction}]`, itemX, itemY);
  });
}

/**
 * Render 4-Up Mini Solution Grid
 */
function renderMiniSolutionGrid(
  doc: jsPDF,
  puzzle: GeneratedPuzzle,
  startX: number,
  startY: number,
  boxWidth: number,
  boxHeight: number,
  theme: ThemeConfig
) {
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...theme.accentColor);
  doc.text(`Puzzle #${puzzle.puzzleIndex}`, startX, startY + 10);

  const gridSize = puzzle.gridSize;
  const availableGridH = boxHeight - 25;
  const cellSize = Math.min(boxWidth / gridSize, availableGridH / gridSize);

  const gridX = startX + (boxWidth - cellSize * gridSize) / 2;
  const gridY = startY + 18;

  const solutionCellSet = new Set<string>();
  puzzle.placements.forEach(p => p.cells.forEach(([r, c]) => solutionCellSet.add(`${r},${c}`)));

  doc.setFont('courier', 'bold');
  doc.setFontSize(Math.max(5, cellSize * 0.6));

  for (let r = 0; r < gridSize; r++) {
    for (let c = 0; c < gridSize; c++) {
      const cellX = gridX + c * cellSize;
      const cellY = gridY + r * cellSize;
      const isSolution = solutionCellSet.has(`${r},${c}`);

      if (isSolution) {
        doc.setFillColor(219, 234, 254);
        doc.rect(cellX, cellY, cellSize, cellSize, 'F');
        doc.setTextColor(...theme.accentColor);
      } else {
        doc.setTextColor(210, 215, 225);
      }

      const char = puzzle.grid[r][c];
      doc.text(char, cellX + cellSize / 2, cellY + cellSize / 2 + 2, { align: 'center' });
    }
  }
}

