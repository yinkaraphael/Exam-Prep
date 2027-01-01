'use client';

import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, X } from 'lucide-react';
import {
  INITIAL_TIMETABLE_COURSES,
  type ConfidenceLevel,
  type Department,
  type MaterialFileType,
  type QuestionType,
  type SlotKey,
} from '@/lib/timetable';
import { PREBUILT_DECKS, PREBUILT_MATERIALS } from '@/lib/prebuiltGuides';
import { PREBUILT_EXAMS } from '@/lib/prebuiltExams';
import { withBasePath } from '@/lib/basePath';
import {
  EMPTY_LOCAL_STATE,
  generateLocalId,
  loadLocalState,
  saveLocalState,
  type LocalStudyState,
} from '@/lib/localStore';
import {
  createCourse,
  deleteExamAttempt,
  deleteMaterial,
  deleteMockExam,
  ensureUserProfile,
  loadAllUserData,
  saveExamAttempt,
  saveMaterialWithDeck,
  saveMockExam,
  toggleMaterialFlags,
  updateCourseMeta,
  updateCourseStudyState,
  updateDeckMastered,
  updateStudyGoal,
  updateUserThemePreference,
} from '@/lib/firestoreService';
import type {
  ActiveTab,
  CourseMaterialRecord,
  CourseRecord,
  ExamAttemptRecord,
  FlashcardDeckRecord,
  FlashcardItem,
  MockExamRecord,
  MockQuestion,
  UserProfile,
} from '@/lib/types';
import { useFirebase } from './FirebaseProvider';
import { LoginView } from './LoginView';
import { AppShell } from './AppShell';
import { ScheduleView } from './ScheduleView';
import { CoursesGridView } from './CoursesGridView';
import { CourseDetailView } from './CourseDetailView';
import { CourseModal } from './CourseModal';
import { MockExamsView } from './MockExamsView';
import { MockExamRunner } from './MockExamRunner';
import { ProgressView } from './ProgressView';

const DEFAULT_COURSES: CourseRecord[] = INITIAL_TIMETABLE_COURSES.map((seed) => ({
  ...seed,
  ownerId: 'local',
  notes: '',
  confidence: 'unstarted',
  completedTopics: [],
}));

const OFFICIAL_TITLE_MAP = new Map(
  INITIAL_TIMETABLE_COURSES.map((c) => [c.id, c.title])
);

function enrichCourseTitles(list: CourseRecord[]): CourseRecord[] {
  return list.map((c) => {
    const base = {
      ...c,
      title: c.title || OFFICIAL_TITLE_MAP.get(c.id) || '',
    };
    if (base.id === 'PSY225' && base.examDate === '2027-01-23' && base.slotKey === 'slot1') {
      return {
        ...base,
        timeSlot: '1:00 PM – 3:30 PM',
        slotKey: 'slot3',
      };
    }
    return base;
  });
}

function sortCourses(list: CourseRecord[]): CourseRecord[] {
  return [...list].sort(
    (a, b) => a.examDate.localeCompare(b.examDate) || a.slotKey.localeCompare(b.slotKey)
  );
}

export function StudyCompanionApp() {
  const { user, authReady, isAuthorized, emailVerified } = useFirebase();

  if (!authReady) {
    return (
      <div className="min-h-dvh w-full bg-[#f4f7fc] dark:bg-[#0c1322] flex flex-col items-center justify-center gap-3 text-[#4b5d7a] dark:text-[#9db0ce]">
        <Loader2 className="w-6 h-6 animate-spin text-[#1d5fd6] dark:text-[#7ab0ff]" />
        <p className="text-sm font-medium">Loading LiPrep...</p>
      </div>
    );
  }

  if (!user || !isAuthorized || !emailVerified) {
    return <LoginView />;
  }

  return <AuthenticatedStudyWorkspace key={user.uid} />;
}

