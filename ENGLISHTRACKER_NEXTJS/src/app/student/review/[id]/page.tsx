'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Clock, CheckCircle2, HelpCircle, Grid, Volume2, Headphones, Mic } from 'lucide-react';
import {
  getAssignment,
  getSubmissions,
  seedIfEmpty,
  Assignment,
  Submission,
  resolveSubmissionAnswers,
} from '@/lib/local-store';
import { getScoreVerdict, formatDurationCompact } from '@/lib/copy';
import { VocabContextExercise } from '@/components/exercises/VocabContextExercise';
import { MultipleChoiceExercise } from '@/components/exercises/MultipleChoiceExercise';
import { RewriteVocabExercise } from '@/components/exercises/RewriteVocabExercise';
import { VocabularyExercise } from '@/components/exercises/VocabularyExercise';
import { GrammarPdfExercise } from '@/components/exercises/GrammarPdfExercise';
import { RaceTrackLeaderboard } from '@/components/ui/RaceTrackLeaderboard';
import { formatDDMMYYYYHHMM, cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';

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
      <div className="max-w-4xl mx-auto space-y-4 py-8">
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
            Quay lại Bản đồ 2D
          </Button>
        </Card>
      </div>
    );
  }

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
          onClick: () => {
            const el = document.getElementById(`mc-question-${idx}`);
            if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 24, behavior: 'smooth' });
          },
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
          onClick: () => {
            const el = document.getElementById(`ctx-word-${k.word.toLowerCase()}`);
            if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 24, behavior: 'smooth' });
          },
        };
      });
    }

    if (assignment.type === 'rewrite_vocab' && assignment.keywords) {
      return assignment.keywords.map((k, idx) => {
        const isCorrect = submission.rewriteAnswers?.foundKeywords?.includes(k.word) || false;
        return {
          id: `rw-keyword-${k.word.toLowerCase()}`,
          label: `${idx + 1}`,
          isCorrect,
          title: `${k.word}: ${isCorrect ? 'Đã dùng' : 'Chưa dùng'}`,
          onClick: () => {
            const el = document.getElementById(`rw-keyword-${k.word.toLowerCase()}`);
            if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 24, behavior: 'smooth' });
          },
        };
      });
    }

    return [];
  };

  let dictationSentences: any[] = [];
  if (assignment.type === 'dictation' || assignment.type === 'shadowing') {
    let parsed = assignment.sentences || assignment.passage;
    if (typeof parsed === 'string') {
      try {
        parsed = JSON.parse(parsed);
      } catch {}
      if (typeof parsed === 'string') {
        try {
          parsed = JSON.parse(parsed);
        } catch {}
      }
    }
    if (Array.isArray(parsed)) dictationSentences = parsed;
  }

  const questionMap = getQuestionMap();
  const correctCount = questionMap.filter((q) => q.isCorrect).length;
  const totalCount = questionMap.length;
  const verdict = getScoreVerdict(submission.score);
  const showSidebarMap = questionMap.length > 0 && assignment.type !== 'vocabulary' && assignment.type !== 'repetition';

  return (
    <div className="space-y-6">
      <header className="flex items-center justify-between gap-3 pb-4 border-b border-border">
        <div className="flex items-center gap-3 min-w-0">
          <Link href="/student">
            <Button variant="outline" size="icon" aria-label="Quay lại">
              <ArrowLeft className="h-4 w-4" />
            </Button>
          </Link>
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-0.5">
              <Badge variant="success">Xem lại bài nộp</Badge>
            </div>
            <h1 className="text-xl font-semibold tracking-tight text-foreground truncate">{assignment.title}</h1>
          </div>
        </div>
        {showSidebarMap && (
          <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setIsMobileMapOpen(true)}>
            <Grid className="h-4 w-4" />
            Sơ đồ câu
          </Button>
        )}
      </header>

      {/* Score Summary */}
      <Card padding="md" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="h-14 w-16 rounded-md bg-rail border border-border flex flex-col items-center justify-center shrink-0">
            <span className="text-2xl font-semibold font-mono tabular-nums text-foreground">{submission.score}</span>
            <span className="text-xs text-muted-foreground">/ 100</span>
          </div>
          <div className="space-y-1">
            <p className="text-sm font-medium text-foreground">
              {submission.studentName} · <span className="text-muted-foreground font-mono text-xs">{formatDDMMYYYYHHMM(submission.submittedAt)}</span>
            </p>
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5" /> {formatDurationCompact(submission.durationMs)}
              </span>
              {totalCount > 0 && (
                <span className="inline-flex items-center gap-1 text-success">
                  <CheckCircle2 className="h-3.5 w-3.5" /> {correctCount}/{totalCount} câu đúng
                </span>
              )}
            </div>
          </div>
        </div>

        <Badge variant={verdict.tone}>{verdict.label}</Badge>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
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
                  className={cn(
                    'h-9 rounded-md text-xs font-mono font-medium border transition-colors cursor-pointer tabular-nums',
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
              <p className="text-xs font-semibold text-warning">Nhận xét từ giáo viên</p>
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
              onSubmit={() => {}}
              isSubmitting={false}
              result={submission.quizAnswers}
              score={submission.score}
              durationMs={submission.durationMs}
              hideSidebar={true}
              hideStudentAnswer={!submission.durationMs || Number(submission.durationMs) === 0}
            />
          )}

          {assignment.type === 'rewrite_vocab' && assignment.keywords && (
            <Card padding="lg">
              <RewriteVocabExercise
                passage={assignment.passage || 'Viết đoạn văn sử dụng các từ khóa bên dưới.'}
                keywords={assignment.keywords}
                onSubmit={() => {}}
                isSubmitting={false}
                result={submission.rewriteAnswers}
                score={submission.score}
                durationMs={submission.durationMs}
                hideStudentAnswer={!submission.durationMs || Number(submission.durationMs) === 0}
              />
            </Card>
          )}

          {(assignment.type === 'vocabulary' || assignment.type === 'repetition') && assignment.vocabCards && (
            <VocabularyExercise
              vocabCards={assignment.vocabCards}
              assignmentId={id}
              onSubmit={() => {}}
              isSubmitting={false}
              result={submission.vocabAnswers}
              score={submission.score}
              durationMs={submission.durationMs}
              initialMode="dictation"
              isRequirementWorkflow={assignment.type === 'vocabulary' || assignment.type === 'repetition'}
              isRepetitionWorkflow={false}
              hideStudentAnswer={!submission.durationMs || Number(submission.durationMs) === 0}
            />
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
            <Card padding="none">
              <div className="px-5 py-4 border-b border-border flex items-center gap-2">
                <Headphones className="w-4 h-4 text-primary" />
                <h2 className="text-base font-semibold text-foreground">Nội dung bài nghe</h2>
              </div>
              <div className="divide-y divide-border">
                {dictationSentences.map((s: any, idx: number) => (
                  <div key={s.id || idx} className="p-4 flex items-center gap-3.5">
                    <Button
                      variant="secondary"
                      size="icon"
                      onClick={() => new Audio(s.audioUrl).play()}
                      aria-label={`Nghe câu ${idx + 1}`}
                    >
                      <Volume2 className="w-4 h-4" />
                    </Button>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-foreground">{s.text}</p>
                      {s.translation && <p className="text-xs text-muted-foreground mt-0.5">{s.translation}</p>}
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {assignment.type === 'shadowing' && dictationSentences.length > 0 && (
            <Card padding="none">
              <div className="px-5 py-4 border-b border-border flex items-center gap-2">
                <Mic className="w-4 h-4 text-success" />
                <h2 className="text-base font-semibold text-foreground">Chi tiết Shadowing</h2>
              </div>
              <div className="divide-y divide-border">
                {dictationSentences.map((s: any, i: number) => {
                  const rawResults = submission.shadowingResults;
                  const resultsArray = (
                    Array.isArray(rawResults)
                      ? rawResults
                      : rawResults && typeof rawResults === 'object'
                        ? Object.values(rawResults)
                        : []
                  ) as any[];
                  const r = resultsArray.find((res: any) => String(res.word || res.sentenceId) === String(s.id));
                  const acc = r?.accuracy ?? 0;
                  const variant = acc >= 80 ? 'success' : acc >= 50 ? 'warning' : 'danger';
                  return (
                    <div key={s.id || i} className="p-4 flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            onClick={() => new Audio(s.audioUrl).play()}
                            aria-label={`Nghe mẫu câu ${i + 1}`}
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                          </Button>
                          <p className="text-sm font-medium text-foreground">{s.text}</p>
                        </div>
                        {r?.recognized && (
                          <p className="text-xs text-muted-foreground pl-10">Bạn đọc: &ldquo;{r.recognized}&rdquo;</p>
                        )}
                      </div>
                      <Badge variant={variant}>{acc}%</Badge>
                    </div>
                  );
                })}
              </div>
            </Card>
          )}

          {assignment.type !== 'grammar' && (
            <RaceTrackLeaderboard submissions={getSubmissions().filter((s) => s.assignmentId === assignment.id)} />
          )}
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
