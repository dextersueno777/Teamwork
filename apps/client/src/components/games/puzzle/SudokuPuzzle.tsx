import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';

interface SudokuPuzzleProps {
  grade: number;
}

const GRID_SIZE = 4;
const SUBGRID_SIZE = 2;

const isSetValid = (values: number[]): boolean => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length === GRID_SIZE && sorted.every((value, index) => value === index + 1);
};

const isPlacementValid = (grid: number[][], row: number, col: number, value: number): boolean => {
  for (let i = 0; i < GRID_SIZE; i++) {
    if (grid[row][i] === value && i !== col) {
      return false;
    }
    if (grid[i][col] === value && i !== row) {
      return false;
    }
  }

  const blockRowStart = Math.floor(row / SUBGRID_SIZE) * SUBGRID_SIZE;
  const blockColStart = Math.floor(col / SUBGRID_SIZE) * SUBGRID_SIZE;

  for (let r = blockRowStart; r < blockRowStart + SUBGRID_SIZE; r++) {
    for (let c = blockColStart; c < blockColStart + SUBGRID_SIZE; c++) {
      if (grid[r][c] === value && (r !== row || c !== col)) {
        return false;
      }
    }
  }

  return true;
};

const solveSudoku = (basePuzzle: number[][]): number[][] | null => {
  const grid = basePuzzle.map((row) => [...row]);

  const backtrack = (): boolean => {
    let emptyRow = -1;
    let emptyCol = -1;

    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (grid[r][c] === 0) {
          emptyRow = r;
          emptyCol = c;
          break;
        }
      }
      if (emptyRow !== -1) {
        break;
      }
    }

    if (emptyRow === -1) {
      return true;
    }

    for (let candidate = 1; candidate <= GRID_SIZE; candidate++) {
      if (isPlacementValid(grid, emptyRow, emptyCol, candidate)) {
        grid[emptyRow][emptyCol] = candidate;
        if (backtrack()) {
          return true;
        }
        grid[emptyRow][emptyCol] = 0;
      }
    }

    return false;
  };

  return backtrack() ? grid : null;
};

const isSudokuCompleteAndValid = (grid: number[][], basePuzzle: number[][]): boolean => {
  for (let r = 0; r < GRID_SIZE; r++) {
    for (let c = 0; c < GRID_SIZE; c++) {
      const value = grid[r][c];
      if (value < 1 || value > GRID_SIZE) {
        return false;
      }

      if (basePuzzle[r][c] !== 0 && value !== basePuzzle[r][c]) {
        return false;
      }
    }
  }

  for (let r = 0; r < GRID_SIZE; r++) {
    if (!isSetValid(grid[r])) {
      return false;
    }
  }

  for (let c = 0; c < GRID_SIZE; c++) {
    const column = grid.map((row) => row[c]);
    if (!isSetValid(column)) {
      return false;
    }
  }

  for (let startRow = 0; startRow < GRID_SIZE; startRow += SUBGRID_SIZE) {
    for (let startCol = 0; startCol < GRID_SIZE; startCol += SUBGRID_SIZE) {
      const block: number[] = [];
      for (let r = startRow; r < startRow + SUBGRID_SIZE; r++) {
        for (let c = startCol; c < startCol + SUBGRID_SIZE; c++) {
          block.push(grid[r][c]);
        }
      }

      if (!isSetValid(block)) {
        return false;
      }
    }
  }

  return true;
};

// Each grade has a valid 4x4 sudoku puzzle. Validation accepts any valid completion.
const puzzlesByGrade: Record<number, { puzzle: number[][] }> = {
  1: {
    puzzle: [
      [0, 0, 3, 4],
      [0, 4, 1, 0],
      [0, 1, 0, 0],
      [4, 3, 0, 0],
    ],
  },
  2: {
    puzzle: [
      [0, 2, 3, 0],
      [3, 0, 1, 0],
      [0, 0, 4, 3],
      [0, 0, 2, 0],
    ],
  },
  3: {
    puzzle: [
      [0, 2, 3, 4],
      [0, 4, 0, 0],
      [0, 1, 4, 0],
      [0, 0, 2, 0],
    ],
  },
  4: {
    puzzle: [
      [1, 0, 0, 0],
      [0, 0, 1, 2],
      [0, 0, 4, 3],
      [4, 3, 2, 0],
    ],
  },
  5: {
    puzzle: [
      [0, 0, 0, 4],
      [3, 0, 1, 2],
      [2, 0, 0, 0],
      [0, 3, 2, 1],
    ],
  },
};

