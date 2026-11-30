'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Crown,
  Headphones,
  List,
  Lock,
  Map as MapIcon,
  MapPin,
  Pause,
  Play,
  RotateCcw,
  ScrollText,
  Star,
  Swords,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { QuestNode, QuestWorld } from '@/lib/quest-map';
import type { AssignmentType } from '@/lib/types';
import { drawChibiSprite, SpriteDirection } from '@/lib/pixel-sprites';
import { cn } from '@/lib/utils';

interface StationLayout {
  node: QuestNode;
  row: number;
  col: number;
  x: number;
  y: number; // Station desk/center Y
  footX: number;
  footY: number; // Character foot anchor Y
  labelX: number;
  labelY: number; // Label anchor Y
  corridorY: number;
}

interface FloorLayout {
  worldWidth: number;
  worldHeight: number;
  rows: number;
  stations: StationLayout[];
}

const WORLD_WIDTH = 480;
const WALL_HEIGHT = 56;
const ROW_HEIGHT = 114;
const BOTTOM_PAD = 22;
const COL_XS = [94, 240, 386];
const AISLE_XS = [167, 313];

function computeFloorLayout(nodes: QuestNode[]): FloorLayout {
  const rows = Math.max(1, Math.ceil(nodes.length / 3));
  const worldHeight = WALL_HEIGHT + rows * ROW_HEIGHT + BOTTOM_PAD;
  const stations: StationLayout[] = nodes.map((node, idx) => {
    const row = Math.floor(idx / 3);
    const col = idx % 3;
    const isLastPartialRow = row === rows - 1 && nodes.length % 3 !== 0;
    const remainder = nodes.length % 3;
    const x =
      isLastPartialRow && remainder === 1
        ? 240
        : isLastPartialRow && remainder === 2
          ? col === 0
            ? 162
            : 318
          : COL_XS[col];

    const rowTop = WALL_HEIGHT + row * ROW_HEIGHT;
    const y = rowTop + 34;
    return {
      node,
      row,
      col,
      x,
      y,
      footX: x,
      footY: y + 29,
      labelX: x,
      labelY: y + 48,
      corridorY: rowTop + 98,
    };
  });

  return { worldWidth: WORLD_WIDTH, worldHeight, rows, stations };
}

function noise(x: number, y: number): number {
  return ((Math.imul(x + 11, 92837111) ^ Math.imul(y + 19, 689287499)) >>> 0) % 101;
}

function pRect(ctx: CanvasRenderingContext2D, color: string, x: number, y: number, w = 1, h = 1) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}

function drawStoneBand(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  colors: string[]
) {
  pRect(ctx, colors[0], x, y, w, h);
  for (let row = 0; row < h; row += 6) {
    for (let col = -6; col < w; col += 12) {
      const offset = row % 2 ? 6 : 0;
      const start = Math.max(0, col + offset);
      const end = Math.min(w, col + offset + 11);
      if (end > start) {
        const c = colors[1 + (noise(x + col, y + row) % (colors.length - 1))];
        pRect(ctx, c, x + start, y + row, end - start, Math.min(5, h - row));
      }
    }
  }
}

function drawArchWindow(ctx: CanvasRenderingContext2D, x: number, y: number) {
  pRect(ctx, '#685046', x, y + 6, 20, 26);
  pRect(ctx, '#685046', x + 2, y + 2, 16, 6);
  pRect(ctx, '#685046', x + 5, y, 10, 4);
  pRect(ctx, '#1b233d', x + 2, y + 7, 16, 23);
  pRect(ctx, '#263354', x + 4, y + 4, 12, 24);
  // Moon/stars inside window
  pRect(ctx, '#dcd1b4', x + 12, y + 8, 2, 2);
  pRect(ctx, '#6d7796', x + 6, y + 12, 1, 1);
  // Mullions
  pRect(ctx, '#2e3856', x + 9, y + 4, 2, 25);
  pRect(ctx, '#2e3856', x + 2, y + 18, 16, 2);
  pRect(ctx, '#8b664b', x - 1, y + 31, 22, 2);
}

function drawShelf(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, seed: number) {
  const books = ['#be7355', '#7d9a81', '#dba560', '#627f9c', '#ac695f'];
  pRect(ctx, '#292228', x - 1, y, w + 2, 26);
  for (let row = 0; row < 2; row++) {
    pRect(ctx, '#5e3c2c', x, y + 2 + row * 11, w, 10);
    for (let col = 2; col < w - 2; col += 3) {
      const bh = 4 + (noise(col + seed, row) % 5);
      const top = y + 11 + row * 11 - bh;
      pRect(ctx, books[noise(col + seed, row + 3) % books.length], x + col, top, 2, bh);
      pRect(ctx, '#b38250', x + col, top + 1, 1, 1);
    }
    pRect(ctx, '#9f7247', x, y + 11 + row * 11, w, 1);
  }
  pRect(ctx, '#b38250', x - 1, y, w + 2, 2);
}

