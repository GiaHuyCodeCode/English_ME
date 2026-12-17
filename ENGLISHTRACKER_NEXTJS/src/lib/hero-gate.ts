import type { HeroGateSnapshot } from './types';

export const ENABLE_RACE = false;

export function isHeroGateBlocked(gate: HeroGateSnapshot | null | undefined): boolean {
  if (!gate) return false;
  return Boolean(gate.gateRequired || gate.heroCount === 0 || gate.starterLeft > 0);
}

export function sanitizeReturnTo(raw: string | null | undefined, fallback = '/student'): string {
  if (!raw || typeof raw !== 'string') return fallback;
  if (/[\u0000-\u001f\u007f\\]/.test(raw)) return fallback;
  const trimmed = raw.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) return fallback;
  if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed) || /^\/[^?#]*:/i.test(trimmed)) return fallback;
  try {
    const decoded = decodeURIComponent(trimmed);
    if (decoded.startsWith('//') || /[\u0000-\u001f\u007f\\]/.test(decoded)) return fallback;
    if (/^[a-z][a-z0-9+.-]*:/i.test(decoded) || /^\/[^?#]*:/i.test(decoded)) return fallback;
  } catch {
    return fallback;
  }
  return trimmed;
}

export function buildHeroGateRedirect(returnTo?: string | null): string {
  const safeReturn = sanitizeReturnTo(returnTo, '/');
  const params = new URLSearchParams({
    need: 'hero',
    returnTo: safeReturn,
  });
  return `/student/tui-me?${params.toString()}`;
}
