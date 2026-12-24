import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function parseCustomDate(dateOrStr?: Date | string | null): Date {
  if (!dateOrStr) return new Date();
  if (dateOrStr instanceof Date) {
    if (isNaN(dateOrStr.getTime())) return new Date();
    if (dateOrStr.getFullYear() < 2000 && dateOrStr.getFullYear() >= 1900) {
      const fixed = new Date(dateOrStr);
      fixed.setFullYear(fixed.getFullYear() + 100);
      return fixed;
    }
    return dateOrStr;
  }

  const str = String(dateOrStr).trim();
  if (!str) return new Date();

  // 1. Chuỗi số liền DDMMYYYY (8 chữ số, ví dụ 07082026) hoặc DDMMYY (6 chữ số, ví dụ 070826)
  if (/^\d{8}$/.test(str)) {
    const day = parseInt(str.substring(0, 2), 10);
    const month = parseInt(str.substring(2, 4), 10) - 1;
    const year = parseInt(str.substring(4, 8), 10);
    const d = new Date(year, month, day, 12, 0, 0, 0);
    if (!isNaN(d.getTime())) return d;
  }
  if (/^\d{6}$/.test(str)) {
    const day = parseInt(str.substring(0, 2), 10);
    const month = parseInt(str.substring(2, 4), 10) - 1;
    const year = parseInt(str.substring(4, 6), 10) + 2000;
    const d = new Date(year, month, day, 12, 0, 0, 0);
    if (!isNaN(d.getTime())) return d;
  }

  // 2. Tiêu chuẩn ISO hoặc YYYY-MM-DD hoặc YYYY/MM/DD (Ví dụ: 2026-08-05T00:00:00Z hoặc 2026-08-05)
  if (/^\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2}/.test(str)) {
    // Nếu chỉ là YYYY-MM-DD (10 ký tự), parse theo local time để không bị lùi giờ do UTC offset
    if (/^\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2}$/.test(str)) {
      const parts = str.split(/[\/\-]/);
      const year = parseInt(parts[0], 10);
      const month = parseInt(parts[1], 10) - 1;
      const day = parseInt(parts[2], 10);
      const d = new Date(year, month, day, 12, 0, 0, 0);
      if (!isNaN(d.getTime())) return d;
    }

    const d = new Date(str);
    if (!isNaN(d.getTime())) {
      if (d.getFullYear() < 2000 && d.getFullYear() >= 1900) {
        d.setFullYear(d.getFullYear() + 100);
      }
      return d;
    }
  }

  // 3. Kiểm tra nếu chuỗi có dạng DD/MM/YYYY, DD-MM-YYYY, DD.MM.YYYY hoặc MM/DD/YYYY
  const slashMatch = str.match(/^(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](\d{2,4})(?:\s+(.*))?$/);
  if (slashMatch) {
    let p1 = parseInt(slashMatch[1], 10);
    let p2 = parseInt(slashMatch[2], 10);
    let year = parseInt(slashMatch[3], 10);
    if (year < 100) year += 2000;

    let day = p1;
    let month = p2 - 1;

    // Nếu p2 > 12 và p1 <= 12 => Dạng MM/DD/YYYY legacy (p1 là Tháng, p2 là Ngày)
    if (p2 > 12 && p1 <= 12) {
      month = p1 - 1;
      day = p2;
    }

    const timeStr = slashMatch[4];
    if (timeStr) {
      const timeParts = timeStr.split(/[:\s\-]+/);
      const hours = parseInt(timeParts[0] || '0', 10);
      const minutes = parseInt(timeParts[1] || '0', 10);
      const seconds = parseInt(timeParts[2] || '0', 10);
      const d = new Date(year, month, day, hours, minutes, seconds);
      if (!isNaN(d.getTime())) return d;
    }

    const d = new Date(year, month, day, 12, 0, 0, 0);
    if (year < 100) d.setFullYear(year);
    if (!isNaN(d.getTime())) return d;
  }

  // 4. Fallback tiêu chuẩn JS Date
  const d = new Date(str);
  if (!isNaN(d.getTime())) {
    if (d.getFullYear() < 2000 && d.getFullYear() >= 1900) {
      d.setFullYear(d.getFullYear() + 100);
    }
    return d;
  }
  return new Date();
}

export function toLocalDateString(dateOrStr: Date | string = new Date()): string {
  const date = parseCustomDate(dateOrStr);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function formatDDMMYYYY(dateOrStr?: Date | string | null): string {
  if (!dateOrStr) return '';
  const date = parseCustomDate(dateOrStr);
  if (isNaN(date.getTime())) return '';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

export function formatDDMMYYYYHHMM(dateOrStr?: Date | string | null): string {
  if (!dateOrStr) return '';
  const date = parseCustomDate(dateOrStr);
  if (isNaN(date.getTime())) return '';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes} - ${day}/${month}/${year}`;
}

export function toLocal2359ISOString(dateOrStr: Date | string = new Date()): string {
  const safeDate = parseCustomDate(dateOrStr);
  const d = new Date(
    safeDate.getFullYear(),
    safeDate.getMonth(),
    safeDate.getDate(),
    23,
    59,
    59
  );
  return d.toISOString();
}
export function generateUUID(): string {
  if (typeof window !== 'undefined' && typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  // RFC4122 v4 compliant uuid generator
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

export function getAssignmentTypeLabel(type?: string): string {
  switch (type?.toLowerCase()) {
    case 'repetition':
      return 'Ôn từ đến hạn';
    case 'vocabulary':
      return 'Học Từ Vựng';
    case 'vocab_context':
      return 'Từ Vựng Ngữ Cảnh';
    case 'dictation':
      return 'Nghe Chép (Dictation)';
    case 'shadowing':
      return 'Luyện Nói (Shadowing)';
    case 'free_speaking':
      return 'Nói tự do';
    case 'grammar_lesson':
      return 'Ngữ pháp';
    case 'multiple_choice':
      return 'Trắc Nghiệm (Quiz)';
    case 'grammar':
      return 'Tài Liệu Ngữ Pháp';
    default:
      return 'Bài Tập';
  }
}

export function getAssignmentBadgeStyle(type?: string): string {
  switch (type?.toLowerCase()) {
    case 'repetition':
      return 'bg-primary/12 text-primary border-primary/30';
    case 'vocabulary':
    case 'vocab_context':
      return 'bg-surface-elevated text-foreground border-border-strong';
    case 'dictation':
      return 'bg-primary/10 text-primary border-primary/25';
    case 'shadowing':
    case 'free_speaking':
      return 'bg-success/12 text-success border-success/30';
    case 'multiple_choice':
    case 'grammar_lesson':
      return 'bg-warning/12 text-warning border-warning/30';
    case 'grammar':
      return 'bg-surface-elevated text-secondary-foreground border-border';
    default:
      return 'bg-surface-elevated text-secondary-foreground border-border';
  }
}

