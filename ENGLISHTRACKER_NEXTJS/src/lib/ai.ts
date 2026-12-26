import { bffFetch } from './api-client';

/** Practice feedback from an AI. It never changes a score. */
export interface AiFeedback {
  summary: string;
  strengths: string[];
  fixes: { quote: string; better: string; why: string }[];
  nextStep: string;
  heard: string;
  pronunciation: { word: string; tip: string }[];
}

export type AiStatus = { ready: boolean; audio: boolean };

let status: Promise<AiStatus> | null = null;

/** Asked once per page load; a failed ask (offline, signed out) is asked again next time. */
export function getAiStatus(): Promise<AiStatus> {
  status ??= bffFetch<AiStatus>('/api/ai/status').catch(() => {
    status = null;
    return { ready: false, audio: false };
  });
  return status;
}

const post = (path: string, body: unknown) => bffFetch<AiFeedback>(path, { method: 'POST', body: JSON.stringify(body) });

export const askWriting = (submissionId: string, questionId: string) => post('/api/ai/writing', { submissionId, questionId });
export const askExplain = (topic: string, explanation: string) => post('/api/ai/explain', { topic, explanation });
export const askSpeaking = (body: { assignmentId: string; questionId: string; transcript: string; seconds: number; audio?: string }) =>
  post('/api/ai/speaking', body);

/** A recording as base64 MP3 at 16 kHz mono, a format the AI is documented to read and small enough to send. */
export async function recordingToMp3(url: string): Promise<string> {
  const data = await (await fetch(url)).arrayBuffer();
  const context = new AudioContext();
  try {
    const sound = await context.decodeAudioData(data);
    const rate = 16_000;
    const offline = new OfflineAudioContext(1, Math.max(1, Math.ceil(sound.duration * rate)), rate);
    const source = offline.createBufferSource();
    source.buffer = sound;
    source.connect(offline.destination);
    source.start();
    const mono = (await offline.startRendering()).getChannelData(0);
    const { encodeMp3 } = await import('./tts/encode-mp3');
    const mp3 = await encodeMp3(mono, rate);
    return await new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result).split(',')[1] ?? '');
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(mp3);
    });
  } finally {
    void context.close();
  }
}
