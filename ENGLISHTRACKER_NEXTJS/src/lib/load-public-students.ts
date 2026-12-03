import type { Student } from './types';

export const STUDENT_LOAD_ATTEMPTS = 6; // ~2 min: covers a Spring Boot cold start after idle
export type StudentLoadProgress = { completed: number; attempt: number; message: string };

export async function loadPublicStudents(
  signal: AbortSignal,
  onProgress: (progress: StudentLoadProgress) => void,
): Promise<Student[]> {
  for (let attempt = 1; attempt <= STUDENT_LOAD_ATTEMPTS; attempt++) {
    signal.throwIfAborted();
    onProgress({ completed: 0, attempt, message: 'Đang chờ máy chủ phản hồi.' });
    const controller = new AbortController();
    const abort = () => controller.abort(signal.reason);
    signal.addEventListener('abort', abort, { once: true });
    const timeout = setTimeout(() => controller.abort(new DOMException('Quá thời gian chờ', 'TimeoutError')), 25_000);
    let retryable = true;
    try {
      const response = await fetch('/api/students?public=true', {
        cache: 'no-store', signal: controller.signal,
      });
      retryable = [502, 503, 504].includes(response.status);
      if (!response.ok) {
        const data = await response.json().catch(() => null);
        throw new Error(`HTTP ${response.status}: ${data?.message || 'Máy chủ chưa tải được danh sách.'}`);
      }
      onProgress({ completed: 1, attempt, message: 'Máy chủ đã phản hồi. Đang đọc và kiểm tra danh sách.' });
      const data: unknown = await response.json();
      if (!Array.isArray(data) || data.some(student => !student || typeof student.id !== 'string' || typeof student.name !== 'string')) {
        throw new Error('Danh sách học viên trả về không đúng định dạng.');
      }
      onProgress({ completed: 2, attempt, message: 'Danh sách đã sẵn sàng.' });
      return data as Student[];
    } catch (error) {
      signal.throwIfAborted();
      const message = controller.signal.aborted
        ? 'Máy chủ chưa phản hồi trong 25 giây.'
        : error instanceof Error ? error.message : 'Mất kết nối tới máy chủ.';
      if (!retryable || attempt === STUDENT_LOAD_ATTEMPTS) throw new Error(message);
      onProgress({ completed: 0, attempt, message: `${message} Tự thử lại sau 2 giây.` });
    } finally {
      clearTimeout(timeout);
      signal.removeEventListener('abort', abort);
    }
    await new Promise(resolve => setTimeout(resolve, 2_000));
  }
  throw new Error('Không tải được danh sách học viên.');
}
