'use client';

import { JsonLessonForm, WordList } from '@/components/forms/JsonLessonForm';
import type { Assignment, QuizQuestion } from '@/lib/types';
import { IELTS_JSON_SAMPLE, parseRewriteJson, type RewriteLesson, rewriteToJson, SENTENCES_JSON_SAMPLE, TOEIC_JSON_SAMPLE } from '@/lib/writing-json';
import { partLabel } from '@/lib/writing-marks';

const SAMPLES = [
  { label: 'Câu', json: SENTENCES_JSON_SAMPLE, note: 'Học viên dịch từng câu, máy tự chấm. "accept" là các cách viết khác cũng đúng. "accept" và "hint" có thể bỏ.' },
  { label: 'IELTS', json: IELTS_JSON_SAMPLE, note: '"part": task1 (150 từ, 20 phút) hoặc task2 (250 từ, 40 phút). Muốn đổi thì thêm "minWords" và "minutes". Thầy/cô chấm ở trang Bảng điểm.' },
  { label: 'TOEIC', json: TOEIC_JSON_SAMPLE, note: '"part": picture (câu theo hình), email (10 phút) hoặc essay (300 từ, 30 phút). Thầy/cô chấm ở trang Bảng điểm.' },
];

function Task({ question: q }: { question: QuizQuestion }) {
  if (!q.essay) return <>{q.question} → <span className="text-secondary-foreground">{q.answer}</span></>;
  const { minWords, minutes, words } = q.essay;
  const facts = [partLabel(q.essay), minWords ? `từ ${minWords} từ` : '', minutes ? `${minutes} phút` : '', words?.length ? `dùng: ${words.join(', ')}` : ''].filter(Boolean);
  return <><strong>{facts.join(' · ')}</strong>. <span className="text-secondary-foreground">{q.question}</span></>;
}

export function RewriteVocabForm({
  onSave,
  isSaving,
  initialData,
}: {
  onSave: (d: Omit<RewriteLesson, 'warnings'>) => void;
  isSaving: boolean;
  initialData?: Assignment;
}) {
  return (
    <JsonLessonForm
      samples={SAMPLES}
      initialJson={initialData ? rewriteToJson(initialData) : ''}
      parse={parseRewriteJson}
      onSave={onSave}
      isSaving={isSaving}
      saveLabel="Lưu bài viết"
      preview={(lesson) => (
        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">{lesson.title}</p>
          {lesson.questions.length ? (
            <ol className="list-decimal space-y-1 pl-5 text-sm text-foreground">
              {lesson.questions.map((q) => <li key={q.id} className="break-words"><Task question={q} /></li>)}
            </ol>
          ) : (
            <>
              <p className="text-sm text-secondary-foreground">{lesson.passage}</p>
              <WordList keywords={lesson.keywords} />
            </>
          )}
        </div>
      )}
    />
  );
}
