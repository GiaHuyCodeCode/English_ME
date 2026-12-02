import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const qs = new URLSearchParams();
  const range = searchParams.get('range');
  const refDate = searchParams.get('refDate');
  if (range) qs.set('range', range);
  if (refDate) qs.set('refDate', refDate);
  const suffix = qs.toString() ? `?${qs.toString()}` : '';
  return proxyJsonToBackend(
    `/api/v1/gamification/class-leaderboard${suffix}`,
    { method: 'GET' },
    { requireAuth: true }
  );
}
