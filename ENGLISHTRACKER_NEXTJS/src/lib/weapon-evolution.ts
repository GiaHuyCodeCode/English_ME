// How a hero's weapon changes at ★2 / ★3 / ★4: its shape (longer, wider, a new guard and tip), an element aura drawn along it
// in the form's colours, a ghost blade at ★3, and at ★4 an energy blade past the tip with shards circling it. Pure integer
// pixels on the 64x48 canvas (no rotate, no blur), like the rest of the forged weapons.
import type { GuardStyle, TipStyle, WeaponArchetype, WeaponBlueprint } from './weapon-forge';
import type { UltiTheme } from './ulti-themes';

export type WeaponFx =
  | 'ember' | 'frost' | 'bolt' | 'shadow' | 'blood' | 'light' | 'leaf' | 'water' | 'wind' | 'arcane' | 'cosmic' | 'time'
  | 'tech' | 'rock';

export interface WeaponMod {
  /** The hero takes up a different weapon at this star (a katana becomes twin blades, then a war axe...). */
  archetype?: WeaponArchetype;
  /** Length multiplier of the weapon (the result is capped at 26 art pixels). */
  len?: number;
  /** Extra thickness in art pixels (the result is capped at 5). */
  wid?: number;
  guard?: GuardStyle;
  tip?: TipStyle;
  /** The element aura that plays along the weapon. */
  fx?: WeaponFx;
  /** A dithered second blade beside the first. */
  ghost?: boolean;
  /** An energy blade this many art pixels past the tip. */
  reach?: number;
  /** Shards circling the weapon. */
  orbit?: number;
}

const FX_OF: Readonly<Record<UltiTheme, WeaponFx>> = {
  fire: 'ember', ice: 'frost', volt: 'bolt', wind: 'wind', water: 'water', earth: 'rock', light: 'light', dark: 'shadow',
  blood: 'blood', arcane: 'arcane', cosmic: 'cosmic', nature: 'leaf', time: 'time', tech: 'tech',
};
const GUARDS: Readonly<Record<UltiTheme, readonly [GuardStyle, GuardStyle]>> = {
  fire: ['flame', 'crest'], ice: ['hex', 'crest'], volt: ['chain', 'crest'], wind: ['butterfly', 'ring'], water: ['ring', 'crest'],
  earth: ['basket', 'cross'], light: ['ring', 'crest'], dark: ['chain', 'crest'], blood: ['cross', 'chain'], arcane: ['hex', 'ring'],
  cosmic: ['ring', 'crest'], nature: ['butterfly', 'basket'], time: ['hex', 'ring'], tech: ['cross', 'basket'],
};
const TIPS3: readonly TipStyle[] = ['serrated', 'barbed', 'crescent'];
const TIPS4: readonly TipStyle[] = ['crescent', 'cleaver', 'barbed'];

