import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useProgress } from '../../../contexts/ProgressContext';
import { MAX_QUESTIONS_PER_GAME } from '../../../utils/gameLimits';

interface AnimalHabitatMatcherProps {
  grade: number;
}

interface Animal {
  id: number;
  name: string;
  features: string[];
  habitat: string;
  image: string;
  difficulty: number;
}

interface Habitat {
  id: number;
  name: string;
  features: string[];
  image: string;
}

interface GameState {
  currentAnimal: Animal | null;
  habitats: Habitat[];
  selectedHabitat: number | null;
  score: number;
  round: number;
  totalRounds: number;
  feedback: string;
  showFeedback: boolean;
  timeRemaining: number;
  gameCompleted: boolean;
  explanation: string;
  showExplanation: boolean;
}

const shuffle = <T,>(items: T[]): T[] => {
  return items
    .map((item) => [Math.random(), item] as [number, T])
    .sort((left, right) => left[0] - right[0])
    .map(([, item]) => item);
};

const animals: Animal[] = [
  { id: 1, name: 'Polar Bear', features: ['thick fur', 'white color', 'large paws', 'swims well', 'carnivore'], habitat: 'Arctic', image: '/images/animals/polar-bear.png', difficulty: 1 },
  { id: 2, name: 'Camel', features: ['humps', 'long eyelashes', 'wide feet', 'stores water', 'herbivore'], habitat: 'Desert', image: '/images/animals/camel.png', difficulty: 1 },
  { id: 3, name: 'Monkey', features: ['prehensile tail', 'opposable thumbs', 'lives in trees', 'omnivore', 'social'], habitat: 'Rainforest', image: '/images/animals/monkey.png', difficulty: 2 },
  { id: 4, name: 'Penguin', features: ['waterproof feathers', 'wings for swimming', 'black and white', 'carnivore', 'social'], habitat: 'Antarctic', image: '/images/animals/penguin.png', difficulty: 2 },
  { id: 5, name: 'Lion', features: ['mane', 'sharp claws', 'social groups', 'carnivore', 'territorial'], habitat: 'Savanna', image: '/images/animals/lion.png', difficulty: 2 },
  { id: 6, name: 'Salmon', features: ['scales', 'gills', 'swims upstream', 'carnivore', 'migratory'], habitat: 'River', image: '/images/animals/salmon.png', difficulty: 3 },
  { id: 7, name: 'Kangaroo', features: ['pouch', 'powerful legs', 'herbivore', 'social', 'nocturnal'], habitat: 'Grassland', image: '/images/animals/kangaroo.png', difficulty: 3 },
  { id: 8, name: 'Octopus', features: ['eight arms', 'ink sac', 'camouflage', 'carnivore', 'intelligent'], habitat: 'Ocean', image: '/images/animals/octopus.png', difficulty: 4 },
  { id: 9, name: 'Panda', features: ['black and white', 'thumb-like wrist bone', 'herbivore', 'solitary', 'climbs trees'], habitat: 'Mountain Forest', image: '/images/animals/panda.png', difficulty: 4 },
  { id: 10, name: 'Bat', features: ['wings', 'echolocation', 'nocturnal', 'hangs upside down', 'insectivore'], habitat: 'Cave', image: '/images/animals/bat.png', difficulty: 5 }
];