function drawLantern(ctx: CanvasRenderingContext2D, x: number, y: number, lit: boolean) {
  pRect(ctx, lit ? '#a57345' : '#4a4659', x + 3, y - 4, 2, 5);
  pRect(ctx, lit ? '#8e633c' : '#464154', x, y, 8, 9);
  pRect(ctx, lit ? '#f4b85f' : '#43455a', x + 1, y + 2, 6, 6);
  pRect(ctx, lit ? '#ffe8a8' : '#57586f', x + 3, y + 2, 2, 4);
  pRect(ctx, lit ? '#b17a43' : '#3a394c', x - 1, y + 8, 10, 2);
}

function drawPlant(ctx: CanvasRenderingContext2D, x: number, y: number) {
  pRect(ctx, '#231c28', x + 1, y + 7, 10, 8);
  pRect(ctx, '#8b5c3e', x + 2, y + 8, 8, 6);
  pRect(ctx, '#b87d56', x + 1, y + 7, 10, 2);
  pRect(ctx, '#3e6a4b', x + 3, y + 2, 6, 5);
  pRect(ctx, '#689362', x + 2, y + 3, 3, 3);
  pRect(ctx, '#689362', x + 7, y + 1, 3, 4);
  pRect(ctx, '#8eb578', x + 5, y, 2, 3);
}

function drawStationProp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  type: AssignmentType,
  isBoss: boolean,
  lit: boolean
) {
  const brass = lit ? '#f1c583' : '#7a758a';
  const paper = lit ? '#f8f1e5' : '#8d8b9c';
  const teal = lit ? '#7aa899' : '#535b6f';
  const dark = '#2b2435';

  if (isBoss) {
    // Golden crown & telescope pedestal
    pRect(ctx, dark, x - 10, y - 8, 20, 9);
    pRect(ctx, '#69473a', x - 8, y - 4, 16, 4);
    pRect(ctx, brass, x - 6, y - 9, 12, 5);
    pRect(ctx, '#ffe8a8', x - 6, y - 11, 2, 3);
    pRect(ctx, '#ffe8a8', x - 1, y - 12, 2, 4);
    pRect(ctx, '#ffe8a8', x + 4, y - 11, 2, 3);
    return;
  }

  switch (type) {
    case 'multiple_choice':
      for (const [ox, col] of [
        [-10, brass],
        [-1, teal],
        [8, '#d48d88'],
      ] as const) {
        pRect(ctx, dark, x + ox - 1, y - 7, 6, 7);
        pRect(ctx, col, x + ox, y - 6, 4, 3);
        pRect(ctx, col, x + ox + 1, y - 3, 1, 3);
      }
      break;
    case 'dictation':
      // Acoustic horn + disc
      pRect(ctx, dark, x - 9, y - 4, 18, 4);
      pRect(ctx, '#8f5c37', x - 5, y - 7, 4, 4);
      pRect(ctx, brass, x - 2, y - 11, 7, 6);
      pRect(ctx, '#ffe8a8', x + 3, y - 12, 3, 7);
      break;
    case 'shadowing':
      // Desk microphone + level bars
      pRect(ctx, dark, x - 7, y - 3, 12, 3);
      pRect(ctx, brass, x - 2, y - 10, 2, 8);
      pRect(ctx, teal, x - 5, y - 14, 8, 5);
      for (let i = 0; i < 4; i++) {
        pRect(ctx, brass, x + 6 + i * 2, y - 6 - ((i % 2) * 3 + 2), 1, (i % 2) * 3 + 3);
      }
      break;
    case 'vocabulary':
      pRect(ctx, dark, x - 11, y - 7, 22, 8);
      pRect(ctx, '#c28a78', x - 10, y - 6, 6, 6);
      pRect(ctx, brass, x - 3, y - 7, 6, 6);
      pRect(ctx, teal, x + 4, y - 5, 6, 5);
      break;
    case 'vocab_context':
      pRect(ctx, dark, x - 11, y - 7, 22, 8);
      pRect(ctx, paper, x - 10, y - 6, 20, 6);
      pRect(ctx, '#9f755d', x, y - 6, 1, 7);
      pRect(ctx, '#9f755d', x - 8, y - 4, 6, 1);
      pRect(ctx, '#9f755d', x + 2, y - 3, 6, 1);
      break;
    case 'rewrite_vocab':
      pRect(ctx, dark, x - 9, y - 7, 16, 8);
      pRect(ctx, paper, x - 8, y - 6, 14, 6);
      pRect(ctx, '#a67b61', x - 6, y - 4, 8, 1);
      pRect(ctx, teal, x + 7, y - 9, 2, 6);
      pRect(ctx, brass, x + 9, y - 11, 2, 3);
      break;
    case 'repetition':
      // Hourglass
      pRect(ctx, dark, x - 6, y - 11, 12, 11);
      pRect(ctx, brass, x - 7, y - 11, 14, 2);
      pRect(ctx, brass, x - 7, y - 2, 14, 2);
      pRect(ctx, paper, x - 4, y - 9, 8, 3);
      pRect(ctx, paper, x - 1, y - 6, 2, 2);
      pRect(ctx, paper, x - 4, y - 4, 8, 2);
      break;
    default:
      // Grammar PDF scroll & magnifier
      pRect(ctx, dark, x - 11, y - 7, 14, 7);
      pRect(ctx, teal, x - 10, y - 6, 12, 5);
      pRect(ctx, paper, x - 9, y - 2, 11, 2);
      pRect(ctx, brass, x + 5, y - 8, 6, 6);
      pRect(ctx, dark, x + 6, y - 7, 4, 4);
      break;
  }
}

