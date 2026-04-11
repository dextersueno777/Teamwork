import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { AuthProvider } from '../contexts/AuthContext';
import { ProgressProvider } from '../contexts/ProgressContext';
import MultipleChoiceQuiz from '../components/games/quiz/MultipleChoiceQuiz';

// Mock Firebase
const mockUpdateUserProfile = jest.fn();
const mockRecordActivity = jest.fn();

jest.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({
    currentUser: {
      uid: 'test-user-id',
      displayName: 'Test User',
      email: 'test@example.com',
      role: 'registered',
      xp: 100,
      level: 2,
      badges: ['first_game'],
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
      standard: 1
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
    getAverageXpPerDay: () => 14
  }),
  ProgressProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>
}));

describe('Progress Tracking', () => {
  beforeEach(() => {
    mockUpdateUserProfile.mockClear();
    mockRecordActivity.mockClear();
  });

  test('Quiz component renders correctly and is interactive', async () => {
    render(
      <AuthProvider>
        <ProgressProvider>
          <MultipleChoiceQuiz grade={1} />
        </ProgressProvider>
      </AuthProvider>
    );

    // Verify the quiz title is rendered
    await waitFor(() => {
      expect(screen.getByText('Multiple Choice Quiz')).toBeInTheDocument();
    });

    // Verify the first question is visible
    const questionElement = await waitFor(() => {
      const elem = document.querySelector('h3');
      expect(elem).toBeInTheDocument();
      return elem;
    });
    
    expect(questionElement?.textContent).toBeTruthy();
    expect(questionElement?.textContent).toMatch(/What is|Which/);

    // Verify option buttons are rendered
    const buttons = screen.getAllByRole('button');
    expect(buttons.length).toBeGreaterThan(0);

    // Verify score display is visible
    expect(screen.getByText(/Score:/)).toBeInTheDocument();
  });

  test('Quiz options are clickable', async () => {
    render(
      <AuthProvider>
        <ProgressProvider>
          <MultipleChoiceQuiz grade={1} />
        </ProgressProvider>
      </AuthProvider>
    );

    await waitFor(() => {
      expect(screen.getByText('Multiple Choice Quiz')).toBeInTheDocument();
    });

    // Find all buttons and filter for option buttons (contain A, B, C, or D followed by text)
    const buttons = screen.getAllByRole('button');
    expect(buttons.length).toBeGreaterThan(0);
    
    // Get the first button which should be an option
    if (buttons.length > 0) {
      const firstButton = buttons[0];
      expect(firstButton).toBeInTheDocument();
      
      // Click first option - should not throw error
      fireEvent.click(firstButton);
      
      // Verify component is still rendering after click
      expect(screen.getByText('Multiple Choice Quiz')).toBeInTheDocument();
    }
  });
});