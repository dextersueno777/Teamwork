import React from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';

import AuthPage from '../components/auth/AuthPage';
import GuestLogin from '../components/auth/GuestLogin';
import SelectStandardPage from '../components/auth/SelectStandardPage';
import MainDashboard from '../components/dashboard/MainDashboard';

const mockSignInAsGuest = jest.fn();
const mockUpdateUserProfile = jest.fn();
const mockSignOut = jest.fn();
const mockNavigate = jest.fn();

type MockUser = {
  uid: string;
  email: string;
  role: 'guest' | 'student';
  displayName: string;
  avatar: string;
  xp: number;
  level: number;
  badges: string[];
  createdAt: Date;
  lastLoginAt: Date;
  standard?: number;
  grade?: number;
  unlockedGrades: number[];
};

let mockCurrentUser: MockUser | null = null;

jest.mock('react-router-dom', () => ({
  useNavigate: () => mockNavigate,
}), { virtual: true });

jest.mock('../components/dashboard/GameGrid', () => () => <div>GameGrid Stub</div>);
jest.mock('../components/dashboard/ProgressChart', () => () => <div>ProgressChart Stub</div>);
jest.mock('../components/dashboard/QuickStats', () => () => <div>QuickStats Stub</div>);
jest.mock('../components/dashboard/Leaderboard', () => () => <div>Leaderboard Stub</div>);

jest.mock('../contexts/ProgressContext', () => ({
  ProgressProvider: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  useProgress: () => ({
    recordActivity: jest.fn(),
    isLoading: false,
    weeklyProgress: null,
    getWeeklyXp: () => [0, 0, 0, 0, 0, 0, 0],
    getWeeklyGames: () => [0, 0, 0, 0, 0, 0, 0],
    getDayLabels: () => ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    getTodayXp: () => 0,
    getWeeklyTotalXp: () => 0,
    getAverageXpPerDay: () => 0,
    getTopSubject: () => 'No data yet',
    getTopCognitiveSkill: () => 'No data yet',
  }),
}));

jest.mock('../components/ui/toaster', () => ({
  toast: {
    success: jest.fn(),
    error: jest.fn(),
    info: jest.fn(),
    warning: jest.fn(),
  },
}));

jest.mock('../contexts/AuthContext', () => ({
  useAuth: () => ({
    currentUser: mockCurrentUser,
    loading: false,
    signInAsGuest: mockSignInAsGuest,
    updateUserProfile: mockUpdateUserProfile,
    signOut: mockSignOut,
  }),
}));

describe('App feature smoke tests', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockCurrentUser = {
      uid: 'test-user',
      email: 'test@example.com',
      role: 'guest',
      displayName: 'Test User',
      avatar: '👤',
      xp: 120,
      level: 2,
      badges: ['first_game'],
      createdAt: new Date(),
      lastLoginAt: new Date(),
      standard: 1,
      grade: 1,
      unlockedGrades: [],
    };
  });

  it('AuthPage renders all auth tabs', () => {
    render(<AuthPage />);

    expect(screen.getAllByText('Sign In').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Sign Up').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Guest Mode').length).toBeGreaterThan(0);
  });

  it('GuestLogin quick start triggers guest sign in flow', async () => {
    mockSignInAsGuest.mockResolvedValueOnce(undefined);
    render(<GuestLogin />);

    fireEvent.click(screen.getByText('Quick Start'));

    await waitFor(() => {
      expect(mockSignInAsGuest).toHaveBeenCalled();
      expect(mockNavigate).toHaveBeenCalledWith('/select-standard');
    });
  });

  it('SelectStandardPage shows classes and updates profile on selection', async () => {
    mockCurrentUser = {
      ...(mockCurrentUser as MockUser),
      standard: undefined,
      grade: undefined,
    };
    mockUpdateUserProfile.mockResolvedValueOnce(undefined);
    render(<SelectStandardPage />);

    fireEvent.click(screen.getByText('Class 1'));

    await waitFor(() => {
      expect(mockUpdateUserProfile).toHaveBeenCalledWith({
        standard: 1,
        grade: 1,
        unlockedGrades: [],
      });
    });
  });

  it('SelectStandardPage fixed class locks other classes', async () => {
    render(<SelectStandardPage />);

    fireEvent.click(screen.getByText('Class 1'));

    await waitFor(() => {
      expect(mockUpdateUserProfile).not.toHaveBeenCalled();
      expect(mockNavigate).toHaveBeenCalledWith('/main');
    });
  });

  it('MainDashboard renders key actions and class badge', () => {
    render(<MainDashboard />);

    expect(screen.getByText('Profile')).toBeInTheDocument();
    expect(screen.getByText('Sign Out')).toBeInTheDocument();
    expect(screen.getByText(/Your Class:/)).toBeInTheDocument();
    expect(screen.getByText('GameGrid Stub')).toBeInTheDocument();
  });
});
