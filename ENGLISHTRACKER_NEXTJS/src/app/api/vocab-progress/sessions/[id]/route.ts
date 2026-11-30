import { proxyJsonToBackend } from '@/lib/bff-proxy';

export async function POST(request: Request, { params }: { params: { id: string } }) {
  return proxyJsonToBackend(`/api/v1/vocab-progress/sessions/${encodeURIComponent(params.id)}`, {
    method: 'POST',
    body: await request.text(),
  }, { requireAuth: true });
}
