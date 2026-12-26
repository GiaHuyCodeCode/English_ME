'use client';

import { GrammarRules } from '@/components/exercises/GrammarRules';
import { JsonLessonForm } from '@/components/forms/JsonLessonForm';
import { answerText, GRAMMAR_JSON_SAMPLE, grammarToJson, parseGrammarJson, readRules } from '@/lib/grammar-json';
import type { Assignment, QuizQuestion } from '@/lib/types';
import { LANGUAGE } from '@/lib/language';

const SAMPLES = [
  {
    label: 'Ngữ pháp',
    json: GRAMMAR_JSON_SAMPLE,
    note: `Mỗi quy tắc cần "title" và ít nhất một phần: "text", "form", "examples" (câu ${LANGUAGE.name}: nghĩa tiếng Việt) hoặc "mistake". Câu hỏi: không ghi "kind" là chọn đáp án, "gap" là điền từ, "fix" là viết lại câu sai cho đúng, "order" là xếp từ thành câu. "accept" là các câu khác cũng đúng.`,
  },
];

/** Teacher's form for a grammar lesson: rules to read, then questions. */
export function GrammarForm({ onSave, isSaving, initialData }: {
  onSave: (d: { title: string; passage: string; questions: QuizQuestion[] }) => void;
  isSaving: boolean;
  initialData?: Assignment;
}) {
  return (
    <JsonLessonForm
      samples={SAMPLES}
      initialJson={initialData ? grammarToJson(initialData) : ''}
      parse={(text) => parseGrammarJson(text, initialData?.questions)}
      onSave={onSave}
      isSaving={isSaving}
      saveLabel="Lưu bài ngữ pháp"
      preview={(lesson) => (
        <div className="space-y-3">
          <p className="text-sm font-medium text-foreground">{lesson.title} · {lesson.questions.length} câu hỏi</p>
          <GrammarRules rules={readRules(lesson.passage) ?? []} />
          <ol className="list-decimal space-y-1 pl-5 text-sm text-foreground">
            {lesson.questions.map((q) => (
              <li key={q.id} className="break-words">{q.question} → <span className="text-secondary-foreground">{answerText(q)}</span></li>
            ))}
          </ol>
        </div>
      )}
    />
  );
}
