import { useCallback, useEffect, useRef, useState } from 'react';
import { safeLocalStorageGet, safeLocalStorageSet } from '@/lib/local-store';
import { createMic, createRecording, createTalk, listenLong, type Recognizer, type Talk, type VoiceRecorder } from '@/lib/speaking-session';
import { useSpeechRecognition } from './useSpeechRecognition';
import { LANGUAGE } from '@/lib/language';

let globalAudioCtx: AudioContext | null = null;
function getGlobalAudioContext() {
  if (!globalAudioCtx && typeof window !== 'undefined') {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      globalAudioCtx = new AudioCtx();
    }
  }
  return globalAudioCtx;
}

function useWaveform(stream: MediaStream | null): number[] {
  const [bars, setBars] = useState<number[]>([0, 0, 0, 0, 0, 0, 0]);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    if (!stream) {
      setBars([0, 0, 0, 0, 0, 0, 0]);
      return;
    }
    const ctx = getGlobalAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => { });
    }
    const source = ctx.createMediaStreamSource(stream);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.6;
    source.connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);
    const BAR_COUNT = 7;

    const tick = () => {
      analyser.getByteFrequencyData(data);
      const newBars = Array.from({ length: BAR_COUNT }, (_, i) => {
        const binIndex = 2 + i * 3;
        const value = data[binIndex] || 0;
        return Math.min(1, value / 180);
      });
      setBars(newBars);
      rafRef.current = requestAnimationFrame(tick);
    };
    tick();

    return () => {
      cancelAnimationFrame(rafRef.current);
      setBars([0, 0, 0, 0, 0, 0, 0]);
      source.disconnect();
    };
  }, [stream]);

  return bars;
}

/** Records what this browser can: webm, then mp4, then its own default. */
function recordVoice(stream: MediaStream): VoiceRecorder | null {
  if (typeof MediaRecorder === 'undefined') return null;
  const type = ['audio/webm', 'audio/mp4'].find((t) => MediaRecorder.isTypeSupported(t)) ?? '';
  let recorder: MediaRecorder;
  try {
    recorder = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
  } catch {
    recorder = new MediaRecorder(stream);
  }
  const chunks: Blob[] = [];
  recorder.ondataavailable = (e) => {
    if (e.data.size > 0) chunks.push(e.data);
  };
  recorder.start();
  const url = () => (chunks.length ? URL.createObjectURL(new Blob(chunks, { type: recorder.mimeType || type })) : undefined);
  return {
    stop: () =>
      new Promise((resolve) => {
        if (recorder.state === 'inactive') return resolve(url());
        recorder.onstop = () => resolve(url());
        recorder.stop();
      }),
  };
}

const openMic = () => navigator.mediaDevices.getUserMedia({ audio: true, video: false });
const later = (fn: () => void, ms: number) => {
  const id = setTimeout(fn, ms);
  return () => clearTimeout(id);
};

const AUTO_STOP_KEY = 'et_shadowing_autostop_duration';

/** The microphone of a speaking screen: words, the learner's own voice, a level meter and the automatic stop. */
export function useSpeechRecorder() {
  const [isRecording, setIsRecording] = useState(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const waveformBars = useWaveform(stream);
  const [autoStopDuration, setAutoStop] = useState<number>(() => {
    const saved = Number(safeLocalStorageGet(AUTO_STOP_KEY));
    return [4, 6, 8, 10, 12].includes(saved) ? saved : 8;
  });
  const setAutoStopDuration = useCallback((seconds: number) => {
    setAutoStop(seconds);
    safeLocalStorageSet(AUTO_STOP_KEY, String(seconds));
  }, []);

  const speech = useSpeechRecognition();
  const speechRef = useRef(speech);
  speechRef.current = speech;
  const [recording] = useState(() =>
    createRecording({
      mic: createMic(openMic),
      listen: (onHeard, maxMs) => speechRef.current.start(onHeard, maxMs),
      stopListening: () => speechRef.current.stop(),
      record: recordVoice,
      later,
      onActive: setIsRecording,
      onStream: setStream,
      drop: (url) => URL.revokeObjectURL(url),
    }),
  );
  const takes = useRef<string[]>([]);
  useEffect(() => () => {
    recording.cancel();
    takes.current.splice(0).forEach((url) => URL.revokeObjectURL(url));
  }, [recording]);

  const start = (onDone: (transcript: string, audioUrl?: string) => void, seconds = autoStopDuration) => {
    const ctx = getGlobalAudioContext(); // must be woken inside the tap
    if (ctx?.state === 'suspended') ctx.resume().catch(() => { });
    void recording.start(seconds, (transcript, audioUrl) => {
      if (audioUrl) takes.current.push(audioUrl);
      onDone(transcript, audioUrl);
    });
  };

  return { isSupported: speech.isSupported, isRecording, waveformBars, autoStopDuration, setAutoStopDuration, start, stop: recording.stop, cancel: recording.cancel, isActive: recording.isActive };
}

const recognitionApi = () => (typeof window === 'undefined' ? undefined : (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition);

function newRecognizer(): Recognizer {
  const Api = recognitionApi();
  return Object.assign(new Api(), { lang: LANGUAGE.locale, continuous: true, interimResults: true, maxAlternatives: 1 });
}

/** The microphone for one long answer: up to minutes, and it works without speech recognition too. */
export function useTalkRecorder() {
  const [stream, setStream] = useState<MediaStream | null>(null);
  const waveformBars = useWaveform(stream);
  const [talk] = useState(() =>
    createTalk({
      mic: createMic(openMic),
      listen: () => (recognitionApi() ? listenLong(newRecognizer, later) : null),
      record: (opened) => {
        try {
          return recordVoice(opened);
        } catch {
          return null;
        }
      },
      later,
      now: Date.now,
      onStream: setStream,
      drop: (url) => URL.revokeObjectURL(url),
    }),
  );
  useEffect(() => talk.cancel, [talk]);

  return {
    canRecognise: Boolean(recognitionApi()),
    waveformBars,
    /** Asks for the microphone ahead of time, so the question does not take speaking time. Rejects when it is refused. */
    allow: async () => (await openMic()).getTracks().forEach((track) => track.stop()),
    start: (maxSeconds: number, onDone: (result: Talk) => void) => {
      const ctx = getGlobalAudioContext(); // must be woken inside the tap
      if (ctx?.state === 'suspended') ctx.resume().catch(() => { });
      return talk.start(maxSeconds, onDone);
    },
    stop: talk.stop,
  };
}
