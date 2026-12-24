'use client';

import { useState } from 'react';
import { VocabKeyword } from '@/lib/local-store';
import { Trash2, CheckCircle2, FileJson, Copy } from 'lucide-react';
import { FormError } from '@/components/forms/FormError';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Textarea, Field } from '@/components/ui/input';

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
