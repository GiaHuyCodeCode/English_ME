'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Assignment, Submission, getAssignment } from '@/lib/local-store';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  ArrowLeft,
  Clock,
  AlertCircle,
  RefreshCw,
  ExternalLink,
  Keyboard,
  ZoomIn,
  ZoomOut,
  X,
} from 'lucide-react';
import { FilePdf } from '@/components/ui/FilePdf';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';

interface Props {
  assignment: Assignment;
  onSubmit: () => void;
  isSubmitting?: boolean;
  result?: Submission;
  durationMs?: number;
}

declare global {
  interface Window {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    pdfjsLib: any;
  }
}

async function fetchPdfWithCache(proxyUrl: string): Promise<ArrayBuffer> {
  if (typeof window !== 'undefined' && 'caches' in window) {
    try {
      const cache = await caches.open('et-pdf-cache-v1');
      const cachedResponse = await cache.match(proxyUrl);
      if (cachedResponse) {
        return await cachedResponse.arrayBuffer();
      }
      const response = await fetch(proxyUrl);
      if (response.ok) {
        cache.put(proxyUrl, response.clone()).catch((err) => console.warn('Cache put error:', err));
        return await response.arrayBuffer();
      }
    } catch (e) {
      console.warn('[PDF Cache] Fallback to direct fetch:', e);
    }
  }
  const res = await fetch(proxyUrl);
  if (!res.ok) throw new Error(`HTTP error! status: ${res.status}`);
  return await res.arrayBuffer();
}

