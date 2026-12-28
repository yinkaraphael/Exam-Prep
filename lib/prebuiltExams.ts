import rawExams from './data/prebuiltExams.json';
import { INITIAL_TIMETABLE_COURSES } from './timetable';
import type { MockExamRecord } from './types';

const COURSE_ID_BY_CODE = new Map(
  INITIAL_TIMETABLE_COURSES.map((c) => [c.code.toUpperCase(), c.id])
);

export const PREBUILT_EXAMS: MockExamRecord[] = (rawExams as MockExamRecord[]).map(
  (exam) => {
    const normalizedCode = exam.courseCode.toUpperCase().replace(/\s+/g, '');
    return {
      ...exam,
      courseCode: normalizedCode,
      courseId: COURSE_ID_BY_CODE.get(normalizedCode) ?? normalizedCode,
      isPrebuilt: true,
    };
  }
);
