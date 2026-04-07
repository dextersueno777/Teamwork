import { Router, Request, Response, NextFunction } from 'express';
import { db } from './config/firebase';
import { processQuestion, validateQuestion } from './services/chatbotService';
import { broadcastGameProgressUpdate, broadcastLeaderboardRefresh } from './services/socketService';
import { gameCatalog } from './config/gameCatalog';
import { canAccessGame, getAccessMode, normalizeGrade } from './utils/gradeAccess';

interface WeeklyDayProgress {
  date: string;
  xp: number;
  gamesPlayed: number;
  gamesCompleted: number;
  activeDayStreak: boolean;
}

interface WeeklyProgress {
  startDate: string;
  days: Record<string, WeeklyDayProgress>;
  totalXp: number;
  totalGamesPlayed: number;
  totalGamesCompleted: number;
  currentStreak: number;
  longestStreak: number;
}

interface ApiProgressRecord {
  userId: string;
  grade: number;
  xp: number;
  normalXp: number;
  challengeXp: number;
  level: number;
  gamesPlayed: number;
  normalGamesPlayed: number;
  challengeGamesPlayed: number;
  dayStreak: number;
  levelProgress: number;
  week: WeeklyProgress;
  avatar?: string;
  displayName?: string;
  lastPlayed: string;
}

interface ProgressUpdateBody {
  userId?: unknown;
  gameId?: unknown;
  xpEarned?: unknown;
  mode?: unknown;
  gameResult?: unknown;
}

interface ProfileUpdateBody {
  userId?: unknown;
  updates?: Record<string, unknown>;
}

const router = Router();
const progressStore = new Map<string, ApiProgressRecord>();
const mockUserProfiles: Record<string, { grade: number; unlockedGrades: number[] }> = {
  'demo-user': { grade: 1, unlockedGrades: [2] },
};

interface UserAccessProfile {
  grade: number;
  unlockedGrades: number[];
}

type AccessRequest = Request<unknown, unknown, ProgressUpdateBody> & {
  accessMode?: 'normal' | 'challenge';
  accessProfile?: UserAccessProfile;
};

const parseGameId = (body: ProgressUpdateBody): number | null => {
  const directGameId = typeof body.gameId === 'number' ? body.gameId : null;
  if (directGameId) {
    return directGameId;
  }

  const fromResult = body.gameResult && typeof body.gameResult === 'object'
    ? (body.gameResult as Record<string, unknown>).gameId
    : null;

  return typeof fromResult === 'number' ? fromResult : null;
};

const getUserAccessProfile = async (userId: string): Promise<UserAccessProfile | null> => {
  const mockProfile = mockUserProfiles[userId];
  if (mockProfile) {
    const grade = normalizeGrade(mockProfile.grade);
    if (grade === null) {
      return null;
    }

    const unlockedGrades = mockProfile.unlockedGrades
      .map((value) => normalizeGrade(value))
      .filter((value: number | null): value is number => value !== null);

    return { grade, unlockedGrades };
  }

  try {
    const userDoc = await db.collection('users').doc(userId).get();
    if (userDoc.exists) {
      const data = userDoc.data();
      const grade = normalizeGrade(data?.grade ?? data?.standard);
      const unlockedGrades = Array.isArray(data?.unlockedGrades)
        ? data.unlockedGrades.map((value: unknown) => normalizeGrade(value)).filter((value: number | null): value is number => value !== null)
        : [];

      if (grade !== null) {
        return { grade, unlockedGrades };
      }
    }
  } catch {
    // Ignore Firestore errors; caller handles missing user profile.
  }

  return null;
};

const validateGradeAccess = async (
  req: AccessRequest,
  res: Response,
  next: NextFunction
) => {
  const userId = typeof req.body.userId === 'string' ? req.body.userId.trim() : '';
  const gameId = parseGameId(req.body);

  if (!userId || !gameId) {
    res.status(400).json({
      success: false,
      error: 'userId and gameId are required',
    });
    return;
  }

  const profile = await getUserAccessProfile(userId);
  const rule = gameCatalog.find((entry) => entry.id === gameId);

  if (!rule || !profile || !canAccessGame(profile, { minGrade: rule.minGrade, maxGrade: rule.maxGrade })) {
    res.status(403).json({
      success: false,
      error: 'Access denied for this grade',
    });
    return;
  }

  const mode = getAccessMode(profile, { minGrade: rule.minGrade, maxGrade: rule.maxGrade });
  req.accessMode = mode === 'challenge' ? 'challenge' : 'normal';
  req.accessProfile = profile;

  next();
};

const getTodayISODate = (): string => new Date().toISOString().slice(0, 10);

const getStartOfWeek = (date: Date): string => {
  const current = new Date(date);
  const day = current.getDay();
  const diff = current.getDate() - day + (day === 0 ? -6 : 1);
  current.setDate(diff);
  return current.toISOString().slice(0, 10);
};

