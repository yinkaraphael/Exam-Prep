import type { ExamAttemptRecord } from './types';

export interface AttemptStats {
  count: number;
  bestPercent: number | null;
  lastPercent: number | null;
  previousPercent: number | null;
  deltaPercent: number | null;
  firstPercent: number | null;
}

export function getAttemptTimestamp(attempt: ExamAttemptRecord): number {
  const raw = attempt.createdAt;
  if (typeof raw === 'number') return raw;
  if (typeof raw === 'object' && raw !== null && 'seconds' in raw) {
    return Number((raw as { seconds: number }).seconds) || 0;
  }
  return 0;
}

export function sortAttemptsNewestFirst(attempts: ExamAttemptRecord[]): ExamAttemptRecord[] {
  return [...attempts].sort((a, b) => getAttemptTimestamp(b) - getAttemptTimestamp(a));
}

export function computeAttemptStats(attempts: ExamAttemptRecord[]): AttemptStats {
  if (attempts.length === 0) {
    return {
      count: 0,
      bestPercent: null,
      lastPercent: null,
      previousPercent: null,
      deltaPercent: null,
      firstPercent: null,
    };
  }

  const ordered = sortAttemptsNewestFirst(attempts);
  const scores = ordered.map((a) => Math.round(a.scorePercent));
  const bestPercent = Math.max(...scores);
  const lastPercent = scores[0];
  const previousPercent = scores.length > 1 ? scores[1] : null;
  const firstPercent = scores[scores.length - 1];
  const deltaPercent = previousPercent !== null ? lastPercent - previousPercent : null;

  return {
    count: ordered.length,
    bestPercent,
    lastPercent,
    previousPercent,
    deltaPercent,
    firstPercent,
  };
}

export function formatDelta(delta: number | null): string {
  if (delta === null) return 'First try';
  if (delta === 0) return '0%';
  return delta > 0 ? `+${delta}%` : `${delta}%`;
}

export function shuffleQuestions<T>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

