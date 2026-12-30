import type { ConfidenceLevel, Department, MaterialFileType, QuestionType, SlotKey } from './timetable';

export interface UserProfile {
  ownerId: string;
  displayName: string;
  email?: string;
  studyGoalPerDayMinutes: number;
  themePreference: 'light' | 'dark';
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CourseRecord {
  id: string;
  ownerId: string;
  workspaceId?: string;
  code: string;
  title: string;
  department: Department;
  examDate: string; // YYYY-MM-DD
  dayLabel: string;
  timeSlot: string;
  slotKey: SlotKey;
  durationMinutes: number;
  venue: string;
  notes: string;
  confidence: ConfidenceLevel;
  completedTopics: string[];
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CourseMaterialRecord {
  id: string;
  ownerId: string;
  workspaceId?: string;
  courseId: string;
  courseCode: string;
  title: string;
  fileName: string;
  fileType: MaterialFileType;
  fileSizeBytes: number;
  summaryMarkdown: string;
  keyPoints: string[];
  excerptText: string;
  bookmarked: boolean;
  reviewed: boolean;
  pdfUrl?: string;
  pageCount?: number;
  isPrebuilt?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface FlashcardItem {
  id: string;
  front: string;
  back: string;
  topic?: string;
}

export interface FlashcardDeckRecord {
  id: string;
  ownerId: string;
  workspaceId?: string;
  courseId: string;
  courseCode: string;
  materialId: string;
  title: string;
  cards: FlashcardItem[];
  masteredIds: string[];
  isPrebuilt?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MockQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  topic?: string;
  points?: number;
}

export interface MockExamRecord {
  id: string;
  ownerId: string;
  workspaceId?: string;
  courseId: string;
  courseCode: string;
  title: string;
  sourceFileName: string;
  instructions: string;
  durationMinutes: number;
  totalQuestions: number;
  questionTypes: QuestionType[];
  questions: MockQuestion[];
  isPrebuilt?: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ExamAttemptRecord {
  id: string;
  ownerId: string;
  workspaceId?: string;
  courseId: string;
  courseCode: string;
  examId: string;
  examTitle: string;
  mode: 'exam' | 'practice';
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  durationSeconds: number;
  status: 'completed';
  answers: Record<string, string>;
  questionResults: Record<string, boolean>;
  createdAt?: unknown;
}

export type ActiveTab = 'schedule' | 'courses' | 'mocks' | 'progress';