function hash(s: string): number {
  let h = 7;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

/** What a weapon held in the hand becomes: the weapons a hero can change between. Fists, guns, seals and gadgets stay as they are. */
const SWAPPABLE: ReadonlySet<WeaponArchetype> = new Set<WeaponArchetype>([
  'katana_nichirin', 'great_cleaver', 'twin_blades', 'triple_katana', 'rapier_needle_jian', 'polearm_spear', 'reaper_scythe',
  'war_axe_hammer', 'whip_ribbon',
]);
/** Per theme: the weapon at ★3 and at ★4. */
const SWAP: Readonly<Record<UltiTheme, readonly [WeaponArchetype, WeaponArchetype]>> = {
  fire: ['twin_blades', 'war_axe_hammer'], ice: ['rapier_needle_jian', 'polearm_spear'], volt: ['twin_blades', 'great_cleaver'],
  wind: ['whip_ribbon', 'reaper_scythe'], water: ['whip_ribbon', 'polearm_spear'], earth: ['war_axe_hammer', 'great_cleaver'],
  light: ['rapier_needle_jian', 'great_cleaver'], dark: ['reaper_scythe', 'great_cleaver'], blood: ['reaper_scythe', 'war_axe_hammer'],
  arcane: ['rapier_needle_jian', 'polearm_spear'], cosmic: ['polearm_spear', 'great_cleaver'], nature: ['whip_ribbon', 'war_axe_hammer'],
  time: ['rapier_needle_jian', 'reaper_scythe'], tech: ['twin_blades', 'great_cleaver'],
};
/** Size and shape of each weapon a hero can change to. */
interface Template { length: number; width: number; tipStyle: TipStyle; offhand?: WeaponBlueprint['offhand'] }
const TEMPLATE: Readonly<Partial<Record<WeaponArchetype, Template>>> = {
  twin_blades: { length: 15, width: 2, tipStyle: 'pointed', offhand: 'blade2' },
  rapier_needle_jian: { length: 19, width: 1, tipStyle: 'needle' },
  polearm_spear: { length: 24, width: 1, tipStyle: 'spear' },
  reaper_scythe: { length: 20, width: 2, tipStyle: 'crescent' },
  war_axe_hammer: { length: 17, width: 3, tipStyle: 'cleaver' },
  great_cleaver: { length: 22, width: 4, tipStyle: 'cleaver' },
  whip_ribbon: { length: 21, width: 1, tipStyle: 'pointed' },
};

/** The weapon of a hero's star by its theme: ★2 longer with the element on its edge, ★3 broader with a ghost blade, ★4 huge with an energy blade and shards. */
export function defaultWeaponMod(theme: UltiTheme, tier: 2 | 3 | 4, heroId: string, base?: WeaponArchetype): WeaponMod {
  const h = hash(heroId);
  const fx = FX_OF[theme];
  const [g1, g2] = GUARDS[theme];
  const swap = base && SWAPPABLE.has(base);
  // A different weapon at ★3 and again at ★4 (never the one the hero already holds).
  const [w3, w4] = SWAP[theme];
  const a3 = w3 !== base ? w3 : w4;
  const a4 = w4 !== base && w4 !== a3 ? w4 : (['great_cleaver', 'reaper_scythe', 'polearm_spear', 'war_axe_hammer'] as const).find((w) => w !== base && w !== a3)!;
  if (tier === 2) return { len: 1.12, guard: g1, fx };
  if (tier === 3) return swap
    ? { archetype: a3, len: 1.05, guard: g2, fx, ghost: true }
    : { len: 1.24, wid: 1, guard: g2, tip: TIPS3[h % 3], fx, ghost: true };
  return swap
    ? { archetype: a4, len: 1.08, guard: 'crest', fx, ghost: true, reach: 7, orbit: 3 }
    : { len: 1.36, wid: 1, guard: 'crest', tip: TIPS4[(h >> 3) % 3], fx, ghost: true, reach: 7, orbit: 3 };
}

/** The blueprint a star draws with: the hero's own weapon, reshaped. */
export function reshape(bp: WeaponBlueprint, mod: WeaponMod | undefined): WeaponBlueprint {
  if (!mod) return bp;
  const t = mod.archetype ? TEMPLATE[mod.archetype] : undefined;
  if (mod.archetype && t) bp = { ...bp, ...t, archetype: mod.archetype, offhand: t.offhand };
  return {
    ...bp,
    length: Math.min(26, Math.round(bp.length * (mod.len ?? 1))),
    width: Math.min(5, bp.width + (mod.wid ?? 0)),
    guardStyle: mod.guard ?? bp.guardStyle,
    tipStyle: mod.tip ?? bp.tipStyle,
  };
}

type Pal = readonly [string, string, string, string];

export interface WeaponAuraParams {
  hx: number;
  hy: number;
  angle: number;
  /** Art-pixel length of the blade or shaft. */
  len: number;
  palette: Pal;
  time: number;
  form: number;
}

const px = (c: CanvasRenderingContext2D, col: string, x: number, y: number, w = 1, h = 1) => {
  c.fillStyle = col;
  c.fillRect(Math.round(x), Math.round(y), w, h);
};

function lineDots(c: CanvasRenderingContext2D, col: string, x0: number, y0: number, x1: number, y1: number, every = 1) {
  const n = Math.max(1, Math.round(Math.hypot(x1 - x0, y1 - y0)));
  for (let i = 0; i <= n; i += every) px(c, col, x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n);
}

/** Draws the element aura, ghost blade, energy blade and shards of a star's weapon on top of the weapon itself. */
export function drawWeaponEvolution(c: CanvasRenderingContext2D, mod: WeaponMod, p: WeaponAuraParams): void {
  const [dark, mid, bright, glow] = p.palette;
  const dx = Math.cos(p.angle);
  const dy = Math.sin(p.angle);
  const nx = -dy;
  const ny = dx;
  const t = p.time / 1000;
  const L = Math.max(6, p.len);
  const at = (u: number, off = 0): [number, number] => [p.hx + dx * (3 + L * u) + nx * off, p.hy + dy * (3 + L * u) + ny * off];
  const tipX = p.hx + dx * (3 + L);
  const tipY = p.hy + dy * (3 + L);

  if (mod.ghost) {
    // A dithered second blade, 3 px beside the first.
    for (let i = 2; i < L; i++) {
      if ((i + Math.floor(t * 8)) % 2) continue;
      const [x, y] = at(i / L, 3);
      px(c, p.form >= 4 ? glow : bright, x, y);
    }
  }
  if (mod.reach) {
    // An energy blade past the tip: a bright core that thins out.
    const r = mod.reach;
    lineDots(c, mid, tipX, tipY, tipX + dx * r, tipY + dy * r);
    lineDots(c, bright, tipX, tipY, tipX + dx * (r - 1), tipY + dy * (r - 1));
    lineDots(c, '#ffffff', tipX, tipY, tipX + dx * (r - 3), tipY + dy * (r - 3));
    px(c, glow, tipX + dx * (r + 1) + nx, tipY + dy * (r + 1) + ny);
  }

  // Fewer particles on a phone-sized screen.
  const small = typeof window !== 'undefined' && window.innerWidth < 640;
  const n = small ? 3 + p.form : 4 + p.form * 2;
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n;
    const ph = (t * (0.9 + (i % 3) * 0.25) + i * 0.37) % 1;
    const [x, y] = at(u, ((i % 3) - 1) * 1.5);
    switch (mod.fx) {
      case 'ember':
        px(c, ph < 0.4 ? glow : ph < 0.7 ? bright : mid, x + Math.sin(i * 2.1 + t * 4), y - ph * 7);
        break;
      case 'frost': {
        const len = 1 + (p.form >= 3 ? 1 : 0) + (p.form >= 4 ? 1 : 0);
        for (let k = 1; k <= len; k++) px(c, k === len ? '#ffffff' : bright, x + nx * k * (i % 2 ? 1 : -1), y + ny * k * (i % 2 ? 1 : -1));
        break;
      }
      case 'bolt': {
        if (Math.floor(t * 12 + i) % 3 === 0) break;
        const j = ((Math.floor(t * 14) + i) % 3 - 1) * 2;
        px(c, i % 2 ? '#ffffff' : glow, x + nx * j, y + ny * j);
        px(c, bright, x + nx * j + dx, y + ny * j + dy);
        break;
      }
      case 'shadow':
        px(c, ph < 0.5 ? mid : dark, x + Math.sin(i + t * 3) * 2, y - ph * 8, ph < 0.5 ? 2 : 1, ph < 0.5 ? 2 : 1);
        break;
      case 'blood':
        px(c, ph < 0.5 ? bright : mid, x, y + ph * 7, 1, ph < 0.4 ? 2 : 1);
        break;
      case 'light':
        if (ph < 0.55) {
          px(c, '#ffffff', x, y);
          if (ph < 0.3) {
            px(c, glow, x - 1, y);
            px(c, glow, x + 1, y);
            px(c, glow, x, y - 1);
            px(c, glow, x, y + 1);
          }
        }
        break;
      case 'leaf':
        px(c, i % 2 ? bright : mid, x + Math.sin(t * 3 + i) * 3, y - ph * 6 + 2, 2, 1);
        break;
      case 'water': {
        const w = Math.sin(t * 7 + i * 1.3) * 2.5;
        px(c, i % 2 ? bright : glow, x + nx * w, y + ny * w);
        break;
      }
      case 'wind': {
        const back = ph * 6;
        px(c, i % 2 ? bright : glow, x - dx * back, y - dy * back);
        px(c, mid, x - dx * (back + 1), y - dy * (back + 1));
        break;
      }
      case 'arcane':
        break;
      case 'cosmic':
        if (ph < 0.7) px(c, i % 2 ? '#ffffff' : glow, x + Math.sin(i * 5.3) * 4, y + Math.cos(i * 3.7) * 4);
        break;
      case 'time':
        break;
      case 'tech': {
        const on = Math.floor(t * 10) % n === i;
        px(c, on ? '#ffffff' : bright, x + nx * 3, y + ny * 3, 2, 2);
        px(c, on ? glow : mid, x - nx * 3, y - ny * 3, 2, 2);
        break;
      }
      case 'rock':
        px(c, i % 2 ? mid : bright, x + Math.sin(t * 2 + i * 2) * 3, y - ph * 3 - 2, 2, 2);
        break;
    }
  }
  if (mod.fx === 'arcane' || mod.fx === 'cosmic') {
    // A ring of runes turning around the tip.
    const r = 3 + p.form;
    for (let k = 0; k < 6; k++) {
      const a = t * 3 + (k * Math.PI) / 3;
      px(c, k % 2 ? glow : bright, tipX + Math.cos(a) * r, tipY + Math.sin(a) * r * 0.8);
    }
  }
  if (mod.fx === 'time') {
    // A clock face at the hilt: twelve ticks and one turning hand.
    const r = 5 + (p.form >= 4 ? 1 : 0);
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6;
      px(c, k % 3 ? mid : bright, p.hx + Math.cos(a) * r, p.hy + Math.sin(a) * r);
    }
    const a = t * 2.4;
    lineDots(c, '#ffffff', p.hx, p.hy, p.hx + Math.cos(a) * (r - 1), p.hy + Math.sin(a) * (r - 1));
  }
  if (mod.orbit) {
    for (let k = 0; k < mod.orbit; k++) {
      const a = t * 4 + (k * Math.PI * 2) / mod.orbit;
      const [mx, my] = at(0.55);
      const sx = mx + Math.cos(a) * 6;
      const sy = my + Math.sin(a) * 4;
      px(c, bright, sx, sy, 2, 2);
      px(c, '#ffffff', sx, sy, 1, 1);
    }
  }
}
