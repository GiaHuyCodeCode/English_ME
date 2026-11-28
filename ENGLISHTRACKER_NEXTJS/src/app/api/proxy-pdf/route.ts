import { NextResponse } from 'next/server';
import { getAuthTokenFromCookie } from '@/lib/bff-proxy';

export const dynamic = 'force-dynamic';

const pdfBufferCache = new Map<string, { buffer: Buffer; contentType: string; time: number }>();
const PDF_CACHE_TTL = 1000 * 60 * 60;
const PDF_CACHE_MAX_ENTRIES = 50;

function setPdfCache(key: string, value: { buffer: Buffer; contentType: string; time: number }) {
  if (pdfBufferCache.has(key)) {
    pdfBufferCache.delete(key);
  } else if (pdfBufferCache.size >= PDF_CACHE_MAX_ENTRIES) {
    const oldestKey = pdfBufferCache.keys().next().value;
    if (oldestKey) pdfBufferCache.delete(oldestKey);
  }
  pdfBufferCache.set(key, value);
}

function isPrivateIpv4(host: string): boolean {
  const ipv4 = host.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!ipv4) return false;
  const [a, b] = [Number(ipv4[1]), Number(ipv4[2])];
  if (a === 10 || a === 127 || a === 0) return true;
  if (a === 169 && b === 254) return true;
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a === 100 && b >= 64 && b <= 127) return true;
  return false;
}

function isPrivateOrLocalHostname(hostname: string): boolean {
  const raw = hostname.toLowerCase().trim();
  const h = raw.startsWith('[') && raw.endsWith(']') ? raw.slice(1, -1) : raw;
  if (
    h === 'localhost' ||
    h === 'backend' ||
    h === 'postgres' ||
    h === '127.0.0.1' ||
    h === '::1' ||
    h === '::' ||
    h === '0.0.0.0' ||
    h.endsWith('.local') ||
    h.endsWith('.internal') ||
    h.endsWith('.localhost') ||
    !h.includes('.')
  ) {
    return true;
  }
  if (isPrivateIpv4(h)) return true;
  if (h.startsWith('::ffff:')) {
    const mapped = h.slice('::ffff:'.length);
    if (isPrivateIpv4(mapped)) return true;
    const hexMatch = mapped.match(/^([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
    if (hexMatch) {
      const hi = parseInt(hexMatch[1], 16);
      const lo = parseInt(hexMatch[2], 16);
      const v4 = `${(hi >> 8) & 0xff}.${hi & 0xff}.${(lo >> 8) & 0xff}.${lo & 0xff}`;
      if (isPrivateIpv4(v4)) return true;
    }
  }
  if (h.startsWith('fe80:') || h.startsWith('fc') || h.startsWith('fd')) {
    return true;
  }
  return false;
}

function validateExternalUrl(urlStr: string): URL | null {
  try {
    const u = new URL(urlStr);
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return null;
    if (isPrivateOrLocalHostname(u.hostname)) return null;
    return u;
  } catch {
    return null;
  }
}

async function fetchSafeExternal(urlStr: string, headers?: Record<string, string>, maxRedirects = 4): Promise<Response> {
  let current = urlStr;
  for (let i = 0; i <= maxRedirects; i++) {
    const parsed = validateExternalUrl(current);
    if (!parsed) {
      throw new Error('Blocked unsafe target URL');
    }
    const res = await fetch(parsed.toString(), {
      method: 'GET',
      headers,
      redirect: 'manual',
      signal: AbortSignal.timeout(20000),
    });
    if (res.status >= 300 && res.status < 400) {
      const location = res.headers.get('location');
      if (!location) break;
      current = new URL(location, parsed).toString();
      continue;
    }
    return res;
  }
  throw new Error('Too many redirects');
}

export async function GET(request: Request) {
  try {
    const token = getAuthTokenFromCookie();
    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    let targetUrl = searchParams.get('url');

    if (!targetUrl || targetUrl === 'undefined' || targetUrl === 'null' || targetUrl.startsWith('[object')) {
      return NextResponse.json({ error: 'Invalid or missing url query parameter' }, { status: 400 });
    }

    const cachedPdf = pdfBufferCache.get(targetUrl);
    if (cachedPdf && (Date.now() - cachedPdf.time < PDF_CACHE_TTL)) {
      return new Response(new Uint8Array(cachedPdf.buffer), {
        headers: {
          'Content-Type': cachedPdf.contentType,
          'Cache-Control': 'private, max-age=3600',
        },
      });
    }

    if (targetUrl.startsWith('data:')) {
      const commaIdx = targetUrl.indexOf(',');
      if (commaIdx !== -1) {
        const header = targetUrl.substring(0, commaIdx);
        const mimeMatch = header.match(/data:(.*?);/);
        const contentType = mimeMatch ? mimeMatch[1] : 'application/pdf';
        const base64Data = targetUrl.substring(commaIdx + 1);
        const buffer = Buffer.from(base64Data, 'base64');
        setPdfCache(targetUrl, { buffer, contentType, time: Date.now() });
        return new Response(new Uint8Array(buffer), {
          headers: {
            'Content-Type': contentType,
            'Cache-Control': 'private, max-age=3600',
          },
        });
      }
    }

    if (!validateExternalUrl(targetUrl)) {
      return NextResponse.json({ error: 'Blocked unsafe target URL' }, { status: 403 });
    }

    let fileId: string | null = null;
    if (targetUrl.includes('drive.google.com/file/d/')) {
      const match = targetUrl.match(/drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/);
      if (match?.[1]) {
        fileId = match[1];
        targetUrl = `https://drive.google.com/uc?export=download&confirm=no_antivirus&id=${fileId}`;
      }
    } else if (targetUrl.includes('drive.google.com/open?id=')) {
      const match = targetUrl.match(/id=([a-zA-Z0-9_-]+)/);
      if (match?.[1]) {
        fileId = match[1];
        targetUrl = `https://drive.google.com/uc?export=download&confirm=no_antivirus&id=${fileId}`;
      }
    } else if (targetUrl.includes('drive.google.com/uc?') && !targetUrl.includes('confirm=no_antivirus')) {
      targetUrl += '&confirm=no_antivirus';
    }

    const uaHeaders = {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
    };

    let res: Response;
    try {
      res = await fetchSafeExternal(targetUrl, uaHeaders);
    } catch (primaryErr) {
      if (fileId) {
        const fallbackUrl = `https://lh3.googleusercontent.com/u/0/d/${fileId}`;
        res = await fetchSafeExternal(fallbackUrl, uaHeaders);
      } else {
        throw primaryErr;
      }
    }

    if (!res.ok && fileId) {
      const fallbackUrl2 = `https://drive.google.com/uc?id=${fileId}&export=download`;
      const resFallback = await fetchSafeExternal(fallbackUrl2, uaHeaders);
      if (resFallback.ok) res = resFallback;
    }

    if (!res.ok) {
      throw new Error(`Failed to fetch PDF from target URL. Status: ${res.status}`);
    }

    const contentType = res.headers.get('content-type') || 'application/pdf';
    const blob = await res.blob();
    const buffer = Buffer.from(await blob.arrayBuffer());

    setPdfCache(targetUrl, { buffer, contentType, time: Date.now() });

    return new Response(new Uint8Array(buffer), {
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'private, max-age=3600',
      },
    });
  } catch (error: any) {
    console.error('Error proxying PDF request:', error);
    return NextResponse.json({ error: error.message || 'Failed to proxy PDF' }, { status: 500 });
  }
}
