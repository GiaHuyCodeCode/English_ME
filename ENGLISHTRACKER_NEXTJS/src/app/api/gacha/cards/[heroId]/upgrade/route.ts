import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function POST(_request: Request, { params }: { params: { heroId: string } }) {
  return proxyJsonToBackend(`/api/v1/gacha/cards/${encodeURIComponent(params.heroId)}/upgrade`, { method: 'POST' }, { requireAuth: true });
}
