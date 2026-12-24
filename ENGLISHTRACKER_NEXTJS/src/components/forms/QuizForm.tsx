'use client';

import { useState } from 'react';
import { QuizQuestion } from '@/lib/local-store';
import { Trash2, CheckCircle2, FileJson } from 'lucide-react';
import { FormError } from '@/components/forms/FormError';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input, Textarea, Field } from '@/components/ui/input';

export function QuizForm({
  onSave,
  isSaving,
  initialData,
}: {
  onSave: (d: { title: string; questions: QuizQuestion[] }) => void;
  isSaving: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  initialData?: any;
}) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [jsonText, setJsonText] = useState(() => {
    if (initialData?.questions)
      return JSON.stringify({ title: initialData.title, questions: initialData.questions }, null, 2);
    return '';
  });
  const [questions, setQuestions] = useState<QuizQuestion[] | null>(initialData?.questions || null);
  const [error, setError] = useState('');

  const parseJson = (raw: string) => {
    try {
      const parsed = JSON.parse(raw);
      const qs = Array.isArray(parsed) ? parsed : parsed.questions;
      if (!Array.isArray(qs) || !qs.length) {
        throw new Error('JSON phải là một mảng hoặc có trường "questions" là mảng không rỗng.');
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const validated: QuizQuestion[] = qs.map((q: any, index: number) => {
        const qNum = index + 1;
        if (typeof q !== 'object' || q === null) {
          throw new Error(`Câu hỏi thứ ${qNum} không phải là đối tượng JSON.`);
        }
        if (q.question === undefined || q.question === null || String(q.question).trim() === '') {
          throw new Error(`Câu hỏi thứ ${qNum} thiếu trường "question".`);
        }
        if (!Array.isArray(q.options) || q.options.length === 0) {
          throw new Error(`Câu hỏi thứ ${qNum} thiếu danh sách "options".`);
        }
        if (!q.answer || typeof q.answer !== 'string' || !q.answer.trim()) {
          throw new Error(`Câu hỏi thứ ${qNum} thiếu đáp án đúng ("answer").`);
        }

        return {
          id: q.id ?? qNum,
          question: String(q.question),
          options: q.options.map((opt: unknown) => String(opt ?? '')),
          answer: String(q.answer).trim().toUpperCase(),
          explanation: String(q.explanation || ''),
          hint: String(q.hint || ''),
          knowledgeArea: String(q.knowledgeArea || ''),
          translation: String(q.translation || ''),
        };
      });

      if (!title && parsed.title) setTitle(parsed.title);
      setQuestions(validated);
      setError('');
    } catch (e: unknown) {
      setError(`JSON không hợp lệ: ${e instanceof Error ? e.message : 'lỗi không xác định'}`);
      setQuestions(null);
    }
  };

  const jsonTemplate = `{
  "title": "G1",
  "questions": [
    {
      "id": 1,
      "question": "The supervisor ______ all new employees during their first week.",
      "options": ["train", "trains", "training", "trained"],
      "answer": "B",
      "translation": "Người giám sát ______ tất cả nhân viên mới trong tuần đầu tiên.",
      "explanation": "B đúng vì chủ ngữ số ít ở thì hiện tại đơn.",
      "hint": "Xác định chủ ngữ số ít hay số nhiều.",
      "knowledgeArea": "[Easy] Subject-Verb Agreement"
    }
  ]
}`;

  return (
    <div className="space-y-5">
      <Card variant="muted" padding="sm" className="space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-primary">
          <FileJson className="h-4 w-4" />
          Định dạng JSON mẫu
        </div>
        <pre className="text-xs text-secondary-foreground bg-rail border border-border p-3 rounded-md overflow-x-auto font-mono">
          {jsonTemplate}
        </pre>
      </Card>

      <Field label="Tiêu đề bài tập">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="VD: G1 – Phrasal Verbs Quiz"
        />
      </Field>

      <Field
        label="Dán JSON vào đây"
        hint="Danh sách câu hỏi sẽ được nạp để chỉnh sửa chi tiết bên dưới"
      >
        <Textarea
          value={jsonText}
          onChange={(e) => {
            setJsonText(e.target.value);
            if (e.target.value.trim()) parseJson(e.target.value);
          }}
          rows={8}
          className="font-mono text-xs resize-y"
          placeholder="Dán JSON câu hỏi trắc nghiệm..."
        />
      </Field>

      <FormError message={error} />

      {questions && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-success text-sm font-semibold">
            <CheckCircle2 className="h-4 w-4" />
            Xem trước: {questions.length} câu hỏi
          </div>

          <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
            {questions.map((q, i) => (
              <Card key={i} variant="muted" padding="sm" className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant="accent">Câu {i + 1}</Badge>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => setQuestions((qs) => qs!.filter((_, idx) => idx !== i))}
                    aria-label={`Xóa câu hỏi ${i + 1}`}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                <Field label="Nội dung câu hỏi">
                  <Textarea
                    rows={2}
                    value={q.question}
                    onChange={(e) => {
                      const newQs = [...questions];
                      newQs[i] = { ...q, question: e.target.value };
                      setQuestions(newQs);
                    }}
                  />
                </Field>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {(q.options || []).map((opt, optIdx) => (
                    <div key={optIdx} className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-muted-foreground w-5 text-center shrink-0">
                        {['A', 'B', 'C', 'D'][optIdx] || String.fromCharCode(65 + optIdx)}
                      </span>
                      <Input
                        className="h-9 text-xs"
                        value={opt}
                        onChange={(e) => {
                          const newQs = [...questions];
                          const newOpts = [...(q.options || [])];
                          newOpts[optIdx] = e.target.value;
                          newQs[i] = { ...q, options: newOpts };
                          setQuestions(newQs);
                        }}
                      />
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Field label="Đáp án đúng (A/B/C/D)">
                    <Input
                      className="h-9 text-xs font-mono font-bold uppercase text-success"
                      value={q.answer}
                      maxLength={1}
                      onChange={(e) => {
                        const newQs = [...questions];
                        newQs[i] = { ...q, answer: e.target.value.toUpperCase() };
                        setQuestions(newQs);
                      }}
                    />
                  </Field>
                  <Field label="Mảng kiến thức">
                    <Input
                      className="h-9 text-xs"
                      value={q.knowledgeArea || ''}
                      placeholder="VD: Phrasal Verbs"
                      onChange={(e) => {
                        const newQs = [...questions];
                        newQs[i] = { ...q, knowledgeArea: e.target.value };
                        setQuestions(newQs);
                      }}
                    />
                  </Field>
                </div>

                <Field label="Gợi ý trước khi chọn đáp án">
                  <Textarea
                    rows={1}
                    className="text-xs"
                    placeholder="Gợi ý suy luận..."
                    value={q.hint || ''}
                    onChange={(e) => {
                      const newQs = [...questions];
                      newQs[i] = { ...q, hint: e.target.value };
                      setQuestions(newQs);
                    }}
                  />
                </Field>

                <Field label="Giải thích sau khi chọn đáp án">
                  <Textarea
                    rows={2}
                    className="text-xs"
                    placeholder="Giải thích đáp án đúng..."
                    value={q.explanation || ''}
                    onChange={(e) => {
                      const newQs = [...questions];
                      newQs[i] = { ...q, explanation: e.target.value };
                      setQuestions(newQs);
                    }}
                  />
                </Field>

                <Field label="Dịch câu hỏi">
                  <Textarea
                    rows={1}
                    className="text-xs"
                    placeholder="Nghĩa tiếng Việt của câu hỏi..."
                    value={q.translation || ''}
                    onChange={(e) => {
                      const newQs = [...questions];
                      newQs[i] = { ...q, translation: e.target.value };
                      setQuestions(newQs);
                    }}
                  />
                </Field>
              </Card>
            ))}
          </div>
        </div>
      )}

      <Button
        onClick={() => {
          if (!title.trim()) {
            setError('Vui lòng nhập tiêu đề.');
            return;
          }
          if (!questions) {
            setError('Vui lòng nhập JSON hợp lệ.');
            return;
          }
          onSave({ title, questions });
        }}
        disabled={isSaving || !questions}
        loading={isSaving}
        size="lg"
        className="w-full assignment-form-submit-btn"
      >
        <CheckCircle2 className="h-4 w-4" />
        {isSaving ? 'Đang lưu...' : 'Lưu bài tập trắc nghiệm'}
      </Button>
    </div>
  );
}
