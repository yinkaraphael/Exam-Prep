'use client';

import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  where,
  limit,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { SHARED_WORKSPACE_ID } from './authAccess';
import { handleFirestoreError, OperationType } from './firestoreErrors';
import { INITIAL_TIMETABLE_COURSES } from './timetable';
import type { ConfidenceLevel, Department, MaterialFileType, QuestionType, SlotKey } from './timetable';
import type {
  CourseMaterialRecord,
  CourseRecord,
  ExamAttemptRecord,
  FlashcardDeckRecord,
  FlashcardItem,
  MockExamRecord,
  MockQuestion,
  UserProfile,
} from './types';
import { clampInt, clampStr, LIMITS, sanitizeId } from './validation';

const WS_ROOT = `workspaces/${SHARED_WORKSPACE_ID}`;

function makeDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return sanitizeId(`${prefix}-${Date.now()}-${rand}`);
}

export async function ensureUserProfile(
  uid: string,
  displayName: string,
  email: string
): Promise<UserProfile> {
  const path = `users/${uid}/profile/info`;
  try {
    const ref = doc(db, 'users', uid, 'profile', 'info');
    const snap = await getDoc(ref);
    if (snap.exists()) {
      return snap.data() as UserProfile;
    }
    const payload: UserProfile = {
      ownerId: uid,
      displayName: clampStr(displayName || 'Li', LIMITS.displayNameMax),
      email: clampStr(email || '', LIMITS.emailMax),
      studyGoalPerDayMinutes: 120,
      themePreference: 'light',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(ref, payload);
    return payload;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function updateUserThemePreference(uid: string, theme: 'light' | 'dark'): Promise<void> {
  const path = `users/${uid}/profile/info`;
  try {
    await updateDoc(doc(db, 'users', uid, 'profile', 'info'), {
      themePreference: theme,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateStudyGoal(uid: string, minutes: number): Promise<void> {
  const path = `users/${uid}/profile/info`;
  try {
    await updateDoc(doc(db, 'users', uid, 'profile', 'info'), {
      studyGoalPerDayMinutes: clampInt(minutes, LIMITS.studyGoalMin, LIMITS.studyGoalMax, 120),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

async function seedOrMigrateSharedWorkspace(uid: string): Promise<CourseRecord[]> {
  const coursesPath = `${WS_ROOT}/courses`;

  // Check if current signed-in user has legacy single-owner records to carry over once
  let legacyCourses: CourseRecord[] = [];
  let legacyMaterials: CourseMaterialRecord[] = [];
  let legacyDecks: FlashcardDeckRecord[] = [];
  let legacyExams: MockExamRecord[] = [];
  let legacyAttempts: ExamAttemptRecord[] = [];

  try {
    const [lc, lm, ld, le, la] = await Promise.all([
      getDocs(query(collection(db, `users/${uid}/courses`), where('ownerId', '==', uid), limit(50))),
      getDocs(query(collection(db, `users/${uid}/materials`), where('ownerId', '==', uid), limit(50))),
      getDocs(query(collection(db, `users/${uid}/flashcardDecks`), where('ownerId', '==', uid), limit(50))),
      getDocs(query(collection(db, `users/${uid}/mockExams`), where('ownerId', '==', uid), limit(50))),
      getDocs(query(collection(db, `users/${uid}/examAttempts`), where('ownerId', '==', uid), limit(50))),
    ]);
    legacyCourses = lc.docs.map((d) => ({ ...(d.data() as Omit<CourseRecord, 'id'>), id: d.id }));
    legacyMaterials = lm.docs.map((d) => ({ ...(d.data() as Omit<CourseMaterialRecord, 'id'>), id: d.id }));
    legacyDecks = ld.docs.map((d) => ({ ...(d.data() as Omit<FlashcardDeckRecord, 'id'>), id: d.id }));
    legacyExams = le.docs.map((d) => ({ ...(d.data() as Omit<MockExamRecord, 'id'>), id: d.id }));
    legacyAttempts = la.docs.map((d) => ({ ...(d.data() as Omit<ExamAttemptRecord, 'id'>), id: d.id }));
  } catch {
    // No legacy records or unreadable — fall back to fresh timetable seed
  }

  const courseBatch = writeBatch(db);
  const seededCourses: CourseRecord[] = [];

  const sourceCourses =
    legacyCourses.length > 0
      ? legacyCourses
      : INITIAL_TIMETABLE_COURSES.map((seed) => ({
          ...seed,
          ownerId: uid,
          notes: '',
          confidence: 'unstarted' as ConfidenceLevel,
          completedTopics: [] as string[],
        }));

  const validCourseIds = new Set<string>();
  for (const c of sourceCourses) {
    const courseId = sanitizeId(c.id || c.code.toUpperCase());
    validCourseIds.add(courseId);
    const ref = doc(db, coursesPath, courseId);
    const record = {
      ownerId: uid,
      workspaceId: SHARED_WORKSPACE_ID,
      code: clampStr(c.code.toUpperCase(), LIMITS.courseCodeMax),
      title: clampStr(c.title, LIMITS.courseTitleMax),
      department: c.department,
      examDate: c.examDate,
      dayLabel: clampStr(c.dayLabel, LIMITS.dayLabelMax),
      timeSlot: clampStr(c.timeSlot, LIMITS.timeSlotMax),
      slotKey: c.slotKey,
      durationMinutes: clampInt(c.durationMinutes, 30, 360, 150),
      venue: clampStr(c.venue, LIMITS.venueMax),
      notes: clampStr(c.notes || '', LIMITS.notesMax),
      confidence: c.confidence || ('unstarted' as ConfidenceLevel),
      completedTopics: (c.completedTopics || [])
        .map((t) => clampStr(t, LIMITS.topicLabelMax))
        .filter(Boolean)
        .slice(0, LIMITS.completedTopicsMax),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    courseBatch.set(ref, record);
    seededCourses.push({ ...record, id: courseId });
  }

  await courseBatch
    .commit()
    .catch((err) => handleFirestoreError(err, OperationType.WRITE, coursesPath));

  // Migrate materials, decks, exams, and attempts after parent courses exist
  if (legacyMaterials.length > 0 || legacyExams.length > 0) {
    const validMaterialIds = new Set<string>();
    const matBatch = writeBatch(db);
    let matWrites = 0;
    for (const m of legacyMaterials) {
      if (!validCourseIds.has(m.courseId)) continue;
      validMaterialIds.add(m.id);
      matBatch.set(doc(db, `${WS_ROOT}/materials/${sanitizeId(m.id)}`), {
        ownerId: uid,
        workspaceId: SHARED_WORKSPACE_ID,
        courseId: m.courseId,
        courseCode: clampStr(m.courseCode, LIMITS.courseCodeMax),
        title: clampStr(m.title, LIMITS.materialTitleMax),
        fileName: clampStr(m.fileName, LIMITS.fileNameMax),
        fileType: m.fileType,
        fileSizeBytes: clampInt(m.fileSizeBytes, 0, LIMITS.fileSizeMax, 0),
        summaryMarkdown: clampStr(m.summaryMarkdown, LIMITS.summaryMarkdownMax),
        keyPoints: (m.keyPoints || []).map((k) => clampStr(k, LIMITS.keyPointMax)).filter(Boolean).slice(0, LIMITS.keyPointsMax),
        excerptText: clampStr(m.excerptText, LIMITS.excerptTextMax),
        bookmarked: Boolean(m.bookmarked),
        reviewed: Boolean(m.reviewed),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      matWrites += 1;
    }

    const validExamIds = new Set<string>();
    for (const e of legacyExams) {
      if (!validCourseIds.has(e.courseId)) continue;
      validExamIds.add(e.id);
      const cleanQuestions = (e.questions || []).slice(0, LIMITS.questionsMax).map((q, idx) => ({
        id: clampStr(q.id || `q${idx + 1}`, 64),
        type: q.type,
        prompt: clampStr(q.prompt, LIMITS.questionPromptMax),
        options: (q.options ?? []).map((o) => clampStr(o, LIMITS.questionOptionMax)).slice(0, 6),
        correctAnswer: clampStr(q.correctAnswer, LIMITS.questionAnswerMax),
        explanation: clampStr(q.explanation, LIMITS.questionExplanationMax),
        topic: clampStr(q.topic || 'General', 80),
        points: clampInt(q.points, 1, 20, 1),
      }));
      if (cleanQuestions.length === 0) continue;
      const cleanTypes = Array.from(new Set(cleanQuestions.map((q) => q.type))) as QuestionType[];
      matBatch.set(doc(db, `${WS_ROOT}/mockExams/${sanitizeId(e.id)}`), {
        ownerId: uid,
        workspaceId: SHARED_WORKSPACE_ID,
        courseId: e.courseId,
        courseCode: clampStr(e.courseCode, LIMITS.courseCodeMax),
        title: clampStr(e.title, LIMITS.examTitleMax),
        sourceFileName: clampStr(e.sourceFileName, LIMITS.fileNameMax),
        instructions: clampStr(e.instructions, LIMITS.instructionsMax),
        durationMinutes: clampInt(e.durationMinutes, LIMITS.durationMin, LIMITS.durationMax, 60),
        totalQuestions: cleanQuestions.length,
        questionTypes: cleanTypes,
        questions: cleanQuestions,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      matWrites += 1;
    }
    if (matWrites > 0) {
      await matBatch.commit().catch(() => {});
    }

    if (legacyDecks.length > 0 || legacyAttempts.length > 0) {
      const childBatch = writeBatch(db);
      let childWrites = 0;
      for (const d of legacyDecks) {
        if (!validCourseIds.has(d.courseId) || !validMaterialIds.has(d.materialId)) continue;
        childBatch.set(doc(db, `${WS_ROOT}/flashcardDecks/${sanitizeId(d.id)}`), {
          ownerId: uid,
          workspaceId: SHARED_WORKSPACE_ID,
          courseId: d.courseId,
          courseCode: clampStr(d.courseCode, LIMITS.courseCodeMax),
          materialId: sanitizeId(d.materialId),
          title: clampStr(d.title, LIMITS.materialTitleMax),
          cards: (d.cards || []).slice(0, LIMITS.flashcardsMax),
          masteredIds: (d.masteredIds || []).slice(0, LIMITS.flashcardsMax),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        childWrites += 1;
      }
      for (const a of legacyAttempts) {
        if (!validCourseIds.has(a.courseId)) continue;
        if (!validExamIds.has(a.examId) && !a.examId.startsWith('prebuilt-exam-')) continue;
        childBatch.set(doc(db, `${WS_ROOT}/examAttempts/${sanitizeId(a.id)}`), {
          ownerId: uid,
          workspaceId: SHARED_WORKSPACE_ID,
          courseId: a.courseId,
          courseCode: clampStr(a.courseCode, LIMITS.courseCodeMax),
          examId: sanitizeId(a.examId),
          examTitle: clampStr(a.examTitle, LIMITS.examTitleMax),
          mode: a.mode,
          scorePercent: Math.min(100, Math.max(0, Math.round(a.scorePercent * 10) / 10)),
          correctCount: clampInt(a.correctCount, 0, a.totalQuestions, 0),
          totalQuestions: clampInt(a.totalQuestions, 1, LIMITS.questionsMax, 1),
          durationSeconds: clampInt(a.durationSeconds, 0, 36000, 0),
          status: 'completed' as const,
          answers: a.answers || {},
          questionResults: a.questionResults || {},
          createdAt: serverTimestamp(),
        });
        childWrites += 1;
      }
      if (childWrites > 0) {
        await childBatch.commit().catch(() => {});
      }
    }
  }

  return seededCourses;
}

export async function loadAllUserData(uid: string): Promise<{
  courses: CourseRecord[];
  materials: CourseMaterialRecord[];
  decks: FlashcardDeckRecord[];
  exams: MockExamRecord[];
  attempts: ExamAttemptRecord[];
}> {
  const coursesPath = `${WS_ROOT}/courses`;
  const materialsPath = `${WS_ROOT}/materials`;
  const decksPath = `${WS_ROOT}/flashcardDecks`;
  const examsPath = `${WS_ROOT}/mockExams`;
  const attemptsPath = `${WS_ROOT}/examAttempts`;

  const coursesSnap = await getDocs(
    query(collection(db, coursesPath), where('workspaceId', '==', SHARED_WORKSPACE_ID), limit(50))
  ).catch((err) => handleFirestoreError(err, OperationType.LIST, coursesPath));

  let courses: CourseRecord[] = coursesSnap.docs.map((d) => ({
    ...(d.data() as Omit<CourseRecord, 'id'>),
    id: d.id,
  }));

  if (courses.length === 0) {
    courses = await seedOrMigrateSharedWorkspace(uid);
  } else {
    const outdatedPsy225 = courses.find(
      (c) => c.id === 'PSY225' && c.examDate === '2027-01-23' && c.slotKey === 'slot1'
    );
    if (outdatedPsy225) {
      const updatedPatch = {
        timeSlot: '1:00 PM – 3:30 PM',
        slotKey: 'slot3' as SlotKey,
      };
      courses = courses.map((c) =>
        c.id === 'PSY225' ? { ...c, ...updatedPatch } : c
      );
      await updateDoc(doc(db, `${coursesPath}/PSY225`), {
        ...updatedPatch,
        updatedAt: serverTimestamp(),
      }).catch(() => {});
    }
  }

  const [materialsSnap, decksSnap, examsSnap, attemptsSnap] = await Promise.all([
    getDocs(query(collection(db, materialsPath), where('workspaceId', '==', SHARED_WORKSPACE_ID), limit(100))).catch(
      (err) => handleFirestoreError(err, OperationType.LIST, materialsPath)
    ),
    getDocs(query(collection(db, decksPath), where('workspaceId', '==', SHARED_WORKSPACE_ID), limit(100))).catch(
      (err) => handleFirestoreError(err, OperationType.LIST, decksPath)
    ),
    getDocs(query(collection(db, examsPath), where('workspaceId', '==', SHARED_WORKSPACE_ID), limit(100))).catch(
      (err) => handleFirestoreError(err, OperationType.LIST, examsPath)
    ),
    getDocs(query(collection(db, attemptsPath), where('workspaceId', '==', SHARED_WORKSPACE_ID), limit(150))).catch(
      (err) => handleFirestoreError(err, OperationType.LIST, attemptsPath)
    ),
  ]);

  courses.sort((a, b) => a.examDate.localeCompare(b.examDate) || a.slotKey.localeCompare(b.slotKey));

  const materials = materialsSnap.docs.map((d) => ({
    ...(d.data() as Omit<CourseMaterialRecord, 'id'>),
    id: d.id,
  }));
  const decks = decksSnap.docs.map((d) => ({
    ...(d.data() as Omit<FlashcardDeckRecord, 'id'>),
    id: d.id,
  }));
  const exams = examsSnap.docs.map((d) => ({
    ...(d.data() as Omit<MockExamRecord, 'id'>),
    id: d.id,
  }));
  const attempts = attemptsSnap.docs.map((d) => ({
    ...(d.data() as Omit<ExamAttemptRecord, 'id'>),
    id: d.id,
  }));

  return { courses, materials, decks, exams, attempts };
}

export async function createCourse(
  uid: string,
  input: {
    code: string;
    title: string;
    department: Department;
    examDate: string;
    dayLabel: string;
    timeSlot: string;
    slotKey: SlotKey;
    durationMinutes: number;
    venue: string;
  }
): Promise<CourseRecord> {
  const id = sanitizeId(input.code.toUpperCase());
  const path = `${WS_ROOT}/courses/${id}`;
  const record = {
    ownerId: uid,
    workspaceId: SHARED_WORKSPACE_ID,
    code: clampStr(input.code.toUpperCase(), LIMITS.courseCodeMax),
    title: clampStr(input.title, LIMITS.courseTitleMax),
    department: input.department,
    examDate: input.examDate,
    dayLabel: clampStr(input.dayLabel, LIMITS.dayLabelMax),
    timeSlot: clampStr(input.timeSlot, LIMITS.timeSlotMax),
    slotKey: input.slotKey,
    durationMinutes: clampInt(input.durationMinutes, 30, 360, 150),
    venue: clampStr(input.venue, LIMITS.venueMax),
    notes: '',
    confidence: 'unstarted' as ConfidenceLevel,
    completedTopics: [],
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, path), record);
    return { ...record, id };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateCourseMeta(
  _uid: string,
  courseId: string,
  patch: Partial<{
    code: string;
    title: string;
    department: Department;
    examDate: string;
    dayLabel: string;
    timeSlot: string;
    slotKey: SlotKey;
    durationMinutes: number;
    venue: string;
  }>
): Promise<void> {
  const path = `${WS_ROOT}/courses/${courseId}`;
  const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (patch.code !== undefined) clean.code = clampStr(patch.code.toUpperCase(), LIMITS.courseCodeMax);
  if (patch.title !== undefined) clean.title = clampStr(patch.title, LIMITS.courseTitleMax);
  if (patch.department !== undefined) clean.department = patch.department;
  if (patch.examDate !== undefined) clean.examDate = patch.examDate;
  if (patch.dayLabel !== undefined) clean.dayLabel = clampStr(patch.dayLabel, LIMITS.dayLabelMax);
  if (patch.timeSlot !== undefined) clean.timeSlot = clampStr(patch.timeSlot, LIMITS.timeSlotMax);
  if (patch.slotKey !== undefined) clean.slotKey = patch.slotKey;
  if (patch.durationMinutes !== undefined)
    clean.durationMinutes = clampInt(patch.durationMinutes, 30, 360, 150);
  if (patch.venue !== undefined) clean.venue = clampStr(patch.venue, LIMITS.venueMax);

  try {
    await updateDoc(doc(db, path), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateCourseStudyState(
  _uid: string,
  courseId: string,
  patch: Partial<{
    notes: string;
    confidence: ConfidenceLevel;
    completedTopics: string[];
  }>
): Promise<void> {
  const path = `${WS_ROOT}/courses/${courseId}`;
  const clean: Record<string, unknown> = { updatedAt: serverTimestamp() };
  if (patch.notes !== undefined) clean.notes = clampStr(patch.notes, LIMITS.notesMax);
  if (patch.confidence !== undefined) clean.confidence = patch.confidence;
  if (patch.completedTopics !== undefined) {
    clean.completedTopics = patch.completedTopics
      .map((t) => clampStr(t, LIMITS.topicLabelMax))
      .filter(Boolean)
      .slice(0, LIMITS.completedTopicsMax);
  }
  try {
    await updateDoc(doc(db, path), clean);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveMaterialWithDeck(
  uid: string,
  input: {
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
  }
): Promise<{ material: CourseMaterialRecord; deck: FlashcardDeckRecord | null }> {
  const materialId = makeDocId(`mat-${input.courseCode}`);
  const materialPath = `${WS_ROOT}/materials/${materialId}`;
  const deckId = makeDocId(`deck-${input.courseCode}`);
  const deckPath = `${WS_ROOT}/flashcardDecks/${deckId}`;

  const materialData = {
    ownerId: uid,
    workspaceId: SHARED_WORKSPACE_ID,
    courseId: input.courseId,
    courseCode: clampStr(input.courseCode, LIMITS.courseCodeMax),
    title: clampStr(input.title, LIMITS.materialTitleMax),
    fileName: clampStr(input.fileName, LIMITS.fileNameMax),
    fileType: input.fileType,
    fileSizeBytes: clampInt(input.fileSizeBytes, 0, LIMITS.fileSizeMax, 0),
    summaryMarkdown: clampStr(input.summaryMarkdown, LIMITS.summaryMarkdownMax),
    keyPoints: input.keyPoints
      .map((k) => clampStr(k, LIMITS.keyPointMax))
      .filter(Boolean)
      .slice(0, LIMITS.keyPointsMax),
    excerptText: clampStr(input.excerptText, LIMITS.excerptTextMax),
    bookmarked: false,
    reviewed: false,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  const cleanCards: FlashcardItem[] = input.flashcards
    .slice(0, LIMITS.flashcardsMax)
    .map((c, idx) => ({
      id: clampStr(c.id || `c${idx + 1}`, LIMITS.cardIdMax),
      front: clampStr(c.front, LIMITS.cardFrontMax),
      back: clampStr(c.back, LIMITS.cardBackMax),
      topic: clampStr(c.topic || 'Concept', 80),
    }))
    .filter((c) => c.front && c.back);

  const batch = writeBatch(db);
  batch.set(doc(db, materialPath), materialData);

  let deckRecord: FlashcardDeckRecord | null = null;
  if (cleanCards.length > 0) {
    const deckData = {
      ownerId: uid,
      workspaceId: SHARED_WORKSPACE_ID,
      courseId: input.courseId,
      courseCode: clampStr(input.courseCode, LIMITS.courseCodeMax),
      materialId,
      title: clampStr(`${input.title} Flashcards`, LIMITS.materialTitleMax),
      cards: cleanCards,
      masteredIds: [],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    batch.set(doc(db, deckPath), deckData);
    deckRecord = { ...deckData, id: deckId };
  }

  try {
    await batch.commit();
    return {
      material: { ...materialData, id: materialId },
      deck: deckRecord,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, materialPath);
  }
}

export async function toggleMaterialFlags(
  _uid: string,
  materialId: string,
  patch: Partial<{ bookmarked: boolean; reviewed: boolean }>
): Promise<void> {
  const path = `${WS_ROOT}/materials/${materialId}`;
  try {
    await updateDoc(doc(db, path), {
      ...patch,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteMaterial(_uid: string, materialId: string, deckId?: string): Promise<void> {
  const path = `${WS_ROOT}/materials/${materialId}`;
  const batch = writeBatch(db);
  batch.delete(doc(db, path));
  if (deckId) {
    batch.delete(doc(db, `${WS_ROOT}/flashcardDecks/${deckId}`));
  }
  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateDeckMastered(
  _uid: string,
  deckId: string,
  masteredIds: string[]
): Promise<void> {
  const path = `${WS_ROOT}/flashcardDecks/${deckId}`;
  try {
    await updateDoc(doc(db, path), {
      masteredIds: masteredIds.slice(0, LIMITS.flashcardsMax),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function saveMockExam(
  uid: string,
  input: {
    courseId: string;
    courseCode: string;
    title: string;
    sourceFileName: string;
    instructions: string;
    durationMinutes: number;
    questionTypes: QuestionType[];
    questions: MockQuestion[];
  }
): Promise<MockExamRecord> {
  const examId = makeDocId(`exam-${input.courseCode}`);
  const path = `${WS_ROOT}/mockExams/${examId}`;
  const cleanQuestions = input.questions.slice(0, LIMITS.questionsMax).map((q, idx) => ({
    id: clampStr(q.id || `q${idx + 1}`, 64),
    type: q.type,
    prompt: clampStr(q.prompt, LIMITS.questionPromptMax),
    options: (q.options ?? []).map((o) => clampStr(o, LIMITS.questionOptionMax)).slice(0, 6),
    correctAnswer: clampStr(q.correctAnswer, LIMITS.questionAnswerMax),
    explanation: clampStr(q.explanation, LIMITS.questionExplanationMax),
    topic: clampStr(q.topic || 'General', 80),
    points: clampInt(q.points, 1, 20, 1),
  }));
  const cleanTypes = Array.from(new Set(cleanQuestions.map((q) => q.type))) as QuestionType[];
  const record = {
    ownerId: uid,
    workspaceId: SHARED_WORKSPACE_ID,
    courseId: input.courseId,
    courseCode: clampStr(input.courseCode, LIMITS.courseCodeMax),
    title: clampStr(input.title, LIMITS.examTitleMax),
    sourceFileName: clampStr(input.sourceFileName, LIMITS.fileNameMax),
    instructions: clampStr(input.instructions, LIMITS.instructionsMax),
    durationMinutes: clampInt(input.durationMinutes, LIMITS.durationMin, LIMITS.durationMax, 60),
    totalQuestions: cleanQuestions.length,
    questionTypes: cleanTypes,
    questions: cleanQuestions,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };
  try {
    await setDoc(doc(db, path), record);
    return { ...record, id: examId };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteMockExam(_uid: string, examId: string): Promise<void> {
  const path = `${WS_ROOT}/mockExams/${examId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function saveExamAttempt(
  uid: string,
  input: {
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
  }
): Promise<ExamAttemptRecord> {
  const attemptId = makeDocId(`att-${input.courseCode}`);
  const path = `${WS_ROOT}/examAttempts/${attemptId}`;
  const cleanAnswers: Record<string, string> = {};
  const cleanResults: Record<string, boolean> = {};
  Object.entries(input.answers)
    .slice(0, LIMITS.questionsMax)
    .forEach(([k, v]) => {
      cleanAnswers[clampStr(k, 64)] = clampStr(v, LIMITS.questionAnswerMax);
    });
  Object.entries(input.questionResults)
    .slice(0, LIMITS.questionsMax)
    .forEach(([k, v]) => {
      cleanResults[clampStr(k, 64)] = Boolean(v);
    });

  const record = {
    ownerId: uid,
    workspaceId: SHARED_WORKSPACE_ID,
    courseId: input.courseId,
    courseCode: clampStr(input.courseCode, LIMITS.courseCodeMax),
    examId: input.examId,
    examTitle: clampStr(input.examTitle, LIMITS.examTitleMax),
    mode: input.mode,
    scorePercent: Math.min(100, Math.max(0, Math.round(input.scorePercent * 10) / 10)),
    correctCount: clampInt(input.correctCount, 0, input.totalQuestions, 0),
    totalQuestions: clampInt(input.totalQuestions, 1, LIMITS.questionsMax, 1),
    durationSeconds: clampInt(input.durationSeconds, 0, 36000, 0),
    status: 'completed' as const,
    answers: cleanAnswers,
    questionResults: cleanResults,
    createdAt: serverTimestamp(),
  };

  try {
    await setDoc(doc(db, path), record);
    return { ...record, id: attemptId };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteExamAttempt(_uid: string, attemptId: string): Promise<void> {
  const path = `${WS_ROOT}/examAttempts/${attemptId}`;
  try {
    await deleteDoc(doc(db, path));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
