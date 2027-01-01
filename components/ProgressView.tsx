'use client';

import React, { useMemo, useState } from 'react';
import { FileCheck2, Moon, Sun, Trash2 } from 'lucide-react';
import { formatTimer } from '@/lib/validation';
import { computeAttemptStats, sortAttemptsNewestFirst } from '@/lib/examStats';
import type {
  CourseMaterialRecord,
  CourseRecord,
  ExamAttemptRecord,
  FlashcardDeckRecord,
  MockExamRecord,
  UserProfile,
} from '@/lib/types';

interface ProgressViewProps {
  courses: CourseRecord[];
  materials: CourseMaterialRecord[];
  decks: FlashcardDeckRecord[];
  exams: MockExamRecord[];
  attempts: ExamAttemptRecord[];
  profile: UserProfile | null;
  theme: 'light' | 'dark';
  isSignedIn: boolean;
  onOpenCourse: (courseId: string) => void;
  onReviewAttempt: (exam: MockExamRecord, attempt: ExamAttemptRecord) => void;
  onDeleteAttempt: (attemptId: string) => Promise<void>;
  onUpdateStudyGoal: (minutes: number) => Promise<void>;
  onToggleTheme: () => void;
}

const CONFIDENCE_LABEL: Record<CourseRecord['confidence'], string> = {
  unstarted: 'Not started',
  reviewing: 'Reviewing',
  ready: 'Ready',
};

