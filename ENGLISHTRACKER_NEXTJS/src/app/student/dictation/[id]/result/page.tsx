'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams, useSearchParams } from 'next/navigation';
import {
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Brain,
  RotateCcw,
  ExternalLink,
  Clock,
} from 'lucide-react';
import { getAssignment, getSubmissions, DictationResult, Assignment, Submission } from '@/lib/local-store';
import { getScoreVerdict, formatDurationCompact } from '@/lib/copy';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

interface AiFeedback {
  summary: string;
  strengths: string[];
  improvements: string[];
  tips: string[];
  encouragement: string;
  source?: string;
}

export default function DictationResultPage() {
  const router = useRouter();
  const params = useParams();
  const searchParams = useSearchParams();
  const assignmentId = params?.id as string;
  const submissionId = searchParams?.get('sid');

  const [assignment, setAssignment] = useState<(Assignment & { sourceUrl?: string }) | null>(null);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [aiFeedback, setAiFeedback] = useState<AiFeedback | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState('');

  useEffect(() => {
    const a = getAssignment(assignmentId);
    if (!a) {
      router.push('/');
      return;
    }
    setAssignment(a as Assignment & { sourceUrl?: string });

    const sub = getSubmissions().find((s) => s.id === submissionId && s.assignmentId === assignmentId);
    if (sub) setSubmission(sub);
  }, [assignmentId, submissionId, router]);

  useEffect(() => {
    if (!submission || !assignment) return;

    const fetchAiFeedback = async () => {
      if (!submission?.dictationResults?.length) return;
      setAiLoading(true);
      setAiError('');
      try {
        const sentences = submission.dictationResults.map((r: DictationResult, i: number) => ({
          sentenceId: r.sentenceId,
          correct: assignment.sentences?.[i]?.text || '',
          studentText: r.studentText,
          accuracy: r.accuracy,
          errors: r.errors,
        }));

        const res = await fetch('/api/ai-feedback', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentName: submission.studentName,
            assignmentTitle: assignment.title,
            sentences,
            overallScore: submission.score,
          }),
        });
        const data = await res.json();
        if (data.error) throw new Error(data.error);
        setAiFeedback(data);
      } catch {
        setAiError('Không thể tải nhận xét tự động lúc này.');
      } finally {
        setAiLoading(false);
      }
    };

    fetchAiFeedback();
  }, [submission, assignment]);

  if (!submission || !assignment) {
    return (
      <div className="tower-paper tower-workbench max-w-4xl mx-auto space-y-4">
        <Skeleton className="h-10 w-1/2" />
        <Skeleton className="h-44 w-full" />
      </div>
    );
  }

  const results: DictationResult[] = submission.dictationResults || [];
  const verdict = getScoreVerdict(submission.score);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <header className="tower-room-header flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <Button
            variant="outline"
            size="icon"
            onClick={() => router.push('/student')}
            className="tower-back shrink-0"
            aria-label="Về bản đồ"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          </Button>
          <div className="min-w-0">
            <p className="tower-kicker mb-1">Kết quả nghe chép</p>
            <h1 className="tower-heading">{assignment.title}</h1>
            <p className="tower-info text-sm mt-1 tabular-nums">
              {submission.studentName} · {results.length} câu ·{' '}
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3" /> {formatDurationCompact(submission.durationMs)}
              </span>
            </p>
          </div>
        </div>

        <Button
          variant="secondary"
          size="sm"
          className="tower-cta"
          onClick={() => router.push(`/student/dictation/${assignmentId}`)}
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Làm lại
        </Button>
      </header>

      {/* Score Summary & Feedback */}
      <div className="tower-paper tower-workbench space-y-6">
      <Card padding="lg" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-muted-foreground">Điểm tổng kết</p>
          <p className="text-3xl font-semibold font-mono tabular-nums text-foreground">
            {submission.score}
            <span className="text-base font-normal text-muted-foreground"> / 100</span>
          </p>
        </div>
        <Badge variant={verdict.tone}>{verdict.label}</Badge>
      </Card>

      {/* AI Feedback */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Brain className="h-4 w-4 text-primary" />
            <div>
              <CardTitle>Nhận xét chi tiết</CardTitle>
              <CardDescription>
                {aiFeedback?.source
                  ? aiFeedback.source === 'rule_based' || aiFeedback.source === 'fallback'
                    ? 'Phân tích tự động'
                    : `Gemini (${aiFeedback.source})`
                  : 'Tổng hợp lỗi nghe và gợi ý luyện tập'}
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        {aiLoading && (
          <div className="space-y-2.5">
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-3/5" />
            <Skeleton className="h-4 w-2/3" />
          </div>
        )}

        {aiError && !aiLoading && (
          <p className="text-sm text-warning flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {aiError}
          </p>
        )}

        {aiFeedback && !aiLoading && (
          <div className="space-y-4 text-sm">
            <p className="text-foreground leading-relaxed">{aiFeedback.summary}</p>

            {aiFeedback.strengths?.length > 0 && (
              <div className="p-3.5 rounded-md bg-success/8 border border-success/25 space-y-1.5">
                <p className="text-xs font-semibold text-success">Điểm làm tốt</p>
                <ul className="space-y-1 text-secondary-foreground list-disc list-inside">
                  {aiFeedback.strengths.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}

            {aiFeedback.improvements?.length > 0 && (
              <div className="p-3.5 rounded-md bg-warning/8 border border-warning/25 space-y-1.5">
                <p className="text-xs font-semibold text-warning">Điểm cần cải thiện</p>
                <ul className="space-y-1 text-secondary-foreground list-disc list-inside">
                  {aiFeedback.improvements.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </div>
            )}

            {aiFeedback.tips?.length > 0 && (
              <div className="p-3.5 rounded-md bg-rail border border-border space-y-1.5">
                <p className="text-xs font-semibold text-primary">Gợi ý luyện tập</p>
                <ol className="space-y-1 text-secondary-foreground list-decimal list-inside">
                  {aiFeedback.tips.map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ol>
              </div>
            )}
          </div>
        )}
      </Card>

      {/* Per-sentence breakdown */}
      <Card padding="none">
        <div className="px-5 py-4 border-b border-border flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-primary" />
          <h2 className="text-base font-semibold text-foreground">Chi tiết từng câu</h2>
        </div>

        <div className="divide-y divide-border">
          {results.map((r, i) => {
            const original = assignment.sentences?.[i]?.text || '';
            const acc = r.accuracy;
            const variant = acc >= 80 ? 'success' : acc >= 50 ? 'warning' : 'danger';

            return (
              <div key={i} className="p-4 md:p-5 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-medium text-muted-foreground">Câu {i + 1}</span>
                  <Badge variant={variant}>{acc}%</Badge>
                </div>
                <p className="text-sm text-foreground">
                  <span className="text-muted-foreground">Đáp án chuẩn: </span>
                  {original}
                </p>
                <p className="text-sm text-secondary-foreground">
                  <span className="text-muted-foreground">Bạn viết: </span>
                  {r.studentText || '(bỏ trống)'}
                </p>
                {r.errors.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {r.errors.map((err, j) => (
                      <Badge key={j} variant="danger">
                        {err}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </Card>

      {assignment.sourceUrl && (
        <a href={assignment.sourceUrl} target="_blank" rel="noopener noreferrer" className="block">
          <Button variant="outline" className="w-full">
            <ExternalLink className="h-4 w-4" />
            Mở nguồn bài nghe gốc
          </Button>
        </a>
      )}
      </div>
    </div>
  );
}
