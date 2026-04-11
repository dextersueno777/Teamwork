import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useProgress } from '../../../contexts/ProgressContext';

interface FruitClassifierProps {
  grade: number;
}

interface Fruit {
  name: string;
  color: string;
  shape: string;
  size: string;
}

interface ClassificationRound {
  theme: string;
  question: string;
  fruits: Fruit[];
  targetAttribute: keyof Fruit;
  reasoning: Record<string, string>; // Maps category to reasoning why fruits belong there
}

// Fruit emoji mapping
const fruitEmojis: Record<string, string> = {
  'Apple': '🍎',
  'Banana': '🍌',
  'Grapes': '🍇',
  'Mango': '🥭',
  'Watermelon': '🍉',
  'Lemon': '🍋',
  'Strawberry': '🍓',
  'Pineapple': '🍍',
  'Lime': '🍋',
  'Pear': '🍐',
};

// Color emoji mapping
const colorEmojis: Record<string, string> = {
  'Red': '🔴',
  'Yellow': '🟡',
  'Green': '🟢',
};

// Shape emoji mapping
const shapeEmojis: Record<string, { emoji: string, description: string }> = {
  'Round': { emoji: '⭕', description: 'Round' },
  'Long': { emoji: '📏', description: 'Long' },
  'Oval': { emoji: '🥚', description: 'Oval' },
  'Heart': { emoji: '❤️', description: 'Heart-shaped' },
};

// Size emoji mapping
const sizeEmojis: Record<string, string> = {
  'Small': '🔽',
  'Medium': '◽',
  'Large': '🔼',
};

// 5 Classification Rounds with Themes and Reasoning
const classificationRounds: ClassificationRound[] = [
  {
    theme: 'Size Classification',
    question: 'Sort fruits by their SIZE',
    fruits: [
      { name: 'Grapes', color: 'Green', shape: 'Round', size: 'Small' },
      { name: 'Lemon', color: 'Yellow', shape: 'Oval', size: 'Small' },
      { name: 'Strawberry', color: 'Red', shape: 'Heart', size: 'Small' },
      { name: 'Apple', color: 'Red', shape: 'Round', size: 'Medium' },
      { name: 'Banana', color: 'Yellow', shape: 'Long', size: 'Medium' },
    ],
    targetAttribute: 'size',
    reasoning: {
      'Small': 'These fruits fit in your hand and are small',
      'Medium': 'These fruits are medium-sized, about the size of your palm',
    },
  },
  {
    theme: 'Color Classification',
    question: 'Sort fruits by their COLOR',
    fruits: [
      { name: 'Apple', color: 'Red', shape: 'Round', size: 'Medium' },
      { name: 'Strawberry', color: 'Red', shape: 'Heart', size: 'Small' },
      { name: 'Banana', color: 'Yellow', shape: 'Long', size: 'Medium' },
      { name: 'Mango', color: 'Yellow', shape: 'Oval', size: 'Medium' },
      { name: 'Grapes', color: 'Green', shape: 'Round', size: 'Small' },
    ],
    targetAttribute: 'color',
    reasoning: {
      'Red': 'These fruits have a red or pinkish color',
      'Yellow': 'These fruits have a yellow or golden color',
      'Green': 'These fruits have a green color',
    },
  },
  {
    theme: 'Shape Classification',
    question: 'Sort fruits by their SHAPE',
    fruits: [
      { name: 'Apple', color: 'Red', shape: 'Round', size: 'Medium' },
      { name: 'Watermelon', color: 'Green', shape: 'Round', size: 'Large' },
      { name: 'Grapes', color: 'Green', shape: 'Round', size: 'Small' },
      { name: 'Banana', color: 'Yellow', shape: 'Long', size: 'Medium' },
      { name: 'Pear', color: 'Green', shape: 'Oval', size: 'Medium' },
    ],
    targetAttribute: 'shape',
    reasoning: {
      'Round': 'These fruits have a round or spherical shape',
      'Long': 'These fruits are elongated and long in shape',
      'Oval': 'These fruits are egg-shaped or oval',
    },
  },
  {
    theme: 'Sweetness & Texture',
    question: 'Classify fruits by TEXTURE TYPE',
    fruits: [
      { name: 'Banana', color: 'Yellow', shape: 'Long', size: 'Medium' },
      { name: 'Apple', color: 'Red', shape: 'Round', size: 'Medium' },
      { name: 'Watermelon', color: 'Green', shape: 'Round', size: 'Large' },
      { name: 'Pineapple', color: 'Yellow', shape: 'Oval', size: 'Large' },
      { name: 'Strawberry', color: 'Red', shape: 'Heart', size: 'Small' },
    ],
    targetAttribute: 'shape',
    reasoning: {
      'Round': 'Smooth and firm fruits like apples and watermelons',
      'Oval': 'Tropical fruits with bumpy or ridged texture',
      'Heart': 'Soft berries with seeds on the outside',
      'Long': 'Soft fruits that are easy to peel',
    },
  },
  {
    theme: 'Tropical vs Local Fruits',
    question: 'Classify fruits by ORIGIN TYPE',
    fruits: [
      { name: 'Mango', color: 'Yellow', shape: 'Oval', size: 'Medium' },
      { name: 'Pineapple', color: 'Yellow', shape: 'Oval', size: 'Large' },
      { name: 'Watermelon', color: 'Green', shape: 'Round', size: 'Large' },
      { name: 'Banana', color: 'Yellow', shape: 'Long', size: 'Medium' },
      { name: 'Apple', color: 'Red', shape: 'Round', size: 'Medium' },
    ],
    targetAttribute: 'color',
    reasoning: {
      'Yellow': 'Tropical fruits that grow in warm climates',
      'Green': 'Melons that grow in both tropical and temperate regions',
      'Red': 'Local fruits that grow in temperate regions',
    },
  },
];

