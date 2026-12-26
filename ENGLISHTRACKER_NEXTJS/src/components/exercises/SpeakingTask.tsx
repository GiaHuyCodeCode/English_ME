'use client';

import { useEffect, useRef, useState } from 'react';
import { AlertCircle, Clock, Loader2, Mic, Square } from 'lucide-react';
import { AI_NOTICE, AskAi, useAiStatus } from '@/components/ai/AskAi';
import { useTalkRecorder } from '@/components/exercises/vocabulary-blocks/useSpeechRecorder';
import { WaveformBars } from '@/components/exercises/vocabulary-blocks/WaveformBars';
import { FormError } from '@/components/forms/FormError';
import { Button } from '@/components/ui/button';
import { askSpeaking, recordingToMp3 } from '@/lib/ai';
import { formatDurationCompact } from '@/lib/copy';
import type { WritingEssay } from '@/lib/types';

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

/** Prepare, speak, then hear yourself. Only the words heard and the time leave this component; the recording never does. */
export function SpeakingTask({ assignmentId, questionId, essay, text, seconds, onDone, onBusy }: {
  /** With both set, the learner can ask an AI about the try. */
  assignmentId?: string;
  questionId?: string;
  essay: WritingEssay;
  /** The words heard in the last try; undefined before the first one. */
  text?: string;
  /** The time spoken in the last try. */
  seconds: number;
  onDone: (text: string, seconds: number) => void;
  onBusy: (busy: boolean) => void;
}) {
  const { speak = 60, prepare = 0 } = essay;
  const [phase, setPhase] = useState<'ready' | 'opening' | 'prepare' | 'speaking' | 'saving'>('ready');
  const [left, setLeft] = useState(0);
  const [voice, setVoice] = useState<string>();
  const [error, setError] = useState('');
  const recorder = useTalkRecorder();
  const here = useRef(true);
  const done = text !== undefined;
  const ai = useAiStatus();
  /** A new try gets a new question to the AI. */
  const [take, setTake] = useState(0);

  useEffect(() => {
    here.current = true;
    return () => { here.current = false; };
  }, []);
  useEffect(() => () => { if (voice) URL.revokeObjectURL(voice); }, [voice]);
  const tellBusy = useRef(onBusy);
  tellBusy.current = onBusy;
  useEffect(() => tellBusy.current(phase === 'opening' || phase === 'speaking' || phase === 'saving'), [phase]);
  useEffect(() => () => tellBusy.current(false), []);

  const refuse = () => {
    if (!here.current) return;
    setPhase('ready');
    setError('Chưa dùng được micro. Hãy cho phép trang này dùng micro trong trình duyệt rồi bấm lại.');
  };
  const speakNow = () => {
    setError('');
    setPhase('opening');
    recorder
      .start(speak, (talk) => {
        setVoice(talk.audioUrl);
        setTake((n) => n + 1);
        setPhase('ready');
        onDone(talk.transcript, talk.seconds);
      })
      .then((opened) => {
        if (opened) setPhase('speaking');
      }, refuse);
  };
  const begin = () => {
    if (!prepare || done) return speakNow();
    setError('');
    setPhase('opening');
    recorder.allow().then(() => here.current && setPhase('prepare'), refuse);
  };

  const onPrepared = useRef(speakNow);
  onPrepared.current = speakNow;
  const total = phase === 'prepare' ? prepare : phase === 'speaking' ? speak : 0;
  useEffect(() => {
    if (!total) return;
    const end = Date.now() + total * 1000;
    setLeft(total);
    const timer = setInterval(() => {
      const next = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(next);
      if (next) return;
      clearInterval(timer);
      if (phase === 'prepare') onPrepared.current();
      else setPhase('saving'); // the recorder stops itself at the same time
    }, 250);
    return () => clearInterval(timer);
  }, [phase, total]);

  const press = () => {
    if (phase === 'ready') begin();
    else if (phase === 'prepare') speakNow();
    else if (phase === 'speaking') {
      setPhase('saving');
      recorder.stop();
    }
  };

  const waiting = phase === 'opening' || phase === 'saving';
  return (
    <div className="space-y-4">
      {essay.outline && (
        <div className="text-sm text-secondary-foreground">
          <p className="font-semibold">Gợi ý ý chính</p>
          <ul className="mt-1 list-disc space-y-1 pl-5">
            {essay.outline.map((line) => <li key={line} className="whitespace-pre-line">{line}</li>)}
          </ul>
        </div>
      )}
      <p className="text-sm text-secondary-foreground">
        {prepare ? `Chuẩn bị ${formatDurationCompact(prepare * 1000)}, rồi nói` : 'Nói'} tối đa {formatDurationCompact(speak * 1000)}.
      </p>
      {!recorder.canRecognise && (
        <p className="flex items-start gap-2 text-sm text-warning">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          Trình duyệt này không đổi được giọng nói thành chữ. Bạn vẫn nói và nộp bài được, nhưng thầy/cô chỉ thấy thời gian nói. Muốn có chữ, hãy dùng Chrome hoặc Edge.
        </p>
      )}

      <p role="status" className="sr-only">{phase === 'prepare' ? 'Bắt đầu chuẩn bị.' : phase === 'speaking' ? 'Đang thu. Hãy nói.' : ''}</p>
      {total > 0 && (
        <p role="timer" className="flex items-center justify-center gap-2 text-2xl font-bold tabular-nums text-foreground">
          <Clock className="h-5 w-5" aria-hidden="true" />
          <span className="text-base font-semibold">{phase === 'prepare' ? 'Chuẩn bị' : 'Còn'}</span>
          {clock(left)}
        </p>
      )}
      <Button
        variant={phase === 'speaking' ? 'destructive' : done && phase === 'ready' ? 'secondary' : 'success'}
        size="lg"
        className="h-14 w-full"
        disabled={waiting}
        onClick={press}
      >
        {waiting ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : phase === 'speaking' ? <WaveformBars bars={recorder.waveformBars} /> : <Mic className="h-5 w-5" aria-hidden="true" />}
        {phase === 'opening' && 'Đang mở micro...'}
        {phase === 'saving' && 'Đang xử lý...'}
        {phase === 'speaking' && <><Square className="h-4 w-4" aria-hidden="true" />Dừng</>}
        {phase === 'prepare' && 'Bắt đầu nói'}
        {phase === 'ready' && (done ? 'Nói lại' : prepare ? 'Bắt đầu chuẩn bị' : 'Bắt đầu nói')}
      </Button>
      <FormError message={error} />

      {done && phase === 'ready' && (
        <div role="status" className="space-y-3 rounded-md border border-border bg-rail p-3.5">
          <p className="text-sm font-semibold tabular-nums text-foreground">Bạn đã nói {formatDurationCompact(seconds * 1000)}.</p>
          {voice && <audio controls src={voice} aria-label="Nghe lại giọng của bạn" className="w-full" />}
          {text ? (
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Chữ máy nghe được, có thể sai vài từ:</p>
              <p className="whitespace-pre-wrap break-words text-base leading-relaxed text-foreground">{text}</p>
            </div>
          ) : recorder.canRecognise && (
            <p className="text-sm text-secondary-foreground">Máy không nghe được chữ nào. Bạn có thể nói lại gần micro hơn, hoặc cứ nộp với thời gian đã nói.</p>
          )}
          {assignmentId && questionId && (text || (voice && ai.audio)) && (
            <AskAi
              key={take}
              label={voice && ai.audio ? 'Gửi bản ghi cho AI nghe và góp ý' : 'Nhờ AI góp ý bài nói'}
              notice={voice && ai.audio ? `Chỉ khi bấm nút này, bản ghi mới được gửi đi. ${AI_NOTICE}` : AI_NOTICE}
              ask={async () => askSpeaking({
                assignmentId,
                questionId,
                transcript: text ?? '',
                seconds,
                audio: voice && ai.audio ? await recordingToMp3(voice) : undefined,
              })}
            />
          )}
        </div>
      )}
      <p className="text-xs text-muted-foreground">Giọng của bạn không được lưu lại. Bài nộp chỉ có chữ máy nghe được và thời gian nói.</p>
    </div>
  );
}
