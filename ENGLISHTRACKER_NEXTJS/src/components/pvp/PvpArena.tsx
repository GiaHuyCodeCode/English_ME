'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import VocabularyScene, { type VocabularySeal } from '@/components/exercises/vocabulary-blocks/VocabularyScene';
import { CinematicCutaway } from '@/components/exercises/vocabulary-blocks/CinematicCutaway';
import { BATTLE_PROFILES } from '@/components/exercises/vocabulary-blocks/battle-mode';
import { cinematicFor } from '@/components/exercises/vocabulary-blocks/cinematic-scripts';
import { prepareCutawayArt, type CutawayArt } from '@/components/exercises/vocabulary-blocks/cutaway-art';
import type { CinematicScript } from '@/components/exercises/vocabulary-blocks/cinematic-director';
import { playAttackSfx, playDamageSfx, playPvpHitSfx } from '@/lib/game-sfx';
import { toArenaProps } from '@/lib/pvp/arena-props';
import type { PvpViewState } from '@/lib/pvp/reducer';
import { PVP_THEMES } from '@/lib/pvp/themes';
import { PvpHud } from './PvpHud';
import styles from './PvpArena.module.css';

export function PvpArena({
  view,
  selfId,
  onAnswer,
}: {
  view: PvpViewState;
  selfId: string;
  onAnswer: (text: string) => void;
}) {
  const [now, setNow] = useState(() => Date.now());
  const [hitKey, setHitKey] = useState(0);
  const [cut, setCut] = useState<{ key: number; script: CinematicScript; art: CutawayArt } | null>(null);
  const seenSeq = useRef(0);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 150);
    return () => clearInterval(t);
  }, []);

  const props = toArenaProps(view, selfId, now);
  const last = view.lastResult;
  const theme = PVP_THEMES.find((t) => t.id === view.room?.themeId) ?? PVP_THEMES[0];
  const seals = useMemo<VocabularySeal[]>(
    () => Array.from({ length: props?.total ?? 0 }, (_, i) => (i < (props?.completed ?? 0) ? 'broken' : 'pending')),
    [props?.total, props?.completed],
  );

  // One reaction per new result: sound, screen shake and, for an ultimate, the wide shot cuts to a close-up.
  useEffect(() => {
    if (!last || last.seq <= seenSeq.current) return;
    seenSeq.current = last.seq;
    if (!last.winnerId) return;
    const mine = last.winnerId === selfId;
    if (mine) playAttackSfx();
    else { playDamageSfx(); playPvpHitSfx(); setHitKey(last.seq); }
    if (!last.ulti) return;
    const players = view.room?.players ?? [];
    const actor = players.find((p) => p.studentId === last.winnerId);
    const reducedMotion = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    const ctx = { warriorId: actor?.heroId ?? null, form: 1 as const, keyboardOpen: false, reducedMotion };
    const script = cinematicFor(BATTLE_PROFILES.cinematic, 'ulti', ctx);
    if (script) setCut({ key: last.seq, script, art: prepareCutawayArt(script, { warriorId: ctx.warriorId as never, form: ctx.form, studentName: actor?.name ?? '' }) });
  }, [last, selfId, view.room]);

  if (!props) return <p role="status" className="text-center text-white">Đang chờ đối thủ…</p>;

  return (
    <div className={styles.arena}>
      <div className={`${styles.stage} ${hitKey ? styles.shake : ''}`} key={`s${hitKey}`} style={{ background: theme.css }}>
        <VocabularyScene
          phase={props.phase}
          eventKey={props.eventKey}
          completed={props.completed}
          total={props.total}
          streak={props.streak}
          seals={seals}
          warriorId={props.selfWarriorId}
          opponentMode="ghost"
          ghostOpponent={props.ghostOpponent}
          stageCount={1}
          studentName={view.room?.players.find((p) => p.studentId === selfId)?.name}
        />
        <span className={styles.floor} />
        <span className={styles.vignette} />
        {hitKey > 0 && <span key={`f${hitKey}`} className={styles.flash} />}
        {cut && (
          <div className={styles.ulti}>
            <CinematicCutaway key={cut.key} script={cut.script} art={cut.art} onReveal={() => undefined} onDone={() => setCut(null)} />
          </div>
        )}
      </div>
      <PvpHud view={view} selfId={selfId} onAnswer={onAnswer} />
    </div>
  );
}
