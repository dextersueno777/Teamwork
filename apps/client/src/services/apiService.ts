/**
 * API Service for making requests to the backend
 */

// Default API URL from environment variable or localhost
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5003';

const markBackendUnavailable = () => {
  try {
    localStorage.setItem('gamelearn_disable_sockets', 'true');
  } catch {
    // Ignore storage failures.
  }
};

const getLocalAuthUser = (): { uid: string; email?: string | null; displayName?: string; xp?: number; level?: number; avatar?: string; grade?: number; standard?: number } | null => {
  try {
    const stored = localStorage.getItem('gamelearn_local_auth_user') || localStorage.getItem('gamelearn_guest_user');
    if (!stored) return null;
    return JSON.parse(stored);
  } catch {
    return null;
  }
};

const buildFallbackLeaderboard = (limit: number, grade?: number): LeaderboardEntry[] => {
  const user = getLocalAuthUser();
  if (!user) return [];

  const resolvedGrade = typeof grade === 'number' ? grade : (user.grade ?? user.standard);
  return [
    {
      userId: user.uid,
      xp: user.xp || 0,
      level: user.level || 1,
      avatar: user.avatar,
      grade: resolvedGrade
    }
  ].slice(0, limit);
};

// Leaderboard interfaces
export interface LeaderboardEntry {
  userId: string;
  xp: number;
  level: number;
  avatar?: string;
  grade?: number;
}

export interface LeaderboardResponse {
  success: boolean;
  leaderboard: LeaderboardEntry[];
  error?: string;
}

/**
 * Fetch top users for the leaderboard
 * @param limit Number of users to retrieve (default: 10)
 * @returns Promise with leaderboard data
 */
export const fetchLeaderboard = async (limit: number = 10, grade?: number): Promise<LeaderboardResponse> => {
  try {
    const gradeQuery = typeof grade === 'number' ? `&grade=${grade}` : '';
    const response = await fetch(`${API_URL}/api/leaderboard/top?limit=${limit}${gradeQuery}`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch leaderboard: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    markBackendUnavailable();
    return {
      success: true,
      leaderboard: buildFallbackLeaderboard(limit, grade),
      error: undefined
    };
  }
};

// Progress interfaces
export interface UserProgress {
  xp: number;
  level: number;
  gamesPlayed: number;
  dayStreak: number;
  levelProgress: number;
  week: Record<string, any>;
}

export interface ProgressResponse {
  success: boolean;
  progress?: UserProgress;
  error?: string;
}

/**
 * Fetch user progress
 * @param userId User ID
 * @returns Promise with user progress data
 */
export const fetchUserProgress = async (userId: string): Promise<ProgressResponse> => {
  try {
    const response = await fetch(`${API_URL}/api/progress/${userId}`);
    
    if (!response.ok) {
      throw new Error(`Failed to fetch progress: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error fetching user progress:', error);
    markBackendUnavailable();
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to load progress'
    };
  }
};

/**
 * Update user progress
 * @param userId User ID
 * @param xpEarned XP earned
 * @param gameResult Optional game result data
 * @returns Promise with updated progress data
 */
export const updateUserProgress = async (
  userId: string,
  gameId: number,
  xpEarned: number,
  gameResult?: any,
  mode?: 'normal' | 'challenge'
): Promise<ProgressResponse> => {
  try {
    const response = await fetch(`${API_URL}/api/progress/update`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        userId,
        gameId,
        xpEarned,
        gameResult,
        mode
      })
    });
    
    if (!response.ok) {
      throw new Error(`Failed to update progress: ${response.status}`);
    }
    
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('Error updating user progress:', error);
    return {
      success: true,
      error: undefined
    };
  }
};

export const startGameSession = async (userId: string, gameId: number): Promise<{
  success: boolean;
  mode?: 'normal' | 'challenge';
  error?: string;
}> => {
  try {
    const response = await fetch(`${API_URL}/api/games/start`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ userId, gameId })
    });

    const data = await response.json();
    if (!response.ok) {
      return { success: false, error: data.error || 'Failed to start game' };
    }

    return data;
  } catch (error) {
    markBackendUnavailable();
    return {
      success: true,
      mode: 'normal'
    };
  }
};

export const unlockNextGrade = async (
  userId: string,
  scorePercent: number
): Promise<{ success: boolean; unlockedGrades?: number[]; error?: string }> => {
  try {
    const response = await fetch(`${API_URL}/api/grades/unlock-next`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ userId, scorePercent })
    });

    const data = await response.json();
    if (!response.ok) {
      return { success: false, error: data.error || 'Failed to unlock grade' };
    }

    return data;
  } catch (error) {
    markBackendUnavailable();
    return {
      success: true
    };
  }
};