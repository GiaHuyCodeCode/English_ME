import type { ClientMessage, ServerMessage } from './protocol';

export function pvpSocketUrl(base: string | undefined, ticket: string): string {
  if (!base) throw new Error('NEXT_PUBLIC_PVP_WS_URL is not configured');
  const wsBase = base.replace(/\/+$/, '').replace(/^http/i, 'ws');
  return `${wsBase}/ws/pvp?ticket=${encodeURIComponent(ticket)}`;
}

/**
 * Where the PvP socket connects. A configured address that points at a real host wins; otherwise (unset, or the
 * old `localhost` default that only works on the server's own machine) the socket uses the page's own address,
 * which the site forwards to the backend. Pure so it can be tested.
 */
export function pvpBaseUrl(configured: string | undefined, loc: { protocol: string; host: string }): string {
  const trimmed = (configured ?? '').trim();
  if (trimmed) {
    try {
      const host = new URL(trimmed.replace(/^ws/i, 'http')).hostname;
      if (host !== 'localhost' && host !== '127.0.0.1' && host !== '::1' && host !== '[::1]') return trimmed;
    } catch { /* fall through to the page address */ }
  }
  return `${loc.protocol === 'https:' ? 'wss' : 'ws'}://${loc.host}`;
}

/** Every address worth trying, in order: a configured real host, the page's own address, then the backend port on the page's host. */
export function pvpCandidateBases(configured: string | undefined, loc: { protocol: string; host: string; hostname: string }): string[] {
  const secure = loc.protocol === 'https:';
  const list = [pvpBaseUrl(configured, loc)];
  const own = `${secure ? 'wss' : 'ws'}://${loc.host}`;
  if (!list.includes(own)) list.push(own);
  if (!secure) list.push(`ws://${loc.hostname}:8080`);
  return list.filter((u, i) => list.indexOf(u) === i);
}

const RECONNECT_DELAYS_MS = [500, 1000, 2000];
const FIRST_CONNECT_DELAYS_MS = [500, 1000, 2000, 2000, 2000, 2000];

/** Delay before the next try; a connection that never opened is retried longer (and over every address) before giving up. */
export function connectDelayMs(attempt: number, everOpened: boolean): number {
  return (everOpened ? RECONNECT_DELAYS_MS : FIRST_CONNECT_DELAYS_MS)[attempt - 1] ?? -1;
}

/** attempt is 1-based; -1 means give up (the 10 s reconnect grace on the server is spent). */
export function reconnectDelayMs(attempt: number): number {
  return RECONNECT_DELAYS_MS[attempt - 1] ?? -1;
}

export interface PvpSocketOptions {
  onMessage(msg: ServerMessage): void;
  onStatus(status: 'connecting' | 'open' | 'closed', detail?: string): void;
  getTicket(): Promise<string>;
  baseUrl?: string | undefined;
  /** Addresses tried in turn; wins over baseUrl. */
  baseUrls?: string[];
  now?: () => number;
}

const PING_EVERY_MS = 2000;

