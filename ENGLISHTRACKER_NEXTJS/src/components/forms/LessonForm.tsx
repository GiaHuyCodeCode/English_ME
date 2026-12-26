'use client';

import { useState } from 'react';
import { Check, Copy, FileJson, Headphones, Mic, Plus, Trash2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field, Input, Textarea } from '@/components/ui/input';
import { ComprehensionEditor } from '@/components/forms/ComprehensionEditor';
import { FormError } from '@/components/forms/FormError';
import { LessonVoicePanel } from '@/components/forms/LessonVoicePanel';
import { YoutubeLessonPanel } from '@/components/forms/YoutubeLessonPanel';
import { parseSentences } from '@/lib/lesson-audio';
import { AI_LESSON_JSON_SAMPLE, BAD_LINK_WARNING, dropMissingLinks, LESSON_JSON_SAMPLE, lessonProblem, lessonToJson, nextSentenceId, parseLessonJson, readLessonInfo } from '@/lib/lesson-json';
import { vocabLessonFrom } from '@/lib/vocab-from-lesson';
import { usableQuestions } from '@/lib/listening-questions';
import { dropStaleClips } from '@/lib/tts/script';
import type { Assignment, DictationSentence, LessonInfo, QuizQuestion } from '@/lib/types';
import { extractVideoId } from '@/lib/youtube-script';
import { IS_ENGLISH } from '@/lib/language';

export type LessonFormData = {
  title: string;
  sentences: DictationSentence[];
  passage: string;
  questions?: QuizQuestion[];
  createShadowing?: boolean;
};

