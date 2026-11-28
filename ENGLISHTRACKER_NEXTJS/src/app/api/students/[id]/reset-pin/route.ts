import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function POST(request: Request, { params }: { params: { id: string } }) {
  const body = await request.text();
  return proxyJsonToBackend(
    `/api/v1/students/${encodeURIComponent(params.id)}/reset-pin`,
    { method: 'POST', body: body || '{}' },
    { requireAuth: true }
  );
}
