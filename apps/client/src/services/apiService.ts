/**
 * API Service for making requests to the backend
 */

// Default API URL from environment variable or localhost
const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5003';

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
    return {
      success: false,
      leaderboard: [],
      error: error instanceof Error ? error.message : 'Failed to load leaderboard'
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
      success: false,
      error: error instanceof Error ? error.message : 'Failed to update progress'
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
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to start game'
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
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to unlock grade'
    };
  }
};