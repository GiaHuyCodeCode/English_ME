'use client';

import { type ReactNode, useRef, useState } from 'react';
import { Check, CheckCircle2, Copy, FileJson } from 'lucide-react';
import { FormError } from '@/components/forms/FormError';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field, Textarea } from '@/components/ui/input';

/** Changes the text in the JSON box. Always gets the latest text, so it is safe after waiting for an upload. */
export type EditJson = (change: (text: string) => string) => void;
export type JsonSample = { label: string; json: string; note: string };

/** A lesson form whose whole content is one JSON: samples to copy, a box to paste into, and a read-only preview. */
export function JsonLessonForm<T extends { warnings: string[] }>({
  samples,
  initialJson,
  parse,
  preview,
  onSave,
  isSaving,
  saveLabel,
  tools,
  children,
}: {
  samples: JsonSample[];
  /** The saved lesson as JSON, when editing. */
  initialJson: string;
  /** Throws a message for the teacher. */
  parse: (text: string) => T;
  preview: (lesson: T) => ReactNode;
  onSave: (lesson: Omit<T, 'warnings'>) => void;
  isSaving: boolean;
  saveLabel: string;
  /** Shown under the JSON box. */
  tools?: (text: string, edit: EditJson) => ReactNode;
  children?: ReactNode;
}) {
  const read = (text: string): { lesson: T | null; error: string } => {
    if (!text.trim()) return { lesson: null, error: '' };
    try {
      return { lesson: parse(text), error: '' };
    } catch (e) {
      return { lesson: null, error: (e as Error).message };
    }
  };
  const [text, setText] = useState(initialJson);
  const [{ lesson, error }, setResult] = useState(() => read(initialJson));
  const [shown, setShown] = useState(0);
  const [copied, setCopied] = useState(false);
  const sample = samples[shown];
  const latest = useRef(initialJson);

  const change = (next: string) => {
    latest.current = next;
    setText(next);
    setResult(read(next));
  };

  const save = () => {
    if (!lesson) {
      setResult({ lesson, error: error || 'Hãy dán JSON bài học trước khi lưu.' });
      return;
    }
    const { warnings: _warnings, ...data } = lesson;
    onSave(data);
  };

  return (
    <div className="space-y-5">
      <Card variant="muted" padding="sm" className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-primary">
            <FileJson className="h-4 w-4" aria-hidden="true" />
            JSON mẫu
          </div>
          <Button
            variant="secondary"
            size="sm"
            className="min-h-11"
            onClick={() => {
              void navigator.clipboard.writeText(sample.json);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
          >
            {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Đã sao chép' : 'Copy mẫu'}
          </Button>
        </div>
        {samples.length > 1 && (
          <div role="group" aria-label="Loại JSON mẫu" className="flex flex-wrap gap-2">
            {samples.map((s, i) => (
              <Button key={s.label} variant={i === shown ? 'primary' : 'outline'} size="sm" aria-pressed={i === shown} className="min-h-11" onClick={() => { setShown(i); setCopied(false); }}>
                {s.label}
              </Button>
            ))}
          </div>
        )}
        <p className="text-xs text-muted-foreground">{sample.note}</p>
        <pre tabIndex={0} aria-label="JSON mẫu" className="max-h-64 overflow-auto rounded-md border border-border bg-rail p-3 font-mono text-xs text-secondary-foreground">
          {sample.json}
        </pre>
      </Card>

      <Field label="Dán JSON bài học vào đây" htmlFor="lesson-json">
        <Textarea
          id="lesson-json"
          value={text}
          onChange={(e) => change(e.target.value)}
          rows={10}
          className="resize-y font-mono text-xs"
          placeholder='{ "title": "...", ... }'
        />
      </Field>

      {tools?.(text, (edit) => change(edit(latest.current)))}

      <FormError message={error} />
      {lesson && lesson.warnings.length > 0 && (
        <ul role="status" className="list-disc space-y-0.5 pl-5 text-xs text-warning">
          {lesson.warnings.map((w) => <li key={w}>{w}</li>)}
        </ul>
      )}
      {lesson && preview(lesson)}
      {children}

      <Button onClick={save} disabled={isSaving} loading={isSaving} size="lg" className="assignment-form-submit-btn w-full">
        <CheckCircle2 className="h-4 w-4" />
        {isSaving ? 'Đang lưu...' : saveLabel}
      </Button>
    </div>
  );
}

export function WordList({ keywords }: { keywords: { word: string; answer: string; accept?: string[] }[] }) {
  return (
    <ul className="space-y-1 text-sm">
      {keywords.map((k) => (
        <li key={k.word} className="break-words">
          <strong className="text-foreground">{k.word}</strong>
          {k.answer && <span className="text-secondary-foreground">: {[k.answer, ...(k.accept ?? [])].join(' / ')}</span>}
        </li>
      ))}
    </ul>
  );
}
