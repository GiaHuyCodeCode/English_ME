'use client';

import { useState, useRef } from 'react';
import { getAssignments } from '@/lib/local-store';
import { uploadMediaFile } from '@/lib/api-client';
import { ListChecks, Upload, CheckCircle2, Eye, Save, Loader2 } from 'lucide-react';
import { FormError } from '@/components/forms/FormError';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input, Select, Field } from '@/components/ui/input';

export function GrammarPdfForm({
  onSave,
  isSaving,
  initialData,
}: {
  onSave: (d: { title: string; pdfUrl: string; linkedAssignmentId: string; passage?: string }) => void;
  isSaving: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  initialData?: any;
}) {
  let initPdfUrl = initialData?.pdfUrl || '';
  let initLinkedId = initialData?.linkedAssignmentId || '';
  // Old lessons keep the link inside `passage`, where it would win over the fields saved here.
  let hasLegacyPassage = false;
  if (initialData?.passage) {
    try {
      const parsed =
        typeof initialData.passage === 'string'
          ? JSON.parse(initialData.passage)
          : initialData.passage;
      if (parsed?.pdfUrl) {
        hasLegacyPassage = true;
        initPdfUrl = parsed.pdfUrl;
        if (parsed.linkedAssignmentId) initLinkedId = parsed.linkedAssignmentId;
      }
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
      // "" removes the link; leaving the field out would keep the old one.
      linkedAssignmentId,
      ...(hasLegacyPassage ? { passage: '' } : {}),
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
          htmlFor="linked-quiz"
          hint="Sau khi học sinh đọc hết tài liệu PDF, hệ thống sẽ gợi ý chuyển sang bài trắc nghiệm này."
        >
          <div className="flex items-center gap-2">
            <ListChecks className="h-4 w-4 text-primary shrink-0" />
            <Select
              id="linked-quiz"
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
