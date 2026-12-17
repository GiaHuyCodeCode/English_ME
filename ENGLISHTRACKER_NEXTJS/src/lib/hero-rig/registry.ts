import type { HeroMove, WarriorArchetypeId } from '@/components/exercises/vocabulary-blocks/combat-engine';
import type { ChibiCombatPose } from '../hero-chibi';
import { BODY_HEAD_PARTS, EYE_OVERLAY_PARTS, SCAR_PART } from './parts/body';
import { HAIR_PARTS, type HairId } from './parts/hair';
import { HEADGEAR_PARTS, type HeadgearId } from './parts/headgear';
import { OUTFIT_PARTS, type OutfitId } from './parts/outfits';
import { WEAPON_PARTS, type WeaponId } from './parts/weapons';
import { drawSocketPart, isPreloadStarted, preloadHeroParts } from './part-renderer';
import { computeRigSockets, isUpgradedHeroId, type UpgradedHeroId } from './skeleton';

export interface HeroAssembly {
  id: UpgradedHeroId;
  skinTone: 'light' | 'tan';
  eyeTone: 'cyan' | 'gold' | 'dark' | 'ice';
  scar?: boolean;
  outfit: OutfitId;
  hair: HairId;
  headgear?: HeadgearId;
  weaponR: WeaponId;
  weaponL?: WeaponId;
  auraColor: string;
  slashColor: string;
}

export const HERO_ASSEMBLIES: Record<UpgradedHeroId, HeroAssembly> = {
  azure_blade: {
    id: 'azure_blade',
    skinTone: 'light',
    eyeTone: 'cyan',
    outfit: 'long-coat',
    hair: 'spiky-black',
    weaponR: 'elucidator',
    weaponL: 'dark-repulser',
    auraColor: '#38bdf8',
    slashColor: '#7dd3fc',
  },
  crimson_moon: {
    id: 'crimson_moon',
    skinTone: 'light',
    eyeTone: 'gold',
    outfit: 'shihakusho',
    hair: 'spiky-orange',
    headgear: 'hollow-mask',
    weaponR: 'zangetsu',
    auraColor: '#ef4444',
    slashColor: '#ef4444',
  },
  flame_brawler: {
    id: 'flame_brawler',
    skinTone: 'light',
    eyeTone: 'dark',
    scar: true,
    outfit: 'open-vest',
    hair: 'messy-black',
    headgear: 'straw-hat',
    weaponR: 'flame-fist',
    weaponL: 'flame-fist',
    auraColor: '#f97316',
    slashColor: '#fb923c',
  },
  steel_vanguard: {
    id: 'steel_vanguard',
    skinTone: 'light',
    eyeTone: 'dark',
    outfit: 'knight-armor',
    hair: 'messy-brown',
    headgear: 'red-headband',
    weaponR: 'broadsword',
    auraColor: '#e2e8f0',
    slashColor: '#f8fafc',
  },
  lunar_samurai: {
    id: 'lunar_samurai',
    skinTone: 'tan',
    eyeTone: 'ice',
    outfit: 'samurai-hakama',
    hair: 'topknot-indigo',
    weaponR: 'lunar-katana',
    weaponL: 'lunar-katana',
    auraColor: '#22d3ee',
    slashColor: '#22d3ee',
  },
};

export function collectAllUpgradedPartSrcs(): string[] {
  const srcs = new Set<string>();
  for (const h of Object.values(BODY_HEAD_PARTS)) {
    srcs.add(h.front.src);
    srcs.add(h.side.src);
  }
  for (const e of Object.values(EYE_OVERLAY_PARTS)) {
    srcs.add(e.front.src);
    srcs.add(e.side.src);
  }
  srcs.add(SCAR_PART.src);
  for (const o of Object.values(OUTFIT_PARTS)) {
    srcs.add(o.chest.src);
    if (o.cape) srcs.add(o.cape.src);
    srcs.add(o.sleeve.src);
    srcs.add(o.boot.src);
  }
  for (const h of Object.values(HAIR_PARTS)) srcs.add(h.src);
  for (const g of Object.values(HEADGEAR_PARTS)) srcs.add(g.src);
  for (const w of Object.values(WEAPON_PARTS)) srcs.add(w.src);
  return Array.from(srcs);
}

