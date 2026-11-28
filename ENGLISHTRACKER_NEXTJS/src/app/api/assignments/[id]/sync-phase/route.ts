import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const body = await request.text();
  return proxyJsonToBackend(
    `/api/v1/assignments/${encodeURIComponent(params.id)}/sync-phase`,
    { method: 'POST', body },
    { requireAuth: true }
  );
}
