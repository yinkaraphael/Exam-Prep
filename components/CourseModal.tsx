'use client';

import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import {
  TIME_SLOTS,
  detectDepartment,
  type Department,
  type SlotKey,
} from '@/lib/timetable';
import type { CourseRecord } from '@/lib/types';

interface CourseModalProps {
  course: CourseRecord | null; // null = create mode
  onClose: () => void;
  onSave: (data: {
    code: string;
    title: string;
    department: Department;
    examDate: string;
    dayLabel: string;
    timeSlot: string;
    slotKey: SlotKey;
    durationMinutes: number;
    venue: string;
  }) => Promise<void>;
}

const DEPARTMENTS: Department[] = ['GES', 'PSY', 'POS', 'SOC', 'FSS', 'OTHER'];

function formatLongDay(isoDate: string): string {
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}

export function CourseModal({ course, onClose, onSave }: CourseModalProps) {
  const [code, setCode] = useState(course?.code ?? '');
  const [title, setTitle] = useState(course?.title ?? '');
  const [department, setDepartment] = useState<Department>(course?.department ?? 'PSY');
  const [examDate, setExamDate] = useState(course?.examDate ?? '2027-01-29');
  const [slotKey, setSlotKey] = useState<SlotKey>(course?.slotKey ?? 'slot1');
  const [venue, setVenue] = useState(course?.venue ?? '');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedSlot = useMemo(
    () => TIME_SLOTS.find((s) => s.key === slotKey) ?? TIME_SLOTS[0],
    [slotKey]
  );

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const trimmedCode = code.trim().toUpperCase();
    if (!trimmedCode || trimmedCode.length < 2) {
      setError('Please enter a valid course code (e.g. PSY292).');
      return;
    }
    if (!/^[A-Za-z0-9\- ]+$/.test(trimmedCode)) {
      setError('Course code can only include letters, numbers, spaces, and hyphens.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(examDate)) {
      setError('Please choose a valid exam date.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        code: trimmedCode,
        title: title.trim(),
        department,
        examDate,
        dayLabel: formatLongDay(examDate),
        timeSlot: selectedSlot.label,
        slotKey: selectedSlot.key,
        durationMinutes: selectedSlot.durationMinutes,
        venue: venue.trim(),
      });
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save course.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#0c1322]/60 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={course ? `Edit ${course.code}` : 'Add exam'}
    >
      <div className="w-full sm:max-w-lg max-h-[92dvh] overflow-y-auto bg-white dark:bg-[#121c30] rounded-t-3xl sm:rounded-3xl shadow-[0_20px_50px_rgba(15,31,61,0.22)] dark:shadow-none">
        <div className="w-10 h-1.5 bg-[#d6e4fd] dark:bg-[#223354] rounded-full mx-auto mt-2.5 sm:hidden" />
        <div className="px-5 py-4 bg-[#eef3fb] dark:bg-[#1a2844] flex items-center justify-between">
          <h2 className="font-display text-xl font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
            {course ? `Edit ${course.code}` : 'Add exam to timetable'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-[#4b5d7a] dark:text-[#9db0ce] hover:bg-white/70 dark:hover:bg-[#223354] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="rounded-xl bg-[#fdecec] dark:bg-[#33181a] px-3.5 py-2.5 text-sm text-[#c02626] dark:text-[#fca5a5]">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block">
              <span className="text-xs font-medium text-[#4b5d7a] dark:text-[#9db0ce]">
                Course code
              </span>
              <input
                type="text"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  if (!course) setDepartment(detectDepartment(e.target.value));
                }}
                placeholder="e.g. PSY292"
                maxLength={24}
                required
                className="mt-1 w-full min-h-[44px] px-3.5 rounded-xl bg-[#f4f7fc] dark:bg-[#1a2844] text-[#0f1f3d] dark:text-[#edf2fc] placeholder:text-[#667896] dark:placeholder:text-[#7d93b5] text-sm uppercase tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1d5fd6]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-[#4b5d7a] dark:text-[#9db0ce]">
                Department
              </span>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value as Department)}
                className="mt-1 w-full min-h-[44px] px-3.5 rounded-xl bg-[#f4f7fc] dark:bg-[#1a2844] text-[#0f1f3d] dark:text-[#edf2fc] text-sm focus:outline-none focus:ring-2 focus:ring-[#1d5fd6]"
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-medium text-[#4b5d7a] dark:text-[#9db0ce]">
              Course title (optional)
            </span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Experimental Psychology"
              maxLength={160}
              className="mt-1 w-full min-h-[44px] px-3.5 rounded-xl bg-[#f4f7fc] dark:bg-[#1a2844] text-[#0f1f3d] dark:text-[#edf2fc] placeholder:text-[#667896] dark:placeholder:text-[#7d93b5] text-sm focus:outline-none focus:ring-2 focus:ring-[#1d5fd6]"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <label className="block">
              <span className="text-xs font-medium text-[#4b5d7a] dark:text-[#9db0ce]">
                Exam date
              </span>
              <input
                type="date"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                required
                className="mt-1 w-full min-h-[44px] px-3.5 rounded-xl bg-[#f4f7fc] dark:bg-[#1a2844] text-[#0f1f3d] dark:text-[#edf2fc] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1d5fd6]"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-[#4b5d7a] dark:text-[#9db0ce]">
                Time slot
              </span>
              <select
                value={slotKey}
                onChange={(e) => setSlotKey(e.target.value as SlotKey)}
                className="mt-1 w-full min-h-[44px] px-3.5 rounded-xl bg-[#f4f7fc] dark:bg-[#1a2844] text-[#0f1f3d] dark:text-[#edf2fc] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1d5fd6]"
              >
                {TIME_SLOTS.map((slot) => (
                  <option key={slot.key} value={slot.key}>
                    {slot.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block">
            <span className="text-xs font-medium text-[#4b5d7a] dark:text-[#9db0ce]">
              Hall / Venue (optional)
            </span>
            <input
              type="text"
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="e.g. Faculty Lecture Theatre"
              maxLength={120}
              className="mt-1 w-full min-h-[44px] px-3.5 rounded-xl bg-[#f4f7fc] dark:bg-[#1a2844] text-[#0f1f3d] dark:text-[#edf2fc] placeholder:text-[#667896] dark:placeholder:text-[#7d93b5] text-sm focus:outline-none focus:ring-2 focus:ring-[#1d5fd6]"
            />
          </label>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[44px] px-4 rounded-xl bg-[#eef3fb] dark:bg-[#1a2844] hover:bg-[#e5edf9] dark:hover:bg-[#223354] text-[#0f1f3d] dark:text-[#edf2fc] text-sm font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] px-5 rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
            >
              {saving ? 'Saving...' : course ? 'Save changes' : 'Add exam'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
