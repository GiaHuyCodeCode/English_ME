'use client';

import { displayInitials } from '@/lib/mascot-identity';
import Link from 'next/link';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { getPracticeAvailability, NEEDS_NETWORK_LABEL } from '@/lib/offline';
import {
  ArrowRight,
  BookOpen,
  Clock,
  FileText,
  Headphones,
  Layers,
  ListChecks,
  MessageCircle,
  Mic,
  PenTool,
  RefreshCw,
} from 'lucide-react';
import type { Assignment, AssignmentClassProgress, LessonKind } from '@/lib/types';
import {
  countAssignmentItems,
  estimateDurationMinutes,
  getDueDateBadge,
  getGameTemplate,
  getMissionStatus,
  getMissionStatusLabel,
  getQuestHref,
  type DueDateBadgeTone,
  type MissionStatus,
} from '@/lib/quest-map';
import { cn } from '@/lib/utils';
import { lessonKind } from '@/lib/writing-grade';
import styles from './QuestLobby.module.css';

export function MissionRoomIcon({ type, className }: { type: LessonKind; className?: string }) {
  const props = { className: cn('h-4 w-4 shrink-0', className), 'aria-hidden': true as const };
  switch (type) {
    case 'multiple_choice':
      return <ListChecks {...props} />;
    case 'vocab_context':
      return <BookOpen {...props} />;
    case 'rewrite_vocab':
      return <PenTool {...props} />;
    case 'vocabulary':
      return <Layers {...props} />;
    case 'repetition':
      return <RefreshCw {...props} />;
    case 'grammar':
      return <FileText {...props} />;
    case 'dictation':
      return <Headphones {...props} />;
    case 'shadowing':
      return <Mic {...props} />;
    case 'free_speaking':
      return <MessageCircle {...props} />;
    default:
      return <BookOpen {...props} />;
  }
}

export const DUE_TONE_CLASSES: Record<DueDateBadgeTone, string> = {
  overdue: styles.badgeOverdue,
  today: styles.badgeToday,
  upcoming: styles.badgeUpcoming,
  assigned: styles.badgeAssigned,
};

export const STATUS_TONE_CLASSES: Record<MissionStatus, string> = {
  new: styles.statusNew,
  in_progress: styles.statusInProgress,
  done: styles.statusDone,
};

export function MissionClassProgressRow({
  progress,
  fallbackTotalStudents = 0,
}: {
  progress?: AssignmentClassProgress;
  fallbackTotalStudents?: number;
}) {
  const completedCount = progress?.completedCount ?? 0;
  const totalStudents = progress?.totalStudents ?? fallbackTotalStudents;
  const completedStudents = progress?.completedStudents ?? [];
  const visibleStudents = completedStudents.slice(0, 5);
  const extraCount = Math.max(0, completedStudents.length - 5);

  return (
    <div className={styles.classProgressRow}>
      <span className={styles.classProgressText}>
        {completedCount}/{totalStudents} bạn đã xong
      </span>
      {visibleStudents.length > 0 && (
        <div className={styles.avatarStack} aria-label="Các bạn đã hoàn thành">
          {visibleStudents.map((st) => (
            <span
              key={st.studentId}
              className={styles.miniAvatar}
              style={{ borderColor: st.color || '#a57b60' }}
              title={st.name}
            >
              {displayInitials(st.avatar, st.name)}
            </span>
          ))}
          {extraCount > 0 && (
            <span className={styles.miniAvatarExtra} title={`Và ${extraCount} bạn khác`}>
              +{extraCount}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export interface MissionCardProps {
  assignment: Assignment;
  hasSubmission: boolean;
  hasDraft: boolean;
  score?: number | null;
  classProgress?: AssignmentClassProgress;
  totalStudents?: number;
  /** Open the finished assignment in practice mode (does not overwrite the submitted score). */
  practice?: boolean;
  /** Called before a quest link navigates; may preventDefault (e.g. to show the battle setup sheet). */
  onStart?: (event: React.MouseEvent<HTMLElement>, href: string) => void;
}

export function MissionCard({
  assignment,
  hasSubmission,
  hasDraft,
  score,
  classProgress,
  totalStudents = 0,
  practice = false,
  onStart,
}: MissionCardProps) {
  const online = useOnlineStatus();
  const locked = getPracticeAvailability(assignment.type, online) === 'needs-network';
  const kind = lessonKind(assignment);
  const room = getGameTemplate(kind);
  const { label: itemLabel } = countAssignmentItems(assignment);
  const minutes = estimateDurationMinutes(assignment);
  const dueBadge = getDueDateBadge(assignment);
  const status = getMissionStatus(hasSubmission, hasDraft);
  const statusLabel = getMissionStatusLabel(status);
  const href = practice ? `${getQuestHref(assignment)}?practice=true` : getQuestHref(assignment);

  const ctaLabel = practice
    ? 'Luyện lại'
    : status === 'done' ? 'Xem lại' : status === 'in_progress' ? 'Tiếp tục làm' : 'Bắt đầu ngay';

  return (
    <article className={styles.missionCard}>
      <div className={styles.missionCardTop}>
        <span className={styles.roomTag}>
          <MissionRoomIcon type={kind} />
          <span>{room.label}</span>
        </span>
        <span className={cn(styles.statusPill, STATUS_TONE_CLASSES[status])}>
          {statusLabel}
          {status === 'done' && typeof score === 'number' ? ` · ${score}đ` : ''}
        </span>
      </div>

      <h3 className={styles.missionTitle}>{assignment.title}</h3>

      <div className={styles.missionMeta}>
        <span className={styles.missionDuration}>
          <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {itemLabel} · ~{minutes} phút
        </span>
        <span className={cn(styles.duePill, DUE_TONE_CLASSES[dueBadge.tone])}>
          {dueBadge.label}
        </span>
      </div>

      <div className={styles.missionCardFooter}>
        <MissionClassProgressRow progress={classProgress} fallbackTotalStudents={totalStudents} />
        {locked ? (
          <span className={styles.missionCardCta} aria-disabled="true" style={{ opacity: 0.6, cursor: 'not-allowed' }}>
            <span>{NEEDS_NETWORK_LABEL}</span>
          </span>
        ) : (
          <Link href={href} className={styles.missionCardCta} onClick={(e) => onStart?.(e, href)}>
            <span>{ctaLabel}</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </Link>
        )}
      </div>
    </article>
  );
}
