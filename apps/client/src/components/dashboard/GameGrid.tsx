import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Star, Clock, Target, Lock } from 'lucide-react';
import MultipleChoiceQuiz from '../games/quiz/MultipleChoiceQuiz';
import TrueFalseQuiz from '../games/quiz/TrueFalseQuiz';
import FillInTheBlanksQuiz from '../games/quiz/FillInTheBlanksQuiz';
import MatchTheFollowing from '../games/quiz/MatchTheFollowing';
import { CrosswordPuzzle, SudokuPuzzle, WordSearchPuzzle, JigsawPuzzle } from '../games/puzzle';
// Import AI games
import PatternDetective from '../games/ai/PatternDetective';
import FruitClassifier from '../games/ai/FruitClassifier';
import WeatherPredictor from '../games/ai/WeatherPredictor';
import WordPredictor from '../games/ai/WordPredictor';
import EmotionDetective from '../games/ai/EmotionDetective';
import NeuralNetworkNavigator from '../games/ai/NeuralNetworkNavigator';
import AnimalHabitatMatcher from '../games/ai/AnimalHabitatMatcher';
import ChemicalReactionPredictor from '../games/ai/ChemicalReactionPredictor';
import LanguageDetective from '../games/ai/LanguageDetective';
import { useAuth } from '../../contexts/AuthContext';
import { toElementaryStandard } from '../../utils/gradeUtils';
import { gameCatalog, GameCatalogEntry } from '../../config/gameCatalog';
import { canAccessGame, getAccessMode } from '../../utils/gradeAccess';
import { startGameSession } from '../../services/apiService';

type GameCategoryFilter = 'all' | 'quiz' | 'puzzle' | 'ai';

interface GameCard {
  id: number;
  title: string;
  description: string;
  difficulty: string;
  duration: string;
  category: string;
  cognitiveSkill: string;
  icon: string;
  color: string;
  minStandard: number;
  maxStandard: number;
  component: React.ReactElement;
}

const categoryMap: Record<GameCategoryFilter, GameCatalogEntry['category'] | 'all'> = {
  all: 'all',
  quiz: 'quiz',
  puzzle: 'puzzle',
  ai: 'ai',
};