function renderTowerFloorBackground(
  ctx: CanvasRenderingContext2D,
  layout: FloorLayout,
  currentNodeId: string | null
) {
  const { worldWidth, worldHeight, stations } = layout;

  // Outer night sky & tower stone frame
  pRect(ctx, '#12172c', 0, 0, worldWidth, worldHeight);
  // Subtle stars in top night margin
  for (let i = 0; i < 18; i++) {
    const sx = (noise(i, 7) * 5) % worldWidth;
    const sy = 2 + (noise(i, 19) % 10);
    pRect(ctx, i % 4 === 0 ? '#f1c583' : '#586285', sx, sy, 1, 1);
  }

  // Interior stone wall band (top)
  drawStoneBand(ctx, 12, 12, worldWidth - 24, WALL_HEIGHT - 12, [
    '#342c39',
    '#433642',
    '#4c3c45',
    '#3a313e',
  ]);
  // Baseboard trim
  pRect(ctx, '#735345', 12, WALL_HEIGHT - 2, worldWidth - 24, 2);
  pRect(ctx, '#5c4138', 12, WALL_HEIGHT, worldWidth - 24, 2);

  // Outer stone columns
  drawStoneBand(ctx, 4, 8, 10, worldHeight - 16, ['#22273c', '#353d58', '#424b69', '#2b324b']);
  drawStoneBand(ctx, worldWidth - 14, 8, 10, worldHeight - 16, [
    '#22273c',
    '#353d58',
    '#424b69',
    '#2b324b',
  ]);
  // Top battlements / cap
  pRect(ctx, '#4f5878', 4, 6, worldWidth - 8, 3);
  pRect(ctx, '#333a55', 12, 9, worldWidth - 24, 3);

  // Wall windows, bookshelves & lanterns
  drawArchWindow(ctx, 48, 16);
  drawArchWindow(ctx, worldWidth - 68, 16);
  drawShelf(ctx, 92, 22, 64, 3);
  drawShelf(ctx, 198, 20, 84, 15);
  drawShelf(ctx, 324, 22, 64, 27);
  drawLantern(ctx, 174, 22, true);
  drawLantern(ctx, 298, 22, true);

  // Warm wooden plank floor across workspace
  const floorTop = WALL_HEIGHT + 2;
  const floorH = worldHeight - floorTop - 10;
  pRect(ctx, '#392d34', 14, floorTop, worldWidth - 28, floorH);
  for (let row = 0; row < floorH; row += 10) {
    const py = floorTop + row;
    pRect(ctx, row % 20 === 0 ? '#4d3b38' : '#463635', 14, py, worldWidth - 28, 9);
    pRect(ctx, '#35282c', 14, py + 9, worldWidth - 28, 1);
    const offset = row % 20 === 0 ? 0 : 24;
    for (let x = 14 + offset; x < worldWidth - 20; x += 48) {
      pRect(ctx, '#35282c', x, py, 1, 9);
    }
  }

  // Highlighted corridor runners between columns and rows
  for (const ax of AISLE_XS) {
    pRect(ctx, '#312633', ax - 9, floorTop + 4, 18, floorH - 12);
    pRect(ctx, '#5e453e', ax - 8, floorTop + 4, 16, floorH - 12);
    pRect(ctx, '#735449', ax - 6, floorTop + 6, 12, floorH - 16);
  }
  for (let r = 0; r < layout.rows; r++) {
    const cy = WALL_HEIGHT + r * ROW_HEIGHT + 98;
    pRect(ctx, '#312633', 24, cy - 8, worldWidth - 48, 16);
    pRect(ctx, '#5e453e', 24, cy - 7, worldWidth - 48, 14);
    pRect(ctx, '#735449', 26, cy - 5, worldWidth - 52, 10);
  }

  // Corner plants
  drawPlant(ctx, 18, floorTop + 8);
  drawPlant(ctx, worldWidth - 30, floorTop + 8);

  // Connecting floor paths between consecutive stations
  for (let i = 0; i < stations.length - 1; i++) {
    const a = stations[i];
    const b = stations[i + 1];
    const isLit = a.node.status === 'cleared';
    const dotColor = isLit ? '#f1c583' : '#85778c';
    const xStart = Math.min(a.x, b.x);
    const xEnd = Math.max(a.x, b.x);
    if (a.row === b.row) {
      for (let dx = xStart + 44; dx < xEnd - 44; dx += 6) {
        pRect(ctx, dotColor, dx, a.corridorY - 1, 3, 2);
      }
    } else {
      const aisleX = a.x <= 240 ? AISLE_XS[0] : AISLE_XS[1];
      for (let dy = a.corridorY; dy <= b.corridorY; dy += 6) {
        pRect(ctx, dotColor, aisleX - 1, dy, 2, 3);
      }
    }
  }

  // Draw each station (rug, desk, monitor/prop, status lamp)
  for (const st of stations) {
    const { node, x, y } = st;
    const isCurrent = node.assignment.id === currentNodeId && node.status !== 'locked';
    const isCleared = node.status === 'cleared';
    const isLocked = node.status === 'locked';
    const lit = !isLocked;

    // Station rug (110x70 centered on station)
    const rugX = x - 55;
    const rugY = y - 16;
    const rugOutline = isCurrent ? '#f1c583' : isCleared ? '#8ab18a' : '#2b2435';
    const rugFill = isCurrent
      ? '#6b473d'
      : isCleared
        ? '#3f594c'
        : isLocked
          ? '#34364a'
          : '#4c3e55';
    const rugTrim = isCurrent ? '#f1c583' : isCleared ? '#98c39b' : isLocked ? '#545873' : '#827193';

    pRect(ctx, rugOutline, rugX - 1, rugY - 1, 112, 72);
    pRect(ctx, rugFill, rugX, rugY, 110, 70);
    pRect(ctx, rugTrim, rugX + 2, rugY + 2, 106, 1);
    pRect(ctx, rugTrim, rugX + 2, rugY + 67, 106, 1);
    pRect(ctx, rugTrim, rugX + 2, rugY + 2, 1, 66);
    pRect(ctx, rugTrim, rugX + 107, rugY + 2, 1, 66);

    // Desk (76x24 with top plane + dark front edge)
    const deskX = x - 38;
    const deskY = y - 8;
    pRect(ctx, '#231b29', deskX - 2, deskY + 12, 80, 12); // desk shadow
    pRect(ctx, '#231b29', deskX - 1, deskY - 1, 78, 22); // outline
    pRect(ctx, lit ? '#b78152' : '#575368', deskX, deskY, 76, 12); // top face
    pRect(ctx, lit ? '#d5a16a' : '#6c6880', deskX + 1, deskY, 74, 2); // top highlight
    pRect(ctx, lit ? '#84553b' : '#433f54', deskX, deskY + 12, 76, 4); // bevel lip
    pRect(ctx, lit ? '#5f3b2c' : '#323043', deskX, deskY + 16, 76, 5); // front thickness

    // Role/type badge stripe on desk front
    const stripeColor = isCleared
      ? '#7cc08b'
      : isCurrent
        ? '#f1c583'
        : isLocked
          ? '#525770'
          : '#7ea8cf';
    pRect(ctx, stripeColor, deskX + 4, deskY + 17, 12, 3);

    // Desk monitor / prop
    drawStationProp(ctx, x, deskY + 9, node.assignment.type, node.isBoss, lit);

    // Small status lantern on right corner of desk
    pRect(ctx, '#231b29', x + 28, deskY + 2, 6, 7);
    pRect(ctx, lit ? '#f1c583' : '#525770', x + 29, deskY + 3, 4, 4);
    if (isCurrent) {
      pRect(ctx, '#fff3c4', x + 30, deskY + 4, 2, 2);
    }
  }
}

