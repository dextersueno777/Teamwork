import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';

interface TrueFalseQuizProps {
  grade: number;
}

interface TrueFalseQuestion {
  question: string;
  answer: boolean;
}

const explanationByQuestion: Record<string, string> = {
  'The sky is blue in daytime.': 'Sunlight is scattered in the atmosphere, and blue light is scattered the most during the day.',
  'A cat barks.': 'Cats usually meow, while barking is a sound made by dogs.',
  '2 + 1 = 3.': 'Adding 1 to 2 gives 3.',
  'A week has 10 days.': 'A standard week has 7 days, not 10.',
  'Fish live in water.': 'Fish are aquatic animals and use gills to live in water.',
  'The sun comes out at night.': 'The sun is visible during the day; at night Earth is turned away from it.',
  'A triangle has 3 sides.': 'By definition, a triangle is a 3-sided polygon.',
  'Milk is black.': 'Milk is typically white or off-white, not black.',
  'Birds have wings.': 'Wings are a defining body feature of birds.',
  '5 is smaller than 2.': '5 is greater than 2 on the number line.',

  'The Sun is a star.': 'The Sun is the star at the center of our solar system.',
  'Plants need water to grow.': 'Water is essential for plant processes like photosynthesis and nutrient transport.',
  'A square has 3 sides.': 'A square has 4 equal sides.',
  'Birds can swim like fish always.': 'Some birds can swim, but not all birds, and none swim like fish in all situations.',
  'There are 12 months in a year.': 'A calendar year is divided into 12 months.',
  'Ice is hotter than fire.': 'Fire is much hotter than ice; ice is frozen water at low temperature.',
  'An octagon has 8 sides.': 'The prefix "oct-" means eight, so an octagon has 8 sides.',
  'The moon is made of cheese.': 'The Moon is made of rock and dust, not cheese.',
  '10 - 4 = 6.': 'Subtracting 4 from 10 equals 6.',
  'All insects have 10 legs.': 'Insects have 6 legs; 10 legs is not an insect trait.',

  'Earth has one moon.': 'Earth has one natural satellite: the Moon.',
  'Multiplication is repeated addition.': 'For whole numbers, multiplication represents adding equal groups repeatedly.',
  'All insects have 8 legs.': 'Insects have 6 legs; 8-legged arthropods are arachnids like spiders.',
  'Water freezes at 0°C.': 'At standard pressure, pure water freezes at 0°C.',
  'A kilometer is longer than a meter.': '1 kilometer equals 1000 meters, so it is longer than 1 meter.',
  'The heart helps pump blood.': 'The heart is the organ that pumps blood through the body.',
  'Mars is a star.': 'Mars is a planet, while stars produce their own light.',
  'A noun is always an action word.': 'Action words are verbs; nouns name people, places, things, or ideas.',
  '15 divided by 3 equals 5.': '15 split into 3 equal groups gives 5 in each group.',
  'Plants make food by photosynthesis.': 'Plants use sunlight, water, and carbon dioxide to make glucose.',

  'Evaporation changes liquid water into vapor.': 'Evaporation is the process where liquid water turns into water vapor.',
  'The largest planet in our solar system is Earth.': 'Jupiter is the largest planet in our solar system.',
  'A paragraph usually has related sentences.': 'A paragraph is built around one main idea with related supporting sentences.',
  '12 x 4 = 60.': '12 multiplied by 4 equals 48, not 60.',
  'The Pacific is the largest ocean on Earth.': 'The Pacific Ocean is the largest and deepest ocean basin.',
  'A pentagon has 6 sides.': 'A pentagon has 5 sides; a hexagon has 6.',
  '1000 grams is equal to 1 kilogram.': 'Metric conversion: 1000 g = 1 kg.',
  'Condensation is gas changing into liquid.': 'Condensation happens when vapor cools and becomes liquid.',
  'The human body has only one lung.': 'Humans typically have two lungs: left and right.',
  '24 hours make one full day.': 'A full day consists of 24 hours.',

  'Photosynthesis happens mostly in leaves.': 'Leaves contain most chloroplasts, where photosynthesis mainly occurs.',
  'Fractions can represent parts of a whole.': 'Fractions express equal parts of a whole quantity.',
  'Nouns are action words.': 'Action words are verbs; nouns are naming words.',
  'Renewable energy includes solar power.': 'Solar power is renewable because sunlight is naturally replenished.',
  'The atmosphere is made of layers of gases.': 'Earth\'s atmosphere has layered regions such as troposphere and stratosphere.',
  'Prime numbers are divisible by more than two factors.': 'Prime numbers have exactly two factors: 1 and themselves.',
  '0.25 is equal to 25 percent.': '0.25 = 25/100 = 25%.',
  'The Red Planet is Jupiter.': 'Mars is known as the Red Planet due to iron oxide on its surface.',
  'Democracy involves people voting for leaders.': 'In a democracy, citizens choose representatives through voting.',
  'Nitrogen is the main gas in Earth atmosphere.': 'Nitrogen makes up about 78% of Earth\'s atmosphere.'
};

