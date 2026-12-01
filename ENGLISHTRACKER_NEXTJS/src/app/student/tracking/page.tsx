'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2, AlertCircle, ArrowLeft, Image as ImageIcon, Send, Loader2 } from 'lucide-react';
import {
  submitDailyTracking,
  TrackCategory,
  getCurrentUser,
  safeLocalStorageGet,
  safeLocalStorageSet,
} from '@/lib/local-store';
import { uploadMediaFile } from '@/lib/api-client';
import { toLocalDateString, cn } from '@/lib/utils';
import { StudentPickerModal } from '@/components/ui/StudentPickerModal';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field, Input } from '@/components/ui/input';

function compressImage(file: File, maxWidth = 1000, quality = 0.7): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('No canvas context'));
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
    };
    reader.onerror = reject;
  });
}

const CATEGORIES: TrackCategory[] = ['Vocabulary', 'Dictation', 'Grammar', 'Reading', 'Listening'];

export default function DailyTrackingPage() {
  const router = useRouter();
  const [currentStudent, setCurrentStudent] = useState<string | null>(null);
  const [showStudentModal, setShowStudentModal] = useState(false);

  const [category, setCategory] = useState<TrackCategory>('Vocabulary');
  const [score, setScore] = useState<string>('');
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [reportDate, setReportDate] = useState<string>(toLocalDateString(new Date()));

  const [isCompressing, setIsCompressing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const user = getCurrentUser();
    const saved = user?.role === 'student' ? user.username : safeLocalStorageGet('et_current_student');
    if (saved) setCurrentStudent(saved);
    else setShowStudentModal(true);
  }, []);

  const handleStudentConfirm = (name: string) => {
    safeLocalStorageSet('et_current_student', name);
    setCurrentStudent(name);
    setShowStudentModal(false);
  };

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const processFile = async (file: File) => {
    if (file.size > 10 * 1024 * 1024) {
      setError('File ảnh vượt quá 10MB.');
      return;
    }
    try {
      setIsCompressing(true);
      setError('');
      setPreviewUrl(URL.createObjectURL(file));
      const compressed = await compressImage(file, 800, 0.7);
      setImageBase64(compressed);
    } catch {
      setError('Không thể xử lý ảnh. Vui lòng thử lại.');
      setPreviewUrl(null);
      setImageBase64(null);
    } finally {
      setIsCompressing(false);
    }
  };

  const handlePaste = async (e: React.ClipboardEvent) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.includes('image')) {
        const file = items[i].getAsFile();
        if (file) await processFile(file);
        break;
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentStudent) {
      setShowStudentModal(true);
      return;
    }
    if (!reportDate) {
      setError('Vui lòng chọn ngày nộp báo cáo.');
      return;
    }
    const scoreNum = parseInt(score, 10);
    if (isNaN(scoreNum) || scoreNum < 0 || scoreNum > 100) {
      setError('Điểm số phải từ 0 đến 100.');
      return;
    }
    if (!imageBase64) {
      setError('Vui lòng tải lên ảnh minh chứng bài làm.');
      return;
    }

    setIsSubmitting(true);
    setError('');

    try {
      const blobRes = await fetch(imageBase64);
      const imageBlob = await blobRes.blob();
      const uploaded = await uploadMediaFile(imageBlob, 'TRACKING_IMAGE', `tracking-${Date.now()}.jpg`);

      await submitDailyTracking({
        studentName: currentStudent,
        category,
        score: scoreNum,
        mediaFileId: uploaded.fileId,
        customDate: reportDate,
      });

      setSuccess(true);
      setTimeout(() => router.push('/'), 1200);
    } catch (err: any) {
      setError(err?.message || 'Đã xảy ra lỗi khi lưu báo cáo.');
      setIsSubmitting(false);
    }
  };

  if (showStudentModal) {
    return (
      <StudentPickerModal
        title="Chọn học viên"
        description="Chọn tên của bạn để nộp báo cáo tiến độ."
        onConfirm={handleStudentConfirm}
      />
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6" onPaste={handlePaste}>
      <header className="tower-room-header flex items-start gap-3">
        <button
          type="button"
          onClick={() => router.push('/student')}
          className="tower-back inline-flex shrink-0 cursor-pointer"
          aria-label="Về bản đồ"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span className="hidden sm:inline">Về bản đồ</span>
        </button>
        <div className="min-w-0">
          <p className="tower-kicker mb-1">
            <span className="tower-kicker-gem" aria-hidden="true" /> Trạm Lửa Trại
          </p>
          <h1 className="tower-heading">Điểm danh & Báo cáo ngày</h1>
          <p className="tower-info text-sm mt-1">
            Học viên: <strong>{currentStudent}</strong>
          </p>
        </div>
      </header>

      <div className="tower-paper tower-workbench space-y-5">
      {success && (
        <div
          role="status"
          className="flex items-center gap-2.5 p-3.5 rounded-md bg-success/12 border border-success/30 text-success text-sm font-medium"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          Đã lưu báo cáo thành công. Đang quay về trang tổng quan...
        </div>
      )}

      <Card padding="lg">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Ngày báo cáo" htmlFor="tracking-date">
              <Input
                id="tracking-date"
                type="date"
                value={reportDate}
                max={toLocalDateString(new Date())}
                onChange={(e) => setReportDate(e.target.value)}
                className="font-mono"
              />
            </Field>

            <Field label="Điểm tự chấm (0–100)" htmlFor="tracking-score">
              <Input
                id="tracking-score"
                type="number"
                min="0"
                max="100"
                value={score}
                onChange={(e) => setScore(e.target.value)}
                placeholder="Ví dụ: 85"
                className="font-mono tabular-nums"
              />
            </Field>
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-secondary-foreground">Kỹ năng đã luyện</p>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={cn(
                      'min-h-[40px] px-3 py-2 rounded-md text-xs font-medium border transition-colors cursor-pointer',
                      active
                        ? 'bg-primary/12 border-primary text-primary font-semibold'
                        : 'bg-rail border-border text-secondary-foreground hover:text-foreground hover:border-border-strong'
                    )}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-secondary-foreground">Ảnh minh chứng bài làm</span>
              {previewUrl && (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="text-xs text-primary hover:underline cursor-pointer"
                >
                  Chọn ảnh khác
                </button>
              )}
            </div>

            {!previewUrl ? (
              <button
                type="button"
                onClick={() => fileRef.current?.click()}
                className="w-full border border-dashed border-border-strong rounded-lg p-8 text-center cursor-pointer hover:border-primary hover:bg-primary/5 transition-colors flex flex-col items-center gap-2 bg-rail"
              >
                <div className="h-10 w-10 rounded-md bg-surface-elevated border border-border flex items-center justify-center text-muted-foreground">
                  <ImageIcon className="h-5 w-5" />
                </div>
                <p className="text-sm font-medium text-foreground">
                  Chọn ảnh hoặc nhấn <kbd className="px-1.5 py-0.5 rounded bg-surface-elevated border border-border font-mono text-xs">Ctrl+V</kbd> để dán
                </p>
                <p className="text-xs text-muted-foreground">Hỗ trợ JPG, PNG (tối đa 10MB)</p>
              </button>
            ) : (
              <div className="relative rounded-lg overflow-hidden border border-border bg-rail">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={previewUrl} alt="Ảnh minh chứng bài làm" className="w-full h-auto max-h-[320px] object-contain" />
                {isCompressing && (
                  <div className="absolute inset-0 bg-background/80 flex items-center justify-center gap-2 text-sm text-primary">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Đang nén ảnh...</span>
                  </div>
                )}
              </div>
            )}

            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void processFile(file);
              }}
            />
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 p-3 rounded-md bg-destructive/12 border border-destructive/30 text-destructive text-xs font-medium"
            >
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <Button type="submit" loading={isSubmitting} disabled={isCompressing} className="w-full">
            <Send className="h-4 w-4" />
            {isSubmitting ? 'Đang gửi báo cáo...' : 'Nộp báo cáo'}
          </Button>
        </form>
      </Card>
      </div>
    </div>
  );
}
