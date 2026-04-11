import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';

interface JigsawPuzzleProps {
  grade: number;
}

interface JigsawRound {
  title: string;
  pieces: string[];
  answer: string[];
  reason: string;
}

const createAlphabeticalRound = (title: string, pieces: string[], reason: string): JigsawRound => ({
  title,
  pieces,
  answer: [...pieces].sort((left, right) => left.localeCompare(right)),
  reason,
});

const jigsawRounds: JigsawRound[] = [
  {
    title: 'Animal Size Order',
    pieces: ['ELEPHANT', 'ANT', 'HORSE', 'BEE', 'CAT'],
    answer: ['ANT', 'BEE', 'CAT', 'HORSE', 'ELEPHANT'],
    reason: 'The order is accurate because the animals are arranged from smaller animals to larger animals.',
  },
  createAlphabeticalRound(
    'Alphabetical Weather Words',
    ['RAIN', 'SUN', 'WIND', 'CLOUD', 'SNOW'],
    'The order is accurate because these are words, so they should be sorted alphabetically from A to Z.'
  ),
  createAlphabeticalRound(
    'Alphabetical School Words',
    ['PENCIL', 'BOOK', 'ERASER', 'RULER', 'NOTEBOOK'],
    'The order is accurate because the pieces are words, and word tiles should be arranged alphabetically.'
  ),
  createAlphabeticalRound(
    'Alphabetical Nature Words',
    ['TREE', 'LEAF', 'SEED', 'ROOT', 'PLANT'],
    'The order is accurate because the puzzle uses word pieces, so the correct sequence is alphabetical.'
  ),
  createAlphabeticalRound(
    'Alphabetical Science Words',
    ['ATOM', 'BEAKER', 'CHEMISTRY', 'ENERGY', 'FORCE'],
    'The order is accurate because the pieces are words and the correct answer is the alphabetical order of those words.'
  ),
];

const puzzlesByGrade: Record<number, JigsawRound[]> = {
  1: jigsawRounds,
  2: jigsawRounds,
  3: jigsawRounds,
  4: jigsawRounds,
  5: jigsawRounds,
};

function shuffle<T>(arr: T[]): T[] {
  return arr.map(a => [Math.random(), a] as [number, T]).sort((a, b) => a[0] - b[0]).map(a => a[1]);
}

const formatPieceLabel = (piece: string): string => {
  return piece.length > 1 ? piece.split('').join(' ') : piece;
};

