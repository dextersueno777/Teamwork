import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';

interface WordSearchPuzzleProps {
  grade: number;
}

type CellPosition = { row: number; col: number };

const wordsByGrade: Record<number, string[]> = {
  1: [
    'CAT', 'DOG', 'BIRD', 'FISH', 'SUN', 'MOON', 'STAR', 'BOOK', 'TREE', 'FROG',
  ],
  2: [
    'PLANET', 'EARTH', 'RIVER', 'OCEAN', 'MOUNTAIN', 'GARDEN', 'SCHOOL', 'WINTER', 'SPRING', 'AUTUMN',
  ],
  3: [
    'ROOTS', 'LEAF', 'STEM', 'SEED', 'FLOWER', 'PLANT', 'FOREST', 'DESERT', 'INSECT', 'ANIMAL',
  ],
  4: [
    'FRACTION', 'GRAVITY', 'CLIMATE', 'HABITAT', 'RECYCLE', 'PATTERN', 'MUSCLE', 'JOURNEY', 'FICTION', 'VILLAGE',
  ],
  5: [
    'ALGORITHM', 'DEMOCRACY', 'ECOSYSTEM', 'ATMOSPHERE', 'CHEMICAL', 'MIGRATION', 'MULTIPLY', 'FRACTION', 'EVAPORATE', 'EDUCATION',
  ],
};

const DIRECTIONS: Array<{ dr: number; dc: number }> = [
  { dr: 0, dc: 1 },
  { dr: 0, dc: -1 },
  { dr: 1, dc: 0 },
  { dr: -1, dc: 0 },
  { dr: 1, dc: 1 },
  { dr: 1, dc: -1 },
  { dr: -1, dc: 1 },
  { dr: -1, dc: -1 },
];

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

const shuffle = <T,>(items: T[]): T[] => {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};

const generateWordSearchGrid = (words: string[], size = 10): string[][] | null => {
  const empty = '';
  const grid: string[][] = Array.from({ length: size }, () => Array.from({ length: size }, () => empty));

  const canPlaceWord = (word: string, row: number, col: number, direction: { dr: number; dc: number }): boolean => {
    for (let i = 0; i < word.length; i++) {
      const nr = row + direction.dr * i;
      const nc = col + direction.dc * i;

      if (nr < 0 || nr >= size || nc < 0 || nc >= size) {
        return false;
      }

      const existing = grid[nr][nc];
      if (existing !== empty && existing !== word[i]) {
        return false;
      }
    }

    return true;
  };

  const placeWord = (word: string, row: number, col: number, direction: { dr: number; dc: number }) => {
    for (let i = 0; i < word.length; i++) {
      const nr = row + direction.dr * i;
      const nc = col + direction.dc * i;
      grid[nr][nc] = word[i];
    }
  };

  const upperWords = shuffle(words.map((word) => word.toUpperCase()));

  upperWords.forEach((word) => {
    const candidates: Array<{ row: number; col: number; direction: { dr: number; dc: number } }> = [];

    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        DIRECTIONS.forEach((direction) => {
          if (canPlaceWord(word, row, col, direction)) {
            candidates.push({ row, col, direction });
          }
        });
      }
    }

    const chosen = shuffle(candidates)[0];
    if (!chosen) {
      return;
    }

    placeWord(word, chosen.row, chosen.col, chosen.direction);
  });

  const allWordsPlaced = words.every((word) => findWordPath(grid, word.toUpperCase()));
  if (!allWordsPlaced) {
    return null;
  }

  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (grid[row][col] === empty) {
        const randomLetter = ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
        grid[row][col] = randomLetter;
      }
    }
  }

  return grid;
};

const generateCompleteGrid = (words: string[], size = 10): string[][] => {
  for (let attempt = 0; attempt < 200; attempt++) {
    const generated = generateWordSearchGrid(words, size);
    if (generated) {
      return generated;
    }
  }

  // Guaranteed-solvable fallback: place each word horizontally per row.
  const fallback = Array.from({ length: size }, (_, row) =>
    Array.from({ length: size }, (_, col) => ALPHABET[(row * size + col) % ALPHABET.length])
  );

  words.slice(0, size).forEach((word, rowIndex) => {
    word
      .toUpperCase()
      .slice(0, size)
      .split('')
      .forEach((char, colIndex) => {
        fallback[rowIndex][colIndex] = char;
      });
  });

  return fallback;
};

const findWordPath = (grid: string[][], word: string): CellPosition[] | null => {
  const rows = grid.length;
  const cols = grid[0]?.length || 0;

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (grid[r][c] !== word[0]) {
        continue;
      }

      for (const direction of DIRECTIONS) {
        const path: CellPosition[] = [{ row: r, col: c }];
        let matched = true;

        for (let i = 1; i < word.length; i++) {
          const nr = r + direction.dr * i;
          const nc = c + direction.dc * i;

          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols || grid[nr][nc] !== word[i]) {
            matched = false;
            break;
          }

          path.push({ row: nr, col: nc });
        }

        if (matched) {
          return path;
        }
      }
    }
  }

  return null;
};