const FruitClassifier: React.FC<FruitClassifierProps> = ({ grade }) => {
  const [roundIndex, setRoundIndex] = useState(0);
  const [userClassifications, setUserClassifications] = useState<Record<string, string[]>>({});
  const [score, setScore] = useState(0);
  const [showFeedback, setShowFeedback] = useState(false);
  const [gameCompleted, setGameCompleted] = useState(false);
  const [draggedFruit, setDraggedFruit] = useState<string | null>(null);
  const { recordActivity } = useProgress();

  const currentRound = classificationRounds[roundIndex];

  // Initialize classifications for current round
  useEffect(() => {
    if (!currentRound) return;

    const initialClassifications: Record<string, string[]> = {};
    const categories = Array.from(new Set(currentRound.fruits.map(f => f[currentRound.targetAttribute])));
    categories.forEach(category => {
      initialClassifications[category as string] = [];
    });
    setUserClassifications(initialClassifications);
    setShowFeedback(false);
  }, [roundIndex, currentRound]);

  const handleDragStart = (fruitName: string) => {
    setDraggedFruit(fruitName);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (category: string) => {
    if (!draggedFruit) return;

    const updatedClassifications = { ...userClassifications };

    // Remove fruit from any existing category
    Object.keys(updatedClassifications).forEach(key => {
      updatedClassifications[key] = updatedClassifications[key].filter(f => f !== draggedFruit);
    });

    // Add to new category
    updatedClassifications[category] = [...updatedClassifications[category], draggedFruit];

    setUserClassifications(updatedClassifications);
    setDraggedFruit(null);
  };

  const handleSubmit = () => {
    if (!currentRound) return;

    // Calculate correct classifications
    let correctCount = 0;

    Object.keys(userClassifications).forEach(category => {
      userClassifications[category].forEach(fruitName => {
        const fruit = currentRound.fruits.find(f => f.name === fruitName);
        if (fruit && fruit[currentRound.targetAttribute] === category) {
          correctCount++;
        }
      });
    });

    // Score: 20 points per correct classification
    const roundScore = correctCount * 4;
    setScore(score + roundScore);
    setShowFeedback(true);
  };

  const handleNextRound = () => {
    if (roundIndex < classificationRounds.length - 1) {
      setRoundIndex(roundIndex + 1);
    } else {
      setGameCompleted(true);
      const xpEarned = Math.round(15 + (score / 2) * (grade / 5));
      recordActivity({
        gamePlayed: true,
        gameCompleted: true,
        xpEarned
      });
    }
  };

  if (!currentRound) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  if (gameCompleted) {
    const xpEarned = Math.round(15 + (score / 2) * (grade / 5));

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 max-w-2xl mx-auto"
      >
        <h2 className="text-3xl font-bold text-white mb-6 text-center">🎉 Fruit Classifier Completed!</h2>
        <div className="text-center">
          <p className="text-xl text-gray-300 mb-4">Your Total Score:</p>
          <p className="text-4xl font-bold text-purple-400 mb-6">{score} / 100</p>
          <div className="w-full bg-gray-700 rounded-full h-3 mb-4">
            <div
              className="bg-gradient-to-r from-purple-500 to-pink-500 h-3 rounded-full transition-all duration-500"
              style={{ width: `${Math.min((score / 100) * 100, 100)}%` }}
            ></div>
          </div>
          <p className="text-gray-400 mb-4">
            {score >= 90 ? 'Classification Master! 🏆' :
              score >= 75 ? 'Great classifier! 🌟' :
                score >= 60 ? 'Good effort! 👍' : 'Keep practicing! 💪'}
          </p>
          <p className="text-green-400 font-semibold">+ {xpEarned} XP earned!</p>
          <p className="text-gray-300 mt-4 text-sm">
            You've completed all 5 classification challenges using AI decision tree skills!
          </p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 max-w-4xl mx-auto"
    >
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-2xl font-bold text-white">{currentRound.theme}</h2>
          <p className="text-gray-400 text-sm mt-1">{currentRound.question}</p>
        </div>
        <div className="text-right">
          <p className="text-sm text-gray-400">Round {roundIndex + 1} of {classificationRounds.length}</p>
          <p className="text-lg font-semibold text-purple-400">Score: {score}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
        {/* Left side: Fruits to classify */}
        <div className="bg-white/5 p-4 rounded-xl">
          <h3 className="text-white font-semibold mb-3">Fruits to Classify</h3>
          <div className="flex flex-wrap gap-3">
            {currentRound.fruits.map(fruit => {
              const isClassified = Object.values(userClassifications).some(
                category => category.includes(fruit.name)
              );

              if (isClassified) return null;

              return (
                <motion.div
                  key={fruit.name}
                  draggable
                  onDragStart={() => handleDragStart(fruit.name)}
                  whileHover={{ scale: 1.05 }}
                  className="bg-gradient-to-br from-purple-500/30 to-pink-500/30 p-3 rounded-lg cursor-move flex flex-col items-center border border-purple-400/50 hover:border-purple-300"
                >
                  <span className="text-3xl mb-1">{fruitEmojis[fruit.name]}</span>
                  <span className="text-white text-sm font-medium">{fruit.name}</span>
                </motion.div>
              );
            })}
          </div>
        </div>

        {/* Right side: Classification categories */}
        <div className="space-y-3">
          {Object.keys(userClassifications).map(category => (
            <div
              key={category}
              className="bg-white/5 p-4 rounded-xl border-2 border-dashed border-white/20 hover:border-white/40 transition-colors"
              onDragOver={handleDragOver}
              onDrop={() => handleDrop(category)}
            >
              <h3 className="text-white font-semibold mb-2 flex items-center">
                <span className="mr-2">
                  {currentRound.targetAttribute === 'color' && colorEmojis[category]}
                  {currentRound.targetAttribute === 'shape' && shapeEmojis[category as string]?.emoji}
                  {currentRound.targetAttribute === 'size' && sizeEmojis[category]}
                </span>
                {category}
              </h3>
              <div className="min-h-[80px] flex flex-wrap gap-2 items-start content-start">
                {userClassifications[category].map(fruitName => (
                  <motion.div
                    key={fruitName}
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    className="bg-gradient-to-br from-green-500/30 to-emerald-500/30 p-2 rounded-lg flex flex-col items-center border border-green-400/50"
                  >
                    <span className="text-2xl">{fruitEmojis[fruitName]}</span>
                    <span className="text-white text-xs font-medium">{fruitName}</span>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {showFeedback ? (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white/5 rounded-xl p-6 border border-white/20 mb-6"
        >
          <h3 className="text-white font-bold text-lg mb-4">Classification Results & Reasoning</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {currentRound.fruits.map(fruit => {
              const userCategory = Object.keys(userClassifications).find(
                category => userClassifications[category].includes(fruit.name)
              );
              const correctCategory = fruit[currentRound.targetAttribute];
              const isCorrect = userCategory === correctCategory;

              return (
                <div
                  key={fruit.name}
                  className={`p-4 rounded-lg border-l-4 ${
                    isCorrect
                      ? 'bg-green-500/10 border-green-500'
                      : 'bg-red-500/10 border-red-500'
                  }`}
                >
                  <div className="flex items-center mb-2">
                    <span className="text-2xl mr-2">{fruitEmojis[fruit.name]}</span>
                    <span className="text-white font-medium">{fruit.name}</span>
                  </div>
                  {isCorrect ? (
                    <>
                      <p className="text-green-300 text-sm mb-2">✓ Correct! Placed in {correctCategory}</p>
                      <p className="text-green-200 text-xs italic">{currentRound.reasoning[correctCategory]}</p>
                    </>
                  ) : (
                    <>
                      <p className="text-red-300 text-sm mb-2">✗ Should be in {correctCategory}</p>
                      <p className="text-red-200 text-xs italic">{currentRound.reasoning[correctCategory]}</p>
                    </>
                  )}
                </div>
              );
            })}
          </div>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all font-semibold"
            onClick={handleNextRound}
          >
            {roundIndex < classificationRounds.length - 1 ? 'Next Round →' : 'Finish Game! 🎉'}
          </motion.button>
        </motion.div>
      ) : (
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="w-full px-6 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all font-semibold"
          onClick={handleSubmit}
        >
          Submit Classification
        </motion.button>
      )}
    </motion.div>
  );
};

export default FruitClassifier;