const JigsawPuzzle: React.FC<JigsawPuzzleProps> = ({ grade }) => {
  const puzzles = puzzlesByGrade[grade] || puzzlesByGrade[1];
  const [roundIndex, setRoundIndex] = useState(0);
  const puzzle = puzzles[roundIndex];
  const [pieces, setPieces] = useState<string[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [submittedAnswer, setSubmittedAnswer] = useState<string[] | null>(null);
  const [completed, setCompleted] = useState(false);

  useEffect(() => {
    if (!puzzle) return;
    setPieces(shuffle(puzzle.pieces));
    setSelected(null);
    setShowFeedback(false);
    setCorrect(false);
    setSubmittedAnswer(null);
  }, [puzzle]);

  const handleSelect = (idx: number) => {
    if (showFeedback) return;
    setSelected(selected === idx ? null : idx);
  };

  const handleSwap = (idx: number) => {
    if (showFeedback || selected === null || selected === idx) return;
    const up = [...pieces];
    [up[selected], up[idx]] = [up[idx], up[selected]];
    setPieces(up);
    setSelected(null);
  };

  const handleSubmit = () => {
    const isCorrect = pieces.every((p, i) => p === puzzle.answer[i]);
    setCorrect(isCorrect);
    setSubmittedAnswer([...pieces]);
    setShowFeedback(true);
  };

  const handleReset = () => {
    setPieces(shuffle(puzzle.pieces));
    setShowFeedback(false);
    setCorrect(false);
    setSelected(null);
    setSubmittedAnswer(null);
  };

  const handleNextPuzzle = () => {
    const nextRound = roundIndex + 1;
    if (nextRound >= puzzles.length) {
      setCompleted(true);
      return;
    }

    setRoundIndex(nextRound);
  };

  const handlePlayAgain = () => {
    setCompleted(false);
    setRoundIndex(0);
  };

  if (completed) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 max-w-2xl mx-auto"
      >
        <h2 className="text-2xl font-bold text-white mb-6 text-center">Jigsaw Puzzle</h2>
        <div className="p-5 rounded-xl bg-green-500/20 border border-green-400 text-center text-green-200">
          <div className="text-xl font-semibold">All 5 puzzles completed!</div>
          <div className="mt-2 text-sm text-green-100">You solved every jigsaw in the set.</div>
        </div>
        <button
          className="w-full mt-6 py-3 px-6 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all duration-200"
          onClick={handlePlayAgain}
        >
          Play Again
        </button>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 max-w-2xl mx-auto"
    >
      <h2 className="text-2xl font-bold text-white mb-6 text-center">Jigsaw Puzzle</h2>
      
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="bg-white/5 rounded-xl p-6 border border-white/20 mb-6">
          <h3 className="text-lg font-semibold text-white mb-4 text-center">Puzzle {roundIndex + 1} of 5: {puzzle.title}</h3>
          <p className="text-gray-300 text-center text-sm">Click a piece to select it, then click another to swap them. Animal rounds use size order and word rounds use alphabetical order.</p>
        </div>

        <div className="mx-auto mb-6 flex max-w-xs flex-col items-stretch gap-3">
          {pieces.map((piece, idx) => (
            <motion.button
              key={idx}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.9 }}
              className={`min-h-16 w-full rounded-xl border-2 px-4 py-3 text-center text-xl font-bold tracking-[0.35em] transition-all duration-200 ${
                selected === idx 
                  ? 'bg-purple-500/30 border-purple-500 shadow-lg shadow-purple-500/25' 
                  : 'bg-white/5 border-white/20 hover:bg-white/10 hover:border-white/30'
              }`}
              onClick={() => selected === null ? handleSelect(idx) : handleSwap(idx)}
              disabled={showFeedback}
            >
              <span className="block whitespace-pre-line leading-tight text-white">{formatPieceLabel(piece)}</span>
            </motion.button>
          ))}
        </div>

        <div className="bg-white/5 rounded-xl p-4 border border-white/20 mb-6">
          <h4 className="text-sm font-semibold text-gray-300 mb-2 text-center">Your Arrangement:</h4>
          <div className="mx-auto flex max-w-xs flex-col items-stretch gap-2">
            {pieces.map((piece, idx) => (
              <div key={idx} className="min-h-12 w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-center text-lg font-semibold tracking-[0.3em] text-white">
                {formatPieceLabel(piece)}
              </div>
            ))}
          </div>
        </div>

        {!showFeedback && (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="w-full py-4 px-6 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all duration-200"
            onClick={handleSubmit}
          >
            Check Solution
          </motion.button>
        )}
      </motion.div>

      {showFeedback && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 rounded-xl bg-white/5 border border-white/20"
        >
          {correct ? (
            <div className="text-center text-green-400">
              <div className="flex items-center justify-center">
                <span className="text-2xl mr-2">✅</span>
                <span className="font-semibold text-lg">Correct!</span>
              </div>
              <div className="mt-3 text-sm text-gray-200">Correct answer: {puzzle.answer.join('  ')}</div>
              <div className="mt-2 text-sm text-gray-300">Why: {puzzle.reason}</div>
            </div>
          ) : (
            <div className="text-center text-red-400">
              <div className="flex items-center justify-center">
                <span className="text-2xl mr-2">❌</span>
                <span className="font-semibold text-lg">Incorrect. Try again!</span>
              </div>
              <div className="mt-3 text-sm text-gray-200">Your answer: {(submittedAnswer || pieces).join('  ')}</div>
              <div className="mt-2 text-sm text-gray-200">Correct answer: {puzzle.answer.join('  ')}</div>
              <div className="mt-2 text-sm text-gray-300">Why: {puzzle.reason}</div>
            </div>
          )}
        </motion.div>
      )}

      {showFeedback && (
        correct ? (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="w-full py-3 px-6 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all duration-200"
            onClick={handleNextPuzzle}
          >
            {roundIndex + 1 < puzzles.length ? 'Next Jigsaw Puzzle' : 'Finish 5-Puzzle Set'}
          </motion.button>
        ) : (
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="w-full py-3 px-6 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all duration-200"
            onClick={handleReset}
          >
            Shuffle & Try Again
          </motion.button>
        )
      )}
    </motion.div>
  );
};

export default JigsawPuzzle; 