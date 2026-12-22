'use client';

import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import { AudioLines, Loader2, Merge, Square, Volume2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Field, Input, Select, Textarea } from '@/components/ui/input';
import { Progress } from '@/components/ui/progress';
import { uploadMediaFile } from '@/lib/api-client';
import { sentenceClip } from '@/lib/lesson-audio';
import { useSentenceAudio } from '@/hooks/useSentenceAudio';
import { assembleClips, MAX_SECONDS } from '@/lib/tts/assemble';
import { encodeMp3 } from '@/lib/tts/encode-mp3';
import { createKokoro, KOKORO_RATE, type Kokoro } from '@/lib/tts/kokoro-client';
import { clipKeyOf, DEFAULT_SPEAKER, MAX_SPEAKERS, parseScript, spokenText } from '@/lib/tts/script';
import { assignVoices, VOICE_SPEEDS, VOICES } from '@/lib/tts/voices';
import type { DictationSentence } from '@/lib/types';

type Work = { stage: 'download' | 'speak' | 'save'; done: number; total: number; startedAt: number };

const speakerOf = (s: DictationSentence) => s.speaker || DEFAULT_SPEAKER;
const isPhone = () => /Android|iPhone|iPad|Mobi/i.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent));

function timeLeft(work: Work): string {
  if (work.done < 2) return '';
  const seconds = ((Date.now() - work.startedAt) / work.done) * (work.total - work.done);
  return seconds < 60 ? ' · còn dưới 1 phút' : ` · còn khoảng ${Math.round(seconds / 60)} phút`;
}

