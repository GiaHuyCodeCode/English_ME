import type { Assignment, Submission, DailyTracking, VocabCard } from './local-store';

export const USE_MOCK_DB = false; // Toggle to false to use Google Sheets

const now = new Date();
const d = (daysAgo: number) => new Date(now.getTime() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

export const mockVocabCards: VocabCard[] = [];

export const mockAssignments: Assignment[] = [];

export const mockSubmissions: Submission[] = [];

export const mockTrackings: DailyTracking[] = [
  { id: 'trk1', studentName: 'Huy', category: 'Listening', score: 20, submittedAt: d(0) },
  { id: 'trk2', studentName: 'Linh', category: 'Reading', score: 40, submittedAt: d(1) },
];

export const mockVocabProgress: any[] = [
  { studentName: 'Huy', wordId: 'v1', stage: 2, interval: 3, nextReviewDate: d(0), repetitions: 2, lastReviewed: d(3) }, // Due today
  { studentName: 'Huy', wordId: 'v2', stage: 3, interval: 7, nextReviewDate: d(-3), repetitions: 3, lastReviewed: d(4) }, // Due in 3 days
  { studentName: 'Huy', wordId: 'v3', stage: 1, interval: 1, nextReviewDate: d(1), repetitions: 1, lastReviewed: d(2) }, // Due yesterday (Overdue)
  { studentName: 'Huy', wordId: 'v4', stage: 4, interval: 14, nextReviewDate: d(-10), repetitions: 4, lastReviewed: d(4) }, // Due in 10 days
  { studentName: 'Linh', wordId: 'v1', stage: 1, interval: 1, nextReviewDate: d(0), repetitions: 1, lastReviewed: d(1) }, // Due today
];

export const mockGamification: any[] = [
  { studentName: 'Huy', streakCount: 3, badges: ['b1', 'b2'], points: 100, lastActiveDate: d(0) },
  { studentName: 'Linh', streakCount: 1, badges: ['b1'], points: 50, lastActiveDate: d(0) },
  { studentName: 'Tuấn', streakCount: 5, badges: ['b3'], points: 80, lastActiveDate: d(0) },
  { studentName: 'Mai', streakCount: 2, badges: [], points: 90, lastActiveDate: d(0) }
];
