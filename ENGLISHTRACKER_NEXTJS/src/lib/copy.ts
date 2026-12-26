import type { LessonKind } from "./types";

export const ASSIGNMENT_TYPE_LABELS: Record<LessonKind, string> = {
  vocabulary: "Từ vựng",
  multiple_choice: "Trắc nghiệm",
  vocab_context: "Từ vựng ngữ cảnh",
  rewrite_vocab: "Luyện viết",
  free_speaking: "Nói tự do",
  grammar_lesson: "Ngữ pháp",
  dictation: "Nghe chép (Dictation)",
  shadowing: "Luyện nói (Shadowing)",
  grammar: "Tài liệu ngữ pháp",
  repetition: "Ôn từ đến hạn",
};

export function getTypeLabel(type: LessonKind | string): string {
  return ASSIGNMENT_TYPE_LABELS[type as LessonKind] || type;
}

export interface ScoreVerdict {
  label: string;
  tone: "success" | "accent" | "warning" | "danger";
}

export function getScoreVerdict(score: number): ScoreVerdict {
  if (score >= 90) return { label: "Xuất sắc", tone: "success" };
  if (score >= 70) return { label: "Đạt yêu cầu", tone: "accent" };
  if (score >= 50) return { label: "Cần củng cố", tone: "warning" };
  return { label: "Cần ôn tập lại", tone: "danger" };
}

export function formatDurationCompact(ms?: number): string {
  if (!ms || ms <= 0) return "—";
  const totalSec = Math.round(ms / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  if (mins === 0) return `${secs} giây`;
  return `${mins} phút ${secs.toString().padStart(2, "0")} giây`;
}

/** What a capped self-review says about the words left for later; '' when this batch is all of them. */
export function reviewBacklogNote(remaining: number | undefined) {
  return remaining ? `Còn ${remaining} từ nữa, ôn tiếp ở đợt sau.` : '';
}