/** Teacher's form for listening (dictation) and speaking (shadowing) lessons. Both read the same lesson JSON: with `video` it plays YouTube, without it the AI voice. */
export function LessonForm({
  kind,
  onSave,
  isSaving,
  initialData,
}: {
  kind: 'dictation' | 'shadowing';
  onSave: (d: LessonFormData) => void;
  isSaving: boolean;
  initialData?: Assignment;
}) {
  const [initial] = useState(() => {
    const saved = initialData ? parseSentences(initialData.sentences?.length ? initialData.sentences : initialData.passage) : [];
    const questions = kind === 'dictation' && Array.isArray(initialData?.questions) ? initialData.questions : [];
    const info = readLessonInfo(initialData?.passage);
    const videoId = saved.find((s) => s.videoId)?.videoId;
    return {
      sentences: saved.length ? saved : [{ id: 1, text: '', startTime: 0 }],
      questions,
      info,
      video: videoId ? `https://youtu.be/${videoId}` : '',
      json: saved.length ? lessonToJson({ title: initialData?.title ?? '', info, sentences: saved, questions }) : '',
    };
  });
  const [title, setTitle] = useState(initialData?.title ?? '');
  const [jsonText, setJsonText] = useState(initial.json);
  const [sentences, setSentences] = useState<DictationSentence[]>(initial.sentences);
  const [questions, setQuestions] = useState<QuizQuestion[]>(initial.questions);
  const [info, setInfo] = useState<LessonInfo>(initial.info);
  const [video, setVideo] = useState(initial.video);
  const [source, setSource] = useState<'ai' | 'youtube'>(initial.video ? 'youtube' : 'ai');
  const [warnings, setWarnings] = useState<string[]>([]);
  const [jsonError, setJsonError] = useState('');
  const [error, setError] = useState('');
  const [isMakingVoice, setIsMakingVoice] = useState(false);
  const [createShadowing, setCreateShadowing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [sampleFor, setSampleFor] = useState<'ai' | 'youtube'>(initial.video ? 'youtube' : 'ai');
  const sample = sampleFor === 'ai' ? AI_LESSON_JSON_SAMPLE : LESSON_JSON_SAMPLE;

  const [wordsNote, setWordsNote] = useState('');

  const written = sentences.filter((s) => s.text.trim());
  const facts = [
    info.level,
    info.topic,
    `${written.length} câu`,
    questions.length > 0 && `${questions.length} câu hỏi nghe hiểu`,
    info.vocabulary?.length && `${info.vocabulary.length} từ vựng`,
    info.patterns?.length && `${info.patterns.length} mẫu câu`,
  ].filter(Boolean);

  const readJson = (text: string) => {
    setJsonText(text);
    setWordsNote('');
    if (!text.trim()) {
      setJsonError('');
      return;
    }
    try {
      const lesson = parseLessonJson(text);
      const notes = [...lesson.warnings];
      if (kind === 'shadowing' && lesson.questions.length > 0) notes.push('Câu hỏi nghe hiểu chỉ dùng cho bài Nghe chép nên không lưu vào bài Shadowing.');
      if (lesson.title) setTitle(lesson.title);
      setSentences(lesson.sentences);
      setQuestions(kind === 'dictation' ? lesson.questions : []);
      setInfo(lesson.info);
      setVideo(lesson.video);
      setSource(lesson.source);
      setWarnings(notes);
      setJsonError('');
      setError('');
    } catch (e) {
      setWarnings([]);
      setJsonError((e as Error).message);
    }
  };

  const copyWords = async () => {
    const { json, blanks } = vocabLessonFrom({ title, topic: info.topic, vocabulary: info.vocabulary ?? [], sentences });
    try {
      await navigator.clipboard.writeText(json);
      const others = blanks.filter((field) => field !== 'pos').map((field) => `"${field}"`).join(', ');
      setWordsNote(`Đã sao chép. Khi dán vào bài Từ vựng, hãy điền "pos" (loại từ: n, v, adj...) cho mọi từ${others ? `, và điền ${others} ở những từ còn trống` : ''}.${blanks.includes('answer') ? ' Câu nào chưa có ___ thì thay từ cần gõ bằng ___.' : ''}`);
    } catch {
      setWordsNote('Trình duyệt không cho sao chép. Hãy thử lại.');
    }
  };

  const edit = (index: number, patch: Partial<DictationSentence>) => setSentences((prev) => prev.map((s, i) => (i === index ? { ...s, ...patch } : s)));
  const videoId = source === 'youtube' ? extractVideoId(video) : null;

  const changeVideo = (link: string) => {
    setVideo(link);
    const id = extractVideoId(link);
    if (!id) return;
    setSentences((prev) => prev.map((s) => ({ ...s, videoId: id })));
    setWarnings((prev) => prev.filter((w) => w !== BAD_LINK_WARNING));
    setError('');
  };

  const save = () => {
    if (!title.trim()) return setError('Vui lòng nhập tiêu đề bài tập.');
    if (written.length === 0) return setError('Vui lòng nhập ít nhất 1 câu.');
    const usable = usableQuestions(questions);
    if (usable.length < questions.length) return setError('Có câu hỏi nghe hiểu chưa đủ nội dung (thiếu câu hỏi, đáp án hoặc lựa chọn). Hãy hoàn thiện hoặc xóa.');
    if (isMakingVoice && !window.confirm('Giọng đọc chưa tạo xong. Lưu bây giờ thì các câu chưa có giọng đọc sẽ dùng giọng máy. Vẫn lưu?')) return;
    // Checked before broken video times are dropped, so the teacher is told which sentence to fix.
    // Without AI voices the device voice reads the passage, so questions do not need a sound file.
    const needsFile = source === 'youtube' || IS_ENGLISH;
    const problem = lessonProblem({ source, video, sentences: source === 'youtube' ? written : dropStaleClips(written), questions: needsFile ? usable : [] });
    if (problem) return setError(problem);
    const ready = dropStaleClips(written);
    setError('');
    onSave({
      title,
      sentences: ready,
      passage: JSON.stringify({ ...info, ...(info.vocabulary ? { vocabulary: dropMissingLinks(info.vocabulary, ready) } : {}) }),
      ...(kind === 'dictation' ? { questions: dropMissingLinks(usable, ready), createShadowing } : {}),
    });
  };

  const Icon = kind === 'dictation' ? Headphones : Mic;

  return (
    <div className="space-y-5">
      <Card variant="muted" padding="sm" className="space-y-2.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-primary">
            <FileJson className="h-4 w-4" />
            JSON mẫu, dùng chung cho Nghe chép và Shadowing
          </div>
          <Button
            variant="secondary"
            size="sm"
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
          {([['ai', IS_ENGLISH ? 'Mẫu ngắn cho giọng AI' : 'Mẫu ngắn cho giọng máy'], ['youtube', 'Mẫu cho video YouTube']] as const).map(([value, label]) => (
            <Button key={value} variant={sampleFor === value ? 'primary' : 'outline'} size="sm" aria-pressed={sampleFor === value} className="min-h-11" onClick={() => { setSampleFor(value); setCopied(false); }}>
              {label}
            </Button>
          ))}
        </div>
        <p className="text-xs text-muted-foreground">
          {sampleFor === 'ai'
            ? IS_ENGLISH
              ? 'Không cần video hay mốc giờ. Mỗi "speaker" có một giọng riêng, tối đa 4 người. Dán xong, bấm Tạo giọng đọc rồi mới lưu.'
              : 'Không cần video hay mốc giờ. Giọng máy của thiết bị học viên sẽ đọc bài.'
            : 'Dán link vào "video". Mỗi câu được phát đúng đoạn từ "start" đến "end" trong video.'}
        </p>
        {kind === 'dictation' && (
          <p className="text-xs text-muted-foreground">
            Câu hỏi nghe hiểu: trắc nghiệm ghi &quot;answer&quot; bằng nội dung hoặc chữ cái A, B, C. Câu True / False / Not Given chỉ cần &quot;kind&quot;: &quot;tfng&quot;, câu Yes / No / Not Given là &quot;ynng&quot;, câu điền từ là &quot;gap&quot;.
          </p>
        )}
        <pre tabIndex={0} aria-label="JSON mẫu" className="max-h-64 overflow-auto rounded-md border border-border bg-rail p-3 font-mono text-xs text-secondary-foreground">
          {sample}
        </pre>
      </Card>

      <Field label="Dán JSON bài học vào đây" hint="Dán xong, mọi phần bên dưới được điền tự động. Dán lại sẽ thay toàn bộ nội dung bên dưới.">
        <Textarea value={jsonText} disabled={isMakingVoice} onChange={(e) => readJson(e.target.value)} rows={8} className="resize-y font-mono text-xs" placeholder='{ "schemaVersion": 2, "title": "...", "sentences": [...] }' />
      </Field>

      <FormError message={jsonError} />
      {warnings.length > 0 && (
        <ul role="status" className="list-disc space-y-0.5 pl-5 text-xs text-warning">
          {warnings.map((w) => <li key={w}>{w}</li>)}
        </ul>
      )}
      {written.length > 0 && (
        <div className="space-y-1 text-sm">
          <p className="font-medium text-foreground">{facts.join(' · ')}</p>
          {info.objective && <p className="text-xs text-muted-foreground">Mục tiêu: {info.objective}</p>}
          {info.vocabulary && info.vocabulary.length > 0 && (
            <Button variant="outline" size="sm" className="min-h-11" onClick={() => void copyWords()}>
              <Copy className="h-3.5 w-3.5" />
              Copy JSON từ vựng
            </Button>
          )}
          <p role="status" className="text-xs text-secondary-foreground">{wordsNote}</p>
        </div>
      )}

      <Field label="Tiêu đề bài tập">
        <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder={kind === 'dictation' ? 'VD: D1 - At the coffee shop' : 'VD: S1 - At the coffee shop'} />
      </Field>

      {source === 'youtube' ? (
        <YoutubeLessonPanel link={video} onLinkChange={changeVideo} sentences={sentences} onChange={setSentences} />
      ) : IS_ENGLISH ? (
        <LessonVoicePanel sentences={sentences} onChange={setSentences} onBusyChange={setIsMakingVoice} />
      ) : null}

      {kind === 'dictation' && <ComprehensionEditor questions={questions} onChange={setQuestions} />}

      <div className="space-y-3">
        <span className="block text-xs font-medium text-secondary-foreground">Danh sách câu ({written.length} câu)</span>
        {sentences.map((s, idx) => (
          <Card key={String(s.id)} variant="muted" padding="sm" className="space-y-3">
            <div className="flex items-center justify-between">
              <Badge variant="accent">Câu {idx + 1}{s.speaker ? ` · ${s.speaker}` : ''}</Badge>
              {sentences.length > 1 && (
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => setSentences((prev) => prev.filter((_, i) => i !== idx))}
                  aria-label={`Xóa câu ${idx + 1}`}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
            <Textarea value={s.text} aria-label={`Nội dung câu ${idx + 1}`} onChange={(e) => edit(idx, { text: e.target.value })} rows={2} placeholder={`Nội dung câu ${idx + 1}...`} />
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <Field label="Nghĩa tiếng Việt">
                <Input value={s.translation || ''} onChange={(e) => edit(idx, { translation: e.target.value })} className="h-9 text-xs" />
              </Field>
              <Field label="Phiên âm">
                <Input value={s.phonetic || ''} onChange={(e) => edit(idx, { phonetic: e.target.value })} className="h-9 font-mono text-xs" placeholder="/ˈevri ˈmɔːrnɪŋ/" />
              </Field>
            </div>
            {(s.chunks?.length || s.stress?.length || s.tip) && (
              <div className="space-y-0.5 text-xs text-muted-foreground">
                {s.chunks?.length ? <p>Cụm hơi: {s.chunks.join(' | ')}</p> : null}
                {s.stress?.length ? <p>Nhấn: {s.stress.join(', ')}</p> : null}
                {s.tip && <p>Mẹo: {s.tip}</p>}
              </div>
            )}
          </Card>
        ))}
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setSentences((prev) => [...prev, { id: nextSentenceId(prev), text: '', startTime: videoId ? prev[prev.length - 1]?.endTime ?? 0 : 0, ...(videoId ? { videoId } : {}) }])}
        >
          <Plus className="h-4 w-4" />
          Thêm câu
        </Button>
      </div>

      {kind === 'dictation' && (
        <label htmlFor="createShadowing" className="flex cursor-pointer select-none items-start gap-3 rounded-md border border-border bg-rail p-3.5">
          <input type="checkbox" id="createShadowing" checked={createShadowing} onChange={(e) => setCreateShadowing(e.target.checked)} className="mt-0.5 h-4 w-4 accent-primary" />
          <span className="space-y-0.5 text-xs">
            <span className="block font-semibold text-foreground">Tạo kèm bài Shadowing</span>
            <span className="block text-muted-foreground">Tự động tạo thêm một bài luyện nói từ cùng JSON này.</span>
          </span>
        </label>
      )}

      <FormError message={error} />

      <Button variant={kind === 'dictation' ? 'primary' : 'success'} onClick={save} disabled={isSaving} loading={isSaving} size="lg" className="assignment-form-submit-btn w-full">
        <Icon className="h-4 w-4" />
        {isSaving ? 'Đang lưu...' : kind === 'dictation' ? 'Lưu bài tập Nghe chép' : 'Lưu bài tập Shadowing'}
      </Button>
    </div>
  );
}