const createEmptyWeeklyProgress = (): WeeklyProgress => {
  const today = new Date();
  const startOfWeek = getStartOfWeek(today);
  const days: Record<string, WeeklyDayProgress> = {};

  for (let index = 0; index < 7; index += 1) {
    const day = new Date(startOfWeek);
    day.setDate(day.getDate() + index);
    const dayStr = day.toISOString().slice(0, 10);
    days[dayStr] = {
      date: dayStr,
      xp: 0,
      gamesPlayed: 0,
      gamesCompleted: 0,
      activeDayStreak: false,
    };
  }

  return {
    startDate: startOfWeek,
    days,
    totalXp: 0,
    totalGamesPlayed: 0,
    totalGamesCompleted: 0,
    currentStreak: 0,
    longestStreak: 0,
  };
};

const createEmptyProgressRecord = (userId: string): ApiProgressRecord => ({
  userId,
  grade: 1,
  xp: 0,
  normalXp: 0,
  challengeXp: 0,
  level: 1,
  gamesPlayed: 0,
  normalGamesPlayed: 0,
  challengeGamesPlayed: 0,
  dayStreak: 0,
  levelProgress: 0,
  week: createEmptyWeeklyProgress(),
  lastPlayed: '',
});

const getProgressRecord = (userId: string): ApiProgressRecord => {
  const existing = progressStore.get(userId);
  if (existing) {
    const currentWeekStart = getStartOfWeek(new Date());
    if (existing.week.startDate === currentWeekStart) {
      return existing;
    }
  }

  const freshRecord = createEmptyProgressRecord(userId);
  progressStore.set(userId, freshRecord);
  return freshRecord;
};

const getLeaderboard = (
  limit: number,
  grade?: number
): Array<{ userId: string; xp: number; level: number; avatar?: string; grade: number }> => {
  return Array.from(progressStore.values())
    .filter((entry) => (typeof grade === 'number' ? entry.grade === grade : true))
    .sort((left, right) => right.xp - left.xp)
    .slice(0, limit)
    .map(({ userId, xp, level, avatar, grade }) => ({ userId, xp, level, avatar, grade }));
};

router.get('/leaderboard/top', (req: Request, res: Response) => {
  const limitValue = Number.parseInt(String(req.query.limit ?? '10'), 10);
  const gradeValue = Number.parseInt(String(req.query.grade ?? ''), 10);
  const requestedGrade = Number.isFinite(gradeValue) ? normalizeGrade(gradeValue) : null;

  if (requestedGrade === null) {
    res.status(400).json({
      success: false,
      error: 'grade query parameter is required',
      leaderboard: [],
    });
    return;
  }

  const limit = Number.isFinite(limitValue) && limitValue > 0 ? Math.min(limitValue, 50) : 10;
  const leaderboard = getLeaderboard(limit, requestedGrade);

  res.json({
    success: true,
    leaderboard,
  });
});

router.get('/progress/:userId', (req: Request<{ userId: string }>, res: Response) => {
  const progress = getProgressRecord(req.params.userId);

  res.json({
    success: true,
    progress,
  });
});

router.post('/games/start', validateGradeAccess, (req: AccessRequest, res: Response) => {
  res.json({
    success: true,
    message: 'Game start allowed',
    mode: req.accessMode || 'normal',
  });
});

router.post('/progress/update', validateGradeAccess, (req: AccessRequest, res: Response) => {
  const userId = typeof req.body.userId === 'string' ? req.body.userId.trim() : '';
  if (!userId) {
    res.status(400).json({
      success: false,
      error: 'userId is required',
    });
    return;
  }

  const requestedXp = typeof req.body.xpEarned === 'number' && Number.isFinite(req.body.xpEarned)
    ? req.body.xpEarned
    : 0;
  const mode = req.accessMode || 'normal';
  const xpEarned = mode === 'challenge' ? Math.round(requestedXp * 0.5) : requestedXp;
  const gameResult = typeof req.body.gameResult === 'object' && req.body.gameResult !== null
    ? req.body.gameResult as Record<string, unknown>
    : {};

  const progress = getProgressRecord(userId);
  const today = getTodayISODate();
  const todayProgress = progress.week.days[today] || {
    date: today,
    xp: 0,
    gamesPlayed: 0,
    gamesCompleted: 0,
    activeDayStreak: false,
  };

  todayProgress.xp += xpEarned;
  todayProgress.gamesPlayed += 1;
  todayProgress.gamesCompleted += gameResult.completed ? 1 : 0;
  todayProgress.activeDayStreak = true;

  progress.week.days[today] = todayProgress;
  progress.week.totalXp += xpEarned;
  progress.week.totalGamesPlayed += 1;
  progress.week.totalGamesCompleted += gameResult.completed ? 1 : 0;

  const activeDays = Object.keys(progress.week.days).sort();
  let streak = 0;
  for (let index = activeDays.length - 1; index >= 0; index -= 1) {
    const activeDay = activeDays[index];
    const dayRecord = activeDay ? progress.week.days[activeDay] : undefined;
    if (dayRecord && dayRecord.activeDayStreak) {
      streak += 1;
      continue;
    }
    break;
  }

  progress.week.currentStreak = streak;
  progress.week.longestStreak = Math.max(progress.week.longestStreak, streak);
  if (req.accessProfile) {
    progress.grade = req.accessProfile.grade;
  }
  progress.xp += xpEarned;
  progress.normalXp += mode === 'normal' ? xpEarned : 0;
  progress.challengeXp += mode === 'challenge' ? xpEarned : 0;
  progress.gamesPlayed += 1;
  progress.normalGamesPlayed += mode === 'normal' ? 1 : 0;
  progress.challengeGamesPlayed += mode === 'challenge' ? 1 : 0;
  progress.level = Math.floor(progress.xp / 100) + 1;
  progress.levelProgress = ((progress.xp % 100) / 100) * 100;
  progress.dayStreak = progress.week.currentStreak;
  progress.lastPlayed = today;
  progress.avatar = typeof gameResult.avatar === 'string' ? gameResult.avatar : progress.avatar;
  progress.displayName = typeof gameResult.displayName === 'string' ? gameResult.displayName : progress.displayName;

  progressStore.set(userId, progress);

  const leaderboard = getLeaderboard(10, progress.grade);
  broadcastLeaderboardRefresh({ leaderboard });
  broadcastGameProgressUpdate({ userId, progress });

  res.json({
    success: true,
    mode,
    progress,
  });
});

