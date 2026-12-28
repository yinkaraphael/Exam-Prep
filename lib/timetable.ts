import { withBasePath } from './basePath';

export type Department = 'GES' | 'PSY' | 'POS' | 'SOC' | 'FSS' | 'OTHER';
export type SlotKey = 'slot1' | 'slot2' | 'slot3' | 'slot4';
export type ConfidenceLevel = 'unstarted' | 'reviewing' | 'ready';
export type QuestionType = 'mcq' | 'true_false' | 'short_answer';
export type MaterialFileType = 'pdf' | 'docx' | 'doc' | 'txt' | 'md' | 'notes';

export const TIME_SLOTS: { key: SlotKey; label: string; shortLabel: string; startHour: number; startMinute: number; durationMinutes: number }[] = [
  { key: 'slot1', label: '8:00 AM – 10:30 AM', shortLabel: '8:00–10:30', startHour: 8, startMinute: 0, durationMinutes: 150 },
  { key: 'slot2', label: '10:30 AM – 1:00 PM', shortLabel: '10:30–1:00', startHour: 10, startMinute: 30, durationMinutes: 150 },
  { key: 'slot3', label: '1:00 PM – 3:30 PM', shortLabel: '1:00–3:30', startHour: 13, startMinute: 0, durationMinutes: 150 },
  { key: 'slot4', label: '3:30 PM – 5:30 PM', shortLabel: '3:30–5:30', startHour: 15, startMinute: 30, durationMinutes: 120 },
];

export const DEPARTMENT_LABELS: Record<Department, string> = {
  GES: 'General Studies',
  PSY: 'Psychology',
  POS: 'Political Science',
  SOC: 'Sociology',
  FSS: 'Social Sciences',
  OTHER: 'Elective',
};

export interface TimetableCourseSeed {
  id: string;
  code: string;
  title: string;
  department: Department;
  examDate: string; // YYYY-MM-DD
  dayLabel: string;
  timeSlot: string;
  slotKey: SlotKey;
  durationMinutes: number;
  venue: string;
}

// Transcribed directly from the attached exam timetable image (/assets/aistudio/image_7d54e3f7.png)
export const INITIAL_TIMETABLE_COURSES: TimetableCourseSeed[] = [
  {
    id: 'GES107',
    code: 'GES107',
    title: 'Healthy Living, Nutrition, Microbiology, Reproductive Health & Pharmacology',
    department: 'GES',
    examDate: '2027-01-07',
    dayLabel: 'Thursday, 7 January, 2027',
    timeSlot: '8:00 AM – 10:30 AM',
    slotKey: 'slot1',
    durationMinutes: 150,
    venue: '',
  },
  {
    id: 'PSY292',
    code: 'PSY292',
    title: 'Industrial and Personnel Psychology',
    department: 'PSY',
    examDate: '2027-01-14',
    dayLabel: 'Thursday, 14 January, 2027',
    timeSlot: '8:00 AM – 10:30 AM',
    slotKey: 'slot1',
    durationMinutes: 150,
    venue: '',
  },
  {
    id: 'POS216',
    code: 'POS216',
    title: 'International Political System and Africa II',
    department: 'POS',
    examDate: '2027-01-14',
    dayLabel: 'Thursday, 14 January, 2027',
    timeSlot: '1:00 PM – 3:30 PM',
    slotKey: 'slot3',
    durationMinutes: 150,
    venue: '',
  },
  {
    id: 'PSY226',
    code: 'PSY226',
    title: 'Personality Theories and Assessment Techniques',
    department: 'PSY',
    examDate: '2027-01-19',
    dayLabel: 'Tuesday, 19 January, 2027',
    timeSlot: '10:30 AM – 1:00 PM',
    slotKey: 'slot2',
    durationMinutes: 150,
    venue: '',
  },
  {
    id: 'PSY205',
    code: 'PSY205',
    title: 'Developmental Psychology',
    department: 'PSY',
    examDate: '2027-01-20',
    dayLabel: 'Wednesday, 20 January, 2027',
    timeSlot: '1:00 PM – 3:30 PM',
    slotKey: 'slot3',
    durationMinutes: 150,
    venue: '',
  },
  {
    id: 'POS214',
    code: 'POS214',
    title: 'Politics in Africa II',
    department: 'POS',
    examDate: '2027-01-20',
    dayLabel: 'Wednesday, 20 January, 2027',
    timeSlot: '3:30 PM – 5:30 PM',
    slotKey: 'slot4',
    durationMinutes: 120,
    venue: '',
  },
  {
    id: 'SOC215',
    code: 'SOC215',
    title: 'Elements of Social Interaction, Social Structure, and Social Problems',
    department: 'SOC',
    examDate: '2027-01-21',
    dayLabel: 'Thursday, 21 January, 2027',
    timeSlot: '10:30 AM – 1:00 PM',
    slotKey: 'slot2',
    durationMinutes: 150,
    venue: '',
  },
  {
    id: 'PSY225',
    code: 'PSY225',
    title: 'Rehabilitation Psychology',
    department: 'PSY',
    examDate: '2027-01-23',
    dayLabel: 'Saturday, 23 January, 2027',
    timeSlot: '8:00 AM – 10:30 AM',
    slotKey: 'slot1',
    durationMinutes: 150,
    venue: '',
  },
  {
    id: 'PSY206',
    code: 'PSY206',
    title: 'Social Psychology',
    department: 'PSY',
    examDate: '2027-01-25',
    dayLabel: 'Monday, 25 January, 2027',
    timeSlot: '8:00 AM – 10:30 AM',
    slotKey: 'slot1',
    durationMinutes: 150,
    venue: '',
  },
  {
    id: 'FSS204',
    code: 'FSS204',
    title: 'Introduction to Statistics in the Social Sciences',
    department: 'FSS',
    examDate: '2027-01-27',
    dayLabel: 'Wednesday, 27 January, 2027',
    timeSlot: '8:00 AM – 10:30 AM',
    slotKey: 'slot1',
    durationMinutes: 150,
    venue: '',
  },
  {
    id: 'SOC206',
    code: 'SOC206',
    title: 'African Social Institutions',
    department: 'SOC',
    examDate: '2027-01-28',
    dayLabel: 'Thursday, 28 January, 2027',
    timeSlot: '8:00 AM – 10:30 AM',
    slotKey: 'slot1',
    durationMinutes: 150,
    venue: '',
  },
];

