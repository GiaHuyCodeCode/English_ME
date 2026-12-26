'use client';

import { CoinsEarned } from '@/components/gacha/CoinsEarned';
import { useEffect, useState, useRef } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { Compass, Trophy } from 'lucide-react';
import {
  getAssignment,
  getStudentSubmission,
  getSubmissions,
  fetchAssignmentLeaderboard,
  submitVocab,
  submitQuiz,
  submitRewrite,
  submitVocabularyAssignment,
  Assignment,
  AssignmentLeaderboardResponse,
  Submission,
  getStudentNames,
  seedIfEmpty,
  submitPdfAssignment,
  resolveSubmissionAnswers,
  hydrateFromBackend,
  getCurrentUser,
  safeLocalStorageGet,
  safeLocalStorageSet,
} from '@/lib/local-store';
import { quizAnswerMatches } from '@/lib/quiz-json';
import { clearAssignmentDraft, clearDraftText } from '@/lib/draft-store';
import { RetryMistakesLink } from '@/components/review/RetryMistakesLink';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { getPracticeAvailability, NEEDS_NETWORK_LABEL } from '@/lib/offline';
import { isAssignmentVisibleToStudent } from '@/lib/quest-map';
import { VocabContextExercise } from '@/components/exercises/VocabContextExercise';
import { MultipleChoiceExercise } from '@/components/exercises/MultipleChoiceExercise';
import { PostSubmitLeaderboardPanel } from '@/components/ui/PostSubmitLeaderboardPanel';
import { RaceTrackLeaderboard } from '@/components/ui/RaceTrackLeaderboard';
import { RewriteVocabExercise } from '@/components/exercises/RewriteVocabExercise';
import { VocabularyStart } from '@/components/exercises/vocabulary-blocks/VocabularyStart';
import { WritingExercise, writingDraftId } from '@/components/exercises/WritingExercise';
import { WritingReview } from '@/components/exercises/WritingReview';
import { gradeContext, gradeKeywords, gradeWriting, hasEssay, isWritingTasks, lessonKind, type WritingAnswer } from '@/lib/writing-grade';
import { LEGACY_REWRITE_PROMPT } from '@/lib/writing-json';
import { VocabularyExercise, type VocabularySubmissionSession } from '@/components/exercises/VocabularyExercise';
import { BffRequestError } from '@/lib/api-client';
import { finishVocabularySession } from '@/lib/vocab-review';
import { refreshGachaState } from '@/lib/gacha/store';
import { generateUUID } from '@/lib/utils';
import { createSubmitKey } from '@/lib/submit-key';
import { GrammarPdfExercise } from '@/components/exercises/GrammarPdfExercise';
import { PracticeNotice } from '@/components/ui/PracticeNotice';
import { ExerciseTimer } from '@/components/ui/ExerciseTimer';
import { StudentPickerModal } from '@/components/ui/StudentPickerModal';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { GameStageShell } from '@/components/game/GameStageShell';
import { HeroGateGuard } from '@/components/onboarding/HeroGateGuard';
import { buildHeroGateRedirect, ENABLE_RACE } from '@/lib/hero-gate';
import { playAttackSfx } from '@/lib/game-sfx';
import { Skeleton } from '@/components/ui/skeleton';

function parseJsonSafely<T = unknown>(val: T): T {
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      try {
        return JSON.parse(val) as T;
      } catch {
        return val;
      }
    }
  }
  return val;
}

interface PendingVocabularySubmission {
  answers: { word: string; studentAnswer: string; isCorrect: boolean; attempts?: number }[];
  customScore?: number;
  dictationScore?: number;
  session?: VocabularySubmissionSession;
  durationMs: number;
  idempotencyKey: string;
}

export default function ExercisePage() {
  return (
    <HeroGateGuard>
      <ExercisePageContent />
    </HeroGateGuard>
  );
}

function ExercisePageContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = params.id as string;
  const isPractice = searchParams.get('practice') === 'true';

  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [existingResult, setExistingResult] = useState<Submission | null>(null);
  const [result, setResult] = useState<Submission | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [vocabularyReload, setVocabularyReload] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [pendingAnswers, setPendingAnswers] = useState<unknown>(null);
  const [pendingVocabulary, setPendingVocabulary] = useState<PendingVocabularySubmission | null>(null);
  const [pendingOverrides, setPendingOverrides] = useState<string[] | undefined>(undefined);
  const [currentStudent, setCurrentStudent] = useState<string | null>(null);
  const [attemptKey, setAttemptKey] = useState(0);
  const [typingStarted, setTypingStarted] = useState(false);
  const [leaderboard, setLeaderboard] = useState<AssignmentLeaderboardResponse | null>(null);
  const [showLeaderboardModal, setShowLeaderboardModal] = useState(false);
  const startTimeRef = useRef<number>(Date.now());
  const [submitKey] = useState(() => createSubmitKey(generateUUID));
  const online = useOnlineStatus();
  // Decided once when the exercise opens, so a brief Wi-Fi drop mid-exercise never replaces it (answers would be lost).
  const blockedAtOpenRef = useRef<boolean | null>(null);

  const handleSavedSubmission = (sub: Submission) => {
    submitKey.reset();
    setResult(sub);
    if (!isPractice) {
      const targetStudent = sub.studentName || currentStudent;
      if (targetStudent) clearAssignmentDraft(id, targetStudent);
      // An essay is not a race: the learner goes straight to the self-check, and no verdict covers it.
      setShowLeaderboardModal(!(assignment && hasEssay(assignment)));
      void fetchAssignmentLeaderboard(id).then(setLeaderboard).catch(() => {});
    }
  };

  useEffect(() => {
    let active = true;
    startTimeRef.current = Date.now();
    seedIfEmpty();

    const loadAssignment = async () => {
      let a = getAssignment(id, true);
      if (!a) {
        await hydrateFromBackend(true);
        if (!active) return;
        a = getAssignment(id, true);
      }

      if (!a || !isAssignmentVisibleToStudent(a)) {
        setNotFound(true);
        return;
      }

      const sessionUser = getCurrentUser();
      const saved =
        sessionUser?.role === 'student'
          ? sessionUser.displayName || sessionUser.username
          : safeLocalStorageGet('et_current_student');

      const parsed: Assignment = { ...a };
      if (parsed.keywords) parsed.keywords = parseJsonSafely(parsed.keywords);
      if (parsed.questions) parsed.questions = parseJsonSafely(parsed.questions);
      if (parsed.vocabCards) parsed.vocabCards = parseJsonSafely(parsed.vocabCards);
      if (parsed.sentences) parsed.sentences = parseJsonSafely(parsed.sentences);

      if (parsed.type === 'grammar') {
        const passageData =
          parsed.passage && typeof parsed.passage === 'object'
            ? (parsed.passage as Record<string, unknown>)
            : parsed.passage
              ? (parseJsonSafely(parsed.passage) as Record<string, unknown> | string)
              : null;
        if (passageData && typeof passageData === 'object' && typeof passageData.pdfUrl === 'string') {
          parsed.pdfUrl = passageData.pdfUrl;
          parsed.linkedAssignmentId =
            (typeof passageData.linkedAssignmentId === 'string' && passageData.linkedAssignmentId) ||
            parsed.linkedAssignmentId;
        } else if (parsed.pdfUrl && typeof parsed.pdfUrl !== 'string') {
          parsed.pdfUrl = undefined;
        }
      }

      if (!active) return;
      setAssignment(parsed);

      if (saved && (getStudentNames().includes(saved) || sessionUser?.role === 'student')) {
        safeLocalStorageSet('et_current_student', saved);
        setCurrentStudent(saved);
        const existing = getStudentSubmission(id, saved);
        if (existing && parsed.type !== 'repetition') {
          const resolved = resolveSubmissionAnswers(existing, parsed);
          setExistingResult({
            ...existing,
            vocabAnswers: resolved.vocabAnswers,
            quizAnswers: resolved.quizAnswers,
            rewriteAnswers: resolved.rewriteAnswers,
            shadowingResults: resolved.shadowingResults,
          });
          if (!isPractice) {
            void fetchAssignmentLeaderboard(id)
              .then((res) => { if (active) setLeaderboard(res); })
              .catch(() => {});
          }
        }
      }
    };

    void loadAssignment();
    return () => {
      active = false;
    };
  }, [id, isPractice, router]);

  const handleVocabSubmit = (answers: { word: string; studentAnswer: string }[], overriddenWords?: string[]) => {
    setPendingAnswers(answers);
    setPendingOverrides(overriddenWords);
    if (currentStudent) void doSubmitVocab(currentStudent, answers, overriddenWords);
    else setShowModal(true);
  };

  const handleQuizSubmit = (answers: { questionId: number; studentAnswer: string }[]) => {
    setPendingAnswers(answers);
    if (currentStudent) void doSubmitQuiz(currentStudent, answers);
    else setShowModal(true);
  };

  const handleRewriteSubmit = (answer: string | WritingAnswer[]) => {
    setPendingAnswers(answer);
    if (currentStudent) void doSubmitRewrite(currentStudent, answer);
    else setShowModal(true);
  };

  const handleVocabularySubmit = (
    answers: { word: string; studentAnswer: string; isCorrect: boolean; attempts?: number }[],
    customScore?: number,
    dictationScore?: number,
    session?: VocabularySubmissionSession
  ) => {
    const pending = {
      answers, customScore, dictationScore, session,
      durationMs: Date.now() - startTimeRef.current,
      idempotencyKey: generateUUID(),
    };
    setPendingVocabulary(pending);
    if (currentStudent) void doSubmitVocabulary(currentStudent, pending);
    else setShowModal(true);
  };

  const doSubmitVocab = async (name: string, answers: unknown, overriddenWords?: string[]) => {
    playAttackSfx();
    setIsSubmitting(true);
    setSubmitError(null);
    setShowModal(false);
    safeLocalStorageSet('et_current_student', name);
    setCurrentStudent(name);
    try {
      if (isPractice) {
        const list = answers as { word: string; studentAnswer: string }[];
        setResult({
          id: 'mock-practice-' + Date.now(),
          assignmentId: id,
          assignmentTitle: assignment?.title || '',
          studentName: name,
          assignmentType: 'vocab_context',
          ...gradeContext(assignment?.keywords ?? [], Object.fromEntries(list.map((a) => [a.word, a.studentAnswer])), overriddenWords),
          submittedAt: new Date().toISOString(),
          durationMs: Date.now() - startTimeRef.current,
        });
        return;
      }

      const sub = await submitVocab({
        assignmentId: id,
        studentName: name,
        answers: answers as { word: string; studentAnswer: string }[],
        overriddenWords,
        durationMs: Date.now() - startTimeRef.current,
        idempotencyKey: submitKey.keyFor([answers, overriddenWords]),
      });
      handleSavedSubmission(sub);
    } catch (err: any) {
      if (err instanceof BffRequestError && err.code === 'HERO_REQUIRED') {
        const currentPath = typeof window !== 'undefined' ? window.location.pathname + window.location.search : `/student/assignments/${id}`;
        router.replace(buildHeroGateRedirect(currentPath));
        return;
      }
      setSubmitError(err?.message || 'Không thể lưu kết quả bài làm. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const doSubmitVocabulary = async (
    name: string,
    pending: PendingVocabularySubmission
  ) => {
    playAttackSfx();
    setIsSubmitting(true);
    setSubmitError(null);
    setVocabularyReload(false);
    setShowModal(false);
    safeLocalStorageSet('et_current_student', name);
    setCurrentStudent(name);
    try {
      const { answers, customScore, dictationScore, session, durationMs, idempotencyKey } = pending;
      const list = answers || [];
      const score =
        customScore !== undefined
          ? customScore
          : list.length > 0
            ? Math.round((list.filter((a) => a.isCorrect).length / list.length) * 100)
            : 0;
      // Practice of a vocabulary battle is a real session too (it pays the practice coins); other practice stays local.
      if (isPractice && assignment && !session?.id) {
        setResult({
          id: idempotencyKey,
          assignmentId: id,
          assignmentTitle: assignment.title,
          assignmentType: assignment.type,
          studentName: name,
          score,
          vocabAnswers: list.map((answer) => ({ ...answer, correctAnswer: answer.word })),
          durationMs,
          submittedAt: new Date().toISOString(),
        });
        return;
      }
      // Practising an SR deck pays coins and MP through its session, without touching the handed-in score or the schedule.
      if (isPractice && assignment?.type === 'repetition' && session?.id) {
        const res = await finishVocabularySession(session.id, session.answers, session.milestonesMs, session.wordIdsByHero);
        setResult({
          id: res.id,
          assignmentId: id,
          assignmentTitle: assignment.title,
          assignmentType: assignment.type,
          studentName: name,
          score: res.score,
          vocabAnswers: res.answers,
          durationMs: res.durationMs,
          submittedAt: new Date().toISOString(),
          reward: res.reward,
        });
        void refreshGachaState().catch(() => {});
        return;
      }
      const sub = await submitVocabularyAssignment({
        assignmentId: id,
        studentName: name,
        score,
        dictationScore,
        answers: list,
        durationMs,
        idempotencyKey,
        ghostSessionId: session?.id,
        sessionAnswers: session?.answers,
        sessionMilestonesMs: session?.milestonesMs,
        wordIdsByHero: session?.wordIdsByHero,
      });
      handleSavedSubmission(sub);
    } catch (err) {
      if (err instanceof BffRequestError && err.code === 'HERO_REQUIRED') {
        const currentPath = typeof window !== 'undefined' ? window.location.pathname + window.location.search : `/student/assignments/${id}`;
        router.replace(buildHeroGateRedirect(currentPath));
        return;
      }
      if (pending.session && err instanceof BffRequestError && [404, 409].includes(err.status)) {
        setVocabularyReload(true);
        setSubmitError('Bộ từ đã thay đổi. Tải lại để mở phiên mới.');
      } else {
        setSubmitError(err instanceof Error ? err.message : 'Không thể lưu kết quả từ vựng. Vui lòng thử lại.');
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const doSubmitQuiz = async (name: string, answers: unknown) => {
    playAttackSfx();
    setIsSubmitting(true);
    setSubmitError(null);
    setShowModal(false);
    safeLocalStorageSet('et_current_student', name);
    setCurrentStudent(name);
    try {
      if (isPractice) {
        const quizAnsList = (answers as { questionId: number; studentAnswer: string }[]) || [];
        const questions = assignment?.questions || [];
        const quizAnswersMap = questions.map((q) => {
          const studentObj = quizAnsList.find((a) => a.questionId === q.id);
          const stAns = studentObj ? studentObj.studentAnswer : '';
          const isCorrect = quizAnswerMatches(q, stAns);
          return {
            questionId: q.id,
            studentAnswer: stAns,
            isCorrect,
            correctAnswer: q.answer || '',
            explanation: q.explanation || '',
            knowledgeArea: q.knowledgeArea || '',
          };
        });
        const correctCount = quizAnswersMap.filter((a) => a.isCorrect).length;
        const score = questions.length > 0 ? Math.round((correctCount / questions.length) * 100) : 0;
        setResult({
          id: 'mock-practice-' + Date.now(),
          assignmentId: id,
          assignmentTitle: assignment?.title || '',
          studentName: name,
          assignmentType: 'multiple_choice',
          score,
          quizAnswers: quizAnswersMap,
          submittedAt: new Date().toISOString(),
          durationMs: Date.now() - startTimeRef.current,
        });
        return;
      }

      const sub = await submitQuiz({
        assignmentId: id,
        studentName: name,
        answers: answers as { questionId: number; studentAnswer: string }[],
        durationMs: Date.now() - startTimeRef.current,
        idempotencyKey: submitKey.keyFor(answers),
      });
      clearDraftText(id, name);
      handleSavedSubmission(sub);
    } catch (err: any) {
      if (err instanceof BffRequestError && err.code === 'HERO_REQUIRED') {
        const currentPath = typeof window !== 'undefined' ? window.location.pathname + window.location.search : `/student/assignments/${id}`;
        router.replace(buildHeroGateRedirect(currentPath));
        return;
      }
      setSubmitError(err?.message || 'Không thể nộp bài trắc nghiệm. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  /** The clock of a written essay runs on after a failed save, so its time is no sign of another answer. */
  const isSpoken = (id: string | number) => Boolean(assignment?.questions?.find((q) => String(q.id) === String(id))?.essay?.speak);

  const doSubmitRewrite = async (name: string, answer: string | WritingAnswer[]) => {
    playAttackSfx();
    setIsSubmitting(true);
    setSubmitError(null);
    setShowModal(false);
    safeLocalStorageSet('et_current_student', name);
    setCurrentStudent(name);
    try {
      if (isPractice) {
        setResult({
          id: 'mock-practice-' + Date.now(),
          assignmentId: id,
          assignmentTitle: assignment?.title || '',
          studentName: name,
          assignmentType: 'rewrite_vocab',
          ...(typeof answer === 'string' ? gradeKeywords(assignment?.keywords ?? [], answer) : gradeWriting(assignment?.questions ?? [], answer)),
          submittedAt: new Date().toISOString(),
          durationMs: Date.now() - startTimeRef.current,
        });
        clearDraftText(writingDraftId(id, true), name);
        return;
      }

      const sub = await submitRewrite({
        assignmentId: id,
        studentName: name,
        answer,
        durationMs: Date.now() - startTimeRef.current,
        idempotencyKey: submitKey.keyFor(typeof answer === 'string' ? answer : answer.map((a) => (isSpoken(a.questionId) ? a : { ...a, seconds: undefined }))),
      });
      clearDraftText(writingDraftId(id, false), name);
      handleSavedSubmission(sub);
    } catch (err: any) {
      if (err instanceof BffRequestError && err.code === 'HERO_REQUIRED') {
        const currentPath = typeof window !== 'undefined' ? window.location.pathname + window.location.search : `/student/assignments/${id}`;
        router.replace(buildHeroGateRedirect(currentPath));
        return;
      }
      setSubmitError(err?.message || 'Không thể nộp bài. Vui lòng thử lại.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePdfSubmit = () => {
    if (currentStudent) void doSubmitPdf(currentStudent);
    else {
      setPendingAnswers('pdf_completed');
      setShowModal(true);
    }
  };

  const doSubmitPdf = async (name: string) => {
    playAttackSfx();
    setIsSubmitting(true);
    setSubmitError(null);
    setShowModal(false);
    safeLocalStorageSet('et_current_student', name);
    setCurrentStudent(name);
    try {
      if (isPractice) {
        setResult({
          id: 'mock-practice-' + Date.now(),
          assignmentId: id,
          assignmentTitle: assignment?.title || '',
          studentName: name,
          assignmentType: 'grammar',
          score: 100,
          submittedAt: new Date().toISOString(),
          durationMs: Date.now() - startTimeRef.current,
        });
        return;
      }

      const sub = await submitPdfAssignment({
        assignmentId: id,
        studentName: name,
        durationMs: Date.now() - startTimeRef.current,
        idempotencyKey: submitKey.keyFor('pdf'),
      });
      handleSavedSubmission(sub);
    } catch (err: any) {
      if (err instanceof BffRequestError && err.code === 'HERO_REQUIRED') {
        const currentPath = typeof window !== 'undefined' ? window.location.pathname + window.location.search : `/student/assignments/${id}`;
        router.replace(buildHeroGateRedirect(currentPath));
        return;
      }
      setSubmitError(err?.message || 'Không thể lưu tiến độ đọc tài liệu.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleModalConfirm = (name: string) => {
    if (assignment?.type === 'vocab_context') void doSubmitVocab(name, pendingAnswers, pendingOverrides);
    else if (assignment?.type === 'multiple_choice') void doSubmitQuiz(name, pendingAnswers);
    else if (assignment?.type === 'vocabulary' || assignment?.type === 'repetition') {
      if (pendingVocabulary) void doSubmitVocabulary(name, pendingVocabulary);
    } else if (assignment?.type === 'grammar') void doSubmitPdf(name);
    else void doSubmitRewrite(name, pendingAnswers as string | WritingAnswer[]);
  };

  if (notFound) {
    return (
      <div className="max-w-lg mx-auto py-12">
        <Card padding="lg">
          <EmptyState
            icon={<Compass className="h-6 w-6" />}
            title={online ? 'Không tìm thấy ải thử thách này' : NEEDS_NETWORK_LABEL}
            description={online
              ? 'Bài học này không tồn tại hoặc đang được giáo viên tạm ẩn.'
              : 'Chưa có dữ liệu bài này trên máy. Hãy kết nối mạng một lần để dùng offline.'}
            action={
              <Button onClick={() => router.push('/')}>Về sảnh</Button>
            }
          />
        </Card>
      </div>
    );
  }

  if (!assignment) {
    return (
      <div className="space-y-4 max-w-3xl mx-auto py-8">
        <Skeleton className="h-14 w-full rounded-2xl" />
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    );
  }

  if (blockedAtOpenRef.current === null) {
    blockedAtOpenRef.current = getPracticeAvailability(assignment.type, online) === 'needs-network';
  }
  if (blockedAtOpenRef.current && !online) {
    return (
      <div className="max-w-lg mx-auto py-12">
        <Card padding="lg">
          <EmptyState
            icon={<Compass className="h-6 w-6" />}
            title={NEEDS_NETWORK_LABEL}
            description="Bài này cần kết nối mạng. Hãy chọn bài khác hoặc quay lại khi có mạng."
            action={<Button onClick={() => router.push('/')}>Về sảnh</Button>}
          />
        </Card>
      </div>
    );
  }

  const displayResult = result || (!isPractice ? existingResult : null);
  const isEssayLesson = hasEssay(assignment);
  const isReview = !isPractice && !!existingResult && !result;

  // The exercise mounts only once typing starts, so its session and clock never count the time spent on the cards.
  const startTyping = () => {
    startTimeRef.current = Date.now();
    setTypingStarted(true);
  };

  const handleReplayStage = () => {
    submitKey.reset();
    setTypingStarted(true);
    setResult(null);
    setExistingResult(null);
    setSubmitError(null);
    setPendingVocabulary(null);
    setShowLeaderboardModal(false);
    setAttemptKey((k) => k + 1);
    startTimeRef.current = Date.now();
  };

  const hasValidContent =
    (assignment.type === 'vocab_context' && Boolean(assignment.passage && assignment.keywords?.length)) ||
    (assignment.type === 'multiple_choice' && Boolean(assignment.questions?.length)) ||
    (assignment.type === 'rewrite_vocab' && Boolean(assignment.keywords?.length)) ||
    ((assignment.type === 'vocabulary' || assignment.type === 'repetition') && Boolean(assignment.vocabCards?.length)) ||
    assignment.type === 'grammar';
  const choosingStart = assignment.type === 'vocabulary' && hasValidContent && !typingStarted && !isPractice && !displayResult;

  return (
    <>
      {showModal && <StudentPickerModal onConfirm={handleModalConfirm} />}

      <GameStageShell
        title={assignment.title}
        assignmentType={lessonKind(assignment)}
        studentName={currentStudent}
        isPractice={isPractice}
        resultScore={displayResult ? displayResult.score : null}
        scoreLabel={isEssayLesson ? 'Điểm hoàn thành' : undefined}
        errorMessage={submitError}
        onRetry={handleReplayStage}
        backHref="/"
        compactMobileBattle={!result && !isReview && !choosingStart && (assignment.type === 'vocabulary' || assignment.type === 'repetition')}
      >
        <div className="space-y-6">
          {submitError && vocabularyReload && (
            <Button type="button" variant="secondary" onClick={() => window.location.reload()}>Tải lại bộ từ</Button>
          )}
          {submitError && !vocabularyReload && pendingVocabulary && currentStudent && (
            <Button type="button" variant="secondary" disabled={isSubmitting} onClick={() => void doSubmitVocabulary(currentStudent, pendingVocabulary)}>
              Gửi lại kết quả từ vựng
            </Button>
          )}
            {!result && !isReview && assignment.type !== 'multiple_choice' && assignment.type !== 'vocabulary' && assignment.type !== 'repetition' && (
            <div className="flex justify-end">
              <ExerciseTimer key={`timer-${attemptKey}`} isRunning />
            </div>
          )}

          {isPractice && !result && (
            <PracticeNotice />
          )}

          {!isPractice && <RetryMistakesLink submission={displayResult} assignment={assignment} />}

          {!hasValidContent ? (
            <EmptyState
              icon={<Compass className="h-6 w-6" />}
              title="Ải này chưa có nội dung"
              description="Giáo viên chưa thêm câu hỏi hoặc thẻ từ cho bài tập này."
              action={<Button onClick={() => router.push('/')}>Về sảnh</Button>}
            />
          ) : (
            <div>
              {assignment.type === 'vocab_context' && assignment.passage && assignment.keywords && (
                <VocabContextExercise
                  key={`ctx-${id}-${attemptKey}`}
                  assignmentId={id}
                  studentName={currentStudent || undefined}
                  isPracticeOnly={isPractice}
                  passage={assignment.passage}
                  keywords={assignment.keywords}
                  onSubmit={handleVocabSubmit}
                  isSubmitting={isSubmitting}
                  result={displayResult?.vocabAnswers}
                  score={displayResult?.score}
                  durationMs={displayResult?.durationMs}
                  allSubmissions={getSubmissions().filter((s) => s.assignmentId === id)}
                />
              )}

              {assignment.type === 'multiple_choice' && assignment.questions && (
                <MultipleChoiceExercise
                  key={`mc-${id}-${attemptKey}`}
                  assignmentId={id}
                  studentName={currentStudent || undefined}
                  isPracticeOnly={isPractice}
                  questions={assignment.questions}
                  passage={assignment.passage || undefined}
                  onSubmit={handleQuizSubmit}
                  onRestore={(elapsedMs) => { startTimeRef.current = Date.now() - elapsedMs; }}
                  isSubmitting={isSubmitting}
                  result={displayResult?.quizAnswers}
                  durationMs={displayResult?.durationMs}
                  allowHints={assignment.allowHints}
                  feedback={displayResult?.feedback}
                  allSubmissions={getSubmissions().filter((s) => s.assignmentId === id)}
                />
              )}

              {assignment.type === 'rewrite_vocab' && isWritingTasks(assignment, displayResult) && (
                displayResult ? (
                  <WritingReview
                    questions={assignment.questions ?? []}
                    answers={displayResult.quizAnswers}
                    details={displayResult.details}
                    submissionId={displayResult.id}
                    feedback={displayResult.feedback}
                    hideTyped={!Number(displayResult.durationMs)}
                  />
                ) : (
                  <WritingExercise
                    key={`wt-${id}-${attemptKey}`}
                    assignmentId={id}
                    studentName={currentStudent || undefined}
                    isPracticeOnly={isPractice}
                    questions={assignment.questions ?? []}
                    onSubmit={handleRewriteSubmit}
                    isSubmitting={isSubmitting}
                  />
                )
              )}

              {assignment.type === 'rewrite_vocab' && !isWritingTasks(assignment, displayResult) && assignment.keywords && (
                <RewriteVocabExercise
                  key={`rw-${id}-${attemptKey}`}
                  assignmentId={id}
                  studentName={currentStudent || undefined}
                  isPracticeOnly={isPractice}
                  passage={assignment.passage || LEGACY_REWRITE_PROMPT}
                  keywords={assignment.keywords}
                  onSubmit={handleRewriteSubmit}
                  isSubmitting={isSubmitting}
                  result={displayResult?.rewriteAnswers}
                  durationMs={displayResult?.durationMs}
                />
              )}

              {choosingStart && assignment.vocabCards && (
                <VocabularyStart vocabCards={assignment.vocabCards} onStart={startTyping} />
              )}

              {!choosingStart && (assignment.type === 'vocabulary' || assignment.type === 'repetition') && assignment.vocabCards && (
                <VocabularyExercise
                  key={`voc-${id}-${attemptKey}`}
                  vocabCards={assignment.vocabCards}
                  onSubmit={handleVocabularySubmit}
                  assignmentId={id}
                  isPracticeOnly={isPractice}
                  enableAssignedSession={Boolean(currentStudent)}
                  enableAssignedRace={ENABLE_RACE}
                  isSubmitting={isSubmitting}
                    onRetry={handleReplayStage}
                  result={displayResult?.vocabAnswers}
                  score={displayResult?.score}
                  durationMs={displayResult?.durationMs}
                  isRequirementWorkflow
                  allSubmissions={getSubmissions().filter((s) => s.assignmentId === id)}
                  coinSummary={result && <CoinsEarned reward={result.reward} answers={result.vocabAnswers} />}
                />
              )}

              {assignment.type === 'grammar' && (
                <GrammarPdfExercise
                  key={`gram-${id}-${attemptKey}`}
                  assignment={assignment}
                  onSubmit={handlePdfSubmit}
                  isSubmitting={isSubmitting}
                  result={displayResult}
                  durationMs={displayResult?.durationMs}
                />
              )}
            </div>
          )}

          {result && assignment.type !== 'vocabulary' && assignment.type !== 'repetition' && <CoinsEarned reward={result.reward} answers={result.vocabAnswers} />}

          {(result || isReview) && assignment.type !== 'grammar' && (
            <RaceTrackLeaderboard
              submissions={getSubmissions().filter((s) => s.assignmentId === id)}
              leaderboard={leaderboard}
              currentStudentName={currentStudent || undefined}
              action={!isPractice && !isEssayLesson && (
                <Button type="button" variant="secondary" onClick={() => setShowLeaderboardModal(true)} className="min-h-[44px]">
                  <Trophy className="h-4 w-4 text-warning" aria-hidden="true" />
                  Xem bảng xếp hạng lớp
                </Button>
              )}
            />
          )}
        </div>

        <PostSubmitLeaderboardPanel
          open={!isPractice && Boolean(result) && showLeaderboardModal}
          onClose={() => setShowLeaderboardModal(false)}
          assignmentId={id}
          assignmentTitle={assignment.title}
          submission={result}
          onRetry={handleReplayStage}
          isPractice={isPractice}
          refreshKey={result?.submittedAt}
        />
      </GameStageShell>
    </>
  );
}
