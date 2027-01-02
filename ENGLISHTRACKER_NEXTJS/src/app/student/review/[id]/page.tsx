'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Grid, HelpCircle, RotateCcw } from 'lucide-react';
import {
  getAssignment,
  getSubmissions,
  seedIfEmpty,
  Assignment,
  Submission,
  resolveSubmissionAnswers,
} from '@/lib/local-store';
import { formatDurationCompact } from '@/lib/copy';
import { VocabContextExercise } from '@/components/exercises/VocabContextExercise';
import { MultipleChoiceExercise } from '@/components/exercises/MultipleChoiceExercise';
import { RewriteVocabExercise } from '@/components/exercises/RewriteVocabExercise';
import { WritingReview } from '@/components/exercises/WritingReview';
import { hasEssay, isWritingTasks } from '@/lib/writing-grade';
import { isEssayAnswer } from '@/lib/writing-marks';
import { StageScore } from '@/components/game/StageScore';
import { ReviewSplit } from '@/components/review/ReviewSplit';
import { RetryMistakesLink } from '@/components/review/RetryMistakesLink';
import { ShadowingReview } from '@/components/review/ShadowingReview';
import { VocabReview } from '@/components/review/VocabReview';
import { getPracticeHref } from '@/lib/quest-map';
import { DictationSentenceReview } from '@/components/exercises/DictationSentenceReview';
import { LessonWords } from '@/components/review/LessonWords';
import { isYou, sceneOf } from '@/lib/town/scene';
import { parseSentences } from '@/lib/lesson-audio';
import { readLessonInfo } from '@/lib/lesson-json';
import { YoutubeEmbed } from '@/components/exercises/YoutubeEmbed';
import { savedComprehension } from '@/lib/listening-questions';
import type { DictationSentence } from '@/lib/types';
import { GrammarPdfExercise } from '@/components/exercises/GrammarPdfExercise';
import { RaceTrackLeaderboard } from '@/components/ui/RaceTrackLeaderboard';
import { formatDDMMYYYYHHMM, cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Dialog } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';

function jumpToQuestion(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  window.scrollTo({
    top: target.getBoundingClientRect().top + window.scrollY - 24,
    behavior: reducedMotion ? 'instant' : 'smooth',
  });
}

