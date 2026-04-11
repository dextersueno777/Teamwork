import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';

interface FillInTheBlanksQuizProps {
  grade: number;
}

interface FillQuestion {
  sentence: string;
  answer: string;
  acceptedAnswers?: string[];
}

const TOTAL_QUESTIONS = 10;

const normalizeAnswer = (value: string): string =>
  value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9 ]/g, '')
    .replace(/\s+/g, ' ');

const questionsByGrade: Record<number, FillQuestion[]> = {
  1: [
    { sentence: 'The color of grass is _____.', answer: 'green' },
    { sentence: 'A baby dog is called a _____.', answer: 'puppy' },
    { sentence: '1 + 1 = _____.', answer: '2' },
    { sentence: 'The Sun rises in the _____.', answer: 'east' },
    { sentence: 'A baby cat is called a _____.', answer: 'kitten' },
    { sentence: 'There are _____ days in a week.', answer: '7', acceptedAnswers: ['seven'] },
    { sentence: 'The shape of a ball is _____.', answer: 'round', acceptedAnswers: ['circle', 'circular'] },
    { sentence: 'We drink _____ when we are thirsty.', answer: 'water' },
    { sentence: '5 - 2 = _____.', answer: '3', acceptedAnswers: ['three'] },
    { sentence: 'The sky is full of stars at _____.', answer: 'night' },
  ],
  2: [
    { sentence: 'The opposite of day is _____.', answer: 'night' },
    { sentence: 'A shape with three sides is a _____.', answer: 'triangle' },
    { sentence: '5 + 5 = _____.', answer: '10' },
    { sentence: 'Plants need _____ to grow.', answer: 'water' },
    { sentence: 'The planet we live on is _____.', answer: 'earth' },
    { sentence: 'A person who drives a bus is a _____.', answer: 'driver', acceptedAnswers: ['bus driver'] },
    { sentence: 'The season after summer is _____.', answer: 'autumn', acceptedAnswers: ['fall'] },
    { sentence: '8 + 4 = _____.', answer: '12', acceptedAnswers: ['twelve'] },
    { sentence: 'We use our _____ to hear sounds.', answer: 'ears', acceptedAnswers: ['ear'] },
    { sentence: 'A group of fish is called a _____ of fish.', answer: 'school' },
  ],
  3: [
    { sentence: 'The largest planet is _____.', answer: 'Jupiter' },
    { sentence: '10 - 4 = _____.', answer: '6' },
    { sentence: 'A person who teaches is a _____.', answer: 'teacher' },
    { sentence: 'The past tense of go is _____.', answer: 'went' },
    { sentence: '3 x 4 = _____.', answer: '12', acceptedAnswers: ['twelve'] },
    { sentence: 'The process plants use to make food is _____.', answer: 'photosynthesis' },
    { sentence: 'The capital of France is _____.', answer: 'paris' },
    { sentence: 'A word that names a person, place, or thing is a _____.', answer: 'noun' },
    { sentence: 'Water boils at _____ degrees Celsius.', answer: '100', acceptedAnswers: ['one hundred'] },
    { sentence: 'The place where books are kept is a _____.', answer: 'library' },
  ],
  4: [
    { sentence: 'Water changes into vapor by _____.', answer: 'evaporation' },
    { sentence: '6 x 6 = _____.', answer: '36' },
    { sentence: 'A word with the opposite meaning is an _____.', answer: 'antonym' },
    { sentence: 'The Earth revolves around the _____.', answer: 'sun' },
    { sentence: '8 x 7 = _____.', answer: '56' },
    { sentence: 'The force that pulls objects toward Earth is _____.', answer: 'gravity' },
    { sentence: 'The largest ocean is the _____ Ocean.', answer: 'pacific' },
    { sentence: 'A polygon with five sides is a _____.', answer: 'pentagon' },
    { sentence: 'A story based on real events is called _____.', answer: 'nonfiction', acceptedAnswers: ['non fiction'] },
    { sentence: '1000 grams equals 1 _____.', answer: 'kilogram', acceptedAnswers: ['kg'] },
  ],
  5: [
    { sentence: 'The process of plants making food is _____.', answer: 'photosynthesis' },
    { sentence: '3/5 means 3 parts out of _____.', answer: '5' },
    { sentence: 'A group of words with a subject and predicate is a _____.', answer: 'sentence' },
    { sentence: 'Energy from the sun is called _____ energy.', answer: 'solar' },
    { sentence: '25% of 200 is _____.', answer: '50' },
    { sentence: 'The study of weather is called _____.', answer: 'meteorology' },
    { sentence: 'A number with exactly two factors is a _____ number.', answer: 'prime' },
    { sentence: 'The layer of gases around Earth is the _____.', answer: 'atmosphere' },
    { sentence: 'An ordered set of steps to solve a problem is an _____.', answer: 'algorithm' },
    { sentence: 'A government where people vote is called _____.', answer: 'democracy' },
  ],
};

const getUniqueQuestions = (grade: number): FillQuestion[] => {
  const source = questionsByGrade[grade] || questionsByGrade[1];
  const uniqueBySentence = source.filter(
    (q, index, arr) => arr.findIndex((candidate) => candidate.sentence === q.sentence) === index
  );

  return uniqueBySentence.slice(0, TOTAL_QUESTIONS);
};

const getHintForAnswer = (question: FillQuestion): string => {
  const answer = question.answer.trim();

  if (/^\d+$/.test(answer)) {
    return `Hint: The answer is a number with ${answer.length} digit${answer.length > 1 ? 's' : ''}.`;
  }

  const firstLetter = answer.charAt(0).toUpperCase();
  return `Hint: It starts with "${firstLetter}" and has ${answer.length} letters.`;
};

const FillInTheBlanksQuiz: React.FC<FillInTheBlanksQuizProps> = ({ grade }) => {
  const questions = useMemo(() => getUniqueQuestions(grade), [grade]);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [input, setInput] = useState('');
  const [showFeedback, setShowFeedback] = useState(false);
  const [finished, setFinished] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [showHint, setShowHint] = useState(false);

  React.useEffect(() => {
    setCurrent(0);
    setScore(0);
    setInput('');
    setShowFeedback(false);
    setFinished(false);
    setCorrect(false);
    setShowHint(false);
  }, [grade]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (showFeedback) return;
    const normalizedInput = normalizeAnswer(input);
    const accepted = [questions[current].answer, ...(questions[current].acceptedAnswers || [])]
      .map(normalizeAnswer);
    const isCorrect = accepted.includes(normalizedInput);
    setCorrect(isCorrect);
    setShowFeedback(true);
    if (isCorrect) setScore((prev) => prev + 1);
  };

  const handleNext = () => {
    if (current < questions.length - 1) {
      setCurrent(current + 1);
      setInput('');
      setShowFeedback(false);
      setCorrect(false);
      setShowHint(false);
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

          {!showFeedback && (
            <motion.button
              type="button"
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="w-full py-3 px-6 bg-white/10 text-white font-medium rounded-xl border border-white/20 hover:bg-white/15 transition-all duration-200"
              onClick={() => setShowHint((prev) => !prev)}
            >
              {showHint ? 'Hide Hint' : 'Show Hint'}
            </motion.button>
          )}

          {showHint && !showFeedback && (
            <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-400/30 text-blue-100">
              {getHintForAnswer(q)}
            </div>
          )}
          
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
              <span className="font-semibold">Incorrect. Correct answer: "{q.answer}". Why: this word completes the sentence meaning and grammar correctly.</span>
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