const habitats: Habitat[] = [
  { id: 1, name: 'Arctic', features: ['ice', 'snow', 'cold temperatures', 'low vegetation', 'seasonal daylight'], image: '/images/habitats/arctic.png' },
  { id: 2, name: 'Desert', features: ['sand', 'hot days', 'cold nights', 'little water', 'sparse vegetation'], image: '/images/habitats/desert.png' },
  { id: 3, name: 'Rainforest', features: ['dense trees', 'high rainfall', 'high humidity', 'diverse plants', 'multi-layered canopy'], image: '/images/habitats/rainforest.png' },
  { id: 4, name: 'Antarctic', features: ['ice', 'snow', 'extreme cold', 'seasonal daylight', 'rocky shores'], image: '/images/habitats/antartic.png' },
  { id: 5, name: 'Savanna', features: ['grassland', 'scattered trees', 'seasonal rainfall', 'large herbivores', 'predators'], image: '/images/habitats/savanna.png' },
  { id: 6, name: 'River', features: ['flowing water', 'varying depths', 'seasonal changes', 'banks', 'aquatic plants'], image: '/images/habitats/river.png' },
  { id: 7, name: 'Grassland', features: ['grasses', 'few trees', 'seasonal rainfall', 'grazing animals', 'burrowing animals'], image: '/images/habitats/grassland.png' },
  { id: 8, name: 'Ocean', features: ['salt water', 'waves', 'varying depths', 'currents', 'diverse marine life'], image: '/images/habitats/ocean.png' },
  { id: 9, name: 'Mountain Forest', features: ['high elevation', 'sloped terrain', 'coniferous trees', 'cool temperatures', 'seasonal changes'], image: '/images/habitats/mountain-forest.png' },
  { id: 10, name: 'Cave', features: ['darkness', 'constant temperature', 'high humidity', 'mineral formations', 'limited food sources'], image: '/images/habitats/cave.png' }
];

const generateExplanation = (animal: Animal, habitat: Habitat, grade: number): string => {
  if (grade <= 2) {
    return `${animal.name}s live in ${habitat.name}s because they have ${animal.features.slice(0, 2).join(' and ')} which helps them survive in ${habitat.features.slice(0, 2).join(' and ')}.`;
  }

  if (grade <= 4) {
    return `${animal.name}s are adapted to ${habitat.name} environments. Their ${animal.features.slice(0, 3).join(', ')} are adaptations that help them thrive in conditions like ${habitat.features.slice(0, 3).join(', ')}.`;
  }

  return `${animal.name}s have evolved specific adaptations (${animal.features.slice(0, 4).join(', ')}) that allow them to occupy their ecological niche in ${habitat.name} biomes. These adaptations provide advantages for survival in an environment characterized by ${habitat.features.slice(0, 4).join(', ')}.`;
};

const getTimePerRound = (): number => 30;

const getNumberOfHabitatsToShow = (grade: number): number => {
  if (grade <= 2) return 3;
  if (grade <= 4) return 5;
  return 7;
};

const renderFeatures = (features: string[], grade: number) => {
  const numFeatures = grade <= 2 ? 3 : grade <= 4 ? 4 : 5;

  return (
    <ul className="text-sm text-gray-300 list-disc pl-5">
      {features.slice(0, numFeatures).map((feature, index) => (
        <li key={index}>{feature}</li>
      ))}
    </ul>
  );
};

