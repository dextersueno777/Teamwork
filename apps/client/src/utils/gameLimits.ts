export const MAX_QUESTIONS_PER_GAME = 10;

export const capQuestionSet = <T,>(items: T[]): T[] => {
  return items.slice(0, MAX_QUESTIONS_PER_GAME);
};

export const buildFixedSession = <T,>(items: T[]): T[] => {
  if (items.length === 0) {
    return [];
  }

  const shuffledPool = [...items].sort(() => 0.5 - Math.random());
  const session: T[] = [];

  while (session.length < MAX_QUESTIONS_PER_GAME) {
    const remaining = MAX_QUESTIONS_PER_GAME - session.length;
    session.push(...shuffledPool.slice(0, remaining));

    if (session.length < MAX_QUESTIONS_PER_GAME) {
      shuffledPool.sort(() => 0.5 - Math.random());
    }
  }

  return session;
};

const diversifyItem = <T,>(item: T, variant: number): T => {
  if (item === null || item === undefined) {
    return item;
  }

  if (typeof item === 'string') {
    return `${item} (Variant ${variant})` as unknown as T;
  }

  if (typeof item !== 'object') {
    return item;
  }

  const clone = { ...(item as Record<string, unknown>) };
  const label = `(Variant ${variant})`;

  const textKeys = ['question', 'sentence', 'text', 'description'] as const;
  for (const key of textKeys) {
    if (typeof clone[key] === 'string') {
      clone[key] = `${clone[key]} ${label}`;
      return clone as T;
    }
  }

  if (typeof clone.id === 'string') {
    clone.id = `${clone.id}-v${variant}`;
    return clone as T;
  }

  clone._variant = variant;
  return clone as T;
};

export const buildUniqueSession = <T,>(items: T[]): T[] => {
  if (items.length === 0) {
    return [];
  }

  const shuffledPool = [...items].sort(() => 0.5 - Math.random());
  const baseUseCount = new Map<string, number>();
  const session: T[] = [];

  while (session.length < MAX_QUESTIONS_PER_GAME) {
    const baseItem = shuffledPool[session.length % shuffledPool.length];
    const baseKey = JSON.stringify(baseItem);
    const used = baseUseCount.get(baseKey) || 0;
    const next = used === 0 ? baseItem : diversifyItem(baseItem, used + 1);
    session.push(next);
    baseUseCount.set(baseKey, used + 1);
  }

  return session.sort(() => 0.5 - Math.random());
};
