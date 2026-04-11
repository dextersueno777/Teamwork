import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';

interface MatchTheFollowingProps {
  grade: number;
}

const pairsByGrade: Record<number, { left: string[]; right: string[]; answer: number[] }[]> = {
  1: [
    {
      left: ['Dog', 'Cat', 'Duck', 'Cow'],
      right: ['Meows', 'Moo', 'Quacks', 'Barks'],
      answer: [3, 0, 2, 1],
    },
    {
      left: ['Sun', 'Moon', 'Star', 'Cloud'],
      right: ['Night light', 'In the sky', 'Day light', 'Floating in sky'],
      answer: [2, 0, 1, 3],
    },
    {
      left: ['Red', 'Blue', 'Yellow', 'Green'],
      right: ['Grass', 'Sky', 'Apple', 'Sunflower'],
      answer: [2, 1, 3, 0],
    },
    {
      left: ['1', '2', '3', '4'],
      right: ['Two', 'Three', 'Four', 'One'],
      answer: [3, 0, 1, 2],
    },
    {
      left: ['Fish', 'Bird', 'Frog', 'Rabbit'],
      right: ['Hops', 'Flies', 'Swims', 'Jumps and swims'],
      answer: [2, 1, 3, 0],
    },
    {
      left: ['Circle', 'Square', 'Triangle', 'Rectangle'],
      right: ['3 sides', 'No corners', '4 equal sides', '4 sides'],
      answer: [1, 2, 0, 3],
    },
    {
      left: ['Pencil', 'Book', 'Eraser', 'Ruler'],
      right: ['Measure', 'Read', 'Write', 'Remove marks'],
      answer: [2, 1, 3, 0],
    },
    {
      left: ['Morning', 'Afternoon', 'Evening', 'Night'],
      right: ['Sun set time', 'After school time', 'Sleep time', 'Breakfast time'],
      answer: [3, 1, 0, 2],
    },
    {
      left: ['Apple', 'Banana', 'Carrot', 'Grapes'],
      right: ['Fruit bunch', 'Long yellow fruit', 'Orange vegetable', 'Round red fruit'],
      answer: [3, 1, 2, 0],
    },
    {
      left: ['Hand', 'Foot', 'Eye', 'Ear'],
      right: ['Hear', 'Walk', 'See', 'Hold'],
      answer: [3, 1, 2, 0],
    },
  ],
  2: [
    {
      left: ['Circle', 'Triangle', 'Square', 'Rectangle'],
      right: ['4 sides', '3 sides', 'No sides', '4 equal sides'],
      answer: [2, 1, 3, 0],
    },
    {
      left: ['January', 'April', 'July', 'October'],
      right: ['Month 7', 'Month 4', 'Month 10', 'Month 1'],
      answer: [3, 1, 0, 2],
    },
    {
      left: ['Cow', 'Hen', 'Bee', 'Sheep'],
      right: ['Wool', 'Milk', 'Eggs', 'Honey'],
      answer: [1, 2, 3, 0],
    },
    {
      left: ['Rainy', 'Summer', 'Winter', 'Spring'],
      right: ['Very hot', 'Flowers bloom', 'Cold weather', 'Need umbrella'],
      answer: [3, 0, 2, 1],
    },
    {
      left: ['Add', 'Subtract', 'Multiply', 'Divide'],
      right: ['Split equally', 'Take away', 'Put together', 'Repeated addition'],
      answer: [2, 1, 3, 0],
    },
    {
      left: ['Head', 'Heart', 'Lungs', 'Stomach'],
      right: ['Breathing', 'Thinking', 'Digestion', 'Pumping blood'],
      answer: [1, 3, 0, 2],
    },
    {
      left: ['Red', 'Blue', 'Yellow', 'Black'],
      right: ['Night color', 'Sky color', 'Sun color', 'Rose color'],
      answer: [3, 1, 2, 0],
    },
    {
      left: ['Doctor', 'Teacher', 'Farmer', 'Pilot'],
      right: ['Grows crops', 'Teaches students', 'Flies airplane', 'Treats patients'],
      answer: [3, 1, 0, 2],
    },
    {
      left: ['Clock', 'Calendar', 'Thermometer', 'Compass'],
      right: ['Direction', 'Date', 'Temperature', 'Time'],
      answer: [3, 1, 2, 0],
    },
    {
      left: ['Solid', 'Liquid', 'Gas', 'Ice'],
      right: ['Water vapor', 'Fixed shape', 'Frozen water', 'Takes container shape'],
      answer: [1, 3, 0, 2],
    },
  ],
  3: [
    {
      left: ['Evaporation', 'Condensation', 'Melting', 'Freezing'],
      right: ['Gas to liquid', 'Solid to liquid', 'Liquid to gas', 'Liquid to solid'],
      answer: [2, 0, 1, 3],
    },
    {
      left: ['Mammal', 'Reptile', 'Amphibian', 'Bird'],
      right: ['Lays hard-shelled eggs', 'Cold-blooded scales', 'Lives on land and water', 'Feeds young with milk'],
      answer: [3, 1, 2, 0],
    },
    {
      left: ['Noun', 'Verb', 'Adjective', 'Adverb'],
      right: ['Describes noun', 'Action word', 'Names person/place/thing', 'Describes action'],
      answer: [2, 1, 0, 3],
    },
    {
      left: ['Mercury', 'Venus', 'Earth', 'Mars'],
      right: ['Our planet', 'Red planet', 'Closest to Sun', 'Second from Sun'],
      answer: [2, 3, 0, 1],
    },
    {
      left: ['Root', 'Stem', 'Leaf', 'Flower'],
      right: ['Supports plant', 'Absorbs water', 'Makes food', 'Helps reproduction'],
      answer: [1, 0, 2, 3],
    },
    {
      left: ['Triangle', 'Quadrilateral', 'Pentagon', 'Hexagon'],
      right: ['5 sides', '4 sides', '6 sides', '3 sides'],
      answer: [3, 1, 0, 2],
    },
    {
      left: ['Synonym', 'Antonym', 'Homophone', 'Prefix'],
      right: ['Beginning word part', 'Same meaning word', 'Opposite meaning word', 'Same sound words'],
      answer: [1, 2, 3, 0],
    },
    {
      left: ['Millimeter', 'Centimeter', 'Meter', 'Kilometer'],
      right: ['Longest distance unit here', '10 mm', '100 cm', 'Smallest unit here'],
      answer: [3, 1, 2, 0],
    },
    {
      left: ['Heart', 'Brain', 'Lungs', 'Kidney'],
      right: ['Breathing organ', 'Pumps blood', 'Filters blood', 'Control center'],
      answer: [1, 3, 0, 2],
    },
    {
      left: ['Past', 'Present', 'Future', 'Timeline'],
      right: ['Now', 'Before now', 'Order of events', 'Not yet happened'],
      answer: [1, 0, 3, 2],
    },
  ],
  4: [
    {
      left: ['Noun', 'Verb', 'Adjective', 'Adverb'],
      right: ['Describes an action', 'Describes a noun', 'Naming word', 'Action word'],
      answer: [2, 3, 1, 0],
    },
    {
      left: ['Photosynthesis', 'Respiration', 'Digestion', 'Circulation'],
      right: ['Breaking down food', 'Moving blood through body', 'Using oxygen for energy', 'Making food using sunlight'],
      answer: [3, 2, 0, 1],
    },
    {
      left: ['Evaporation', 'Condensation', 'Precipitation', 'Collection'],
      right: ['Water stored in rivers/lakes', 'Gas turns into droplets', 'Liquid turns to vapor', 'Rain/snow falls'],
      answer: [2, 1, 3, 0],
    },
    {
      left: ['Democracy', 'Monarchy', 'Constitution', 'Election'],
      right: ['People choose leaders', 'Set of fundamental laws', 'Rule by king/queen', 'Voting process'],
      answer: [0, 2, 1, 3],
    },
    {
      left: ['Area', 'Perimeter', 'Volume', 'Mass'],
      right: ['Boundary length', 'Amount of matter', 'Space inside 2D shape', 'Space inside 3D object'],
      answer: [2, 0, 3, 1],
    },
    {
      left: ['Metaphor', 'Simile', 'Alliteration', 'Personification'],
      right: ['Repeated starting sounds', 'Comparison using like/as', 'Direct comparison', 'Giving human traits'],
      answer: [2, 1, 0, 3],
    },
    {
      left: ['Sedimentary', 'Igneous', 'Metamorphic', 'Magma'],
      right: ['Rock changed by heat/pressure', 'Molten rock', 'Rock from cooled lava', 'Rock from layers'],
      answer: [3, 2, 0, 1],
    },
    {
      left: ['Producer', 'Consumer', 'Decomposer', 'Food chain'],
      right: ['Breaks dead matter', 'Makes own food', 'Who eats whom sequence', 'Eats plants/animals'],
      answer: [1, 3, 0, 2],
    },
    {
      left: ['Latitude', 'Longitude', 'Equator', 'Hemisphere'],
      right: ['Half of Earth', 'Lines east-west', '0 degree latitude line', 'Lines north-south'],
      answer: [1, 3, 2, 0],
    },
    {
      left: ['Integer', 'Fraction', 'Decimal', 'Percentage'],
      right: ['Part of 100', 'Whole number', 'Part of whole', 'Number with point'],
      answer: [1, 2, 3, 0],
    },
  ],
  5: [
    {
      left: ['Producer', 'Consumer', 'Herbivore', 'Carnivore'],
      right: ['Eats plants only', 'Eats other animals', 'Makes own food', 'Depends on other organisms'],
      answer: [2, 3, 0, 1],
    },
    {
      left: ['Mitosis', 'Meiosis', 'Chromosome', 'DNA'],
      right: ['Carries genetic instructions', 'Cell division for growth', 'Thread-like genetic structure', 'Cell division for gametes'],
      answer: [1, 3, 2, 0],
    },
    {
      left: ['Atom', 'Molecule', 'Element', 'Compound'],
      right: ['Pure substance type', 'Smallest unit of element', 'Two or more atoms bonded', 'Two or more elements bonded'],
      answer: [1, 2, 0, 3],
    },
    {
      left: ['Democracy', 'Republic', 'Monarchy', 'Dictatorship'],
      right: ['Absolute rule by one person', 'Elected representatives govern', 'Rule by king/queen', 'People choose leaders'],
      answer: [3, 1, 2, 0],
    },
    {
      left: ['Mean', 'Median', 'Mode', 'Range'],
      right: ['Most frequent value', 'Middle value', 'Difference between max and min', 'Average value'],
      answer: [3, 1, 0, 2],
    },
    {
      left: ['Conductors', 'Insulators', 'Voltage', 'Current'],
      right: ['Flow of electric charge', 'Potential difference', 'Materials that resist current', 'Materials that allow current'],
      answer: [3, 2, 1, 0],
    },
    {
      left: ['Erosion', 'Weathering', 'Deposition', 'Sediment'],
      right: ['Breaking rock in place', 'Small rock particles', 'Carrying away particles', 'Dropping transported material'],
      answer: [2, 0, 3, 1],
    },
    {
      left: ['Subject', 'Predicate', 'Clause', 'Conjunction'],
      right: ['Part containing verb', 'Joins words or clauses', 'Person/thing doing action', 'Group with subject and verb'],
      answer: [2, 0, 3, 1],
    },
    {
      left: ['Renewable', 'Nonrenewable', 'Solar', 'Fossil fuel'],
      right: ['Energy from sunlight', 'Can be replaced naturally', 'Coal/oil/gas source', 'Limited natural resource'],
      answer: [1, 3, 0, 2],
    },
    {
      left: ['Algorithm', 'Variable', 'Loop', 'Condition'],
      right: ['Repeats a set of steps', 'Named value holder', 'Step-by-step instructions', 'Decision check in code'],
      answer: [2, 1, 0, 3],
    },
  ],
};