export default function StudentReviewPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;

  const [submission, setSubmission] = useState<Submission | null>(null);
  const [assignment, setAssignment] = useState<Assignment | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMobileMapOpen, setIsMobileMapOpen] = useState(false);

  useEffect(() => {
    seedIfEmpty();
    const foundSub = getSubmissions().find((s) => s.id === id);
    if (!foundSub) {
      setIsLoading(false);
      return;
    }

    const parseJsonSafely = (val: any) => {
      if (typeof val === 'string') {
        const trimmed = val.trim();
        if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
          try {
            return JSON.parse(val);
          } catch {
            return val;
          }
        }
      }
      return val;
    };

    const a = getAssignment(foundSub.assignmentId);
    let parsedAss: Assignment | null = null;
    if (a) {
      parsedAss = { ...a };
      if (parsedAss.keywords) parsedAss.keywords = parseJsonSafely(parsedAss.keywords);
      if (parsedAss.questions) parsedAss.questions = parseJsonSafely(parsedAss.questions);
      if (parsedAss.vocabCards) parsedAss.vocabCards = parseJsonSafely(parsedAss.vocabCards);
      if (parsedAss.sentences) parsedAss.sentences = parseJsonSafely(parsedAss.sentences);

      if (parsedAss.type === 'grammar') {
        const passageData =
          parsedAss.passage && typeof parsedAss.passage === 'object'
            ? (parsedAss.passage as any)
            : parsedAss.passage
              ? (() => {
                  try {
                    return JSON.parse(parsedAss.passage as string);
                  } catch {
                    return null;
                  }
                })()
              : null;
        if (passageData?.pdfUrl && typeof passageData.pdfUrl === 'string') {
          parsedAss.pdfUrl = passageData.pdfUrl;
          parsedAss.linkedAssignmentId = passageData.linkedAssignmentId || parsedAss.linkedAssignmentId;
        } else if (parsedAss.pdfUrl && typeof parsedAss.pdfUrl !== 'string') {
          parsedAss.pdfUrl = undefined;
        }
      }
      setAssignment(parsedAss);
    }

    const resolved = resolveSubmissionAnswers(foundSub, parsedAss);
    setSubmission({
      ...foundSub,
      vocabAnswers: resolved.vocabAnswers,
      quizAnswers: resolved.quizAnswers,
      rewriteAnswers: resolved.rewriteAnswers,
      shadowingResults: resolved.shadowingResults,
    });
    setIsLoading(false);
  }, [id]);

  if (isLoading) {
    return (
      <div className="tower-paper tower-workbench max-w-4xl mx-auto space-y-4">
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-44 w-full" />
      </div>
    );
  }

  if (!submission || !assignment) {
    return (
      <div className="max-w-md mx-auto mt-16">
        <Card padding="lg" className="text-center space-y-4">
          <div className="h-10 w-10 mx-auto rounded-md bg-destructive/12 border border-destructive/30 text-destructive flex items-center justify-center">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h1 className="text-lg font-semibold text-foreground">Không tìm thấy bài làm</h1>
            <p className="text-sm text-muted-foreground">Bài làm này không tồn tại hoặc đã bị xóa.</p>
          </div>
          <Button onClick={() => router.push('/')} className="w-full">
            Về sảnh
          </Button>
        </Card>
      </div>
    );
  }

  const writingTasks = assignment.type === 'rewrite_vocab' && isWritingTasks(assignment, submission);

  const getQuestionMap = () => {
    if (assignment.type === 'multiple_choice' && assignment.questions) {
      return assignment.questions.map((q, idx) => {
        const ans = submission.quizAnswers?.find((r) => String(r.questionId) === String(q.id));
        const isCorrect = ans ? ans.isCorrect : false;
        return {
          id: `mc-question-${idx}`,
          label: `${idx + 1}`,
          isCorrect,
          title: `Câu ${idx + 1}: ${isCorrect ? 'Đúng' : 'Sai'}`,
          onClick: () => jumpToQuestion(`mc-question-${idx}`),
        };
      });
    }

    if (assignment.type === 'vocab_context' && assignment.keywords) {
      return assignment.keywords.map((k, idx) => {
        const answersList = Array.isArray(submission.vocabAnswers) ? submission.vocabAnswers : [];
        const ans = answersList.find((r: any) => (r?.word || r?.correctAnswer)?.toLowerCase() === k.word.toLowerCase());
        const isCorrect = ans ? ans.isCorrect : false;
        return {
          id: `ctx-word-${k.word.toLowerCase()}`,
          label: `${idx + 1}`,
          isCorrect,
          title: `${k.word}: ${isCorrect ? 'Đúng' : 'Sai'}`,
          onClick: () => jumpToQuestion(`ctx-word-${k.word.toLowerCase()}`),
        };
      });
    }

    if (writingTasks) {
      return (submission.quizAnswers ?? []).map((a, idx) => ({
        id: `writing-${idx}`,
        label: `${idx + 1}`,
        isCorrect: a.isCorrect,
        title: isEssayAnswer(a) ? `Bài ${idx + 1}: hoàn thành ${a.accuracy ?? 0}%` : `Câu ${idx + 1}: ${a.isCorrect ? 'Đúng' : 'Chưa đúng'}`,
        onClick: () => jumpToQuestion(`writing-${idx}`),
      }));
    }

    if (assignment.type === 'rewrite_vocab' && assignment.keywords) {
      return assignment.keywords.map((k, idx) => {
        const isCorrect = submission.rewriteAnswers?.foundKeywords?.includes(k.word) || false;
        return {
          id: `rw-keyword-${k.word.toLowerCase()}`,
          label: `${idx + 1}`,
          isCorrect,
          title: `${k.word}: ${isCorrect ? 'Đã dùng' : 'Chưa dùng'}`,
          onClick: () => jumpToQuestion(`rw-keyword-${k.word.toLowerCase()}`),
        };
      });
    }

    return [];
  };

  let dictationSentences: DictationSentence[] = [];
  if (assignment.type === 'dictation' || assignment.type === 'shadowing') {
    dictationSentences = parseSentences(assignment.sentences?.length ? assignment.sentences : assignment.passage);
  }

  const questionMap = getQuestionMap();
  const correctCount = questionMap.filter((q) => q.isCorrect).length;
  const totalCount = questionMap.length;
  const isVocab = assignment.type === 'vocabulary' || assignment.type === 'repetition';
  const showSidebarMap = questionMap.length > 0 && !isVocab;
  const comprehension = savedComprehension(submission.details);
  const rawSpoken = submission.shadowingResults as unknown;
  const spoken = (Array.isArray(rawSpoken) ? rawSpoken : rawSpoken && typeof rawSpoken === 'object' ? Object.values(rawSpoken) : []) as any[];
  const classWork = getSubmissions().filter((s) => s.assignmentId === assignment.id);
  const ranking = classWork.length > 0
    ? <RaceTrackLeaderboard compact={!showSidebarMap} submissions={classWork} currentStudentName={submission.studentName} />
    : undefined;

  return (
    <div className="space-y-6">
      <header className="tower-room-header tower-stage" data-result="true" data-arena data-own-bar>
        <div className="tower-stage-nav">
          <h1 className="tower-heading min-w-0 flex-1">{assignment.title}</h1>
          {showSidebarMap && (
            <button type="button" className="tower-back inline-flex shrink-0 lg:hidden" onClick={() => setIsMobileMapOpen(true)}>
              <Grid className="h-4 w-4" aria-hidden="true" />
              Sơ đồ câu
            </button>
          )}
        </div>
        <div className="tower-stage-body">
          <div className="min-w-0 space-y-2">
            <p className="tower-info text-sm tabular-nums">
              {[
                'Xem lại bài nộp',
                submission.studentName,
                formatDDMMYYYYHHMM(submission.submittedAt),
                submission.durationMs ? formatDurationCompact(submission.durationMs) : '',
              ].filter(Boolean).join(' · ')}
            </p>
            <StageScore score={Math.round(submission.score)} label={hasEssay(assignment) ? 'Điểm hoàn thành' : undefined}>
              <Link href={getPracticeHref(assignment)} className="tower-back">
                <RotateCcw size={16} aria-hidden="true" /> Luyện lại
              </Link>
              <Link href="/" className="tower-back tower-cta">Về sảnh</Link>
            </StageScore>
            <RetryMistakesLink submission={submission} assignment={assignment} />
          </div>
        </div>
      </header>

      <div className="tower-paper tower-workbench grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {showSidebarMap && (
          <Card className="hidden lg:block lg:col-span-3 lg:sticky lg:top-6 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-medium text-foreground">Sơ đồ câu hỏi</span>
              <span className="font-mono text-muted-foreground tabular-nums">
                {correctCount}/{totalCount}
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {questionMap.map((q, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={q.onClick}
                  title={q.title}
                  aria-label={q.title}
                  className={cn(
                    'min-h-11 rounded-md text-xs font-mono font-medium border transition-colors cursor-pointer tabular-nums',
                    q.isCorrect
                      ? 'bg-success/15 text-success border-success/35'
                      : 'bg-destructive/15 text-destructive border-destructive/35'
                  )}
                >
                  {q.label}
                </button>
              ))}
            </div>
          </Card>
        )}

        <div className={cn('space-y-6', showSidebarMap ? 'lg:col-span-9' : 'lg:col-span-12')}>
          {submission.feedback && (
            <Card className="border-warning/40 bg-warning/8 space-y-1.5">
              <p className="text-xs font-semibold text-warning">{assignment.type === 'multiple_choice' ? 'Nhận xét bài làm' : 'Nhận xét từ giáo viên'}</p>
              <p className="text-sm text-foreground whitespace-pre-line leading-relaxed">{submission.feedback}</p>
            </Card>
          )}

          {assignment.type === 'vocab_context' && assignment.passage && assignment.keywords && (
            <Card padding="lg">
              <VocabContextExercise
                passage={assignment.passage}
                keywords={assignment.keywords}
                onSubmit={() => {}}
                isSubmitting={false}
                result={submission.vocabAnswers}
                score={submission.score}
                durationMs={submission.durationMs}
                hideStudentAnswer={!submission.durationMs || Number(submission.durationMs) === 0}
              />
            </Card>
          )}

          {assignment.type === 'multiple_choice' && assignment.questions && (
            <MultipleChoiceExercise
              questions={assignment.questions}
              passage={assignment.passage || undefined}
              onSubmit={() => {}}
              isSubmitting={false}
              result={submission.quizAnswers}
              durationMs={submission.durationMs}
              hideSidebar={true}
              hideStudentAnswer={!submission.durationMs || Number(submission.durationMs) === 0}
            />
          )}

          {writingTasks && (
            <Card padding="lg">
              <WritingReview
                questions={assignment.questions ?? []}
                answers={submission.quizAnswers}
                details={submission.details}
                submissionId={submission.id}
                hideTyped={!Number(submission.durationMs)}
              />
            </Card>
          )}

          {assignment.type === 'rewrite_vocab' && !writingTasks && assignment.keywords && (
            <Card padding="lg">
              <RewriteVocabExercise
                passage={assignment.passage || 'Viết đoạn văn sử dụng các từ khóa bên dưới.'}
                keywords={assignment.keywords}
                onSubmit={() => {}}
                isSubmitting={false}
                result={submission.rewriteAnswers}
                durationMs={submission.durationMs}
                hideStudentAnswer={!submission.durationMs || Number(submission.durationMs) === 0}
              />
            </Card>
          )}

          {isVocab && assignment.vocabCards && (
            <ReviewSplit aside={ranking}><VocabReview cards={assignment.vocabCards} answers={submission.vocabAnswers} /></ReviewSplit>
          )}

          {assignment.type === 'grammar' && (
            <GrammarPdfExercise
              assignment={assignment}
              onSubmit={() => {}}
              isSubmitting={false}
              result={submission}
              durationMs={submission.durationMs}
            />
          )}

          {assignment.type === 'dictation' && dictationSentences.length > 0 && (
            <ReviewSplit aside={ranking}>
              <div>
                <h2 className="text-lg font-bold text-foreground">Từng câu đã nghe chép</h2>
                {comprehension && (
                  <p className="mt-1 text-sm text-secondary-foreground">Nghe hiểu đúng {comprehension.correct}/{comprehension.total} câu.</p>
                )}
              </div>
              {dictationSentences[0]?.videoId && <YoutubeEmbed videoId={dictationSentences[0].videoId} />}
              <DictationSentenceReview sentences={dictationSentences} results={submission.dictationResults} hideMeaning={Boolean(sceneOf(assignment.passage))} />
              <LessonWords info={readLessonInfo(assignment.passage)} />
            </ReviewSplit>
          )}

          {assignment.type === 'shadowing' && dictationSentences.length > 0 && (
            <ReviewSplit aside={ranking}>
              <h2 className="text-lg font-bold text-foreground">Từng câu đã đọc</h2>
              {dictationSentences[0]?.videoId && <YoutubeEmbed videoId={dictationSentences[0].videoId} />}
              <ShadowingReview sentences={sceneOf(assignment.passage) ? dictationSentences.filter(isYou) : dictationSentences} hideMeaning={Boolean(sceneOf(assignment.passage))} resultFor={(s) => spoken.find((r) => String(r.word || r.sentenceId) === String(s.id))} />
              <LessonWords info={readLessonInfo(assignment.passage)} />
            </ReviewSplit>
          )}

          {showSidebarMap && ranking}
        </div>
      </div>

      {showSidebarMap && (
        <Dialog
          open={isMobileMapOpen}
          onClose={() => setIsMobileMapOpen(false)}
          title="Sơ đồ câu đối chiếu"
          description={`${correctCount}/${totalCount} câu đúng · ${submission.score} điểm`}
          maxWidthClass="max-w-sm"
        >
          <div className="grid grid-cols-5 gap-2">
            {questionMap.map((q, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={q.title}
                onClick={() => {
                  q.onClick();
                  setIsMobileMapOpen(false);
                }}
                className={cn(
                  'h-11 rounded-md text-xs font-mono font-medium border transition-colors cursor-pointer tabular-nums',
                  q.isCorrect
                    ? 'bg-success/15 text-success border-success/35'
                    : 'bg-destructive/15 text-destructive border-destructive/35'
                )}
              >
                {q.label}
              </button>
            ))}
          </div>
        </Dialog>
      )}
    </div>
  );
}