export function ProgressView({
  courses,
  materials,
  decks,
  exams,
  attempts,
  profile,
  theme,
  isSignedIn,
  onOpenCourse,
  onReviewAttempt,
  onDeleteAttempt,
  onUpdateStudyGoal,
  onToggleTheme,
}: ProgressViewProps) {
  const [goalInput, setGoalInput] = useState(String(profile?.studyGoalPerDayMinutes ?? 120));
  const [goalSaved, setGoalSaved] = useState(false);

  const metrics = useMemo(() => {
    const readyCount = courses.filter((c) => c.confidence === 'ready').length;
    const reviewedMaterials = materials.filter((m) => m.reviewed).length;
    const totalCards = decks.reduce((acc, d) => acc + d.cards.length, 0);
    const masteredCards = decks.reduce((acc, d) => acc + d.masteredIds.length, 0);
    const averageScore =
      attempts.length > 0
        ? Math.round(attempts.reduce((acc, a) => acc + a.scorePercent, 0) / attempts.length)
        : null;
    return { readyCount, reviewedMaterials, totalCards, masteredCards, averageScore };
  }, [courses, materials, decks, attempts]);

  const sortedAttempts = useMemo(() => sortAttemptsNewestFirst(attempts), [attempts]);

  const handleSaveGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Number.parseInt(goalInput, 10);
    if (!Number.isFinite(mins) || mins < 15 || mins > 720) return;
    await onUpdateStudyGoal(mins);
    setGoalSaved(true);
    setTimeout(() => setGoalSaved(false), 2000);
  };

  return (
    <div className="space-y-6 md:space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
          Study progress
        </h1>
        <p className="text-sm text-[#4b5d7a] dark:text-[#9db0ce] mt-1">
          Simple live numbers from your materials, flashcards, and mock exam attempts.
        </p>
      </div>

      {/* 4 real summary figures */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="rounded-2xl bg-white dark:bg-[#121c30] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none p-4 sm:p-5">
          <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce]">Courses marked ready</p>
          <p className="mt-1 tabular-nums text-2xl font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
            {metrics.readyCount}/{courses.length}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#121c30] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none p-4 sm:p-5">
          <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce]">Materials reviewed</p>
          <p className="mt-1 tabular-nums text-2xl font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
            {metrics.reviewedMaterials}/{materials.length}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#121c30] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none p-4 sm:p-5">
          <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce]">Flashcards mastered</p>
          <p className="mt-1 tabular-nums text-2xl font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
            {metrics.masteredCards}/{metrics.totalCards}
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#121c30] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none p-4 sm:p-5">
          <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce]">Average mock score</p>
          <p className="mt-1 tabular-nums text-2xl font-semibold text-[#1d5fd6] dark:text-[#7ab0ff]">
            {metrics.averageScore !== null ? `${metrics.averageScore}%` : '—'}
          </p>
        </div>
      </section>

      {/* Course readiness table */}
      <section className="rounded-2xl bg-white dark:bg-[#121c30] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none overflow-hidden">
        <div className="px-5 py-4 bg-[#eef3fb] dark:bg-[#1a2844]">
          <h2 className="font-display text-lg font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
            Course readiness breakdown
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-sm">
            <thead>
              <tr className="bg-[#f4f7fc] dark:bg-[#16233c] text-xs font-medium text-[#4b5d7a] dark:text-[#9db0ce]">
                <th className="text-left px-5 py-3">Course</th>
                <th className="text-left px-4 py-3">Exam date</th>
                <th className="text-right px-4 py-3">Tries</th>
                <th className="text-right px-4 py-3">Best</th>
                <th className="text-right px-4 py-3">Last</th>
                <th className="text-right px-4 py-3">Mocks</th>
                <th className="text-left px-5 py-3">Confidence</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((c, idx) => {
                const examCount = exams.filter((e) => e.courseId === c.id).length;
                const stats = computeAttemptStats(attempts.filter((a) => a.courseId === c.id));
                const rowBg =
                  idx % 2 === 1
                    ? 'bg-[#f4f7fc]/60 dark:bg-[#1a2844]/35'
                    : 'bg-white dark:bg-[#121c30]';
                return (
                  <tr
                    key={c.id}
                    onClick={() => onOpenCourse(c.id)}
                    className={`${rowBg} hover:bg-[#e5edf9]/60 dark:hover:bg-[#223354]/60 transition-colors cursor-pointer`}
                  >
                    <td className="px-5 py-3">
                      <span className="font-semibold text-[#1d5fd6] dark:text-[#7ab0ff] tabular-nums">
                        {c.code}
                      </span>
                      {c.title && (
                        <span className="ml-2 text-xs text-[#4b5d7a] dark:text-[#9db0ce]">
                          {c.title}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 tabular-nums text-xs text-[#4b5d7a] dark:text-[#9db0ce]">
                      {c.examDate}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-[#0f1f3d] dark:text-[#edf2fc]">
                      {stats.count}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums font-semibold text-[#1d5fd6] dark:text-[#7ab0ff]">
                      {stats.bestPercent !== null ? `${stats.bestPercent}%` : '—'}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-[#4b5d7a] dark:text-[#9db0ce]">
                      {stats.lastPercent !== null ? `${stats.lastPercent}%` : '—'}
                    </td>
                    <td className="px-4 py-3 text-right tabular-nums text-[#4b5d7a] dark:text-[#9db0ce]">
                      {examCount}
                    </td>
                    <td className="px-5 py-3 text-xs font-medium text-[#0f1f3d] dark:text-[#edf2fc]">
                      {CONFIDENCE_LABEL[c.confidence]}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Attempt History */}
      <section className="rounded-2xl bg-white dark:bg-[#121c30] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none overflow-hidden">
        <div className="px-5 py-4 bg-[#eef3fb] dark:bg-[#1a2844]">
          <h2 className="font-display text-lg font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
            Mock exam history
          </h2>
        </div>
        {sortedAttempts.length === 0 ? (
          <p className="p-6 text-sm text-[#4b5d7a] dark:text-[#9db0ce] text-center">
            No completed mock exams yet. Take one of the ready 100-question exams to track your scores here.
          </p>
        ) : (
          <ul className="space-y-px bg-[#f4f7fc] dark:bg-[#0c1322]">
            {sortedAttempts.map((att) => {
              const matchedExam = exams.find((e) => e.id === att.examId) ?? null;
              return (
                <li
                  key={att.id}
                  className="px-5 py-3.5 bg-white dark:bg-[#121c30] hover:bg-[#e5edf9]/40 dark:hover:bg-[#1a2844]/60 transition-colors flex flex-wrap sm:flex-nowrap items-center justify-between gap-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-[#0f1f3d] dark:text-[#edf2fc] truncate">
                      <span className="text-[#1d5fd6] dark:text-[#7ab0ff] mr-2 tabular-nums">
                        {att.courseCode}
                      </span>
                      {att.examTitle}
                    </p>
                    <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce] tabular-nums mt-0.5">
                      {att.mode === 'exam' ? 'Timed exam' : 'Untimed practice'} · {att.correctCount}/{att.totalQuestions} · {formatTimer(att.durationSeconds)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2 sm:gap-3 shrink-0">
                    <span
                      className={`tabular-nums text-base font-semibold ${
                        att.scorePercent >= 70
                          ? 'text-[#0e7a48] dark:text-[#6ee7b7]'
                          : att.scorePercent >= 50
                          ? 'text-[#1d5fd6] dark:text-[#7ab0ff]'
                          : 'text-[#c02626] dark:text-[#fca5a5]'
                      }`}
                    >
                      {Math.round(att.scorePercent)}%
                    </span>
                    {matchedExam && (
                      <button
                        type="button"
                        onClick={() => onReviewAttempt(matchedExam, att)}
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-3 rounded-xl bg-[#e8f0fe] dark:bg-[#172a4f] hover:bg-[#dbe7fd] dark:hover:bg-[#1f3766] text-[#164eb5] dark:text-[#93c5fd] text-xs font-semibold transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
                      >
                        <FileCheck2 className="w-3.5 h-3.5" />
                        Review
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onDeleteAttempt(att.id)}
                      aria-label="Delete attempt"
                      className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl text-[#667896] hover:text-[#c02626] hover:bg-[#fdecec] dark:hover:bg-[#33181a] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Study preferences */}
      <section className="rounded-2xl bg-white dark:bg-[#121c30] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none p-5 sm:p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
        <form onSubmit={handleSaveGoal} className="space-y-3">
          <h2 className="font-display text-lg font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
            Daily study target
          </h2>
          <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce]">
            Set how many minutes per day you aim to study during exam season.
          </p>
          <div className="flex items-center gap-2.5 flex-wrap">
            <input
              type="number"
              min={15}
              max={720}
              value={goalInput}
              onChange={(e) => setGoalInput(e.target.value)}
              className="w-28 min-h-[44px] px-3 rounded-xl bg-[#f4f7fc] dark:bg-[#1a2844] text-[#0f1f3d] dark:text-[#edf2fc] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1d5fd6]"
            />
            <span className="text-xs text-[#4b5d7a] dark:text-[#9db0ce]">min / day</span>
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-sm font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
            >
              Save
            </button>
            {goalSaved && (
              <span className="text-xs font-medium text-[#0e7a48] dark:text-[#6ee7b7]">Saved</span>
            )}
          </div>
        </form>

        <div className="space-y-3">
          <h2 className="font-display text-lg font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
            Reading appearance
          </h2>
          <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce]">
            {isSignedIn
              ? 'Synced across devices with your Google account.'
              : 'All progress saves automatically on this device. Optional Google sync is available in the top bar.'}
          </p>
          <button
            type="button"
            onClick={onToggleTheme}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#eef3fb] dark:bg-[#1a2844] hover:bg-[#e5edf9] dark:hover:bg-[#223354] text-[#0f1f3d] dark:text-[#edf2fc] text-sm font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-[#1d5fd6] dark:text-[#7ab0ff]" /> : <Moon className="w-4 h-4 text-[#1d5fd6]" />}
            {theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          </button>
        </div>
      </section>
    </div>
  );
}
