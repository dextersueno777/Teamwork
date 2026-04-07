import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface TrueFalseQuizProps {
  grade: number;
}

const questionsByGrade: Record<number, { question: string; answer: boolean }[]> = {
  1: [
    { question: 'The sky is blue in daytime.', answer: true },
    { question: 'A cat barks.', answer: false },
    { question: '2 + 1 = 3.', answer: true },
    { question: 'A week has 10 days.', answer: false },
  ],
  2: [
    { question: 'The Sun is a star.', answer: true },
    { question: 'Plants need water to grow.', answer: true },
    { question: 'A square has 3 sides.', answer: false },
    { question: 'Birds can swim like fish always.', answer: false },
  ],
  3: [
    { question: 'Earth has one moon.', answer: true },
    { question: 'Multiplication is repeated addition.', answer: true },
    { question: 'All insects have 8 legs.', answer: false },
    { question: 'Water freezes at 0°C.', answer: true },
  ],
  4: [
    { question: 'Evaporation changes liquid water into vapor.', answer: true },
    { question: 'The largest planet in our solar system is Earth.', answer: false },
    { question: 'A paragraph usually has related sentences.', answer: true },
    { question: '12 x 4 = 60.', answer: false },
  ],
  5: [
    { question: 'Photosynthesis happens mostly in leaves.', answer: true },
    { question: 'Fractions can represent parts of a whole.', answer: true },
    { question: 'Nouns are action words.', answer: false },
    { question: 'Renewable energy includes solar power.', answer: true },
  ],
};

const TrueFalseQuiz: React.FC<TrueFalseQuizProps> = ({ grade }) => {
  const questions = questionsByGrade[grade] || questionsByGrade[1];
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<boolean | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [finished, setFinished] = useState(false);

  const handleAnswer = (ans: boolean) => {
    if (selected !== null) return;
    setSelected(ans);
    setShowFeedback(true);
    if (ans === questions[current].answer) {
      setScore(score + 1);
    }
  };

  const handleNext = () => {
    if (current < questions.length - 1) {
      setCurrent(current + 1);
      setSelected(null);
      setShowFeedback(false);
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
        <h2 className="text-2xl font-bold text-white">True/False Quiz</h2>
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
        <h3 className="text-xl text-white mb-8 leading-relaxed">{q.question}</h3>
        
        <div className="flex space-x-6">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`flex-1 py-6 px-8 rounded-xl border-2 text-center text-lg font-semibold transition-all duration-200 ${
              selected === true
                ? q.answer === true
                  ? 'bg-green-500/20 border-green-500 text-green-300'
                  : 'bg-red-500/20 border-red-500 text-red-300'
                : 'bg-white/5 border-white/20 text-white hover:bg-white/10 hover:border-white/30'
            }`}
            onClick={() => handleAnswer(true)}
            disabled={selected !== null}
          >
            ✅ True
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`flex-1 py-6 px-8 rounded-xl border-2 text-center text-lg font-semibold transition-all duration-200 ${
              selected === false
                ? q.answer === false
                  ? 'bg-green-500/20 border-green-500 text-green-300'
                  : 'bg-red-500/20 border-red-500 text-red-300'
                : 'bg-white/5 border-white/20 text-white hover:bg-white/10 hover:border-white/30'
            }`}
            onClick={() => handleAnswer(false)}
            disabled={selected !== null}
          >
            ❌ False
          </motion.button>
        </div>
      </motion.div>

      {showFeedback && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 rounded-xl bg-white/5 border border-white/20"
        >
          {selected === q.answer ? (
            <div className="flex items-center text-green-400">
              <span className="text-2xl mr-2">✅</span>
              <span className="font-semibold">Correct!</span>
            </div>
          ) : (
            <div className="flex items-center text-red-400">
              <span className="text-2xl mr-2">❌</span>
              <span className="font-semibold">Incorrect. The correct answer is "{q.answer ? 'True' : 'False'}".</span>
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

export default TrueFalseQuiz; 