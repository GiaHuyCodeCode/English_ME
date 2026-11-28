import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function POST(_request: Request, { params }: { params: { studentId: string } }) {
  return proxyJsonToBackend(
    `/api/v1/vocab-progress/recalculate/${encodeURIComponent(params.studentId)}`,
    { method: 'POST' },
    { requireAuth: true }
  );
}