function buildCorridorWaypoints(
  from: StationLayout,
  to: StationLayout
): Array<{ x: number; y: number }> {
  if (from.node.assignment.id === to.node.assignment.id) {
    return [{ x: to.footX, y: to.footY }];
  }
  const points: Array<{ x: number; y: number }> = [];
  points.push({ x: from.footX, y: from.corridorY });

  if (from.row !== to.row) {
    const aisleX = from.x <= 240 ? AISLE_XS[0] : AISLE_XS[1];
    points.push({ x: aisleX, y: from.corridorY });
    points.push({ x: aisleX, y: to.corridorY });
  }

  points.push({ x: to.footX, y: to.corridorY });
  points.push({ x: to.footX, y: to.footY });
  return points;
}

function getTemplateIcon(template: QuestNode['template'], isBoss: boolean) {
  if (isBoss) return Crown;
  if (template === 'sound') return Headphones;
  if (template === 'chest') return ScrollText;
  return Swords;
}

interface PixelTowerMapProps {
  world: QuestWorld;
  studentName: string;
  currentNodeId: string | null;
  selectedNodeId: string | null;
  onSelectNode: (node: QuestNode) => void;
}

export function PixelTowerMap({
  world,
  studentName,
  currentNodeId,
  selectedNodeId,
  onSelectNode,
}: PixelTowerMapProps) {
  const layout = useMemo(() => computeFloorLayout(world.nodes), [world.nodes]);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bgCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [zoom, setZoom] = useState<number>(100);
  const [motionPaused, setMotionPaused] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const targetStation = useMemo(() => {
    return (
      layout.stations.find((s) => s.node.assignment.id === selectedNodeId) ||
      layout.stations.find((s) => s.node.assignment.id === currentNodeId) ||
      layout.stations[0] ||
      null
    );
  }, [layout.stations, selectedNodeId, currentNodeId]);

  const charPosRef = useRef<{
    x: number;
    y: number;
    direction: SpriteDirection;
    stationId: string | null;
  }>({
    x: targetStation?.footX ?? 240,
    y: targetStation?.footY ?? 100,
    direction: 'down',
    stationId: targetStation?.node.assignment.id ?? null,
  });

  // Render static background buffer whenever floor nodes/status change
  useEffect(() => {
    const bg = document.createElement('canvas');
    bg.width = layout.worldWidth;
    bg.height = layout.worldHeight;
    const bgCtx = bg.getContext('2d');
    if (bgCtx) {
      renderTowerFloorBackground(bgCtx, layout, currentNodeId);
    }
    bgCanvasRef.current = bg;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (canvas && ctx) {
      ctx.clearRect(0, 0, layout.worldWidth, layout.worldHeight);
      ctx.drawImage(bg, 0, 0);
      drawChibiSprite(ctx, charPosRef.current.x - 10, charPosRef.current.y - 27, {
        studentName,
        direction: charPosRef.current.direction,
        step: 0,
      });
    }
  }, [layout, currentNodeId, studentName]);

  // Animate character walking along corridors when targetStation changes
  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    const bg = bgCanvasRef.current;
    if (!canvas || !ctx || !bg || !targetStation) return;

    const drawFrame = (x: number, y: number, direction: SpriteDirection, step: number, holdingItem: boolean) => {
      ctx.clearRect(0, 0, layout.worldWidth, layout.worldHeight);
      ctx.drawImage(bg, 0, 0);
      drawChibiSprite(ctx, x - 10, y - 27, {
        studentName,
        direction,
        step,
        holdingItem,
      });
    };

    const effectiveStatic = motionPaused || prefersReducedMotion;
    const prevStation = layout.stations.find(
      (s) => s.node.assignment.id === charPosRef.current.stationId
    );

    if (
      effectiveStatic ||
      !prevStation ||
      prevStation.node.assignment.id === targetStation.node.assignment.id
    ) {
      charPosRef.current = {
        x: targetStation.footX,
        y: targetStation.footY,
        direction: 'down',
        stationId: targetStation.node.assignment.id,
      };
      drawFrame(targetStation.footX, targetStation.footY, 'down', 0, false);
      return;
    }

    const waypoints = buildCorridorWaypoints(prevStation, targetStation);
    let currentX = charPosRef.current.x;
    let currentY = charPosRef.current.y;
    let wpIdx = 0;
    let rafId = 0;
    let lastTime = performance.now();
    const speed = 135; // world units per second

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      if (wpIdx >= waypoints.length) {
        charPosRef.current = {
          x: targetStation.footX,
          y: targetStation.footY,
          direction: 'down',
          stationId: targetStation.node.assignment.id,
        };
        drawFrame(targetStation.footX, targetStation.footY, 'down', 0, false);
        return;
      }

      const wp = waypoints[wpIdx];
      const dx = wp.x - currentX;
      const dy = wp.y - currentY;
      const dist = Math.hypot(dx, dy);
      const step = Math.floor(now / 140) % 4;

      let dir: SpriteDirection = charPosRef.current.direction;
      if (Math.abs(dx) >= Math.abs(dy)) {
        dir = dx >= 0 ? 'right' : 'left';
      } else {
        dir = dy >= 0 ? 'down' : 'up';
      }

      const move = speed * dt;
      if (dist <= move) {
        currentX = wp.x;
        currentY = wp.y;
        wpIdx++;
      } else if (dist > 0) {
        currentX += (dx / dist) * move;
        currentY += (dy / dist) * move;
      }

      charPosRef.current = {
        x: currentX,
        y: currentY,
        direction: dir,
        stationId: targetStation.node.assignment.id,
      };
      drawFrame(currentX, currentY, dir, step, true);
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [targetStation, layout, studentName, motionPaused, prefersReducedMotion]);

  const effectiveMotionPaused = motionPaused || prefersReducedMotion;

  return (
    <section
      aria-label={`Chặng ${world.index + 1}: ${world.theme.name}`}
      className="rounded-[13px] border border-[var(--tower-line)] bg-[var(--tower-panel)] shadow-[0_12px_32px_#080b1666] overflow-hidden"
    >
      {/* Floor Header & Map Controls */}
      <div className="px-4 py-3 border-b border-[var(--tower-line)] bg-[#14182a] flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="tower-kicker flex items-center gap-1.5">
            <span className="tower-kicker-gem" aria-hidden="true" />
            <span>Tầng {String(world.index + 1).padStart(2, '0')} · {world.clearedCount}/{world.nodes.length} ải</span>
          </p>
          <h2 className="tower-heading text-lg sm:text-xl text-[var(--tower-text)] mt-0.5">
            {world.theme.name}
          </h2>
          <p className="text-xs text-[var(--tower-muted)]">{world.theme.subtitle}</p>
        </div>

        {/* Map Toolbar */}
        <div className="flex flex-wrap items-center gap-1.5" role="toolbar" aria-label="Điều khiển bản đồ">
          <div className="inline-flex items-center rounded-md border border-[#3a415e] bg-[#1e2338] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setViewMode('map')}
              aria-pressed={viewMode === 'map'}
              className={cn(
                'inline-flex items-center gap-1.5 min-h-[36px] px-2.5 rounded-[5px] font-semibold cursor-pointer transition-colors',
                viewMode === 'map'
                  ? 'bg-[#f1c583] text-[#2c2027]'
                  : 'text-[var(--tower-muted)] hover:text-[var(--tower-text)]'
              )}
            >
              <MapIcon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Bản đồ</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              aria-pressed={viewMode === 'list'}
              className={cn(
                'inline-flex items-center gap-1.5 min-h-[36px] px-2.5 rounded-[5px] font-semibold cursor-pointer transition-colors',
                viewMode === 'list'
                  ? 'bg-[#f1c583] text-[#2c2027]'
                  : 'text-[var(--tower-muted)] hover:text-[var(--tower-text)]'
              )}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Danh sách</span>
            </button>
          </div>

          {viewMode === 'map' && (
            <>
              <div className="hidden sm:inline-flex items-center rounded-md border border-[#3a415e] bg-[#1e2338] text-xs">
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.max(75, z - 25))}
                  disabled={zoom <= 75}
                  aria-label="Thu nhỏ bản đồ"
                  title="Thu nhỏ"
                  className="h-9 w-9 flex items-center justify-center text-[var(--tower-text)] hover:bg-[#2a304a] disabled:opacity-40 cursor-pointer"
                >
                  <ZoomOut className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setZoom(100)}
                  aria-label="Đặt lại thu phóng 100%"
                  title="Vừa khung (100%)"
                  className="h-9 px-2 font-mono tabular-nums font-semibold text-[var(--tower-gold)] hover:bg-[#2a304a] cursor-pointer"
                >
                  {zoom}%
                </button>
                <button
                  type="button"
                  onClick={() => setZoom((z) => Math.min(200, z + 25))}
                  disabled={zoom >= 200}
                  aria-label="Phóng to bản đồ"
                  title="Phóng to"
                  className="h-9 w-9 flex items-center justify-center text-[var(--tower-text)] hover:bg-[#2a304a] disabled:opacity-40 cursor-pointer"
                >
                  <ZoomIn className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => setMotionPaused((p) => !p)}
                disabled={prefersReducedMotion}
                aria-pressed={effectiveMotionPaused}
                aria-label={effectiveMotionPaused ? 'Bật chuyển động nhân vật' : 'Tạm dừng chuyển động nhân vật'}
                title={
                  prefersReducedMotion
                    ? 'Đang bật chế độ giảm chuyển động của hệ thống'
                    : effectiveMotionPaused
                      ? 'Tiếp tục chuyển động'
                      : 'Tạm dừng chuyển động'
                }
                className="h-9 px-2.5 rounded-md border border-[#3a415e] bg-[#1e2338] hover:bg-[#2a304a] text-xs font-semibold text-[var(--tower-text)] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {effectiveMotionPaused ? (
                  <>
                    <Play className="h-3.5 w-3.5 text-[var(--tower-gold)]" aria-hidden="true" />
                    <span className="hidden md:inline">Tĩnh</span>
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5 text-[var(--tower-gold)]" aria-hidden="true" />
                    <span className="hidden md:inline">Chuyển động</span>
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>

      {/* Pixel Map + Coordinate-Anchored Station Labels */}
      {viewMode === 'map' ? (
        <div className="overflow-auto bg-[#101424]">
          <div
            className="relative mx-auto transition-[width] duration-150"
            style={{
              width: `${zoom}%`,
              minWidth: zoom === 100 ? '100%' : undefined,
              aspectRatio: `${layout.worldWidth} / ${layout.worldHeight}`,
            }}
          >
            <canvas
              ref={canvasRef}
              width={layout.worldWidth}
              height={layout.worldHeight}
              aria-hidden="true"
              className="block w-full h-full"
              style={{ imageRendering: 'pixelated' }}
            />

            {/* HTML Accessible Station Labels anchored in the same world coordinate system */}
            <div className="absolute inset-0">
              {layout.stations.map((st) => {
                const { node, labelX, labelY } = st;
                const isCurrent = node.assignment.id === currentNodeId && node.status !== 'locked';
                const isSelected = node.assignment.id === selectedNodeId;
                const isCleared = node.status === 'cleared';
                const isLocked = node.status === 'locked';
                const Icon = getTemplateIcon(node.template, node.isBoss);

                return (
                  <button
                    key={node.assignment.id}
                    type="button"
                    onClick={() => onSelectNode(node)}
                    aria-pressed={isSelected}
                    aria-label={`${node.isBoss ? 'Boss' : `Ải ${node.globalOrder}`}: ${node.assignment.title} (${
                      isLocked
                        ? 'Đang khóa'
                        : isCleared
                          ? `Đã qua · ${node.stars}/3 sao`
                          : isCurrent
                            ? 'Mục tiêu hiện tại'
                            : 'Đã mở'
                    })`}
                    style={{
                      left: `${(labelX / layout.worldWidth) * 100}%`,
                      top: `${(labelY / layout.worldHeight) * 100}%`,
                    }}
                    className={cn(
                      'absolute -translate-x-1/2 -translate-y-1/2 min-h-[34px] max-w-[31%] px-2 py-1 rounded-[7px] border text-left shadow-[0_4px_12px_#080b1690] flex items-center gap-1.5 transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#f1c583]',
                      isSelected
                        ? 'bg-[#f1c583] border-[#fff0c8] text-[#2c2027] z-20 ring-2 ring-[#f1c583]/45'
                        : isCurrent
                          ? 'bg-[#382a33] border-[#f1c583] text-[#fff0d8] hover:bg-[#49343d] z-10'
                          : isCleared
                            ? 'bg-[#1c2b29] border-[#669878] text-[#e6f2e8] hover:border-[#94cfa8]'
                            : isLocked
                              ? 'bg-[#1a1e30]/95 border-[#3c435e] text-[#9aa1b8] hover:border-[#626988]'
                              : 'bg-[#1d2236] border-[#535c7d] text-[#f6efe4] hover:border-[#ad9072]'
                    )}
                  >
                    <span
                      className={cn(
                        'h-5 w-5 rounded-[4px] flex items-center justify-center shrink-0 border text-[10px] font-bold',
                        isSelected
                          ? 'bg-[#2c2027] text-[#f1c583] border-[#2c2027]'
                          : isCurrent
                            ? 'bg-[#533b37] text-[#ffd593] border-[#8a6347]'
                            : isCleared
                              ? 'bg-[#2b4439] text-[#9be0ad] border-[#4e7a62]'
                              : isLocked
                                ? 'bg-[#252a40] text-[#8d94ad] border-[#3d4460]'
                                : 'bg-[#2a3048] text-[#f1c583] border-[#4a516b]'
                      )}
                    >
                      {isLocked ? (
                        <Lock className="h-3 w-3" aria-hidden="true" />
                      ) : isCleared ? (
                        <Check className="h-3 w-3" aria-hidden="true" />
                      ) : (
                        <Icon className="h-3 w-3" aria-hidden="true" />
                      )}
                    </span>

                    <span className="min-w-0 flex-1">
                      <span className="block text-[11px] font-bold leading-tight truncate">
                        {node.isBoss ? 'BOSS' : `#${node.globalOrder}`} · {node.assignment.title}
                      </span>
                      {!isLocked && (
                        <span className="flex items-center gap-0.5 text-[10px] leading-none mt-0.5 opacity-85">
                          <Star className="h-2.5 w-2.5 fill-current" aria-hidden="true" />
                          <span className="font-mono tabular-nums">{node.stars}/3</span>
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      ) : (
        /* Accessible List Mode (for narrow mobile screens or quick scan) */
        <div className="p-3.5 grid gap-2 bg-[#121626]">
          {world.nodes.map((node) => {
            const isCurrent = node.assignment.id === currentNodeId && node.status !== 'locked';
            const isSelected = node.assignment.id === selectedNodeId;
            const isCleared = node.status === 'cleared';
            const isLocked = node.status === 'locked';
            const Icon = getTemplateIcon(node.template, node.isBoss);

            return (
              <button
                key={node.assignment.id}
                type="button"
                onClick={() => onSelectNode(node)}
                aria-pressed={isSelected}
                className={cn(
                  'w-full min-h-[56px] px-3.5 py-2.5 rounded-lg border text-left flex items-center justify-between gap-3 transition-colors cursor-pointer',
                  isSelected
                    ? 'bg-[#f1c583] border-[#fff0c8] text-[#2c2027]'
                    : isCurrent
                      ? 'bg-[#382a33] border-[#b68b58] text-[#fff0d8]'
                      : isCleared
                        ? 'bg-[#1c2b29] border-[#517c62] text-[#e6f2e8]'
                        : isLocked
                          ? 'bg-[#1a1f32] border-[#343b55] text-[#9aa1b8]'
                          : 'bg-[#1d2236] border-[#4b526c] text-[#f6efe4]'
                )}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="h-9 w-9 rounded-md border border-current/25 bg-black/15 flex items-center justify-center shrink-0">
                    {isLocked ? <Lock className="h-4 w-4" /> : <Icon className="h-4 w-4" />}
                  </span>
                  <div className="min-w-0">
                    <p className="text-xs font-bold uppercase tracking-wider opacity-80">
                      {node.isBoss ? 'Boss chặng' : `Ải #${node.globalOrder}`} · {node.templateLabel}
                    </p>
                    <p className="text-sm font-bold truncate">{node.assignment.title}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0 text-xs font-semibold">
                  {isLocked ? (
                    <span>Đang khóa</span>
                  ) : isCleared ? (
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <Star className="h-3.5 w-3.5 fill-current" /> {node.stars}/3
                    </span>
                  ) : isCurrent ? (
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5" /> Mục tiêu
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1">
                      <RotateCcw className="h-3.5 w-3.5" /> Đã mở
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Legend Bar */}
      <footer className="px-4 py-2.5 border-t border-[var(--tower-line)] bg-[#14182a] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--tower-muted)]">
        <div className="flex flex-wrap items-center gap-3.5">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[2px] bg-[#f1c583] inline-block" aria-hidden="true" />
            Mục tiêu hiện tại
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[2px] bg-[#7cc08b] inline-block" aria-hidden="true" />
            Đã qua ải
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-[2px] bg-[#7ea8cf] inline-block" aria-hidden="true" />
            Đã mở
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Lock className="h-3 w-3" aria-hidden="true" />
            Đang khóa
          </span>
        </div>
        <span className="font-mono tabular-nums text-[var(--tower-gold)]">
          ★ {world.starsEarned}/{world.maxStars}
        </span>
      </footer>
    </section>
  );
}
