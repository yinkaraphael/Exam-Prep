'use client';

import React, { useMemo, useRef, useState } from 'react';
import {
  FileCheck2,
  FileText,
  FileUp,
  Loader2,
  Play,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { DEPARTMENT_LABELS } from '@/lib/timetable';
import { formatBytes } from '@/lib/validation';
import { computeAttemptStats, formatDelta, sortAttemptsNewestFirst } from '@/lib/examStats';
import type {
  CourseMaterialRecord,
  CourseRecord,
  ExamAttemptRecord,
  MockExamRecord,
  MockQuestion,
} from '@/lib/types';
import type { QuestionType } from '@/lib/timetable';

interface MockExamsViewProps {
  courses: CourseRecord[];
  materials: CourseMaterialRecord[];
  exams: MockExamRecord[];
  attempts: ExamAttemptRecord[];
  initialCourseId?: string | null;
  onSaveExam: (input: {
    courseId: string;
    courseCode: string;
    title: string;
    sourceFileName: string;
    instructions: string;
    durationMinutes: number;
    questionTypes: QuestionType[];
    questions: MockQuestion[];
  }) => Promise<MockExamRecord>;
  onStartExam: (exam: MockExamRecord, mode: 'exam' | 'practice') => void;
  onReviewAttempt: (exam: MockExamRecord, attempt: ExamAttemptRecord) => void;
  onDeleteExam: (examId: string) => Promise<void>;
}

export function MockExamsView({
  courses,
  materials,
  exams,
  attempts,
  initialCourseId,
  onSaveExam,
  onStartExam,
  onReviewAttempt,
  onDeleteExam,
}: MockExamsViewProps) {
  const [selectedCourseId, setSelectedCourseId] = useState<string>(
    initialCourseId || courses[0]?.id || ''
  );
  const [inputMode, setInputMode] = useState<'file' | 'paste'>('file');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [rawText, setRawText] = useState('');
  const [examTitle, setExamTitle] = useState('');
  const [durationMinutes, setDurationMinutes] = useState('');
  const [maxQuestions, setMaxQuestions] = useState('40');
  const [useMaterialContext, setUseMaterialContext] = useState(true);
  const [converting, setConverting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filterCourseId, setFilterCourseId] = useState<string>('ALL');
  const [justConverted, setJustConverted] = useState<MockExamRecord | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const selectedCourse = useMemo(
    () => courses.find((c) => c.id === selectedCourseId) ?? courses[0] ?? null,
    [courses, selectedCourseId]
  );

  const courseMaterials = useMemo(
    () => materials.filter((m) => m.courseId === selectedCourse?.id),
    [materials, selectedCourse?.id]
  );

  const prebuiltPdfMaterial = useMemo(
    () => courseMaterials.find((m) => Boolean(m.pdfUrl)) ?? null,
    [courseMaterials]
  );

  const filteredExams = useMemo(() => {
    const list =
      filterCourseId === 'ALL' ? exams : exams.filter((e) => e.courseId === filterCourseId);
    return [...list].sort((a, b) => {
      if (Boolean(a.isPrebuilt) !== Boolean(b.isPrebuilt)) {
        return a.isPrebuilt ? -1 : 1;
      }
      return a.courseCode.localeCompare(b.courseCode);
    });
  }, [exams, filterCourseId]);

  const runConversion = async (mode: 'file' | 'paste', fileToUse: File | null, textToUse: string) => {
    if (!selectedCourse) {
      setError('Please select a course first.');
      return;
    }
    setError(null);
    setJustConverted(null);

    if (mode === 'file' && !fileToUse) {
      setError('Please choose a .doc, .docx, .pdf, .txt, or image file to convert.');
      return;
    }
    if (mode === 'paste' && !textToUse.trim()) {
      setError('Please paste exam questions or study text.');
      return;
    }

    setConverting(true);
    try {
      const fd = new FormData();
      fd.append('courseCode', selectedCourse.code);
      fd.append('courseTitle', selectedCourse.title);
      if (examTitle.trim()) fd.append('examTitle', examTitle.trim());
      if (durationMinutes.trim()) fd.append('durationMinutes', durationMinutes.trim());
      fd.append('maxQuestions', maxQuestions);

      if (useMaterialContext && courseMaterials.length > 0) {
        const ctx = courseMaterials
          .map((m) => `${m.title}\n${m.summaryMarkdown}`)
          .join('\n\n')
          .slice(0, 10000);
        fd.append('materialContext', ctx);
      }

      if (mode === 'file' && fileToUse) {
        fd.append('file', fileToUse);
      } else {
        fd.append('rawText', textToUse.trim());
      }

      const res = await fetch('/api/exams/convert', {
        method: 'POST',
        body: fd,
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(
          'Converting custom exam documents requires the server version of the app. All 11 built-in 100-question mock exams work right here.'
        );
      }
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Could not convert this document.');
      }

      const saved = await onSaveExam({
        courseId: selectedCourse.id,
        courseCode: selectedCourse.code,
        title: data.title,
        sourceFileName: data.sourceFileName,
        instructions: data.instructions,
        durationMinutes: data.durationMinutes,
        questionTypes: data.questionTypes,
        questions: data.questions,
      });

      setJustConverted(saved);
      setSelectedFile(null);
      setRawText('');
      setExamTitle('');
      setDurationMinutes('');
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to convert file.');
    } finally {
      setConverting(false);
    }
  };

  const handleConvert = async (e: React.FormEvent) => {
    e.preventDefault();
    await runConversion(inputMode, selectedFile, rawText);
  };

  const handleUsePrebuiltPdf = async () => {
    if (!prebuiltPdfMaterial?.pdfUrl || !selectedCourse || converting) return;
    setError(null);
    setConverting(true);
    try {
      const response = await fetch(prebuiltPdfMaterial.pdfUrl);
      if (!response.ok) {
        throw new Error('Could not load the bundled study guide PDF.');
      }
      const blob = await response.blob();
      const file = new File([blob], prebuiltPdfMaterial.fileName, {
        type: 'application/pdf',
      });
      setSelectedFile(file);
      setConverting(false);
      await runConversion('file', file, '');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load study guide PDF.');
      setConverting(false);
    }
  };

  return (
    <div className="space-y-6 md:space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
          Mock exams
        </h1>
        <p className="text-sm text-[#4b5d7a] dark:text-[#9db0ce] mt-1">
          Every attempt shuffles question order with answers locked until submission. Review completed attempts anytime.
        </p>
      </div>

      {/* Converter Panel */}
      <form
        onSubmit={handleConvert}
        className="rounded-3xl bg-white dark:bg-[#121c30] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none p-5 sm:p-6 space-y-5"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <FileUp className="w-5 h-5 text-[#1d5fd6] dark:text-[#7ab0ff] shrink-0" />
            <h2 className="font-display text-xl font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
              Convert document to mock exam
            </h2>
          </div>

          <div className="inline-flex p-1 rounded-xl bg-[#eef3fb] dark:bg-[#1a2844] self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setInputMode('file')}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-medium cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6] ${
                inputMode === 'file'
                  ? 'bg-white dark:bg-[#223354] text-[#0f1f3d] dark:text-[#edf2fc] shadow-[0_1px_2px_rgba(15,31,61,0.06)] dark:shadow-none'
                  : 'text-[#4b5d7a] dark:text-[#9db0ce]'
              }`}
            >
              Upload file
            </button>
            <button
              type="button"
              onClick={() => setInputMode('paste')}
              className={`min-h-[34px] px-3 rounded-lg text-xs font-medium cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6] ${
                inputMode === 'paste'
                  ? 'bg-white dark:bg-[#223354] text-[#0f1f3d] dark:text-[#edf2fc] shadow-[0_1px_2px_rgba(15,31,61,0.06)] dark:shadow-none'
                  : 'text-[#4b5d7a] dark:text-[#9db0ce]'
              }`}
            >
              Paste questions
            </button>
          </div>
        </div>

        {error && (
          <div className="rounded-xl bg-[#fdecec] dark:bg-[#33181a] px-3.5 py-2.5 text-sm text-[#c02626] dark:text-[#fca5a5]">
            {error}
          </div>
        )}

        {justConverted && (
          <div className="rounded-2xl bg-[#e8f0fe] dark:bg-[#172a4f] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#1d5fd6] dark:text-[#7ab0ff]">
                Ready: {justConverted.title}
              </p>
              <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce] tabular-nums">
                {justConverted.courseCode} · {justConverted.totalQuestions} questions · {justConverted.durationMinutes} min
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0 flex-wrap">
              <button
                type="button"
                onClick={() => onStartExam(justConverted, 'practice')}
                className="min-h-[40px] px-3.5 rounded-xl bg-white dark:bg-[#223354] text-[#1d5fd6] dark:text-[#7ab0ff] text-xs font-medium cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
              >
                Practice
              </button>
              <button
                type="button"
                onClick={() => onStartExam(justConverted, 'exam')}
                className="min-h-[40px] px-4 rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-xs font-medium cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
              >
                Start timed exam
              </button>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          <label className="block">
            <span className="text-xs font-medium text-[#4b5d7a] dark:text-[#9db0ce]">Course</span>
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="mt-1 w-full min-h-[44px] px-3 rounded-xl bg-[#f4f7fc] dark:bg-[#1a2844] text-[#0f1f3d] dark:text-[#edf2fc] text-sm focus:outline-none focus:ring-2 focus:ring-[#1d5fd6]"
            >
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.code} — {c.title || DEPARTMENT_LABELS[c.department]}
                </option>
              ))}
            </select>
          </label>

          <label className="block">
            <span className="text-xs font-medium text-[#4b5d7a] dark:text-[#9db0ce]">
              Exam title (optional)
            </span>
            <input
              type="text"
              value={examTitle}
              onChange={(e) => setExamTitle(e.target.value)}
              placeholder="e.g. Past Questions 2024"
              maxLength={200}
              className="mt-1 w-full min-h-[44px] px-3 rounded-xl bg-[#f4f7fc] dark:bg-[#1a2844] text-[#0f1f3d] dark:text-[#edf2fc] placeholder:text-[#667896] dark:placeholder:text-[#7d93b5] text-sm focus:outline-none focus:ring-2 focus:ring-[#1d5fd6]"
            />
          </label>

          <label className="block">
            <span className="text-xs font-medium text-[#4b5d7a] dark:text-[#9db0ce]">
              Time limit (minutes)
            </span>
            <input
              type="number"
              min={5}
              max={300}
              value={durationMinutes}
              onChange={(e) => setDurationMinutes(e.target.value)}
              placeholder="Auto"
              className="mt-1 w-full min-h-[44px] px-3 rounded-xl bg-[#f4f7fc] dark:bg-[#1a2844] text-[#0f1f3d] dark:text-[#edf2fc] placeholder:text-[#667896] dark:placeholder:text-[#7d93b5] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1d5fd6]"
            />
          </label>

          <label className="block">
            <span className="text-xs font-medium text-[#4b5d7a] dark:text-[#9db0ce]">
              Max questions
            </span>
            <select
              value={maxQuestions}
              onChange={(e) => setMaxQuestions(e.target.value)}
              className="mt-1 w-full min-h-[44px] px-3 rounded-xl bg-[#f4f7fc] dark:bg-[#1a2844] text-[#0f1f3d] dark:text-[#edf2fc] text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#1d5fd6]"
            >
              <option value="15">Up to 15</option>
              <option value="25">Up to 25</option>
              <option value="40">Up to 40</option>
              <option value="60">Up to 60</option>
              <option value="80">Up to 80</option>
            </select>
          </label>
        </div>

        {inputMode === 'file' ? (
          <div className="space-y-3">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="rounded-2xl bg-[#f4f7fc] dark:bg-[#1a2844] hover:bg-[#e5edf9] dark:hover:bg-[#223354] p-6 sm:p-7 text-center cursor-pointer transition-colors"
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".doc,.docx,.pdf,.txt,.md,.png,.jpg,.jpeg,.webp"
                onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                className="hidden"
              />
              <UploadCloud className="w-8 h-8 text-[#1d5fd6] dark:text-[#7ab0ff] mx-auto mb-2" />
              {selectedFile ? (
                <div>
                  <p className="text-sm font-semibold text-[#1d5fd6] dark:text-[#7ab0ff] break-all">
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce] mt-0.5 tabular-nums">
                    {formatBytes(selectedFile.size)} · Tap to change document
                  </p>
                </div>
              ) : (
                <div>
                  <p className="text-sm font-medium text-[#0f1f3d] dark:text-[#edf2fc]">
                    Tap to upload your .doc, .docx, PDF, or text exam file
                  </p>
                  <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce] mt-1">
                    Preserves MCQs, True/False, Short Answer questions, and answer keys when present
                  </p>
                </div>
              )}
            </div>

            {prebuiltPdfMaterial?.pdfUrl && selectedCourse && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-2xl bg-[#eef3fb] dark:bg-[#1a2844] px-4 py-3">
                <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                  <FileText className="w-4 h-4 text-[#1d5fd6] dark:text-[#7ab0ff] shrink-0 mt-0.5 sm:mt-0" />
                  <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce] leading-snug break-words tabular-nums">
                    Or generate an extra mock exam from the {selectedCourse.code} study guide PDF
                    {prebuiltPdfMaterial.pageCount ? ` (${prebuiltPdfMaterial.pageCount} pages)` : ''}.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={converting}
                  onClick={handleUsePrebuiltPdf}
                  className="inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 rounded-xl bg-white dark:bg-[#223354] text-[#1d5fd6] dark:text-[#7ab0ff] hover:bg-[#e8f0fe] dark:hover:bg-[#172a4f] text-xs font-medium disabled:opacity-60 cursor-pointer shrink-0 w-full sm:w-auto transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
                >
                  <FileCheck2 className="w-3.5 h-3.5" />
                  Use {selectedCourse.code} study guide PDF
                </button>
              </div>
            )}
          </div>
        ) : (
          <textarea
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            rows={6}
            placeholder="Paste questions, options (A/B/C/D), answer key, or notes to convert into a mock exam..."
            className="w-full rounded-xl bg-[#f4f7fc] dark:bg-[#1a2844] text-[#0f1f3d] dark:text-[#edf2fc] placeholder:text-[#667896] dark:placeholder:text-[#7d93b5] p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1d5fd6]"
          />
        )}

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          {courseMaterials.length > 0 ? (
            <label className="inline-flex items-center gap-2 text-xs text-[#4b5d7a] dark:text-[#9db0ce] cursor-pointer min-h-[40px]">
              <input
                type="checkbox"
                checked={useMaterialContext}
                onChange={(e) => setUseMaterialContext(e.target.checked)}
                className="w-4 h-4 accent-[#1d5fd6] rounded"
              />
              Cross-reference {courseMaterials.length} uploaded {selectedCourse?.code} course{' '}
              {courseMaterials.length === 1 ? 'material' : 'materials'} for answer keys &amp; explanations
            </label>
          ) : (
            <p className="text-xs text-[#667896] dark:text-[#7d93b5]">
              Tip: upload course material for {selectedCourse?.code} first to enrich explanations.
            </p>
          )}

          <button
            type="submit"
            disabled={converting}
            className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-sm font-semibold transition-colors disabled:opacity-60 cursor-pointer shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
          >
            {converting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Converting document...
              </>
            ) : (
              <>
                <FileCheck2 className="w-4 h-4" />
                Convert to mock exam
              </>
            )}
          </button>
        </div>
      </form>

      {/* Saved Mock Exams List */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-display text-xl font-semibold text-[#0f1f3d] dark:text-[#edf2fc] tabular-nums">
            Ready mock exams ({filteredExams.length})
          </h2>
          <select
            value={filterCourseId}
            onChange={(e) => setFilterCourseId(e.target.value)}
            aria-label="Filter mock exams by course"
            className="min-h-[42px] px-3.5 rounded-xl bg-white dark:bg-[#121c30] text-[#0f1f3d] dark:text-[#edf2fc] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none text-sm focus:outline-none focus:ring-2 focus:ring-[#1d5fd6]"
          >
            <option value="ALL">All courses ({exams.length})</option>
            {courses.map((c) => (
              <option key={c.id} value={c.id}>
                {c.code} ({exams.filter((e) => e.courseId === c.id).length})
              </option>
            ))}
          </select>
        </div>

        {filteredExams.length === 0 ? (
          <div className="rounded-2xl bg-white dark:bg-[#121c30] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none p-10 text-center">
            <FileCheck2 className="w-8 h-8 text-[#667896] dark:text-[#7d93b5] mx-auto mb-2" />
            <p className="text-sm font-medium text-[#0f1f3d] dark:text-[#edf2fc]">
              No mock exams found for this filter
            </p>
            <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce] mt-1">
              Choose another course or upload a document above to generate one.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredExams.map((exam) => {
              const examAttempts = sortAttemptsNewestFirst(
                attempts.filter((a) => a.examId === exam.id)
              );
              const latestAttempt = examAttempts[0] ?? null;
              const stats = computeAttemptStats(examAttempts);
              return (
                <div
                  key={exam.id}
                  className="rounded-2xl bg-white dark:bg-[#121c30] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-baseline gap-x-2">
                      <span className="text-xs font-semibold text-[#1d5fd6] dark:text-[#7ab0ff] tabular-nums">
                        {exam.courseCode}
                      </span>
                      <h3 className="font-display text-base font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
                        {exam.title}
                      </h3>
                    </div>
                    <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce] tabular-nums">
                      {exam.totalQuestions} questions · {exam.durationMinutes} min
                      {exam.isPrebuilt ? ' · 100-Q ready' : ` · ${exam.sourceFileName}`}
                    </p>
                    {stats.count > 0 && (
                      <p className="text-xs font-medium text-[#0f1f3d] dark:text-[#edf2fc] tabular-nums">
                        Tries: <span className="text-[#1d5fd6] dark:text-[#7ab0ff]">{stats.count}</span>
                        <span className="mx-2 text-[#667896] dark:text-[#7d93b5]">·</span>
                        Best: <span className="text-[#1d5fd6] dark:text-[#7ab0ff]">{stats.bestPercent}%</span>
                        <span className="mx-2 text-[#667896] dark:text-[#7d93b5]">·</span>
                        Last: {stats.lastPercent}%
                        {stats.deltaPercent !== null && (
                          <>
                            <span className="mx-2 text-[#667896] dark:text-[#7d93b5]">·</span>
                            <span
                              className={
                                stats.deltaPercent >= 0
                                  ? 'text-[#0e7a48] dark:text-[#6ee7b7]'
                                  : 'text-[#c02626] dark:text-[#fca5a5]'
                              }
                            >
                              {formatDelta(stats.deltaPercent)}
                            </span>
                          </>
                        )}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0 flex-wrap">
                    {latestAttempt && (
                      <button
                        type="button"
                        onClick={() => onReviewAttempt(exam, latestAttempt)}
                        className="inline-flex items-center gap-1.5 min-h-[42px] px-3.5 rounded-xl bg-[#e8f0fe] dark:bg-[#172a4f] hover:bg-[#dbe7fd] dark:hover:bg-[#1f3766] text-[#164eb5] dark:text-[#93c5fd] text-xs font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
                      >
                        <FileCheck2 className="w-3.5 h-3.5" />
                        Review last
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onStartExam(exam, 'practice')}
                      className="min-h-[42px] px-3.5 rounded-xl bg-[#eef3fb] dark:bg-[#1a2844] hover:bg-[#e5edf9] dark:hover:bg-[#223354] text-[#0f1f3d] dark:text-[#edf2fc] text-xs font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
                    >
                      Practice
                    </button>
                    <button
                      type="button"
                      onClick={() => onStartExam(exam, 'exam')}
                      className="inline-flex items-center gap-1.5 min-h-[42px] px-4 rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-xs font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
                    >
                      <Play className="w-3.5 h-3.5" />
                      Start timed
                    </button>
                    {!exam.isPrebuilt && (
                      <button
                        type="button"
                        onClick={() => onDeleteExam(exam.id)}
                        aria-label={`Delete ${exam.title}`}
                        className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl bg-[#fdecec] dark:bg-[#33181a] text-[#c02626] dark:text-[#fca5a5] hover:opacity-90 transition-opacity cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c02626]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
