export interface VocabKeyword {
  word: string;
  answer: string;
  /** Other meanings that count as correct. */
  accept?: string[];
}

/** An essay or free speaking task of a writing lesson. A machine only checks its length, given words or time; the teacher marks it. */
export interface WritingEssay {
  exam?: 'IELTS' | 'TOEIC';
  /** task1, task2, part1, part2, part3 (IELTS); picture, email, essay, read, describe, respond, opinion (TOEIC). */
  part?: string;
  image?: string;
  words?: string[];
  /** 0 means no minimum. */
  minWords?: number;
  /** 0 means no countdown. */
  minutes?: number;
  /** Set on a speaking task only: the most seconds to speak. */
  speak?: number;
  /** Seconds to prepare before speaking; 0 means none. */
  prepare?: number;
  outline?: string[];
  model?: string;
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
  /** Pick an option (`choice`, default) or type one word or number (`gap`). Grammar lessons also have a sentence to rewrite correctly (`fix`) and words to put in order (`order`). */
  kind?: 'choice' | 'gap' | 'fix' | 'order';
  /** Other correct answers for a question without options, such as `15` for `fifteen`. */
  accept?: string[];
  /** Times a learner may hear the passage before the questions: 1, 2, or 0 for no limit. Same on every question of a lesson. */
  plays?: number;
  /** The sentence of the lesson that holds the answer. */
  sentenceId?: string;
  /** The sentence of a reading passage that proves the answer, copied word for word. */
  evidence?: string;
  /** Set on an essay task of a writing lesson; `question` is then the prompt. */
  essay?: WritingEssay;
}

/** One rule of a grammar lesson. `text` and `form` may have several lines. */
export interface GrammarRule {
  title: string;
  text?: string;
  form?: string;
  examples?: { en: string; vi?: string }[];
  mistake?: { wrong: string; right: string };
}

export interface DictationSentence {
  id: string | number;
  text: string;
  translation?: string;
  phonetic?: string;
  startTime: number;
  endTime?: number;
  audioUrl?: string;
  /** YouTube video the sentence is cut from (startTime and endTime are seconds in that video). The video is only embedded, never downloaded. */
  videoId?: string;
  /** Who says the sentence in a generated conversation. */
  speaker?: string;
  /** Kokoro voice id the clip was made with. */
  voice?: string;
  /** What the voice reads when it must differ from the text, e.g. a spelled-out name. */
  sayAs?: string;
  /** What the clip was made from; when it no longer matches, the clip is out of date. */
  clipKey?: string;
  /** Thought groups, the parts to say in one breath. */
  chunks?: string[];
  /** Words that carry the stress. */
  stress?: string[];
  /** Pronunciation advice in Vietnamese. */
  tip?: string;
  /** Town lessons: a picture (emoji) that calls up the idea without Vietnamese. */
  cue?: string;
  /** Town lessons: other ways of saying the sentence that are just as right. */
  accept?: string[];
}

