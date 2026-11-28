'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { loginWithBackend, Student } from '@/lib/local-store';
import { ShieldCheck, LogIn, GraduationCap, Lock, Eye, EyeOff, KeyRound } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const [role, setRole] = useState<'admin' | 'student' | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [teacherPassword, setTeacherPasswordInput] = useState('');
  const [studentPin, setStudentPin] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetch('/api/students?public=true', { cache: 'no-store' })
      .then(res => (res.ok ? res.json() : []))
      .then(data => {
        if (Array.isArray(data)) setStudents(data);
      })
      .catch(() => {});
  }, []);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacherPassword.trim()) {
      setErrorMsg('Vui lòng nhập mật khẩu Giáo viên');
      return;
    }
    try {
      setIsSubmitting(true);
      setErrorMsg('');
      await loginWithBackend({ role: 'admin', passwordOrPin: teacherPassword });
      router.push('/');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Mật khẩu Giáo viên không chính xác.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedStudent) return;
    if (!studentPin.trim()) {
      setErrorMsg('Vui lòng nhập mã PIN của bạn');
      return;
    }
    try {
      setIsSubmitting(true);
      setErrorMsg('');
      await loginWithBackend({
        role: 'student',
        studentId: selectedStudent.id,
        studentName: selectedStudent.name,
        passwordOrPin: studentPin,
      });
      router.push('/student');
    } catch (err: any) {
      setErrorMsg(err?.message || 'Mã PIN học viên không chính xác.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center fade-in">
      <div className="glass-strong rounded-3xl p-8 max-w-lg w-full border border-border/60 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-3xl translate-x-1/3 -translate-y-1/3"></div>
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-violet-500/10 rounded-full blur-3xl -translate-x-1/3 translate-y-1/3"></div>

        <div className="relative text-center mb-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-primary/20 text-primary mb-4 border border-primary/30 glow-primary">
            <LogIn className="h-8 w-8" />
          </div>
          <h1 className="text-3xl font-bold font-heading gradient-text">Me Eng Login</h1>
          <p className="text-muted-foreground mt-2 text-sm">Vui lòng chọn vai trò để đăng nhập hệ thống</p>
        </div>

        <div className="relative space-y-4">
          {!role ? (
            <>
              <button
                onClick={() => { setRole('admin'); setErrorMsg(''); setTeacherPasswordInput(''); }}
                className="w-full flex items-center justify-between p-5 rounded-2xl bg-secondary/30 hover:bg-secondary/60 border border-border/50 transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 group-hover:scale-110 transition-transform">
                    <ShieldCheck className="h-6 w-6" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-semibold text-lg text-foreground">Giáo Viên</h3>
                    <p className="text-xs text-muted-foreground">Quản lý lớp học, bài tập &amp; theo dõi tiến độ</p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => { setRole('student'); setSelectedStudent(null); setStudentPin(''); setErrorMsg(''); }}
                className="w-full flex items-center justify-between p-5 rounded-2xl bg-secondary/30 hover:bg-secondary/60 border border-border/50 transition-all group cursor-pointer"
              >
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform">
                    <GraduationCap className="h-6 w-6" />
                  </div>
                  <div className="text-left">
                    <h3 className="font-semibold text-lg text-foreground">Học Viên</h3>
                    <p className="text-xs text-muted-foreground">Làm bài tập và xem báo cáo cá nhân</p>
                  </div>
                </div>
              </button>
            </>
          ) : role === 'admin' ? (
            <form onSubmit={handleAdminLogin} className="fade-in stagger-1 space-y-4">
              <div className="text-center mb-2">
                <div className="w-12 h-12 mx-auto rounded-2xl bg-amber-500/10 text-amber-500 flex items-center justify-center mb-2 border border-amber-500/20">
                  <Lock className="h-6 w-6" />
                </div>
                <h3 className="font-bold text-lg text-foreground">Xác Thực Giáo Viên</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Nhập mật khẩu Giáo viên để tiếp tục</p>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs font-semibold text-center fade-in">
                  {errorMsg}
                </div>
              )}

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground">
                  <KeyRound className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={teacherPassword}
                  onChange={(e) => { setTeacherPasswordInput(e.target.value); setErrorMsg(''); }}
                  placeholder="Nhập mật khẩu Giáo viên..."
                  autoFocus
                  className="w-full pl-10 pr-10 py-3 rounded-xl bg-background/60 border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none text-base md:text-sm text-foreground transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/90 disabled:opacity-50 transition-all glow-primary cursor-pointer text-sm shadow-md active:scale-[0.98]"
              >
                {isSubmitting ? 'Đang xác thực...' : 'Vào Dashboard Giáo Viên'}
              </button>
              <button
                type="button"
                onClick={() => { setRole(null); setErrorMsg(''); }}
                className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors py-1 cursor-pointer"
              >
                Quay lại
              </button>
            </form>
          ) : !selectedStudent ? (
            <div className="fade-in stagger-1 space-y-4">
              <p className="text-sm text-center text-muted-foreground mb-4">Chọn tên của bạn</p>
              {students.length === 0 ? (
                <p className="text-xs text-center text-muted-foreground py-4">Đang tải danh sách học viên...</p>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {students.map(st => (
                    <button
                      key={st.id}
                      onClick={() => { setSelectedStudent(st); setStudentPin(''); setErrorMsg(''); }}
                      className="flex flex-col items-center gap-2 p-4 rounded-2xl border border-border/50 bg-secondary/30 hover:bg-secondary/60 transition-all group cursor-pointer"
                    >
                      <div
                        className="w-12 h-12 rounded-xl flex items-center justify-center text-lg font-bold border group-hover:scale-110 transition-transform"
                        style={{ backgroundColor: `${st.color}20`, color: st.color, borderColor: `${st.color}50` }}
                      >
                        {st.avatar}
                      </div>
                      <span className="font-semibold text-sm text-foreground">{st.name}</span>
                    </button>
                  ))}
                </div>
              )}
              <div className="pt-2">
                <button onClick={() => setRole(null)} className="w-full text-sm text-muted-foreground hover:text-foreground transition-colors mt-2 cursor-pointer">
                  Quay lại
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleStudentLogin} className="fade-in stagger-1 space-y-4">
              <div className="text-center mb-2">
                <div
                  className="w-12 h-12 mx-auto rounded-2xl flex items-center justify-center text-lg font-bold mb-2 border"
                  style={{ backgroundColor: `${selectedStudent.color}20`, color: selectedStudent.color, borderColor: `${selectedStudent.color}50` }}
                >
                  {selectedStudent.avatar}
                </div>
                <h3 className="font-bold text-lg text-foreground">Xin chào, {selectedStudent.name}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Nhập mã PIN học viên để vào lớp (mặc định: 1234)</p>
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-500 text-xs font-semibold text-center fade-in">
                  {errorMsg}
                </div>
              )}

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-muted-foreground">
                  <KeyRound className="h-4 w-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  inputMode="numeric"
                  value={studentPin}
                  onChange={(e) => { setStudentPin(e.target.value); setErrorMsg(''); }}
                  placeholder="Nhập mã PIN..."
                  autoFocus
                  className="w-full pl-10 pr-10 py-3 rounded-xl bg-background/60 border border-border focus:border-primary focus:ring-1 focus:ring-primary outline-none text-base md:text-sm text-foreground transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 rounded-xl bg-primary text-primary-foreground font-bold hover:bg-primary/90 disabled:opacity-50 transition-all glow-primary cursor-pointer text-sm shadow-md active:scale-[0.98]"
              >
                {isSubmitting ? 'Đang đăng nhập...' : 'Vào Góc Học Tập'}
              </button>
              <button
                type="button"
                onClick={() => { setSelectedStudent(null); setErrorMsg(''); }}
                className="w-full text-xs text-muted-foreground hover:text-foreground transition-colors py-1 cursor-pointer"
              >
                Chọn học viên khác
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