export function GrammarPdfExercise({ assignment, onSubmit, isSubmitting, result }: Props) {
  const router = useRouter();
  const [pdfLibLoaded, setPdfLibLoaded] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [pdf, setPdf] = useState<any>(null);
  const [pageNum, setPageNum] = useState(1);
  const [numPages, setNumPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMsg, setLoadingMsg] = useState('Đang khởi tạo tài liệu...');
  const [renderError, setRenderError] = useState('');
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [showKeyHint, setShowKeyHint] = useState(false);
  const [showMobileSwipeTip, setShowMobileSwipeTip] = useState(true);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number>(0);
  const touchStartY = useRef<number>(0);
  const lastTapTimeRef = useRef<number>(0);
  const hasSubmittedRef = useRef<boolean>(false);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const renderTaskRef = useRef<any>(null);

  useEffect(() => {
    if (!result) {
      hasSubmittedRef.current = false;
    }
  }, [result]);

  const handleSafeSubmit = useCallback(() => {
    if (hasSubmittedRef.current || isSubmitting) return;
    hasSubmittedRef.current = true;
    onSubmit();
  }, [onSubmit, isSubmitting]);

  let pdfUrl = assignment.pdfUrl;
  let linkedAssignmentId = assignment.linkedAssignmentId;

  if (!pdfUrl && assignment.passage) {
    const passageData =
      typeof assignment.passage === 'object'
        ? (assignment.passage as { pdfUrl?: string; linkedAssignmentId?: string })
        : (() => {
          try {
            return JSON.parse(assignment.passage as string);
          } catch {
            return null;
          }
        })();
    if (passageData?.pdfUrl) pdfUrl = passageData.pdfUrl;
    if (passageData?.linkedAssignmentId) linkedAssignmentId = passageData.linkedAssignmentId;
  }

  if (pdfUrl && typeof pdfUrl !== 'string') pdfUrl = undefined;

  const isFinished = !!result;
  const isLastPage = pageNum === numPages && numPages > 0;

  useEffect(() => {
    if (window.pdfjsLib) {
      setPdfLibLoaded(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.min.js';
    script.async = true;
    script.onload = () => {
      if (window.pdfjsLib) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc =
          'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.4.120/pdf.worker.min.js';
        setPdfLibLoaded(true);
      }
    };
    script.onerror = () => {
      setRenderError('Không thể tải thư viện giải mã PDF. Vui lòng kiểm tra kết nối mạng.');
      setLoading(false);
    };
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    if (!pdfLibLoaded || !pdfUrl) return;
    setLoading(true);
    setLoadingMsg('Đang nạp dữ liệu PDF...');
    setRenderError('');

    if (pdfUrl.startsWith('data:')) {
      try {
        const base64Parts = pdfUrl.split(',');
        const base64Str = base64Parts[1] || base64Parts[0];
        const binaryStr = window.atob(base64Str);
        const len = binaryStr.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryStr.charCodeAt(i);
        }
        if (!window.pdfjsLib) throw new Error('Thư viện PDF chưa sẵn sàng.');
        window.pdfjsLib.getDocument({ data: bytes }).promise.then(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          (pdfDoc: any) => {
            setPdf(pdfDoc);
            setNumPages(pdfDoc.numPages);
            setLoading(false);
          },
          (err: unknown) => {
            console.error('Error decoding Base64 PDF:', err);
            setRenderError('Không thể giải mã file PDF.');
            setLoading(false);
          }
        );
      } catch (err: unknown) {
        console.error('Error parsing Base64 PDF:', err);
        setRenderError('Lỗi xử lý file PDF.');
        setLoading(false);
      }
      return;
    }

    const proxyUrl = pdfUrl.startsWith('/api/media/')
      ? pdfUrl
      : `/api/proxy-pdf?url=${encodeURIComponent(pdfUrl)}`;

    fetchPdfWithCache(proxyUrl)
      .then((arrayBuffer) => {
        if (!window.pdfjsLib) throw new Error('Thư viện PDF chưa sẵn sàng.');
        setLoadingMsg('Đang phân tích cấu trúc trang...');
        return window.pdfjsLib.getDocument({ data: new Uint8Array(arrayBuffer) }).promise;
      })
      .then(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (pdfDoc: any) => {
          setPdf(pdfDoc);
          setNumPages(pdfDoc.numPages);
          setLoading(false);
        },
        (err: unknown) => {
          console.error('Error decoding PDF:', err);
          setRenderError('Không thể giải mã file PDF. Hãy đảm bảo file PDF hợp lệ.');
          setLoading(false);
        }
      )
      .catch((err) => {
        console.error('Error loading PDF:', err);
        setRenderError('Không thể nạp file PDF từ máy chủ. Vui lòng kiểm tra kết nối.');
        setLoading(false);
      });
  }, [pdfLibLoaded, pdfUrl]);

  const renderPage = useCallback(
    (num: number) => {
      if (!pdf) return;

      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch { }
      }

      pdf.getPage(num).then(
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (page: any) => {
          const canvas = canvasRef.current;
          if (!canvas) return;
          const context = canvas.getContext('2d', { alpha: false });
          if (!context) return;

          const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
          const outputScale = Math.max(dpr, 2);

          const parentElem = containerRef.current || canvas.parentElement;
          const containerWidth = parentElem?.clientWidth || 380;
          const unscaledViewport = page.getViewport({ scale: 1 });

          const fitScale = containerWidth / unscaledViewport.width;
          const baseScale = fitScale > 0 ? fitScale : 1;
          const currentZoom = baseScale * (zoomLevel / 100);

          const displayViewport = page.getViewport({ scale: currentZoom });
          const renderViewport = page.getViewport({ scale: currentZoom * outputScale });

          canvas.width = Math.floor(renderViewport.width);
          canvas.height = Math.floor(renderViewport.height);
          canvas.style.width = `${Math.floor(displayViewport.width)}px`;
          canvas.style.height = `${Math.floor(displayViewport.height)}px`;

          const renderTask = page.render({ canvasContext: context, viewport: renderViewport });
          renderTaskRef.current = renderTask;
          renderTask.promise.catch((err: { name?: string }) => {
            if (err?.name !== 'RenderingCancelledException') {
              console.error('Page render error:', err);
            }
          });
        },
        (err: unknown) => {
          console.error('Get page error:', err);
          setRenderError('Lỗi khi tải dữ liệu trang tài liệu.');
        }
      );
    },
    [pdf, zoomLevel]
  );

  useEffect(() => {
    if (pdf) renderPage(pageNum);
  }, [pdf, pageNum, zoomLevel, renderPage]);

  useEffect(() => {
    const handleResize = () => {
      if (pdf) renderPage(pageNum);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [pdf, pageNum, renderPage]);

  const handlePrevPage = useCallback(() => {
    if (pageNum > 1) {
      setPageNum((p) => p - 1);
      containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [pageNum]);

  const handleNextPage = useCallback(() => {
    if (pageNum < numPages) {
      setPageNum((p) => p + 1);
      containerRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, [pageNum, numPages]);

  const handleZoomIn = () => setZoomLevel((z) => Math.min(z + 25, 250));
  const handleZoomOut = () => setZoomLevel((z) => Math.max(z - 25, 75));
  const handleZoomReset = () => setZoomLevel(100);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes((e.target as HTMLElement)?.tagName)) return;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
        e.preventDefault();
        handlePrevPage();
      }
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ') {
        e.preventDefault();
        handleNextPage();
      }
      if (e.key === '+' || e.key === '=') {
        e.preventDefault();
        handleZoomIn();
      }
      if (e.key === '-') {
        e.preventDefault();
        handleZoomOut();
      }
      if (e.key === '0') {
        e.preventDefault();
        handleZoomReset();
      }
      if ((e.key === 'Enter' || e.key === 'c') && isLastPage && !isFinished) {
        handleSafeSubmit();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [handlePrevPage, handleNextPage, isLastPage, isFinished, handleSafeSubmit]);

  useEffect(() => {
    const isMobile = /iPhone|iPad|Android/i.test(navigator.userAgent);
    if (!isMobile) {
      setShowKeyHint(true);
      const t = setTimeout(() => setShowKeyHint(false), 3500);
      return () => clearTimeout(t);
    }
  }, []);

  const onTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
    touchStartY.current = e.touches[0].clientY;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    const now = Date.now();
    const touchEndRef = e.changedTouches[0];
    const dx = touchEndRef.clientX - touchStartX.current;
    const dy = touchEndRef.clientY - touchStartY.current;

    if (Math.abs(dx) < 10 && Math.abs(dy) < 10) {
      if (now - lastTapTimeRef.current < 300) {
        setZoomLevel((z) => (z === 100 ? 150 : 100));
      }
      lastTapTimeRef.current = now;
      return;
    }

    if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 45) {
      if (dx < 0) handleNextPage();
      else handlePrevPage();
    }
  };

  const linkedAssignment = linkedAssignmentId ? getAssignment(linkedAssignmentId) : null;
  const progress = numPages > 0 ? (pageNum / numPages) * 100 : 0;

  return (
    <div className="relative max-w-full grid grid-cols-1 lg:grid-cols-4 gap-6 items-start pb-28 lg:pb-0">
      {/* Desktop Keyboard Shortcut Toast */}
      {showKeyHint && (
        <div className="hidden lg:flex fixed bottom-6 left-1/2 -translate-x-1/2 z-50 items-center gap-2 px-4 py-2 rounded-md bg-surface-elevated border border-border-strong shadow-overlay text-xs text-foreground">
          <Keyboard className="h-3.5 w-3.5 text-primary" />
          <span className="text-secondary-foreground">Phím tắt:</span>
          <kbd className="px-1.5 py-0.5 rounded-sm bg-rail border border-border font-mono text-xs">←/→</kbd>
          <span>trang</span>
          <span className="text-muted-foreground">·</span>
          <kbd className="px-1.5 py-0.5 rounded-sm bg-rail border border-border font-mono text-xs">+/-</kbd>
          <span>zoom</span>
        </div>
      )}

      {/* PDF View Panel */}
      <div className="w-full min-w-0 max-w-full space-y-3 lg:col-span-3">
        {/* Toolbar */}
        <Card padding="sm" className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-md border border-primary/35 bg-primary/15 text-primary">
              <FilePdf className="h-5 w-5" />
            </span>
            <div className="min-w-0">
              <h2 className="text-base font-semibold text-foreground">Bàn tư liệu PDF</h2>
              <p className="break-words text-sm text-secondary-foreground">{assignment.title}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {pdfUrl && (
              <a
                href={pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="Mở file PDF gốc"
                className="inline-flex min-h-11 items-center gap-1.5 rounded-md border border-border bg-surface-elevated px-2.5 text-xs font-medium text-primary transition-colors hover:border-border-strong sm:min-h-9"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Mở PDF</span>
              </a>
            )}

            {!loading && !renderError && numPages > 0 && (
              <div className="flex items-center gap-1 bg-rail px-1.5 py-1 rounded-md border border-border">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={handlePrevPage}
                  disabled={pageNum === 1}
                  title="Trang trước"
                  aria-label="Trang trước"
                  className="h-11 w-11 sm:h-8 sm:w-8"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-xs font-mono font-semibold tabular-nums px-1.5 text-foreground">
                  <span className="sr-only">Trang </span>
                  <span className="text-primary">{pageNum}</span>
                  <span className="text-muted-foreground mx-0.5">/</span>
                  {numPages}
                </span>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={handleNextPage}
                  disabled={pageNum === numPages}
                  title="Trang sau"
                  aria-label="Trang sau"
                  className="h-11 w-11 sm:h-8 sm:w-8"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}

            {!loading && !renderError && (
              <div className="hidden sm:flex items-center gap-1 bg-rail px-1.5 py-1 rounded-md border border-border">
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={handleZoomOut}
                  disabled={zoomLevel <= 75}
                  title="Thu nhỏ"
                  aria-label="Thu nhỏ"
                  className="h-7 w-7"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </Button>
                <button
                  type="button"
                  onClick={handleZoomReset}
                  title="Đặt lại 100%"
                  className="px-2 py-0.5 text-xs font-mono font-semibold text-primary hover:bg-surface-elevated rounded-sm tabular-nums cursor-pointer"
                >
                  {zoomLevel}%
                </button>
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={handleZoomIn}
                  disabled={zoomLevel >= 250}
                  title="Phóng to"
                  aria-label="Phóng to"
                  className="h-7 w-7"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </Button>
              </div>
            )}
          </div>
        </Card>

        {numPages > 0 && <Progress value={progress} aria-label="Tiến trình đọc" />}

        {/* Canvas Container */}
        <div
          ref={containerRef}
          className="relative flex max-h-[70vh] min-h-[220px] w-full max-w-full items-center justify-center overflow-auto rounded-lg border border-border bg-rail p-2 sm:p-3 lg:h-[calc(100vh-230px)] lg:min-h-[420px] lg:max-h-[80vh]"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {loading && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-rail/95 z-20 space-y-3 p-6 text-center">
              <RefreshCw className="h-7 w-7 text-primary animate-spin" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-foreground">{loadingMsg}</p>
                <p className="text-xs text-muted-foreground">Đang tải tài liệu...</p>
              </div>
            </div>
          )}

          {renderError && (
            <div className="flex flex-col items-center justify-center p-8 text-center max-w-md mx-auto space-y-4 my-auto">
              <div className="w-11 h-11 rounded-md bg-destructive/15 border border-destructive/30 flex items-center justify-center">
                <AlertCircle className="h-5 w-5 text-destructive" />
              </div>
              <h3 className="text-base font-semibold text-foreground">Không thể hiển thị tài liệu PDF</h3>
              <p className="text-xs text-muted-foreground leading-relaxed">{renderError}</p>
              {pdfUrl && (
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground font-semibold rounded-md text-xs hover:bg-primary/90 transition-colors"
                >
                  <ExternalLink className="h-4 w-4" />
                  Mở file PDF trực tiếp
                </a>
              )}
            </div>
          )}

          <canvas
            ref={canvasRef}
            className={`rounded-sm max-w-full ${loading || renderError ? 'hidden' : 'block'}`}
          />
        </div>

        {/* Mobile Swipe Tip */}
        {!loading && !renderError && numPages > 1 && showMobileSwipeTip && (
          <Card variant="muted" padding="sm" className="lg:hidden flex items-center justify-between gap-2">
            <span className="text-xs text-secondary-foreground">
              Vuốt trái/phải để chuyển trang · Chạm đúp để phóng to
            </span>
            <Button
              variant="ghost"
              size="icon-sm"
              onClick={() => setShowMobileSwipeTip(false)}
              aria-label="Đóng gợi ý"
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          </Card>
        )}
      </div>

      {/* Desktop Side Action Panel */}
      <div className="hidden lg:block lg:col-span-1 lg:sticky lg:top-6 z-20 space-y-4 self-start">
        <Card className="space-y-3 text-center">
          <h3 className="text-sm font-semibold text-foreground">Phiếu đọc tư liệu</h3>
          {isFinished ? (
            <div className="space-y-2">
              <div className="w-10 h-10 mx-auto rounded-md bg-success/15 border border-success/30 flex items-center justify-center">
                <CheckCircle2 className="h-5 w-5 text-success" />
              </div>
              <p className="text-sm font-semibold text-success">Đã hoàn thành</p>
              <p className="text-xs text-muted-foreground font-mono">100/100</p>
            </div>
          ) : (
            <div className="space-y-2">
              <div className="w-10 h-10 mx-auto rounded-md bg-primary/15 border border-primary/30 flex items-center justify-center">
                <Clock className="h-5 w-5 text-primary" />
              </div>
              <p className="text-xs text-secondary-foreground leading-relaxed">
                Đọc tài liệu đến trang cuối để xác nhận hoàn thành bài lý thuyết.
              </p>
            </div>
          )}
        </Card>

        <Card className="space-y-4">
          {!isFinished ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs tabular-nums">
                  <span className="text-muted-foreground">Tiến trình đọc</span>
                  <span className="font-mono font-semibold text-foreground">
                    {pageNum} / {numPages || 1}
                  </span>
                </div>
                <Progress value={progress} aria-label="Tiến trình đọc" />
              </div>

              {isLastPage ? (
                <Button
                  variant="success"
                  size="lg"
                  onClick={handleSafeSubmit}
                  disabled={isSubmitting}
                  loading={isSubmitting}
                  className="w-full"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {isSubmitting ? 'Đang gửi...' : 'Hoàn thành bài học'}
                </Button>
              ) : (
                <Button onClick={handleNextPage} disabled={numPages === 0} size="lg" className="w-full">
                  Trang tiếp theo
                  <ChevronRight className="h-4 w-4" />
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              <p className="text-xs text-secondary-foreground text-center leading-relaxed">
                Bạn đã hoàn thành phần tài liệu lý thuyết này.
              </p>
              {linkedAssignment ? (
                <div className="space-y-3 pt-3 border-t border-border">
                  <div className="space-y-1 text-center">
                    <p className="text-xs font-semibold text-primary">Bài tập thực hành</p>
                    <p className="text-xs font-medium text-foreground line-clamp-2">{linkedAssignment.title}</p>
                  </div>
                  <Button
                    onClick={() => router.push(`/student/assignments/${linkedAssignment.id}`)}
                    className="w-full"
                  >
                    Làm bài trắc nghiệm
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <Button
                  variant="secondary"
                  onClick={() => router.push('/student/assignments')}
                  className="w-full"
                >
                  <ArrowLeft className="h-4 w-4" />
                  Quay về danh sách
                </Button>
              )}
            </div>
          )}
        </Card>
      </div>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 border-t border-border bg-rail px-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2.5 lg:hidden">
        {!loading && !renderError && numPages > 0 && (
          <div className="mb-2.5 space-y-1">
            <div className="flex justify-between items-center text-xs tabular-nums">
              <span className="text-muted-foreground">Tiến trình đọc</span>
              <span className="font-mono font-semibold text-primary">
                {pageNum} / {numPages} trang
              </span>
            </div>
            <Progress value={progress} aria-label="Tiến trình đọc" />
          </div>
        )}

        {!isFinished ? (
          <div className="grid grid-cols-3 gap-2">
            <Button
              variant="secondary"
              onClick={handlePrevPage}
              disabled={pageNum <= 1 || numPages === 0}
              className="w-full"
            >
              <ChevronLeft className="h-4 w-4" />
              Trước
            </Button>

            {isLastPage ? (
              <Button
                variant="success"
                onClick={handleSafeSubmit}
                disabled={isSubmitting}
                loading={isSubmitting}
                className="col-span-2 w-full"
              >
                <CheckCircle2 className="h-4 w-4" />
                {isSubmitting ? 'Đang gửi...' : 'Hoàn thành'}
              </Button>
            ) : (
              <Button
                onClick={handleNextPage}
                disabled={numPages === 0 || isLastPage}
                className="col-span-2 w-full"
              >
                Trang tiếp theo
                <ChevronRight className="h-4 w-4" />
              </Button>
            )}
          </div>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center justify-center gap-1.5 text-success text-xs font-semibold">
              <CheckCircle2 className="h-4 w-4" />
              Đã hoàn thành bài học
            </div>
            {linkedAssignment ? (
              <Button
                onClick={() => router.push(`/student/assignments/${linkedAssignment.id}`)}
                className="w-full"
              >
                Bắt đầu bài trắc nghiệm
                <ChevronRight className="h-4 w-4" />
              </Button>
            ) : (
              <Button
                variant="secondary"
                onClick={() => router.push('/student/assignments')}
                className="w-full"
              >
                <ArrowLeft className="h-4 w-4" />
                Quay về danh sách
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