const getQuestionExplanation = (question: string): string => {
  return explanationByQuestion[question] || 'This statement is evaluated using basic facts and definitions from the lesson content.';
};

const TOTAL_QUESTIONS = 10;

const questionsByGrade: Record<number, TrueFalseQuestion[]> = {
  1: [
    { question: 'The sky is blue in daytime.', answer: true },
    { question: 'A cat barks.', answer: false },
    { question: '2 + 1 = 3.', answer: true },
    { question: 'A week has 10 days.', answer: false },
    { question: 'Fish live in water.', answer: true },
    { question: 'The sun comes out at night.', answer: false },
    { question: 'A triangle has 3 sides.', answer: true },
    { question: 'Milk is black.', answer: false },
    { question: 'Birds have wings.', answer: true },
    { question: '5 is smaller than 2.', answer: false },
  ],
  2: [
    { question: 'The Sun is a star.', answer: true },
    { question: 'Plants need water to grow.', answer: true },
    { question: 'A square has 3 sides.', answer: false },
    { question: 'Birds can swim like fish always.', answer: false },
    { question: 'There are 12 months in a year.', answer: true },
    { question: 'Ice is hotter than fire.', answer: false },
    { question: 'An octagon has 8 sides.', answer: true },
    { question: 'The moon is made of cheese.', answer: false },
    { question: '10 - 4 = 6.', answer: true },
    { question: 'All insects have 10 legs.', answer: false },
  ],
  3: [
    { question: 'Earth has one moon.', answer: true },
    { question: 'Multiplication is repeated addition.', answer: true },
    { question: 'All insects have 8 legs.', answer: false },
    { question: 'Water freezes at 0°C.', answer: true },
    { question: 'A kilometer is longer than a meter.', answer: true },
    { question: 'The heart helps pump blood.', answer: true },
    { question: 'Mars is a star.', answer: false },
    { question: 'A noun is always an action word.', answer: false },
    { question: '15 divided by 3 equals 5.', answer: true },
    { question: 'Plants make food by photosynthesis.', answer: true },
  ],
  4: [
    { question: 'Evaporation changes liquid water into vapor.', answer: true },
    { question: 'The largest planet in our solar system is Earth.', answer: false },
    { question: 'A paragraph usually has related sentences.', answer: true },
    { question: '12 x 4 = 60.', answer: false },
    { question: 'The Pacific is the largest ocean on Earth.', answer: true },
    { question: 'A pentagon has 6 sides.', answer: false },
    { question: '1000 grams is equal to 1 kilogram.', answer: true },
    { question: 'Condensation is gas changing into liquid.', answer: true },
    { question: 'The human body has only one lung.', answer: false },
    { question: '24 hours make one full day.', answer: true },
  ],
  5: [
    { question: 'Photosynthesis happens mostly in leaves.', answer: true },
    { question: 'Fractions can represent parts of a whole.', answer: true },
    { question: 'Nouns are action words.', answer: false },
    { question: 'Renewable energy includes solar power.', answer: true },
    { question: 'The atmosphere is made of layers of gases.', answer: true },
    { question: 'Prime numbers are divisible by more than two factors.', answer: false },
    { question: '0.25 is equal to 25 percent.', answer: true },
    { question: 'The Red Planet is Jupiter.', answer: false },
    { question: 'Democracy involves people voting for leaders.', answer: true },
    { question: 'Nitrogen is the main gas in Earth atmosphere.', answer: true },
  ],
};

const getUniqueQuestions = (grade: number): TrueFalseQuestion[] => {
  const source = questionsByGrade[grade] || questionsByGrade[1];
  const uniqueByQuestion = source.filter(
    (q, index, arr) => arr.findIndex((candidate) => candidate.question === q.question) === index
  );

  return uniqueByQuestion.slice(0, TOTAL_QUESTIONS);
};

const TrueFalseQuiz: React.FC<TrueFalseQuizProps> = ({ grade }) => {
  const questions = useMemo(() => getUniqueQuestions(grade), [grade]);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<boolean | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [finished, setFinished] = useState(false);

  React.useEffect(() => {
    setCurrent(0);
    setScore(0);
    setSelected(null);
    setShowFeedback(false);
    setFinished(false);
  }, [grade]);

  const handleAnswer = (ans: boolean) => {
    if (selected !== null) return;
    setSelected(ans);
    setShowFeedback(true);
    if (ans === questions[current].answer) {
      setScore((prev) => prev + 1);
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
              <span className="font-semibold">Incorrect. Correct answer: "{q.answer ? 'True' : 'False'}". Why: {getQuestionExplanation(q.question)}</span>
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