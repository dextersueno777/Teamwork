import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';

interface CrosswordPuzzleProps {
  grade: number;
}

interface CrosswordItem {
  word: string;
  clue: string;
}

const puzzlesByGrade: Record<number, CrosswordItem[]> = {
  1: [
    { word: 'CAT', clue: 'A pet that says meow' },
    { word: 'DOG', clue: 'A pet that says woof' },
    { word: 'SUN', clue: 'It shines in the daytime' },
    { word: 'BOX', clue: 'You can keep toys in this' },
    { word: 'FISH', clue: 'An animal that swims in water' },
    { word: 'TREE', clue: 'It has a trunk and leaves' },
    { word: 'BOOK', clue: 'You read this in class' },
    { word: 'BALL', clue: 'A round toy used in games' },
    { word: 'STAR', clue: 'A bright object in the night sky' },
    { word: 'MILK', clue: 'A white drink from cows' }
  ],
  2: [
    { word: 'RAIN', clue: 'Water that falls from clouds' },
    { word: 'CLOUD', clue: 'A white or gray shape in the sky' },
    { word: 'PLANT', clue: 'A living thing that grows in soil' },
    { word: 'RIVER', clue: 'A natural stream of flowing water' },
    { word: 'APPLE', clue: 'A red or green fruit' },
    { word: 'SCHOOL', clue: 'A place where students learn' },
    { word: 'GARDEN', clue: 'A place where flowers and vegetables grow' },
    { word: 'PLANET', clue: 'Earth is one of these' },
    { word: 'WINTER', clue: 'The cold season of the year' },
    { word: 'BRIDGE', clue: 'A structure used to cross over water' }
  ],
  3: [
    { word: 'ANIMAL', clue: 'A living creature like a lion or rabbit' },
    { word: 'FOREST', clue: 'A large area full of trees' },
    { word: 'MARKET', clue: 'A place where people buy and sell things' },
    { word: 'OCEAN', clue: 'A very large body of salt water' },
    { word: 'DESERT', clue: 'A dry place with little rain' },
    { word: 'ENERGY', clue: 'Power needed to do work' },
    { word: 'INSECT', clue: 'A small animal with six legs' },
    { word: 'VOLUME', clue: 'How much space something takes' },
    { word: 'PENCIL', clue: 'A tool used for writing with graphite' },
    { word: 'PUZZLE', clue: 'A game that challenges your thinking' }
  ],
  4: [
    { word: 'EARTH', clue: 'The planet we live on' },
    { word: 'GRAVITY', clue: 'The force that pulls objects toward Earth' },
    { word: 'HABITAT', clue: 'The natural home of an animal or plant' },
    { word: 'CLIMATE', clue: 'The usual weather pattern of a place' },
    { word: 'JOURNEY', clue: 'Travel from one place to another' },
    { word: 'FICTION', clue: 'Stories that are not real' },
    { word: 'VILLAGE', clue: 'A small community or settlement' },
    { word: 'RECYCLE', clue: 'To process materials so they can be used again' },
    { word: 'PATTERN', clue: 'A repeated design or sequence' },
    { word: 'MUSCLE', clue: 'Body tissue that helps movement' }
  ],
  5: [
    { word: 'FRACTION', clue: 'A number that represents part of a whole' },
    { word: 'ECOSYSTEM', clue: 'A community of living things and their environment' },
    { word: 'EVAPORATE', clue: 'To change from liquid to gas' },
    { word: 'DEMOCRACY', clue: 'A system of government where people vote' },
    { word: 'MULTIPLY', clue: 'To find the product of numbers' },
    { word: 'CELSIUS', clue: 'A temperature measurement scale' },
    { word: 'MIGRATION', clue: 'Seasonal movement of animals from one region to another' },
    { word: 'ATMOSPHERE', clue: 'The layer of gases around a planet' },
    { word: 'CHEMICAL', clue: 'A substance used or produced in reactions' },
    { word: 'ALGORITHM', clue: 'A step-by-step method to solve a problem' }
  ]
};

const TOTAL_ROUNDS = 10;

const normalizeWord = (value: string): string => value.toUpperCase().replace(/[^A-Z]/g, '');
const toLetters = (value: string, length: number): string[] => {
  const normalized = normalizeWord(value).slice(0, length);
  const letters = normalized.split('');
  while (letters.length < length) {
    letters.push('');
  }
  return letters;
};