function AuthenticatedStudyWorkspace() {
  const { user, authReady, authError, clearAuthError, theme, setTheme } = useFirebase();

  const [activeTab, setActiveTab] = useState<ActiveTab>('schedule');
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [converterCourseId, setConverterCourseId] = useState<string | null>(null);
  const [runningExam, setRunningExam] = useState<{
    exam: MockExamRecord;
    mode: 'exam' | 'practice';
    runKey: number;
    reviewAttempt?: ExamAttemptRecord | null;
  } | null>(null);

  const [courseModalOpen, setCourseModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<CourseRecord | null>(null);

  // Local device persistence (tracks prebuilt guide bookmarks & flashcard progress)
  const [localState, setLocalState] = useState<LocalStudyState>(EMPTY_LOCAL_STATE);
  const localHydratedRef = useRef(false);

  // Shared cloud workspace state
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [cloudCourses, setCloudCourses] = useState<CourseRecord[]>([]);
  const [cloudMaterials, setCloudMaterials] = useState<CourseMaterialRecord[]>([]);
  const [cloudDecks, setCloudDecks] = useState<FlashcardDeckRecord[]>([]);
  const [cloudExams, setCloudExams] = useState<MockExamRecord[]>([]);
  const [cloudAttempts, setCloudAttempts] = useState<ExamAttemptRecord[]>([]);
  const [loadedUid, setLoadedUid] = useState<string | null>(null);
  const [bannerError, setBannerError] = useState<string | null>(null);

  const uid = user?.uid ?? null;
  const loadingData = Boolean(authReady && uid && loadedUid !== uid && !bannerError);

  // Hydrate localStorage asynchronously after mount to avoid hydration mismatch
  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      const saved = loadLocalState();
      localHydratedRef.current = true;
      setLocalState(saved);
    });
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const updateLocal = useCallback(
    (updater: (prev: LocalStudyState) => LocalStudyState) => {
      setLocalState((prev) => {
        const next = updater(prev);
        saveLocalState(next);
        return next;
      });
    },
    []
  );

  // Optional cloud sync when signed in
  useEffect(() => {
    if (!authReady || !uid || !user) return;

    let cancelled = false;

    Promise.all([
      ensureUserProfile(uid, user.displayName || 'Li', user.email || ''),
      loadAllUserData(uid),
    ])
      .then(([prof, data]) => {
        if (cancelled) return;
        setProfile(prof);
        setCloudCourses(sortCourses(enrichCourseTitles(data.courses)));
        setCloudMaterials(data.materials);
        setCloudDecks(data.decks);
        setCloudExams(data.exams);
        setCloudAttempts(data.attempts);
        setBannerError(null);
        setLoadedUid(uid);
      })
      .catch((err) => {
        if (cancelled) return;
        setBannerError(
          err instanceof Error ? err.message : 'Unable to sync cloud study data. Local guides remain available.'
        );
        setLoadedUid(uid);
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, uid, user]);

  // Merged datasets: all 11 prebuilt PDF guides & flashcard decks are always available
  const activeCourses = useMemo(() => {
    if (uid && loadedUid === uid && cloudCourses.length > 0) {
      return cloudCourses;
    }
    if (localState.courses && localState.courses.length > 0) {
      return sortCourses(enrichCourseTitles(localState.courses));
    }
    return DEFAULT_COURSES;
  }, [uid, loadedUid, cloudCourses, localState.courses]);

  const activePrebuiltMaterials = useMemo(
    () =>
      PREBUILT_MATERIALS.filter(
        (m) => !localState.hiddenPrebuiltMaterialIds.includes(m.id)
      ).map((m) => {
        const flags = localState.materialFlags[m.id];
        const withPath = m.pdfUrl ? { ...m, pdfUrl: withBasePath(m.pdfUrl) } : m;
        return flags ? { ...withPath, ...flags } : withPath;
      }),
    [localState.hiddenPrebuiltMaterialIds, localState.materialFlags]
  );

  const activeMaterials = useMemo(() => {
    const userMats = uid && loadedUid === uid ? cloudMaterials : localState.materials;
    return [...userMats, ...activePrebuiltMaterials];
  }, [uid, loadedUid, cloudMaterials, localState.materials, activePrebuiltMaterials]);

  const activePrebuiltDecks = useMemo(
    () =>
      PREBUILT_DECKS.filter(
        (d) => !localState.hiddenPrebuiltMaterialIds.includes(d.materialId)
      ).map((d) => ({
        ...d,
        masteredIds: localState.deckMastered[d.id] ?? d.masteredIds,
      })),
    [localState.hiddenPrebuiltMaterialIds, localState.deckMastered]
  );

  const activeDecks = useMemo(() => {
    const userDecks = uid && loadedUid === uid ? cloudDecks : localState.decks;
    return [...userDecks, ...activePrebuiltDecks];
  }, [uid, loadedUid, cloudDecks, localState.decks, activePrebuiltDecks]);

  const activeExams = useMemo(() => {
    const userExams = uid && loadedUid === uid ? cloudExams : localState.exams;
    return [...userExams, ...PREBUILT_EXAMS];
  }, [uid, loadedUid, cloudExams, localState.exams]);

  const activeAttempts = useMemo(
    () => (uid && loadedUid === uid ? cloudAttempts : localState.attempts),
    [uid, loadedUid, cloudAttempts, localState.attempts]
  );

  const activeProfile: UserProfile | null = useMemo(() => {
    if (uid && profile) return profile;
    return {
      ownerId: 'local',
      displayName: 'Li',
      studyGoalPerDayMinutes: localState.studyGoalPerDayMinutes,
      themePreference: theme,
    };
  }, [uid, profile, localState.studyGoalPerDayMinutes, theme]);

  const selectedCourse = useMemo(
    () => (selectedCourseId ? activeCourses.find((c) => c.id === selectedCourseId) ?? null : null),
    [activeCourses, selectedCourseId]
  );

  const handleSelectTab = useCallback((tab: ActiveTab) => {
    setActiveTab(tab);
    setSelectedCourseId(null);
  }, []);

  const handleOpenCourse = useCallback((courseId: string) => {
    setSelectedCourseId(courseId);
  }, []);

  const handleOpenAddCourse = useCallback(() => {
    setEditingCourse(null);
    setCourseModalOpen(true);
  }, []);

  const handleSaveCourseModal = useCallback(
    async (data: {
      code: string;
      title: string;
      department: Department;
      examDate: string;
      dayLabel: string;
      timeSlot: string;
      slotKey: SlotKey;
      durationMinutes: number;
      venue: string;
    }) => {
      if (uid && loadedUid === uid) {
        if (editingCourse) {
          await updateCourseMeta(uid, editingCourse.id, data);
          setCloudCourses((prev) =>
            sortCourses(prev.map((c) => (c.id === editingCourse.id ? { ...c, ...data } : c)))
          );
        } else {
          const created = await createCourse(uid, data);
          setCloudCourses((prev) =>
            sortCourses([...prev.filter((c) => c.id !== created.id), created])
          );
        }
        return;
      }

      updateLocal((prev) => {
        const base = prev.courses && prev.courses.length > 0 ? prev.courses : DEFAULT_COURSES;
        if (editingCourse) {
          return {
            ...prev,
            courses: sortCourses(
              base.map((c) => (c.id === editingCourse.id ? { ...c, ...data } : c))
            ),
          };
        }
        const id = data.code.toUpperCase().replace(/[^A-Z0-9]/g, '') || generateLocalId('course');
        const created: CourseRecord = {
          id,
          ownerId: 'local',
          ...data,
          notes: '',
          confidence: 'unstarted',
          completedTopics: [],
        };
        return {
          ...prev,
          courses: sortCourses([...base.filter((c) => c.id !== created.id), created]),
        };
      });
    },
    [uid, loadedUid, editingCourse, updateLocal]
  );

  const handleSaveMaterial = useCallback(
    async (input: {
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
    }) => {
      if (uid && loadedUid === uid) {
        const { material, deck } = await saveMaterialWithDeck(uid, input);
        setCloudMaterials((prev) => [material, ...prev]);
        if (deck) setCloudDecks((prev) => [deck, ...prev]);
        if (input.suggestedCourseTitle) {
          const existingCourse = cloudCourses.find((c) => c.id === input.courseId);
          if (existingCourse && !existingCourse.title) {
            await updateCourseMeta(uid, existingCourse.id, {
              title: input.suggestedCourseTitle,
            });
            setCloudCourses((prev) =>
              prev.map((c) =>
                c.id === existingCourse.id ? { ...c, title: input.suggestedCourseTitle! } : c
              )
            );
          }
        }
        return;
      }

      const nowIso = { seconds: Math.floor(Date.now() / 1000) };
      const materialId = generateLocalId('mat');
      const material: CourseMaterialRecord = {
        id: materialId,
        ownerId: 'local',
        courseId: input.courseId,
        courseCode: input.courseCode,
        title: input.title,
        fileName: input.fileName,
        fileType: input.fileType,
        fileSizeBytes: input.fileSizeBytes,
        summaryMarkdown: input.summaryMarkdown,
        keyPoints: input.keyPoints,
        excerptText: input.excerptText,
        bookmarked: false,
        reviewed: false,
        createdAt: nowIso,
      };
      const deck: FlashcardDeckRecord | null =
        input.flashcards.length > 0
          ? {
              id: generateLocalId('deck'),
              ownerId: 'local',
              courseId: input.courseId,
              courseCode: input.courseCode,
              materialId,
              title: input.title,
              cards: input.flashcards,
              masteredIds: [],
              createdAt: nowIso,
            }
          : null;

      updateLocal((prev) => {
        const baseCourses =
          prev.courses && prev.courses.length > 0 ? prev.courses : DEFAULT_COURSES;
        const nextCourses =
          input.suggestedCourseTitle
            ? baseCourses.map((c) =>
                c.id === input.courseId && !c.title
                  ? { ...c, title: input.suggestedCourseTitle! }
                  : c
              )
            : baseCourses;
        return {
          ...prev,
          courses: nextCourses,
          materials: [material, ...prev.materials],
          decks: deck ? [deck, ...prev.decks] : prev.decks,
        };
      });
    },
    [uid, loadedUid, cloudCourses, updateLocal]
  );

  const handleToggleMaterialFlag = useCallback(
    async (materialId: string, patch: Partial<{ bookmarked: boolean; reviewed: boolean }>) => {
      if (materialId.startsWith('prebuilt-')) {
        updateLocal((prev) => ({
          ...prev,
          materialFlags: {
            ...prev.materialFlags,
            [materialId]: { ...prev.materialFlags[materialId], ...patch },
          },
        }));
        return;
      }

      if (uid && loadedUid === uid) {
        await toggleMaterialFlags(uid, materialId, patch);
        setCloudMaterials((prev) =>
          prev.map((m) => (m.id === materialId ? { ...m, ...patch } : m))
        );
        return;
      }

      updateLocal((prev) => ({
        ...prev,
        materials: prev.materials.map((m) =>
          m.id === materialId ? { ...m, ...patch } : m
        ),
      }));
    },
    [uid, loadedUid, updateLocal]
  );

  const handleDeleteMaterial = useCallback(
    async (materialId: string, deckId?: string) => {
      if (materialId.startsWith('prebuilt-')) {
        updateLocal((prev) => ({
          ...prev,
          hiddenPrebuiltMaterialIds: Array.from(
            new Set([...prev.hiddenPrebuiltMaterialIds, materialId])
          ),
        }));
        return;
      }

      if (uid && loadedUid === uid) {
        await deleteMaterial(uid, materialId, deckId);
        setCloudMaterials((prev) => prev.filter((m) => m.id !== materialId));
        if (deckId) setCloudDecks((prev) => prev.filter((d) => d.id !== deckId));
        return;
      }

      updateLocal((prev) => ({
        ...prev,
        materials: prev.materials.filter((m) => m.id !== materialId),
        decks: deckId ? prev.decks.filter((d) => d.id !== deckId) : prev.decks,
      }));
    },
    [uid, loadedUid, updateLocal]
  );

  const handleUpdateDeckMastered = useCallback(
    async (deckId: string, masteredIds: string[]) => {
      if (deckId.startsWith('prebuilt-')) {
        updateLocal((prev) => ({
          ...prev,
          deckMastered: {
            ...prev.deckMastered,
            [deckId]: masteredIds,
          },
        }));
        return;
      }

      if (uid && loadedUid === uid) {
        await updateDeckMastered(uid, deckId, masteredIds);
        setCloudDecks((prev) =>
          prev.map((d) => (d.id === deckId ? { ...d, masteredIds } : d))
        );
        return;
      }

      updateLocal((prev) => ({
        ...prev,
        decks: prev.decks.map((d) => (d.id === deckId ? { ...d, masteredIds } : d)),
      }));
    },
    [uid, loadedUid, updateLocal]
  );

  const handleUpdateStudyState = useCallback(
    async (
      courseId: string,
      patch: Partial<{ notes: string; confidence: ConfidenceLevel; completedTopics: string[] }>
    ) => {
      if (uid && loadedUid === uid) {
        await updateCourseStudyState(uid, courseId, patch);
        setCloudCourses((prev) =>
          prev.map((c) => (c.id === courseId ? { ...c, ...patch } : c))
        );
        return;
      }

      updateLocal((prev) => {
        const base = prev.courses && prev.courses.length > 0 ? prev.courses : DEFAULT_COURSES;
        return {
          ...prev,
          courses: base.map((c) => (c.id === courseId ? { ...c, ...patch } : c)),
        };
      });
    },
    [uid, loadedUid, updateLocal]
  );

  const handleSaveExam = useCallback(
    async (input: {
      courseId: string;
      courseCode: string;
      title: string;
      sourceFileName: string;
      instructions: string;
      durationMinutes: number;
      questionTypes: QuestionType[];
      questions: MockQuestion[];
    }): Promise<MockExamRecord> => {
      if (uid && loadedUid === uid) {
        const saved = await saveMockExam(uid, input);
        setCloudExams((prev) => [saved, ...prev]);
        return saved;
      }

      const saved: MockExamRecord = {
        id: generateLocalId('exam'),
        ownerId: 'local',
        courseId: input.courseId,
        courseCode: input.courseCode,
        title: input.title,
        sourceFileName: input.sourceFileName,
        instructions: input.instructions,
        durationMinutes: input.durationMinutes,
        totalQuestions: input.questions.length,
        questionTypes: input.questionTypes,
        questions: input.questions,
        createdAt: { seconds: Math.floor(Date.now() / 1000) },
      };
      updateLocal((prev) => ({
        ...prev,
        exams: [saved, ...prev.exams],
      }));
      return saved;
    },
    [uid, loadedUid, updateLocal]
  );

  const handleDeleteExam = useCallback(
    async (examId: string) => {
      if (examId.startsWith('prebuilt-exam-')) return;
      if (uid && loadedUid === uid) {
        await deleteMockExam(uid, examId);
        setCloudExams((prev) => prev.filter((e) => e.id !== examId));
        return;
      }
      updateLocal((prev) => ({
        ...prev,
        exams: prev.exams.filter((e) => e.id !== examId),
      }));
    },
    [uid, loadedUid, updateLocal]
  );

  const handleCompleteAttempt = useCallback(
    async (result: {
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
    }) => {
      if (uid && loadedUid === uid) {
        const saved = await saveExamAttempt(uid, result);
        setCloudAttempts((prev) => [saved, ...prev]);
        return;
      }

      const saved: ExamAttemptRecord = {
        id: generateLocalId('attempt'),
        ownerId: 'local',
        ...result,
        status: 'completed',
        createdAt: { seconds: Math.floor(Date.now() / 1000) },
      };
      updateLocal((prev) => ({
        ...prev,
        attempts: [saved, ...prev.attempts],
      }));
    },
    [uid, loadedUid, updateLocal]
  );

  const handleDeleteAttempt = useCallback(
    async (attemptId: string) => {
      if (uid && loadedUid === uid) {
        await deleteExamAttempt(uid, attemptId);
        setCloudAttempts((prev) => prev.filter((a) => a.id !== attemptId));
        return;
      }
      updateLocal((prev) => ({
        ...prev,
        attempts: prev.attempts.filter((a) => a.id !== attemptId),
      }));
    },
    [uid, loadedUid, updateLocal]
  );

  const handlePersistTheme = useCallback(
    (next: 'light' | 'dark') => {
      if (uid && loadedUid === uid) {
        void updateUserThemePreference(uid, next);
      }
    },
    [uid, loadedUid]
  );

  const handleUpdateGoal = useCallback(
    async (minutes: number) => {
      if (uid && loadedUid === uid) {
        await updateStudyGoal(uid, minutes);
        setProfile((prev) => (prev ? { ...prev, studyGoalPerDayMinutes: minutes } : prev));
        return;
      }
      updateLocal((prev) => ({
        ...prev,
        studyGoalPerDayMinutes: minutes,
      }));
    },
    [uid, loadedUid, updateLocal]
  );

  if (runningExam) {
    const priorAttempts = activeAttempts.filter((a) => a.examId === runningExam.exam.id);
    return (
      <MockExamRunner
        key={`${runningExam.exam.id}-${runningExam.mode}-${runningExam.runKey}-${
          runningExam.reviewAttempt?.id ?? 'new'
        }`}
        exam={runningExam.exam}
        mode={runningExam.mode}
        priorAttempts={priorAttempts}
        reviewAttempt={runningExam.reviewAttempt ?? null}
        onExit={() => setRunningExam(null)}
        onRetake={(nextMode) =>
          setRunningExam((prev) =>
            prev ? { exam: prev.exam, mode: nextMode, runKey: Date.now(), reviewAttempt: null } : null
          )
        }
        onCompleteAttempt={handleCompleteAttempt}
      />
    );
  }

  return (
    <AppShell
      activeTab={activeTab}
      onSelectTab={handleSelectTab}
      onPersistTheme={handlePersistTheme}
    >
      {(authError || bannerError) && (
        <div className="mb-4 rounded-2xl bg-[#fdecec] dark:bg-[#33181a] px-4 py-3 flex items-start justify-between gap-3 text-sm text-[#c02626] dark:text-[#fca5a5]">
          <span className="break-words">{authError || bannerError}</span>
          <button
            type="button"
            onClick={() => {
              clearAuthError();
              setBannerError(null);
            }}
            aria-label="Dismiss error"
            className="shrink-0 p-1 cursor-pointer rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1d5fd6]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {loadingData ? (
        <div className="py-20 flex flex-col items-center justify-center gap-3 text-[#4b5d7a] dark:text-[#9db0ce]">
          <Loader2 className="w-6 h-6 animate-spin text-[#1d5fd6] dark:text-[#7ab0ff]" />
          <p className="text-sm">Syncing your study account...</p>
        </div>
      ) : selectedCourse ? (
        <CourseDetailView
          course={selectedCourse}
          materials={activeMaterials.filter((m) => m.courseId === selectedCourse.id)}
          decks={activeDecks.filter((d) => d.courseId === selectedCourse.id)}
          exams={activeExams.filter((e) => e.courseId === selectedCourse.id)}
          attempts={activeAttempts.filter((a) => a.courseId === selectedCourse.id)}
          onBack={() => setSelectedCourseId(null)}
          onEditCourse={() => {
            setEditingCourse(selectedCourse);
            setCourseModalOpen(true);
          }}
          onSaveMaterial={handleSaveMaterial}
          onToggleMaterialFlag={handleToggleMaterialFlag}
          onDeleteMaterial={handleDeleteMaterial}
          onUpdateDeckMastered={handleUpdateDeckMastered}
          onUpdateStudyState={(patch) => handleUpdateStudyState(selectedCourse.id, patch)}
          onOpenConverter={(cid) => {
            setConverterCourseId(cid);
            setSelectedCourseId(null);
            setActiveTab('mocks');
          }}
          onStartExam={(exam, mode) =>
            setRunningExam({ exam, mode, runKey: Date.now(), reviewAttempt: null })
          }
          onReviewAttempt={(exam, attempt) =>
            setRunningExam({ exam, mode: attempt.mode, runKey: Date.now(), reviewAttempt: attempt })
          }
          onDeleteExam={handleDeleteExam}
        />
      ) : activeTab === 'schedule' ? (
        <ScheduleView
          courses={activeCourses}
          materials={activeMaterials}
          exams={activeExams}
          attempts={activeAttempts}
          isSignedIn={Boolean(uid && loadedUid === uid)}
          onOpenCourse={handleOpenCourse}
          onAddCourse={handleOpenAddCourse}
        />
      ) : activeTab === 'courses' ? (
        <CoursesGridView
          courses={activeCourses}
          materials={activeMaterials}
          decks={activeDecks}
          exams={activeExams}
          attempts={activeAttempts}
          onOpenCourse={handleOpenCourse}
          onAddCourse={handleOpenAddCourse}
        />
      ) : activeTab === 'mocks' ? (
        <MockExamsView
          key={converterCourseId || 'default'}
          courses={activeCourses}
          materials={activeMaterials}
          exams={activeExams}
          attempts={activeAttempts}
          initialCourseId={converterCourseId}
          onSaveExam={handleSaveExam}
          onStartExam={(exam, mode) =>
            setRunningExam({ exam, mode, runKey: Date.now(), reviewAttempt: null })
          }
          onReviewAttempt={(exam, attempt) =>
            setRunningExam({ exam, mode: attempt.mode, runKey: Date.now(), reviewAttempt: attempt })
          }
          onDeleteExam={handleDeleteExam}
        />
      ) : (
        <ProgressView
          courses={activeCourses}
          materials={activeMaterials}
          decks={activeDecks}
          exams={activeExams}
          attempts={activeAttempts}
          profile={activeProfile}
          theme={theme}
          isSignedIn={Boolean(uid && loadedUid === uid)}
          onOpenCourse={handleOpenCourse}
          onReviewAttempt={(exam, attempt) =>
            setRunningExam({ exam, mode: attempt.mode, runKey: Date.now(), reviewAttempt: attempt })
          }
          onDeleteAttempt={handleDeleteAttempt}
          onUpdateStudyGoal={handleUpdateGoal}
          onToggleTheme={() => {
            const next = theme === 'dark' ? 'light' : 'dark';
            setTheme(next);
            handlePersistTheme(next);
          }}
        />
      )}

      {courseModalOpen && (
        <CourseModal
          course={editingCourse}
          onClose={() => {
            setCourseModalOpen(false);
            setEditingCourse(null);
          }}
          onSave={handleSaveCourseModal}
        />
      )}
    </AppShell>
  );
}
