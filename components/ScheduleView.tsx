'use client';

import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Calendar,
  ChevronRight,
  Clock,
  Image as ImageIcon,
  Plus,
  X,
  AlertCircle,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  DEPARTMENT_LABELS,
  TIME_SLOTS,
  TIMETABLE_IMAGE_PATH,
  formatCountdown,
  formatDuration,
  formatShortDate,
  type Department,
} from '@/lib/timetable';
import { computeAttemptStats } from '@/lib/examStats';
import type {
  CourseMaterialRecord,
  CourseRecord,
  ExamAttemptRecord,
  MockExamRecord,
} from '@/lib/types';

interface ScheduleViewProps {
  courses: CourseRecord[];
  materials: CourseMaterialRecord[];
  exams: MockExamRecord[];
  attempts: ExamAttemptRecord[];
  isSignedIn: boolean;
  onOpenCourse: (courseId: string) => void;
  onAddCourse: () => void;
}

const CONFIDENCE_LABEL: Record<CourseRecord['confidence'], string> = {
  unstarted: 'Not started',
  reviewing: 'Reviewing',
  ready: 'Ready',
};

export function ScheduleView({
  courses,
  materials,
  exams,
  attempts,
  isSignedIn,
  onOpenCourse,
  onAddCourse,
}: ScheduleViewProps) {
  const [viewMode, setViewMode] = useState<'agenda' | 'matrix'>('agenda');
  const [deptFilter, setDeptFilter] = useState<Department | 'ALL'>('ALL');
  const [showOriginalImage, setShowOriginalImage] = useState(false);

  const now = useMemo(() => new Date(), []);

  const sortedCourses = useMemo(
    () =>
      [...courses].sort(
        (a, b) => a.examDate.localeCompare(b.examDate) || a.slotKey.localeCompare(b.slotKey)
      ),
    [courses]
  );

  const upcomingCourses = useMemo(
    () => sortedCourses.filter((c) => !formatCountdown(c.examDate, c.slotKey, now).isPast),
    [sortedCourses, now]
  );

  const nextExam = upcomingCourses[0] ?? sortedCourses[0] ?? null;

  const groupedByDate = useMemo(() => {
    const map = new Map<string, { examDate: string; dayLabel: string; courses: CourseRecord[] }>();
    for (const c of sortedCourses) {
      if (!map.has(c.examDate)) {
        map.set(c.examDate, { examDate: c.examDate, dayLabel: c.dayLabel, courses: [] });
      }
      map.get(c.examDate)!.courses.push(c);
    }
    return Array.from(map.values());
  }, [sortedCourses]);

  const doubleExamDateSet = useMemo(() => {
    const s = new Set<string>();
    for (const group of groupedByDate) {
      if (group.courses.length >= 2) s.add(group.examDate);
    }
    return s;
  }, [groupedByDate]);

  const filteredGroups = useMemo(() => {
    if (deptFilter === 'ALL') return groupedByDate;
    return groupedByDate
      .map((g) => ({
        ...g,
        courses: g.courses.filter((c) => c.department === deptFilter),
      }))
      .filter((g) => g.courses.length > 0);
  }, [groupedByDate, deptFilter]);

  const departmentsPresent = useMemo(() => {
    const set = new Set<Department>();
    courses.forEach((c) => set.add(c.department));
    return Array.from(set);
  }, [courses]);

  const courseStats = useMemo(() => {
    const stats = new Map<
      string,
      { matCount: number; examCount: number; attemptCount: number; bestScore: number | null }
    >();
    for (const c of courses) {
      const matCount = materials.filter((m) => m.courseId === c.id).length;
      const examCount = exams.filter((e) => e.courseId === c.id).length;
      const courseAttempts = attempts.filter((a) => a.courseId === c.id);
      const attemptStats = computeAttemptStats(courseAttempts);
      stats.set(c.id, {
        matCount,
        examCount,
        attemptCount: attemptStats.count,
        bestScore: attemptStats.bestPercent,
      });
    }
    return stats;
  }, [courses, materials, exams, attempts]);

  const nextCountdown = nextExam ? formatCountdown(nextExam.examDate, nextExam.slotKey, now) : null;
  const nextStats = nextExam ? courseStats.get(nextExam.id) : null;

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Hero Spotlight: Next Exam — 80% solid primary blue + 20% subtle gradient */}
      <motion.section
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="overflow-hidden rounded-3xl bg-blue-depth text-white p-5 sm:p-7 lg:p-8 shadow-[0_6px_24px_rgba(29,95,214,0.18)] dark:shadow-none"
      >
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-5 lg:gap-6 min-w-0">
          <div className="max-w-2xl min-w-0">
            <p className="text-xs sm:text-sm text-white/80 font-medium">
              {nextExam && !nextCountdown?.isPast ? 'Next exam on your timetable' : 'Your exam timetable'}
              {nextExam && (
                <>
                  <span className="mx-2 opacity-60">·</span>
                  <span>{DEPARTMENT_LABELS[nextExam.department]}</span>
                </>
              )}
            </p>
            {nextExam ? (
              <>
                <h1 className="mt-2 font-display text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight text-balance">
                  {nextExam.code}
                  {nextExam.title ? (
                    <span className="block text-xl sm:text-2xl lg:text-3xl font-medium text-white/90 mt-1">
                      {nextExam.title}
                    </span>
                  ) : null}
                </h1>
                <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-white/85 tabular-nums">
                  <span>{nextExam.dayLabel}</span>
                  <span aria-hidden="true" className="opacity-50">·</span>
                  <span>{nextExam.timeSlot}</span>
                  <span aria-hidden="true" className="opacity-50">·</span>
                  <span>{formatDuration(nextExam.durationMinutes)}</span>
                </div>
                <p className="mt-2 text-xs sm:text-sm text-white/75 tabular-nums">
                  {nextStats ? (
                    <>
                      {nextStats.matCount} {nextStats.matCount === 1 ? 'material' : 'materials'}
                      <span className="mx-2 opacity-60">·</span>
                      {nextStats.examCount} {nextStats.examCount === 1 ? 'mock exam' : 'mock exams'}
                      {nextStats.attemptCount > 0 && (
                        <>
                          <span className="mx-2 opacity-60">·</span>
                          {nextStats.attemptCount} {nextStats.attemptCount === 1 ? 'try' : 'tries'}
                        </>
                      )}
                      {nextStats.bestScore !== null && (
                        <>
                          <span className="mx-2 opacity-60">·</span>
                          Best {nextStats.bestScore}%
                        </>
                      )}
                    </>
                  ) : null}
                </p>
              </>
            ) : (
              <h1 className="mt-2 font-display text-3xl font-semibold">No exams scheduled yet</h1>
            )}
          </div>

          <div className="flex flex-col lg:items-end gap-3 w-full lg:w-auto lg:shrink-0 min-w-0">
            {nextCountdown && (
              <div className="text-left lg:text-right">
                <p className="tabular-nums text-2xl sm:text-3xl font-semibold tracking-tight text-white">
                  {nextCountdown.label}
                </p>
                <p className="text-xs text-white/75">
                  {doubleExamDateSet.has(nextExam?.examDate || '')
                    ? 'Double-exam day — plan revision early'
                    : isSignedIn
                    ? 'Synced to your study account'
                    : 'Saved on this device · Guides & mocks ready'}
                </p>
              </div>
            )}
            <div className="flex flex-col sm:flex-row sm:flex-wrap lg:justify-end gap-2.5 w-full lg:w-auto min-w-0">
              {nextExam && (
                <button
                  type="button"
                  onClick={() => onOpenCourse(nextExam.id)}
                  className="inline-flex items-center justify-center gap-2 min-h-[44px] w-full sm:w-auto px-5 py-2.5 rounded-xl bg-white text-[#1d5fd6] hover:bg-[#edf3ff] text-sm font-semibold transition-colors whitespace-nowrap min-w-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
                >
                  Open {nextExam.code}
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setShowOriginalImage(true)}
                className="inline-flex items-center justify-center gap-2 min-h-[44px] w-full sm:w-auto px-4 py-2.5 rounded-xl bg-white/15 text-white hover:bg-white/25 text-sm font-medium transition-colors whitespace-nowrap min-w-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/80"
              >
                <ImageIcon className="w-4 h-4 shrink-0" />
                Timetable image
              </button>
            </div>
          </div>
        </div>
      </motion.section>

      {/* 4-column Summary Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4" aria-label="Exam overview">
        <div className="rounded-2xl bg-white dark:bg-[#121c30] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none p-4 sm:p-5">
          <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce]">Exams remaining</p>
          <p className="mt-1 tabular-nums text-2xl font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
            {upcomingCourses.length}
          </p>
          <p className="mt-0.5 text-xs text-[#667896] dark:text-[#7d93b5] tabular-nums">
            of {courses.length} total courses
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#121c30] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none p-4 sm:p-5">
          <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce]">Double-exam days</p>
          <p className="mt-1 tabular-nums text-2xl font-semibold text-[#b45309] dark:text-[#fcd34d]">
            {doubleExamDateSet.size}
          </p>
          <p className="mt-0.5 text-xs text-[#667896] dark:text-[#7d93b5]">
            14 Jan &amp; 20 Jan
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#121c30] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none p-4 sm:p-5">
          <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce]">Course materials</p>
          <p className="mt-1 tabular-nums text-2xl font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
            {materials.length}
          </p>
          <p className="mt-0.5 text-xs text-[#667896] dark:text-[#7d93b5]">
            ready to study
          </p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-[#121c30] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none p-4 sm:p-5">
          <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce]">Mock exams</p>
          <p className="mt-1 tabular-nums text-2xl font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
            {exams.length}
          </p>
          <p className="mt-0.5 text-xs text-[#667896] dark:text-[#7d93b5] tabular-nums">
            {attempts.length} {attempts.length === 1 ? 'attempt' : 'attempts'} logged
          </p>
        </div>
      </section>

      {/* Toolbar: View switcher + Department filters + Add exam */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
              Exam timetable
            </h2>
            <span className="text-xs text-[#4b5d7a] dark:text-[#9db0ce] tabular-nums">
              Jan 2027
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <div className="inline-flex items-center p-1 rounded-xl bg-[#eef3fb] dark:bg-[#1a2844]">
              <button
                type="button"
                onClick={() => setViewMode('agenda')}
                className={`min-h-[36px] px-3.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6] ${
                  viewMode === 'agenda'
                    ? 'bg-white dark:bg-[#223354] text-[#0f1f3d] dark:text-[#edf2fc] shadow-[0_1px_2px_rgba(15,31,61,0.06)] dark:shadow-none'
                    : 'text-[#4b5d7a] dark:text-[#9db0ce]'
                }`}
              >
                Agenda
              </button>
              <button
                type="button"
                onClick={() => setViewMode('matrix')}
                className={`min-h-[36px] px-3.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6] ${
                  viewMode === 'matrix'
                    ? 'bg-white dark:bg-[#223354] text-[#0f1f3d] dark:text-[#edf2fc] shadow-[0_1px_2px_rgba(15,31,61,0.06)] dark:shadow-none'
                    : 'text-[#4b5d7a] dark:text-[#9db0ce]'
                }`}
              >
                Matrix
              </button>
            </div>

            <button
              type="button"
              onClick={onAddCourse}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl bg-white dark:bg-[#121c30] hover:bg-[#e5edf9] dark:hover:bg-[#223354] text-[#0f1f3d] dark:text-[#edf2fc] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
            >
              <Plus className="w-3.5 h-3.5 text-[#1d5fd6] dark:text-[#7ab0ff]" />
              Add exam
            </button>
          </div>
        </div>

        {/* Interactive department filter row */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1">
          <button
            type="button"
            onClick={() => setDeptFilter('ALL')}
            className={`min-h-[38px] px-3.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6] tabular-nums ${
              deptFilter === 'ALL'
                ? 'bg-[#1d5fd6] text-white'
                : 'bg-white dark:bg-[#121c30] text-[#4b5d7a] dark:text-[#9db0ce] hover:bg-[#e5edf9] dark:hover:bg-[#223354] hover:text-[#0f1f3d] dark:hover:text-[#edf2fc] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none'
            }`}
          >
            All ({courses.length})
          </button>
          {departmentsPresent.map((dept) => {
            const count = courses.filter((c) => c.department === dept).length;
            const active = deptFilter === dept;
            return (
              <button
                key={dept}
                type="button"
                onClick={() => setDeptFilter(dept)}
                className={`min-h-[38px] px-3.5 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6] tabular-nums ${
                  active
                    ? 'bg-[#1d5fd6] text-white'
                    : 'bg-white dark:bg-[#121c30] text-[#4b5d7a] dark:text-[#9db0ce] hover:bg-[#e5edf9] dark:hover:bg-[#223354] hover:text-[#0f1f3d] dark:hover:text-[#edf2fc] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none'
                }`}
              >
                {dept} ({count})
              </button>
            );
          })}
        </div>

        {/* Agenda View */}
        {viewMode === 'agenda' ? (
          <div className="space-y-3">
            {filteredGroups.map((group) => {
              const isDouble = doubleExamDateSet.has(group.examDate) && group.courses.length >= 2;
              return (
                <div
                  key={group.examDate}
                  className="rounded-2xl bg-white dark:bg-[#121c30] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none overflow-hidden"
                >
                  <div className="px-4 py-2.5 bg-[#eef3fb] dark:bg-[#1a2844] flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
                      <Calendar className="w-3.5 h-3.5 text-[#1d5fd6] dark:text-[#7ab0ff] shrink-0" />
                      <span>{group.dayLabel}</span>
                    </div>
                    {isDouble && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#fef3c7] dark:bg-[#3a2f15] text-xs font-medium text-[#b45309] dark:text-[#fcd34d] whitespace-nowrap shrink-0">
                        <AlertCircle className="w-3.5 h-3.5" />
                        2 exams
                      </span>
                    )}
                  </div>

                  <div className="space-y-px bg-[#f4f7fc] dark:bg-[#0c1322]">
                    {group.courses.map((course) => {
                      const cd = formatCountdown(course.examDate, course.slotKey, now);
                      const stats = courseStats.get(course.id) ?? {
                        matCount: 0,
                        examCount: 0,
                        attemptCount: 0,
                        bestScore: null,
                      };
                      return (
                        <button
                          key={course.id}
                          type="button"
                          onClick={() => onOpenCourse(course.id)}
                          className="w-full min-h-[68px] px-4 py-3.5 flex items-center justify-between gap-4 text-left bg-white dark:bg-[#121c30] hover:bg-[#e5edf9]/50 dark:hover:bg-[#1a2844]/70 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#1d5fd6]"
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                              <span className="text-base font-semibold text-[#1d5fd6] dark:text-[#7ab0ff] tabular-nums">
                                {course.code}
                              </span>
                              <span className="text-sm font-medium text-[#0f1f3d] dark:text-[#edf2fc] truncate">
                                {course.title || DEPARTMENT_LABELS[course.department]}
                              </span>
                            </div>
                            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#4b5d7a] dark:text-[#9db0ce] tabular-nums">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {course.timeSlot}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>
                                {stats.matCount} {stats.matCount === 1 ? 'material' : 'materials'}
                              </span>
                              <span aria-hidden="true">·</span>
                              <span>
                                {stats.examCount} {stats.examCount === 1 ? 'mock' : 'mocks'}
                              </span>
                              {stats.attemptCount > 0 ? (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="font-medium text-[#1d5fd6] dark:text-[#7ab0ff]">
                                    {stats.attemptCount} {stats.attemptCount === 1 ? 'try' : 'tries'}
                                    {stats.bestScore !== null ? ` · Best ${stats.bestScore}%` : ''}
                                  </span>
                                </>
                              ) : (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span>{CONFIDENCE_LABEL[course.confidence]}</span>
                                </>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span
                              className={`text-xs tabular-nums font-medium whitespace-nowrap ${
                                cd.isPast
                                  ? 'text-[#667896] dark:text-[#7d93b5]'
                                  : cd.isUrgent
                                  ? 'text-[#c02626] dark:text-[#fca5a5]'
                                  : 'text-[#1d5fd6] dark:text-[#7ab0ff]'
                              }`}
                            >
                              {cd.label}
                            </span>
                            <ChevronRight className="w-4 h-4 text-[#667896] dark:text-[#7d93b5]" />
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* Matrix View — borderless primary-blue digital timetable */
          <div className="rounded-2xl bg-white dark:bg-[#121c30] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-sm">
                <thead>
                  <tr className="bg-[#1d5fd6] text-white">
                    <th className="sticky left-0 z-10 bg-[#1d5fd6] text-left font-semibold px-4 py-3 whitespace-nowrap min-w-[190px]">
                      Date
                    </th>
                    {TIME_SLOTS.map((slot) => (
                      <th
                        key={slot.key}
                        className="text-left font-semibold px-3 py-3 whitespace-nowrap text-xs tabular-nums"
                      >
                        {slot.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {filteredGroups.map((group, rowIdx) => {
                    const isDouble = doubleExamDateSet.has(group.examDate);
                    const rowBg =
                      rowIdx % 2 === 1
                        ? 'bg-[#f4f7fc]/65 dark:bg-[#1a2844]/40'
                        : 'bg-white dark:bg-[#121c30]';
                    const stickyBg =
                      rowIdx % 2 === 1
                        ? 'bg-[#f8fafe] dark:bg-[#16233c]'
                        : 'bg-white dark:bg-[#121c30]';
                    return (
                      <tr
                        key={group.examDate}
                        className={`${rowBg} hover:bg-[#e5edf9]/60 dark:hover:bg-[#223354]/60 transition-colors`}
                      >
                        <td className={`sticky left-0 z-10 ${stickyBg} px-4 py-3 align-top`}>
                          <div className="font-semibold text-[#0f1f3d] dark:text-[#edf2fc] text-xs sm:text-sm whitespace-nowrap tabular-nums">
                            {formatShortDate(group.examDate)}, 2027
                          </div>
                          {isDouble && (
                            <span className="text-[11px] font-medium text-[#b45309] dark:text-[#fcd34d]">
                              Double exam day
                            </span>
                          )}
                        </td>
                        {TIME_SLOTS.map((slot) => {
                          const cellCourses = group.courses.filter((c) => c.slotKey === slot.key);
                          return (
                            <td key={slot.key} className="px-2.5 py-2.5 align-top min-w-[125px]">
                              {cellCourses.length > 0 ? (
                                <div className="space-y-1.5">
                                  {cellCourses.map((c) => {
                                    const st = courseStats.get(c.id);
                                    return (
                                      <button
                                        key={c.id}
                                        type="button"
                                        onClick={() => onOpenCourse(c.id)}
                                        className="w-full min-h-[44px] text-left rounded-xl px-2.5 py-2 bg-[#e8f0fe] dark:bg-[#172a4f] hover:bg-[#d6e4fd] dark:hover:bg-[#223354] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
                                      >
                                        <span className="block text-xs font-semibold text-[#1d5fd6] dark:text-[#7ab0ff] tabular-nums">
                                          {c.code}
                                        </span>
                                        <span className="block text-[11px] text-[#4b5d7a] dark:text-[#9db0ce] truncate tabular-nums">
                                          {st
                                            ? st.bestScore !== null
                                              ? `${st.attemptCount} ${st.attemptCount === 1 ? 'try' : 'tries'} · ${st.bestScore}%`
                                              : `${st.matCount} mat · ${st.examCount} mock`
                                            : ''}
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              ) : (
                                <span className="block h-10" aria-hidden="true" />
                              )}
                            </td>
                          );
                        })}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      {/* Original Timetable Reference Modal */}
      {showOriginalImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0c1322]/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Original exam timetable"
        >
          <div className="w-full max-w-4xl max-h-[90dvh] bg-white dark:bg-[#121c30] rounded-3xl overflow-hidden flex flex-col shadow-[0_20px_50px_rgba(15,31,61,0.22)] dark:shadow-none">
            <div className="px-5 py-4 bg-[#eef3fb] dark:bg-[#1a2844] flex items-center justify-between gap-4 shrink-0">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
                  Original exam timetable
                </h3>
                <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce] tabular-nums">
                  11 courses across 9 exam dates · January 2027
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowOriginalImage(false)}
                aria-label="Close timetable image"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#4b5d7a] dark:text-[#9db0ce] hover:bg-white/70 dark:hover:bg-[#223354] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-3 sm:p-4 overflow-auto flex-1 bg-[#f4f7fc] dark:bg-[#0c1322]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={TIMETABLE_IMAGE_PATH}
                alt="Exam timetable showing 11 courses from Thursday 7 January 2027 through Thursday 28 January 2027"
                referrerPolicy="no-referrer"
                className="w-full h-auto rounded-xl"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
