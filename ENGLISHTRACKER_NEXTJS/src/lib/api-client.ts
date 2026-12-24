import { isNetworkFailure, isOffline } from './offline';

export class BffRequestError extends Error {
  constructor(message: string, readonly status: number, readonly code?: string) {
    super(message);
  }
}

let lastMutationAt = 0;

/** Time of the most recent non-GET request; lets readers know whether an in-flight read predates a write. */
export function getLastMutationAt(): number {
  return lastMutationAt;
}

export async function bffFetch<T = any>(
  path: string,
  init: RequestInit & { skipWhenOffline?: boolean } = {},
): Promise<T> {
  const { skipWhenOffline, ...fetchInit } = init;
  if (skipWhenOffline && isOffline()) return undefined as T;
  try {
    return await bffFetchInner<T>(path, fetchInit);
  } catch (err) {
    if (skipWhenOffline && isNetworkFailure(err)) return undefined as T;
    throw err;
  }
}

async function bffFetchInner<T>(path: string, init: RequestInit): Promise<T> {
  const method = (init.method || 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD') lastMutationAt = Date.now();
  const headers = new Headers(init.headers);
  if (init.body && !(init.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  const res = await fetch(path, {
    ...init,
    headers,
    credentials: 'same-origin',
    cache: 'no-store',
    // Outlast the proxy's 55s backend wait: a waking backend answers instead of being cut off client-side.
    signal: init.signal || AbortSignal.timeout(58_000),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const errMsg = data?.message || data?.error || `HTTP ${res.status}`;
    const errCode = typeof data?.code === 'string' ? data.code : undefined;
    throw new BffRequestError(errMsg, res.status, errCode);
  }
  return data as T;
}

export async function uploadMediaFile(file: File | Blob, category: 'GRAMMAR_PDF' | 'TRACKING_IMAGE' | 'SENTENCE_AUDIO' | 'ASSIGNMENT_IMAGE', filename?: string) {
  const formData = new FormData();
  formData.append('file', file, filename || (file instanceof File ? file.name : 'upload.bin'));
  formData.append('category', category);

  const res = await fetch('/api/media/upload', {
    method: 'POST',
    body: formData,
    credentials: 'same-origin',
  });
  if (res.status === 413) {
    throw new Error(
      category === 'GRAMMAR_PDF'
        ? 'File PDF vượt quá giới hạn 4.5MB khi tải qua Vercel. Vui lòng nén nhỏ PDF hoặc dán link Google Drive.'
        : category === 'SENTENCE_AUDIO'
          ? 'Audio quá dài. Hãy rút ngắn kịch bản hoặc tách thành hai bài.'
          : 'Ảnh vượt quá giới hạn dung lượng cho phép.'
    );
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || data?.error || 'Không thể tải tệp lên máy chủ.');
  }
  return data as {
    fileId: string;
    url: string;
    originalName: string;
    contentType: string;
    sizeBytes: number;
  };
}
