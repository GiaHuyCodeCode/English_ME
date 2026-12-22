'use client';

import { useState } from 'react';
import { Lock, RefreshCw, UserPlus, Trash2, KeyRound, ShieldAlert, Check, MoreHorizontal } from 'lucide-react';
import {
  clearAllDataAsync,
  clearAllLocalAssignments,
  createStudent,
  changeTeacherPasswordAsync,
  setTeacherAuthenticated,
  getStudentAvatar,
  getStudentColors,
} from '@/lib/local-store';
import { toLocalDateString } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Field, Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { MascotBadge } from '@/components/ui/MascotBadge';

export function ScoreBadge({ score }: { score: number }) {
  const variant = score >= 80 ? 'success' : score >= 50 ? 'warning' : 'danger';
  return <Badge variant={variant}>{score}đ</Badge>;
}

export function StudentAvatar({ name, size = 'md' }: { name: string; size?: 'sm' | 'md' }) {
  const { hex } = getStudentColors(name);
  const sizeClass = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';
  return (
    <div
      title={name}
      style={{ borderColor: hex }}
      className={`${sizeClass} bg-surface-elevated border-2 rounded-md flex items-center justify-center shrink-0`}
    >
      <MascotBadge name={name} size={size === 'sm' ? 22 : 28} />
    </div>
  );
}

interface TeacherHeaderProps {
  title: string;
  description: string;
  isSyncing: boolean;
  isRefreshing: boolean;
  setIsSyncing: (v: boolean) => void;
  refreshData: () => Promise<void>;
  onLock: () => void;
  selectedDate?: string;
  onDateChange?: (date: string) => void;
  extraActions?: React.ReactNode;
}

