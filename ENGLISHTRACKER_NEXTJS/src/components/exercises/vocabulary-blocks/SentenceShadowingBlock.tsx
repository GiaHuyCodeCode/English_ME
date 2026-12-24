import { useState, useEffect, useCallback, useRef } from 'react';
import { DictationSentence, safeLocalStorageGet, safeLocalStorageSet } from '@/lib/local-store';
import {
  Volume2,
  Mic,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  Eye,
  Send,
  Loader2,
} from 'lucide-react';
import { useSentenceAudio } from '@/hooks/useSentenceAudio';
import { DeviceVoiceNotice } from '@/components/exercises/DeviceVoiceNotice';
import { useSpeechRecognition } from './useSpeechRecognition';
import { usePhonetic } from '@/lib/usePhonetic';
import { InterlinearPhoneticSentence } from '@/components/ui/InterlinearPhoneticSentence';
import { KeyboardShortcutGuide } from '@/components/ui/KeyboardShortcutGuide';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select } from '@/components/ui/input';
import { TowerAudioMeter } from '@/components/exercises/TowerAudioMeter';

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

function normalize(s: string) {
  return s.trim().toLowerCase().replace(/[^a-z0-9\s']/g, '').replace(/\s+/g, ' ');
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, (_, i) =>
    Array.from({ length: n + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= m; i++)
    for (let j = 1; j <= n; j++)
      dp[i][j] =
        a[i - 1] === b[j - 1]
          ? dp[i - 1][j - 1]
          : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
  return dp[m][n];
}

function fuzzyOk(a: string, b: string): boolean {
  if (a === b) return true;
  const maxLen = Math.max(a.length, b.length);
  return maxLen === 0 ? true : 1 - levenshtein(a, b) / maxLen >= 0.8;
}

export interface SentenceShadowingResult {
  sentenceId: string | number;
  recognized: string;
  accuracy: number;
  attempts: number;
  userAudioUrl?: string;
}

interface Props {
  sentences: DictationSentence[];
  onComplete: (results: SentenceShadowingResult[]) => void;
  onSkip?: () => void;
  onDraftInteraction?: () => void;
}

interface SentenceResult {
  recognized: string;
  accuracy: number;
  wordDiff: { word: string; ok: boolean }[];
  userAudioUrl?: string;
}

export function SentenceShadowingBlock({ sentences, onComplete, onSkip, onDraftInteraction }: Props) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [phase, setPhase] = useState<'ready' | 'recording' | 'result'>('ready');
  const [results, setResults] = useState<Record<string, SentenceResult>>({});
  const [attempts, setAttempts] = useState<Record<string, number>>({});
  const [isFinished, setIsFinished] = useState(false);
  const [isTextRevealed, setIsTextRevealed] = useState(false);
  const [shake, setShake] = useState(false);
  const [speed, setSpeed] = useState(1.0);
  const [isRecording, setIsRecording] = useState(false);
  const [autoStopDuration, setAutoStopDurationState] = useState<number>(() => {
    if (typeof window !== 'undefined') {
      const saved = safeLocalStorageGet('et_shadowing_autostop_duration');
      if (saved) {
        const num = Number(saved);
        if ([4, 6, 8, 10, 12].includes(num)) return num;
      }
    }
    return 8;
  });

  const setAutoStopDuration = useCallback((val: number) => {
    setAutoStopDurationState(val);
    if (typeof window !== 'undefined') {
      safeLocalStorageSet('et_shadowing_autostop_duration', String(val));
    }
  }, []);

  const isSubmittingCompleteRef = useRef(false);
  const phaseRef = useRef(phase);
  const attemptsRef = useRef(attempts);
  const currentIdxRef = useRef(currentIdx);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const mimeTypeRef = useRef<string>('audio/webm');
  const recordingActiveRef = useRef(false);
  const autoStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [waveformStream, setWaveformStream] = useState<MediaStream | null>(null);
  const waveformBars = useWaveform(waveformStream);

  const currentSentenceRef = useRef(sentences[0]);
  const micStreamRef = useRef<MediaStream | null>(null);

  const { isSupported, start: startSR, stop: stopSR } = useSpeechRecognition('en-US');

  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    attemptsRef.current = attempts;
  }, [attempts]);
  useEffect(() => {
    currentIdxRef.current = currentIdx;
  }, [currentIdx]);

  const currentSentence = sentences[currentIdx];
  useEffect(() => {
    currentSentenceRef.current = currentSentence;
  }, [currentSentence]);

  const { phonetic: displayPhonetic, loading: phoneticLoading } = usePhonetic(currentSentence?.text);

  const { play, stop: stopSample, source: audioSource, blocked: audioBlocked } = useSentenceAudio();
  const handleSpeak = useCallback((sentence: DictationSentence) => play(sentence, speed), [play, speed]);

  const releaseMicStream = useCallback(() => {
    if (micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((t) => t.stop());
      micStreamRef.current = null;
    }
    if (mediaRecorderRef.current) {
      try {
        if (mediaRecorderRef.current.state !== 'inactive') {
          mediaRecorderRef.current.stop();
        }
      } catch { }
      mediaRecorderRef.current = null;
    }
    setWaveformStream(null);
  }, []);

  useEffect(() => {
    setCurrentIdx(0);
    setPhase('ready');
    setResults({});
    setAttempts({});
    setIsFinished(false);
    setIsTextRevealed(false);
    if (autoStopTimerRef.current) {
      clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
  }, [sentences]);

  useEffect(() => {
    return () => {
      if (autoStopTimerRef.current) {
        clearTimeout(autoStopTimerRef.current);
        autoStopTimerRef.current = null;
      }
      releaseMicStream();
    };
  }, [releaseMicStream]);

  useEffect(() => {
    if (!currentSentence || isFinished) return;
    setPhase('ready');
    setIsTextRevealed(false);
  }, [currentIdx, isFinished, currentSentence]);

  useEffect(() => {
    if (!shake) return;
    const t = setTimeout(() => setShake(false), 300);
    return () => clearTimeout(t);
  }, [shake]);

  const handleRecordStart = async () => {
    if (!currentSentenceRef.current || phaseRef.current === 'recording' || !isSupported) return;
    stopSample(); // the microphone must not hear the sample

    const ctx = getGlobalAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => { });
    }

    releaseMicStream();

    setPhase('recording');
    setIsRecording(true);
    recordingActiveRef.current = true;
    onDraftInteraction?.();

    startSR((transcript) => {
      if (autoStopTimerRef.current) {
        clearTimeout(autoStopTimerRef.current);
        autoStopTimerRef.current = null;
      }
      recordingActiveRef.current = false;
      setIsRecording(false);

      const targetText = currentSentenceRef.current.text;
      const sentenceId = currentSentenceRef.current.id;

      const recWords = normalize(transcript).split(' ').filter(Boolean);
      const tgtWords = normalize(targetText).split(' ').filter(Boolean);

      let hits = 0;
      const wordDiff = targetText
        .trim()
        .split(/\s+/)
        .map((w, i) => {
          const ok = i < recWords.length ? fuzzyOk(recWords[i], normalize(w)) : false;
          if (ok) hits++;
          return { word: w, ok };
        });

      const acc =
        transcript.trim() === ''
          ? 0
          : tgtWords.length
            ? Math.round((hits / tgtWords.length) * 100)
            : 0;
      const count = (attemptsRef.current[sentenceId] || 0) + 1;

      let resultSaved = false;
      const saveResult = (audioUrl?: string) => {
        if (resultSaved) return;
        resultSaved = true;
        setResults((prev) => ({
          ...prev,
          [sentenceId]: { recognized: transcript, accuracy: acc, wordDiff, userAudioUrl: audioUrl },
        }));
        setAttempts((prev) => ({ ...prev, [sentenceId]: count }));
        setIsTextRevealed(true);
        if (!transcript) setShake(true);
        setPhase('result');
      };

      const mr = mediaRecorderRef.current;
      if (mr && mr.state !== 'inactive') {
        mr.onstop = () => {
          micStreamRef.current?.getTracks().forEach((t) => t.stop());
          micStreamRef.current = null;
          mediaRecorderRef.current = null;
          const audioBlob = new Blob(chunksRef.current, { type: mimeTypeRef.current });
          const url = URL.createObjectURL(audioBlob);
          saveResult(url);
        };
        mr.stop();
      } else {
        releaseMicStream();
        saveResult(undefined);
      }
    }, (autoStopDuration + 3) * 1000);

    autoStopTimerRef.current = setTimeout(() => {
      autoStopTimerRef.current = null;
      if (recordingActiveRef.current) {
        recordingActiveRef.current = false;
        stopSR();
        setIsRecording(false);
        setWaveformStream(null);
      }
    }, autoStopDuration * 1000);

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true, video: false });
      if (!recordingActiveRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }
      micStreamRef.current = stream;
      setWaveformStream(stream);
      let mediaRecorder: MediaRecorder | null = null;
      try {
        const isWebmSupported = typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('audio/webm');
        const isMp4Supported = typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported('audio/mp4');

        if (isWebmSupported) {
          mimeTypeRef.current = 'audio/webm';
          mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/webm' });
        } else if (isMp4Supported) {
          mimeTypeRef.current = 'audio/mp4';
          mediaRecorder = new MediaRecorder(stream, { mimeType: 'audio/mp4' });
        } else {
          mimeTypeRef.current = '';
          mediaRecorder = new MediaRecorder(stream);
        }
      } catch (mrErr) {
        console.warn('[SentenceShadowing] MediaRecorder fallback init without options:', mrErr);
        try {
          mimeTypeRef.current = '';
          mediaRecorder = new MediaRecorder(stream);
        } catch (finalErr) {
          console.warn('[SentenceShadowing] MediaRecorder completely unavailable:', finalErr);
        }
      }
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];
      if (mediaRecorder) {
        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) chunksRef.current.push(e.data);
        };
        mediaRecorder.start();
      }
    } catch (err) {
      console.warn('[SentenceShadowing] getUserMedia failed — SR-only mode:', err);
    }
  };

  const handleRecordStop = useCallback(() => {
    if (autoStopTimerRef.current) {
      clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
    if (recordingActiveRef.current) {
      recordingActiveRef.current = false;
      stopSR();
      setIsRecording(false);
      setWaveformStream(null);
    }
  }, [stopSR]);

  const toggleRecord = useCallback(() => {
    if (recordingActiveRef.current) handleRecordStop();
    else handleRecordStart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [handleRecordStop]);

  const goToNext = useCallback(() => {
    if (phase === 'recording') return;
    if (currentIdx < sentences.length - 1) {
      setCurrentIdx((prev) => prev + 1);
      handleSpeak(sentences[currentIdx + 1]);
    } else {
      setIsFinished(true);
    }
  }, [currentIdx, phase, handleSpeak, sentences]);

  const goToPrev = useCallback(() => {
    if (phase === 'recording' || currentIdx === 0) return;
    setCurrentIdx((prev) => prev - 1);
    handleSpeak(sentences[currentIdx - 1]);
  }, [currentIdx, phase, handleSpeak, sentences]);

  useEffect(() => {
    if (isFinished) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        if ((e.target as HTMLElement).tagName === 'BUTTON') return;
        e.preventDefault();
        toggleRecord();
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        if ((e.target as HTMLElement).tagName === 'INPUT') return;
        goToNext();
      } else if (e.key === 'ArrowLeft') {
        goToPrev();
      } else if (e.key === 'Control') {
        handleSpeak(currentSentence);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isFinished, goToNext, goToPrev, handleSpeak, currentSentence, toggleRecord]);

  if (isFinished) {
    const finalResults: SentenceShadowingResult[] = sentences.map((s) => ({
      sentenceId: s.id,
      recognized: results[s.id]?.recognized || '',
      accuracy: results[s.id]?.accuracy ?? 0,
      attempts: attempts[s.id] || 0,
      userAudioUrl: results[s.id]?.userAudioUrl,
    }));
    const overallScore = Math.round(
      sentences.reduce((sum, s) => sum + (results[s.id]?.accuracy ?? 0), 0) / sentences.length
    );
    const masteredCount = sentences.filter((s) => (results[s.id]?.accuracy ?? 0) >= 80).length;

    return (
      <Card padding="lg" className="border-success/40 bg-success/5 text-center max-w-xl mx-auto space-y-5">
        <div className="w-14 h-14 bg-success/15 text-success rounded-full flex items-center justify-center mx-auto border border-success/30">
          <Mic className="w-7 h-7" />
        </div>
        <div className="space-y-1">
          <h3 className="text-xl font-bold text-foreground">Hoàn thành Shadowing</h3>
          <p className="text-sm text-secondary-foreground">Bạn đã luyện phát âm {sentences.length} câu.</p>
        </div>

        <div className="grid grid-cols-2 gap-3 bg-rail p-4 rounded-md border border-border tabular-nums">
          <div>
            <span className="text-xs text-muted-foreground block">Độ chính xác</span>
            <span
              className={`text-2xl font-bold font-mono ${overallScore >= 80 ? 'text-success' : overallScore >= 50 ? 'text-warning' : 'text-destructive'
                }`}
            >
              {overallScore}%
            </span>
          </div>
          <div>
            <span className="text-xs text-muted-foreground block">Đạt chuẩn ≥80%</span>
            <span className="text-2xl font-bold font-mono text-foreground">
              {masteredCount}/{sentences.length}
            </span>
          </div>
        </div>

        <Button
          size="lg"
          onClick={() => {
            if (isSubmittingCompleteRef.current) return;
            isSubmittingCompleteRef.current = true;
            onComplete(finalResults);
          }}
          className="w-full"
        >
          <Send className="w-4 h-4" />
          Lưu kết quả &amp; Xem điểm
        </Button>
      </Card>
    );
  }

  if (!currentSentence) return null;

  const currentResult = results[currentSentence.id];
  const isCorrect = currentResult && currentResult.accuracy >= 80;
  const isClose = currentResult && currentResult.accuracy >= 50 && currentResult.accuracy < 80;
  const practicedCount = Object.keys(results).length;

  return (
    <div className={`space-y-5 max-w-3xl mx-auto w-full ${shake ? 'animate-shake' : ''}`}>
      {!isSupported && (
        <Card className="border-destructive/30 bg-destructive/10 text-destructive text-xs text-center" padding="sm">
          Trình duyệt của bạn không hỗ trợ nhận diện giọng nói. Vui lòng dùng Chrome/Edge và cấp quyền Microphone.
        </Card>
      )}

      <div className="space-y-2">
        <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
          <span>
            Câu {currentIdx + 1} / {sentences.length}
          </span>
          <span className="text-success font-medium">{practicedCount} đã luyện</span>
        </div>
        <Progress
          value={practicedCount}
          max={sentences.length}
          aria-valuenow={practicedCount}
          aria-label="Tiến độ luyện nói"
          tone="success"
        />
      </div>

      <Card
        padding="lg"
        className={`flex flex-col items-center text-center space-y-6 ${isCorrect
          ? 'border-success/40'
          : isClose
            ? 'border-warning/40'
            : currentResult
              ? 'border-destructive/40'
              : ''
          }`}
      >
        <div className="w-full space-y-3 rounded-lg border border-[var(--tower-line)] bg-[var(--tower-panel)] p-4 text-[color:var(--tower-text)]">
          <div className="flex flex-wrap items-center justify-between gap-3 text-left">
            <h2 className="text-base font-bold">Bàn thu giọng nói</h2>
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                aria-label="Tốc độ đọc mẫu"
                className="min-h-11 w-auto px-2.5 text-sm"
              >
                <option value={0.75}>0.75x</option>
                <option value={1.0}>1.0x</option>
                <option value={1.25}>1.25x</option>
                <option value={1.5}>1.5x</option>
              </Select>
              <Select
                value={autoStopDuration}
                onChange={(e) => setAutoStopDuration(Number(e.target.value))}
                aria-label="Thời gian tự dừng"
                className="min-h-11 w-auto px-2.5 text-sm"
              >
                <option value={4}>Tự dừng: 4s</option>
                <option value={6}>Tự dừng: 6s</option>
                <option value={8}>Tự dừng: 8s</option>
              </Select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 border-t border-[var(--tower-line)] pt-3 sm:justify-start">
            <button
              type="button"
              onClick={() => handleSpeak(currentSentence)}
              disabled={isRecording || phase === 'recording'}
              className="inline-flex min-h-11 items-center gap-2 rounded-md border border-[#836442] bg-[#322b39] px-3 text-sm font-semibold text-[color:var(--tower-gold)] hover:border-[var(--tower-gold)] disabled:opacity-45"
            >
              <Volume2 className="h-5 w-5" />
              Nghe câu mẫu
            </button>
            <TowerAudioMeter />
            {audioSource === 'device' && <DeviceVoiceNotice />}
            {audioBlocked && <p role="status" className="text-xs font-medium text-warning">Trình duyệt chưa tự phát video. Bấm nút phát trên video, hoặc bấm Nghe câu mẫu.</p>}
          </div>
        </div>

        <div className="w-full space-y-3">
          <p className="text-xs font-medium text-muted-foreground">Câu luyện nói</p>

          {isTextRevealed || phase === 'result' ? (
            <InterlinearPhoneticSentence text={currentSentence.text} wordDiff={currentResult?.wordDiff} />
          ) : (
            <div className="relative flex flex-col items-center gap-3 p-4 rounded-md bg-rail border border-border">
              <div className="space-y-1 select-none blur-sm pointer-events-none">
                <p className="text-base text-secondary-foreground italic">{currentSentence.text}</p>
                {(displayPhonetic || phoneticLoading) && (
                  <p className="text-xs font-mono text-muted-foreground">
                    {phoneticLoading ? '...' : displayPhonetic}
                  </p>
                )}
              </div>
              <Button variant="secondary" size="sm" onClick={() => setIsTextRevealed(true)}>
                <Eye className="w-3.5 h-3.5 text-primary" />
                Hiện câu mẫu
              </Button>
            </div>
          )}
        </div>

        <div className="w-full max-w-lg space-y-3">
          <Button
            variant={isRecording ? 'destructive' : 'success'}
            size="lg"
            onClick={toggleRecord}
            disabled={!isSupported || (phase === 'recording' && !isRecording)}
            className="w-full h-14 text-sm font-semibold"
          >
            {isRecording ? (
              <>
                <div aria-hidden="true" className="flex items-end gap-1" style={{ height: 22 }}>
                  {waveformBars.map((amplitude, i) => (
                    <div
                      key={i}
                      className="w-1 bg-current"
                      style={{
                        height: `${Math.max(0.15, amplitude) * 100}%`,
                        transition: 'height 60ms linear',
                      }}
                    />
                  ))}
                </div>
                <span>Đang thu... (chạm để dừng)</span>
              </>
            ) : phase === 'recording' ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Đang chấm điểm...</span>
              </>
            ) : (
              <>
                <Mic className="w-5 h-5" />
                <span>{phase === 'result' ? 'Chạm để thử lại' : 'Chạm để ghi âm'}</span>
              </>
            )}
          </Button>

          {phase === 'result' && currentResult && (
            <div
              role="status"
              className={`p-4 rounded-md border flex flex-col items-start gap-2.5 text-left ${isCorrect
                ? 'bg-success/10 border-success/30'
                : isClose
                  ? 'bg-warning/10 border-warning/30'
                  : 'bg-destructive/10 border-destructive/30'
                }`}
            >
              <div className="flex items-center justify-between gap-2 w-full text-sm font-semibold">
                <span
                  className={`flex items-center gap-2 ${isCorrect ? 'text-success' : isClose ? 'text-warning' : 'text-destructive'
                    }`}
                >
                  {isCorrect ? (
                    <>
                      <CheckCircle2 className="h-4 w-4 shrink-0" /> Xuất sắc
                    </>
                  ) : isClose ? (
                    'Gần đúng'
                  ) : (
                    <>
                      <XCircle className="h-4 w-4 shrink-0" /> Cần luyện thêm
                    </>
                  )}
                </span>
                <Badge variant={isCorrect ? 'success' : isClose ? 'warning' : 'danger'}>
                  {currentResult.accuracy}%
                </Badge>
              </div>
              <p className="text-xs text-secondary-foreground">
                Bạn nói:{' '}
                <span className="font-medium text-foreground">
                  &ldquo;{currentResult.recognized || 'không nhận diện được'}&rdquo;
                </span>
              </p>
              {currentResult.userAudioUrl && (
                <audio
                  controls
                  src={currentResult.userAudioUrl}
                  className="h-8 w-full max-w-[260px] mt-1"
                  title="Nghe lại giọng của bạn"
                />
              )}
            </div>
          )}
        </div>
      </Card>

      <div className="flex justify-center">
        <KeyboardShortcutGuide
          shortcuts={[
            { key: 'Ctrl', label: 'Nghe lại' },
            { key: 'Space', label: 'Bắt đầu / Dừng ghi âm' },
            { key: '← / →', label: 'Chuyển câu' },
          ]}
        />
      </div>

      <div className="flex justify-between items-center gap-3">
        <Button variant="secondary" onClick={goToPrev} disabled={currentIdx === 0 || phase === 'recording'}>
          <ChevronLeft className="h-4 w-4" />
          Câu trước
        </Button>

        {onSkip && (
          <Button variant="ghost" size="sm" onClick={onSkip}>
            Bỏ qua
          </Button>
        )}

        <Button onClick={goToNext} disabled={phase === 'recording'}>
          {currentIdx === sentences.length - 1 ? 'Hoàn thành' : 'Câu tiếp theo'}
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
