import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { useAuth } from '../../../contexts/AuthContext';
import { useProgress } from '../../../contexts/ProgressContext';

interface MultipleChoiceQuizProps {
  grade: number;
}

interface MultipleChoiceQuestion {
  question: string;
  options: string[];
  correctAnswer: string;
}

const explanationByQuestion: Record<string, string> = {
  'What is 1 + 2?': 'Adding 1 and 2 gives 3.',
  'Which one is a fruit?': 'An apple is an edible fruit; the other options are non-food objects.',
  'How many sides does a triangle have?': 'A triangle is defined as a 3-sided polygon.',
  'Which animal says meow?': 'Cats meow, while dogs bark and cows moo.',
  'What color is the sun in drawings?': 'In basic school drawings, the sun is commonly represented as yellow.',
  'Which is used to write?': 'A pencil is a writing tool.',
  'What is 5 - 2?': 'Subtracting 2 from 5 equals 3.',
  'Which one can fly?': 'Birds are adapted for flight.',
  'How many days are in one week?': 'A standard week has 7 days.',
  'Which shape is round?': 'A circle has no corners and is round.',

  'What is 5 + 4?': '5 plus 4 equals 9.',
  'Which is a planet?': 'Mars is a planet in our solar system.',
  'What do plants need to grow?': 'Water is essential for plant growth and nutrient transport.',
  'What is the opposite of hot?': 'The opposite temperature term for hot is cold.',
  'How many months are in a year?': 'One calendar year has 12 months.',
  'What is 10 - 3?': '10 minus 3 equals 7.',
  'Which one is a mammal?': 'Whales are mammals even though they live in water.',
  'What do we call frozen water?': 'Frozen water is called ice.',
  'Which direction does the sun rise?': 'The sun rises in the east.',
  'Which is a healthy drink?': 'Milk is a nutritious drink option among these choices.',

  'What is 12 - 5?': '12 minus 5 equals 7.',
  'Which part of a plant absorbs water?': 'Roots absorb water and minerals from soil.',
  'Which sentence is correct?': '"She goes to school." has correct subject-verb agreement.',
  'Which shape has 4 equal sides?': 'A square has four equal sides.',
  'What is 6 x 3?': '6 multiplied by 3 equals 18.',
  'Which gas do plants take in?': 'Plants take in carbon dioxide for photosynthesis.',
  'How many minutes are in 1 hour?': '1 hour equals 60 minutes.',
  'Which is a noun?': '"teacher" names a person, so it is a noun.',
  'What is the boiling point of water in Celsius?': 'At standard pressure, water boils at 100°C.',
  'Which continent is India in?': 'India is in Asia.',

  'What is 6 x 7?': '6 times 7 equals 42.',
  'Water changes to vapor by _____.': 'Liquid water changes into vapor through evaporation.',
  'Which is a synonym of happy?': '"Joyful" means happy.',
  'How many hours are there in a day?': 'A full day has 24 hours.',
  'What is 9 x 8?': '9 multiplied by 8 equals 72.',
  'Which is the largest ocean?': 'The Pacific is the largest ocean on Earth.',
  'Which punctuation ends a question?': 'A question mark ends a question.',
  'What is 1000 grams equal to?': '1000 grams equals 1 kilogram.',
  'Which organ helps us breathe?': 'Lungs are the primary organs for breathing.',
  'A polygon with 5 sides is called?': 'A 5-sided polygon is a pentagon.',

  'What is 3/4 + 1/4?': 'Fractions with the same denominator add to 4/4, which is 1.',
  'Which organ pumps blood in the body?': 'The heart pumps blood through the circulatory system.',
  'Identify the verb: Birds fly high.': '"fly" is the action word, so it is the verb.',
  'Which is a renewable source of energy?': 'Solar energy is renewable because sunlight is naturally replenished.',
  'What is 25% of 200?': '25% is one-fourth, and one-fourth of 200 is 50.',
  'Which planet is known as the Red Planet?': 'Mars is called the Red Planet due to iron oxide on its surface.',
  'What is the value of pi rounded to two decimals?': 'Pi rounded to two decimal places is 3.14.',
  'Which process do plants use to make food?': 'Plants make food through photosynthesis.',
  'Which is a prime number?': '29 has exactly two factors: 1 and 29.',
  'What is the main gas in Earth atmosphere?': 'Nitrogen is the most abundant gas in Earth\'s atmosphere.'
};

