import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function GET(_request: Request, { params }: { params: { id: string } }) {
  return proxyJsonToBackend(`/api/v1/students/${encodeURIComponent(params.id)}/insights`, { method: 'GET' }, { requireAuth: true });
}
