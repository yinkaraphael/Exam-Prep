'use client';

import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  Grid2x2,
  Loader2,
  MinusCircle,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import { formatTimer } from '@/lib/validation';
import { formatDelta, shuffleQuestions, sortAttemptsNewestFirst } from '@/lib/examStats';
import type { ExamAttemptRecord, MockExamRecord } from '@/lib/types';

interface MockExamRunnerProps {
  exam: MockExamRecord;
  mode: 'exam' | 'practice';
  priorAttempts: ExamAttemptRecord[];
  reviewAttempt?: ExamAttemptRecord | null;
  onExit: () => void;
  onRetake: (mode: 'exam' | 'practice') => void;
  onCompleteAttempt: (result: {
    courseId: string;
    courseCode: string;
    examId: string;
    examTitle: string;
    mode: 'exam' | 'practice';
    scorePercent: number;
    correctCount: number;
    totalQuestions: number;
    durationSeconds: number;
    answers: Record<string, string>;
    questionResults: Record<string, boolean>;
  }) => Promise<void>;
}

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

type ReviewFilter = 'all' | 'incorrect' | 'correct' | 'skipped';

function normalizeAnswer(value: string): string {
  return value.trim().toLowerCase();
}

export function MockExamRunner({
  exam,
  mode,
  priorAttempts,
  reviewAttempt = null,
  onExit,
  onRetake,
  onCompleteAttempt,
}: MockExamRunnerProps) {
  const isReviewMode = Boolean(reviewAttempt);

  // Snapshot prior attempts once on mount so the post-submit attempt count & delta never double-count
  const [initialPrior] = useState<ExamAttemptRecord[]>(() =>
    sortAttemptsNewestFirst(priorAttempts)
  );

  // Randomize question sequence once per new attempt; keep canonical order when reviewing a saved attempt
  const [questions] = useState(() =>
    reviewAttempt ? [...exam.questions] : shuffleQuestions(exam.questions)
  );

  const totalSecondsLimit = exam.durationMinutes * 60;
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>(
    () => (reviewAttempt ? { ...(reviewAttempt.answers ?? {}) } : {})
  );
  const [flagged, setFlagged] = useState<Record<string, boolean>>({});
  const [remainingSeconds, setRemainingSeconds] = useState(totalSecondsLimit);
  const [elapsedSeconds, setElapsedSeconds] = useState(
    () => (reviewAttempt ? reviewAttempt.durationSeconds ?? 0 : 0)
  );
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(isReviewMode);
  const [questionResults, setQuestionResults] = useState<Record<string, boolean>>(() => {
    if (!reviewAttempt) return {};
    const seeded: Record<string, boolean> = { ...(reviewAttempt.questionResults ?? {}) };
    const savedAnswers = reviewAttempt.answers ?? {};
    // Backfill non-short-answer results if a stored attempt is missing any entry
    for (const q of exam.questions) {
      if (seeded[q.id] === undefined && q.type !== 'short_answer') {
        const ans = (savedAnswers[q.id] || '').trim();
        seeded[q.id] = ans.length > 0 && normalizeAnswer(ans) === normalizeAnswer(q.correctAnswer);
      }
    }
    return seeded;
  });
  const [shortFeedback, setShortFeedback] = useState<Record<string, string>>({});
  const [showNavSheet, setShowNavSheet] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);
  const [confirmSubmit, setConfirmSubmit] = useState(false);
  const [reviewFilter, setReviewFilter] = useState<ReviewFilter>('all');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const submittedRef = useRef(isReviewMode);

  const currentQ = questions[currentIdx];

  const answeredCount = useMemo(
    () => questions.filter((q) => (answers[q.id] || '').trim().length > 0).length,
    [questions, answers]
  );

  const flaggedCount = useMemo(
    () => questions.filter((q) => Boolean(flagged[q.id])).length,
    [questions, flagged]
  );

  const progressPercent =
    questions.length > 0 ? Math.round((answeredCount / questions.length) * 100) : 0;

  const handleSubmit = async () => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    setConfirmSubmit(false);
    setShowNavSheet(false);
    setSubmitting(true);
    setSubmitError(null);

    try {
      const results: Record<string, boolean> = {};
      const feedback: Record<string, string> = {};
      const shortItems: {
        questionId: string;
        prompt: string;
        expectedAnswer: string;
        studentAnswer: string;
      }[] = [];

      for (const q of questions) {
        const studentAns = (answers[q.id] || '').trim();
        if (q.type === 'short_answer') {
          if (!studentAns) {
            results[q.id] = false;
            feedback[q.id] = 'No answer submitted.';
          } else {
            shortItems.push({
              questionId: q.id,
              prompt: q.prompt,
              expectedAnswer: q.correctAnswer,
              studentAnswer: studentAns,
            });
          }
        } else {
          results[q.id] =
            studentAns.length > 0 &&
            normalizeAnswer(studentAns) === normalizeAnswer(q.correctAnswer);
        }
      }

      if (shortItems.length > 0) {
        try {
          const res = await fetch('/api/exams/grade-short', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ items: shortItems }),
          });
          if (res.ok) {
            const data = (await res.json()) as {
              results?: { questionId: string; isCorrect: boolean; feedback: string }[];
            };
            for (const r of data.results ?? []) {
              results[r.questionId] = Boolean(r.isCorrect);
              feedback[r.questionId] = r.feedback || '';
            }
          }
        } catch {
          // Fallback to keyword overlap below
        }
        for (const item of shortItems) {
          if (results[item.questionId] === undefined) {
            const expectedWords = item.expectedAnswer
              .toLowerCase()
              .split(/\W+/)
              .filter((w) => w.length > 3);
            const studentLower = item.studentAnswer.toLowerCase();
            const hits = expectedWords.filter((w) => studentLower.includes(w)).length;
            results[item.questionId] =
              expectedWords.length > 0 && hits / expectedWords.length >= 0.45;
            feedback[item.questionId] = 'Compare your response with the model answer below.';
          }
        }
      }

      const correctCount = questions.filter((q) => results[q.id]).length;
      const scorePercent =
        questions.length > 0 ? Math.round((correctCount / questions.length) * 1000) / 10 : 0;

      setQuestionResults(results);
      setShortFeedback(feedback);
      setReviewFilter('all');
      setSubmitted(true);

      await onCompleteAttempt({
        courseId: exam.courseId,
        courseCode: exam.courseCode,
        examId: exam.id,
        examTitle: exam.title,
        mode,
        scorePercent,
        correctCount,
        totalQuestions: questions.length,
        durationSeconds: elapsedSeconds,
        answers,
        questionResults: results,
      });
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Unable to save exam attempt.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmitRef = useRef(handleSubmit);
  useEffect(() => {
    handleSubmitRef.current = handleSubmit;
  });

  // Timer tick (counts down in timed exam mode, counts up in untimed mode)
  useEffect(() => {
    if (submitted) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      if (mode === 'exam') {
        setRemainingSeconds((prev) => {
          if (prev <= 1) {
            window.clearInterval(timer);
            void handleSubmitRef.current();
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [mode, submitted]);

  const setAnswer = (qId: string, val: string) => {
    setAnswers((prev) => ({ ...prev, [qId]: val }));
  };

  const toggleFlag = (qId: string) => {
    setFlagged((prev) => ({ ...prev, [qId]: !prev[qId] }));
  };

  const jumpToReviewQuestion = (qId: string) => {
    // Ensure the target question is visible under current filter
    const targetQ = questions.find((q) => q.id === qId);
    if (targetQ) {
      const isCorrect = Boolean(questionResults[qId]);
      const isSkipped = (answers[qId] || '').trim().length === 0;
      if (
        (reviewFilter === 'correct' && !isCorrect) ||
        (reviewFilter === 'incorrect' && (isCorrect || isSkipped)) ||
        (reviewFilter === 'skipped' && !isSkipped)
      ) {
        setReviewFilter('all');
      }
    }
    window.setTimeout(() => {
      const el = document.getElementById(`review-q-${qId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 20);
  };

  const isLowTime = mode === 'exam' && remainingSeconds <= 300;
  const activeAttemptMode = reviewAttempt ? reviewAttempt.mode : mode;

  // Compute chronological attempt stats accurately for both freshly submitted and reopened attempts
  const attemptMeta = useMemo(() => {
    if (reviewAttempt) {
      const oldestFirst = [...initialPrior].reverse();
      const idx = oldestFirst.findIndex((a) => a.id === reviewAttempt.id);
      const attemptNum = idx >= 0 ? idx + 1 : Math.max(1, initialPrior.length);
      const totalAttempts = Math.max(1, initialPrior.length);
      const prevPercent = idx > 0 ? Math.round(oldestFirst[idx - 1].scorePercent) : null;
      const allScores = initialPrior.map((a) => Math.round(a.scorePercent));
      const best =
        allScores.length > 0
          ? Math.max(Math.round(reviewAttempt.scorePercent), ...allScores)
          : Math.round(reviewAttempt.scorePercent);
      return { attemptNumber: attemptNum, totalAttempts, previousPercent: prevPercent, bestPercent: best };
    }
    const priorScores = initialPrior.map((a) => Math.round(a.scorePercent));
    const prevPercent = priorScores.length > 0 ? priorScores[0] : null;
    const totalAttempts = initialPrior.length + 1;
    return {
      attemptNumber: totalAttempts,
      totalAttempts,
      previousPercent: prevPercent,
      bestPercent: priorScores.length > 0 ? Math.max(...priorScores) : null,
    };
  }, [reviewAttempt, initialPrior]);

  // RESULTS & COMPREHENSIVE POST-SUBMISSION REVIEW MODE
  if (submitted) {
    const correctCount = questions.filter((q) => Boolean(questionResults[q.id])).length;
    const skippedCount = questions.filter((q) => (answers[q.id] || '').trim().length === 0).length;
    const incorrectCount = questions.filter(
      (q) => !questionResults[q.id] && (answers[q.id] || '').trim().length > 0
    ).length;
    const missedTotal = incorrectCount + skippedCount;
    const scorePercent =
      questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;

    const bestPercent =
      attemptMeta.bestPercent !== null
        ? Math.max(scorePercent, attemptMeta.bestPercent)
        : scorePercent;
    const delta =
      attemptMeta.previousPercent !== null ? scorePercent - attemptMeta.previousPercent : null;

    const reviewQuestions = questions.filter((q) => {
      const isCorrect = Boolean(questionResults[q.id]);
      const isSkipped = (answers[q.id] || '').trim().length === 0;
      if (reviewFilter === 'correct') return isCorrect;
      if (reviewFilter === 'incorrect') return !isCorrect && !isSkipped;
      if (reviewFilter === 'skipped') return isSkipped;
      return true;
    });

    return (
      <div className="min-h-dvh bg-[#f4f7fc] dark:bg-[#0c1322] text-[#0f1f3d] dark:text-[#edf2fc]">
        <header className="sticky top-0 z-20 h-14 px-4 sm:px-6 flex items-center justify-between gap-4 bg-[#f4f7fc]/92 dark:bg-[#0c1322]/92 backdrop-blur-md">
          <span className="text-sm font-semibold tabular-nums truncate">
            {exam.courseCode} · Results &amp; review
          </span>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onRetake(activeAttemptMode)}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl bg-[#e8f0fe] dark:bg-[#172a4f] text-[#164eb5] dark:text-[#93c5fd] text-xs font-semibold hover:bg-[#dbe7fd] dark:hover:bg-[#1f3766] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Retake
            </button>
            <button
              type="button"
              onClick={onExit}
              className="min-h-[40px] px-4 rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Done
            </button>
          </div>
        </header>

        <div className="max-w-4xl mx-auto p-4 sm:p-6 space-y-6 pb-16">
          {submitError && (
            <div className="rounded-2xl bg-[#fdecec] dark:bg-[#33181a] px-4 py-3 text-sm text-[#c02626] dark:text-[#fca5a5]">
              {submitError}
            </div>
          )}

          {/* Score hero card with subtle 20% blue depth gradient */}
          <section className="rounded-3xl bg-blue-depth text-white p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-5">
            <div className="min-w-0">
              <p className="text-xs sm:text-sm text-white/80 font-medium">
                {activeAttemptMode === 'exam' ? 'Timed exam' : 'Untimed practice'} · Attempt #
                {attemptMeta.attemptNumber}
                {isReviewMode ? ' review' : ' complete'}
              </p>
              <h1 className="mt-1.5 font-display text-2xl sm:text-3xl font-semibold tracking-tight">
                {exam.title}
              </h1>
              <p className="mt-2 text-sm text-white/90 tabular-nums">
                {correctCount} correct · {incorrectCount} incorrect · {skippedCount} skipped ·{' '}
                {formatTimer(elapsedSeconds)}
              </p>
            </div>
            <div className="text-left sm:text-right shrink-0">
              <p className="tabular-nums text-5xl sm:text-6xl font-bold leading-none">
                {scorePercent}%
              </p>
              <p className="text-xs text-white/80 mt-2">
                {scorePercent >= 70
                  ? 'Strong pass'
                  : scorePercent >= 50
                  ? 'Passing score'
                  : 'Needs review'}
              </p>
            </div>
          </section>

          {/* Simple numeric progress strip */}
          <section
            className="grid grid-cols-2 sm:grid-cols-4 gap-3"
            aria-label="Attempt progress summary"
          >
            <div className="rounded-2xl bg-white dark:bg-[#121c30] p-4 shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none">
              <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce]">Attempts</p>
              <p className="mt-1 tabular-nums text-2xl font-bold text-[#0f1f3d] dark:text-[#edf2fc]">
                {attemptMeta.totalAttempts}
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#121c30] p-4 shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none">
              <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce]">Best score</p>
              <p className="mt-1 tabular-nums text-2xl font-bold text-[#1d5fd6] dark:text-[#7ab0ff]">
                {bestPercent}%
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#121c30] p-4 shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none">
              <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce]">Previous</p>
              <p className="mt-1 tabular-nums text-2xl font-bold text-[#0f1f3d] dark:text-[#edf2fc]">
                {attemptMeta.previousPercent !== null ? `${attemptMeta.previousPercent}%` : '—'}
              </p>
            </div>
            <div className="rounded-2xl bg-white dark:bg-[#121c30] p-4 shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none">
              <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce]">Progress</p>
              <p
                className={`mt-1 tabular-nums text-2xl font-bold ${
                  delta === null
                    ? 'text-[#0f1f3d] dark:text-[#edf2fc]'
                    : delta > 0
                    ? 'text-[#0e7a48] dark:text-[#6ee7b7]'
                    : delta < 0
                    ? 'text-[#c02626] dark:text-[#fca5a5]'
                    : 'text-[#4b5d7a] dark:text-[#9db0ce]'
                }`}
              >
                {formatDelta(delta)}
              </p>
            </div>
          </section>

          {/* Visual Breakdown Map */}
          <section className="rounded-3xl bg-white dark:bg-[#121c30] p-5 space-y-3.5 shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-base font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
                Question breakdown
              </h2>
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#4b5d7a] dark:text-[#9db0ce]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0e7a48] dark:text-[#6ee7b7]" />
                  Correct ({correctCount})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <XCircle className="w-3.5 h-3.5 text-[#c02626] dark:text-[#fca5a5]" />
                  Incorrect ({incorrectCount})
                </span>
                {skippedCount > 0 && (
                  <span className="inline-flex items-center gap-1.5">
                    <MinusCircle className="w-3.5 h-3.5 text-[#c02626] dark:text-[#fca5a5]" />
                    Skipped ({skippedCount})
                  </span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {questions.map((q, idx) => {
                const isCorrect = Boolean(questionResults[q.id]);
                const isSkipped = (answers[q.id] || '').trim().length === 0;
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => jumpToReviewQuestion(q.id)}
                    aria-label={`Jump to question ${idx + 1}: ${
                      isCorrect ? 'Correct' : isSkipped ? 'Skipped' : 'Incorrect'
                    }`}
                    className={`min-w-[36px] h-9 px-2 rounded-xl text-xs font-semibold tabular-nums inline-flex items-center justify-center gap-1 transition-opacity hover:opacity-85 cursor-pointer ${
                      isCorrect
                        ? 'bg-[#e8f7f0] dark:bg-[#132d23] text-[#0e7a48] dark:text-[#6ee7b7]'
                        : 'bg-[#fdecec] dark:bg-[#33181a] text-[#c02626] dark:text-[#fca5a5]'
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>
          </section>

          {/* Filter & Full Answer Review */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold">Answer review</h2>
            <div className="inline-flex flex-wrap p-1 rounded-xl bg-[#e8eef8] dark:bg-[#1a2844] self-start sm:self-auto gap-0.5">
              <button
                type="button"
                onClick={() => setReviewFilter('all')}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold tabular-nums cursor-pointer transition-colors ${
                  reviewFilter === 'all'
                    ? 'bg-[#1d5fd6] text-white'
                    : 'text-[#4b5d7a] dark:text-[#9db0ce]'
                }`}
              >
                All ({questions.length})
              </button>
              <button
                type="button"
                onClick={() => setReviewFilter('incorrect')}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold tabular-nums cursor-pointer transition-colors ${
                  reviewFilter === 'incorrect'
                    ? 'bg-[#c02626] text-white'
                    : 'text-[#4b5d7a] dark:text-[#9db0ce]'
                }`}
              >
                Incorrect ({incorrectCount})
              </button>
              <button
                type="button"
                onClick={() => setReviewFilter('correct')}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold tabular-nums cursor-pointer transition-colors ${
                  reviewFilter === 'correct'
                    ? 'bg-[#0e7a48] text-white'
                    : 'text-[#4b5d7a] dark:text-[#9db0ce]'
                }`}
              >
                Correct ({correctCount})
              </button>
              {skippedCount > 0 && (
                <button
                  type="button"
                  onClick={() => setReviewFilter('skipped')}
                  className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold tabular-nums cursor-pointer transition-colors ${
                    reviewFilter === 'skipped'
                      ? 'bg-[#c02626] text-white'
                      : 'text-[#4b5d7a] dark:text-[#9db0ce]'
                  }`}
                >
                  Skipped ({skippedCount})
                </button>
              )}
            </div>
          </div>

          {reviewQuestions.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-[#121c30] p-8 text-center space-y-2 shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none">
              <CheckCircle2 className="w-8 h-8 text-[#0e7a48] dark:text-[#6ee7b7] mx-auto" />
              <p className="font-display text-lg font-semibold">
                {reviewFilter === 'incorrect' || reviewFilter === 'skipped'
                  ? missedTotal === 0
                    ? 'Perfect score'
                    : `No ${reviewFilter} questions`
                  : 'No questions in this view'}
              </p>
              <p className="text-sm text-[#4b5d7a] dark:text-[#9db0ce]">
                Switch filter tabs above to inspect the rest of your answers.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviewQuestions.map((q) => {
                const qNum = questions.indexOf(q) + 1;
                const isCorrect = Boolean(questionResults[q.id]);
                const userAns = (answers[q.id] || '').trim();
                const isSkipped = userAns.length === 0;
                const hasOptions = Array.isArray(q.options) && q.options.length > 0;

                return (
                  <article
                    key={q.id}
                    id={`review-q-${q.id}`}
                    className="scroll-mt-20 rounded-3xl bg-white dark:bg-[#121c30] p-5 sm:p-6 space-y-4 shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <span className="text-xs font-semibold tabular-nums text-[#4b5d7a] dark:text-[#9db0ce]">
                        Question {qNum} of {questions.length}
                        {q.topic ? ` · ${q.topic}` : ''}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap px-2.5 py-1 rounded-lg ${
                          isCorrect
                            ? 'bg-[#e8f7f0] dark:bg-[#132d23] text-[#0e7a48] dark:text-[#6ee7b7]'
                            : 'bg-[#fdecec] dark:bg-[#33181a] text-[#c02626] dark:text-[#fca5a5]'
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        ) : isSkipped ? (
                          <MinusCircle className="w-3.5 h-3.5 shrink-0" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5 shrink-0" />
                        )}
                        {isCorrect ? 'Correct' : isSkipped ? 'Skipped' : 'Incorrect'}
                      </span>
                    </div>

                    <p className="font-display text-base sm:text-lg font-semibold leading-snug text-[#0f1f3d] dark:text-[#edf2fc]">
                      {q.prompt}
                    </p>

                    {hasOptions ? (
                      <div className="space-y-2">
                        {(q.options ?? []).map((opt, optIdx) => {
                          const isCorrectOption =
                            normalizeAnswer(opt) === normalizeAnswer(q.correctAnswer);
                          const isSelectedOption =
                            !isSkipped && normalizeAnswer(userAns) === normalizeAnswer(opt);
                          const isWrongSelected = isSelectedOption && !isCorrectOption;

                          let rowClass =
                            'bg-[#f4f7fc] dark:bg-[#1a2844]/65 text-[#4b5d7a] dark:text-[#9db0ce]';
                          let letterClass =
                            'bg-white dark:bg-[#121c30] text-[#4b5d7a] dark:text-[#9db0ce]';

                          if (isCorrectOption) {
                            rowClass =
                              'bg-[#e8f7f0] dark:bg-[#132d23] text-[#0f1f3d] dark:text-[#edf2fc]';
                            letterClass = 'bg-[#0e7a48] text-white';
                          } else if (isWrongSelected) {
                            rowClass =
                              'bg-[#fdecec] dark:bg-[#33181a] text-[#0f1f3d] dark:text-[#edf2fc]';
                            letterClass = 'bg-[#c02626] text-white';
                          }

                          return (
                            <div
                              key={`${q.id}-rev-opt-${optIdx}`}
                              className={`w-full px-3.5 py-3 rounded-2xl flex items-start justify-between gap-3 ${rowClass}`}
                            >
                              <div className="flex items-start gap-3 min-w-0">
                                <span
                                  className={`mt-0.5 w-6 h-6 rounded-lg tabular-nums text-xs font-bold flex items-center justify-center shrink-0 ${letterClass}`}
                                >
                                  {OPTION_LETTERS[optIdx] || optIdx + 1}
                                </span>
                                <div className="min-w-0">
                                  <p className="text-sm sm:text-[15px] leading-snug break-words">
                                    {opt}
                                  </p>
                                  {(isCorrectOption || isWrongSelected) && (
                                    <p
                                      className={`mt-1 text-xs font-semibold ${
                                        isCorrectOption
                                          ? 'text-[#0e7a48] dark:text-[#6ee7b7]'
                                          : 'text-[#c02626] dark:text-[#fca5a5]'
                                      }`}
                                    >
                                      {isCorrectOption && isSelectedOption
                                        ? 'Your answer · Correct'
                                        : isCorrectOption
                                        ? 'Correct answer'
                                        : 'Your answer · Incorrect'}
                                    </p>
                                  )}
                                </div>
                              </div>

                              {isCorrectOption ? (
                                <CheckCircle2
                                  className="w-5 h-5 text-[#0e7a48] dark:text-[#6ee7b7] shrink-0 mt-0.5"
                                  aria-label="Correct option"
                                />
                              ) : isWrongSelected ? (
                                <XCircle
                                  className="w-5 h-5 text-[#c02626] dark:text-[#fca5a5] shrink-0 mt-0.5"
                                  aria-label="Incorrect selection"
                                />
                              ) : null}
                            </div>
                          );
                        })}

                        {isSkipped && (
                          <p className="text-xs font-medium text-[#c02626] dark:text-[#fca5a5] pt-0.5">
                            No option was selected for this question.
                          </p>
                        )}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-sm">
                        <div
                          className={`rounded-2xl p-3.5 flex items-start justify-between gap-2.5 ${
                            isCorrect
                              ? 'bg-[#e8f7f0] dark:bg-[#132d23]'
                              : 'bg-[#fdecec] dark:bg-[#33181a]'
                          }`}
                        >
                          <div className="min-w-0">
                            <p
                              className={`text-xs font-semibold ${
                                isCorrect
                                  ? 'text-[#0e7a48] dark:text-[#6ee7b7]'
                                  : 'text-[#c02626] dark:text-[#fca5a5]'
                              }`}
                            >
                              Your answer
                            </p>
                            <p className="mt-1 font-medium text-[#0f1f3d] dark:text-[#edf2fc] break-words">
                              {userAns || 'No answer submitted'}
                            </p>
                          </div>
                          {isCorrect ? (
                            <CheckCircle2 className="w-5 h-5 text-[#0e7a48] dark:text-[#6ee7b7] shrink-0 mt-0.5" />
                          ) : (
                            <XCircle className="w-5 h-5 text-[#c02626] dark:text-[#fca5a5] shrink-0 mt-0.5" />
                          )}
                        </div>
                        <div className="rounded-2xl bg-[#e8f7f0] dark:bg-[#132d23] p-3.5 flex items-start justify-between gap-2.5">
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-[#0e7a48] dark:text-[#6ee7b7]">
                              Correct answer
                            </p>
                            <p className="mt-1 font-medium text-[#0f1f3d] dark:text-[#edf2fc] break-words">
                              {q.correctAnswer}
                            </p>
                          </div>
                          <CheckCircle2 className="w-5 h-5 text-[#0e7a48] dark:text-[#6ee7b7] shrink-0 mt-0.5" />
                        </div>
                      </div>
                    )}

                    {(shortFeedback[q.id] || q.explanation) && (
                      <div className="rounded-2xl bg-[#eef3fb] dark:bg-[#1a2844] px-4 py-3 text-sm text-[#4b5d7a] dark:text-[#9db0ce] leading-relaxed">
                        <strong className="font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
                          Explanation:{' '}
                        </strong>
                        {shortFeedback[q.id] ? `${shortFeedback[q.id]} ` : ''}
                        {q.explanation}
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => onRetake(activeAttemptMode)}
              className="inline-flex items-center justify-center gap-2 min-h-[46px] px-6 rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-sm font-semibold transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Retake with shuffled order
            </button>
            <button
              type="button"
              onClick={onExit}
              className="min-h-[46px] px-6 rounded-xl bg-[#e8f0fe] dark:bg-[#172a4f] text-[#164eb5] dark:text-[#93c5fd] text-sm font-semibold hover:bg-[#dbe7fd] dark:hover:bg-[#1f3766] transition-colors cursor-pointer"
            >
              Done reviewing
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ACTIVE EXAM RUNNER — Randomized sequence, NO immediate feedback until submitted
  const unansweredCount = questions.length - answeredCount;

  const navigatorGrid = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#4b5d7a] dark:text-[#9db0ce]">
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#1d5fd6]" />
          Current
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#dbe7fd] dark:bg-[#1e3a6e]" />
          Answered
        </span>
        <span className="inline-flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-sm bg-[#fde68a] dark:bg-[#5c4310]" />
          Flagged
        </span>
      </div>
      <div className="grid grid-cols-5 gap-1.5 max-h-[52dvh] overflow-y-auto pr-0.5">
        {questions.map((q, idx) => {
          const isCurrent = idx === currentIdx;
          const isAnswered = (answers[q.id] || '').trim().length > 0;
          const isFlagged = Boolean(flagged[q.id]);
          return (
            <button
              key={q.id}
              type="button"
              onClick={() => {
                setCurrentIdx(idx);
                setShowNavSheet(false);
              }}
              className={`min-h-[38px] rounded-xl tabular-nums text-xs font-semibold transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6] ${
                isCurrent
                  ? 'bg-[#1d5fd6] text-white'
                  : isFlagged
                  ? 'bg-[#fef3c7] dark:bg-[#3a2f15] text-[#92400e] dark:text-[#fcd34d]'
                  : isAnswered
                  ? 'bg-[#e8f0fe] dark:bg-[#172a4f] text-[#164eb5] dark:text-[#93c5fd]'
                  : 'bg-[#f4f7fc] dark:bg-[#1a2844] text-[#4b5d7a] dark:text-[#9db0ce] hover:bg-[#e8eef8] dark:hover:bg-[#223354]'
              }`}
            >
              {idx + 1}
            </button>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="min-h-dvh bg-[#f4f7fc] dark:bg-[#0c1322] text-[#0f1f3d] dark:text-[#edf2fc] flex flex-col">
      {/* Compact Focus Header */}
      <header className="sticky top-0 z-30 bg-[#f4f7fc]/94 dark:bg-[#0c1322]/94 backdrop-blur-md">
        <div className="h-14 px-3 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2 min-w-0">
            <button
              type="button"
              onClick={() => setConfirmExit(true)}
              aria-label="Exit mock exam"
              className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl bg-white dark:bg-[#121c30] hover:bg-[#e8f0fe] dark:hover:bg-[#1a2844] transition-colors cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-semibold truncate">
                {exam.courseCode} · Attempt #{attemptMeta.attemptNumber}
              </p>
              <p className="text-[11px] tabular-nums text-[#4b5d7a] dark:text-[#9db0ce]">
                {answeredCount} of {questions.length} answered
                {flaggedCount > 0 ? ` · ${flaggedCount} flagged` : ''}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span
              className={`inline-flex items-center gap-1.5 tabular-nums text-xs sm:text-sm font-semibold px-3 py-2 rounded-xl ${
                isLowTime
                  ? 'bg-[#fdecec] dark:bg-[#33181a] text-[#c02626] dark:text-[#fca5a5]'
                  : 'bg-white dark:bg-[#121c30] text-[#164eb5] dark:text-[#93c5fd]'
              }`}
            >
              <Clock className="w-3.5 h-3.5 shrink-0" />
              {mode === 'exam' ? formatTimer(remainingSeconds) : formatTimer(elapsedSeconds)}
            </span>
            <button
              type="button"
              onClick={() => setShowNavSheet(true)}
              aria-label="Question navigator"
              className="lg:hidden min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl bg-white dark:bg-[#121c30] text-[#0f1f3d] dark:text-[#edf2fc] hover:bg-[#e8f0fe] dark:hover:bg-[#1a2844] cursor-pointer"
            >
              <Grid2x2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Minimal thin progress bar */}
        <div className="h-[3px] w-full bg-[#e4ebf7] dark:bg-[#16223b]">
          <div
            className="h-full bg-[#1d5fd6] transition-all duration-200"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      {/* Main Responsive Stage: side-by-side on desktop AND mobile landscape */}
      <div className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 pb-28 lg:pb-10 lg:grid lg:grid-cols-[260px_1fr] lg:gap-6 exam-landscape-split">
        {/* Side Navigator Rail */}
        <aside className="exam-landscape-rail hidden lg:block rounded-3xl bg-white dark:bg-[#121c30] p-4 space-y-4 self-start sticky top-18 shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none">
          <div className="flex items-center justify-between text-xs font-semibold text-[#4b5d7a] dark:text-[#9db0ce]">
            <span>Navigator</span>
            <span className="tabular-nums">
              {answeredCount}/{questions.length}
            </span>
          </div>
          {navigatorGrid}
          <button
            type="button"
            disabled={submitting}
            onClick={() => setConfirmSubmit(true)}
            className="w-full min-h-[44px] rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-sm font-semibold disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting ? 'Grading...' : 'Submit exam'}
          </button>
        </aside>

        {/* Active Question Surface */}
        <section className="rounded-3xl bg-white dark:bg-[#121c30] p-5 sm:p-8 space-y-6 min-w-0 shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none">
          <div className="flex items-center justify-between gap-3">
            <div className="text-xs font-semibold text-[#4b5d7a] dark:text-[#9db0ce] tabular-nums">
              Question {currentIdx + 1} of {questions.length}
              {currentQ.topic ? ` · ${currentQ.topic}` : ''}
            </div>
            <button
              type="button"
              onClick={() => toggleFlag(currentQ.id)}
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                flagged[currentQ.id]
                  ? 'bg-[#fef3c7] dark:bg-[#3a2f15] text-[#92400e] dark:text-[#fcd34d]'
                  : 'bg-[#eef3fb] dark:bg-[#1a2844] text-[#4b5d7a] dark:text-[#9db0ce] hover:bg-[#e3ecfb] dark:hover:bg-[#223354]'
              }`}
            >
              <Flag className="w-3.5 h-3.5" />
              {flagged[currentQ.id] ? 'Flagged' : 'Flag'}
            </button>
          </div>

          <h1 className="font-display text-lg sm:text-2xl font-semibold leading-snug text-[#0f1f3d] dark:text-[#edf2fc]">
            {currentQ.prompt}
          </h1>

          {/* Answer Options — neutral blue selection only, zero feedback until submit */}
          {currentQ.type === 'short_answer' ? (
            <textarea
              value={answers[currentQ.id] || ''}
              onChange={(e) => setAnswer(currentQ.id, e.target.value)}
              rows={4}
              placeholder="Type your answer clearly..."
              className="w-full rounded-2xl bg-[#f4f7fc] dark:bg-[#1a2844] p-4 text-sm sm:text-base text-[#0f1f3d] dark:text-[#edf2fc] placeholder:text-[#667896] focus:outline-none focus:ring-2 focus:ring-[#1d5fd6]"
            />
          ) : (
            <div className="space-y-2.5">
              {(currentQ.options ?? []).map((opt, optIdx) => {
                const selected = (answers[currentQ.id] || '') === opt;
                return (
                  <button
                    key={`${currentQ.id}-opt-${optIdx}`}
                    type="button"
                    onClick={() => setAnswer(currentQ.id, opt)}
                    className={`w-full min-h-[54px] px-4 py-3.5 rounded-2xl text-left flex items-start gap-3.5 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6] ${
                      selected
                        ? 'bg-[#e8f0fe] dark:bg-[#172a4f] text-[#0f1f3d] dark:text-[#edf2fc] ring-2 ring-[#1d5fd6]'
                        : 'bg-[#f4f7fc] dark:bg-[#1a2844] hover:bg-[#e8f0fe] dark:hover:bg-[#223354] text-[#0f1f3d] dark:text-[#edf2fc]'
                    }`}
                  >
                    <span
                      className={`mt-0.5 w-7 h-7 rounded-lg tabular-nums text-xs font-bold flex items-center justify-center shrink-0 ${
                        selected
                          ? 'bg-[#1d5fd6] text-white'
                          : 'bg-white dark:bg-[#121c30] text-[#4b5d7a] dark:text-[#9db0ce]'
                      }`}
                    >
                      {OPTION_LETTERS[optIdx] || optIdx + 1}
                    </span>
                    <span className="text-sm sm:text-base leading-snug">{opt}</span>
                  </button>
                );
              })}
            </div>
          )}

          <p className="text-xs text-[#64748b] dark:text-[#8ea3c4]">
            Answers and explanations unlock after you submit the entire exam.
          </p>

          {/* Desktop / Landscape Inline Prev & Next */}
          <div className="exam-landscape-inline-nav hidden lg:flex items-center justify-between pt-2">
            <button
              type="button"
              disabled={currentIdx === 0}
              onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#eef3fb] dark:bg-[#1a2844] text-[#0f1f3d] dark:text-[#edf2fc] hover:bg-[#e3ecfb] dark:hover:bg-[#223354] text-sm font-semibold disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>
            {currentIdx < questions.length - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
                className="inline-flex items-center gap-1.5 min-h-[44px] px-5 rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-sm font-semibold cursor-pointer"
              >
                Next question
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={() => setConfirmSubmit(true)}
                className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                Submit exam
              </button>
            )}
          </div>
        </section>
      </div>

      {/* Mobile Portrait Fixed Bottom Thumb Bar */}
      <footer className="exam-landscape-bottom lg:hidden fixed bottom-0 left-0 right-0 z-30 p-3 pb-safe bg-white/95 dark:bg-[#121c30]/95 backdrop-blur-md shadow-[0_-2px_12px_rgba(15,31,61,0.06)] flex items-center justify-between gap-2">
        <button
          type="button"
          disabled={currentIdx === 0}
          onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
          className="inline-flex items-center justify-center gap-1 min-h-[46px] px-4 rounded-xl bg-[#eef3fb] dark:bg-[#1a2844] text-sm font-semibold disabled:opacity-40 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
          Prev
        </button>

        {currentIdx < questions.length - 1 ? (
          <button
            type="button"
            onClick={() => setCurrentIdx((i) => Math.min(questions.length - 1, i + 1))}
            className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[46px] px-5 rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-sm font-semibold cursor-pointer"
          >
            Next
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            disabled={submitting}
            onClick={() => setConfirmSubmit(true)}
            className="flex-1 inline-flex items-center justify-center gap-2 min-h-[46px] px-5 rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            Submit exam
          </button>
        )}
      </footer>

      {/* Mobile Question Navigator Sheet */}
      {showNavSheet && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#0c1322]/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-h-[82dvh] bg-white dark:bg-[#121c30] rounded-t-3xl p-5 overflow-y-auto space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-semibold tabular-nums">
                Questions ({answeredCount}/{questions.length})
              </h3>
              <button
                type="button"
                onClick={() => setShowNavSheet(false)}
                aria-label="Close navigator"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl bg-[#eef3fb] dark:bg-[#1a2844] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {navigatorGrid}
            <button
              type="button"
              disabled={submitting}
              onClick={() => {
                setShowNavSheet(false);
                setConfirmSubmit(true);
              }}
              className="w-full min-h-[48px] rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-sm font-semibold cursor-pointer"
            >
              Submit exam
            </button>
          </div>
        </div>
      )}

      {/* Confirm Submit Dialog */}
      {confirmSubmit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0c1322]/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#121c30] p-6 space-y-4 shadow-xl">
            <h3 className="font-display text-lg font-semibold">Submit this exam?</h3>
            <div className="grid grid-cols-2 gap-2.5 text-center">
              <div className="rounded-2xl bg-[#e8f0fe] dark:bg-[#172a4f] p-3">
                <p className="text-xs text-[#164eb5] dark:text-[#93c5fd]">Answered</p>
                <p className="tabular-nums text-xl font-bold text-[#0f1f3d] dark:text-[#edf2fc]">
                  {answeredCount}
                </p>
              </div>
              <div className="rounded-2xl bg-[#f4f7fc] dark:bg-[#1a2844] p-3">
                <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce]">Unanswered</p>
                <p className="tabular-nums text-xl font-bold text-[#0f1f3d] dark:text-[#edf2fc]">
                  {unansweredCount}
                </p>
              </div>
            </div>
            {unansweredCount > 0 && (
              <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce]">
                Unanswered questions will be marked as skipped and highlighted in your review.
              </p>
            )}
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmSubmit(false)}
                className="min-h-[44px] px-4 rounded-xl bg-[#eef3fb] dark:bg-[#1a2844] text-sm font-semibold cursor-pointer"
              >
                Keep going
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={() => void handleSubmit()}
                className="min-h-[44px] px-5 rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-sm font-semibold cursor-pointer"
              >
                Submit now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Exit Dialog */}
      {confirmExit && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0c1322]/60 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#121c30] p-6 space-y-4 shadow-xl">
            <h3 className="font-display text-lg font-semibold">Leave this mock exam?</h3>
            <p className="text-sm text-[#4b5d7a] dark:text-[#9db0ce]">
              Your in-progress answers will not be saved until you submit.
            </p>
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmExit(false)}
                className="min-h-[44px] px-4 rounded-xl bg-[#eef3fb] dark:bg-[#1a2844] text-sm font-semibold cursor-pointer"
              >
                Keep going
              </button>
              <button
                type="button"
                onClick={onExit}
                className="min-h-[44px] px-4 rounded-xl bg-[#c02626] text-white text-sm font-semibold cursor-pointer"
              >
                Leave exam
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