const getQuestionExplanation = (question: string): string => {
  return explanationByQuestion[question] || 'This option is correct because it matches the key concept tested by the question.';
};

const TOTAL_QUESTIONS = 10;

const questionsByGrade: Record<number, MultipleChoiceQuestion[]> = {
  1: [
    { question: 'What is 1 + 2?', options: ['2', '3', '4', '5'], correctAnswer: '3' },
    { question: 'Which one is a fruit?', options: ['Apple', 'Stone', 'Chair', 'Pencil'], correctAnswer: 'Apple' },
    { question: 'How many sides does a triangle have?', options: ['2', '3', '4', '5'], correctAnswer: '3' },
    { question: 'Which animal says meow?', options: ['Dog', 'Cat', 'Cow', 'Duck'], correctAnswer: 'Cat' },
    { question: 'What color is the sun in drawings?', options: ['Blue', 'Yellow', 'Black', 'Green'], correctAnswer: 'Yellow' },
    { question: 'Which is used to write?', options: ['Pencil', 'Plate', 'Shoe', 'Ball'], correctAnswer: 'Pencil' },
    { question: 'What is 5 - 2?', options: ['1', '2', '3', '4'], correctAnswer: '3' },
    { question: 'Which one can fly?', options: ['Bird', 'Fish', 'Dog', 'Ant'], correctAnswer: 'Bird' },
    { question: 'How many days are in one week?', options: ['5', '6', '7', '8'], correctAnswer: '7' },
    { question: 'Which shape is round?', options: ['Square', 'Triangle', 'Circle', 'Rectangle'], correctAnswer: 'Circle' },
  ],
  2: [
    { question: 'What is 5 + 4?', options: ['8', '9', '10', '11'], correctAnswer: '9' },
    { question: 'Which is a planet?', options: ['Moon', 'Mars', 'River', 'Tree'], correctAnswer: 'Mars' },
    { question: 'What do plants need to grow?', options: ['Water', 'Plastic', 'Metal', 'Smoke'], correctAnswer: 'Water' },
    { question: 'What is the opposite of hot?', options: ['Big', 'Cold', 'Fast', 'Soft'], correctAnswer: 'Cold' },
    { question: 'How many months are in a year?', options: ['10', '11', '12', '13'], correctAnswer: '12' },
    { question: 'What is 10 - 3?', options: ['6', '7', '8', '9'], correctAnswer: '7' },
    { question: 'Which one is a mammal?', options: ['Frog', 'Snake', 'Whale', 'Lizard'], correctAnswer: 'Whale' },
    { question: 'What do we call frozen water?', options: ['Steam', 'Rain', 'Ice', 'Cloud'], correctAnswer: 'Ice' },
    { question: 'Which direction does the sun rise?', options: ['North', 'South', 'East', 'West'], correctAnswer: 'East' },
    { question: 'Which is a healthy drink?', options: ['Soda', 'Milk', 'Ink', 'Oil'], correctAnswer: 'Milk' },
  ],
  3: [
    { question: 'What is 12 - 5?', options: ['5', '6', '7', '8'], correctAnswer: '7' },
    { question: 'Which part of a plant absorbs water?', options: ['Leaf', 'Stem', 'Flower', 'Root'], correctAnswer: 'Root' },
    { question: 'Which sentence is correct?', options: ['She go to school.', 'She goes to school.', 'She going school.', 'She gone school.'], correctAnswer: 'She goes to school.' },
    { question: 'Which shape has 4 equal sides?', options: ['Triangle', 'Rectangle', 'Square', 'Circle'], correctAnswer: 'Square' },
    { question: 'What is 6 x 3?', options: ['15', '16', '18', '21'], correctAnswer: '18' },
    { question: 'Which gas do plants take in?', options: ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'], correctAnswer: 'Carbon dioxide' },
    { question: 'How many minutes are in 1 hour?', options: ['30', '45', '60', '90'], correctAnswer: '60' },
    { question: 'Which is a noun?', options: ['run', 'beautiful', 'teacher', 'quickly'], correctAnswer: 'teacher' },
    { question: 'What is the boiling point of water in Celsius?', options: ['50', '75', '100', '150'], correctAnswer: '100' },
    { question: 'Which continent is India in?', options: ['Africa', 'Asia', 'Europe', 'Australia'], correctAnswer: 'Asia' },
  ],
  4: [
    { question: 'What is 6 x 7?', options: ['36', '40', '42', '48'], correctAnswer: '42' },
    { question: 'Water changes to vapor by _____.', options: ['Melting', 'Evaporation', 'Freezing', 'Condensation'], correctAnswer: 'Evaporation' },
    { question: 'Which is a synonym of happy?', options: ['Sad', 'Angry', 'Joyful', 'Slow'], correctAnswer: 'Joyful' },
    { question: 'How many hours are there in a day?', options: ['12', '18', '24', '36'], correctAnswer: '24' },
    { question: 'What is 9 x 8?', options: ['63', '72', '81', '96'], correctAnswer: '72' },
    { question: 'Which is the largest ocean?', options: ['Atlantic', 'Indian', 'Pacific', 'Arctic'], correctAnswer: 'Pacific' },
    { question: 'Which punctuation ends a question?', options: ['.', ',', '?', '!'], correctAnswer: '?' },
    { question: 'What is 1000 grams equal to?', options: ['1 kilogram', '10 kilograms', '100 grams', '1 gram'], correctAnswer: '1 kilogram' },
    { question: 'Which organ helps us breathe?', options: ['Heart', 'Lungs', 'Kidney', 'Liver'], correctAnswer: 'Lungs' },
    { question: 'A polygon with 5 sides is called?', options: ['Triangle', 'Quadrilateral', 'Pentagon', 'Hexagon'], correctAnswer: 'Pentagon' },
  ],
  5: [
    { question: 'What is 3/4 + 1/4?', options: ['1/2', '1', '3/4', '5/4'], correctAnswer: '1' },
    { question: 'Which organ pumps blood in the body?', options: ['Lungs', 'Brain', 'Liver', 'Heart'], correctAnswer: 'Heart' },
    { question: 'Identify the verb: Birds fly high.', options: ['Birds', 'fly', 'high', 'the'], correctAnswer: 'fly' },
    { question: 'Which is a renewable source of energy?', options: ['Coal', 'Diesel', 'Solar', 'Petrol'], correctAnswer: 'Solar' },
    { question: 'What is 25% of 200?', options: ['25', '40', '50', '75'], correctAnswer: '50' },
    { question: 'Which planet is known as the Red Planet?', options: ['Venus', 'Mars', 'Jupiter', 'Mercury'], correctAnswer: 'Mars' },
    { question: 'What is the value of pi rounded to two decimals?', options: ['3.14', '2.14', '3.41', '4.13'], correctAnswer: '3.14' },
    { question: 'Which process do plants use to make food?', options: ['Respiration', 'Photosynthesis', 'Digestion', 'Transpiration'], correctAnswer: 'Photosynthesis' },
    { question: 'Which is a prime number?', options: ['21', '27', '29', '33'], correctAnswer: '29' },
    { question: 'What is the main gas in Earth atmosphere?', options: ['Oxygen', 'Hydrogen', 'Nitrogen', 'Carbon dioxide'], correctAnswer: 'Nitrogen' },
  ],
};

const getUniqueQuestions = (grade: number): MultipleChoiceQuestion[] => {
  const source = questionsByGrade[grade] || questionsByGrade[1];
  const uniqueByQuestion = source.filter(
    (q, index, arr) => arr.findIndex((candidate) => candidate.question === q.question) === index
  );

  return uniqueByQuestion.slice(0, TOTAL_QUESTIONS);
};

const MultipleChoiceQuiz: React.FC<MultipleChoiceQuizProps> = ({ grade }) => {
  const questions = useMemo(() => getUniqueQuestions(grade), [grade]);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [finished, setFinished] = useState(false);

  const handleOptionClick = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    setShowFeedback(true);
    if (questions[current].options[idx] === questions[current].correctAnswer) {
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

  const { currentUser } = useAuth();
  const { recordActivity } = useProgress();
  const completionRecordedRef = React.useRef(false);

  React.useEffect(() => {
    setCurrent(0);
    setScore(0);
    setSelected(null);
    setShowFeedback(false);
    setFinished(false);
    completionRecordedRef.current = false;
  }, [grade]);

  // Calculate XP earned based on score and grade level
  const calculateXpEarned = React.useCallback(() => {
    const baseXp = 10; // Base XP for completing a quiz
    const correctAnswerXp = 5; // XP per correct answer
    const gradeMultiplier = grade / 5; // Higher grades earn more XP
    
    return Math.round(baseXp + (score * correctAnswerXp * gradeMultiplier));
  }, [grade, score]);

  // Handle quiz completion and update progress
  const handleQuizCompletion = React.useCallback(() => {
    const xpEarned = calculateXpEarned();
    const isPerfectScore = score === questions.length;
    
    // Record the activity in progress context
    recordActivity({
      gamePlayed: true,
      xpEarned,
      gameCompleted: true,
    });
    
    // Check if user earned a perfect score badge
    if (isPerfectScore) {
      const updatedBadges = [...(currentUser?.badges || [])];
      if (!updatedBadges.includes('perfect_score')) {
        updatedBadges.push('perfect_score');
        // Update user profile with new badge
        // TODO: Implement user profile update logic
        // For now, we'll just log the badge update
        console.log('User earned perfect score badge:', {
          badges: updatedBadges
        });
      }
    }
  }, [calculateXpEarned, score, questions.length, recordActivity, currentUser]);

  // Call handleQuizCompletion when quiz is finished
  React.useEffect(() => {
    if (finished && !completionRecordedRef.current) {
      completionRecordedRef.current = true;
      handleQuizCompletion();
    }
  }, [finished, handleQuizCompletion]);

  if (finished) {
    const xpEarned = calculateXpEarned();
    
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
          <p className="text-gray-400 mb-4">
            {score === questions.length ? 'Perfect! 🏆' : 
             score >= questions.length * 0.8 ? 'Great job! 🌟' : 
             score >= questions.length * 0.6 ? 'Good effort! 👍' : 'Keep practicing! 💪'}
          </p>
          <p className="text-green-400 font-semibold">+ {xpEarned} XP earned!</p>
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
        <h2 className="text-2xl font-bold text-white">Multiple Choice Quiz</h2>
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
        <h3 className="text-xl text-white mb-6 leading-relaxed">{q.question}</h3>
        
        <div className="space-y-4">
          {q.options.map((opt, idx) => (
            <motion.button
              key={idx}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`w-full p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                selected === idx
                  ? q.options[idx] === q.correctAnswer
                    ? 'bg-green-500/20 border-green-500 text-green-300'
                    : 'bg-red-500/20 border-red-500 text-red-300'
                  : 'bg-white/5 border-white/20 text-white hover:bg-white/10 hover:border-white/30'
              }`}
              onClick={() => handleOptionClick(idx)}
              disabled={selected !== null}
            >
              <span className="inline-block w-6 h-6 rounded-full bg-purple-500 text-white text-sm font-bold mr-3 text-center">
                {String.fromCharCode(65 + idx)}
              </span>
              {opt}
            </motion.button>
          ))}
        </div>
      </motion.div>

      {showFeedback && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 rounded-xl bg-white/5 border border-white/20"
        >
          {selected !== null && q.options[selected] === q.correctAnswer ? (
            <div className="flex items-center text-green-400">
              <span className="text-2xl mr-2">✅</span>
              <span className="font-semibold">Correct!</span>
            </div>
          ) : (
            <div className="flex items-center text-red-400">
              <span className="text-2xl mr-2">❌</span>
              <span className="font-semibold">Incorrect. Correct answer: "{q.correctAnswer}". Why: {getQuestionExplanation(q.question)}</span>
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

export default MultipleChoiceQuiz;