const buildWordPathMap = (grid: string[][], words: string[]): Record<string, CellPosition[]> => {
  const map: Record<string, CellPosition[]> = {};

  words.forEach((word) => {
    const path = findWordPath(grid, word);
    if (path) {
      map[word] = path;
    }
  });

  return map;
};

const getStep = (delta: number): number => {
  if (delta === 0) return 0;
  return delta > 0 ? 1 : -1;
};

const getPathBetweenCells = (start: CellPosition, end: CellPosition): CellPosition[] => {
  const rowDelta = end.row - start.row;
  const colDelta = end.col - start.col;

  const rowStep = getStep(rowDelta);
  const colStep = getStep(colDelta);

  const isHorizontal = rowDelta === 0 && colDelta !== 0;
  const isVertical = colDelta === 0 && rowDelta !== 0;
  const isDiagonal = Math.abs(rowDelta) === Math.abs(colDelta) && rowDelta !== 0;

  if (!isHorizontal && !isVertical && !isDiagonal) {
    return [start];
  }

  const steps = Math.max(Math.abs(rowDelta), Math.abs(colDelta));
  const path: CellPosition[] = [];

  for (let i = 0; i <= steps; i++) {
    path.push({
      row: start.row + rowStep * i,
      col: start.col + colStep * i,
    });
  }

  return path;
};

const buildWordFromPath = (grid: string[][], path: CellPosition[]): string => {
  return path.map((position) => grid[position.row]?.[position.col] || '').join('');
};

