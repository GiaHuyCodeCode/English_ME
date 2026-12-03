'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Loader2, RefreshCw, ShieldAlert } from 'lucide-react';
import { loginWithBackend, Student, UserSession } from '@/lib/local-store';
import { playVictorySfx } from '@/lib/game-sfx';
import { PixelCharacter } from '@/components/pixel/PixelCharacter';
import { loadPublicStudents, readCachedStudents, STUDENT_LOAD_ATTEMPTS, StudentLoadProgress } from '@/lib/load-public-students';

interface StudentCharacterPickerProps {
  onAuthenticated: (session: UserSession) => void;
}

export function StudentCharacterPicker({ onAuthenticated }: StudentCharacterPickerProps) {
  const [students, setStudents] = useState<Student[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [loadingStudentId, setLoadingStudentId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [progress, setProgress] = useState<StudentLoadProgress>({ completed: 0, attempt: 1, message: 'Đang chờ máy chủ phản hồi.' });
  const [elapsed, setElapsed] = useState(0);
  const loadController = useRef<AbortController | null>(null);

  const loadStudents = useCallback(async () => {
    loadController.current?.abort();
    const controller = new AbortController();
    loadController.current = controller;
    // Returning device: show last known class list right away; the request below refreshes it quietly
    // (and wakes the server up meanwhile, so the login tap is fast).
    const cached = readCachedStudents();
    if (cached) {
      setStudents(cached);
      setIsLoading(false);
      setLoadError('');
      try {
        const data = await loadPublicStudents(controller.signal, () => {});
        if (!controller.signal.aborted) setStudents(data);
      } catch {
        // Keep the cached list; tapping a student retries the server through login.
      }
      return;
    }
    setIsLoading(true);
    setLoadError('');
    setElapsed(0);
    const started = Date.now();
    const clock = setInterval(() => setElapsed(Math.floor((Date.now() - started) / 1000)), 1000);
    try {
      const data = await loadPublicStudents(controller.signal, setProgress);
      if (!controller.signal.aborted) setStudents(data);
    } catch (error) {
      if (!controller.signal.aborted) setLoadError(error instanceof Error ? error.message : 'Không tải được danh sách học viên.');
    } finally {
      clearInterval(clock);
      if (!controller.signal.aborted) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStudents();
    return () => loadController.current?.abort();
  }, [loadStudents]);

  const handleSelectCharacter = async (st: Student) => {
    if (loadingStudentId) return;
    try {
      setLoadingStudentId(st.id);
      setErrorMsg('');
      const session = await loginWithBackend({
        role: 'student',
        studentId: st.id,
        studentName: st.name,
        passwordOrPin: '',
      });
      playVictorySfx();
      onAuthenticated(session);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Không thể vào tài khoản học viên này.';
      setErrorMsg(msg);
      setLoadingStudentId(null);
    }
  };

  return (
    <div className="relative min-h-[100dvh] flex flex-col items-center justify-center p-4 overflow-hidden">
      <div className="relative z-10 w-full max-w-lg space-y-6">
        <div className="tower-room-header flex flex-col items-center text-center gap-2.5 py-6">
          <div className="h-12 w-12 rounded-[8px] bg-[#2a2531] border border-[#655040] text-[#f1c583] flex items-center justify-center">
            <svg
              width={26}
              height={26}
              viewBox="0 0 20 20"
              fill="currentColor"
              shapeRendering="crispEdges"
              aria-hidden="true"
            >
              <path d="M6 3h2v2h1V3h2v2h1V3h2v4h-1v8h2v2H5v-2h2V7H6zm3 6v2h2V9z" />
              <path d="M2 6h1V5h1v1h1v1H4v1H3V7H2zm13 4h1V9h1v1h1v1h-1v1h-1v-1h-1z" opacity=".65" />
            </svg>
          </div>
          <p className="tower-kicker">
            <span className="tower-kicker-gem" aria-hidden="true" /> Sảnh Chiến Đấu 2D
          </p>
          <h1 className="tower-heading text-3xl text-[var(--tower-text)]">ME ENGLISH</h1>
          <p className="tower-info text-sm">
            Chọn đúng nhân vật học viên của bạn trước khi bước vào Sảnh.
          </p>
        </div>

        <div className="tower-paper p-6 space-y-4">
          <div className="pb-3 border-b border-[#e0d3c1] flex items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[var(--tower-ink)]">Bạn là học viên nào?</h2>
              <p className="text-xs text-[#655b67] mt-0.5">
                Chạm vào nhân vật của bạn để vào sảnh &amp; xem xếp hạng
              </p>
            </div>
            <Link
              href="/teacher/login"
              className="text-xs font-semibold text-[#815332] hover:underline shrink-0"
            >
              Giáo viên
            </Link>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-[7px] bg-destructive/12 border border-destructive/30 text-destructive text-xs font-semibold flex items-center gap-2"
            >
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          {isLoading ? (
            <div className="py-6 space-y-3 text-sm text-[#51424c]">
              <div className="flex items-baseline justify-between gap-3 font-semibold">
                <span>Tải danh sách học viên</span>
                <span className="tabular-nums">{elapsed} giây</span>
              </div>
              {/* The server cannot report how far its start-up is, so the bar keeps moving instead of sitting at 0%. */}
              <progress className="block h-3 w-full accent-[#754925]" aria-label="Đang tải danh sách học viên" />
              <p role="status">{progress.message}</p>
              <p className="text-xs tabular-nums">Lần {progress.attempt}/{STUDENT_LOAD_ATTEMPTS}</p>
              {elapsed >= 8 && (
                <p className="text-xs leading-relaxed">Máy chủ đang khởi động (thường gặp ngay sau khi cập nhật phiên bản mới hoặc sau một thời gian không ai dùng). Thường mất 30–90 giây, trang sẽ tự vào khi máy chủ sẵn sàng.</p>
              )}
            </div>
          ) : loadError ? (
            <div role="alert" className="text-center py-6 space-y-3">
              <p className="text-xs font-semibold text-destructive">{loadError}</p>
              <p className="text-xs text-[#51424c]">Đã dừng sau {progress.attempt} lần thử, {elapsed} giây. Bạn có thể kiểm tra kết nối và tải lại.</p>
              <button
                type="button"
                onClick={() => void loadStudents()}
                className="tower-cta inline-flex items-center gap-1.5 px-3.5 py-2 rounded-[7px] text-xs font-bold cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Tải lại
              </button>
            </div>
          ) : students.length === 0 ? (
            <div className="text-center py-6 space-y-3">
              <p className="text-xs font-medium text-[#655b67]">
                Chưa có học viên nào trong lớp. Vui lòng nhờ giáo viên thêm học viên.
              </p>
              <button
                type="button"
                onClick={() => void loadStudents()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[7px] border border-[#d4b896] text-xs font-semibold text-[#754925] cursor-pointer"
              >
                <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                Kiểm tra lại
              </button>
            </div>
          ) : (
            <div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
              {students.map((st) => {
                const isEntering = loadingStudentId === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    disabled={Boolean(loadingStudentId)}
                    onClick={() => void handleSelectCharacter(st)}
                    className="group flex items-center gap-3 p-3 rounded-[9px] border border-[#e0d3c1] bg-[#f0e6d8] hover:border-[#a96b40] hover:bg-[#f5e6d0] active:translate-y-px disabled:opacity-70 text-left transition-colors cursor-pointer min-h-[72px]"
                  >
                    <div className="h-14 w-12 rounded-[7px] bg-[radial-gradient(#f2d2a5,#ddaf81)] border border-[#d4b896] flex items-center justify-center shrink-0 overflow-hidden">
                      {isEntering ? (
                        <Loader2 className="h-5 w-5 animate-spin text-[#754925]" />
                      ) : (
                        <PixelCharacter studentName={st.name} direction="down" scale={2} />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block font-bold text-sm text-[var(--tower-ink)] truncate">
                        {st.name}
                      </span>
                      <span className="block text-xs font-medium text-[#815332]">
                        {isEntering ? 'Đang vào sảnh...' : 'Chạm để vào'}
                      </span>
                    </div>
                  </button>
                );
              })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
