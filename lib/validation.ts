// Validation constants strictly synchronized with firebase-blueprint.json and firestore.rules

export const ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;
export const COURSE_CODE_PATTERN = /^[A-Za-z0-9\- ]+$/;
export const ISO_DATE_PATTERN = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;

export const LIMITS = {
  idMax: 128,
  displayNameMax: 120,
  emailMax: 200,
  courseCodeMax: 24,
  courseTitleMax: 160,
  dayLabelMax: 64,
  timeSlotMax: 64,
  venueMax: 120,
  notesMax: 5000,
  completedTopicsMax: 40,
  topicLabelMax: 120,
  materialTitleMax: 200,
  fileNameMax: 240,
  fileSizeMax: 50000000,
  summaryMarkdownMax: 30000,
  keyPointsMax: 25,
  keyPointMax: 240,
  excerptTextMax: 40000,
  flashcardsMax: 30,
  cardIdMax: 64,
  cardFrontMax: 600,
  cardBackMax: 1500,
  examTitleMax: 200,
  instructionsMax: 2000,
  questionsMax: 80,
  questionPromptMax: 2500,
  questionOptionMax: 500,
  questionAnswerMax: 800,
  questionExplanationMax: 1200,
  studyGoalMin: 15,
  studyGoalMax: 720,
  durationMin: 5,
  durationMax: 300,
} as const;

export function sanitizeId(raw: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '');
  return (cleaned || 'item').slice(0, LIMITS.idMax);
}

export function clampStr(raw: unknown, maxLen: number): string {
  if (typeof raw !== 'string') return '';
  return raw.trim().slice(0, maxLen);
}

export function clampInt(raw: unknown, min: number, max: number, fallback: number): number {
  const n = typeof raw === 'number' ? Math.round(raw) : Number.parseInt(String(raw), 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatTimer(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  const pad = (v: number) => String(v).padStart(2, '0');
  if (h > 0) return `${h}:${pad(m)}:${pad(s)}`;
  return `${pad(m)}:${pad(s)}`;
}
