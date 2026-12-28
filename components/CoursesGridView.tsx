'use client';

import React, { useMemo, useState } from 'react';
import { ChevronRight, Plus, Search } from 'lucide-react';
import { DEPARTMENT_LABELS, formatCountdown, formatDuration } from '@/lib/timetable';
import { computeAttemptStats } from '@/lib/examStats';
import type {
  CourseMaterialRecord,
  CourseRecord,
  ExamAttemptRecord,
  FlashcardDeckRecord,
  MockExamRecord,
} from '@/lib/types';

interface CoursesGridViewProps {
  courses: CourseRecord[];
  materials: CourseMaterialRecord[];
  decks: FlashcardDeckRecord[];
  exams: MockExamRecord[];
  attempts: ExamAttemptRecord[];
  onOpenCourse: (courseId: string) => void;
  onAddCourse: () => void;
}

const CONFIDENCE_TEXT: Record<CourseRecord['confidence'], string> = {
  unstarted: 'Not started',
  reviewing: 'Reviewing',
  ready: 'Ready',
};

export function CoursesGridView({
  courses,
  materials,
  decks,
  exams,
  attempts,
  onOpenCourse,
  onAddCourse,
}: CoursesGridViewProps) {
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<'date' | 'code' | 'readiness'>('date');

  const now = useMemo(() => new Date(), []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = courses.filter((c) => {
      if (!q) return true;
      return (
        c.code.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        DEPARTMENT_LABELS[c.department].toLowerCase().includes(q)
      );
    });

    const rank: Record<CourseRecord['confidence'], number> = {
      unstarted: 0,
      reviewing: 1,
      ready: 2,
    };

    return list.sort((a, b) => {
      if (sortBy === 'code') return a.code.localeCompare(b.code);
      if (sortBy === 'readiness') return rank[a.confidence] - rank[b.confidence];
      return a.examDate.localeCompare(b.examDate) || a.slotKey.localeCompare(b.slotKey);
    });
  }, [courses, search, sortBy]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
            Courses
          </h1>
          <p className="text-sm text-[#4b5d7a] dark:text-[#9db0ce] mt-1">
            Review study guides, flashcards, and 100-question mock exams for each course.
          </p>
        </div>

        <button
          type="button"
          onClick={onAddCourse}
          className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
        >
          <Plus className="w-4 h-4" />
          Add course
        </button>
      </div>

      {/* Search & sort bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#667896] dark:text-[#7d93b5] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter by code, title, or department..."
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl bg-white dark:bg-[#121c30] text-[#0f1f3d] dark:text-[#edf2fc] placeholder:text-[#667896] dark:placeholder:text-[#7d93b5] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none text-sm focus:outline-none focus:ring-2 focus:ring-[#1d5fd6]"
          />
        </div>
        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as 'date' | 'code' | 'readiness')}
          aria-label="Sort courses"
          className="min-h-[44px] px-3.5 rounded-xl bg-white dark:bg-[#121c30] text-[#0f1f3d] dark:text-[#edf2fc] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none text-sm focus:outline-none focus:ring-2 focus:ring-[#1d5fd6]"
        >
          <option value="date">Sort by exam date</option>
          <option value="code">Sort by course code</option>
          <option value="readiness">Sort by confidence</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl bg-white dark:bg-[#121c30] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none p-10 text-center">
          <p className="text-sm text-[#4b5d7a] dark:text-[#9db0ce]">
            No courses match &ldquo;{search}&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((course) => {
            const cd = formatCountdown(course.examDate, course.slotKey, now);
            const matCount = materials.filter((m) => m.courseId === course.id).length;
            const deckCards = decks
              .filter((d) => d.courseId === course.id)
              .reduce((acc, d) => acc + d.cards.length, 0);
            const examCount = exams.filter((e) => e.courseId === course.id).length;
            const stats = computeAttemptStats(attempts.filter((a) => a.courseId === course.id));

            return (
              <button
                key={course.id}
                type="button"
                onClick={() => onOpenCourse(course.id)}
                className="group text-left rounded-2xl bg-white dark:bg-[#121c30] hover:bg-[#e5edf9]/55 dark:hover:bg-[#1a2844] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none p-5 flex flex-col justify-between gap-4 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <span className="text-lg font-semibold text-[#1d5fd6] dark:text-[#7ab0ff] tabular-nums">
                      {course.code}
                    </span>
                    <span
                      className={`text-xs tabular-nums font-medium ${
                        cd.isUrgent && !cd.isPast
                          ? 'text-[#c02626] dark:text-[#fca5a5]'
                          : 'text-[#4b5d7a] dark:text-[#9db0ce]'
                      }`}
                    >
                      {cd.label}
                    </span>
                  </div>
                  <p className="mt-1 text-sm font-medium text-[#0f1f3d] dark:text-[#edf2fc] line-clamp-1">
                    {course.title || DEPARTMENT_LABELS[course.department]}
                  </p>
                  <p className="mt-1 text-xs tabular-nums text-[#667896] dark:text-[#7d93b5]">
                    {course.dayLabel} · {formatDuration(course.durationMinutes)}
                  </p>
                </div>

                <div className="rounded-xl bg-[#eef3fb] dark:bg-[#1a2844] px-3 py-2 flex items-center justify-between gap-2 text-xs text-[#4b5d7a] dark:text-[#9db0ce] tabular-nums">
                  <span className="truncate">
                    {stats.count > 0
                      ? `${stats.count} ${stats.count === 1 ? 'try' : 'tries'} · Best ${stats.bestPercent}% · Last ${stats.lastPercent}%`
                      : `${matCount} mat · ${deckCards} cards · ${examCount} mocks · ${CONFIDENCE_TEXT[course.confidence]}`}
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#1d5fd6] dark:text-[#7ab0ff] shrink-0 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
