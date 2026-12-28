import type {
  CourseMaterialRecord,
  CourseRecord,
  ExamAttemptRecord,
  FlashcardDeckRecord,
  MockExamRecord,
} from './types';

const STORAGE_KEY = 'li-exam-prep-state-v1';

export interface LocalStudyState {
  courses: CourseRecord[] | null;
  materials: CourseMaterialRecord[];
  materialFlags: Record<string, { bookmarked?: boolean; reviewed?: boolean }>;
  hiddenPrebuiltMaterialIds: string[];
  decks: FlashcardDeckRecord[];
  deckMastered: Record<string, string[]>;
  exams: MockExamRecord[];
  attempts: ExamAttemptRecord[];
  studyGoalPerDayMinutes: number;
}

export const EMPTY_LOCAL_STATE: LocalStudyState = {
  courses: null,
  materials: [],
  materialFlags: {},
  hiddenPrebuiltMaterialIds: [],
  decks: [],
  deckMastered: {},
  exams: [],
  attempts: [],
  studyGoalPerDayMinutes: 120,
};

export function loadLocalState(): LocalStudyState {
  if (typeof window === 'undefined') return EMPTY_LOCAL_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_LOCAL_STATE;
    const parsed = JSON.parse(raw) as Partial<LocalStudyState>;
    return {
      courses: Array.isArray(parsed.courses) ? parsed.courses : null,
      materials: Array.isArray(parsed.materials) ? parsed.materials : [],
      materialFlags:
        parsed.materialFlags && typeof parsed.materialFlags === 'object'
          ? parsed.materialFlags
          : {},
      hiddenPrebuiltMaterialIds: Array.isArray(parsed.hiddenPrebuiltMaterialIds)
        ? parsed.hiddenPrebuiltMaterialIds
        : [],
      decks: Array.isArray(parsed.decks) ? parsed.decks : [],
      deckMastered:
        parsed.deckMastered && typeof parsed.deckMastered === 'object'
          ? parsed.deckMastered
          : {},
      exams: Array.isArray(parsed.exams) ? parsed.exams : [],
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
      studyGoalPerDayMinutes:
        typeof parsed.studyGoalPerDayMinutes === 'number' &&
        Number.isFinite(parsed.studyGoalPerDayMinutes)
          ? parsed.studyGoalPerDayMinutes
          : 120,
    };
  } catch {
    return EMPTY_LOCAL_STATE;
  }
}

export function saveLocalState(state: LocalStudyState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota / privacy mode errors gracefully
  }
}

export function generateLocalId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