const shuffle = (arr: string[]) => arr.map((a) => [Math.random(), a] as [number, string]).sort((a, b) => a[0] - b[0]).map((a) => a[1]);

const getUniquePairs = (grade: number): { left: string[]; right: string[]; answer: number[] }[] => {
  const source = pairsByGrade[grade] || pairsByGrade[1];
  return source.filter((pair, index, arr) => {
    const key = pair.left.join('|');
    return arr.findIndex((candidate) => candidate.left.join('|') === key) === index;
  });
};

const getMismatchExplanation = (
  leftItem: string,
  correct: string,
  chosen: string,
  chosenBelongsTo?: string
): string => {
  if (chosen === 'No answer') {
    return `Definition check: ${leftItem} means "${correct}". No option was selected for this item.`;
  }

  if (chosenBelongsTo) {
    return `Definition check: ${leftItem} means "${correct}". You chose "${chosen}", but that definition belongs to ${chosenBelongsTo}.`;
  }

  return `Definition check: ${leftItem} means "${correct}". The selected option does not match this concept.`;
};

const MatchTheFollowing: React.FC<MatchTheFollowingProps> = ({ grade }) => {
  const pairs = useMemo(() => getUniquePairs(grade), [grade]);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [selected, setSelected] = useState<(number | null)[]>([null, null, null, null]);
  const [activeLeft, setActiveLeft] = useState<number | null>(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [finished, setFinished] = useState(false);
  const [shuffledRight, setShuffledRight] = useState(() => shuffle(pairs[0].right));

  React.useEffect(() => {
    setCurrent(0);
    setScore(0);
    setSelected([null, null, null, null]);
    setActiveLeft(0);
    setShowFeedback(false);
    setFinished(false);
    setShuffledRight(shuffle(pairs[0].right));
  }, [pairs]);

  const handleSelect = (leftIdx: number, rightIdx: number) => {
    if (showFeedback) return;
    const updated = [...selected];

    // Ensure one-to-one mapping by releasing any row currently using this right item.
    const existingLeft = updated.findIndex((value, index) => value === rightIdx && index !== leftIdx);
    if (existingLeft !== -1) {
      updated[existingLeft] = null;
    }

    updated[leftIdx] = rightIdx;
    setSelected(updated);

    // Move focus to next unmatched row so users can continue rematching quickly.
    const nextUnmatched = updated.findIndex((value) => value === null);
    setActiveLeft(nextUnmatched === -1 ? leftIdx : nextUnmatched);
  };

  const handleSubmit = () => {
    if (showFeedback) return;
    let correct = 0;
    for (let i = 0; i < 4; i++) {
      if (shuffledRight[selected[i]!] === pairs[current].right[pairs[current].answer[i]]) {
        correct++;
      }
    }
    setScore((prev) => prev + correct);
    setShowFeedback(true);
  };

  const handleNext = () => {
    if (current < pairs.length - 1) {
      setCurrent(current + 1);
      setSelected([null, null, null, null]);
      setActiveLeft(0);
      setShowFeedback(false);
      setShuffledRight(shuffle(pairs[current + 1].right));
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
        <h2 className="text-3xl font-bold text-white mb-6 text-center">🎉 Game Finished!</h2>
        <div className="text-center">
          <p className="text-xl text-gray-300 mb-4">Your Score:</p>
          <p className="text-4xl font-bold text-purple-400 mb-6">{score} / {pairs.length * 4}</p>
          <div className="w-full bg-gray-700 rounded-full h-3 mb-4">
            <div 
              className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full transition-all duration-500"
              style={{ width: `${(score / (pairs.length * 4)) * 100}%` }}
            ></div>
          </div>
          <p className="text-gray-400">
            {score === pairs.length * 4 ? 'Perfect! 🏆' : 
             score >= pairs.length * 4 * 0.8 ? 'Great job! 🌟' : 
             score >= pairs.length * 4 * 0.6 ? 'Good effort! 👍' : 'Keep practicing! 💪'}
          </p>
        </div>
      </motion.div>
    );
  }

  const pair = pairs[current];
  const correctCount = selected.filter((sel, i) => sel !== null && shuffledRight[sel!] === pair.right[pair.answer[i]]).length;
  const incorrectMatches = pair.left
    .map((leftItem, i) => {
      const sel = selected[i];
      const chosen = sel !== null ? shuffledRight[sel] : 'No answer';
      const correct = pair.right[pair.answer[i]];
      const isWrong = chosen !== correct;
      const chosenBelongsTo =
        chosen !== 'No answer'
          ? pair.left.find((candidate, idx) => pair.right[pair.answer[idx]] === chosen)
          : undefined;
      const explanation = getMismatchExplanation(leftItem, correct, chosen, chosenBelongsTo);
      return { leftItem, chosen, correct, isWrong, explanation };
    })
    .filter((row) => row.isWrong);

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 max-w-4xl mx-auto"
    >
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Match the Following</h2>
        <div className="text-right">
          <p className="text-sm text-gray-400">Round {current + 1} of {pairs.length}</p>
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
        <p className="text-sm text-gray-300 mb-4 text-center">
          Select an item in Column A, then choose its match in Column B. You can change matches anytime before submitting.
        </p>
        <div className="grid grid-cols-2 gap-8 mb-8">
          <div className="bg-white/5 rounded-xl p-6 border border-white/20">
            <h3 className="text-lg font-semibold text-white mb-4 text-center">Column A</h3>
            <div className="space-y-3">
              {pair.left.map((item, i) => (
                <button
                  key={i}
                  type="button"
                  className={`w-full p-3 rounded-lg border-2 text-white text-center transition-all duration-200 ${
                    activeLeft === i
                      ? 'bg-purple-500/20 border-purple-500 text-purple-200'
                      : 'bg-white/5 border-white/10 hover:bg-white/10'
                  }`}
                  onClick={() => !showFeedback && setActiveLeft(i)}
                  disabled={showFeedback}
                >
                  {item}
                </button>
              ))}
            </div>
          </div>
          
          <div className="bg-white/5 rounded-xl p-6 border border-white/20">
            <h3 className="text-lg font-semibold text-white mb-4 text-center">Column B</h3>
            <div className="space-y-3">
              {shuffledRight.map((item, j) => (
                <motion.button
                  key={j}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  className={`w-full p-3 rounded-lg border-2 text-center transition-all duration-200 ${
                    selected.includes(j)
                      ? 'bg-purple-500/20 border-purple-500 text-purple-300'
                      : 'bg-white/5 border-white/10 text-white hover:bg-white/10 hover:border-white/30'
                  }`}
                  onClick={() => {
                    if (activeLeft !== null) {
                      handleSelect(activeLeft, j);
                    }
                  }}
                  disabled={showFeedback || activeLeft === null}
                >
                  {item}
                </motion.button>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white/5 rounded-xl p-6 border border-white/20 mb-6">
          <h3 className="text-lg font-semibold text-white mb-4 text-center">Your Matches</h3>
          <div className="space-y-3">
            {pair.left.map((item, i) => (
              <button
                key={i}
                type="button"
                className={`w-full flex items-center justify-center space-x-4 p-2 rounded-lg transition-all duration-200 ${
                  activeLeft === i ? 'bg-purple-500/10 border border-purple-500/40' : ''
                }`}
                onClick={() => !showFeedback && setActiveLeft(i)}
                disabled={showFeedback}
              >
                <span className="w-24 p-2 bg-white/5 rounded text-white text-center">{item}</span>
                <span className="text-purple-400 text-xl">→</span>
                <span className="w-32 p-2 bg-white/5 rounded text-white text-center">
                  {selected[i] !== null ? shuffledRight[selected[i]!] : '...'}
                </span>
              </button>
            ))}
          </div>
        </div>
      </motion.div>

      {!showFeedback && (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="w-full py-4 px-6 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-xl hover:from-purple-600 hover:to-pink-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          onClick={handleSubmit}
          disabled={selected.includes(null)}
        >
          Submit Matches
        </motion.button>
      )}

      {showFeedback && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 p-4 rounded-xl bg-white/5 border border-white/20 text-center"
        >
          <div className="text-green-400 font-semibold text-lg">
            You got {correctCount} / 4 correct!
          </div>
          {incorrectMatches.length > 0 && (
            <div className="mt-3 space-y-1 text-sm text-red-300">
              {incorrectMatches.map((row) => (
                <p key={row.leftItem}>
                  {row.leftItem}: your match "{row.chosen}". Correct answer: "{row.correct}". Why: {row.explanation}
                </p>
              ))}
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
          {current < pairs.length - 1 ? 'Next Round →' : 'Finish Game'}
        </motion.button>
      )}
    </motion.div>
  );
};

export default MatchTheFollowing; 