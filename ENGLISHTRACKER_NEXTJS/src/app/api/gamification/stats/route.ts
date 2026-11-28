import { NextResponse } from 'next/server';
import { proxyJsonToBackend } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const assignmentId = searchParams.get('assignmentId');
  if (!assignmentId) {
    return NextResponse.json({ success: false, status: 400, code: 'VALIDATION_ERROR', message: 'Thiếu assignmentId.' }, { status: 400 });
  }
  const qs = new URLSearchParams();
  if (searchParams.get('studentId')) qs.set('studentId', searchParams.get('studentId')!);
  if (searchParams.get('cardCount')) qs.set('cardCount', searchParams.get('cardCount')!);
  const suffix = qs.toString() ? `?${qs.toString()}` : '';
  return proxyJsonToBackend(`/api/v1/gamification/assignments/${encodeURIComponent(assignmentId)}/stats${suffix}`, { method: 'GET' }, { requireAuth: true });
}