export function preloadAllUpgradedHeroParts(): Promise<void> {
  return preloadHeroParts(collectAllUpgradedPartSrcs());
}

export interface DrawHybridHeroOptions {
  warriorId: WarriorArchetypeId | UpgradedHeroId;
  form: number;
  pose: ChibiCombatPose;
  frame?: number;
  move?: HeroMove | null;
  moveT?: number;
  time?: number;
}

export function drawHybridHeroRig128(
  ctx: CanvasRenderingContext2D,
  opts: DrawHybridHeroOptions
): boolean {
  if (!isUpgradedHeroId(opts.warriorId)) return false;
  const assembly = HERO_ASSEMBLIES[opts.warriorId as UpgradedHeroId];
  if (!assembly) return false;
  if (!isPreloadStarted()) {
    void preloadAllUpgradedHeroParts();
  }
  const sockets = computeRigSockets(opts.pose, opts.frame ?? 0, opts.move, opts.moveT ?? 0, opts.time ?? 0);
  const outfit = OUTFIT_PARTS[assembly.outfit];
  const head = BODY_HEAD_PARTS[assembly.skinTone][sockets.facing];
  const eyes = EYE_OVERLAY_PARTS[assembly.eyeTone][sockets.facing];
  const hair = HAIR_PARTS[assembly.hair];
  const headgear = assembly.headgear ? HEADGEAR_PARTS[assembly.headgear] : undefined;
  const weaponR = WEAPON_PARTS[assembly.weaponR];
  const weaponL = assembly.weaponL ? WEAPON_PARTS[assembly.weaponL] : undefined;

  // Ground shadow
  ctx.fillStyle = 'rgba(0, 0, 0, 0.36)';
  ctx.fillRect(Math.round(sockets.cx - 18), sockets.baseY - 1, 36, 4);
  ctx.fillRect(Math.round(sockets.cx - 13), sockets.baseY - 2, 26, 6);

  // Power Aura (Tier >= 2)
  if (opts.form >= 2) {
    ctx.save();
    ctx.globalAlpha = opts.form >= 4 ? 0.28 : 0.14;
    ctx.fillStyle = assembly.auraColor;
    ctx.beginPath();
    ctx.ellipse(sockets.torso.x, sockets.torso.y - 4, 22, 34, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Layer order: Cape -> Legs -> Left Arm & WeaponL -> Torso -> Head/Eyes/Scar/Hair/Headgear -> Right Arm & WeaponR -> Slash Arc
  if (outfit.cape) {
    drawSocketPart(ctx, outfit.cape, sockets.cape);
  }
  drawSocketPart(ctx, outfit.boot, sockets.leftLeg);
  drawSocketPart(ctx, outfit.boot, sockets.rightLeg);

  drawSocketPart(ctx, outfit.sleeve, sockets.leftArm);
  if (weaponL) {
    drawSocketPart(ctx, weaponL, sockets.weaponL);
  }

  drawSocketPart(ctx, outfit.chest, sockets.torso);

  drawSocketPart(ctx, head, sockets.head);
  drawSocketPart(ctx, eyes, sockets.head);
  if (assembly.scar) {
    drawSocketPart(ctx, SCAR_PART, sockets.head);
  }
  if (headgear?.clipsHairAboveOffset !== undefined) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, Math.round(sockets.head.y + headgear.clipsHairAboveOffset), 128, 96);
    ctx.clip();
    drawSocketPart(ctx, hair, sockets.head);
    ctx.restore();
  } else {
    drawSocketPart(ctx, hair, sockets.head);
  }
  if (headgear) {
    drawSocketPart(ctx, headgear, sockets.head);
  }

  drawSocketPart(ctx, outfit.sleeve, sockets.rightArm);
  drawSocketPart(ctx, weaponR, sockets.weaponR);

  // Slash smear arc during attack
  if (sockets.slashArc > 0) {
    ctx.save();
    ctx.globalAlpha = 0.82;
    ctx.strokeStyle = assembly.slashColor;
    ctx.lineWidth = opts.form >= 3 ? 5 : 3;
    ctx.beginPath();
    ctx.arc(sockets.cx + 18, sockets.torso.y - 2, 28, -1.15, 0.95);
    ctx.stroke();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(sockets.cx + 20, sockets.torso.y - 2, 27, -0.95, 0.75);
    ctx.stroke();
    ctx.restore();
  }

  return true;
}
