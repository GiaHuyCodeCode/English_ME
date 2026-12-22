import { BffRequestError } from '../api-client';
import { PVP_ERROR_TEXT } from './themes';

/** What to tell the player when a room request fails. */
export function messageFor(err: unknown): string {
  if (err instanceof BffRequestError) return (err.code && PVP_ERROR_TEXT[err.code]) || err.message;
  return 'Không kết nối được. Em thử lại nhé.';
}
