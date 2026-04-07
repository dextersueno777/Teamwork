import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface FillInTheBlanksQuizProps {
  grade: number;
}

const questionsByGrade: Record<number, { sentence: string; answer: string }[]> = {
  1: [
    { sentence: 'The color of grass is _____.', answer: 'green' },
    { sentence: 'A baby dog is called a _____.', answer: 'puppy' },
    { sentence: '1 + 1 = _____.', answer: '2' },
    { sentence: 'The Sun rises in the _____.', answer: 'east' },
  ],
  2: [
    { sentence: 'The opposite of day is _____.', answer: 'night' },
    { sentence: 'A shape with three sides is a _____.', answer: 'triangle' },
    { sentence: '5 + 5 = _____.', answer: '10' },
    { sentence: 'Plants need _____ to grow.', answer: 'water' },
  ],
  3: [
    { sentence: 'The largest planet is _____.', answer: 'Jupiter' },
    { sentence: '10 - 4 = _____.', answer: '6' },
    { sentence: 'A person who teaches is a _____.', answer: 'teacher' },
    { sentence: 'The past tense of go is _____.', answer: 'went' },
  ],
  4: [
    { sentence: 'Water changes into vapor by _____.', answer: 'evaporation' },
    { sentence: '6 x 6 = _____.', answer: '36' },
    { sentence: 'A word with the opposite meaning is an _____.', answer: 'antonym' },
    { sentence: 'The Earth revolves around the _____.', answer: 'sun' },
  ],
  5: [
    { sentence: 'The process of plants making food is _____.', answer: 'photosynthesis' },
    { sentence: '3/5 means 3 parts out of _____.', answer: '5' },
    { sentence: 'A group of words with a subject and predicate is a _____.', answer: 'sentence' },
    { sentence: 'Energy from the sun is called _____ energy.', answer: 'solar' },
  ],
};

const FillInTheBlanksQuiz: React.FC<FillInTheBlanksQuizProps> = ({ grade }) => {
  const questions = questionsByGrade[grade] || questionsByGrade[1];
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [input, setInput] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [finished, setFinished] = useState(false);
  const [correct, setCorrect] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (showFeedback) return;
    const isCorrect = input.trim().toLowerCase() === questions[current].answer.toLowerCase();
    setCorrect(isCorrect);
    setShowFeedback(true);
    if (isCorrect) setScore(score + 1);
  };

  const handleNext = () => {
    if (current < questions.length - 1) {
      setCurrent(current + 1);
      setInput('');
      setShowFeedback(false);
      setCorrect(false);
    } else {
      setFinished(true);
    }
  };

  if (finished) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 max-w-2xl mx-auto"
      >
        <h2 className="text-3xl font-bold text-white mb-6 text-center">🎉 Quiz Finished!</h2>
        <div className="text-center">
          <p className="text-xl text-gray-300 mb-4">Your Score:</p>
          <p className="text-4xl font-bold text-purple-400 mb-6">{score} / {questions.length}</p>
          <div className="w-full bg-gray-700 rounded-full h-3 mb-4">
            <div 
              className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full transition-all duration-500"
              style={{ width: `${(score / questions.length) * 100}%` }}
            ></div>
          </div>
          <p className="text-gray-400">
            {score === questions.length ? 'Perfect! 🏆' : 
             score >= questions.length * 0.8 ? 'Great job! 🌟' : 
             score >= questions.length * 0.6 ? 'Good effort! 👍' : 'Keep practicing! 💪'}
          </p>
        </div>
      </motion.div>
    );
  }

  const q = questions[current];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 max-w-2xl mx-auto"
    >
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Fill in the Blanks</h2>
        <div className="text-right">
          <p className="text-sm text-gray-400">Question {current + 1} of {questions.length}</p>
          <p className="text-lg font-semibold text-purple-400">Score: {score}</p>
        </div>
      </div>

      <motion.div
        key={current}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
        className="mb-8"
      >
        <h3 className="text-xl text-white mb-8 leading-relaxed">{q.sentence}</h3>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <input
              type="text"
              className="w-full py-4 px-6 bg-white/5 border-2 border-white/20 rounded-xl text-white text-lg placeholder-gray-400 focus:outline-none focus:border-purple-500 transition-all duration-200"
              value={input}
              onChange={e => setInput(e.target.value)}
              disabled={showFeedback}
              placeholder="Type your answer here..."
              autoFocus
            />
          </div>
          
          <motion.button
            type="submit"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="w-full py-4 px-6 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
            disabled={showFeedback || input.trim() === ''}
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
            <div className="flex items-center text-green-400">
              <span className="text-2xl mr-2">✅</span>
              <span className="font-semibold">Correct!</span>
            </div>
          ) : (
            <div className="flex items-center text-red-400">
              <span className="text-2xl mr-2">❌</span>
              <span className="font-semibold">Incorrect. The correct answer is "{q.answer}".</span>
            </div>
          )}
        </motion.div>
      )}

      {showFeedback && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="w-full py-3 px-6 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all duration-200"
          onClick={handleNext}
        >
          {current < questions.length - 1 ? 'Next Question →' : 'Finish Quiz'}
        </motion.button>
      )}
    </motion.div>
  );
};

export default FillInTheBlanksQuiz; 