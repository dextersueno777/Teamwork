import React from 'react';
import { render } from '@testing-library/react';

import MultipleChoiceQuiz from '../components/games/quiz/MultipleChoiceQuiz';
import TrueFalseQuiz from '../components/games/quiz/TrueFalseQuiz';
import FillInTheBlanksQuiz from '../components/games/quiz/FillInTheBlanksQuiz';
import MatchTheFollowing from '../components/games/quiz/MatchTheFollowing';
import { CrosswordPuzzle, SudokuPuzzle, WordSearchPuzzle, JigsawPuzzle } from '../components/games/puzzle';
import PatternDetective from '../components/games/ai/PatternDetective';
import FruitClassifier from '../components/games/ai/FruitClassifier';
import WeatherPredictor from '../components/games/ai/WeatherPredictor';
import WordPredictor from '../components/games/ai/WordPredictor';
import EmotionDetective from '../components/games/ai/EmotionDetective';
import NeuralNetworkNavigator from '../components/games/ai/NeuralNetworkNavigator';
import AnimalHabitatMatcher from '../components/games/ai/AnimalHabitatMatcher';
import ChemicalReactionPredictor from '../components/games/ai/ChemicalReactionPredictor';
import LanguageDetective from '../components/games/ai/LanguageDetective';

const mockUpdateUserProfile = jest.fn();
const mockRecordActivity = jest.fn();

jest.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({
    currentUser: {
      uid: 'test-user-id',
      displayName: 'Test User',
      email: 'test@example.com',
      role: 'guest',
      xp: 100,
      level: 2,
      badges: ['first_game'],
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
      standard: 1,
      grade: 1,
      unlockedGrades: []
    },
    updateUserProfile: mockUpdateUserProfile
  }),
  AuthProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>
}));

jest.mock('../contexts/ProgressContext', () => ({
  useProgress: () => ({
    recordActivity: mockRecordActivity,
    updateUserProfile: mockUpdateUserProfile,
    weeklyProgress: {
      totalXp: 100,
      totalGamesPlayed: 5,
      currentStreak: 2
    },
    getWeeklyXp: () => [10, 20, 30, 40, 0, 0, 0],
    getWeeklyGames: () => [1, 2, 1, 1, 0, 0, 0],
    getDayLabels: () => ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    getTodayXp: () => 40,
    getWeeklyTotalXp: () => 100,
    getAverageXpPerDay: () => 14,
    getTopSubject: () => 'Mathematics',
    getTopCognitiveSkill: () => 'Reasoning',
    isLoading: false,
  }),
  ProgressProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>
}));

describe('Game smoke tests', () => {
  let setIntervalSpy: jest.SpyInstance;
  let clearIntervalSpy: jest.SpyInstance;
  let setTimeoutSpy: jest.SpyInstance;

  beforeAll(() => {
    setIntervalSpy = jest.spyOn(global, 'setInterval').mockImplementation(() => {
      return 0 as unknown as ReturnType<typeof setInterval>;
    });
    clearIntervalSpy = jest.spyOn(global, 'clearInterval').mockImplementation(() => {});
    setTimeoutSpy = jest.spyOn(global, 'setTimeout').mockImplementation(() => {
      return 0 as unknown as ReturnType<typeof setTimeout>;
    });
  });

  afterAll(() => {
    setIntervalSpy.mockRestore();
    clearIntervalSpy.mockRestore();
    setTimeoutSpy.mockRestore();
  });

  const gameComponents: Array<{ name: string; Component: React.ComponentType<{ grade: number }> }> = [
    { name: 'MultipleChoiceQuiz', Component: MultipleChoiceQuiz },
    { name: 'TrueFalseQuiz', Component: TrueFalseQuiz },
    { name: 'FillInTheBlanksQuiz', Component: FillInTheBlanksQuiz },
    { name: 'MatchTheFollowing', Component: MatchTheFollowing },
    { name: 'CrosswordPuzzle', Component: CrosswordPuzzle },
    { name: 'SudokuPuzzle', Component: SudokuPuzzle },
    { name: 'WordSearchPuzzle', Component: WordSearchPuzzle },
    { name: 'JigsawPuzzle', Component: JigsawPuzzle },
    { name: 'PatternDetective', Component: PatternDetective },
    { name: 'FruitClassifier', Component: FruitClassifier },
    { name: 'WeatherPredictor', Component: WeatherPredictor },
    { name: 'WordPredictor', Component: WordPredictor },
    { name: 'EmotionDetective', Component: EmotionDetective },
    { name: 'NeuralNetworkNavigator', Component: NeuralNetworkNavigator },
    { name: 'AnimalHabitatMatcher', Component: AnimalHabitatMatcher },
    { name: 'ChemicalReactionPredictor', Component: ChemicalReactionPredictor },
    { name: 'LanguageDetective', Component: LanguageDetective },
  ];

  const grades = [1, 2, 3, 4, 5];

  test.each(gameComponents.flatMap((game) => grades.map((grade) => [game, grade] as const)))(
    '%s renders for grade %i',
    ({ name, Component }, grade) => {
      const { container, unmount } = render(<Component grade={grade} />);
      expect(container).toBeTruthy();
      expect(name).toBeTruthy();
      unmount();
    }
  );
});
