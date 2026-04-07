export interface GameCatalogRule {
  id: number;
  name: string;
  minGrade: number;
  maxGrade: number;
  subject: string;
  skill: string;
}

export const gameCatalog: GameCatalogRule[] = [
  { id: 1, name: 'Multiple Choice Quiz', minGrade: 1, maxGrade: 5, subject: 'Mathematics', skill: 'Reasoning' },
  { id: 2, name: 'True/False Quiz', minGrade: 1, maxGrade: 5, subject: 'Science', skill: 'Attention' },
  { id: 3, name: 'Fill in the Blanks', minGrade: 2, maxGrade: 5, subject: 'Language', skill: 'Working Memory' },
  { id: 4, name: 'Match the Following', minGrade: 2, maxGrade: 5, subject: 'History', skill: 'Categorization' },
  { id: 5, name: 'Crossword Puzzle', minGrade: 2, maxGrade: 5, subject: 'Geography', skill: 'Verbal Reasoning' },
  { id: 6, name: 'Sudoku Puzzle', minGrade: 3, maxGrade: 5, subject: 'Logic', skill: 'Logical Reasoning' },
  { id: 7, name: 'Word Search', minGrade: 1, maxGrade: 5, subject: 'Vocabulary', skill: 'Processing Speed' },
  { id: 8, name: 'Jigsaw Puzzle', minGrade: 1, maxGrade: 5, subject: 'Visual Puzzle', skill: 'Spatial Reasoning' },
  { id: 9, name: 'Pattern Detective', minGrade: 1, maxGrade: 5, subject: 'Pattern Learning', skill: 'Pattern Recognition' },
  { id: 10, name: 'Fruit Classifier', minGrade: 1, maxGrade: 5, subject: 'Classification', skill: 'Categorization' },
  { id: 11, name: 'Weather Predictor', minGrade: 2, maxGrade: 5, subject: 'Prediction', skill: 'Inference' },
  { id: 12, name: 'Word Predictor', minGrade: 2, maxGrade: 5, subject: 'Language', skill: 'Context Reasoning' },
  { id: 13, name: 'Emotion Detective', minGrade: 2, maxGrade: 5, subject: 'Emotional Literacy', skill: 'Interpretation' },
  { id: 14, name: 'Neural Network Navigator', minGrade: 4, maxGrade: 5, subject: 'AI Concepts', skill: 'Systems Thinking' },
  { id: 15, name: 'Animal Habitat Matcher', minGrade: 1, maxGrade: 5, subject: 'Science', skill: 'Feature Matching' },
  { id: 16, name: 'Chemical Reaction Predictor', minGrade: 4, maxGrade: 5, subject: 'Chemistry', skill: 'Rule Application' },
  { id: 17, name: 'Language Detective', minGrade: 3, maxGrade: 5, subject: 'Grammar', skill: 'Language Reasoning' },
];
