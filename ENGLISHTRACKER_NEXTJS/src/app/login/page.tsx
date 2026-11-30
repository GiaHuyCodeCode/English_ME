'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ShieldAlert, Loader2 } from 'lucide-react';
import { loginWithBackend, Student } from '@/lib/local-store';
import { playVictorySfx } from '@/lib/game-sfx';
import { PixelCharacter } from '@/components/pixel/PixelCharacter';

export default function StudentLoginPage() {
  const router = useRouter();
  const [students, setStudents] = useState<Student[]>([]);
  const [loadingStudentId, setLoadingStudentId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetch('/api/students?public=true', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        if (Array.isArray(data)) setStudents(data);
      })
      .catch(() => {});
  }, []);

  const handleSelectCharacter = async (st: Student) => {
    if (loadingStudentId) return;
    try {
      setLoadingStudentId(st.id);
      setErrorMsg('');
      await loginWithBackend({
        role: 'student',
        studentId: st.id,
        studentName: st.name,
        passwordOrPin: '',
      });
      playVictorySfx();
      router.push('/');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Không thể vào tài khoản học viên này.');
      setLoadingStudentId(null);
    }
  };

  return (
    <div className="relative min-h-[100dvh] flex flex-col items-center justify-center p-4 overflow-hidden">
      <div className="relative z-10 w-full max-w-lg space-y-6">
        {/* Tháp IELTS Night Header */}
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
            <span className="tower-kicker-gem" aria-hidden="true" /> Tháp học tập 2D
          </p>
          <h1 className="tower-heading text-3xl text-[var(--tower-text)]">ME ENGLISH</h1>
          <p className="tower-info text-sm">
            Chọn nhân vật chibi của bạn để bước vào bản đồ tháp học tập.
          </p>
        </div>

        {/* Character Picker Paper Card */}
        <div className="tower-paper p-6 space-y-4">
          <div className="pb-3 border-b border-[#e0d3c1]">
            <h2 className="text-lg font-bold text-[var(--tower-ink)]">Chọn nhân vật học viên</h2>
            <p className="text-xs text-[#655b67] mt-0.5">
              Chạm vào nhân vật của bạn để vào thẳng bản đồ bài học
            </p>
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

          {students.length === 0 ? (
            <p className="text-xs text-center font-medium text-[#655b67] py-8">
              Đang tải danh sách nhân vật...
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[420px] overflow-y-auto pr-1">
              {students.map((st) => {
                const isEntering = loadingStudentId === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    disabled={Boolean(loadingStudentId)}
                    onClick={() => handleSelectCharacter(st)}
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
                        {isEntering ? 'Đang vào tháp...' : 'Chạm để vào'}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
