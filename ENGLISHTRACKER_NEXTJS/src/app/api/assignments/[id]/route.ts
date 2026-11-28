import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const { searchParams } = new URL(request.url);
  const qs = searchParams.toString();
  const suffix = qs ? `?${qs}` : '';
  return proxyJsonToBackend(`/api/v1/assignments/${encodeURIComponent(params.id)}${suffix}`, { method: 'GET' }, { requireAuth: true });
}

export async function PUT(request: Request, { params }: { params: { id: string } }) {
  const body = await request.text();
  return proxyJsonToBackend(`/api/v1/assignments/${encodeURIComponent(params.id)}`, { method: 'PUT', body }, { requireAuth: true });
}

export async function PATCH(request: Request, { params }: { params: { id: string } }) {
  const body = await request.text();
  return proxyJsonToBackend(`/api/v1/assignments/${encodeURIComponent(params.id)}`, { method: 'PATCH', body }, { requireAuth: true });
}

export async function DELETE(_request: Request, { params }: { params: { id: string } }) {
  return proxyJsonToBackend(`/api/v1/assignments/${encodeURIComponent(params.id)}`, { method: 'DELETE' }, { requireAuth: true });
}
