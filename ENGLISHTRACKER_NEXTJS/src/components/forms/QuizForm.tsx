'use client';

import { useRef, useState } from 'react';
import { Check, CheckCircle2, ChevronDown, Copy, FileJson, Trash2 } from 'lucide-react';
import { FormError } from '@/components/forms/FormError';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field, Input, Textarea } from '@/components/ui/input';
import { optionLetter, parseQuizJson, QUIZ_JSON_SAMPLE, quizToJson, READING_JSON_SAMPLE, type ParsedQuiz } from '@/lib/quiz-json';
import type { Assignment, QuizQuestion } from '@/lib/types';

const DETAILS: { key: 'explanation' | 'hint' | 'translation' | 'knowledgeArea' | 'evidence'; label: string }[] = [
  { key: 'explanation', label: 'Giải thích sau khi trả lời' },
  { key: 'hint', label: 'Gợi ý trước khi trả lời' },
  { key: 'translation', label: 'Dịch câu hỏi' },
  { key: 'knowledgeArea', label: 'Mảng kiến thức' },
  { key: 'evidence', label: 'Câu dẫn chứng trong bài đọc' },
];

/** Teacher's form for quizzes and reading lessons. The JSON box is what gets saved: every edit below is written back into it. */
export function QuizForm({
  onSave,
  isSaving,
  initialData,
  onReadingChange,
}: {
  onSave: (d: { title: string; passage: string; questions: QuizQuestion[] }) => void;
  isSaving: boolean;
  initialData?: Assignment;
  /** Called when a passage appears or disappears, so the page can pick the matching skill. */
  onReadingChange?: (reading: boolean) => void;
}) {
  const [initial] = useState(() => {
    if (!initialData?.questions?.length) return { json: '', quiz: null as ParsedQuiz | null, error: '' };
    const saved = { title: initialData.title, passage: initialData.passage ?? '', questions: initialData.questions };
    try {
      const quiz = parseQuizJson(quizToJson(saved));
      return { json: quizToJson(quiz), quiz, error: '' };
    } catch (e) {
      return { json: quizToJson(saved), quiz: null, error: (e as Error).message };
    }
  });
  const [title, setTitle] = useState(initialData?.title ?? '');
  const [jsonText, setJsonText] = useState(initial.json);
  const [passage, setPassage] = useState(initial.quiz?.passage ?? '');
  const [questions, setQuestions] = useState<QuizQuestion[]>(initial.quiz?.questions ?? []);
  const [warnings, setWarnings] = useState<string[]>(initial.quiz?.warnings ?? []);
  const [jsonError, setJsonError] = useState(initial.error);
  const [error, setError] = useState('');
  const [sampleFor, setSampleFor] = useState<'quiz' | 'reading'>(initialData?.passage ? 'reading' : 'quiz');
  const [copied, setCopied] = useState(false);
  const [reading, setReading] = useState(Boolean(initialData?.passage));
  const wasReading = useRef(reading);
  const sample = sampleFor === 'quiz' ? QUIZ_JSON_SAMPLE : READING_JSON_SAMPLE;

  const readJson = (text: string) => {
    setJsonText(text);
    setError('');
    setWarnings([]);
    setJsonError('');
    if (!text.trim()) {
      setQuestions([]);
      return;
    }
    try {
      const quiz = parseQuizJson(text);
      if (quiz.title) setTitle(quiz.title);
      setPassage(quiz.passage);
      setQuestions(quiz.questions);
      setWarnings(quiz.warnings);
      const nowReading = Boolean(quiz.passage);
      setReading(nowReading);
      if (nowReading !== wasReading.current) onReadingChange?.(nowReading);
      wasReading.current = nowReading;
    } catch (e) {
      setJsonError((e as Error).message);
    }
  };

  // While the JSON has an error the cards are hidden, so an edit here never overwrites text the teacher is still fixing.
  const showCards = questions.length > 0 && !jsonError;

  const write = (next: { title?: string; passage?: string; questions?: QuizQuestion[] }) => {
    const quiz = { title, passage, questions, ...next };
    setTitle(quiz.title);
    setPassage(quiz.passage);
    setQuestions(quiz.questions);
    setError('');
    if (showCards) setJsonText(quiz.questions.length ? quizToJson(quiz) : '');
  };
  const edit = (index: number, patch: Partial<QuizQuestion>) => write({ questions: questions.map((q, i) => (i === index ? { ...q, ...patch } : q)) });

  const save = () => {
    if (!title.trim()) return setError('Vui lòng nhập tiêu đề bài tập.');
    if (!jsonText.trim()) return setError('Vui lòng dán JSON câu hỏi.');
    try {
      const quiz = parseQuizJson(jsonText);
      setError('');
      onSave({ title: title.trim(), passage: quiz.passage, questions: quiz.questions });
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const gaps = questions.filter((q) => q.kind === 'gap').length;
  const facts = [reading && 'Có bài đọc', `${questions.length} câu hỏi`, gaps > 0 && `${gaps} câu điền từ`].filter(Boolean);

  return (
    <div className="space-y-5">
      <Card variant="muted" padding="sm" className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-primary">
            <FileJson className="h-4 w-4" />
            JSON mẫu
          </div>
          <Button
            variant="secondary"
            size="sm"
            className="min-h-11"
            onClick={() => {
              void navigator.clipboard.writeText(sample);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
          >
            {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Đã sao chép' : 'Copy mẫu'}
          </Button>
        </div>
        <div role="group" aria-label="Loại JSON mẫu" className="flex flex-wrap gap-2">
          {([['quiz', 'Trắc nghiệm'], ['reading', 'Đọc hiểu']] as const).map(([value, label]) => (
            <Button key={value} variant={sampleFor === value ? 'primary' : 'outline'} size="sm" aria-pressed={sampleFor === value} className="min-h-11" onClick={() => { setSampleFor(value); setCopied(false); }}>
              {label}
            </Button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          {sampleFor === 'quiz'
            ? '"answer" là chữ của lựa chọn đúng hoặc A, B, C, D. Có thể thêm "explanation", "hint", "translation", "knowledgeArea" cho từng câu.'
            : 'Xuống dòng trong "passage" bằng \\n. "kind": "tfng" là True/False/Not Given, "ynng" là Yes/No/Not Given. "evidence" là câu chép nguyên văn từ bài đọc, được gạch chân sau khi học viên trả lời.'}
        </p>
        <pre tabIndex={0} aria-label="JSON mẫu" className="max-h-64 overflow-auto rounded-md border border-border bg-rail p-3 font-mono text-xs text-secondary-foreground">
          {sample}
        </pre>
      </Card>

      <Field label="Dán JSON vào đây">
        <Textarea value={jsonText} aria-label="JSON câu hỏi" onChange={(e) => readJson(e.target.value)} rows={8} className="resize-y font-mono text-xs" placeholder='{ "title": "...", "questions": [...] }' />
      </Field>

      <FormError message={jsonError} />
      {warnings.length > 0 && (
        <ul role="status" className="list-disc space-y-0.5 pl-5 text-xs text-warning">
          {warnings.map((w) => <li key={w}>{w}</li>)}
        </ul>
      )}
      {showCards && <p className="text-sm font-medium text-foreground">{facts.join(' · ')}</p>}

      <Field label="Tiêu đề bài tập">
        <Input value={title} aria-label="Tiêu đề bài tập" onChange={(e) => write({ title: e.target.value })} placeholder="VD: G1 - Present simple" />
      </Field>

      {showCards && reading && (
        <Field label="Bài đọc">
          <Textarea value={passage} aria-label="Bài đọc" onChange={(e) => write({ passage: e.target.value })} rows={6} />
        </Field>
      )}

      {showCards && questions.map((q, i) => (
        <Card key={q.id} variant="muted" padding="sm" className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <Badge variant="accent">Câu {i + 1}{q.kind === 'gap' ? ' · Điền từ' : ''}</Badge>
            <Button variant="ghost" size="icon" onClick={() => write({ questions: questions.filter((_, k) => k !== i) })} aria-label={`Xóa câu ${i + 1}`} className="min-h-11 min-w-11 text-muted-foreground hover:text-destructive">
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
          <Textarea rows={2} value={q.question} aria-label={`Nội dung câu ${i + 1}`} onChange={(e) => edit(i, { question: e.target.value })} />

          {q.kind === 'gap' ? (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <Field label="Đáp án đúng">
                <Input value={q.answer} aria-label={`Đáp án câu ${i + 1}`} onChange={(e) => edit(i, { answer: e.target.value })} />
              </Field>
              <Field label="Đáp án khác cũng đúng (cách nhau bằng dấu ;)">
                <Input value={(q.accept ?? []).join(';')} aria-label={`Đáp án khác câu ${i + 1}`} onChange={(e) => edit(i, { accept: e.target.value ? e.target.value.split(';') : undefined })} />
              </Field>
            </div>
          ) : (
            <div role="radiogroup" aria-label={`Đáp án đúng của câu ${i + 1}`} className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {q.options.map((option, k) => (
                <div key={k} className="flex items-center gap-1">
                  <label className="flex min-h-11 shrink-0 cursor-pointer items-center gap-2 pr-1 font-mono text-xs font-bold text-secondary-foreground">
                    <input
                      type="radio"
                      name={`quiz-answer-${q.id}`}
                      checked={q.answer === optionLetter(k)}
                      onChange={() => edit(i, { answer: optionLetter(k) })}
                      aria-label={`${optionLetter(k)} là đáp án đúng`}
                      className="h-5 w-5 accent-primary"
                    />
                    {optionLetter(k)}
                  </label>
                  <Input value={option} aria-label={`Lựa chọn ${optionLetter(k)}`} onChange={(e) => edit(i, { options: q.options.map((o, n) => (n === k ? e.target.value : o)) })} />
                </div>
              ))}
            </div>
          )}

          <details className="group">
            <summary className="flex min-h-11 cursor-pointer list-none items-center gap-1.5 text-xs font-medium text-secondary-foreground">
              <ChevronDown className="h-4 w-4 group-open:rotate-180" aria-hidden="true" />
              Giải thích và phần thêm ({DETAILS.filter(({ key }) => q[key]).length})
            </summary>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {DETAILS.filter(({ key }) => key !== 'evidence' || reading || q.evidence).map(({ key, label }) => (
                <Field key={key} label={label}>
                  <Textarea rows={2} value={q[key] ?? ''} aria-label={`${label}, câu ${i + 1}`} onChange={(e) => edit(i, { [key]: e.target.value })} />
                </Field>
              ))}
            </div>
          </details>
        </Card>
      ))}

      <FormError message={error} />

      <Button onClick={save} disabled={isSaving} loading={isSaving} size="lg" className="assignment-form-submit-btn w-full">
        <CheckCircle2 className="h-4 w-4" />
        {isSaving ? 'Đang lưu...' : 'Lưu bài tập'}
      </Button>
    </div>
  );
}
