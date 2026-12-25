'use client';

import { useState } from 'react';
import { JsonLessonForm, WordList } from '@/components/forms/JsonLessonForm';
import type { Assignment } from '@/lib/types';
import { CONTEXT_JSON_SAMPLE, type ContextLesson, contextToJson, parseContextJson } from '@/lib/writing-json';

const SAMPLES = [{
  label: 'Ngữ cảnh',
  json: CONTEXT_JSON_SAMPLE,
  note: 'Đặt từ cần đoán nghĩa trong [ ]. Mỗi từ có một nghĩa, hoặc nhiều nghĩa trong [ ] và nghĩa nào cũng được tính đúng.',
}];

export function VocabForm({
  onSave,
  isSaving,
  initialData,
}: {
  onSave: (d: Omit<ContextLesson, 'warnings'> & { autoCreateRewrite?: boolean }) => void;
  isSaving: boolean;
  initialData?: Assignment;
}) {
  const [withRewrite, setWithRewrite] = useState(false);
  return (
    <JsonLessonForm
      samples={SAMPLES}
      initialJson={initialData ? contextToJson(initialData) : ''}
      parse={parseContextJson}
      onSave={(lesson) => onSave(initialData ? lesson : { ...lesson, autoCreateRewrite: withRewrite })}
      isSaving={isSaving}
      saveLabel="Lưu bài tập ngữ cảnh"
      preview={(lesson) => (
        <div className="space-y-2">
          <p className="text-sm font-medium text-foreground">{lesson.title} · {lesson.keywords.length} từ</p>
          <WordList keywords={lesson.keywords} />
        </div>
      )}
    >
      {!initialData && (
        <label htmlFor="createRewrite" className="flex min-h-11 cursor-pointer select-none items-center gap-3 rounded-md border border-border bg-rail p-3.5">
          <input type="checkbox" id="createRewrite" checked={withRewrite} onChange={(e) => setWithRewrite(e.target.checked)} className="h-4 w-4 accent-primary" />
          <span className="text-xs font-semibold text-foreground">Tạo kèm bài viết lại</span>
        </label>
      )}
    </JsonLessonForm>
  );
}
