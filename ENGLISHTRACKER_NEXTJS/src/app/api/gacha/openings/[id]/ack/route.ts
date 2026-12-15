import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function POST(_request: Request, { params }: { params: { id: string } }) {
  return proxyJsonToBackend(`/api/v1/gacha/openings/${encodeURIComponent(params.id)}/ack`, { method: 'POST' }, { requireAuth: true });
}
