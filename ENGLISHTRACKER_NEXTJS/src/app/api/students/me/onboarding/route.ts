import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function PUT(request: Request) {
  const body = await request.text();
  return proxyJsonToBackend('/api/v1/students/me/onboarding', { method: 'PUT', body }, { requireAuth: true });
}
