export interface GradeRule {
  minGrade: number;
  maxGrade: number;
}

export interface AccessUser {
  grade: number;
  unlockedGrades?: number[];
}

export type AccessMode = 'normal' | 'challenge' | 'locked';

export const normalizeGrade = (raw: unknown): number | null => {
  if (typeof raw !== 'number' || Number.isNaN(raw)) {
    return null;
  }

  if (raw >= 1 && raw <= 5) {
    return raw;
  }

  if (raw >= 6 && raw <= 10) {
    return raw - 4;
  }

  return null;
};

export const isGradeAllowed = (grade: number, rule: GradeRule): boolean => {
  return grade >= rule.minGrade && grade <= rule.maxGrade;
};

export const canAccessGame = (user: AccessUser, game: GradeRule): boolean => {
  if (isGradeAllowed(user.grade, game)) {
    return true;
  }

  const unlocked = Array.isArray(user.unlockedGrades) ? user.unlockedGrades : [];
  return unlocked.some((grade) => isGradeAllowed(grade, game));
};

export const getAccessMode = (user: AccessUser, game: GradeRule): AccessMode => {
  if (isGradeAllowed(user.grade, game)) {
    return 'normal';
  }

  const unlocked = Array.isArray(user.unlockedGrades) ? user.unlockedGrades : [];
  if (unlocked.some((grade) => isGradeAllowed(grade, game))) {
    return 'challenge';
  }

  return 'locked';
};
