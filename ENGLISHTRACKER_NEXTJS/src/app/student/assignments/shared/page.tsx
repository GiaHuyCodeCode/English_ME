'use client';

import { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2, AlertCircle } from 'lucide-react';
import { importSharedAssignmentLocal, Assignment } from '@/lib/local-store';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

function SharedAssignmentHandler() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const dataParam = searchParams.get('data');
    if (!dataParam) {
      setError('Đường link không hợp lệ hoặc thiếu dữ liệu bài tập.');
      return;
    }

    try {
      const jsonStr = decodeURIComponent(escape(atob(decodeURIComponent(dataParam))));
      const assignment: Assignment = JSON.parse(jsonStr);
      if (!assignment.id || !assignment.title || !assignment.type) {
        throw new Error('Dữ liệu bài tập không đúng định dạng.');
      }
      importSharedAssignmentLocal(assignment);
      router.push(`/student/assignments/${assignment.id}`);
    } catch {
      setError('Đường link bị lỗi hoặc dữ liệu bài tập đã bị hỏng.');
    }
  }, [searchParams, router]);

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[60dvh] p-4">
        <Card padding="lg" className="tower-paper max-w-md w-full text-center space-y-4">
          <div className="h-10 w-10 mx-auto rounded-md bg-destructive/12 border border-destructive/30 text-destructive flex items-center justify-center">
            <AlertCircle className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h1 className="tower-heading text-lg text-foreground">Không mở được bài tập</h1>
            <p className="text-sm text-muted-foreground">{error}</p>
          </div>
          <Button onClick={() => router.push('/student')} className="w-full">
            Quay lại bản đồ Tháp
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-[60dvh] gap-3 text-center">
      <Loader2 className="w-6 h-6 text-[var(--tower-gold)] animate-spin" />
      <p className="text-sm font-medium text-[var(--tower-text)]">Đang nạp bài tập...</p>
    </div>
  );
}

export default function SharedAssignmentPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center items-center min-h-[60dvh]">
          <Loader2 className="w-6 h-6 text-primary animate-spin" />
        </div>
      }
    >
      <SharedAssignmentHandler />
    </Suspense>
  );
}
