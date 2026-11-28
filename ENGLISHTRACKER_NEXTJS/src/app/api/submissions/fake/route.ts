import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function DELETE() {
  return proxyJsonToBackend('/api/v1/submissions/fake', { method: 'DELETE' }, { requireAuth: true });
}
