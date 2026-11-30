import { useEffect, useRef, type ReactNode } from 'react';
import { PixelCharacter } from '@/components/pixel/PixelCharacter';
import styles from './VocabularyScene.module.css';

export type VocabularyScenePhase = 'idle' | 'listening' | 'typing' | 'first-correct' | 'wrong' | 'corrected' | 'review';

const backdrop = [
  ['#192d2d', '0 0 240 78'],
  ['#2c4440', '0 43 20 22 37 34 54 16 76 34 96 13 116 35 144 16 164 40 182 20 204 38 221 14 240 38 240 78 0 78'],
  ['#42534a', '0 58 30 50 54 56 85 47 129 54 150 44 182 48 209 43 240 51 240 78 0 78'],
  ['#364138', '0 67 36 63 71 65 110 62 166 64 196 60 240 63 240 78 0 78'],
  ['#697661', '0 67 54 67 73 64 166 64 197 65 240 68 240 72 207 72 197 73 180 72 156 76 109 73 87 75 62 72 46 74 18 71 0 72'],
] as const;

function drawBackdrop(canvas: HTMLCanvasElement | null) {
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const rect = (color: string, x: number, y: number, w: number, h: number) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
  };

  for (const [color, coordinates] of backdrop) {
    const points = coordinates.split(' ').map(Number);
    if (points.length === 4) {
      rect(color, points[0], points[1], points[2], points[3]);
      continue;
    }
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
    ctx.fill();
  }

  for (const [x, y, size] of [[8, 14, 19], [33, 28, 12], [205, 13, 15], [225, 6, 19]]) {
    rect('#253431', x + 4, y + 12, 5, 61 - y);
    rect('#304d41', x - 6, y + 8, size + 5, 16);
    rect('#304d41', x - 3, y + 3, size, 9);
    rect('#476553', x + 2, y, size - 7, 6);
    rect('#3e5849', x - 5, y + 13, size - 3, 4);
  }

  // Broken stonework and moss frame the opening behind the sprites.
  rect('#343b36', 88, 13, 52, 45);
  rect('#232e2d', 102, 30, 25, 32);
  rect('#232e2d', 106, 24, 17, 14);
  for (const [x, y, w, h] of [[88, 46, 14, 12], [86, 34, 16, 10], [90, 24, 14, 8], [92, 14, 17, 8], [111, 11, 14, 10], [127, 15, 11, 8], [126, 25, 14, 8], [129, 35, 15, 10], [127, 47, 16, 11], [77, 50, 10, 8], [145, 52, 9, 6]]) {
    rect('#6b7060', x, y, w, h);
    rect('#828876', x, y, w, 2);
    rect('#525c50', x + w - 3, y + 3, 3, h - 3);
  }
  for (const [x, y, w] of [[91, 13, 8], [97, 17, 7], [112, 10, 7], [134, 14, 7], [134, 18, 3], [88, 38, 4], [142, 38, 4], [130, 48, 5]]) {
    rect('#768b5d', x, y, w, 3);
  }
  rect('#a6c88d', 113, 36, 3, 9);
  rect('#a6c88d', 110, 39, 9, 3);

  for (let i = 0; i < 24; i += 1) {
    const x = (i * 37) % 240;
    const y = 59 + (i * 7) % 17;
    rect(i % 3 === 0 ? '#a68a5a' : '#899078', x, y, i % 4 + 1, 1);
  }
}

function drawMossGuardian(canvas: HTMLCanvasElement | null) {
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const blocks = [
    ['#243531', [[4, 8, 17, 11], [7, 5, 11, 14], [2, 12, 21, 7], [5, 19, 6, 3], [15, 19, 6, 3], [9, 3, 7, 4]]],
    ['#536b46', [[5, 10, 15, 8], [8, 6, 9, 12], [3, 13, 19, 4], [6, 17, 4, 4], [16, 17, 4, 4]]],
    ['#768b51', [[7, 8, 12, 5], [5, 11, 4, 3], [11, 5, 6, 4], [15, 10, 4, 2]]],
    ['#acc074', [[10, 2, 3, 5], [13, 3, 4, 2], [16, 7, 3, 2], [6, 8, 4, 2]]],
    ['#202c23', [[7, 12, 2, 3], [13, 12, 2, 3], [9, 16, 4, 1]]],
    ['#ead080', [[7, 12, 1, 1], [13, 12, 1, 1]]],
  ] as const;
  for (const [color, rectangles] of blocks) {
    ctx.fillStyle = color;
    for (const [x, y, w, h] of rectangles) ctx.fillRect(x, y, w, h);
  }
}

export default function VocabularyScene({
  phase = 'idle',
  eventKey,
  completed,
  total,
  keyboardOpen = false,
  children,
}: {
  phase?: VocabularyScenePhase;
  eventKey: string;
  completed: number;
  total: number;
  keyboardOpen?: boolean;
  children?: ReactNode;
}) {
  const backdropRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => drawBackdrop(backdropRef.current), []);

  return (
    <div className={styles.scene} data-keyboard-open={keyboardOpen || undefined}>
      <div className={styles.arena}>
        <canvas ref={backdropRef} width={240} height={78} className={styles.backdrop} aria-hidden="true" />
        <p className={styles.progress}>{completed}/{total} từ hoàn thành</p>
        <div key={eventKey} data-phase={phase} className={styles.actors} aria-hidden="true">
          <div className={styles.hero}>
            <PixelCharacter studentName="Hộ vệ" direction="right" scale={3} typing={phase === 'typing'} holdingItem={phase === 'first-correct'} />
          </div>
          <div className={styles.monster}>
            <canvas ref={drawMossGuardian} width={24} height={22} className={styles.moss} />
          </div>
          <span className={styles.effect} />
        </div>
      </div>
      {children}
    </div>
  );
}
