import { proxyJsonToBackend } from '@/lib/bff-proxy';

export async function GET() {
  return proxyJsonToBackend('/api/v1/vocab-progress/leaderboard', {}, { requireAuth: true });
}
