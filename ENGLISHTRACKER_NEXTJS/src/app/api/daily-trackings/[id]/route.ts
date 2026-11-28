import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const body = await request.text();
  return proxyJsonToBackend(`/api/v1/daily-trackings/${encodeURIComponent(params.id)}`, { method: 'PATCH', body }, { requireAuth: true });
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  return proxyJsonToBackend(`/api/v1/daily-trackings/${encodeURIComponent(params.id)}`, { method: 'DELETE' }, { requireAuth: true });
}
