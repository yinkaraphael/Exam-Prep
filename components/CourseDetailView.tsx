'use client';

import React, { useMemo, useRef, useState } from 'react';
import ReactMarkdown from 'react-markdown';
import {
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  Edit3,
  ExternalLink,
  FileCheck2,
  FileText,
  FileUp,
  Layers,
  Loader2,
  Play,
  Plus,
  RotateCw,
  Shuffle,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import {
  DEPARTMENT_LABELS,
  formatCountdown,
  formatDuration,
  type ConfidenceLevel,
  type MaterialFileType,
} from '@/lib/timetable';
import { formatBytes } from '@/lib/validation';
import { computeAttemptStats, formatDelta, sortAttemptsNewestFirst } from '@/lib/examStats';
import type {
  CourseMaterialRecord,
  CourseRecord,
  ExamAttemptRecord,
  FlashcardDeckRecord,
  FlashcardItem,
  MockExamRecord,
} from '@/lib/types';

interface CourseDetailViewProps {
  course: CourseRecord;
  materials: CourseMaterialRecord[];
  decks: FlashcardDeckRecord[];
  exams: MockExamRecord[];
  attempts: ExamAttemptRecord[];
  onBack: () => void;
  onEditCourse: () => void;
  onSaveMaterial: (input: {
    courseId: string;
    courseCode: string;
    title: string;
    fileName: string;
    fileType: MaterialFileType;
    fileSizeBytes: number;
    summaryMarkdown: string;
    keyPoints: string[];
    excerptText: string;
    flashcards: FlashcardItem[];
    suggestedCourseTitle?: string;
  }) => Promise<void>;
  onToggleMaterialFlag: (
    materialId: string,
    patch: Partial<{ bookmarked: boolean; reviewed: boolean }>
  ) => Promise<void>;
  onDeleteMaterial: (materialId: string, deckId?: string) => Promise<void>;
  onUpdateDeckMastered: (deckId: string, masteredIds: string[]) => Promise<void>;
  onUpdateStudyState: (
    patch: Partial<{ notes: string; confidence: ConfidenceLevel; completedTopics: string[] }>
  ) => Promise<void>;
  onOpenConverter: (courseId: string) => void;
  onStartExam: (exam: MockExamRecord, mode: 'exam' | 'practice') => void;
  onReviewAttempt: (exam: MockExamRecord, attempt: ExamAttemptRecord) => void;
  onDeleteExam: (examId: string) => Promise<void>;
}

type DetailTab = 'materials' | 'flashcards' | 'mocks' | 'notes';

export function CourseDetailView({
  course,
  materials,
  decks,
  exams,
  attempts,
  onBack,
  onEditCourse,
  onSaveMaterial,
  onToggleMaterialFlag,
  onDeleteMaterial,
  onUpdateDeckMastered,
  onUpdateStudyState,
  onOpenConverter,
  onStartExam,
  onReviewAttempt,
  onDeleteExam,
}: CourseDetailViewProps) {
  const [subTab, setSubTab] = useState<DetailTab>('materials');
  const [uploadMode, setUploadMode] = useState<'file' | 'paste'>('file');
  const [showUploadForm, setShowUploadForm] = useState(materials.length === 0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [pastedNotes, setPastedNotes] = useState('');
  const [materialTitle, setMaterialTitle] = useState('');
  const [processing, setProcessing] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [activeMaterialId, setActiveMaterialId] = useState<string | null>(materials[0]?.id ?? null);
  const [readerTab, setReaderTab] = useState<'guide' | 'pdf' | 'source'>('guide');
  const [readerFontSize, setReaderFontSize] = useState<'sm' | 'base' | 'lg'>('base');
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Flashcard state
  const [activeDeckId, setActiveDeckId] = useState<string | null>(decks[0]?.id ?? null);
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [shuffleOrder, setShuffleOrder] = useState<number[] | null>(null);

  // Notes & topics state
  const [notesDraft, setNotesDraft] = useState(course.notes);
  const [notesSaving, setNotesSaving] = useState(false);
  const [notesSavedMsg, setNotesSavedMsg] = useState(false);
  const [newTopic, setNewTopic] = useState('');

  const countdown = useMemo(
    () => formatCountdown(course.examDate, course.slotKey),
    [course.examDate, course.slotKey]
  );
  const activeMaterial = useMemo(
    () => materials.find((m) => m.id === activeMaterialId) ?? materials[0] ?? null,
    [materials, activeMaterialId]
  );
  const activeDeck = useMemo(
    () => decks.find((d) => d.id === activeDeckId) ?? decks[0] ?? null,
    [decks, activeDeckId]
  );

  const orderedCards = useMemo(() => {
    if (!activeDeck) return [];
    if (shuffleOrder && shuffleOrder.length === activeDeck.cards.length) {
      return shuffleOrder.map((idx) => activeDeck.cards[idx]).filter(Boolean);
    }
    return activeDeck.cards;
  }, [activeDeck, shuffleOrder]);

  const currentCard = orderedCards[cardIndex] ?? null;

  const handleMaterialSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploadError(null);
    if (uploadMode === 'file' && !selectedFile) {
      setUploadError('Please choose a course material file (.pdf, .docx, .doc, .txt, .md, or image).');
      return;
    }
    if (uploadMode === 'paste' && !pastedNotes.trim()) {
      setUploadError('Please paste your study notes before processing.');
      return;
    }

    setProcessing(true);
    try {
      const fd = new FormData();
      fd.append('courseCode', course.code);
      fd.append('courseTitle', course.title);
      if (materialTitle.trim()) fd.append('title', materialTitle.trim());
      if (uploadMode === 'file' && selectedFile) {
        fd.append('file', selectedFile);
      } else {
        fd.append('rawText', pastedNotes.trim());
      }

      const res = await fetch('/api/materials/process', {
        method: 'POST',
        body: fd,
      });
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        throw new Error(
          'Uploading new files requires the server version of the app. All 11 built-in study guides and flashcards work offline right here.'
        );
      }
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to process course material.');
      }

      await onSaveMaterial({
        courseId: course.id,
        courseCode: course.code,
        title: data.title,
        fileName: data.fileName,
        fileType: data.fileType,
        fileSizeBytes: data.fileSizeBytes,
        summaryMarkdown: data.summaryMarkdown,
        keyPoints: data.keyPoints,
        excerptText: data.excerptText,
        flashcards: data.flashcards || [],
        suggestedCourseTitle: data.suggestedCourseTitle || '',
      });

      setSelectedFile(null);
      setPastedNotes('');
      setMaterialTitle('');
      if (fileInputRef.current) fileInputRef.current.value = '';
      setShowUploadForm(false);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Unable to upload material.');
    } finally {
      setProcessing(false);
    }
  };

  const handleToggleMastered = async (cardId: string) => {
    if (!activeDeck) return;
    const exists = activeDeck.masteredIds.includes(cardId);
    const next = exists
      ? activeDeck.masteredIds.filter((id) => id !== cardId)
      : [...activeDeck.masteredIds, cardId];
    await onUpdateDeckMastered(activeDeck.id, next);
  };

  const handleShuffle = () => {
    if (!activeDeck) return;
    const indices = activeDeck.cards.map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    setShuffleOrder(indices);
    setCardIndex(0);
    setIsFlipped(false);
  };

  const handleSaveNotes = async () => {
    setNotesSaving(true);
    setNotesSavedMsg(false);
    try {
      await onUpdateStudyState({ notes: notesDraft });
      setNotesSavedMsg(true);
      setTimeout(() => setNotesSavedMsg(false), 2500);
    } finally {
      setNotesSaving(false);
    }
  };

  const handleAddTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTopic.trim();
    if (!trimmed) return;
    if (course.completedTopics.includes(trimmed) || course.completedTopics.length >= 40) return;
    await onUpdateStudyState({ completedTopics: [...course.completedTopics, trimmed] });
    setNewTopic('');
  };

  const handleRemoveTopic = async (topic: string) => {
    await onUpdateStudyState({
      completedTopics: course.completedTopics.filter((t) => t !== topic),
    });
  };

  const fontSizeClass =
    readerFontSize === 'sm' ? 'text-sm' : readerFontSize === 'lg' ? 'text-[17px]' : 'text-[15.5px]';

  return (
    <div className="space-y-5">
      {/* Top breadcrumb */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 min-h-[44px] pr-3 text-sm font-medium text-[#4b5d7a] dark:text-[#9db0ce] hover:text-[#0f1f3d] dark:hover:text-[#edf2fc] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6] rounded-xl"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to timetable
        </button>

        <button
          type="button"
          onClick={onEditCourse}
          className="inline-flex items-center gap-1.5 min-h-[40px] px-3.5 rounded-xl bg-white dark:bg-[#121c30] hover:bg-[#e5edf9] dark:hover:bg-[#223354] text-[#0f1f3d] dark:text-[#edf2fc] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none text-xs font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
        >
          <Edit3 className="w-3.5 h-3.5 text-[#1d5fd6] dark:text-[#7ab0ff]" />
          Edit course
        </button>
      </div>

      {/* Full-width responsive container (stacks cleanly on portrait & short mobile landscape) */}
      <div className="space-y-5 min-w-0">
        {/* Course summary panel */}
        <section className="course-landscape-compact rounded-3xl bg-white dark:bg-[#121c30] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none p-5 sm:p-6 min-w-0 overflow-hidden">
          <div className="course-landscape-compact-header flex flex-col lg:flex-row lg:items-start justify-between gap-4 min-w-0">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-[#4b5d7a] dark:text-[#9db0ce] tabular-nums">
                {DEPARTMENT_LABELS[course.department]}
                <span className="mx-2">·</span>
                <span>{countdown.label}</span>
              </p>
              <h1 className="mt-1 font-display text-2xl sm:text-3xl font-semibold text-[#0f1f3d] dark:text-[#edf2fc] leading-tight">
                {course.code}
                {course.title ? (
                  <span className="text-[#4b5d7a] dark:text-[#9db0ce] font-medium">
                    {' '}— {course.title}
                  </span>
                ) : null}
              </h1>
              <p className="mt-1.5 text-xs sm:text-sm tabular-nums text-[#4b5d7a] dark:text-[#9db0ce]">
                {course.dayLabel} · {course.timeSlot} · {formatDuration(course.durationMinutes)}
                {course.venue ? ` · ${course.venue}` : ''}
              </p>
            </div>

            {/* Readiness segmented control */}
            <div className="shrink-0 max-w-full">
              <p className="text-[11px] font-medium text-[#4b5d7a] dark:text-[#9db0ce] mb-1.5">
                Confidence
              </p>
              <div className="inline-flex flex-wrap sm:flex-nowrap p-1 rounded-xl bg-[#eef3fb] dark:bg-[#1a2844] max-w-full">
                {(['unstarted', 'reviewing', 'ready'] as ConfidenceLevel[]).map((level) => {
                  const active = course.confidence === level;
                  const label =
                    level === 'unstarted'
                      ? 'Unstarted'
                      : level === 'reviewing'
                      ? 'Reviewing'
                      : 'Ready';
                  return (
                    <button
                      key={level}
                      type="button"
                      onClick={() => onUpdateStudyState({ confidence: level })}
                      className={`min-h-[34px] px-2.5 sm:px-3 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6] ${
                        active
                          ? level === 'ready'
                            ? 'bg-[#1d5fd6] text-white'
                            : 'bg-white dark:bg-[#223354] text-[#0f1f3d] dark:text-[#edf2fc] shadow-[0_1px_2px_rgba(15,31,61,0.06)] dark:shadow-none'
                          : 'text-[#4b5d7a] dark:text-[#9db0ce]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Course section sub-navigation */}
          <div className="mt-4 sm:mt-5 p-1 rounded-2xl bg-[#f4f7fc] dark:bg-[#1a2844] flex items-center gap-1 overflow-x-auto max-w-full">
            {(
              [
                { id: 'materials', label: `Materials (${materials.length})` },
                { id: 'flashcards', label: `Flashcards (${decks.reduce((acc, d) => acc + d.cards.length, 0)})` },
                { id: 'mocks', label: `Mock exams (${exams.length})` },
                { id: 'notes', label: 'Notes & checklist' },
              ] as { id: DetailTab; label: string }[]
            ).map((tab) => {
              const active = subTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSubTab(tab.id)}
                  className={`min-h-[40px] px-3.5 sm:px-4 rounded-xl text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6] ${
                    active
                      ? 'bg-[#1d5fd6] text-white'
                      : 'text-[#4b5d7a] dark:text-[#9db0ce] hover:text-[#0f1f3d] dark:hover:text-[#edf2fc] hover:bg-white/60 dark:hover:bg-[#223354]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </section>

        {/* Active Tab Body */}
        <div className="space-y-5 min-w-0">
          {/* MATERIALS TAB */}
          {subTab === 'materials' && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="font-display text-lg sm:text-xl font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
                  Course materials
                </h2>
                <button
                  type="button"
                  onClick={() => setShowUploadForm((v) => !v)}
                  className="inline-flex items-center gap-1.5 min-h-[40px] px-4 rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-xs sm:text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
                >
                  <FileUp className="w-4 h-4" />
                  {showUploadForm ? 'Hide uploader' : 'Upload material'}
                </button>
              </div>

              {showUploadForm && (
                <form
                  onSubmit={handleMaterialSubmit}
                  className="rounded-3xl bg-white dark:bg-[#121c30] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none p-5 space-y-4"
                >
                  <div className="flex items-center justify-between gap-3 flex-wrap">
                    <div>
                      <h3 className="font-display text-sm font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
                        Upload notes, slides, or handouts
                      </h3>
                      <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce]">
                        Supports PDF, Word (.docx / .doc), TXT, Markdown, or photos of notes (up to 15 MB).
                      </p>
                    </div>
                    <div className="inline-flex p-1 rounded-xl bg-[#eef3fb] dark:bg-[#1a2844]">
                      <button
                        type="button"
                        onClick={() => setUploadMode('file')}
                        className={`min-h-[34px] px-3 rounded-lg text-xs font-medium cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6] ${
                          uploadMode === 'file'
                            ? 'bg-white dark:bg-[#223354] text-[#0f1f3d] dark:text-[#edf2fc] shadow-[0_1px_2px_rgba(15,31,61,0.06)] dark:shadow-none'
                            : 'text-[#4b5d7a] dark:text-[#9db0ce]'
                        }`}
                      >
                        Upload file
                      </button>
                      <button
                        type="button"
                        onClick={() => setUploadMode('paste')}
                        className={`min-h-[34px] px-3 rounded-lg text-xs font-medium cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6] ${
                          uploadMode === 'paste'
                            ? 'bg-white dark:bg-[#223354] text-[#0f1f3d] dark:text-[#edf2fc] shadow-[0_1px_2px_rgba(15,31,61,0.06)] dark:shadow-none'
                            : 'text-[#4b5d7a] dark:text-[#9db0ce]'
                        }`}
                      >
                        Paste text
                      </button>
                    </div>
                  </div>

                  {uploadError && (
                    <div className="rounded-xl bg-[#fdecec] dark:bg-[#33181a] px-3.5 py-2.5 text-sm text-[#c02626] dark:text-[#fca5a5]">
                      {uploadError}
                    </div>
                  )}

                  <label className="block">
                    <span className="text-xs font-medium text-[#4b5d7a] dark:text-[#9db0ce]">
                      Material title (optional)
                    </span>
                    <input
                      type="text"
                      value={materialTitle}
                      onChange={(e) => setMaterialTitle(e.target.value)}
                      placeholder={`e.g. ${course.code} Week 1–4 Lecture Handout`}
                      maxLength={200}
                      className="mt-1 w-full min-h-[44px] px-3.5 rounded-xl bg-[#f4f7fc] dark:bg-[#1a2844] text-[#0f1f3d] dark:text-[#edf2fc] placeholder:text-[#667896] dark:placeholder:text-[#7d93b5] text-sm focus:outline-none focus:ring-2 focus:ring-[#1d5fd6]"
                    />
                  </label>

                  {uploadMode === 'file' ? (
                    <div
                      onClick={() => fileInputRef.current?.click()}
                      className="rounded-2xl bg-[#f4f7fc] dark:bg-[#1a2844] hover:bg-[#e5edf9] dark:hover:bg-[#223354] p-6 text-center cursor-pointer transition-colors"
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept=".pdf,.docx,.doc,.txt,.md,.png,.jpg,.jpeg,.webp"
                        onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                        className="hidden"
                      />
                      <UploadCloud className="w-7 h-7 text-[#1d5fd6] dark:text-[#7ab0ff] mx-auto mb-2" />
                      {selectedFile ? (
                        <div>
                          <p className="text-sm font-semibold text-[#1d5fd6] dark:text-[#7ab0ff] break-all">
                            {selectedFile.name}
                          </p>
                          <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce] mt-0.5 tabular-nums">
                            {formatBytes(selectedFile.size)} · Tap to change file
                          </p>
                        </div>
                      ) : (
                        <div>
                          <p className="text-sm font-medium text-[#0f1f3d] dark:text-[#edf2fc]">
                            Tap to pick a course material file
                          </p>
                          <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce] mt-1">
                            Builds a structured study guide and flashcard deck automatically
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (
                    <textarea
                      value={pastedNotes}
                      onChange={(e) => setPastedNotes(e.target.value)}
                      rows={6}
                      placeholder="Paste lecture notes, key definitions, or handout text here..."
                      className="w-full rounded-xl bg-[#f4f7fc] dark:bg-[#1a2844] text-[#0f1f3d] dark:text-[#edf2fc] placeholder:text-[#667896] dark:placeholder:text-[#7d93b5] p-3.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#1d5fd6]"
                    />
                  )}

                  <div className="flex items-center justify-end gap-2.5">
                    {materials.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowUploadForm(false)}
                        className="min-h-[44px] px-4 rounded-xl bg-[#eef3fb] dark:bg-[#1a2844] hover:bg-[#e5edf9] dark:hover:bg-[#223354] text-[#0f1f3d] dark:text-[#edf2fc] text-sm font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
                      >
                        Cancel
                      </button>
                    )}
                    <button
                      type="submit"
                      disabled={processing}
                      className="inline-flex items-center gap-2 min-h-[44px] px-5 rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
                    >
                      {processing ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" />
                          Building study guide...
                        </>
                      ) : (
                        <>
                          <UploadCloud className="w-4 h-4" />
                          Process material
                        </>
                      )}
                    </button>
                  </div>
                </form>
              )}

              {/* Saved Materials List + Reader */}
              {materials.length > 0 ? (
                <div className="grid grid-cols-1 lg:grid-cols-[270px_minmax(0,1fr)] gap-4 items-start">
                  <div className="space-y-2">
                    {materials.map((mat) => {
                      const isActive = activeMaterial?.id === mat.id;
                      return (
                        <button
                          key={mat.id}
                          type="button"
                          onClick={() => {
                            setActiveMaterialId(mat.id);
                            setReaderTab('guide');
                          }}
                          className={`w-full text-left rounded-2xl p-3.5 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6] ${
                            isActive
                              ? 'bg-[#e8f0fe] dark:bg-[#172a4f]'
                              : 'bg-white dark:bg-[#121c30] hover:bg-[#e5edf9]/60 dark:hover:bg-[#1a2844] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none'
                          }`}
                        >
                          <p
                            className={`text-sm font-semibold line-clamp-2 ${
                              isActive
                                ? 'text-[#1d5fd6] dark:text-[#7ab0ff]'
                                : 'text-[#0f1f3d] dark:text-[#edf2fc]'
                            }`}
                          >
                            {mat.title}
                          </p>
                          <p className="mt-1 text-xs text-[#4b5d7a] dark:text-[#9db0ce] truncate tabular-nums">
                            {mat.fileType.toUpperCase()} · {formatBytes(mat.fileSizeBytes)}
                            {mat.pageCount ? ` · ${mat.pageCount} pages` : ''}
                            {mat.reviewed ? ' · Reviewed' : ''}
                            {mat.bookmarked ? ' · Saved' : ''}
                          </p>
                        </button>
                      );
                    })}
                  </div>

                  {activeMaterial && (
                    <article className="rounded-3xl bg-white dark:bg-[#121c30] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none overflow-hidden min-w-0">
                      <div className="px-4 sm:px-5 py-4 flex flex-col lg:flex-row lg:items-start justify-between gap-3 min-w-0">
                        <div className="min-w-0 flex-1">
                          <h3 className="font-display text-lg sm:text-xl font-semibold text-[#0f1f3d] dark:text-[#edf2fc] leading-snug">
                            {activeMaterial.title}
                          </h3>
                          <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce] truncate mt-0.5 tabular-nums">
                            {activeMaterial.fileName}
                            {activeMaterial.pageCount ? ` · ${activeMaterial.pageCount} pages` : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0 flex-wrap">
                          {activeMaterial.pdfUrl && (
                            <button
                              type="button"
                              onClick={() => onOpenConverter(course.id)}
                              className="inline-flex items-center gap-1 min-h-[38px] px-3 rounded-xl text-xs font-medium bg-[#e8f0fe] dark:bg-[#172a4f] text-[#1d5fd6] dark:text-[#7ab0ff] hover:bg-[#d6e4fd] dark:hover:bg-[#223354] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
                            >
                              <FileCheck2 className="w-3.5 h-3.5" />
                              Mock exam
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              onToggleMaterialFlag(activeMaterial.id, {
                                reviewed: !activeMaterial.reviewed,
                              })
                            }
                            className={`inline-flex items-center gap-1 min-h-[38px] px-3 rounded-xl text-xs font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6] ${
                              activeMaterial.reviewed
                                ? 'bg-[#1d5fd6] text-white'
                                : 'bg-[#eef3fb] dark:bg-[#1a2844] text-[#4b5d7a] dark:text-[#9db0ce]'
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            {activeMaterial.reviewed ? 'Reviewed' : 'Mark done'}
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              onToggleMaterialFlag(activeMaterial.id, {
                                bookmarked: !activeMaterial.bookmarked,
                              })
                            }
                            aria-label="Toggle bookmark"
                            className={`min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6] ${
                              activeMaterial.bookmarked
                                ? 'bg-[#fef3c7] dark:bg-[#3a2f15] text-[#b45309] dark:text-[#fcd34d]'
                                : 'bg-[#eef3fb] dark:bg-[#1a2844] text-[#4b5d7a] dark:text-[#9db0ce]'
                            }`}
                          >
                            <Bookmark className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const linkedDeck = decks.find((d) => d.materialId === activeMaterial.id);
                              onDeleteMaterial(activeMaterial.id, linkedDeck?.id);
                            }}
                            aria-label="Delete material"
                            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-[#fdecec] dark:bg-[#33181a] text-[#c02626] dark:text-[#fca5a5] hover:opacity-90 transition-opacity cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c02626]"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="px-4 sm:px-5 py-2.5 bg-[#eef3fb] dark:bg-[#1a2844] flex flex-wrap items-center justify-between gap-2.5">
                        <div className="inline-flex flex-wrap p-0.5 rounded-lg bg-[#e2ebf8] dark:bg-[#121c30]">
                          <button
                            type="button"
                            onClick={() => setReaderTab('guide')}
                            className={`min-h-[32px] px-3 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6] ${
                              readerTab === 'guide'
                                ? 'bg-white dark:bg-[#223354] text-[#0f1f3d] dark:text-[#edf2fc] shadow-[0_1px_2px_rgba(15,31,61,0.06)] dark:shadow-none'
                                : 'text-[#4b5d7a] dark:text-[#9db0ce]'
                            }`}
                          >
                            Study guide
                          </button>
                          {activeMaterial.pdfUrl && (
                            <button
                              type="button"
                              onClick={() => setReaderTab('pdf')}
                              className={`min-h-[32px] px-3 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6] ${
                                readerTab === 'pdf'
                                  ? 'bg-white dark:bg-[#223354] text-[#0f1f3d] dark:text-[#edf2fc] shadow-[0_1px_2px_rgba(15,31,61,0.06)] dark:shadow-none'
                                  : 'text-[#4b5d7a] dark:text-[#9db0ce]'
                              }`}
                            >
                              Original PDF
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setReaderTab('source')}
                            className={`min-h-[32px] px-3 rounded-md text-xs font-medium whitespace-nowrap cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6] ${
                              readerTab === 'source'
                                ? 'bg-white dark:bg-[#223354] text-[#0f1f3d] dark:text-[#edf2fc] shadow-[0_1px_2px_rgba(15,31,61,0.06)] dark:shadow-none'
                                : 'text-[#4b5d7a] dark:text-[#9db0ce]'
                            }`}
                          >
                            Source text
                          </button>
                        </div>

                        {readerTab !== 'pdf' && (
                          <div className="flex items-center gap-1">
                            {(['sm', 'base', 'lg'] as const).map((sz) => (
                              <button
                                key={sz}
                                type="button"
                                onClick={() => setReaderFontSize(sz)}
                                className={`min-h-[32px] min-w-[32px] rounded-lg text-xs font-medium cursor-pointer transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6] ${
                                  readerFontSize === sz
                                    ? 'bg-[#1d5fd6] text-white'
                                    : 'text-[#4b5d7a] dark:text-[#9db0ce] hover:bg-white/60 dark:hover:bg-[#223354]'
                                }`}
                              >
                                {sz === 'sm' ? 'A-' : sz === 'base' ? 'A' : 'A+'}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="p-4 sm:p-6 overflow-x-auto">
                        {readerTab === 'pdf' && activeMaterial.pdfUrl ? (
                          <div className="space-y-3">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-2xl bg-[#f4f7fc] dark:bg-[#1a2844] p-3.5">
                              <div className="min-w-0">
                                <p className="text-sm font-medium text-[#0f1f3d] dark:text-[#edf2fc] truncate">
                                  {activeMaterial.fileName}
                                </p>
                                <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce] tabular-nums">
                                  {formatBytes(activeMaterial.fileSizeBytes)}
                                  {activeMaterial.pageCount ? ` · ${activeMaterial.pageCount} pages` : ''}
                                </p>
                              </div>
                              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                                <a
                                  href={activeMaterial.pdfUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-xs font-medium transition-colors"
                                >
                                  <ExternalLink className="w-3.5 h-3.5" />
                                  Open PDF
                                </a>
                                <a
                                  href={activeMaterial.pdfUrl}
                                  download={activeMaterial.fileName}
                                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-white dark:bg-[#223354] text-[#0f1f3d] dark:text-[#edf2fc] text-xs font-medium hover:bg-[#e8f0fe] dark:hover:bg-[#172a4f] transition-colors"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                  Download
                                </a>
                              </div>
                            </div>
                            <iframe
                              src={activeMaterial.pdfUrl}
                              title={activeMaterial.title}
                              className="w-full h-[65dvh] min-h-[380px] rounded-2xl bg-white"
                            />
                            <p className="text-xs text-[#667896] dark:text-[#7d93b5] text-center">
                              If the inline preview does not display on your mobile browser, tap Open PDF or Download above.
                            </p>
                          </div>
                        ) : readerTab === 'guide' ? (
                          <>
                            {activeMaterial.keyPoints.length > 0 && (
                              <div className="mb-5 rounded-2xl bg-[#eef3fb] dark:bg-[#1a2844] p-4">
                                <p className="text-xs font-semibold text-[#1d5fd6] dark:text-[#7ab0ff] mb-1.5">
                                  Key topics covered
                                </p>
                                <p className="text-sm text-[#0f1f3d] dark:text-[#edf2fc] leading-relaxed">
                                  {activeMaterial.keyPoints.join(' · ')}
                                </p>
                              </div>
                            )}
                            <div className={`study-prose max-w-[70ch] ${fontSizeClass}`}>
                              <ReactMarkdown>{activeMaterial.summaryMarkdown}</ReactMarkdown>
                            </div>
                          </>
                        ) : (
                          <div className={`whitespace-pre-wrap leading-relaxed text-[#0f1f3d] dark:text-[#edf2fc] max-w-[72ch] ${fontSizeClass}`}>
                            {activeMaterial.excerptText || 'No raw text excerpt available for this file.'}
                          </div>
                        )}
                      </div>
                    </article>
                  )}
                </div>
              ) : !showUploadForm ? (
                <div className="rounded-3xl bg-white dark:bg-[#121c30] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none p-8 text-center">
                  <FileText className="w-8 h-8 text-[#667896] dark:text-[#7d93b5] mx-auto mb-2" />
                  <p className="text-sm font-medium text-[#0f1f3d] dark:text-[#edf2fc]">
                    No course material uploaded yet for {course.code}.
                  </p>
                  <button
                    type="button"
                    onClick={() => setShowUploadForm(true)}
                    className="mt-4 min-h-[44px] px-5 rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-sm font-medium transition-colors cursor-pointer"
                  >
                    Upload your first handout
                  </button>
                </div>
              ) : null}
            </div>
          )}

          {/* FLASHCARDS TAB */}
          {subTab === 'flashcards' && (
            <div className="space-y-4">
              {decks.length === 0 ? (
                <div className="rounded-3xl bg-white dark:bg-[#121c30] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none p-8 text-center">
                  <Layers className="w-8 h-8 text-[#667896] dark:text-[#7d93b5] mx-auto mb-2" />
                  <p className="text-sm font-medium text-[#0f1f3d] dark:text-[#edf2fc]">
                    Upload a course material to automatically build flashcards for {course.code}.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSubTab('materials');
                      setShowUploadForm(true);
                    }}
                    className="mt-4 min-h-[44px] px-5 rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-sm font-medium transition-colors cursor-pointer"
                  >
                    Go to materials
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 overflow-x-auto">
                      {decks.map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => {
                            setActiveDeckId(d.id);
                            setCardIndex(0);
                            setIsFlipped(false);
                            setShuffleOrder(null);
                          }}
                          className={`min-h-[38px] px-3.5 rounded-xl text-xs font-medium whitespace-nowrap transition-colors cursor-pointer tabular-nums focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6] ${
                            activeDeck?.id === d.id
                              ? 'bg-[#1d5fd6] text-white'
                              : 'bg-white dark:bg-[#121c30] text-[#4b5d7a] dark:text-[#9db0ce] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none'
                          }`}
                        >
                          {d.title} ({d.masteredIds.length}/{d.cards.length})
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={handleShuffle}
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 rounded-xl bg-white dark:bg-[#121c30] hover:bg-[#e5edf9] dark:hover:bg-[#223354] text-[#0f1f3d] dark:text-[#edf2fc] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none text-xs font-medium transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
                    >
                      <Shuffle className="w-3.5 h-3.5 text-[#1d5fd6] dark:text-[#7ab0ff]" />
                      Shuffle
                    </button>
                  </div>

                  {activeDeck && currentCard && (
                    <div className="max-w-2xl mx-auto space-y-4">
                      <div className="flex items-center justify-between text-xs text-[#4b5d7a] dark:text-[#9db0ce] tabular-nums">
                        <span>
                          Card {cardIndex + 1} of {orderedCards.length}
                        </span>
                        <span>{activeDeck.masteredIds.length} mastered</span>
                      </div>

                      {/* Flip card */}
                      <div
                        className="card-perspective cursor-pointer select-none focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6] rounded-3xl"
                        onClick={() => setIsFlipped((f) => !f)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === ' ' || e.key === 'Enter') {
                            e.preventDefault();
                            setIsFlipped((f) => !f);
                          }
                        }}
                        aria-label="Flip flashcard"
                      >
                        <div className={`card-flip-inner relative min-h-[260px] flashcard-landscape-height ${isFlipped ? 'is-flipped' : ''}`}>
                          {/* Front — borderless clean white */}
                          <div className="card-face absolute inset-0 rounded-3xl bg-white dark:bg-[#121c30] shadow-[0_4px_18px_rgba(15,31,61,0.06)] dark:shadow-none p-6 sm:p-8 flex flex-col justify-between">
                            <div className="flex items-center justify-between text-xs text-[#4b5d7a] dark:text-[#9db0ce]">
                              <span>{currentCard.topic || 'Concept'}</span>
                              <span>Front · Tap to flip</span>
                            </div>
                            <p className="font-display text-xl sm:text-2xl font-medium text-center text-[#0f1f3d] dark:text-[#edf2fc] leading-snug my-4">
                              {currentCard.front}
                            </p>
                            <div className="flex items-center justify-center gap-1.5 text-xs text-[#1d5fd6] dark:text-[#7ab0ff]">
                              <RotateCw className="w-3.5 h-3.5" />
                              Show answer
                            </div>
                          </div>

                          {/* Back — 80% solid primary blue + 20% subtle gradient */}
                          <div className="card-face card-face-back absolute inset-0 rounded-3xl bg-blue-depth text-white p-6 sm:p-8 flex flex-col justify-between">
                            <div className="flex items-center justify-between text-xs text-white/80">
                              <span>{currentCard.topic || 'Answer'}</span>
                              <span>Back · Tap to flip</span>
                            </div>
                            <p className="text-base sm:text-lg text-center leading-relaxed my-4">
                              {currentCard.back}
                            </p>
                            <p className="text-center text-xs text-white/80">
                              Tap to return to question
                            </p>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 flex-wrap sm:flex-nowrap">
                        <button
                          type="button"
                          onClick={() => {
                            setIsFlipped(false);
                            setCardIndex((i) => (i - 1 + orderedCards.length) % orderedCards.length);
                          }}
                          className="inline-flex items-center gap-1 min-h-[44px] px-3 sm:px-4 rounded-xl bg-white dark:bg-[#121c30] hover:bg-[#e5edf9] dark:hover:bg-[#223354] text-[#0f1f3d] dark:text-[#edf2fc] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none text-xs sm:text-sm font-medium shrink-0 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
                        >
                          <ChevronLeft className="w-4 h-4" />
                          Prev
                        </button>

                        <button
                          type="button"
                          onClick={() => handleToggleMastered(currentCard.id)}
                          className={`inline-flex items-center justify-center gap-1.5 min-h-[44px] px-3.5 sm:px-5 rounded-xl text-xs sm:text-sm font-medium cursor-pointer transition-colors whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6] ${
                            activeDeck.masteredIds.includes(currentCard.id)
                              ? 'bg-[#1d5fd6] text-white'
                              : 'bg-[#e8f0fe] dark:bg-[#172a4f] text-[#1d5fd6] dark:text-[#7ab0ff] hover:bg-[#d6e4fd] dark:hover:bg-[#223354]'
                          }`}
                        >
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          {activeDeck.masteredIds.includes(currentCard.id)
                            ? 'Mastered'
                            : 'Mark mastered'}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setIsFlipped(false);
                            setCardIndex((i) => (i + 1) % orderedCards.length);
                          }}
                          className="inline-flex items-center gap-1 min-h-[44px] px-3 sm:px-4 rounded-xl bg-white dark:bg-[#121c30] hover:bg-[#e5edf9] dark:hover:bg-[#223354] text-[#0f1f3d] dark:text-[#edf2fc] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none text-xs sm:text-sm font-medium shrink-0 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
                        >
                          Next
                          <ChevronRight className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* MOCK EXAMS TAB */}
          {subTab === 'mocks' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between gap-3 flex-wrap">
                <div>
                  <h2 className="font-display text-lg sm:text-xl font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
                    Mock exams for {course.code}
                  </h2>
                  <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce]">
                    Take your ready mock exam or convert an extra .doc, .docx, or PDF file.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenConverter(course.id)}
                  className="inline-flex items-center gap-1.5 min-h-[44px] px-4 rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-sm font-medium whitespace-nowrap transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
                >
                  <Plus className="w-4 h-4" />
                  Convert doc to exam
                </button>
              </div>

              {exams.length === 0 ? (
                <div className="rounded-3xl bg-white dark:bg-[#121c30] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none p-8 text-center">
                  <p className="text-sm font-medium text-[#0f1f3d] dark:text-[#edf2fc]">
                    No mock exams available yet for {course.code}.
                  </p>
                  <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce] mt-1">
                    Upload your past question .doc/.docx file or lecture handout to practice under timed conditions.
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenConverter(course.id)}
                    className="mt-4 min-h-[44px] px-5 rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-sm font-medium transition-colors cursor-pointer"
                  >
                    Upload exam document
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {exams.map((exam) => {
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
                        <div className="min-w-0 flex-1 space-y-1">
                          <h3 className="font-display text-base font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
                            {exam.title}
                          </h3>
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
            </div>
          )}

          {/* NOTES & CHECKLIST TAB */}
          {subTab === 'notes' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="rounded-3xl bg-white dark:bg-[#121c30] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-display text-lg font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
                    Revision notes
                  </h2>
                  {notesSavedMsg && (
                    <span className="text-xs font-medium text-[#0e7a48] dark:text-[#6ee7b7]">
                      Saved
                    </span>
                  )}
                </div>
                <textarea
                  value={notesDraft}
                  onChange={(e) => setNotesDraft(e.target.value)}
                  rows={8}
                  maxLength={5000}
                  placeholder={`Write key formulas, exam reminders, or weak spots for ${course.code}...`}
                  className="w-full rounded-xl bg-[#f4f7fc] dark:bg-[#1a2844] text-[#0f1f3d] dark:text-[#edf2fc] placeholder:text-[#667896] dark:placeholder:text-[#7d93b5] p-3.5 text-sm leading-relaxed focus:outline-none focus:ring-2 focus:ring-[#1d5fd6]"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    disabled={notesSaving}
                    onClick={handleSaveNotes}
                    className="min-h-[44px] px-5 rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-sm font-medium transition-colors disabled:opacity-60 cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
                  >
                    {notesSaving ? 'Saving...' : 'Save notes'}
                  </button>
                </div>
              </div>

              <div className="rounded-3xl bg-white dark:bg-[#121c30] shadow-[0_1px_2px_rgba(15,31,61,0.04)] dark:shadow-none p-5 space-y-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#0f1f3d] dark:text-[#edf2fc]">
                    Completed topics
                  </h2>
                  <p className="text-xs text-[#4b5d7a] dark:text-[#9db0ce] tabular-nums">
                    Log syllabus sections as you finish revising them ({course.completedTopics.length}/40).
                  </p>
                </div>
                <form onSubmit={handleAddTopic} className="flex gap-2">
                  <input
                    type="text"
                    value={newTopic}
                    onChange={(e) => setNewTopic(e.target.value)}
                    placeholder="e.g. Research methods chapter 3"
                    maxLength={120}
                    className="flex-1 min-h-[44px] px-3.5 rounded-xl bg-[#f4f7fc] dark:bg-[#1a2844] text-[#0f1f3d] dark:text-[#edf2fc] placeholder:text-[#667896] dark:placeholder:text-[#7d93b5] text-sm focus:outline-none focus:ring-2 focus:ring-[#1d5fd6]"
                  />
                  <button
                    type="submit"
                    className="min-h-[44px] px-4 rounded-xl bg-[#1d5fd6] hover:bg-[#164eb5] text-white text-sm font-medium shrink-0 transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
                  >
                    Add
                  </button>
                </form>

                {course.completedTopics.length === 0 ? (
                  <p className="text-xs text-[#667896] dark:text-[#7d93b5] py-4 text-center">
                    No topics checked off yet.
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {course.completedTopics.map((topic) => (
                      <li
                        key={topic}
                        className="px-3 py-2 rounded-xl bg-[#f4f7fc] dark:bg-[#1a2844] flex items-center justify-between gap-2 text-sm text-[#0f1f3d] dark:text-[#edf2fc]"
                      >
                        <span className="inline-flex items-center gap-2 min-w-0">
                          <CheckCircle2 className="w-4 h-4 text-[#1d5fd6] dark:text-[#7ab0ff] shrink-0" />
                          <span className="truncate">{topic}</span>
                        </span>
                        <button
                          type="button"
                          onClick={() => handleRemoveTopic(topic)}
                          aria-label={`Remove ${topic}`}
                          className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-[#667896] hover:text-[#c02626] hover:bg-[#fdecec] dark:hover:bg-[#33181a] transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#c02626]"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
