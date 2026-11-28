'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Compass, ShieldAlert, Sparkles, Loader2 } from 'lucide-react';
import { loginWithBackend, Student } from '@/lib/local-store';
import { playVictorySfx } from '@/lib/game-sfx';
import { BrandMark } from '@/components/ui/BrandMark';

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
    <div className="relative min-h-[100dvh] flex flex-col items-center justify-center p-4 overflow-hidden bg-gradient-to-b from-[#1e3a8a] via-[#1d4ed8] to-[#0f766e]">
      {/* 2D Vector Cartoon Decorative Clouds & Hills */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <div className="absolute top-10 left-[8%] w-36 h-12 rounded-full bg-white/15 blur-[1px]" />
        <div className="absolute top-20 right-[10%] w-44 h-14 rounded-full bg-white/15 blur-[1px]" />
        <div className="absolute -bottom-24 -left-16 w-[420px] h-[220px] rounded-[100%] bg-[#10b981]/30 border-t-4 border-[#34d399]/40" />
        <div className="absolute -bottom-28 -right-20 w-[460px] h-[240px] rounded-[100%] bg-[#059669]/35 border-t-4 border-[#6ee7b7]/35" />
      </div>

      <div className="relative z-10 w-full max-w-lg space-y-6">
        {/* 2D Adventure Header */}
        <div className="flex flex-col items-center text-center gap-3">
          <div className="relative">
            <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-amber-300 to-orange-500 p-1 shadow-[0_6px_0_#b45309] flex items-center justify-center">
              <div className="h-full w-full rounded-xl bg-[#0f172a]/90 flex items-center justify-center">
                <BrandMark size={38} />
              </div>
            </div>
            <span className="absolute -top-2 -right-2 h-7 w-7 rounded-full bg-emerald-400 border-2 border-white flex items-center justify-center text-[#064e3b] shadow">
              <Compass className="h-4 w-4" />
            </span>
          </div>
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/25 text-amber-200 text-xs font-bold tracking-wide mb-2">
              <Sparkles className="h-3.5 w-3.5" />
              <span>2D QUEST WORLD</span>
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-white drop-shadow-sm">ME ENGLISH</h1>
            <p className="text-sm text-sky-100/90 mt-1">
              Chọn nhân vật của bạn để bắt đầu ngay bản đồ phiêu lưu!
            </p>
          </div>
        </div>

        {/* 2D Character Picker Card */}
        <div className="rounded-3xl bg-[#fefce8] text-slate-900 border-4 border-amber-400 shadow-[0_10px_0_#b45309,0_20px_40px_rgba(0,0,0,0.35)] p-6 space-y-4">
          <div className="pb-3 border-b-2 border-amber-200/80">
            <h2 className="text-lg font-extrabold text-slate-800">Chọn nhân vật học viên</h2>
            <p className="text-xs font-medium text-slate-500 mt-0.5">
              Chạm vào tên của bạn để vào thẳng bản đồ bài học
            </p>
          </div>

          {errorMsg && (
            <div
              role="alert"
              className="px-3.5 py-2.5 rounded-xl bg-rose-100 border-2 border-rose-300 text-rose-700 text-xs font-bold flex items-center gap-2"
            >
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {students.length === 0 ? (
            <p className="text-xs text-center font-medium text-slate-500 py-8">
              Đang tải danh sách nhân vật...
            </p>
          ) : (
            <div className="grid grid-cols-2 gap-3 max-h-[380px] overflow-y-auto pr-1">
              {students.map((st) => {
                const isEntering = loadingStudentId === st.id;
                return (
                  <button
                    key={st.id}
                    type="button"
                    disabled={Boolean(loadingStudentId)}
                    onClick={() => handleSelectCharacter(st)}
                    className="group flex items-center gap-3 p-3.5 rounded-2xl border-2 border-slate-200 bg-white hover:border-sky-400 hover:bg-sky-50 active:translate-y-0.5 shadow-[0_4px_0_#cbd5e1] hover:shadow-[0_4px_0_#38bdf8] disabled:opacity-70 text-left transition-all cursor-pointer min-h-[64px]"
                  >
                    <div
                      className="h-11 w-11 rounded-xl flex items-center justify-center text-xs font-extrabold border-2 shrink-0 shadow-sm"
                      style={{
                        backgroundColor: `${st.color}22`,
                        color: st.color,
                        borderColor: st.color,
                      }}
                    >
                      {isEntering ? <Loader2 className="h-5 w-5 animate-spin" /> : st.avatar}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block font-extrabold text-sm text-slate-800 truncate">{st.name}</span>
                      <span className="block text-[11px] font-semibold text-sky-600">
                        {isEntering ? 'Đang vào bản đồ...' : 'Chạm để vào'}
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
