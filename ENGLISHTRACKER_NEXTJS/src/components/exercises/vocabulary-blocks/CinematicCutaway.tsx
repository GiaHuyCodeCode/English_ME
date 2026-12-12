'use client';

// The cut-away overlay: while it shows, the fight behind it has not started. Shots run on timers, never on rAF, so a
// hidden tab cannot strand the word; only transform and opacity animate, so the compositor does the work.
import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { audioManager } from '@/lib/audio';
import { cutawayArtKey, cutawayDelayMs, type CutawayArt } from './cutaway-art';
import { skipTarget, type CinematicScript, type CutawayLayer, type Shot } from './cinematic-director';
import styles from './CinematicCutaway.module.css';

/** Where in the closing whiteout the fight is uncovered: just past its brightest point. */
export const REVEAL_AT = 0.45;

function ArtCanvas({ art, layer, className, ...data }: { art: CutawayArt; layer: CutawayLayer; className: string; 'data-drop'?: boolean; 'data-ripple'?: boolean; 'data-glow'?: boolean; 'data-eyes'?: 'closed' | 'open' | 'glow' }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const key = cutawayArtKey(layer);
  const bmp = key ? art.get(key) : undefined;
  useEffect(() => {
    const el = ref.current;
    if (!el || !bmp) return;
    el.width = bmp.width;
    el.height = bmp.height;
    const g = el.getContext('2d');
    if (g) { g.imageSmoothingEnabled = false; g.clearRect(0, 0, el.width, el.height); g.drawImage(bmp, 0, 0); }
  }, [bmp]);
  return bmp ? <canvas ref={ref} className={className} {...data} /> : null;
}

function Layers({ shot, art, tint }: { shot: Shot; art: CutawayArt; tint?: string }) {
  const wheel = shot.layers?.find((l) => l.type === 'sunwheel');
  const halo = shot.palette?.to[1] ?? (wheel?.type === 'sunwheel' ? wheel.color : '#fff');
  return (
    <>
      {shot.layers?.map((layer, i) => {
        switch (layer.type) {
          case 'sunwheel':
            return <ArtCanvas key={i} art={art} layer={layer} className={styles.wheel} />;
          case 'prop':
            return <ArtCanvas key={i} art={art} layer={layer} className={styles.prop} />;
          case 'hero':
            return (
              <span key={i} className={`${styles.portrait} ${layer.eyes === 'glow' ? styles.glowPortrait : ''}`} style={{ '--halo': halo } as CSSProperties}>
                {layer.eyes === 'glow' && (
                  <>
                    <i className={styles.halo} /><i className={styles.halo} /><i className={styles.halo} />
                    <span className={styles.runes}>{Array.from({ length: 8 }, (_, k) => <i key={k} style={{ '--a': `${k * 45}deg` } as CSSProperties} />)}</span>
                  </>
                )}
                <ArtCanvas art={art} layer={layer} className={styles.hero} data-eyes={layer.eyes} data-glow={layer.eyes === 'glow' || undefined} />
              </span>
            );
          case 'marquee':
            return <span key={i} className={styles.marquee} data-slam={shot.layers?.some((l) => l.type === 'hero' && l.eyes === 'glow') || undefined}>{layer.text}</span>;
          case 'boss':
            return <ArtCanvas key={i} art={art} layer={layer} className={styles.boss} data-drop={layer.drop || undefined} data-ripple={layer.ripple || undefined} />;
          case 'letterbox':
            return <span key={i} className={styles.bars} />;
          default:
            return null;
        }
      })}
      {shot.kind === 'cutaway' && <span className={styles.speed} aria-hidden="true" />}
      {shot.layers?.some((l) => l.type === 'hero' && l.eyes === 'glow') && (
        <>
          <span className={styles.eyeFlare} aria-hidden="true" />
          <span className={styles.invert} aria-hidden="true" />
        </>
      )}
      {shot.kind === 'cutaway' && <span className={styles.vignette} aria-hidden="true" />}
      {shot.particles && (
        <span className={styles.specks} aria-hidden="true">
          {Array.from({ length: shot.particles.count }, (_, i) => (
            <i key={i} style={{ '--i': i, '--n': shot.particles!.count } as CSSProperties} />
          ))}
        </span>
      )}
      {tint && <span className={styles.tint} style={{ background: tint }} />}
    </>
  );
}

export function CinematicCutaway({
  script,
  art,
  skipKey = 0,
  onReveal,
  onDone,
  onTap,
}: {
  script: CinematicScript;
  art: CutawayArt;
  /** Changes when the player skips (Enter/tap): the overlay jumps to the closing transition. */
  skipKey?: number;
  onReveal: () => void;
  onDone: () => void;
  /** Set where the overlay may be tapped to skip (the boss intro); the fight's own cut-away is skipped with Enter. */
  onTap?: () => void;
}) {
  const [index, setIndex] = useState(0);
  const cb = useRef({ onReveal, onDone });
  cb.current = { onReveal, onDone };
  const finished = useRef(false);
  const revealed = useRef(false);

  const reveal = () => {
    if (revealed.current) return;
    revealed.current = true;
    cb.current.onReveal();
  };
  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    reveal();
    cb.current.onDone();
  };

  // The sting under the first shot (the script id says which moment it is).
  useEffect(() => {
    const kind = script.id.startsWith('bossIntro') ? 'intro' : script.id.startsWith('phase2') ? 'phase2' : 'ulti';
    audioManager.playCinematicStinger(kind);
  }, [script]);

  // The safety net: the shots are timers too, but a throttled tab can delay them for seconds.
  useEffect(() => {
    const t = setTimeout(finish, cutawayDelayMs(script));
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [script]);

  // Each shot runs once: at its end the next begins; the closing transition reveals the fight part-way through.
  useEffect(() => {
    const shot = script.shots[index];
    if (!shot) { finish(); return; }
    const timers: ReturnType<typeof setTimeout>[] = [];
    if (shot.kind === 'transition' && index === script.shots.length - 1) timers.push(setTimeout(reveal, shot.ms * REVEAL_AT));
    timers.push(setTimeout(() => setIndex((i) => i + 1), shot.ms));
    return () => timers.forEach(clearTimeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, script]);

  // Skip: straight to the closing transition, so the flash still hides the change.
  const lastSkip = useRef(skipKey);
  useEffect(() => {
    if (skipKey === lastSkip.current) return;
    lastSkip.current = skipKey;
    let start = 0;
    const target = skipTarget(script, 0);
    let to = script.shots.length - 1;
    for (let i = 0; i < script.shots.length; i++) {
      if (start >= target) { to = i; break; }
      start += script.shots[i].ms;
    }
    setIndex((i) => Math.max(i, to));
  }, [skipKey, script]);

  const shot = script.shots[index];
  if (!shot || finished.current) return null;
  const color = script.shots.flatMap((s) => s.layers ?? []).find((l) => l.type === 'sunwheel');
  return (
    <div className={styles.overlay} data-kind={shot.kind} data-enter={shot.enter} data-exit={shot.exit} data-tap={onTap ? true : undefined} onClick={onTap} aria-hidden="true"
      style={{ '--shot-ms': shot.ms + 'ms', '--spin': (color?.type === 'sunwheel' ? color.spin : 0) } as CSSProperties}>
      <div key={index} className={styles.shot} data-shot={index}>
        <Layers shot={shot} art={art} />
      </div>
      {shot.kind === 'transition' && <span key={'w' + index} className={styles.whiteout} />}
    </div>
  );
}
