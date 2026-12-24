'use client';

import { useState, useRef } from 'react';
import { VocabKeyword, QuizQuestion, DictationSentence, getAssignments } from '@/lib/local-store';
import { uploadMediaFile } from '@/lib/api-client';
import {
  ListChecks,
  Plus,
  Trash2,
  Upload,
  CheckCircle2,
  AlertCircle,
  Eye,
  FileJson,
  Headphones,
  Volume2,
  Save,
  Mic,
  Loader2,
  Lightbulb,
  BookOpen,
  Copy,
  Check,
} from 'lucide-react';
import { audioManager } from '@/lib/audio';
import { isStoredAudio } from '@/lib/lesson-audio';
import { YoutubeLessonPanel } from '@/components/forms/YoutubeLessonPanel';
import { ComprehensionEditor } from '@/components/forms/ComprehensionEditor';
import { usableQuestions } from '@/lib/listening-questions';
import { parseDictationJson, playsStraightThrough } from '@/lib/dictation-json';
import { dropStaleClips } from '@/lib/tts/script';
import { LessonVoicePanel } from '@/components/forms/LessonVoicePanel';
import { generateUUID } from '@/lib/utils';
import { canonicalVocabCard, lessonsOf } from '@/lib/vocab-card';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input, Textarea, Select, Field } from '@/components/ui/input';

function FormError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex items-center gap-2 p-3.5 rounded-md bg-destructive/10 border border-destructive/30 text-destructive text-sm"
    >
      <AlertCircle className="h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

// Pasted JSON keeps the AI voice already made for each sentence; hand-typed links are not kept.
const voiceFields = (s: Partial<DictationSentence>): Partial<DictationSentence> =>
  isStoredAudio(s.audioUrl)
    ? {
        audioUrl: s.audioUrl,
        startTime: s.startTime ?? 0,
        ...(s.endTime ? { endTime: s.endTime } : {}),
        ...(s.speaker ? { speaker: s.speaker } : {}),
        ...(s.voice ? { voice: s.voice } : {}),
        ...(s.sayAs ? { sayAs: s.sayAs } : {}),
        ...(s.clipKey ? { clipKey: s.clipKey } : {}),
      }
    : { ...(s.speaker ? { speaker: s.speaker } : {}), ...(s.voice ? { voice: s.voice } : {}), ...(s.sayAs ? { sayAs: s.sayAs } : {}) };

const confirmSaveWhileMaking = (busy: boolean) =>
  !busy || window.confirm('Giọng đọc chưa tạo xong. Lưu bây giờ thì các câu chưa có giọng đọc sẽ dùng giọng máy. Vẫn lưu?');

