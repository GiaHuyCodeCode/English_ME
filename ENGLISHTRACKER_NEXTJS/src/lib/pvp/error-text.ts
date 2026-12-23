import { BffRequestError } from '../api-client';
import { PVP_ERROR_TEXT } from './themes';

/** What to tell the player when a room request fails: never a status code or an English server phrase. */
export function messageFor(err: unknown): string {
  if (!(err instanceof BffRequestError)) return 'Không kết nối được. Em thử lại nhé.';
  if (err.code && PVP_ERROR_TEXT[err.code]) return PVP_ERROR_TEXT[err.code];
  // The server's own sentences are in Vietnamese; plain ASCII is a status line such as "HTTP 404" or "Not Found".
  if (err.status < 500 && /[^\x00-\x7F]/.test(err.message)) return err.message;
  return 'Đấu trường chưa trả lời. Em đợi một chút rồi thử lại nhé.';
}
