'use client';

import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { CheckCircle2, Play, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { WordIpa } from '@/components/ui/WordIpa';
import type { VocabCard } from '@/lib/types';
import { drawBattleBoss } from './boss-art';
import { BOSS_ARCHETYPES, DEFAULT_BOSS_ORDER, type BossArchetypeId } from './boss-stages';
import {
  AURA_ITEMS,
  GRADE_VERDICT,
  RARITY_LABEL,
  type AuraItem,
  type BattleGrade,
  type BattleTitle,
} from './battle-flavor';
import styles from './BattleResult.module.css';

/** What a won battle paid out: grade, titles, boss cards and the chest. */
export interface BattleOutcome {
  grade: BattleGrade;
  points: number;
  titles: (BattleTitle & { isNew: boolean })[];
  drop: AuraItem;
  dropIsNew: boolean;
  cardsAdded: BossArchetypeId[];
  cardsOwned: BossArchetypeId[];
  hiddenUnlocked: boolean;
}

export interface ClassErrorStat {
  word: string;
  classErrors: number;
}

const WORDS_SHOWN = 6;
const CLASS_WORDS_SHOWN = 8;

/** Words at least one classmate got wrong, most missed first. The input also lists words nobody missed. */
export function missedByClass(stats: readonly ClassErrorStat[]): ClassErrorStat[] {
  return stats.filter((stat) => stat.classErrors > 0).sort((a, b) => b.classErrors - a.classErrors);
}

export function ClassErrorWords({ stats }: { stats: readonly ClassErrorStat[] }) {
  const missed = missedByClass(stats);
  if (missed.length === 0) return null;
  const rest = missed.length - CLASS_WORDS_SHOWN;
  return (
    <section>
      <h3 className={styles.heading}>Từ cả lớp hay sai</h3>
      <ul className={styles.classWords}>
        {missed.slice(0, CLASS_WORDS_SHOWN).map((stat) => (
          <li key={stat.word}>
            <span className="min-w-0 break-words font-semibold">{stat.word}</span>
            <span className="shrink-0 tabular-nums text-destructive">{stat.classErrors} lỗi</span>
          </li>
        ))}
      </ul>
      {rest > 0 && <p className="mt-2 text-xs text-muted-foreground">Và {rest} từ khác ít sai hơn.</p>}
    </section>
  );
}

function BossCardTile({ id, owned, isNew }: { id: BossArchetypeId; owned: boolean; isNew: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const boss = BOSS_ARCHETYPES[id];
  const [name, epithet] = boss.name.split('·').map((part) => part.trim());
  useEffect(() => {
    drawBattleBoss(canvas.current, id);
  }, [id]);
  return (
    <li className={styles.bossCard} data-owned={owned || undefined} data-new={isNew || undefined}
      style={{ '--card-color': boss.color } as CSSProperties} title={owned ? epithet : undefined}>
      <canvas ref={canvas} width={64} height={48} aria-hidden="true" />
      <span className={styles.bossName}>{owned ? name : 'Chưa có'}</span>
      {isNew && <span className={styles.bossNew}>Mới</span>}
    </li>
  );
}

interface BattleResultProps {
  totalWords: number;
  totalAttempts: number;
  /** Falls with every retyped word; the saved lesson score can differ. */
  dictationScore: number;
  /** Words that needed more than one try, with the number of tries. */
  reviewWords: { card: VocabCard; tries: number }[];
  classErrors: readonly ClassErrorStat[];
  hardWords?: { word: string; meaning?: string; wrongStudents: number }[];
  outcome: BattleOutcome | null;
  ownedAuraCount: number;
  equippedAura: string | null;
  onEquip: (id: string) => void;
  onSpeak: (card: VocabCard) => void;
  /** Present when the arena recorded a best moment to replay. */
  onReplay?: () => void;
  /** What the battle paid in coins, shown near the top. */
  coinSummary?: ReactNode;
  /** The save step, shown first while the result is not stored yet. */
  pendingSave?: ReactNode;
}

/** The end of a vocabulary battle: what to study again first, then what the fight paid. */
export function BattleResult({
  totalWords,
  totalAttempts,
  dictationScore,
  reviewWords,
  classErrors,
  hardWords = [],
  outcome,
  ownedAuraCount,
  equippedAura,
  onEquip,
  onSpeak,
  onReplay,
  coinSummary,
  pendingSave,
}: BattleResultProps) {
  const [showAll, setShowAll] = useState(false);
  const firstTry = totalWords - reviewWords.length;
  // A full set has done its job (it wakes the hidden boss), so it is only shown again in the battle that completed it.
  const showCollection = outcome !== null && (outcome.cardsAdded.length > 0 || outcome.cardsOwned.length < DEFAULT_BOSS_ORDER.length);
  // Hardest first, so the short list is the one worth studying.
  const sorted = [...reviewWords].sort((a, b) => b.tries - a.tries);
  const shown = showAll ? sorted : sorted.slice(0, WORDS_SHOWN);

  // A short study list leaves room beside the battle; a long one pushes the class words to their own full-width row.
  const classWordsBeside = sorted.length <= 3;
  const classWords = (
    <>
      <ClassErrorWords stats={classErrors} />

      {hardWords.length > 0 && (
        <section>
          <h3 className={styles.heading}>Boss từ khó cuối tuần</h3>
          <ul className={styles.classWords}>
            {hardWords.map((item) => (
              <li key={item.word}>
                <span className="min-w-0 break-words"><strong>{item.word}</strong>{item.meaning ? ` · ${item.meaning}` : ''}</span>
                <span className="shrink-0 tabular-nums text-destructive">{item.wrongStudents} bạn sai</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );

  return (
    <div className={styles.result}>
      {/* First, so it sits directly under the battle frame it replays. */}
      {onReplay && (
        <Button variant="outline" className="w-full md:h-11" onClick={onReplay}>
          <Play size={16} aria-hidden="true" /> Xem lại khoảnh khắc đẹp nhất trận
        </Button>
      )}
      {pendingSave}
      {coinSummary}

      <div className={styles.columns}>
        <div className={styles.column}>
          <section>
            <h2 className={styles.lead}>Đúng ngay {firstTry}/{totalWords} từ</h2>
            <p className="mt-1 text-sm tabular-nums text-secondary-foreground">
              Điểm gõ từ {dictationScore}/100: gõ {totalAttempts} lần cho {totalWords} từ, càng ít gõ lại điểm càng cao.
            </p>
          </section>

          <section>
            <h3 className={styles.heading}>Từ cần ôn lại</h3>
            {sorted.length === 0 ? (
              <p className="flex items-center gap-2 text-sm text-success">
                <CheckCircle2 size={16} aria-hidden="true" /> Không có từ nào phải gõ lại.
              </p>
            ) : (
              <>
                <ul className={styles.words}>
                  {shown.map(({ card, tries }) => (
                    <li key={card.id}>
                      <Button variant="secondary" size="icon" className="md:h-11 md:w-11" aria-label={`Nghe từ ${card.word}`} onClick={() => onSpeak(card)}>
                        <Volume2 size={18} aria-hidden="true" />
                      </Button>
                      <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-baseline gap-x-2">
                          <span className="break-words text-base font-semibold">{card.word}</span>
                          <WordIpa word={card.word} phonetic={card.phonetic} />
                        </p>
                        <p className="break-words text-sm text-secondary-foreground">{card.meaning}</p>
                      </div>
                      <span className="shrink-0 text-sm tabular-nums text-warning">Gõ {tries} lần</span>
                    </li>
                  ))}
                </ul>
                {sorted.length > WORDS_SHOWN && (
                  <Button variant="outline" className="mt-3 w-full md:h-11" aria-expanded={showAll} onClick={() => setShowAll((v) => !v)}>
                    {showAll ? 'Thu gọn danh sách' : `Xem cả ${sorted.length} từ`}
                  </Button>
                )}
              </>
            )}
          </section>
          {classWordsBeside && classWords}
        </div>

        {outcome && (
          <div className={styles.column}>
            <section className="flex items-center gap-4">
              <span className={styles.grade} data-grade={outcome.grade} aria-hidden="true">{outcome.grade}</span>
              <div className="min-w-0">
                <h3 className="text-base font-bold tabular-nums">Trận đấu hạng {outcome.grade}</h3>
                <p className="mt-0.5 text-sm text-secondary-foreground">{GRADE_VERDICT[outcome.grade]}</p>
              </div>
            </section>

            {outcome.titles.length > 0 && (
              <section>
                <h3 className={styles.heading}>Danh hiệu đạt được</h3>
                <ul className={styles.titles}>
                  {outcome.titles.map((title) => (
                    <li key={title.id}>
                      <span className="flex items-center gap-2 font-semibold">
                        {title.name}
                        {title.isNew && <Badge variant="warning">Mới</Badge>}
                      </span>
                      <span className="text-secondary-foreground">{title.why}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <section>
              <h3 className={styles.heading}>Rương rơi ra</h3>
              <div className="flex items-center gap-3">
                <span className={styles.aura} style={{ '--aura-color': outcome.drop.color } as CSSProperties} aria-hidden="true" />
                <div className="min-w-0 flex-1 text-sm">
                  <p className="flex flex-wrap items-center gap-2 font-semibold">
                    {outcome.drop.name}
                    {outcome.dropIsNew && <Badge variant="warning">Mới</Badge>}
                  </p>
                  <p className="text-secondary-foreground">
                    {RARITY_LABEL[outcome.drop.rarity]}, đã có {ownedAuraCount}/{AURA_ITEMS.length} hào quang
                  </p>
                </div>
                <Button variant="secondary" className="md:h-11" disabled={equippedAura === outcome.drop.id} onClick={() => onEquip(outcome.drop.id)}>
                  {equippedAura === outcome.drop.id ? 'Đang dùng' : 'Trang bị'}
                </Button>
              </div>
            </section>
          </div>
        )}
      </div>

      {!classWordsBeside && classWords}

      {outcome && showCollection && (
        <section className={styles.collection}>
          <h3 className={styles.heading}>
            Bộ thẻ boss {outcome.cardsOwned.length}/{DEFAULT_BOSS_ORDER.length}
            {outcome.cardsAdded.length > 0 && <Badge variant="warning" className="ml-2">+{outcome.cardsAdded.length} thẻ mới</Badge>}
          </h3>
          <ul className={styles.bossCards}>
            {DEFAULT_BOSS_ORDER.map((id) => (
              <BossCardTile key={id} id={id} owned={outcome.cardsOwned.includes(id)} isNew={outcome.cardsAdded.includes(id)} />
            ))}
          </ul>
          {outcome.hiddenUnlocked ? (
            <p className="mt-3 text-sm font-semibold text-destructive">Đủ 8 thẻ! Boss ẩn đã thức tỉnh: từ trận sau, boss cuối hiện về dạng Ảo Ảnh Hắc Ám.</p>
          ) : outcome.cardsOwned.length < DEFAULT_BOSS_ORDER.length && (
            <p className="mt-3 text-sm text-secondary-foreground">Hạng S nhận thẻ mọi boss trong trận, hạng A nhận thẻ boss cuối.</p>
          )}
        </section>
      )}
    </div>
  );
}