// ── Vocab Context Form ──────────────────────────────────────────────────────
export function VocabForm({
  onSave,
  isSaving,
  initialData,
}: {
  onSave: (d: { title: string; passage: string; keywords: VocabKeyword[]; imageUrl?: string }) => void;
  isSaving: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  initialData?: any;
}) {
  const [parsedData, setParsedData] = useState<{
    title: string;
    passage: string;
    keywords: VocabKeyword[];
  } | null>(
    initialData
      ? {
        title: initialData.title || '',
        passage: initialData.passage || '',
        keywords: initialData.keywords || [],
      }
      : null
  );

  const [jsonText, setJsonText] = useState(() => {
    if (initialData) return JSON.stringify(initialData, null, 2);
    return '';
  });
  const [error, setError] = useState('');

  const parseJson = (raw: string) => {
    try {
      const parsed = JSON.parse(raw);
      if (!parsed.title || !parsed.passage || !Array.isArray(parsed.keywords)) {
        throw new Error('JSON thiếu title, passage hoặc mảng keywords');
      }
      setParsedData({
        title: parsed.title,
        passage: parsed.passage,
        keywords: parsed.keywords.map((k: { word?: string; answer?: string }) => ({
          word: k.word || '',
          answer: k.answer || '',
        })),
      });
      setError('');
    } catch (e: unknown) {
      setError(`JSON không hợp lệ: ${e instanceof Error ? e.message : 'lỗi không xác định'}`);
      setParsedData(null);
    }
  };

  const handleSave = () => {
    if (!parsedData) {
      setError('Vui lòng nhập JSON hợp lệ trước khi lưu.');
      return;
    }
    if (parsedData.keywords.some((k) => !k.word || !k.answer)) {
      setError('Tất cả từ khóa phải có đủ "word" và "answer".');
      return;
    }
    setError('');
    onSave(parsedData);
  };

  const jsonTemplate = `{
  "title": "C1 - Chuyện Đi Lạc Của Cún Nhỏ",
  "passage": "Một ngày nọ, chú cún [decided] đi dạo. Nó cảm thấy rất [happy] vì thời tiết đẹp.",
  "keywords": [
    { "word": "decided", "answer": "quyết định" },
    { "word": "happy", "answer": "hạnh phúc" }
  ]
}`;

  return (
    <div className="space-y-5">
      <Card variant="muted" padding="sm" className="space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-primary">
          <FileJson className="h-4 w-4" />
          Định dạng JSON mẫu (Copy &amp; Sửa)
        </div>
        <pre className="text-xs text-secondary-foreground bg-rail border border-border p-3 rounded-md overflow-x-auto font-mono">
          {jsonTemplate}
        </pre>
      </Card>

      <Field
        label="Dán JSON vào đây"
        hint="Hệ thống sẽ tự động phân tích và tạo bảng chỉnh sửa bên dưới"
      >
        <Textarea
          value={jsonText}
          onChange={(e) => {
            setJsonText(e.target.value);
            if (e.target.value.trim()) parseJson(e.target.value);
          }}
          rows={6}
          className="font-mono text-xs resize-y"
          placeholder="Dán cấu trúc JSON chứa bài tập vào đây..."
        />
      </Field>

      <FormError message={error} />

      {parsedData && (
        <Card variant="muted" className="space-y-4">
          <Field label="Tiêu đề bài học">
            <Input
              value={parsedData.title}
              onChange={(e) => setParsedData((p) => (p ? { ...p, title: e.target.value } : null))}
            />
          </Field>

          <Field label="Đoạn văn (passage)">
            <Textarea
              rows={3}
              value={parsedData.passage}
              onChange={(e) => setParsedData((p) => (p ? { ...p, passage: e.target.value } : null))}
            />
          </Field>

          <div className="space-y-2">
            <span className="block text-xs font-medium text-secondary-foreground">
              Từ khóa ({parsedData.keywords.length})
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[400px] overflow-y-auto pr-1">
              {parsedData.keywords.map((k, i) => (
                <div
                  key={i}
                  className="flex flex-col gap-2 p-3 rounded-md bg-rail border border-border relative"
                >
                  <div className="flex items-center justify-between gap-2">
                    <Input
                      className="h-8 text-sm font-semibold"
                      value={k.word}
                      placeholder="Từ tiếng Anh"
                      onChange={(e) => {
                        const newKw = [...parsedData.keywords];
                        newKw[i] = { ...k, word: e.target.value };
                        setParsedData((p) => (p ? { ...p, keywords: newKw } : null));
                      }}
                    />
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() =>
                        setParsedData((p) =>
                          p ? { ...p, keywords: p.keywords.filter((_, idx) => idx !== i) } : null
                        )
                      }
                      aria-label="Xóa từ khóa"
                      className="text-muted-foreground hover:text-destructive shrink-0"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                  <Input
                    className="h-8 text-xs"
                    value={k.answer}
                    placeholder="Nghĩa tiếng Việt"
                    onChange={(e) => {
                      const newKw = [...parsedData.keywords];
                      newKw[i] = { ...k, answer: e.target.value };
                      setParsedData((p) => (p ? { ...p, keywords: newKw } : null));
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </Card>
      )}

      <Button
        onClick={handleSave}
        disabled={isSaving || !parsedData}
        loading={isSaving}
        size="lg"
        className="w-full assignment-form-submit-btn"
      >
        <CheckCircle2 className="h-4 w-4" />
        {isSaving ? 'Đang lưu...' : 'Lưu bài tập điền từ'}
      </Button>
    </div>
  );
}

// ── Quiz Form ───────────────────────────────────────────────────────────────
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

// ── Rewrite Vocab Form ──────────────────────────────────────────────────────
export function RewriteVocabForm({
  onSave,
  isSaving,
  initialData,
}: {
  onSave: (d: { title: string; passage: string; keywords: VocabKeyword[] }) => void;
  isSaving: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  initialData?: any;
}) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [passage, setPassage] = useState(initialData?.passage || '');
  const [keywords, setKeywords] = useState<{ word: string }[]>(
    initialData?.keywords?.map((k: { word: string }) => ({ word: k.word })) || [{ word: '' }]
  );
  const [error, setError] = useState('');

  const handleSave = () => {
    if (!title.trim()) {
      setError('Vui lòng nhập tiêu đề.');
      return;
    }

    const validKeywords = keywords.filter((k) => k.word.trim() !== '');
    if (validKeywords.length === 0) {
      setError('Vui lòng nhập ít nhất 1 từ khóa.');
      return;
    }

    setError('');
    onSave({
      title,
      passage:
        passage ||
        'Viết một đoạn văn ngắn (chuyện chêm) bằng tiếng Việt, có sử dụng các từ khóa tiếng Anh dưới đây.',
      keywords: validKeywords.map((k) => ({ word: k.word.trim(), answer: '' })),
    });
  };

  return (
    <div className="space-y-5">
      <Field label="Tiêu đề bài tập">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="VD: W1 - Daily Routines"
        />
      </Field>

      <Field label="Hướng dẫn làm bài (không bắt buộc)">
        <Textarea
          value={passage}
          onChange={(e) => setPassage(e.target.value)}
          rows={3}
          placeholder="Viết một đoạn văn ngắn bằng tiếng Việt, có sử dụng các từ khóa tiếng Anh dưới đây."
        />
      </Field>

      <div className="space-y-2.5">
        <span className="block text-xs font-medium text-secondary-foreground">
          Danh sách từ khóa yêu cầu
        </span>
        <div className="space-y-2">
          {keywords.map((k, i) => (
            <div key={i} className="flex items-center gap-2">
              <Input
                value={k.word}
                onChange={(e) =>
                  setKeywords((prev) =>
                    prev.map((kk, ii) => (ii === i ? { word: e.target.value } : kk))
                  )
                }
                placeholder="Ví dụ: wake up"
              />
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setKeywords((prev) => prev.filter((_, ii) => ii !== i))}
                aria-label="Xóa từ khóa"
                className="text-muted-foreground hover:text-destructive shrink-0"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => setKeywords((prev) => [...prev, { word: '' }])}
        >
          <Plus className="h-4 w-4" />
          Thêm từ khóa
        </Button>
      </div>

      <FormError message={error} />

      <Button
        onClick={handleSave}
        disabled={isSaving}
        loading={isSaving}
        size="lg"
        className="w-full assignment-form-submit-btn"
      >
        <CheckCircle2 className="h-4 w-4" />
        {isSaving ? 'Đang lưu...' : 'Lưu bài tập viết lại'}
      </Button>
    </div>
  );
}

// ── Dictation Form ──────────────────────────────────────────────────────────
export function DictationForm({
  onSave,
  isSaving,
  initialData,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onSave: (d: any) => void;
  isSaving: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  initialData?: any;
}) {
  const [title, setTitle] = useState(initialData?.title || '');

  const initSentences = () => {
    let s = initialData?.sentences || initialData?.passage;
    if (!s) return [{ id: 1, text: '', startTime: 0 }];
    if (typeof s === 'string') {
      try {
        s = JSON.parse(s);
      } catch {
        s = [];
      }
      if (typeof s === 'string') {
        try {
          s = JSON.parse(s);
        } catch {
          s = [];
        }
      }
    }
    return Array.isArray(s) && s.length > 0 ? s : [{ id: 1, text: '', startTime: 0 }];
  };

  const [sentences, setSentences] = useState<DictationSentence[]>(initSentences());
  const [questions, setQuestions] = useState<QuizQuestion[]>(() => (Array.isArray(initialData?.questions) ? initialData.questions : []));
  const [source, setSource] = useState<'ai' | 'youtube'>(() => (initSentences().some((s: DictationSentence) => s.videoId) ? 'youtube' : 'ai'));
  // Remounts the video panel so it shows the link that came with the JSON.
  const [pastes, setPastes] = useState(0);
  const [error, setError] = useState('');
  const [isMakingVoice, setIsMakingVoice] = useState(false);
  const [createShadowing, setCreateShadowing] = useState(false);
  const [jsonText, setJsonText] = useState(() => {
    if (initialData?.sentences || initialData?.passage)
      return JSON.stringify({ title: initialData.title, sentences: initSentences() }, null, 2);
    return '';
  });

  const parseJson = (raw: string) => {
    try {
      const lesson = parseDictationJson(raw);
      setSentences(lesson.sentences);
      if (lesson.questions) setQuestions(lesson.questions);
      if (lesson.title) setTitle(lesson.title);
      setSource(lesson.isVideo ? 'youtube' : 'ai');
      setPastes((n) => n + 1);
      setError('');
    } catch (err) {
      setError((err as Error).message);
    }
  };

  const addSentence = () =>
    setSentences((prev) => [...prev, { id: prev.length + 1, text: '', startTime: 0 }]);
  const updateSentence = (idx: number, value: string) =>
    setSentences((prev) => prev.map((s, i) => (i === idx ? { ...s, text: value } : s)));
  const removeSentence = (idx: number) =>
    setSentences((prev) => prev.filter((_, i) => i !== idx).map((s, i) => ({ ...s, id: i + 1 })));

  const handleSave = () => {
    if (!title.trim()) {
      setError('Vui lòng nhập tiêu đề bài tập.');
      return;
    }
    const validSentences = dropStaleClips(sentences.filter((s) => s.text.trim()));
    if (validSentences.length === 0) {
      setError('Vui lòng nhập ít nhất 1 câu.');
      return;
    }
    if (!confirmSaveWhileMaking(isMakingVoice)) return;
    const comprehension = usableQuestions(questions);
    if (comprehension.length < questions.length) {
      setError('Có câu hỏi nghe hiểu chưa đủ nội dung (thiếu câu hỏi, đáp án hoặc lựa chọn). Hãy hoàn thiện hoặc xóa.');
      return;
    }
    if (source === 'youtube') {
      const bad = validSentences.findIndex((s) => !s.videoId || !(s.endTime && s.endTime > s.startTime));
      if (bad >= 0) {
        setError(`Câu ${bad + 1} chưa có mốc video hợp lệ. Hãy tạo câu từ phụ đề và kiểm tra mốc bắt đầu, kết thúc.`);
        return;
      }
      if (comprehension.length > 0 && !playsStraightThrough(validSentences)) {
        setError('Câu hỏi nghe hiểu cần các câu nối liền nhau trong video: mốc kết thúc của câu trước phải trùng hoặc cách mốc bắt đầu của câu sau dưới 1 giây.');
        return;
      }
    }
    if (comprehension.length > 0 && source === 'ai' && !validSentences.every((s) => isStoredAudio(s.audioUrl))) {
      setError('Câu hỏi nghe hiểu cần giọng đọc AI cho cả bài. Hãy bấm Tạo giọng đọc cho mọi câu.');
      return;
    }
    setError('');
    onSave({
      title,
      questions: comprehension,
      sentences: validSentences,
      passage: JSON.stringify(validSentences),
      createShadowing: source === 'ai' && createShadowing,
    });
  };

  const jsonSample = source === 'youtube' ? `{
  "title": "D1 - At the coffee shop",
  "video": "https://www.youtube.com/watch?v=...",
  "sentences": [
    { "start": "0:05", "speaker": "Staff", "text": "Hi, can I help you?", "vi": "Tôi giúp gì được ạ?" },
    { "start": "0:08", "end": "0:11", "speaker": "Mai", "text": "A coffee, please.", "vi": "Cho tôi một cà phê." }
  ]
}` : `{
  "title": "D1 - Daily Routines",
  "sentences": [
    { "id": 1, "text": "The weather today is really nice.", "phonetic": "/ðə ˈweðər/" },
    { "id": 2, "text": "I usually wake up early.", "phonetic": "/aɪ ˈjuːʒəli/" }
  ]
}`;

  return (
    <div className="space-y-5">
      <Card variant="muted" padding="sm" className="space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-primary">
          <Headphones className="h-4 w-4" />
          Hướng dẫn &amp; Định dạng JSON mẫu
        </div>
        <pre className="text-xs text-secondary-foreground bg-rail border border-border p-3 rounded-md overflow-x-auto font-mono">
          {jsonSample}
        </pre>
      </Card>

      <Field label="Tiêu đề bài tập">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="VD: D1 - Daily Routines"
        />
      </Field>

      <div role="group" aria-label="Nguồn âm thanh" className="flex flex-wrap gap-2">
        {([['ai', 'Giọng đọc AI từ kịch bản'], ['youtube', 'Video YouTube']] as const).map(([value, label]) => (
          <Button key={value} variant={source === value ? 'primary' : 'outline'} size="sm" aria-pressed={source === value} className="min-h-11" onClick={() => {
            if (value === source) return;
            if (value === 'ai') setSentences((prev) => prev.map((x) => ({ ...x, videoId: undefined, startTime: 0, endTime: undefined })));
            setSource(value);
          }}>
            {label}
          </Button>
        ))}
      </div>

      {source === 'ai' ? (
        <LessonVoicePanel sentences={sentences} onChange={setSentences} onBusyChange={setIsMakingVoice} />
      ) : (
        <YoutubeLessonPanel key={pastes} sentences={sentences} onChange={setSentences} />
      )}

      <ComprehensionEditor questions={questions} onChange={setQuestions} />

      <Field label="Dán JSON vào đây" hint="Tự động điền danh sách câu bên dưới">
        <Textarea
          value={jsonText}
          onChange={(e) => {
            setJsonText(e.target.value);
            if (e.target.value.trim()) parseJson(e.target.value);
          }}
          rows={6}
          className="font-mono text-xs resize-y"
          placeholder="Dán cấu trúc JSON vào đây..."
        />
      </Field>

      <div className="space-y-3">
        <span className="block text-xs font-medium text-secondary-foreground">
          Danh sách câu ({sentences.filter((s) => s.text.trim()).length} câu)
        </span>
        <div className="space-y-3">
          {sentences.map((s, idx) => (
            <Card key={idx} variant="muted" padding="sm" className="space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="accent">Câu {idx + 1}</Badge>
                {sentences.length > 1 && (
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => removeSentence(idx)}
                    aria-label={`Xóa câu ${idx + 1}`}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                )}
              </div>

              <Textarea
                value={s.text}
                onChange={(e) => updateSentence(idx, e.target.value)}
                rows={2}
                placeholder={`Nội dung câu ${idx + 1}...`}
              />

              <div className="grid grid-cols-1 gap-2.5">
                <Field label="Phiên âm">
                  <Input
                    value={s.phonetic || ''}
                    onChange={(e) =>
                      setSentences((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, phonetic: e.target.value } : item))
                      )
                    }
                    className="h-9 text-xs font-mono"
                    placeholder="/ˈevri ˈmɔːrnɪŋ/"
                  />
                </Field>
              </div>

            </Card>
          ))}
        </div>
        <Button variant="secondary" size="sm" onClick={addSentence}>
          <Plus className="h-4 w-4" />
          Thêm câu
        </Button>
      </div>

      <FormError message={error} />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <label
          htmlFor="createShadowing"
          className="flex items-start gap-3 p-3.5 rounded-md bg-rail border border-border cursor-pointer select-none"
        >
          <input
            type="checkbox"
            id="createShadowing"
            checked={source === 'ai' && createShadowing}
            disabled={source === 'youtube'}
            onChange={(e) => setCreateShadowing(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-primary"
          />
          <span className="text-xs space-y-0.5">
            <span className="font-semibold text-foreground block">Tạo kèm bài Shadowing</span>
            <span className="text-muted-foreground block">
              {source === 'youtube' ? 'Chưa dùng được với bài từ video YouTube.' : 'Tự động tạo thêm một bài luyện nói dùng chung danh sách câu này.'}
            </span>
          </span>
        </label>
      </div>

      <Button
        onClick={handleSave}
        disabled={isSaving}
        loading={isSaving}
        size="lg"
        className="w-full assignment-form-submit-btn"
      >
        <Headphones className="h-4 w-4" />
        {isSaving ? 'Đang lưu...' : 'Lưu bài tập Dictation'}
      </Button>
    </div>
  );
}

// ── Vocabulary Form ─────────────────────────────────────────────────────────
export function VocabularyForm({
  onSave,
  isSaving,
  initialData,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onSave: (d: { title: string; vocabCards: any[] }) => void;
  isSaving: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  initialData?: any;
}) {
  const [title, setTitle] = useState(initialData?.title || '');
  const [jsonText, setJsonText] = useState(() => {
    // A lesson saved in the old format is edited in the table below; its JSON could not be pasted back.
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    if (initialData?.vocabCards?.every((c: any) => c.detail)) return JSON.stringify(initialData.vocabCards, null, 2);
    return '';
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [vocabCards, setVocabCards] = useState<any[] | null>(initialData?.vocabCards || null);
  // A pasted file may hold many lessons: the teacher keeps one of them for this assignment.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [pastedCards, setPastedCards] = useState<any[]>([]);
  const [lesson, setLesson] = useState('');
  const lessons = lessonsOf(pastedCards);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const handleSpeak = (text: string) => {
    audioManager.speak(text, 0.9);
  };

  const parseJson = (raw: string) => {
    try {
      const parsed = JSON.parse(raw);
      const cards = Array.isArray(parsed) ? parsed : parsed.vocabCards || parsed.cards;
      if (!Array.isArray(cards) || !cards.length) {
        throw new Error('Không tìm thấy mảng từ vựng hợp lệ.');
      }

      const validated = cards.map((c: unknown) => {
        const card = canonicalVocabCard(c);
        return { ...card, id: card.id || generateUUID() };
      });
      setPastedCards(validated);
      setLesson('');

      if (parsed.title) setTitle(parsed.title);
      setVocabCards(validated);
      setError('');
    } catch (e: unknown) {
      setError(`JSON không hợp lệ: ${e instanceof Error ? e.message : 'lỗi không xác định'}`);
      setVocabCards(null);
    }
  };

  const chooseLesson = (value: string) => {
    setLesson(value);
    const chosen = lessons.find((item) => String(item.lesson) === value);
    const cards = chosen ? pastedCards.filter((c) => c.detail?.lesson === chosen.lesson) : pastedCards;
    setVocabCards(cards);
    if (chosen) setTitle(`Bài ${chosen.lesson} - ${chosen.topic}`);
  };

  const handleDeleteCard = (index: number) => {
    if (!vocabCards) return;
    const updated = vocabCards.filter((_, i) => i !== index);
    setVocabCards(updated);
    setJsonText(JSON.stringify(updated, null, 2));
  };

  const jsonTemplate = `{
  "title": "Tên bài từ vựng (tùy chọn)",
  "cards": [
    {
      "lesson": 49,
      "topic": "Hospitals",
      "word": "designate",
      "phonetic": "/ˈdezɪɡneɪt/",
      "pos": "v",
      "core_meaning": "Chỉ định ai làm việc gì",
      "secondary_meaning": "chỉ rõ, đánh dấu",
      "example": "The patient ___ her son as the contact person.",
      "answer": "designated",
      "collocation": ["designate sb as sth", "a designated area"],
      "word_family": [{ "word": "designation", "pos": "n", "meaning": "sự chỉ định" }],
      "synonyms": [{ "word": "appoint", "note": "trao chức vụ" }],
      "synonym_contrast": "giao vai trò",
      "trap": "Sau \\"The patient\\" cần một động từ."
    }
  ]
}`;

  return (
    <div className="space-y-5">
      <Card variant="muted" padding="sm" className="space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-semibold text-primary">
            <FileJson className="h-4 w-4" />
            Định dạng JSON mẫu (tự động nhận diện tiêu đề)
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              navigator.clipboard.writeText(jsonTemplate);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            }}
          >
            {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Đã sao chép' : 'Copy mẫu'}
          </Button>
        </div>
        <pre className="text-xs text-secondary-foreground bg-rail border border-border p-3 rounded-md overflow-x-auto font-mono">
          {jsonTemplate}
        </pre>
      </Card>

      <Field label="Tiêu đề bài học từ vựng">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="VD: Vocabulary Unit 5 – Technology Words"
        />
      </Field>

      <Field label="Dán JSON từ vựng vào đây">
        <Textarea
          value={jsonText}
          onChange={(e) => {
            setJsonText(e.target.value);
            if (e.target.value.trim()) parseJson(e.target.value);
          }}
          rows={6}
          className="font-mono text-xs resize-y"
          placeholder="Dán JSON từ vựng vào đây..."
        />
      </Field>

      {lessons.length > 1 && (
        <Field label="Lấy bài nào trong danh sách">
          <Select value={lesson} onChange={(e) => chooseLesson(e.target.value)}>
            <option value="">Tất cả ({pastedCards.length} từ)</option>
            {lessons.map((item) => (
              <option key={item.lesson} value={item.lesson}>
                Bài {item.lesson} - {item.topic} ({item.count} từ)
              </option>
            ))}
          </Select>
        </Field>
      )}

      <FormError message={error} />

      {vocabCards && vocabCards.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-success text-sm font-semibold">
            <CheckCircle2 className="h-4 w-4" />
            Bảng xem trước ({vocabCards.length} từ vựng)
          </div>

          <div className="border border-border rounded-lg overflow-hidden overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-rail border-b border-border text-muted-foreground font-semibold">
                  <th className="p-3">Từ</th>
                  <th className="p-3">Phiên âm</th>
                  <th className="p-3">Từ đồng nghĩa</th>
                  <th className="p-3">Nghĩa</th>
                  <th className="p-3">Ví dụ</th>
                  <th className="p-3">Audio URL</th>
                  <th className="p-3 text-center w-12">Xóa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-surface">
                {vocabCards.map((c, idx) => (
                  <tr key={idx} className="hover:bg-surface-elevated/40 transition-colors">
                    <td className="p-2.5 min-w-[130px]">
                      <Input
                        className="h-8 text-xs font-semibold"
                        value={c.word}
                        onChange={(e) => {
                          const newCards = [...vocabCards];
                          // The saved answer form belongs to the old word.
                          const detail = newCards[idx].detail && { ...newCards[idx].detail, answer: undefined };
                          newCards[idx] = { ...newCards[idx], word: e.target.value, ...(detail ? { detail } : {}) };
                          setVocabCards(newCards);
                        }}
                      />
                    </td>
                    <td className="p-2.5 min-w-[150px]">
                      <div className="flex items-center gap-1.5">
                        <Input
                          className="h-8 text-xs font-mono"
                          value={c.phonetic || ''}
                          onChange={(e) => {
                            const newCards = [...vocabCards];
                            newCards[idx] = { ...newCards[idx], phonetic: e.target.value };
                            setVocabCards(newCards);
                          }}
                          placeholder="/.../"
                        />
                        <Button
                          variant="secondary"
                          size="icon-sm"
                          onClick={() => handleSpeak(c.word)}
                          aria-label={`Nghe ${c.word}`}
                        >
                          <Volume2 className="h-3.5 w-3.5 text-primary" />
                        </Button>
                      </div>
                    </td>
                    <td className="p-2.5 min-w-[150px]">
                      <Input
                        className="h-8 text-xs"
                        value={c.synonyms.join(', ')}
                        onChange={(e) => {
                          const newCards = [...vocabCards];
                          newCards[idx] = {
                            ...newCards[idx],
                            synonyms: e.target.value
                              .split(',')
                              .map((s) => s.trim())
                              .filter(Boolean),
                          };
                          setVocabCards(newCards);
                        }}
                        placeholder="syn1, syn2..."
                      />
                    </td>
                    <td className="p-2.5 min-w-[160px]">
                      <Input
                        className="h-8 text-xs"
                        value={c.meaning}
                        onChange={(e) => {
                          const newCards = [...vocabCards];
                          newCards[idx] = { ...newCards[idx], meaning: e.target.value };
                          setVocabCards(newCards);
                        }}
                      />
                    </td>
                    <td className="p-2.5 min-w-[180px]">
                      <Input
                        className="h-8 text-xs"
                        value={c.example || ''}
                        onChange={(e) => {
                          const newCards = [...vocabCards];
                          newCards[idx] = { ...newCards[idx], example: e.target.value };
                          setVocabCards(newCards);
                        }}
                        placeholder="Ví dụ"
                      />
                    </td>
                    <td className="p-2.5 min-w-[140px]">
                      <Input
                        className="h-8 text-xs"
                        value={c.audioUrl || ''}
                        onChange={(e) => {
                          const newCards = [...vocabCards];
                          newCards[idx] = { ...newCards[idx], audioUrl: e.target.value };
                          setVocabCards(newCards);
                        }}
                        placeholder="Link Audio..."
                      />
                    </td>
                    <td className="p-2.5 text-center">
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        onClick={() => handleDeleteCard(idx)}
                        aria-label={`Xóa từ ${c.word}`}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <Button
        onClick={() => {
          if (!title.trim()) {
            setError('Vui lòng nhập tiêu đề.');
            return;
          }
          if (!vocabCards || vocabCards.length === 0) {
            setError('Vui lòng dán JSON từ vựng hợp lệ.');
            return;
          }
          onSave({ title, vocabCards });
        }}
        disabled={isSaving || !vocabCards || vocabCards.length === 0}
        loading={isSaving}
        size="lg"
        className="w-full assignment-form-submit-btn"
      >
        <CheckCircle2 className="h-4 w-4" />
        {isSaving ? 'Đang lưu...' : 'Xác nhận & Lưu bài tập từ vựng'}
      </Button>
    </div>
  );
}

// ── Shadowing Form ──────────────────────────────────────────────────────────
export function ShadowingForm({
  onSave,
  isSaving,
  initialData,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onSave: (d: any) => void;
  isSaving: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  initialData?: any;
}) {
  const [isMakingVoice, setIsMakingVoice] = useState(false);
  const [title, setTitle] = useState(initialData?.title || '');

  const initSentences = () => {
    let s = initialData?.sentences;
    if (!s) return [{ id: 1, text: '', startTime: 0 }];
    if (typeof s === 'string') {
      try {
        s = JSON.parse(s);
      } catch {
        s = [];
      }
    }
    return Array.isArray(s) && s.length > 0 ? s : [{ id: 1, text: '', startTime: 0 }];
  };

  const [sentences, setSentences] = useState<DictationSentence[]>(initSentences());
  const [error, setError] = useState('');
  const [jsonText, setJsonText] = useState(() =>
    initialData?.sentences
      ? JSON.stringify({ title: initialData.title, sentences: initSentences() }, null, 2)
      : ''
  );

  const parseJson = (raw: string) => {
    try {
      const json = JSON.parse(raw);
      if (!Array.isArray(json.sentences) || json.sentences.length === 0) {
        setError('JSON phải có trường "sentences" là mảng không rỗng.');
        return;
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const parsed: DictationSentence[] = json.sentences.map((s: any) => ({
        id: s.id && typeof s.id === 'string' && s.id.includes('-') ? s.id : generateUUID(),
        text: s.text || '',
        phonetic: s.phonetic || '',
        startTime: 0,
        ...voiceFields(s),
      }));
      setSentences(parsed);
      if (json.title && !title) setTitle(json.title);
      setError('');
    } catch {
      setError('JSON không hợp lệ. Vui lòng kiểm tra lại định dạng.');
    }
  };

  const addSentence = () =>
    setSentences((prev) => [...prev, { id: prev.length + 1, text: '', startTime: 0 }]);
  const removeSentence = (idx: number) =>
    setSentences((prev) => prev.filter((_, i) => i !== idx).map((s, i) => ({ ...s, id: i + 1 })));

  const handleSave = () => {
    if (!title.trim()) {
      setError('Vui lòng nhập tiêu đề bài tập.');
      return;
    }
    const valid = dropStaleClips(sentences.filter((s) => s.text.trim()));
    if (valid.length === 0) {
      setError('Vui lòng nhập ít nhất 1 câu.');
      return;
    }
    if (!confirmSaveWhileMaking(isMakingVoice)) return;
    setError('');
    onSave({ title, sentences: valid });
  };

  const jsonSample = `{
  "title": "S1 - Daily Routines",
  "sentences": [
    { "id": 1, "text": "Every morning I wake up at six o'clock." },
    { "id": 2, "text": "Then I brush my teeth and wash my face." }
  ]
}`;

  return (
    <div className="space-y-5">
      <Card variant="muted" padding="sm" className="space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-semibold text-success">
          <Mic className="h-4 w-4" />
          Tạo bài luyện nói (Shadowing) &amp; JSON mẫu
        </div>
        <pre className="text-xs text-secondary-foreground bg-rail border border-border p-3 rounded-md overflow-x-auto font-mono">
          {jsonSample}
        </pre>
      </Card>

      <Field label="Tiêu đề bài tập">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="VD: S1 - Daily Routines"
        />
      </Field>

      <LessonVoicePanel sentences={sentences} onChange={setSentences} onBusyChange={setIsMakingVoice} />

      <Field label="Dán JSON vào đây" hint="Tự động điền danh sách câu bên dưới">
        <Textarea
          value={jsonText}
          onChange={(e) => {
            setJsonText(e.target.value);
            if (e.target.value.trim()) parseJson(e.target.value);
          }}
          rows={6}
          className="font-mono text-xs resize-y"
          placeholder="Dán cấu trúc JSON vào đây..."
        />
      </Field>

      <div className="space-y-3">
        <span className="block text-xs font-medium text-secondary-foreground">
          Danh sách câu ({sentences.filter((s) => s.text.trim()).length} câu)
        </span>
        <div className="space-y-3">
          {sentences.map((s, idx) => (
            <Card key={idx} variant="muted" padding="sm" className="space-y-3">
              <div className="flex items-center justify-between">
                <Badge variant="success">Câu {idx + 1}</Badge>
                <div className="flex items-center gap-1">
                  {sentences.length > 1 && (
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      onClick={() => removeSentence(idx)}
                      aria-label={`Xóa câu ${idx + 1}`}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>

              <Textarea
                value={s.text}
                onChange={(e) =>
                  setSentences((prev) =>
                    prev.map((item, i) => (i === idx ? { ...item, text: e.target.value } : item))
                  )
                }
                rows={2}
                placeholder={`Nội dung câu ${idx + 1}...`}
              />

              <div className="grid grid-cols-1 gap-2.5">
                <Field label="Phiên âm">
                  <Input
                    value={s.phonetic || ''}
                    onChange={(e) =>
                      setSentences((prev) =>
                        prev.map((item, i) => (i === idx ? { ...item, phonetic: e.target.value } : item))
                      )
                    }
                    className="h-9 text-xs font-mono"
                    placeholder="/ˈevri ˈmɔːrnɪŋ/"
                  />
                </Field>
              </div>
            </Card>
          ))}
        </div>

        <Button variant="secondary" size="sm" onClick={addSentence}>
          <Plus className="h-4 w-4" />
          Thêm câu
        </Button>
      </div>

      <FormError message={error} />

      <Button
        variant="success"
        onClick={handleSave}
        disabled={isSaving}
        loading={isSaving}
        size="lg"
        className="w-full assignment-form-submit-btn"
      >
        <Mic className="h-4 w-4" />
        {isSaving ? 'Đang lưu...' : 'Lưu bài tập Shadowing'}
      </Button>
    </div>
  );
}

// ── Grammar PDF Form ────────────────────────────────────────────────────────
export function GrammarPdfForm({
  onSave,
  isSaving,
  initialData,
}: {
  onSave: (d: { title: string; pdfUrl: string; linkedAssignmentId?: string }) => void;
  isSaving: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  initialData?: any;
}) {
  let initPdfUrl = initialData?.pdfUrl || '';
  let initLinkedId = initialData?.linkedAssignmentId || '';
  if (!initPdfUrl && initialData?.passage) {
    try {
      const parsed =
        typeof initialData.passage === 'string'
          ? JSON.parse(initialData.passage)
          : initialData.passage;
      if (parsed?.pdfUrl) initPdfUrl = parsed.pdfUrl;
      if (parsed?.linkedAssignmentId) initLinkedId = parsed.linkedAssignmentId;
    } catch { }
  }

  const [title, setTitle] = useState(initialData?.title || '');
  const [pdfUrl, setPdfUrl] = useState(initPdfUrl);
  const [linkedAssignmentId, setLinkedAssignmentId] = useState(initLinkedId);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const quizAssignments = getAssignments(true).filter((a) => a.type === 'multiple_choice');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      setUploadError('Vui lòng chọn file định dạng PDF.');
      return;
    }

    if (file.size > 15 * 1024 * 1024) {
      setUploadError('File quá lớn. Vui lòng chọn file dưới 15MB.');
      return;
    }

    try {
      setIsUploading(true);
      setUploadError('');

      if (!title) {
        const cleanTitle = file.name.replace(/\.[^/.]+$/, '').replace(/_/g, ' ');
        setTitle(cleanTitle);
      }

      const data = await uploadMediaFile(file, 'GRAMMAR_PDF', file.name);
      if (!data?.url) {
        throw new Error('Không thể tải file PDF lên máy chủ.');
      }

      setPdfUrl(data.url);
    } catch (err: unknown) {
      console.error(err);
      setUploadError(err instanceof Error ? err.message : 'Có lỗi xảy ra khi tải file PDF.');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = () => {
    if (!title.trim()) {
      setUploadError('Vui lòng nhập tiêu đề bài học.');
      return;
    }
    if (!pdfUrl.trim()) {
      setUploadError('Vui lòng tải lên file PDF hoặc dán URL tài liệu.');
      return;
    }
    setUploadError('');
    onSave({
      title: title.trim(),
      pdfUrl: pdfUrl.trim(),
      linkedAssignmentId: linkedAssignmentId || undefined,
    });
  };

  return (
    <div className="space-y-5">
      <Field label="Tiêu đề bài học">
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="VD: G1 - Conditional Sentences (Câu Điều Kiện)"
        />
      </Field>

      <div className="space-y-2.5">
        <div className="flex items-center justify-between text-xs">
          <span className="font-medium text-secondary-foreground">File tài liệu PDF</span>
          <span className="text-muted-foreground">Tối đa 15MB</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => !isUploading && fileInputRef.current?.click()}
            disabled={isUploading}
            className="border-2 border-dashed border-border hover:border-primary/50 hover:bg-primary/5 rounded-lg p-6 text-center cursor-pointer flex flex-col items-center justify-center min-h-[140px] transition-colors disabled:opacity-50"
          >
            {isUploading ? (
              <>
                <Loader2 className="h-7 w-7 text-primary animate-spin mb-2" />
                <p className="text-xs font-semibold text-primary">Đang tải file lên...</p>
              </>
            ) : (
              <>
                <div className="w-10 h-10 rounded-md bg-surface-elevated border border-border flex items-center justify-center mb-2">
                  <Upload className="h-4 w-4 text-primary" />
                </div>
                <p className="text-xs font-semibold text-foreground">Chọn file PDF tài liệu</p>
                <p className="text-xs text-muted-foreground mt-0.5">Nhấn để tải lên từ máy</p>
              </>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              className="hidden"
              onChange={handleFileUpload}
            />
          </button>

          <Card variant="muted" className="flex flex-col justify-between gap-3">
            <Field label="Hoặc dán link PDF trực tiếp">
              <Input
                value={pdfUrl}
                onChange={(e) => setPdfUrl(e.target.value)}
                className="text-xs"
                placeholder="Link Google Drive, Dropbox hoặc URL PDF..."
              />
            </Field>

            {pdfUrl && (
              <div className="p-2.5 rounded-md bg-success/10 border border-success/30 text-xs flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-success font-medium truncate">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span className="truncate">Đã liên kết PDF</span>
                </div>
                <a
                  href={pdfUrl.startsWith('/api/media/') ? pdfUrl : `/api/proxy-pdf?url=${encodeURIComponent(pdfUrl)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2.5 py-1 bg-surface border border-border hover:border-border-strong text-xs font-medium text-foreground rounded-sm shrink-0 inline-flex items-center gap-1"
                >
                  <Eye className="h-3 w-3" /> Xem thử
                </a>
              </div>
            )}
          </Card>
        </div>
      </div>

      <Card variant="muted" className="space-y-3">
        <Field
          label="Bài tập trắc nghiệm liên kết (tùy chọn)"
          hint="Sau khi học sinh đọc hết tài liệu PDF, hệ thống sẽ gợi ý chuyển sang bài trắc nghiệm này."
        >
          <div className="flex items-center gap-2">
            <ListChecks className="h-4 w-4 text-primary shrink-0" />
            <Select
              value={linkedAssignmentId}
              onChange={(e) => setLinkedAssignmentId(e.target.value)}
              className="text-xs"
            >
              <option value="">-- Không liên kết --</option>
              {quizAssignments.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title} ({a.questions?.length || 0} câu hỏi)
                </option>
              ))}
            </Select>
          </div>
        </Field>
      </Card>

      <FormError message={uploadError} />

      <Button
        onClick={handleSave}
        disabled={isSaving || isUploading}
        loading={isSaving}
        size="lg"
        className="w-full assignment-form-submit-btn"
      >
        <Save className="h-4 w-4" />
        {isSaving ? 'Đang lưu...' : 'Lưu tài liệu PDF'}
      </Button>
    </div>
  );
}