export const TIMETABLE_IMAGE_PATH = withBasePath('/assets/aistudio/image_7d54e3f7.png');

export function getExamStartDate(examDate: string, slotKey: SlotKey): Date {
  const slot = TIME_SLOTS.find((s) => s.key === slotKey) ?? TIME_SLOTS[0];
  const [y, m, d] = examDate.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1, slot.startHour, slot.startMinute, 0, 0);
}

export function formatShortDate(examDate: string): string {
  const [y, m, d] = examDate.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  return dt.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
}

export function formatDuration(minutes: number): string {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function formatCountdown(examDate: string, slotKey: SlotKey, now: Date = new Date()): {
  label: string;
  daysLeft: number;
  hoursLeft: number;
  isPast: boolean;
  isToday: boolean;
  isUrgent: boolean;
} {
  const target = getExamStartDate(examDate, slotKey);
  const diffMs = target.getTime() - now.getTime();
  if (diffMs <= 0) {
    return { label: 'Completed', daysLeft: 0, hoursLeft: 0, isPast: true, isToday: false, isUrgent: false };
  }
  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const mins = totalMinutes % 60;
  const isToday = days === 0;
  const isUrgent = days < 3;

  if (days >= 1) {
    return {
      label: days === 1 ? '1 day left' : `${days} days left`,
      daysLeft: days,
      hoursLeft: hours,
      isPast: false,
      isToday: false,
      isUrgent,
    };
  }
  if (hours >= 1) {
    return {
      label: `${hours}h ${mins}m left`,
      daysLeft: 0,
      hoursLeft: hours,
      isPast: false,
      isToday: true,
      isUrgent: true,
    };
  }
  return {
    label: `${Math.max(1, mins)}m left`,
    daysLeft: 0,
    hoursLeft: 0,
    isPast: false,
    isToday: true,
    isUrgent: true,
  };
}

export function detectDepartment(code: string): Department {
  const prefix = code.trim().toUpperCase().slice(0, 3);
  if (prefix === 'GES' || prefix === 'PSY' || prefix === 'POS' || prefix === 'SOC' || prefix === 'FSS') {
    return prefix;
  }
  return 'OTHER';
}
