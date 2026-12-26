'use client';

import Link from 'next/link';
import { ArrowRight, Clock, Sparkles } from 'lucide-react';
import type { Assignment, AssignmentClassProgress } from '@/lib/types';
import {
  countAssignmentItems,
  estimateDurationMinutes,
  getDueDateBadge,
  getGameTemplate,
  getMissionStatus,
  getMissionStatusLabel,
  getQuestHref,
} from '@/lib/quest-map';
import { cn } from '@/lib/utils';
import { lessonKind } from '@/lib/writing-grade';
import {
  DUE_TONE_CLASSES,
  MissionClassProgressRow,
  MissionRoomIcon,
  STATUS_TONE_CLASSES,
} from './MissionCard';
import styles from './QuestLobby.module.css';

export interface NextMissionHeroCardProps {
  assignment: Assignment;
  hasDraft: boolean;
  classProgress?: AssignmentClassProgress;
  totalStudents?: number;
  kicker?: string;
  /** Called before the quest link navigates; may preventDefault (e.g. to show the battle setup sheet). */
  onStart?: (event: React.MouseEvent<HTMLElement>, href: string) => void;
}

export function NextMissionHeroCard({
  assignment,
  hasDraft,
  classProgress,
  totalStudents = 0,
  kicker = 'Nhiệm vụ tiếp theo',
  onStart,
}: NextMissionHeroCardProps) {
  const kind = lessonKind(assignment);
  const room = getGameTemplate(kind);
  const { label: itemLabel } = countAssignmentItems(assignment);
  const minutes = estimateDurationMinutes(assignment);
  const dueBadge = getDueDateBadge(assignment);
  const status = getMissionStatus(false, hasDraft);
  const statusLabel = getMissionStatusLabel(status);
  const href = getQuestHref(assignment);
  const ctaLabel = status === 'in_progress' ? 'Tiếp tục làm' : 'Bắt đầu ngay';

  return (
    <section className={styles.heroMission} aria-label={kicker}>
      <div className={styles.heroHeader}>
        <span className={styles.heroKicker}>
          <Sparkles className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {kicker}
        </span>
        <div className={styles.heroBadges}>
          <span className={cn(styles.duePill, DUE_TONE_CLASSES[dueBadge.tone])}>
            {dueBadge.label}
          </span>
          <span className={cn(styles.statusPill, STATUS_TONE_CLASSES[status])}>
            {statusLabel}
          </span>
        </div>
      </div>

      <div className={styles.heroBody}>
        <div className={styles.heroInfo}>
          <span className={styles.roomTag}>
            <MissionRoomIcon type={kind} />
            <span>{room.label}</span>
          </span>
          <h3 className={styles.heroTitle}>{assignment.title}</h3>
          <div className={styles.heroMetaRow}>
            <span className={styles.missionDuration}>
              <Clock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              {itemLabel} · ~{minutes} phút
            </span>
            <MissionClassProgressRow progress={classProgress} fallbackTotalStudents={totalStudents} />
          </div>
        </div>

        <Link href={href} className={`${styles.heroCta} tower-cta`} onClick={(e) => onStart?.(e, href)}>
          <span>{ctaLabel}</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
