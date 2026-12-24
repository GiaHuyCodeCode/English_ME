'use client';

import { useRef, useState } from 'react';
import { Upload } from 'lucide-react';
import { FormError } from '@/components/forms/FormError';
import { type EditJson, JsonLessonForm, WordList } from '@/components/forms/JsonLessonForm';
import { Button } from '@/components/ui/button';
import { uploadMediaFile } from '@/lib/api-client';
import type { Assignment, QuizQuestion } from '@/lib/types';
import { IELTS_JSON_SAMPLE, parseRewriteJson, putImage, type RewriteLesson, rewriteToJson, SENTENCES_JSON_SAMPLE, SPEAKING_IELTS_JSON_SAMPLE, SPEAKING_TOEIC_JSON_SAMPLE, TOEIC_JSON_SAMPLE } from '@/lib/writing-json';
import { isSpeakingLesson } from '@/lib/writing-grade';
import { partLabel } from '@/lib/writing-marks';

const SAMPLES = [
  { label: 'Câu', json: SENTENCES_JSON_SAMPLE, note: 'Học viên dịch từng câu, máy tự chấm. "accept" là các cách viết khác cũng đúng. "accept" và "hint" có thể bỏ.' },
  { label: 'IELTS', json: IELTS_JSON_SAMPLE, note: '"part": task1 (150 từ, 20 phút) hoặc task2 (250 từ, 40 phút). Biểu đồ của task1: bấm "Tải ảnh lên" bên dưới. Muốn đổi thì thêm "minWords" và "minutes". Thầy/cô chấm ở trang Bảng điểm.' },
  { label: 'TOEIC', json: TOEIC_JSON_SAMPLE, note: '"part": picture (câu theo hình, bấm "Tải ảnh lên" bên dưới), email (10 phút) hoặc essay (300 từ, 30 phút). Thầy/cô chấm ở trang Bảng điểm.' },
];

const SPEAKING_SAMPLES = [
  { label: 'IELTS', json: SPEAKING_IELTS_JSON_SAMPLE, note: '"part": part1 (nói 30 giây), part2 (chuẩn bị 60 giây, nói 120 giây) hoặc part3 (nói 60 giây). Muốn đổi thì thêm "prepare" và "speak", tính bằng giây. Thầy/cô chấm ở trang Bảng điểm.' },
  { label: 'TOEIC', json: SPEAKING_TOEIC_JSON_SAMPLE, note: '"part": read (đọc to), describe (tả hình, bấm "Tải ảnh lên" bên dưới), respond (trả lời câu hỏi, câu cuối của đề thật thêm "speak": 30) hoặc opinion (nêu ý kiến). Muốn đổi thời gian thì thêm "prepare" và "speak", tính bằng giây. Thầy/cô chấm ở trang Bảng điểm.' },
];

function parseFor(speaking: boolean, text: string): RewriteLesson {
  const lesson = parseRewriteJson(text);
  if (isSpeakingLesson(lesson) !== speaking) throw new Error(speaking ? 'Đây là bài viết. Hãy tạo bài này ở ô "Luyện viết".' : 'Đây là bài nói. Hãy tạo bài này ở ô "Nói tự do".');
  return lesson;
}

function Task({ question: q }: { question: QuizQuestion }) {
  if (!q.essay) return <>{q.question} → <span className="text-secondary-foreground">{q.answer}</span></>;
  const { minWords, minutes, words, prepare, speak } = q.essay;
  const facts = [partLabel(q.essay), minWords ? `từ ${minWords} từ` : '', minutes ? `${minutes} phút` : '', words?.length ? `dùng: ${words.join(', ')}` : '', prepare ? `chuẩn bị ${prepare} giây` : '', speak ? `nói ${speak} giây` : ''].filter(Boolean);
  return (
    <>
      <strong>{facts.join(' · ')}</strong>. <span className="text-secondary-foreground">{q.question}</span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {q.essay.image && <img src={q.essay.image} alt="Hình của đề bài" className="mt-1 max-h-32 max-w-full rounded-md border border-border" />}
    </>
  );
}

const IMAGE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];

function ImageUpload({ text, edit }: { text: string; edit: EditJson }) {
  const picker = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState('');
  const [error, setError] = useState('');

  const upload = async (file: File) => {
    setDone('');
    setError('');
    let url = '';
    try {
      if (!IMAGE_TYPES.includes(file.type)) throw new Error('Chỉ nhận ảnh PNG, JPG hoặc WebP.');
      if (file.size > 4 * 1024 * 1024) throw new Error('Ảnh quá lớn. Hãy chọn ảnh dưới 4MB.');
      // Before the upload, so a picture with nowhere to go is never stored.
      putImage(text, 'x');
      setBusy(true);
      url = (await uploadMediaFile(file, 'ASSIGNMENT_IMAGE')).url;
      edit((latest) => {
        const { json, task } = putImage(latest, url);
        setDone(`Đã đặt ảnh vào bài ${task}.`);
        return json;
      });
    } catch (e) {
      setError(`${(e as Error).message}${url ? ` Ảnh đã tải lên, link là: ${url}` : ''}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outline" size="sm" className="min-h-11" loading={busy} disabled={busy} onClick={() => picker.current?.click()}>
          <Upload className="h-4 w-4" aria-hidden="true" />
          {busy ? 'Đang tải...' : 'Tải ảnh lên'}
        </Button>
        <p role="status" className="text-xs text-secondary-foreground">{done || 'PNG, JPG hoặc WebP, dưới 4MB.'}</p>
      </div>
      <input
        ref={picker}
        type="file"
        accept={IMAGE_TYPES.join(',')}
        aria-label="Chọn ảnh đề bài"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = '';
          if (file) void upload(file);
        }}
      />
      <FormError message={error} />
    </div>
  );
}

export function RewriteVocabForm({
  onSave,
  isSaving,
  initialData,
  speaking = Boolean(initialData && isSpeakingLesson(initialData)),
}: {
  onSave: (d: Omit<RewriteLesson, 'warnings'>) => void;
  isSaving: boolean;
  initialData?: Assignment;
  /** Free speaking instead of writing. */
  speaking?: boolean;
}) {
  return (
    <JsonLessonForm
      samples={speaking ? SPEAKING_SAMPLES : SAMPLES}
      initialJson={initialData ? rewriteToJson(initialData) : ''}
      parse={(text) => parseFor(speaking, text)}
      onSave={onSave}
      isSaving={isSaving}
      saveLabel={speaking ? 'Lưu bài nói' : 'Lưu bài viết'}
      tools={(text, edit) => <ImageUpload text={text} edit={edit} />}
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
