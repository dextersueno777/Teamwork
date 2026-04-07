export const toElementaryStandard = (rawStandard?: number | null): number => {
  if (typeof rawStandard !== 'number' || Number.isNaN(rawStandard)) {
    return 1;
  }

  if (rawStandard >= 1 && rawStandard <= 5) {
    return rawStandard;
  }

  // Backward compatibility: older records stored standards 5-10.
  if (rawStandard >= 6 && rawStandard <= 10) {
    return rawStandard - 4;
  }

  return 1;
};

export const toGameGrade = (rawStandard?: number | null): number => {
  if (typeof rawStandard !== 'number' || Number.isNaN(rawStandard)) {
    return 5;
  }

  // New standards (1-5) are mapped to the existing game tuning levels (5-9).
  if (rawStandard >= 1 && rawStandard <= 5) {
    return rawStandard + 4;
  }

  if (rawStandard >= 5 && rawStandard <= 10) {
    return rawStandard;
  }

  return 5;
};