router.post('/grades/unlock-next', async (req: Request, res: Response) => {
  const userId = typeof req.body?.userId === 'string' ? req.body.userId.trim() : '';
  const scorePercent = typeof req.body?.scorePercent === 'number' ? req.body.scorePercent : 0;

  if (!userId) {
    res.status(400).json({ success: false, error: 'userId is required' });
    return;
  }

  if (scorePercent < 80) {
    res.status(400).json({ success: false, error: 'Minimum score is 80% to unlock challenge mode' });
    return;
  }

  const profile = await getUserAccessProfile(userId);
  if (!profile) {
    res.status(404).json({ success: false, error: 'User not found' });
    return;
  }

  const nextGrade = profile.grade + 1;
  if (nextGrade > 5) {
    res.status(400).json({ success: false, error: 'No higher grade available to unlock' });
    return;
  }

  const unlockedSet = new Set(profile.unlockedGrades);
  unlockedSet.add(nextGrade);
  const unlockedGrades = Array.from(unlockedSet).sort((a, b) => a - b);

  await db.collection('users').doc(userId).set({ unlockedGrades }, { merge: true });

  res.json({ success: true, unlockedGrades });
});

router.post('/chatbot/ask', async (req: Request, res: Response) => {
  const question = typeof req.body?.question === 'string' ? validateQuestion(req.body.question) : null;

  if (!question) {
    res.status(400).json({
      success: false,
      error: 'A valid question is required',
    });
    return;
  }

  const result = await processQuestion(question);
  res.json(result);
});

router.put('/users/profile', async (req: Request<unknown, unknown, ProfileUpdateBody>, res: Response) => {
  const userId = typeof req.body.userId === 'string' ? req.body.userId.trim() : '';
  const updates = req.body.updates && typeof req.body.updates === 'object' ? req.body.updates : null;

  if (!userId || !updates) {
    res.status(400).json({
      success: false,
      error: 'userId and updates are required',
    });
    return;
  }

  const allowedUpdates = Object.fromEntries(
    Object.entries(updates).filter(([, value]) => value !== undefined)
  );

  const userDoc = await db.collection('users').doc(userId).get();
  const existingData = userDoc.exists ? userDoc.data() : undefined;
  const existingGrade = normalizeGrade(existingData?.grade ?? existingData?.standard);

  const requestedGradeRaw = (allowedUpdates.grade ?? allowedUpdates.standard) as unknown;
  const requestedGrade = requestedGradeRaw === undefined ? null : normalizeGrade(requestedGradeRaw);

  if (requestedGradeRaw !== undefined && requestedGrade === null) {
    res.status(400).json({ success: false, error: 'grade must be between 1 and 5' });
    return;
  }

  if (existingGrade !== null && requestedGrade !== null && requestedGrade !== existingGrade) {
    res.status(403).json({ success: false, error: 'grade is locked and cannot be changed freely' });
    return;
  }

  if (requestedGrade !== null) {
    allowedUpdates.grade = requestedGrade;
    allowedUpdates.standard = requestedGrade;
  }

  if (allowedUpdates.unlockedGrades !== undefined) {
    const normalizedUnlocked = Array.isArray(allowedUpdates.unlockedGrades)
      ? (allowedUpdates.unlockedGrades as unknown[])
          .map((value) => normalizeGrade(value))
          .filter((value: number | null): value is number => value !== null)
      : [];
    allowedUpdates.unlockedGrades = normalizedUnlocked;
  }

  await db.collection('users').doc(userId).set(allowedUpdates, { merge: true });

  res.json({
    success: true,
    profile: allowedUpdates,
  });
});

export default router;
