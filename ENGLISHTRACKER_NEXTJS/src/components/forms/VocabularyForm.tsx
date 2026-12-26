'use client';

import { useState } from 'react';
import { AlertTriangle, Trash2, CheckCircle2, FileJson, Volume2, Copy, Check } from 'lucide-react';
import { audioManager } from '@/lib/audio';
import { FormError } from '@/components/forms/FormError';
import { generateUUID } from '@/lib/utils';
import { canonicalVocabCard, jsonBoxText, lessonsOf, renameSynonyms } from '@/lib/vocab-card';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Textarea, Select, Field } from '@/components/ui/input';
import { splitList } from '@/lib/text-input';

/** Keeps the text as typed. Notes are matched against the card as it was before typing began, so a half-typed name never loses one. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function SynonymsInput({ card, onChange }: { card: any; onChange: (patch: ReturnType<typeof renameSynonyms>) => void }) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [draft, setDraft] = useState<{ text: string; from: any } | null>(null);
  return (
    <Input
      className="h-8 text-xs"
      value={draft?.text ?? (card.synonyms ?? []).join(', ')}
      onChange={(e) => {
        const from = draft?.from ?? card;
        setDraft({ text: e.target.value, from });
        onChange(renameSynonyms(from, splitList(e.target.value)));
      }}
      onBlur={() => setDraft(null)}
      aria-label={`Từ đồng nghĩa của ${card.word}`}
      placeholder="syn1, syn2..."
    />
  );
}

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
  const [jsonText, setJsonText] = useState(() => jsonBoxText(initialData?.vocabCards ?? []));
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

  /** Changes made below the JSON box are written back to it, so the next edit there does not undo them. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const showCards = (cards: any[]) => {
    setVocabCards(cards);
    setJsonText(jsonBoxText(cards));
  };

  const chooseLesson = (value: string) => {
    setLesson(value);
    const chosen = lessons.find((item) => String(item.lesson) === value);
    showCards(chosen ? pastedCards.filter((c) => c.detail?.lesson === chosen.lesson) : pastedCards);
    if (chosen) setTitle(`Bài ${chosen.lesson} - ${chosen.topic}`);
  };

  const editCard = (index: number, patch: object) => {
    if (!vocabCards) return;
    const old = vocabCards[index];
    const edited = { ...old, ...patch };
    showCards(vocabCards.map((c) => (c === old ? edited : c)));
    // The pasted list too, or choosing another lesson and coming back would undo the edit.
    setPastedCards((prev) => prev.map((c) => (c === old ? edited : c)));
  };

  const handleDeleteCard = (index: number) => {
    if (!vocabCards) return;
    const old = vocabCards[index];
    showCards(vocabCards.filter((c) => c !== old));
    setPastedCards((prev) => prev.filter((c) => c !== old));
  };

  const commaWords = (vocabCards ?? []).map((c) => String(c.word ?? '')).filter((word) => word.includes(','));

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

          {commaWords.length > 0 && (
            <p role="status" className="flex items-start gap-2 text-sm text-warning">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>
                Từ có dấu phẩy ({commaWords.map((word) => `"${word}"`).join(', ')}) chỉ học được trong bài này, không vào kho từ và không được ôn lại. Muốn ôn lại, hãy tách mỗi từ thành một dòng JSON riêng.
              </span>
            </p>
          )}

          <div className="border border-border rounded-lg overflow-hidden overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-rail border-b border-border text-muted-foreground font-semibold">
                  <th className="p-3">Từ</th>
                  <th className="p-3">Phiên âm</th>
                  <th className="p-3">Từ đồng nghĩa</th>
                  <th className="p-3">Nghĩa</th>
                  <th className="p-3">Ví dụ</th>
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
                          // The saved answer form belongs to the old word.
                          editCard(idx, { word: e.target.value, ...(c.detail ? { detail: { ...c.detail, answer: undefined } } : {}) });
                        }}
                      />
                    </td>
                    <td className="p-2.5 min-w-[150px]">
                      <div className="flex items-center gap-1.5">
                        <Input
                          className="h-8 text-xs font-mono"
                          value={c.phonetic || ''}
                          onChange={(e) => editCard(idx, { phonetic: e.target.value })}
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
                      <SynonymsInput key={c.id} card={c} onChange={(patch) => editCard(idx, patch)} />
                    </td>
                    <td className="p-2.5 min-w-[160px]">
                      <Input
                        className="h-8 text-xs"
                        value={c.meaning}
                        onChange={(e) => editCard(idx, { meaning: e.target.value })}
                      />
                    </td>
                    <td className="p-2.5 min-w-[180px]">
                      <Input
                        className="h-8 text-xs"
                        value={c.example || ''}
                        onChange={(e) => editCard(idx, { example: e.target.value })}
                        placeholder="Ví dụ"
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
