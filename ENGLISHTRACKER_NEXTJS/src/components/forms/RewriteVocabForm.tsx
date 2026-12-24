'use client';

import { useState } from 'react';
import { VocabKeyword } from '@/lib/local-store';
import { Plus, Trash2, CheckCircle2 } from 'lucide-react';
import { FormError } from '@/components/forms/FormError';
import { Button } from '@/components/ui/button';
import { Input, Textarea, Field } from '@/components/ui/input';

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