const AnimalHabitatMatcher: React.FC<AnimalHabitatMatcherProps> = ({ grade }) => {
  const [gameState, setGameState] = useState<GameState>({
    currentAnimal: null,
    habitats: [],
    selectedHabitat: null,
    score: 0,
    round: 0,
    totalRounds: MAX_QUESTIONS_PER_GAME,
    feedback: '',
    showFeedback: false,
    timeRemaining: getTimePerRound(),
    gameCompleted: false,
    explanation: '',
    showExplanation: false
  });

  const roundAnimalIdsRef = useRef<number[]>([]);
  const { recordActivity } = useProgress();

  const startRound = useCallback((roundIndex: number) => {
    const animalId = roundAnimalIdsRef.current[roundIndex % roundAnimalIdsRef.current.length];
    const currentAnimal = animals.find((animal) => animal.id === animalId) || animals[0];
    const correctHabitat = habitats.find((habitat) => habitat.name === currentAnimal.habitat) || habitats[0];

    const otherHabitats = shuffle(
      habitats.filter((habitat) => habitat.name !== currentAnimal.habitat)
    ).slice(0, getNumberOfHabitatsToShow(grade) - 1);

    const roundHabitats = shuffle([...otherHabitats, correctHabitat]);

    setGameState((prev) => ({
      ...prev,
      round: roundIndex,
      currentAnimal,
      habitats: roundHabitats,
      selectedHabitat: null,
      feedback: '',
      showFeedback: false,
      timeRemaining: getTimePerRound(),
      explanation: generateExplanation(currentAnimal, correctHabitat, grade),
      showExplanation: false,
    }));
  }, [grade]);

  useEffect(() => {
    roundAnimalIdsRef.current = shuffle(animals.map((animal) => animal.id)).slice(0, MAX_QUESTIONS_PER_GAME);
    startRound(0);
  }, [startRound]);

  useEffect(() => {
    if (gameState.gameCompleted || gameState.showFeedback) return;

    const timer = setInterval(() => {
      setGameState((prev) => {
        if (prev.timeRemaining <= 1) {
          clearInterval(timer);
          const timeoutAnimal = prev.currentAnimal;
          const correctHabitat = timeoutAnimal ? habitats.find((habitat) => habitat.name === timeoutAnimal.habitat) : null;
          return {
            ...prev,
            timeRemaining: 0,
            showFeedback: true,
            feedback: timeoutAnimal
              ? `Time's up! Correct answer: ${timeoutAnimal.habitat}.`
              : "Time's up! Next round.",
            showExplanation: Boolean(timeoutAnimal),
            explanation: timeoutAnimal && correctHabitat
              ? generateExplanation(timeoutAnimal, correctHabitat, grade)
              : prev.explanation,
          };
        }

        return {
          ...prev,
          timeRemaining: prev.timeRemaining - 1,
        };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState.gameCompleted, gameState.showFeedback, grade]);

  const handleHabitatSelect = (habitatId: number) => {
    if (gameState.showFeedback || gameState.selectedHabitat !== null || !gameState.currentAnimal) return;

    const selectedHabitat = gameState.habitats.find((habitat) => habitat.id === habitatId);
    if (!selectedHabitat) return;

    const isCorrect = selectedHabitat.name === gameState.currentAnimal.habitat;
    const timeBonus = Math.floor(gameState.timeRemaining / 5);
    const difficultyBonus = gameState.currentAnimal.difficulty * 2;
    const points = isCorrect ? 10 + timeBonus + difficultyBonus : 0;

    setGameState((prev) => ({
      ...prev,
      selectedHabitat: habitatId,
      score: prev.score + points,
      showFeedback: true,
      showExplanation: !isCorrect,
      feedback: isCorrect
        ? `Correct! ${gameState.currentAnimal?.name} lives in ${selectedHabitat.name}. +${points} points!`
        : `Incorrect. Correct habitat: ${gameState.currentAnimal?.habitat}. Why: ${gameState.explanation}`
    }));
  };

  const handleNextRound = () => {
    const nextRound = gameState.round + 1;

    if (nextRound >= gameState.totalRounds) {
      setGameState((prev) => ({
        ...prev,
        gameCompleted: true,
      }));

      const xpEarned = calculateXpEarned();
      recordActivity({
        gamePlayed: true,
        gameCompleted: true,
        xpEarned,
      });
      return;
    }

    startRound(nextRound);
  };

  const handleShowExplanation = () => {
    setGameState((prev) => ({
      ...prev,
      showExplanation: true,
    }));
  };

  const calculateXpEarned = () => {
    const baseXp = 20;
    const scoreMultiplier = 0.5;
    const gradeMultiplier = grade / 5;

    return Math.round(baseXp + gameState.score * scoreMultiplier * gradeMultiplier);
  };

  if (gameState.gameCompleted) {
    const xpEarned = calculateXpEarned();

    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white/10 backdrop-blur-lg rounded-2xl p-8 border border-white/20 max-w-2xl mx-auto"
      >
        <h2 className="text-3xl font-bold text-white mb-6 text-center">🦁 Animal Habitat Matcher Completed!</h2>
        <div className="text-center">
          <p className="text-xl text-gray-300 mb-4">Your Score:</p>
          <p className="text-4xl font-bold text-green-400 mb-6">{gameState.score}</p>
          <p className="text-green-400 font-semibold">+ {xpEarned} XP earned!</p>
        </div>
      </motion.div>
    );
  }

  if (!gameState.currentAnimal) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500"></div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20 max-w-4xl mx-auto"
    >
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-2xl font-bold text-white">Animal Habitat Matcher</h2>
        <div className="text-right">
          <p className="text-sm text-gray-400">Round {gameState.round + 1} of {gameState.totalRounds}</p>
          <p className="text-lg font-semibold text-green-400">Score: {gameState.score}</p>
        </div>
      </div>

      <div className="mb-6">
        <div className="flex justify-between items-center mb-4">
          <p className="text-white text-lg">Choose the correct habitat for this animal</p>
          <div className="bg-gray-700 text-white px-3 py-1 rounded-full text-sm">
            Time: {gameState.timeRemaining}s
          </div>
        </div>

        <div className="bg-white/5 p-4 rounded-xl mb-6">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="w-32 h-32 bg-gray-700 rounded-lg overflow-hidden flex-shrink-0">
              <img
                src={gameState.currentAnimal.image}
                alt={gameState.currentAnimal.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="flex-grow">
              <h3 className="text-xl font-bold text-white mb-2">{gameState.currentAnimal.name}</h3>
              <p className="text-gray-300 mb-2">Features:</p>
              {renderFeatures(gameState.currentAnimal.features, grade)}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-6">
          {gameState.habitats.map((habitat) => {
            const isSelected = gameState.selectedHabitat === habitat.id;
            const isCorrect = gameState.showFeedback && gameState.currentAnimal?.habitat === habitat.name;
            const isIncorrect = gameState.showFeedback && isSelected && !isCorrect;

            let borderColor = 'border-white/10';
            if (isSelected) borderColor = 'border-blue-500';
            if (isCorrect) borderColor = 'border-green-500';
            if (isIncorrect) borderColor = 'border-red-500';

            return (
              <motion.div
                key={habitat.id}
                whileHover={{ scale: gameState.showFeedback ? 1 : 1.03 }}
                className={`bg-white/5 rounded-xl p-3 border-2 ${borderColor} cursor-pointer transition-colors`}
                onClick={() => !gameState.showFeedback && handleHabitatSelect(habitat.id)}
              >
                <div className="w-full h-24 bg-gray-700 rounded-lg overflow-hidden mb-2">
                  <img
                    src={habitat.image}
                    alt={habitat.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h4 className="text-white font-semibold mb-1">{habitat.name}</h4>
                {(grade >= 3 || gameState.showFeedback) && (
                  <div className="mt-1">
                    <p className="text-xs text-gray-400 mb-1">Characteristics:</p>
                    {renderFeatures(habitat.features, grade)}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>

        {gameState.showFeedback && (
          <div className="text-center">
            <p className="text-white mb-4">{gameState.feedback}</p>

            {!gameState.showExplanation && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-colors mr-4"
                onClick={handleShowExplanation}
              >
                Show Explanation
              </motion.button>
            )}

            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              onClick={handleNextRound}
            >
              {gameState.round < gameState.totalRounds - 1 ? 'Next Animal' : 'Finish Game'}
            </motion.button>
          </div>
        )}

        {gameState.showExplanation && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-4 p-4 bg-white/5 rounded-lg"
          >
            <h4 className="text-white font-semibold mb-2">Why does this animal live in this habitat?</h4>
            <p className="text-gray-300 text-sm">{gameState.explanation}</p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default AnimalHabitatMatcher;
