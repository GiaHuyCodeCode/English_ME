export interface VocabKeyword {
  word: string;
  answer: string;
}

export interface QuizQuestion {
  id: number;
  question: string;
  options: string[];
  answer: string;
  explanation: string;
  knowledgeArea?: string;
  hint?: string;
  translation?: string;
}

export interface DictationSentence {
  id: string | number;
  text: string;
  translation?: string;
  phonetic?: string;
  startTime: number;
  endTime?: number;
  audioUrl?: string;
}

export interface DictationResult {
  sentenceId: string | number;
  studentText: string;
  accuracy: number;
  errors: string[];
  replayCount: number;
}

export interface ShadowingResult {
  word: string;
  recognized: string;
  accuracy: number;
  attempts: number;
  userAudioUrl?: string;
}

export type AssignmentType =
  | 'vocab_context'
  | 'multiple_choice'
  | 'rewrite_vocab'
  | 'dictation'
  | 'vocabulary'
  | 'shadowing'
  | 'repetition'
  | 'grammar';

export interface Assignment {
  id: string;
  title: string;
  type: AssignmentType;
  passage?: string;
  keywords?: VocabKeyword[];
  questions?: QuizQuestion[];
  vocabCards?: VocabCard[];
  imageUrl?: string;
  allowHints?: boolean;
  createdAt: string;
  skill?: 'Vocab' | 'Grammar' | 'Reading' | 'Listening' | 'Writing' | 'Speaking' | 'Repetition';
  sentences?: DictationSentence[];
  sourceDictationId?: string;
  isHidden?: boolean;
  isScheduled?: boolean;
  pdfUrl?: string;
  pdfMode?: 'study_only' | 'read_quiz';
  linkedAssignmentId?: string;
}

export interface VocabAnswerResult {
  cardId?: string;
  word: string;
  studentAnswer: string;
  isCorrect: boolean;
  correctAnswer: string;
  attempts?: number;
  corrected?: boolean;
}

export interface QuizAnswerResult {
  id?: number;
  questionId: number;
  studentAnswer: string;
  isCorrect: boolean;
  correctAnswer: string;
  explanation: string;
  knowledgeArea?: string;
}

export interface RewriteAnswerResult {
  studentText: string;
  foundKeywords: string[];
  missingKeywords: string[];
}

export interface Submission {
  id: string;
  assignmentId: string;
  assignmentTitle: string;
  assignmentType: AssignmentType;
  studentId?: string;
  studentName: string;
  score: number;
  vocabAnswers?: VocabAnswerResult[];
  quizAnswers?: QuizAnswerResult[];
  rewriteAnswers?: RewriteAnswerResult;
  dictationResults?: DictationResult[];
  shadowingResults?: ShadowingResult[];
  feedback?: string;
  durationMs?: number;
  isTeacherSynced?: boolean;
  submittedAt: string;
  details?: string | Record<string, any>;
}

export interface DailyTracking {
  id: string;
  studentId?: string;
  studentName: string;
  category: 'Vocabulary' | 'Dictation' | 'Grammar' | 'Reading' | 'Listening';
  score: number;
  evidenceMediaId?: string;
  imageUrl?: string;
  trackedDate?: string;
  submittedAt: string;
}

export type TrackCategory = DailyTracking['category'];

export interface VocabCard {
  id: string;
  word: string;
  phonetic?: string;
  synonyms: string[];
  meaning: string;
  example: string;
  audioUrl?: string;
  createdAt?: string;
}

export interface VocabProgress {
  id?: string;
  studentId?: string;
  studentName: string;
  wordId: string;
  word?: string;
  stage: number;
  interval: number;
  nextReviewDate: string;
  repetitions: number;
  lastReviewed: string;
}

export type UserRole = 'admin' | 'student';

export interface UserSession {
  id?: string;
  username: string;
  displayName?: string;
  role: UserRole;
  studentId?: string;
  color?: string;
  avatar?: string;
}

export interface Student {
  id: string;
  name: string;
  color: string;
  avatar: string;
  createdAt?: string;
}

export interface GamificationProfile {
  studentId?: string;
  studentName: string;
  streakCount: number;
  lastActiveDate: string | null;
  badges: string[];
}

export interface BadgeDef {
  id: string;
  title: string;
  icon: string;
  color: string;
  conditionType: string;
  conditionTarget: string;
  conditionValue: string | number;
  description: string;
}

export interface SRPreviewItem {
  date: string;
  dateLabel: string;
  id: string;
  cardCount: number;
  sources: { id: string; title: string; round: number }[];
  status: 'new' | 'update' | 'unchanged' | 'delete';
  scheduledFor?: string;
  isHidden?: boolean;
}

export interface SRPreviewResult {
  items: SRPreviewItem[];
  newCount: number;
  updateCount: number;
  deleteCount: number;
  unchangedCount: number;
}

export interface PeerEncouragement {
  id: string;
  fromStudent: string;
  toStudent: string;
  type: 'clap' | 'fire';
  timestamp: string;
  assignmentId?: string;
}

export interface VocabGamificationStats {
  ghosts: Array<{
    studentName: string;
    score: number;
    durationMs: number;
    submittedAt: string;
  }>;
  wordMistakesMap: Record<string, {
    word: string;
    wrongStudentNames: string[];
    totalCount: number;
  }>;
  socialToasts: Array<{
    id: string;
    studentName: string;
    score: number;
    submittedAt: string;
    assignmentTitle: string;
  }>;
  leaderboard: Array<{
    studentName: string;
    topScore: number;
    bestDurationMs: number;
    submissionCount: number;
    initialScore: number;
    latestScore: number;
    improvement: number;
  }>;
}

export interface GhostPaceConfig {
  minSecPerWord: number;
  maxSecPerWord: number;
  seedModifier: number;
}