/** Writes a conversation, gives each speaker a voice and makes one recording for the whole lesson. */
export function LessonVoicePanel({
  sentences,
  onChange,
  onBusyChange,
}: {
  sentences: DictationSentence[];
  onChange: (update: (prev: DictationSentence[]) => DictationSentence[]) => void;
  onBusyChange?: (busy: boolean) => void;
}) {
  const id = useId();
  const [script, setScript] = useState('');
  const [picked, setPicked] = useState<Record<string, string | undefined>>(() =>
    Object.fromEntries(sentences.filter((s) => s.voice).map((s) => [speakerOf(s), s.voice])),
  );
  const [speed, setSpeed] = useState(() => Number(sentences.find((s) => s.clipKey)?.clipKey?.split('|')[1]) || 1);
  const [work, setWork] = useState<Work | null>(null);
  const [previewing, setPreviewing] = useState<number | null>(null);
  const [message, setMessage] = useState<{ tone: 'error' | 'ok'; text: string } | null>(null);
  const [onPhone, setOnPhone] = useState(false);

  const kokoro = useRef<Kokoro | null>(null);
  const clips = useRef(new Map<string, Float32Array>());
  const speaker = useRef<AudioContext | null>(null);
  const previewNode = useRef<AudioBufferSourceNode | null>(null);
  const mounted = useRef(true);
  const run = useRef(0);
  const { play: playSentence, stop: stopSentence } = useSentenceAudio();

  const written = useMemo(() => sentences.filter((s) => s.text.trim()), [sentences]);
  const speakers = useMemo(() => Array.from(new Set(written.map(speakerOf))), [written]);
  const voices = useMemo(() => assignVoices(speakers, picked), [speakers, picked]);
  const keyOf = useCallback((s: DictationSentence) => clipKeyOf(s, voices[speakerOf(s)], speed), [voices, speed]);
  const outdated = written.filter((s) => !sentenceClip(s) || s.clipKey !== keyOf(s)).length;
  const busy = work !== null;

  useEffect(() => {
    setOnPhone(isPhone());
    mounted.current = true;
    return () => {
      mounted.current = false;
      run.current++;
      kokoro.current?.dispose();
      kokoro.current = null;
      void speaker.current?.close();
      speaker.current = null;
    };
  }, []);

  useEffect(() => {
    onBusyChange?.(busy);
    if (!busy) return;
    const warn = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [busy, onBusyChange]);

  const engine = () => {
    if (!kokoro.current) {
      kokoro.current = createKokoro((fraction) => {
        if (mounted.current) setWork((w) => (w?.stage === 'download' ? { ...w, done: Math.round(fraction * 100) } : w));
      });
    }
    return kokoro.current;
  };

  const makeClip = async (s: DictationSentence) => {
    const key = keyOf(s);
    const cached = clips.current.get(key);
    if (cached) return cached;
    const pcm = await engine().generate(spokenText(s), voices[speakerOf(s)], speed);
    clips.current.set(key, pcm);
    return pcm;
  };

  const applyScript = () => {
    const result = parseScript(script);
    if (result.error) {
      setMessage({ tone: 'error', text: result.error });
      return;
    }
    if (written.length > 0 && !window.confirm(`Thay ${written.length} câu hiện tại bằng ${result.sentences.length} câu từ kịch bản?`)) return;
    setMessage(null);
    onChange(() => result.sentences.map((s, i) => ({ id: i + 1, text: s.text, speaker: s.speaker, startTime: 0 })));
  };

  const makeAll = async () => {
    const mine = ++run.current;
    const alive = () => mounted.current && run.current === mine;
    const list = written;
    setMessage(null);
    if (speakers.length > MAX_SPEAKERS) {
      setMessage({ tone: 'error', text: `Bài có ${speakers.length} người nói. Tối đa ${MAX_SPEAKERS} người.` });
      return;
    }
    setWork({ stage: 'download', done: 0, total: 100, startedAt: Date.now() });
    try {
      await engine().ready();
      if (!alive()) return;
      setWork({ stage: 'speak', done: 0, total: list.length, startedAt: Date.now() });
      const made = await Promise.all(
        list.map(async (s, i) => {
          try {
            const pcm = await makeClip(s);
            if (alive()) setWork((w) => (w ? { ...w, done: w.done + 1 } : w));
            return pcm;
          } catch (err) {
            throw new Error(`Câu ${i + 1}: ${(err as Error).message}`);
          }
        }),
      );
      if (!alive()) return;
      const { pcm, cues } = assembleClips(made, KOKORO_RATE);
      const seconds = pcm.length / KOKORO_RATE;
      if (seconds > MAX_SECONDS) {
        throw new Error(`Bài dài ${(seconds / 60).toFixed(1)} phút. Tối đa ${MAX_SECONDS / 60} phút, hãy tách thành hai bài.`);
      }
      setWork({ stage: 'save', done: 0, total: 1, startedAt: Date.now() });
      const mp3 = await encodeMp3(pcm, KOKORO_RATE);
      const file = await uploadMediaFile(mp3, 'SENTENCE_AUDIO', 'bai-nghe.mp3');
      if (!alive()) return;
      const ready = list.map((s, i) => ({
        text: spokenText(s),
        speaker: speakerOf(s),
        audio: { audioUrl: file.url, startTime: cues[i].start, endTime: cues[i].end, clipKey: keyOf(s), voice: voices[speakerOf(s)], speaker: speakerOf(s) },
      }));
      // The teacher may have edited the list meanwhile: only sentences that still read the same get their audio.
      onChange((prev) => {
        const left = [...ready];
        return prev.map((s) => {
          const at = left.findIndex((r) => r.text === spokenText(s) && r.speaker === speakerOf(s));
          return at < 0 ? s : { ...s, ...left.splice(at, 1)[0].audio };
        });
      });
      setMessage({ tone: 'ok', text: 'Đã có giọng đọc cho cả bài. Bấm Lưu bài tập để học viên nghe được.' });
    } catch (err) {
      if (alive()) setMessage({ tone: 'error', text: (err as Error).message });
    } finally {
      if (alive()) setWork(null);
    }
  };

  const cancel = () => {
    run.current++;
    kokoro.current?.dispose();
    kokoro.current = null;
    setWork(null);
  };

  const listen = async (s: DictationSentence, index: number) => {
    stopSentence();
    previewNode.current?.stop();
    previewNode.current = null;
    if (!clips.current.has(keyOf(s)) && sentenceClip(s) && s.clipKey === keyOf(s)) {
      playSentence(s);
      return;
    }
    setMessage(null);
    setPreviewing(index);
    // Created inside the tap, or Safari keeps it silent.
    const ctx = speaker.current ?? (speaker.current = new AudioContext());
    void ctx.resume();
    try {
      const pcm = await makeClip(s);
      if (!mounted.current) return;
      const buffer = ctx.createBuffer(1, pcm.length, KOKORO_RATE);
      buffer.getChannelData(0).set(pcm);
      const node = ctx.createBufferSource();
      node.buffer = buffer;
      node.connect(ctx.destination);
      previewNode.current = node;
      node.start();
    } catch (err) {
      if (mounted.current) setMessage({ tone: 'error', text: `Câu ${index + 1}: ${(err as Error).message}` });
    } finally {
      if (mounted.current) setPreviewing(null);
    }
  };

  const mergeUp = (target: DictationSentence) =>
    onChange((prev) => {
      const at = prev.indexOf(target);
      if (at < 1) return prev;
      const above = prev[at - 1];
      const sayAs = above.sayAs || target.sayAs ? `${spokenText(above)} ${spokenText(target)}` : undefined;
      const joined = { ...above, text: `${above.text.trim()} ${target.text.trim()}`, sayAs };
      return [...prev.slice(0, at - 1), joined, ...prev.slice(at + 1)].map((s, i) => ({ ...s, id: i + 1 }));
    });

  const setSayAs = (target: DictationSentence, sayAs: string) =>
    onChange((prev) => prev.map((s) => (s === target ? { ...s, sayAs: sayAs || undefined } : s)));

  const workText =
    work?.stage === 'download'
      ? work.done > 0
        ? `Đang tải bộ giọng (${work.done}%). Chỉ tải một lần trên máy này.`
        : 'Đang chuẩn bị bộ giọng…'
      : work?.stage === 'speak'
        ? `Đã tạo ${work.done}/${work.total} câu${timeLeft(work)}`
        : 'Đang lưu file nghe…';

  return (
    <Card variant="muted" padding="sm" className="space-y-4">
      <div className="space-y-1">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-foreground">
          <AudioLines className="h-4 w-4 text-primary" />
          Kịch bản và giọng đọc AI
        </h3>
        <p className="text-xs text-muted-foreground">
          Mỗi lượt nói một dòng, bắt đầu bằng tên người nói. Xuống dòng để tách câu.
        </p>
      </div>

      <Field label="Kịch bản" htmlFor={`${id}-script`}>
        <Textarea
          id={`${id}-script`}
          value={script}
          onChange={(e) => setScript(e.target.value)}
          rows={5}
          className="resize-y"
          placeholder={"A: Good morning, Riverside Sports Centre. How can I help you?\nB: Hello, I'd like to book two tickets for Thursday."}
        />
      </Field>
      <Button variant="secondary" onClick={applyScript} disabled={!script.trim() || busy} className="min-h-11">
        Tách thành câu
      </Button>

      {written.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {speakers.map((name, i) => (
              <Field key={name} label={`Giọng của ${name}`} htmlFor={`${id}-voice-${i}`}>
                <Select
                  id={`${id}-voice-${i}`}
                  value={voices[name]}
                  disabled={busy}
                  onChange={(e) => setPicked((prev) => ({ ...prev, ...voices, [name]: e.target.value }))}
                  className="min-h-11"
                >
                  {VOICES.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label}
                    </option>
                  ))}
                </Select>
              </Field>
            ))}
            <Field label="Tốc độ đọc" htmlFor={`${id}-speed`}>
              <Select id={`${id}-speed`} value={speed} disabled={busy} onChange={(e) => setSpeed(Number(e.target.value))} className="min-h-11">
                {VOICE_SPEEDS.map((v) => (
                  <option key={v.value} value={v.value}>
                    {v.label}
                  </option>
                ))}
              </Select>
            </Field>
          </div>

          <ol className="divide-y divide-border rounded-md border border-border bg-rail">
            {written.map((s, i) => {
              const hasClip = Boolean(sentenceClip(s));
              const isReady = hasClip && s.clipKey === keyOf(s);
              return (
                <li key={i} className="flex flex-wrap items-center gap-x-3 gap-y-2 p-3">
                  <Button
                    variant="secondary"
                    size="icon"
                    className="min-h-11 min-w-11 shrink-0"
                    disabled={busy || previewing !== null || (onPhone && !isReady)}
                    onClick={() => void listen(s, i)}
                    aria-label={`Nghe thử câu ${i + 1}`}
                  >
                    {previewing === i ? <Loader2 className="h-4 w-4 animate-spin" /> : <Volume2 className="h-4 w-4" />}
                  </Button>
                  <div className="min-w-0 flex-1 basis-56">
                    <p className="break-words text-sm text-foreground">
                      <span className="font-semibold">{speakerOf(s)}:</span> {s.text}
                    </p>
                    <Badge variant={isReady ? 'success' : 'warning'} className="mt-1">
                      {isReady ? 'Có giọng đọc' : hasClip ? 'Cần tạo lại' : 'Chưa có giọng đọc'}
                    </Badge>
                  </div>
                  <Input
                    value={s.sayAs || ''}
                    disabled={busy}
                    onChange={(e) => setSayAs(s, e.target.value)}
                    aria-label={`Cách đọc câu ${i + 1}, nếu khác chữ viết`}
                    placeholder="Cách đọc, nếu khác chữ viết"
                    className="min-h-11 basis-56 sm:flex-1"
                  />
                  {i > 0 && speakerOf(written[i - 1]) === speakerOf(s) && (
                    <Button variant="ghost" size="icon" className="min-h-11 min-w-11 shrink-0" disabled={busy} onClick={() => mergeUp(s)} aria-label={`Gộp câu ${i + 1} vào câu trên`} title="Gộp vào câu trên">
                      <Merge className="h-4 w-4" />
                    </Button>
                  )}
                </li>
              );
            })}
          </ol>

          {onPhone ? (
            <p className="text-sm text-muted-foreground">Hãy mở trên máy tính để tạo giọng đọc.</p>
          ) : work ? (
            <div className="space-y-2">
              <p role="status" className="text-sm text-foreground">{workText}</p>
              <Progress value={work.done} max={work.total} aria-label="Tiến độ tạo giọng đọc" />
              {work.stage !== 'save' && (
                <Button variant="secondary" onClick={cancel} className="min-h-11">
                  <Square className="h-4 w-4" />
                  Dừng
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              <Button onClick={() => void makeAll()} disabled={outdated === 0 || previewing !== null} className="min-h-11">
                <AudioLines className="h-4 w-4" />
                Tạo giọng đọc
              </Button>
              <p role="status" className="text-xs text-muted-foreground">
                {previewing !== null
                  ? 'Đang tạo câu nghe thử. Lần đầu tải khoảng 110 MB nên có thể mất vài phút.'
                  : outdated === 0
                  ? 'Mọi câu đã có giọng đọc.'
                  : `${outdated}/${written.length} câu chưa có giọng đọc phù hợp; học viên sẽ nghe giọng máy ở các câu này. Lần đầu tải khoảng 110 MB.`}
              </p>
            </div>
          )}
        </>
      )}

      {message && (
        <p role={message.tone === 'error' ? 'alert' : 'status'} className={`text-sm font-medium ${message.tone === 'error' ? 'text-destructive' : 'text-success'}`}>
          {message.text}
        </p>
      )}
    </Card>
  );
}