export function TeacherHeader({
  title,
  description,
  isSyncing,
  isRefreshing,
  setIsSyncing,
  refreshData,
  onLock,
  selectedDate,
  onDateChange,
  extraActions,
}: TeacherHeaderProps) {
  const [changePassOpen, setChangePassOpen] = useState(false);
  const [addStudentOpen, setAddStudentOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);

  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passMsg, setPassMsg] = useState<{ type: 'error' | 'success'; text: string } | null>(null);

  const [studentName, setStudentName] = useState('');
  const [studentSrsMode, setStudentSrsMode] = useState<'class' | 'personal'>('class');

  const handleChangePass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!oldPass.trim()) {
      setPassMsg({ type: 'error', text: 'Vui lòng nhập mật khẩu hiện tại.' });
      return;
    }
    if (newPass.length < 4) {
      setPassMsg({ type: 'error', text: 'Mật khẩu mới cần ít nhất 4 ký tự.' });
      return;
    }
    if (newPass !== confirmPass) {
      setPassMsg({ type: 'error', text: 'Mật khẩu xác nhận không khớp.' });
      return;
    }
    try {
      await changeTeacherPasswordAsync(oldPass, newPass);
      setPassMsg({ type: 'success', text: 'Đã cập nhật mật khẩu Giáo viên.' });
      setTimeout(() => {
        setChangePassOpen(false);
        setOldPass('');
        setNewPass('');
        setConfirmPass('');
        setPassMsg(null);
      }, 1000);
    } catch (err: any) {
      setPassMsg({ type: 'error', text: err?.message || 'Mật khẩu hiện tại không đúng.' });
    }
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentName.trim()) {
      alert('Vui lòng nhập tên học viên.');
      return;
    }
    try {
      await createStudent(studentName.trim(), undefined, studentSrsMode);
      setAddStudentOpen(false);
      setStudentName('');
      setStudentSrsMode('class');
      await refreshData();
    } catch (err: any) {
      alert(err?.message || 'Không thể thêm học viên.');
    }
  };

  const handleClearAllData = async () => {
    const teacherPassword = window.prompt(
      'CẢNH BÁO: Xóa toàn bộ bài tập, bài nộp và điểm số!\nNhập mật khẩu Giáo viên để xác nhận:'
    );
    if (!teacherPassword) return;
    setIsSyncing(true);
    try {
      await clearAllDataAsync(teacherPassword);
      await refreshData();
      alert('Đã xóa toàn bộ dữ liệu học tập.');
    } catch (err: any) {
      alert(err?.message || 'Không thể xóa dữ liệu. Kiểm tra lại mật khẩu Giáo viên.');
    } finally {
      setIsSyncing(false);
    }
  };

  const handleResetAndSync = async () => {
    if (!window.confirm('Xóa bộ nhớ đệm cục bộ và tải lại toàn bộ dữ liệu từ máy chủ?')) return;
    setIsSyncing(true);
    try {
      clearAllLocalAssignments();
      await refreshData();
    } finally {
      setIsSyncing(false);
    }
  };

  return (
    <>
      <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-border">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground">{title}</h1>
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectedDate !== undefined && onDateChange && (
            <div className="flex items-center gap-2">
              <label htmlFor="teacher-date-filter" className="text-xs text-muted-foreground">
                Ngày:
              </label>
              <Input
                id="teacher-date-filter"
                type="date"
                value={selectedDate}
                max={toLocalDateString()}
                onChange={(e) => onDateChange(e.target.value || toLocalDateString())}
                className="w-auto h-9 text-xs font-mono"
              />
            </div>
          )}

          {extraActions}

          <Button
            variant="secondary"
            size="sm"
            loading={isSyncing || isRefreshing}
            onClick={async () => {
              setIsSyncing(true);
              try {
                await refreshData();
              } finally {
                setIsSyncing(false);
              }
            }}
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Đồng bộ
          </Button>

          <Button variant="secondary" size="sm" onClick={() => setAddStudentOpen(true)}>
            <UserPlus className="h-3.5 w-3.5" />
            Thêm học viên
          </Button>

          <div className="relative">
            <Button
              variant="outline"
              size="icon-sm"
              aria-label="Tùy chọn quản trị"
              aria-expanded={moreOpen}
              onClick={() => setMoreOpen((v) => !v)}
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>

            {moreOpen && (
              <div
                className="absolute right-0 mt-1.5 w-52 rounded-md bg-popover border border-border-strong shadow-dropdown p-1.5 z-30 space-y-0.5"
                onMouseLeave={() => setMoreOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    setChangePassOpen(true);
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-sm text-xs text-foreground hover:bg-surface-elevated cursor-pointer text-left"
                >
                  <KeyRound className="h-3.5 w-3.5 text-muted-foreground" />
                  Đổi mật khẩu Giáo viên
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    setTeacherAuthenticated(false);
                    onLock();
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-sm text-xs text-foreground hover:bg-surface-elevated cursor-pointer text-left"
                >
                  <Lock className="h-3.5 w-3.5 text-muted-foreground" />
                  Khóa bảng điều khiển
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    handleResetAndSync();
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-sm text-xs text-foreground hover:bg-surface-elevated cursor-pointer text-left"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-muted-foreground" />
                  Làm mới cache & đồng bộ
                </button>
                <div className="my-1 border-t border-border" />
                <button
                  type="button"
                  onClick={() => {
                    setMoreOpen(false);
                    handleClearAllData();
                  }}
                  className="w-full flex items-center gap-2 px-2.5 py-2 rounded-sm text-xs text-destructive hover:bg-destructive/12 cursor-pointer text-left"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Xóa toàn bộ dữ liệu
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      <Dialog
        open={changePassOpen}
        onClose={() => setChangePassOpen(false)}
        title="Đổi mật khẩu Giáo viên"
        description="Cập nhật mật khẩu dùng để mở khóa khu vực quản trị."
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleChangePass} className="space-y-4">
          {passMsg && (
            <div
              role="alert"
              className={`px-3 py-2 rounded-md text-xs font-medium flex items-center gap-2 border ${
                passMsg.type === 'error'
                  ? 'bg-destructive/12 border-destructive/30 text-destructive'
                  : 'bg-success/12 border-success/30 text-success'
              }`}
            >
              {passMsg.type === 'error' ? <ShieldAlert className="h-4 w-4" /> : <Check className="h-4 w-4" />}
              <span>{passMsg.text}</span>
            </div>
          )}
          <Field label="Mật khẩu hiện tại" htmlFor="old-teacher-pass">
            <Input
              id="old-teacher-pass"
              type="password"
              value={oldPass}
              onChange={(e) => {
                setOldPass(e.target.value);
                setPassMsg(null);
              }}
              placeholder="Nhập mật khẩu hiện tại..."
            />
          </Field>
          <Field label="Mật khẩu mới" htmlFor="new-teacher-pass">
            <Input
              id="new-teacher-pass"
              type="password"
              value={newPass}
              onChange={(e) => {
                setNewPass(e.target.value);
                setPassMsg(null);
              }}
              placeholder="Tối thiểu 4 ký tự..."
            />
          </Field>
          <Field label="Xác nhận mật khẩu mới" htmlFor="confirm-teacher-pass">
            <Input
              id="confirm-teacher-pass"
              type="password"
              value={confirmPass}
              onChange={(e) => {
                setConfirmPass(e.target.value);
                setPassMsg(null);
              }}
              placeholder="Nhập lại mật khẩu mới..."
            />
          </Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setChangePassOpen(false)}>
              Hủy
            </Button>
            <Button type="submit" size="sm">
              Cập nhật mật khẩu
            </Button>
          </div>
        </form>
      </Dialog>

      <Dialog
        open={addStudentOpen}
        onClose={() => setAddStudentOpen(false)}
        title="Thêm học viên mới"
        description="Học viên mới sẽ xuất hiện trong danh sách đăng nhập và bảng theo dõi."
        maxWidthClass="max-w-sm"
      >
        <form onSubmit={handleAddStudent} className="space-y-4">
          <Field label="Tên học viên" htmlFor="new-student-name">
            <Input
              id="new-student-name"
              type="text"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Ví dụ: Minh Anh"
              autoFocus
            />
          </Field>
          <fieldset className="space-y-2">
            <legend className="mb-1 text-sm font-medium">Cách ôn tập SRS</legend>
            {([
              ['class', 'Theo lớp', 'Ôn theo lịch chung của lớp (bài ôn hằng ngày do giáo viên phát hành).'],
              ['personal', 'Lộ trình cá nhân (học viên mới)', 'Chỉ nhận bài từ ngày vào lớp, bài cũ giao dần dạng bài bù; bài ôn SR theo ngày em thật sự học.'],
            ] as const).map(([value, label, hint]) => (
              <label key={value} className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-lg border border-border p-3">
                <input type="radio" name="new-student-srs" className="mt-1" checked={studentSrsMode === value} onChange={() => setStudentSrsMode(value)} />
                <span>
                  <span className="block text-sm font-semibold">{label}</span>
                  <span className="block text-xs text-muted-foreground">{hint}</span>
                </span>
              </label>
            ))}
          </fieldset>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setAddStudentOpen(false)}>
              Hủy
            </Button>
            <Button type="submit" size="sm">
              Thêm học viên
            </Button>
          </div>
        </form>
      </Dialog>
    </>
  );
}
