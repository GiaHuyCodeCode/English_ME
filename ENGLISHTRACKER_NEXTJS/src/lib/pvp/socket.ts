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

const RECONNECT_DELAYS_MS = [500, 1000, 2000];

/** attempt is 1-based; -1 means give up (the 10 s reconnect grace on the server is spent). */
export function reconnectDelayMs(attempt: number): number {
  return RECONNECT_DELAYS_MS[attempt - 1] ?? -1;
}

export interface PvpSocketOptions {
  onMessage(msg: ServerMessage): void;
  onStatus(status: 'connecting' | 'open' | 'closed'): void;
  getTicket(): Promise<string>;
  baseUrl: string | undefined;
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

  const stopPing = () => {
    if (pingTimer) clearInterval(pingTimer);
    pingTimer = null;
  };

  const send = (msg: ClientMessage) => {
    if (ws && ws.readyState === 1) ws.send(JSON.stringify(msg));
  };

  const scheduleRetry = () => {
    attempt += 1;
    const delay = reconnectDelayMs(attempt);
    if (delay < 0) {
      opts.onStatus('closed');
      return;
    }
    opts.onStatus('connecting');
    retryTimer = setTimeout(connect, delay);
  };

  async function connect() {
    if (closedByUser) return;
    try {
      const ticket = await opts.getTicket();
      if (closedByUser) return;
      const socket = new WebSocket(pvpSocketUrl(opts.baseUrl, ticket));
      ws = socket;
      socket.onopen = () => {
        attempt = 0;
        opts.onStatus('open');
        stopPing();
        pingTimer = setInterval(() => send({ type: 'ping', data: { t: now() } }), PING_EVERY_MS);
      };
      socket.onmessage = (ev) => {
        let msg: ServerMessage;
        try {
          msg = JSON.parse(String(ev.data));
        } catch {
          return;
        }
        if (msg.type === 'pong') send({ type: 'rtt', data: { ms: Math.max(0, now() - msg.data.t) } });
        opts.onMessage(msg);
      };
      socket.onclose = () => {
        stopPing();
        if (ws === socket) ws = null;
        if (!closedByUser) scheduleRetry();
      };
      socket.onerror = () => socket.close();
    } catch {
      if (!closedByUser) scheduleRetry();
    }
  }

  opts.onStatus('connecting');
  void connect();

  return {
    send,
    close() {
      closedByUser = true;
      stopPing();
      if (retryTimer) clearTimeout(retryTimer);
      ws?.close();
      ws = null;
      opts.onStatus('closed');
    },
  };
}
