'use client';

import { useEffect, useRef, useState } from 'react';
import { createFrameStats, perfSignals, type FrameSummary } from './perf-stats';

/** `?perf=1` turns the probe on for this tab (it stays across routes), `?perf=0` turns it off. */
function probeWanted(): boolean {
  const flag = new URLSearchParams(window.location.search).get('perf');
  try {
    if (flag === '1') window.sessionStorage.setItem('me_perf', '1');
    if (flag === '0') window.sessionStorage.removeItem('me_perf');
    return window.sessionStorage.getItem('me_perf') === '1';
  } catch {
    return flag === '1';
  }
}

const line = (s: FrameSummary) => `p50 ${s.p50} · p95 ${s.p95} · >33ms ${s.over33}/${s.frames} · long ${s.longTasks}`;

/** Frame times of the battle, split into exchanges (hero or boss moving) and the whole screen. */
export default function PerfProbe({ exchange }: { exchange: boolean }) {
  const [on, setOn] = useState(false);
  const [text, setText] = useState('');
  const worst = useRef<string[]>([]);
  const inExchange = useRef(exchange);
  inExchange.current = exchange;
  const stats = useRef({ exchange: createFrameStats(), screen: createFrameStats(), paint: createFrameStats() });

  useEffect(() => setOn(probeWanted()), []);

  useEffect(() => {
    if (!on) return;
    const { exchange: fight, screen, paint } = stats.current;
    perfSignals.onPaint = paint.push;
    // Ticks of an exchange that took long, or came late: where in the ultimate it was and who was busy.
    let lastTick = 0;
    // What else ran around a stall: timers (with the start of their code), animation / transition events.
    const log: { at: number; text: string }[] = [];
    const note = (at: number, text: string) => {
      log.push({ at, text });
      if (log.length > 80) log.shift();
    };
    const onNote = (e: Event) => note(performance.now(), String((e as CustomEvent).detail));
    window.addEventListener('me-perf', onNote);
    const realTimeout = window.setTimeout.bind(window);
    const realInterval = window.setInterval.bind(window);
    const wrap = (kind: string, fn: TimerHandler, ms?: number): TimerHandler => {
      if (typeof fn !== 'function') return fn;
      const name = fn.toString().replace(/\s+/g, ' ').slice(0, 60);
      return (...args: unknown[]) => {
        const t = performance.now();
        try {
          return (fn as (...a: unknown[]) => unknown)(...args);
        } finally {
          const took = performance.now() - t;
          if (took > 20 || kind === 'T') note(t, `${kind}${ms ?? ''} ${Math.round(took)}ms ${name}`);
        }
      };
    };
    window.setTimeout = ((fn: TimerHandler, ms?: number, ...a: unknown[]) => realTimeout(wrap('T', fn, ms), ms, ...a)) as typeof window.setTimeout;
    window.setInterval = ((fn: TimerHandler, ms?: number, ...a: unknown[]) => realInterval(wrap('I', fn, ms), ms, ...a)) as typeof window.setInterval;
    const onAnim = (e: Event) => {
      const el = e.target as HTMLElement | null;
      note(performance.now(), `${e.type} ${(e as AnimationEvent).animationName ?? (e as TransitionEvent).propertyName ?? ''} ${String(el?.className ?? '').slice(0, 30)}`);
    };
    // Speech: how long speak() / cancel() block, and when an utterance starts and ends.
    const synth = typeof window.speechSynthesis !== 'undefined' ? window.speechSynthesis : null;
    const realSpeak = synth?.speak.bind(synth);
    const realCancel = synth?.cancel.bind(synth);
    if (synth && realSpeak && realCancel) {
      synth.speak = (u: SpeechSynthesisUtterance) => {
        const t = performance.now();
        u.addEventListener('start', () => note(performance.now(), 'speech start'));
        u.addEventListener('end', () => note(performance.now(), 'speech end'));
        u.addEventListener('error', () => note(performance.now(), 'speech error'));
        try {
          return realSpeak(u);
        } finally {
          note(t, `speak() ${Math.round(performance.now() - t)}ms`);
        }
      };
      synth.cancel = () => {
        const t = performance.now();
        try {
          return realCancel();
        } finally {
          note(t, `cancel() ${Math.round(performance.now() - t)}ms`);
        }
      };
    }
    const animEvents = ['animationstart', 'animationend', 'transitionend'];
    animEvents.forEach((n) => window.addEventListener(n, onAnim, true));
    perfSignals.onTick = (bodyMs, phase) => {
      const now = performance.now();
      const gap = lastTick ? now - lastTick : 0;
      const before = lastTick;
      lastTick = now;
      if (bodyMs > 40 || (gap > 100 && gap < 2000)) {
        const inWindow = log.filter((l) => l.at >= before - 30 && l.at <= now);
        const fmt = (l: { at: number; text: string }) => `  ${Math.round(l.at - before)}ms: ${l.text}`;
        // Timers and speech first (the animation events all pile up at the end of a stall and would crowd them out).
        const around = [
          ...inWindow.filter((l) => !/^(animation|transition)/.test(l.text)).map(fmt).slice(-10),
          ...inWindow.filter((l) => /^(animation|transition)/.test(l.text)).map(fmt).slice(0, 3),
        ];
        const lastSpeech = log.filter((l) => /^(speak|speech|cancel|sfx|ctx)/.test(l.text)).slice(-3).map((l) => `  (trước khựng ${Math.round(before - l.at)}ms) ${l.text}`);
        worst.current = [...worst.current.slice(-2), `${phase}: việc ${Math.round(bodyMs)}ms · cách khung trước ${Math.round(gap)}ms`, ...around, ...lastSpeech];
      }
    };
    let raf = 0;
    let last = 0;
    const tick = (now: number) => {
      if (last) {
        screen.push(now - last);
        if (inExchange.current) fight.push(now - last);
      }
      last = now;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    // iOS Safari has no long-task entries: the frame times still tell the story there.
    let observer: PerformanceObserver | null = null;
    if (typeof PerformanceObserver !== 'undefined' && PerformanceObserver.supportedEntryTypes?.includes('longtask')) {
      observer = new PerformanceObserver((list) => {
        for (let i = 0; i < list.getEntries().length; i++) {
          screen.longTask();
          if (inExchange.current) fight.longTask();
        }
      });
      observer.observe({ type: 'longtask' });
    }
    const report = setInterval(() => {
      const p = paint.summary();
      setText(`Lượt đánh: ${line(fight.summary())}\nCả màn: ${line(screen.summary())}\nVẽ effect: p50 ${p.p50} · p95 ${p.p95} · max ${p.max} · >33ms ${p.over33}/${p.frames}` + (worst.current.length ? `\nKhựng:\n${worst.current.join('\n')}` : ''));
    }, 1000);
    return () => {
      window.removeEventListener('me-perf', onNote);
      cancelAnimationFrame(raf);
      clearInterval(report);
      perfSignals.onPaint = null;
      perfSignals.onTick = null;
      window.setTimeout = realTimeout as typeof window.setTimeout;
      window.setInterval = realInterval as typeof window.setInterval;
      if (synth && realSpeak && realCancel) {
        synth.speak = realSpeak;
        synth.cancel = realCancel;
      }
      animEvents.forEach((n) => window.removeEventListener(n, onAnim, true));
      observer?.disconnect();
    };
  }, [on]);

  if (!on) return null;

  const copy = () => {
    const report = `${text}\n${navigator.userAgent}`;
    // The clipboard needs https: on a phone over the local network, show the text to copy by hand.
    (navigator.clipboard?.writeText(report) ?? Promise.reject()).catch(() => window.prompt('Sao chép số đo', report));
  };
  const reset = () => {
    stats.current.exchange.reset();
    stats.current.screen.reset();
    stats.current.paint.reset();
    worst.current = [];
  };

  return (
    <div className="fixed bottom-1 left-1 z-[200] max-w-[96vw] rounded bg-black/85 px-2 py-1 font-mono text-xs text-white">
      <pre className="whitespace-pre-wrap">{text || 'Đang đo…'}</pre>
      <button type="button" className="mr-3 min-h-[32px] underline" onClick={copy}>Sao chép</button>
      <button type="button" className="min-h-[32px] underline" onClick={reset}>Đo lại</button>
    </div>
  );
}