const CrosswordPuzzle: React.FC<CrosswordPuzzleProps> = ({ grade }) => {
  const session = useMemo(() => {
    const source = puzzlesByGrade[grade] || puzzlesByGrade[1];
    return source.slice(0, TOTAL_ROUNDS);
  }, [grade]);

  const [currentRound, setCurrentRound] = useState(0);
  const currentPuzzle = session[currentRound];
  const [typedAnswer, setTypedAnswer] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const letters = toLetters(typedAnswer, currentPuzzle.word.length);

  const handleChange = (val: string) => {
    if (showFeedback) return;
    setTypedAnswer(normalizeWord(val).slice(0, currentPuzzle.word.length));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (showFeedback) return;
    const answer = normalizeWord(typedAnswer);
    const isCorrect = answer === currentPuzzle.word;
    setCorrect(isCorrect);
    if (isCorrect) {
      setScore((prev) => prev + 1);
    }
    setShowFeedback(true);
  };

  const goToNext = () => {
    if (currentRound >= session.length - 1) {
      setFinished(true);
      return;
    }

    const nextRound = currentRound + 1;
    setCurrentRound(nextRound);
    setTypedAnswer('');
    setShowFeedback(false);
    setCorrect(false);
  };

  const handleEditAnswer = () => {
    if (correct) return;
    setShowFeedback(false);
  };

  const handleResetGame = () => {
    setCurrentRound(0);
    setTypedAnswer('');
    setShowFeedback(false);
    setCorrect(false);
    setScore(0);
    setFinished(false);
  };

  if (finished) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 max-w-2xl mx-auto"
      >
        <h2 className="text-3xl font-bold text-white mb-6 text-center">Crossword Puzzle Completed!</h2>
        <div className="text-center">
          <p className="text-xl text-gray-300 mb-4">Your Score:</p>
          <p className="text-4xl font-bold text-purple-400 mb-6">{score} / {session.length}</p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="w-full py-3 px-6 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all duration-200"
            onClick={handleResetGame}
          >
            Play Again
          </motion.button>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 max-w-2xl mx-auto"
    >
      <h2 className="text-2xl font-bold text-white mb-6 text-center">Crossword Puzzle</h2>
      <div className="flex justify-between items-center mb-4">
        <p className="text-sm text-gray-400">Round {currentRound + 1} of {session.length}</p>
        <p className="text-sm text-purple-300">Score: {score}</p>
      </div>
      
      <motion.div
        key={currentRound}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="bg-white/5 rounded-xl p-6 border border-white/20 mb-6">
          <h3 className="text-lg font-semibold text-white mb-4">Clue:</h3>
          <p className="text-gray-300 text-lg leading-relaxed">{currentPuzzle.clue}</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm text-gray-300 mb-2">Type your answer:</label>
            <input
              type="text"
              className="w-full px-4 py-3 border-2 border-white/20 rounded-lg bg-white/5 text-white text-lg font-semibold focus:outline-none focus:border-purple-500 transition-all duration-200"
              value={typedAnswer}
              onChange={e => handleChange(e.target.value)}
              disabled={showFeedback}
              autoFocus
              placeholder={`Enter ${currentPuzzle.word.length}-letter word`}
              maxLength={currentPuzzle.word.length}
            />
          </div>

          <div className="flex justify-center space-x-2 mb-6">
            {letters.map((val, idx) => (
              <div
                key={idx}
                className="w-12 h-12 text-center border-2 border-white/20 rounded-lg bg-white/5 text-white text-xl font-bold flex items-center justify-center"
              >
                {val || ' '}
              </div>
            ))}
          </div>
          
          <motion.button
            type="submit"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="w-full py-4 px-6 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={showFeedback || normalizeWord(typedAnswer).length !== currentPuzzle.word.length}
          >
            Submit Answer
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
            <div className="flex items-center justify-center text-red-400">
              <span className="text-2xl mr-2">❌</span>
              <div className="font-semibold text-lg text-left">
                <p>Incorrect. Correct answer: "{currentPuzzle.word}".</p>
                <p>Why: this word fits the clue "{currentPuzzle.clue}" and the required letter pattern.</p>
              </div>
            </div>
          )}
        </motion.div>
      )}

      {showFeedback && correct && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="w-full py-3 px-6 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all duration-200"
          onClick={goToNext}
        >
          {currentRound < session.length - 1 ? 'Next Clue' : 'Finish Game'}
        </motion.button>
      )}

      {showFeedback && !correct && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="w-full py-3 px-6 bg-gradient-to-r from-orange-500 to-amber-500 text-white font-semibold rounded-xl hover:from-orange-600 hover:to-amber-600 transition-all duration-200"
          onClick={handleEditAnswer}
        >
          Change Answer
        </motion.button>
      )}
    </motion.div>
  );
};

export default CrosswordPuzzle; 