const WordSearchPuzzle: React.FC<WordSearchPuzzleProps> = ({ grade }) => {
  const words = wordsByGrade[grade] || wordsByGrade[1];
  const puzzle = useMemo(
    () => ({ words, grid: generateCompleteGrid(words, 10) }),
    [words]
  );
  const [found, setFound] = useState<string[]>([]);
  const [activeStart, setActiveStart] = useState<CellPosition | null>(null);
  const [activeEnd, setActiveEnd] = useState<CellPosition | null>(null);
  const [isSelecting, setIsSelecting] = useState(false);
  const [selectionMessage, setSelectionMessage] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [finished, setFinished] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [showSolutions, setShowSolutions] = useState(false);
  const wordPathMap = buildWordPathMap(puzzle.grid, puzzle.words);
  const missingWords = puzzle.words.filter((word) => !found.includes(word));
  const activePath = activeStart && activeEnd ? getPathBetweenCells(activeStart, activeEnd) : [];

  const wordsToHighlight = showSolutions ? puzzle.words : found;
  const highlightedCells = new Set(
    wordsToHighlight.flatMap((word) => (wordPathMap[word] || []).map((position) => `${position.row}-${position.col}`))
  );
  const activePathCells = new Set(activePath.map((position) => `${position.row}-${position.col}`));

  const clearSelection = () => {
    setActiveStart(null);
    setActiveEnd(null);
    setIsSelecting(false);
  };

  const finalizeSelection = () => {
    if (!isSelecting || !activeStart || !activeEnd || finished || showSolutions) {
      clearSelection();
      return;
    }

    const selectedPath = getPathBetweenCells(activeStart, activeEnd);

    if (selectedPath.length < 2) {
      setSelectionMessage('Drag across letters to select a full word.');
      clearSelection();
      return;
    }

    const selectedWord = buildWordFromPath(puzzle.grid, selectedPath);
    const reversedWord = selectedWord.split('').reverse().join('');
    const matchedWord = puzzle.words.find((word) => word === selectedWord || word === reversedWord);

    if (!matchedWord) {
      setSelectionMessage(`"${selectedWord}" is not one of the target words.`);
      clearSelection();
      return;
    }

    if (found.includes(matchedWord)) {
      setSelectionMessage(`${matchedWord} is already found.`);
      clearSelection();
      return;
    }

    const nextFound = [...found, matchedWord];
    setFound(nextFound);
    setSelectionMessage(`Nice! You found ${matchedWord}.`);

    if (nextFound.length === puzzle.words.length) {
      setShowFeedback(true);
      setFinished(true);
    }

    clearSelection();
  };

  const handleShowSolutions = () => {
    setShowSolutions(true);
    setFinished(true);
    setShowFeedback(true);
  };

  const handleSubmitAnswers = () => {
    setSelectionMessage('');
    setSubmitted(true);
    setFinished(true);
    setShowFeedback(true);
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 max-w-2xl mx-auto"
    >
      <h2 className="text-2xl font-bold text-white mb-6 text-center">Word Search</h2>
      
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="bg-white/5 rounded-xl p-6 border border-white/20 mb-6">
          <h3 className="text-lg font-semibold text-white mb-4">Find these words:</h3>
          <div className="flex flex-wrap gap-2">
            {puzzle.words.map((word, idx) => (
              <span 
                key={idx} 
                className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  showSolutions || found.includes(word)
                    ? 'bg-green-500/20 text-green-300 border border-green-500' 
                    : 'bg-white/10 text-white border border-white/20'
                }`}
              >
                {word}
              </span>
            ))}
          </div>
        </div>

        <div
          className="grid gap-1 mb-6 max-w-sm mx-auto"
          style={{ gridTemplateColumns: `repeat(${puzzle.grid[0]?.length || 0}, minmax(0, 1fr))` }}
          onPointerUp={finalizeSelection}
          onPointerLeave={finalizeSelection}
        >
          {puzzle.grid.map((row, i) =>
            row.map((cell, j) => (
              <div
                key={`${i}-${j}`}
                onPointerDown={() => {
                  if (finished || showSolutions) return;
                  setSelectionMessage('');
                  setActiveStart({ row: i, col: j });
                  setActiveEnd({ row: i, col: j });
                  setIsSelecting(true);
                }}
                onPointerEnter={() => {
                  if (!isSelecting || finished || showSolutions) return;
                  setActiveEnd({ row: i, col: j });
                }}
                className={`w-12 h-12 flex items-center justify-center border border-white/20 rounded text-white text-lg font-bold ${
                  activePathCells.has(`${i}-${j}`)
                    ? 'bg-blue-500/25 text-blue-100 border-blue-300'
                    :
                  highlightedCells.has(`${i}-${j}`)
                    ? 'bg-green-500/20 text-green-200 underline decoration-2 decoration-green-300'
                    : 'bg-white/5'
                }`}
              >
                {cell}
              </div>
            ))
          )}
        </div>

        <div className="mb-4 p-3 rounded-lg bg-white/5 border border-white/20 text-sm text-gray-200">
          Drag from the first letter to the last letter of a word to highlight it.
          {selectionMessage && <div className="mt-2 text-blue-200 font-medium">{selectionMessage}</div>}
        </div>

        {!showSolutions && !finished && (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="w-full mt-3 py-3 px-6 bg-blue-500/15 border border-blue-400 text-blue-200 font-semibold rounded-xl hover:bg-blue-500/25 transition-all duration-200"
            onClick={handleSubmitAnswers}
          >
            Submit Answers
          </motion.button>
        )}

        {!showSolutions && missingWords.length > 0 && finished && (
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            className="w-full mt-3 py-3 px-6 bg-transparent border border-yellow-500 text-yellow-300 font-semibold rounded-xl hover:bg-yellow-500/10 transition-all duration-200"
            onClick={handleShowSolutions}
          >
            Show Missing Words In Grid
          </motion.button>
        )}

        <div className="mt-6 p-4 rounded-xl bg-white/5 border border-white/20">
          <h4 className="text-sm font-semibold text-gray-300 mb-2">Found Words:</h4>
          <div className="flex flex-wrap gap-2">
            {found.length > 0 ? (
              found.map((word, idx) => (
                <span key={idx} className="px-3 py-1 rounded-full text-sm font-semibold bg-green-500/20 text-green-300 border border-green-500">
                  {word}
                </span>
              ))
            ) : (
              <span className="text-gray-400 text-sm">No words found yet...</span>
            )}
          </div>
        </div>
      </motion.div>

      {showFeedback && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-xl text-center ${
            showSolutions
              ? 'bg-yellow-500/20 border border-yellow-500'
              : submitted && missingWords.length > 0
              ? 'bg-amber-500/20 border border-amber-500'
              : 'bg-green-500/20 border border-green-500'
          }`}
        >
          {showSolutions ? (
            <div className="text-yellow-300 font-semibold text-lg">
              Solution shown. All words are highlighted in the grid.
            </div>
          ) : submitted && missingWords.length > 0 ? (
            <div>
              <div className="text-amber-300 font-semibold text-lg mb-3">
                You missed {missingWords.length} word{missingWords.length > 1 ? 's' : ''}.
              </div>
              <div className="text-amber-200 text-sm mb-2">
                Correct answer(s): {missingWords.join(', ')}. Why: these are part of the target word list and are present in the grid.
              </div>
              <div className="flex flex-wrap justify-center gap-2">
                {missingWords.map((word) => (
                  <span
                    key={word}
                    className="px-3 py-1 rounded-full text-sm font-semibold bg-amber-500/20 text-amber-200 border border-amber-400"
                  >
                    {word}
                  </span>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-green-400 font-semibold text-lg">
              🎉 All words found! Well done!
            </div>
          )}
        </motion.div>
      )}
    </motion.div>
  );
};

export default WordSearchPuzzle; 