const SudokuPuzzle: React.FC<SudokuPuzzleProps> = ({ grade }) => {
  const puzzle = puzzlesByGrade[grade] || puzzlesByGrade[1];
  const solvedGrid = useMemo(() => solveSudoku(puzzle.puzzle), [puzzle]);
  const [grid, setGrid] = useState(puzzle.puzzle.map((row) => [...row]));
  const [showFeedback, setShowFeedback] = useState(false);
  const [correct, setCorrect] = useState(false);

  useEffect(() => {
    setGrid(puzzle.puzzle.map((row) => [...row]));
    setShowFeedback(false);
    setCorrect(false);
  }, [puzzle]);

  const handleChange = (r: number, c: number, val: string) => {
    if (showFeedback) return;
    const up = grid.map((row) => [...row]);
    const n = parseInt(val, 10);
    if (!isNaN(n) && n >= 1 && n <= GRID_SIZE) {
      up[r][c] = n;
    } else if (val === '') {
      up[r][c] = 0;
    }
    setGrid(up);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (showFeedback) return;
    const isCorrect = isSudokuCompleteAndValid(grid, puzzle.puzzle);
    setCorrect(isCorrect);
    setShowFeedback(true);
  };

  const handleReset = () => {
    setGrid(puzzle.puzzle.map((row) => [...row]));
    setShowFeedback(false);
    setCorrect(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 max-w-2xl mx-auto"
    >
      <h2 className="text-2xl font-bold text-white mb-6 text-center">Sudoku Puzzle (4x4)</h2>

      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-4 gap-2 mb-6 max-w-xs mx-auto">
            {grid.map((row, r) =>
              row.map((cell, c) => (
                <input
                  key={`${r}-${c}`}
                  type="text"
                  className={`w-12 h-12 text-center border-2 rounded-lg text-lg font-bold transition-all duration-200 ${
                    puzzle.puzzle[r][c] !== 0
                      ? 'bg-purple-500/20 border-purple-500 text-purple-300'
                      : 'bg-white/5 border-white/20 text-white focus:border-purple-500 focus:outline-none'
                  }`}
                  value={cell === 0 ? '' : cell}
                  onChange={(e) => handleChange(r, c, e.target.value)}
                  disabled={puzzle.puzzle[r][c] !== 0 || showFeedback}
                  maxLength={1}
                />
              ))
            )}
          </div>

          <motion.button
            type="submit"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="w-full py-4 px-6 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={showFeedback}
          >
            Submit Solution
          </motion.button>
        </form>
      </motion.div>

      {showFeedback && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 rounded-xl bg-white/5 border border-white/20"
        >
          {correct ? (
            <div className="flex items-center justify-center text-green-400">
              <span className="text-2xl mr-2">✅</span>
              <span className="font-semibold text-lg">Correct!</span>
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-center text-red-400 mb-4">
                <span className="text-2xl mr-2">❌</span>
                <span className="font-semibold text-lg">Incorrect. Here is the correct answer:</span>
              </div>
              <p className="text-center text-sm text-gray-300 mb-3">Why: in 4x4 Sudoku, each row, column, and 2x2 box must contain the numbers 1-4 exactly once.</p>
              {solvedGrid && (
                <div className="grid grid-cols-4 gap-2 max-w-xs mx-auto">
                  {solvedGrid.map((row, r) =>
                    row.map((cell, c) => (
                      <div
                        key={`solution-${r}-${c}`}
                        className={`w-12 h-12 text-center border-2 rounded-lg text-lg font-bold flex items-center justify-center ${
                          puzzle.puzzle[r][c] !== 0
                            ? 'bg-purple-500/20 border-purple-500 text-purple-300'
                            : 'bg-emerald-500/10 border-emerald-400/40 text-emerald-200'
                        }`}
                      >
                        {cell}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}
        </motion.div>
      )}

      {showFeedback && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="w-full py-3 px-6 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all duration-200"
          onClick={handleReset}
        >
          Reset Puzzle
        </motion.button>
      )}
    </motion.div>
  );
};

export default SudokuPuzzle;
