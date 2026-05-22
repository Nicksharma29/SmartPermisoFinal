import { QUESTIONS as Q_BASE, CATEGORIES, Question, Category, CATEGORY_VIDEOS, CATEGORY_VIDEOS_DIRECT } from './questions';
import { QUESTIONS_EXTRA } from './questionsExtra';
import { QUESTIONS_V2 } from './questionsV2';
import { QUESTIONS_V3 } from './questionsV3';

// Unified 300+ question bank
export const ALL_QUESTIONS: Question[] = [...Q_BASE, ...QUESTIONS_EXTRA, ...QUESTIONS_V2, ...QUESTIONS_V3];
export { CATEGORIES, CATEGORY_VIDEOS, CATEGORY_VIDEOS_DIRECT };
export type { Question, Category };
