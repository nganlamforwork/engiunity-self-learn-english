export const CEFR_LEVELS = {
  A1: { code: 'A1', label: 'Beginner', full: 'A1 - Beginner' },
  A2: { code: 'A2', label: 'Elementary', full: 'A2 - Elementary' },
  B1: { code: 'B1', label: 'Intermediate', full: 'B1 - Intermediate' },
  B2: { code: 'B2', label: 'Upper Intermediate', full: 'B2 - Upper Intermediate' },
  C1: { code: 'C1', label: 'Advanced', full: 'C1 - Advanced' },
  C2: { code: 'C2', label: 'Proficiency', full: 'C2 - Proficiency' },
} as const;

export const CEFR_LEVEL_LIST = Object.values(CEFR_LEVELS);

/**
 * Gets the CEFR code (e.g., 'A1') from a level string (e.g., 'Beginner' or 'A1')
 */
export const getCEFRCode = (level: string | undefined): string => {
  if (!level) return '';
  const upperLevel = level.toUpperCase();
  // Check if it's already a code (exact match)
  if (CEFR_LEVELS[upperLevel as keyof typeof CEFR_LEVELS]) return upperLevel;
  // Check if it matches a label (case-insensitive)
  const found = CEFR_LEVEL_LIST.find(l => l.label.toLowerCase() === level.toLowerCase());
  return found ? found.code : level;
};

/**
 * Gets the human-readable label (e.g., 'Beginner') from a level string
 */
export const getCEFRLabel = (level: string | undefined): string => {
  if (!level) return '';
  const upperLevel = level.toUpperCase();
  const found = CEFR_LEVEL_LIST.find(l => l.code === upperLevel || l.label.toLowerCase() === level.toLowerCase());
  return found ? found.label : level;
};

/**
 * Gets the full display label (e.g., 'A1 - Beginner') from a level string
 */
export const getCEFRFullLabel = (level: string | undefined): string => {
  if (!level) return '';
  const upperLevel = level.toUpperCase();
  const found = CEFR_LEVEL_LIST.find(l => l.code === upperLevel || l.label.toLowerCase() === level.toLowerCase());
  return found ? found.full : level;
};