/** Lesson-wide details of a listening or speaking lesson, saved as JSON in `Assignment.passage`. */
export interface LessonInfo {
  schemaVersion: number;
  id?: string;
  level?: string;
  topic?: string;
  objective?: string;
  plays?: number;
  /** A town lesson: where its conversation happens. */
  scene?: import('./town/scene').SceneId;
  shadowing?: { rates?: number[]; repeat?: number; pauseRatio?: number };
  vocabulary?: { word: string; ipa?: string; vi?: string; sentenceId?: string }[];
  patterns?: { pattern: string; vi?: string; examples?: string[] }[];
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
  /** Town lessons: said well with no writing on the screen. */
  noText?: boolean;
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

/** What a lesson is to a person: free speaking is stored as `rewrite_vocab` but never called writing. */
export type LessonKind = AssignmentType | 'free_speaking' | 'grammar_lesson';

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
  dueDate?: string | null;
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
  /** Writing: the task as it was given, and 0 to 100 (first try of a sentence, completion of an essay). */
  question?: string;
  accuracy?: number;
  /** Only on essays. */
  wordCount?: number;
  seconds?: number;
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
  /** The day the student really did it (personal SRS mode). submittedAt is the lesson's creation day. */
  completedAt?: string | null;
  details?: string | Record<string, any>;
  attemptOutcome?: 'CREATED' | 'IMPROVED' | 'KEPT_BEST';
  /** What the finished battle paid (coins, practice attempt n of the day); only on the response to a battle submission. */
  reward?: { coins: number; attemptNo: number; capped: boolean } | null;
  lastAttemptScore?: number;
  lastAttemptDurationMs?: number;
  attemptCount?: number;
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

export interface VocabFamilyWord {
  word: string;
  pos: string;
  meaning: string;
}

/** What the 2026 card format adds to a word. Everything the older screens read stays on the card itself. */
export interface VocabCardDetail {
  lesson?: number;
  topic?: string;
  pos?: string;
  secondary_meaning?: string;
  /** The form that fills the blank of the example; the card's `word` is the base form. */
  answer?: string;
  collocation?: string[];
  word_family?: VocabFamilyWord[];
  /** The shade of meaning of each entry of `synonyms`, by word. */
  synonym_notes?: Record<string, string>;
  synonym_contrast?: string;
  trap?: string;
}

export interface VocabCard {
  id: string;
  word: string;
  phonetic?: string;
  synonyms: string[];
  meaning: string;
  example: string;
  audioUrl?: string;
  createdAt?: string;
  detail?: VocabCardDetail | null;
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
  /** "class": the class's shared review schedule (default). "personal": this student's own schedule from their join day. */
  srsMode?: 'class' | 'personal';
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
  /** Teacher-set ms an exercise waits after a wrong answer (time to read the correction) before moving on. */
  wrongReadMs: number;
  /** Teacher-set ms an exercise waits after a correct answer before moving on (modes without a battle animation). */
  correctAdvanceMs: number;
  /** How the word-typing screen moves on after a right answer. Missing on older backends: 'normal'. */
  typingAdvance?: 'manual' | 'slow' | 'normal' | 'fast' | 'custom';
  /** For 'custom': ms from the right answer to the next word. */
  typingAdvanceMs?: number;
  /** Spaced Repetition reviews publish themselves on their planned day (no teacher approval needed). */
  autoSrEnabled?: boolean;
  /** Day (YYYY-MM-DD) auto SR was turned on: earlier review days are not published retroactively. */
  autoSrSince?: string | null;
  /** Teacher-tuned battle pacing and effect budgets (null: defaults). Clamped by battle-tuning.ts when read. */
  battleTuning?: Record<string, unknown> | null;
  /** Teacher-chosen hero pixel art for every student: 'new' (chibi) or 'old' (built-in). Missing on older backends. */
  pixelStyle?: 'new' | 'old';
  /** Most catch-up lessons a student has open at once (1-10). */
  catchupMaxAssignments?: number;
  /** Most vocabulary words across a student's open catch-up lessons (1-200). */
  catchupMaxWords?: number;
}

/** One row of the teacher's catch-up overview. */
export interface CatchupSummaryRow {
  studentId: string;
  studentName: string;
  open: number;
  remaining: number;
  overdueReviews: number;
}

export interface CatchupHistoryItem {
  assignmentId: string;
  title: string;
  type: string;
  originalDate: string;
  grantedOn: string;
  completedAt: string | null;
}

export interface CatchupInsights {
  open: number;
  remaining: number;
  openWords: number;
  maxWords: number;
  history: CatchupHistoryItem[];
}

export interface SrsInsights {
  learned: number;
  /** Words at stage 1..5. */
  stageCounts: number[];
  overdue: number;
  /** 0..1, null when the student has no reviews yet. */
  reviewAccuracy30d: number | null;
}

/** What only the server knows about one student (teacher dashboard). */
export interface StudentInsights {
  studentId: string;
  joinedAt: string | null;
  srsMode: string;
  activeDays: string[];
  srs: SrsInsights;
  catchup: CatchupInsights | null;
}

/** This week's class raid: one boss the whole class fights with the words it completes. */
export interface ClassRaid {
  weekStart: string;
  weekEnd: string;
  /** Picks the week's boss on the client. */
  seed: number;
  maxHp: number;
  damage: number;
  myDamage: number;
  myRank: number | null;
  contributors: number;
  top: { name: string; avatar: string; color: string; damage: number; me: boolean }[];
  /** Words several classmates missed in the last 7 days (the weekend hard-word boss). */
  hardWords: { word: string; meaning: string; wrongStudents: number }[];
  hardBossDay: boolean;
}

export interface AssignmentLeaderboardEntry {
  rank: number;
  studentId: string;
  studentName: string;
  avatar: string;
  color: string;
  score: number;
  durationMs: number;
  isTeacherSynced: boolean;
  submittedAt: string;
  isSelf: boolean;
  /** How many times the student has done this assignment (only the best attempt is kept). */
  attemptCount?: number;
}

export interface AssignmentLeaderboardResponse {
  assignmentId: string;
  assignmentTitle: string;
  totalParticipants: number;
  entries: AssignmentLeaderboardEntry[];
  syncedEntries: AssignmentLeaderboardEntry[];
}

export interface CompletedStudentInfo {
  studentId: string;
  name: string;
  avatar: string;
  color: string;
}

export interface AssignmentClassProgress {
  assignmentId: string;
  completedCount: number;
  totalStudents: number;
  completedStudents: CompletedStudentInfo[];
}

export interface ClassAssignmentProgressResponse {
  totalStudents: number;
  progressByAssignment: Record<string, AssignmentClassProgress>;
}

export interface ClassRadarAxes {
  weeklyScore: number;
  avgScore: number;
  completionRate: number;
  speedScore: number;
  consistency: number;
}

export interface ClassOverview {
  activeThisWeekCount: number;
  totalStudents: number;
  classAvgScore: number;
  completionRate: number;
  totalSubmissions: number;
}

export interface ClassLeaderboardPlayer {
  studentId: string;
  studentName: string;
  avatar: string;
  color: string;
  rank: number;
  weeklyScore: number;
  avgScore: number;
  completedAssignments: number;
  submissionCount: number;
  avgDurationMs: number;
  compositeScore: number;
  totalScore: number;
  initialScore: number;
  latestScore: number;
  improvement: number;
  isKing: boolean;
  isCurrentPlayer: boolean;
  axes: ClassRadarAxes;
}

export interface ClassDailyBar {
  date: string;
  label: string;
  submissionCount: number;
  avgScore: number;
  totalScore: number;
}

export interface ClassRankChallenge {
  targetStudentId: string;
  targetStudentName: string;
  targetAvatar: string;
  pointsNeeded: number;
  metric: string;
  title: string;
}

export interface ClassLeaderboardResponse {
  range: 'week' | 'month' | 'all' | string;
  rangeStart: string;
  rangeEnd: string;
  overview: ClassOverview;
  podium: ClassLeaderboardPlayer[];
  players: ClassLeaderboardPlayer[];
  classAverageAxes: ClassRadarAxes;
  king: ClassLeaderboardPlayer | null;
  currentPlayer: ClassLeaderboardPlayer | null;
  weeklyDailyBars: ClassDailyBar[];
  challenge: ClassRankChallenge | null;
  /** Hall of fame: top 3 only, one board per key (score | time | speed | progress). */
  honors?: HonorBoard[];
}

export interface HonorEntry {
  studentId: string;
  studentName: string;
  avatar: string;
  color: string;
  rank: number;
  value: number;
  display: string;
  me: boolean;
}

export interface HonorBoard {
  key: 'score' | 'time' | 'speed' | 'progress' | string;
  title: string;
  subtitle: string;
  top: HonorEntry[];
}

export interface HeroGateSnapshot {
  heroCount: number;
  starterLeft: number;
  gateRequired: boolean;
}

export interface StudentOnboardingState {
  onboardingVersion: number;
  lobbyTourCompleted: boolean;
  lobbyTourDismissed: boolean;
  sandboxCompleted: boolean;
  sandboxDismissed: boolean;
  dismissedGuides: string[];
  updatedAt: string | null;
}

export interface OnboardingPatch {
  onboardingVersion?: number;
  lobbyTourCompleted?: boolean;
  lobbyTourDismissed?: boolean;
  sandboxCompleted?: boolean;
  sandboxDismissed?: boolean;
  dismissGuide?: string;
  resetAll?: boolean;
}