const GameGrid: React.FC = () => {
  const [activeGame, setActiveGame] = useState<string | null>(null);
  const [categoryFilter, setCategoryFilter] = useState<GameCategoryFilter>('all');
  const [accessMessage, setAccessMessage] = useState<string | null>(null);
  const { currentUser } = useAuth();
  const selectedStandard = toElementaryStandard(currentUser?.grade ?? currentUser?.standard);
  const accessUser = useMemo(
    () => ({
      grade: selectedStandard,
      unlockedGrades: currentUser?.unlockedGrades || []
    }),
    [selectedStandard, currentUser?.unlockedGrades]
  );

  const gameComponentMap: Record<number, React.ReactElement> = {
    1: <MultipleChoiceQuiz grade={selectedStandard} />,
    2: <TrueFalseQuiz grade={selectedStandard} />,
    3: <FillInTheBlanksQuiz grade={selectedStandard} />,
    4: <MatchTheFollowing grade={selectedStandard} />,
    5: <CrosswordPuzzle grade={selectedStandard} />,
    6: <SudokuPuzzle grade={selectedStandard} />,
    7: <WordSearchPuzzle grade={selectedStandard} />,
    8: <JigsawPuzzle grade={selectedStandard} />,
    9: <PatternDetective grade={selectedStandard} />,
    10: <FruitClassifier grade={selectedStandard} />,
    11: <WeatherPredictor grade={selectedStandard} />,
    12: <WordPredictor grade={selectedStandard} />,
    13: <EmotionDetective grade={selectedStandard} />,
    14: <NeuralNetworkNavigator grade={selectedStandard} />,
    15: <AnimalHabitatMatcher grade={selectedStandard} />,
    16: <ChemicalReactionPredictor grade={selectedStandard} />,
    17: <LanguageDetective grade={selectedStandard} />,
  };

  const games: GameCard[] = gameCatalog
    .map((entry) => ({
      id: entry.id,
      title: entry.title,
      description: entry.description,
      difficulty: entry.difficulty,
      duration: entry.duration,
      category: entry.subject,
      cognitiveSkill: entry.cognitiveSkill,
      icon: entry.icon,
      color: entry.color,
      minStandard: entry.minStandard,
      maxStandard: entry.maxStandard,
      component: gameComponentMap[entry.id],
    }));

  const handleGameClick = async (game: typeof games[0]) => {
    const accessMode = getAccessMode(accessUser, {
      minGrade: game.minStandard,
      maxGrade: game.maxStandard,
    });

    if (accessMode === 'locked') {
      setAccessMessage(`Access denied for this grade. This game is for Class ${game.minStandard}-${game.maxStandard}.`);
      return;
    }

    if (!currentUser?.uid) {
      setAccessMessage('Please sign in to launch this game.');
      return;
    }

    if (currentUser.role === 'guest') {
      setAccessMessage(null);
      localStorage.setItem('gamelearn_active_game_mode', accessMode);
      setActiveGame(game.title);
      return;
    }

    try {
      const session = await startGameSession(currentUser.uid, game.id);

      if (!session.success) {
        setAccessMessage('Access denied for this grade.');
        return;
      }

      setAccessMessage(null);
      localStorage.setItem('gamelearn_active_game_mode', session.mode || accessMode);
      setActiveGame(game.title);
    } catch {
      setAccessMessage('Unable to launch game right now. Please try again.');
    }
  };

  useEffect(() => {
    if (!activeGame) {
      return;
    }

    const activeMeta = games.find((g) => g.title === activeGame);
    if (!activeMeta) {
      return;
    }

    if (!canAccessGame(accessUser, { minGrade: activeMeta.minStandard, maxGrade: activeMeta.maxStandard })) {
      setActiveGame(null);
      setAccessMessage('Access denied for this grade.');
    }
  }, [activeGame, games, accessUser]);

  useEffect(() => {
    if (!activeGame) {
      localStorage.removeItem('gamelearn_active_game_context');
      localStorage.removeItem('gamelearn_active_game_mode');
      return;
    }

    const activeMeta = gameCatalog.find((entry) => entry.title === activeGame);
    if (!activeMeta) {
      return;
    }

    localStorage.setItem(
      'gamelearn_active_game_context',
      JSON.stringify({
        title: activeMeta.title,
        gameId: activeMeta.id,
        subject: activeMeta.subject,
        cognitiveSkill: activeMeta.cognitiveSkill
      })
    );
  }, [activeGame]);

  // Render the selected game component
  const activeGameObj = games.find(g => g.title === activeGame);
  if (activeGameObj) {
    return (
      <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
        <button
          className="mb-4 px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-800"
          onClick={() => setActiveGame(null)}
        >
          ← Back to Game Grid
        </button>
        {activeGameObj.component}
      </div>
    );
  }


  // Filter games based on selected category
  const filteredGames = games.filter((game) => {
    if (categoryFilter === 'all') {
      return true;
    }

    const category = gameCatalog.find((entry) => entry.id === game.id)?.category;
    return category === categoryMap[categoryFilter];
  });

  return (
    <div>
      {/* Category filter buttons */}
      <div className="flex flex-wrap justify-center gap-2 mb-6">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`px-4 py-2 rounded-full ${categoryFilter === 'all' ? 'bg-white text-gray-900' : 'bg-white/20 text-white'}`}
          onClick={() => setCategoryFilter('all')}
        >
          All Games
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`px-4 py-2 rounded-full ${categoryFilter === 'quiz' ? 'bg-white text-gray-900' : 'bg-white/20 text-white'}`}
          onClick={() => setCategoryFilter('quiz')}
        >
          Quiz Games
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`px-4 py-2 rounded-full ${categoryFilter === 'puzzle' ? 'bg-white text-gray-900' : 'bg-white/20 text-white'}`}
          onClick={() => setCategoryFilter('puzzle')}
        >
          Puzzle Games
        </motion.button>
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`px-4 py-2 rounded-full ${categoryFilter === 'ai' ? 'bg-white text-gray-900' : 'bg-white/20 text-white'}`}
          onClick={() => setCategoryFilter('ai')}
        >
          AI Learning Games
        </motion.button>
      </div>

      {/* AI games section title when AI category is selected */}
      {categoryFilter === 'ai' && (
        <div className="text-center mb-6">
          <h2 className="text-2xl font-bold text-white mb-2">AI Learning Games</h2>
          <p className="text-gray-300">Explore artificial intelligence concepts through interactive games</p>
          <p className="text-gray-400 text-sm mt-1">All games adapt to your grade level (Class {selectedStandard})</p>
        </div>
      )}

      {/* Game grid */}
      {accessMessage && (
        <div className="mb-4 text-center text-sm text-yellow-200 bg-yellow-900/30 border border-yellow-700 rounded-lg p-3">
          {accessMessage}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {filteredGames.map((game) => (
          (() => {
            const mode = getAccessMode(accessUser, {
              minGrade: game.minStandard,
              maxGrade: game.maxStandard,
            });
            const isLocked = mode === 'locked';
            const isChallenge = mode === 'challenge';

            return (
          <motion.div
            key={game.id}
            whileHover={{ scale: isLocked ? 1 : 1.05 }}
            className={`bg-gradient-to-br ${game.color} rounded-xl shadow-lg p-6 flex flex-col items-center transition-all ${isLocked ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
            onClick={() => handleGameClick(game)}
          >
            <div className="text-5xl mb-2">{game.icon}</div>
            <h3 className="text-xl font-bold mb-1">{game.title}</h3>
            <p className="text-sm mb-2 text-center">{game.description}</p>
            <div className="flex items-center space-x-2 text-xs text-gray-100">
              <span className="flex items-center"><Star className="w-4 h-4 mr-1" />{game.difficulty}</span>
              <span className="flex items-center"><Clock className="w-4 h-4 mr-1" />{game.duration}</span>
              <span className="flex items-center"><Target className="w-4 h-4 mr-1" />{game.category}</span>
            </div>
            <div className="mt-2 text-xs text-white/90">Skill: {game.cognitiveSkill}</div>
            {isChallenge && (
              <div className="mt-2 text-xs px-2 py-1 rounded bg-orange-900/50 border border-orange-400 text-orange-100">
                Challenge Mode
              </div>
            )}
            {isLocked && (
              <div className="mt-2 text-xs text-white/90 flex items-center gap-1">
                <Lock className="w-3 h-3" /> Locked: Class {game.minStandard}-{game.maxStandard}
              </div>
            )}
          </motion.div>
            );
          })()
        ))}
      </div>
    </div>
  );
};

export default GameGrid;