export function createPvpSocket(opts: PvpSocketOptions) {
  const now = opts.now ?? (() => Date.now());
  let ws: WebSocket | null = null;
  let pingTimer: ReturnType<typeof setInterval> | null = null;
  let retryTimer: ReturnType<typeof setTimeout> | null = null;
  let attempt = 0;
  let closedByUser = false;
  let everOpened = false;
  let lastDetail = '';
  let lastMsgAt = now();
  const bases = opts.baseUrls && opts.baseUrls.length ? opts.baseUrls : [opts.baseUrl];

  const stopPing = () => {
    if (pingTimer) clearInterval(pingTimer);
    pingTimer = null;
  };

  // An answer typed while the phone's socket is dead (or dies as it is sent) is kept and sent as soon as a socket is open
  // again: the server ignores one for a word that is already over, so replaying is safe.
  let pendingAnswer: ClientMessage | null = null;
  const send = (msg: ClientMessage) => {
    if (msg.type === 'answer') {
      pendingAnswer = msg;
      if (ws && ws.readyState === 1) {
        try { ws.send(JSON.stringify(msg)); } catch { return; }
        // No sign of life from the server shortly after: the socket is a zombie. Replace it; the answer is replayed.
        const sentAt = now();
        setTimeout(() => {
          if (pendingAnswer === msg && lastMsgAt < sentAt) { send({ type: 'ping', data: { t: sentAt } }); setTimeout(() => { if (pendingAnswer === msg && lastMsgAt < sentAt) recycle(); }, 1200); }
        }, 1500);
      }
      return;
    }
    if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg));
  };

  const scheduleRetry = () => {
    attempt += 1;
    const delay = connectDelayMs(attempt, everOpened);
    if (delay < 0) {
      opts.onStatus('closed', lastDetail);
      return;
    }
    opts.onStatus('connecting', lastDetail);
    retryTimer = setTimeout(() => { retryTimer = null; void connect(); }, delay);
  };

  async function connect() {
    if (closedByUser) return;
    let step = 'ticket';
    try {
      const ticket = await opts.getTicket();
      if (closedByUser) return;
      step = 'socket';
      const base = bases[attempt % bases.length];
      const socket = new WebSocket(pvpSocketUrl(base, ticket));
      ws = socket;
      socket.onopen = () => {
        attempt = 0;
        everOpened = true;
        lastDetail = '';
        opts.onStatus('open');
        if (pendingAnswer) { const m = pendingAnswer; pendingAnswer = null; try { socket.send(JSON.stringify(m)); } catch { /* retried on the next open */ pendingAnswer = m; } }
        stopPing();
        pingTimer = setInterval(() => send({ type: 'ping', data: { t: now() } }), PING_EVERY_MS);
      };
      socket.onmessage = (ev) => {
        lastMsgAt = now();
        let msg: ServerMessage;
        try {
          msg = JSON.parse(String(ev.data));
        } catch {
          return;
        }
        if (msg.type === 'race_judgment' || msg.type === 'race_wrong' || msg.type === 'answer_rejected' || msg.type === 'race_corner' || msg.type === 'question_result' || msg.type === 'audition_judgment' || msg.type === 'question_start') pendingAnswer = null;
        if (msg.type === 'pong') send({ type: 'rtt', data: { ms: Math.max(0, now() - msg.data.t) } });
        opts.onMessage(msg);
      };
      socket.onclose = () => {
        if (!everOpened) lastDetail = `Không mở được kết nối tới ${base.replace(/^wss?:\/\//, '')}`;
        stopPing();
        if (ws === socket) ws = null;
        if (!closedByUser) scheduleRetry();
      };
      socket.onerror = () => socket.close();
    } catch (e) {
      lastDetail = step === 'ticket' ? `Không lấy được vé vào phòng (${e instanceof Error ? e.message : 'lỗi mạng'})` : 'Không tạo được kết nối';
      if (!closedByUser) scheduleRetry();
    }
  }

  /** Drops a socket the phone has quietly killed and opens a fresh one at once; the server then re-sends the open word or the result. */
  const recycle = () => {
    if (closedByUser) return;
    if (retryTimer) clearTimeout(retryTimer);
    const old = ws;
    ws = null;
    stopPing();
    if (old) { old.onopen = null; old.onmessage = null; old.onclose = null; old.onerror = null; try { old.close(); } catch { /* already gone */ } }
    attempt = 0;
    opts.onStatus('connecting', lastDetail);
    void connect();
  };

  // iPhone Safari suspends sockets while the screen is off or the tab is in the background, often without a close event.
  // When the page comes back, a socket that does not answer a ping at once is replaced.
  let probe: ReturnType<typeof setTimeout> | null = null;
  const wake = () => {
    if (closedByUser || typeof document === 'undefined' || document.visibilityState !== 'visible') return;
    if (!ws || ws.readyState > 1) { if (!retryTimer) recycle(); return; }
    if (ws.readyState !== 1) return;
    const sentAt = now();
    send({ type: 'ping', data: { t: sentAt } });
    if (probe) clearTimeout(probe);
    probe = setTimeout(() => { if (lastMsgAt < sentAt) recycle(); }, 1500);
  };
  if (typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('pageshow', wake);
    window.addEventListener('online', wake);
  }

  opts.onStatus('connecting');
  void connect();

  return {
    send,
    close() {
      closedByUser = true;
      stopPing();
      if (probe) clearTimeout(probe);
      if (typeof document !== 'undefined') {
        document.removeEventListener('visibilitychange', wake);
        window.removeEventListener('pageshow', wake);
        window.removeEventListener('online', wake);
      }
      if (retryTimer) clearTimeout(retryTimer);
      ws?.close();
      ws = null;
      opts.onStatus('closed');
    },
  };
}
