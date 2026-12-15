import { useState, useEffect, useCallback, useRef } from 'react';
import { VocabCard, safeLocalStorageGet, safeLocalStorageSet } from '@/lib/local-store';
import {
  Volume2,
  Mic,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  XCircle,
  RotateCcw,
  AlertCircle,
  Loader2,
} from 'lucide-react';
import { useSpeechRecognition } from './useSpeechRecognition';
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

interface ShadowingWordResult {
  recognized: string;
  accuracy: number;
  wordDiff?: { word: string; ok: boolean }[];
  audioBlobUrl?: string;
}

interface ShadowingBlockProps {
  vocabCards: VocabCard[];
  handleSpeak: (text: string, rate?: number, audioUrl?: string) => void;
  isSubmitted: boolean;
  onShadowingResult?: (word: string, result: { recognized: string; accuracy: number; attempts: number }) => void;
  onProgressUpdate?: (stats: {
    completed: number;
    incorrect: number;
    pending: number;
    statusMap: Record<string, 'correct' | 'incorrect' | 'pending' | 'active'>;
    currentIdx: number;
    roundWords: VocabCard[];
    onJumpToQuestion?: (idx: number) => void;
  }) => void;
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

export function ShadowingBlock({
  vocabCards,
  handleSpeak,
  isSubmitted,
  onShadowingResult,
  onProgressUpdate,
}: ShadowingBlockProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [phase, setPhase] = useState<'ready' | 'recording' | 'result'>('ready');
  const [wordResults, setWordResults] = useState<Record<string, ShadowingWordResult>>({});
  const [attempts, setAttempts] = useState<Record<string, number>>({});
  const [isFinished, setIsFinished] = useState(false);
  const [shake, setShake] = useState(false);
  const [speed, setSpeed] = useState(1.0);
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

  const phaseRef = useRef(phase);
  const attemptsRef = useRef(attempts);
  const currentIdxRef = useRef(currentIdx);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    attemptsRef.current = attempts;
  }, [attempts]);
  useEffect(() => {
    currentIdxRef.current = currentIdx;
  }, [currentIdx]);

  const [isRecording, setIsRecording] = useState(false);
  const [waveformStream, setWaveformStream] = useState<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const recordingActiveRef = useRef(false);
  const autoStopTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const mimeTypeRef = useRef<string>('audio/webm');

  const waveformBars = useWaveform(waveformStream);

  const currentCard = vocabCards[currentIdx];
  const { isSupported, start: startSR, stop: stopSR } = useSpeechRecognition('en-US');

  useEffect(() => {
    setCurrentIdx(0);
    setPhase('ready');
    setWordResults({});
    setAttempts({});
    setIsFinished(false);
  }, [vocabCards]);

  useEffect(() => {
    if (!currentCard || isSubmitted || isFinished) return;
    setPhase('ready');
    const t = setTimeout(() => handleSpeak(currentCard.word, speed, currentCard.audioUrl), 400);
    return () => clearTimeout(t);
  }, [currentIdx, isSubmitted, isFinished, handleSpeak, currentCard, speed]);

  useEffect(() => {
    if (!onProgressUpdate || vocabCards.length === 0) return;

    let completed = 0;
    let incorrect = 0;
    let pending = 0;
    const statusMap: Record<string, 'correct' | 'incorrect' | 'pending' | 'active'> = {};

    vocabCards.forEach((card) => {
      const result = wordResults[card.word];
      const isActive = currentCard?.id === card.id && !isFinished;
      let status: 'correct' | 'incorrect' | 'pending' | 'active' = 'pending';

      if (result !== undefined) {
        if (result.accuracy >= 80) {
          status = 'correct';
          completed++;
        } else {
          status = 'incorrect';
          incorrect++;
        }
      } else if (isActive) {
        status = 'active';
        pending++;
      } else {
        pending++;
      }
      statusMap[card.id] = status;
    });

    onProgressUpdate({
      completed,
      incorrect,
      pending,
      statusMap,
      currentIdx,
      roundWords: vocabCards,
      onJumpToQuestion: (idx) => {
        if (phaseRef.current !== 'recording') {
          setCurrentIdx(idx);
          setPhase('ready');
        }
      },
    });
  }, [vocabCards, wordResults, currentCard, currentIdx, isFinished, onProgressUpdate]);

  const handleRecordStart = async () => {
    if (!currentCard || phaseRef.current === 'recording' || !isSupported) return;

    const ctx = getGlobalAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => { });
    }

    setPhase('recording');
    setIsRecording(true);
    recordingActiveRef.current = true;

    const word = currentCard.word;

    startSR((transcript) => {
      if (autoStopTimerRef.current) {
        clearTimeout(autoStopTimerRef.current);
        autoStopTimerRef.current = null;
      }
      recordingActiveRef.current = false;
      setIsRecording(false);
      setWaveformStream(null);

      const recWords = normalize(transcript).split(' ').filter(Boolean);
      const tgtWords = normalize(word).split(' ').filter(Boolean);
      let hits = 0;
      const wordDiff = word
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
      const count = (attemptsRef.current[word] || 0) + 1;

      let resultSaved = false;
      const saveResult = (audioBlobUrl?: string) => {
        if (resultSaved) return;
        resultSaved = true;
        setWordResults((prev) => ({
          ...prev,
          [word]: { recognized: transcript, accuracy: acc, wordDiff, audioBlobUrl },
        }));
        setAttempts((prev) => ({ ...prev, [word]: count }));
        onShadowingResult?.(word, { recognized: transcript, accuracy: acc, attempts: count });
        if (!transcript) setShake(true);
        setPhase('result');

        if (acc >= 80) {
          setTimeout(() => {
            if (currentIdxRef.current < vocabCards.length - 1) {
              setCurrentIdx((prev) => prev + 1);
              setPhase('ready');
            } else {
              setIsFinished(true);
            }
          }, 2000);
        }
      };

      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.onstop = () => {
          mediaRecorderRef.current?.stream.getTracks().forEach((t) => t.stop());
          const audioBlob = new Blob(audioChunksRef.current, { type: mimeTypeRef.current });
          const url = URL.createObjectURL(audioBlob);
          saveResult(url);
        };
        mediaRecorderRef.current.stop();
      } else {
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
        console.warn('[Shadowing] MediaRecorder fallback init without options:', mrErr);
        try {
          mimeTypeRef.current = '';
          mediaRecorder = new MediaRecorder(stream);
        } catch (finalErr) {
          console.warn('[Shadowing] MediaRecorder completely unavailable:', finalErr);
        }
      }
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];
      if (mediaRecorder) {
        mediaRecorder.ondataavailable = (e) => {
          if (e.data.size > 0) audioChunksRef.current.push(e.data);
        };
        mediaRecorder.start();
      }
    } catch (err) {
      console.warn('[Shadowing] getUserMedia failed — SR-only mode:', err);
    }
  };

  const handleRecordStop = () => {
    if (autoStopTimerRef.current) {
      clearTimeout(autoStopTimerRef.current);
      autoStopTimerRef.current = null;
    }
    if (isRecording) {
      recordingActiveRef.current = false;
      stopSR();
      setIsRecording(false);
      setWaveformStream(null);
    }
  };

  const toggleRecord = useCallback(() => {
    if (isRecording) handleRecordStop();
    else handleRecordStart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isRecording]);

  useEffect(() => {
    if (shake) {
      const t = setTimeout(() => setShake(false), 300);
      return () => clearTimeout(t);
    }
  }, [shake]);

  useEffect(() => {
    return () => {
      if (autoStopTimerRef.current) {
        clearTimeout(autoStopTimerRef.current);
        autoStopTimerRef.current = null;
      }
    };
  }, []);

  const goToNext = useCallback(() => {
    if (phase === 'recording') return;
    if (currentIdx < vocabCards.length - 1) {
      setCurrentIdx((prev) => prev + 1);
      setPhase('ready');
    } else {
      setIsFinished(true);
    }
  }, [currentIdx, vocabCards.length, phase]);

  const goToPrev = useCallback(() => {
    if (phase === 'recording' || currentIdx === 0) return;
    setCurrentIdx((prev) => prev - 1);
    setPhase('ready');
  }, [currentIdx, phase]);

  const handleRetry = useCallback(() => {
    setCurrentIdx(0);
    setPhase('ready');
    setIsFinished(false);
  }, []);

  useEffect(() => {
    currentIdxRef.current = currentIdx;
    if (isSubmitted) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === ' ') {
        if ((e.target as HTMLElement).tagName === 'BUTTON') return;
        e.preventDefault();
        toggleRecord();
      } else if (e.key === 'ArrowRight' || e.key === 'Enter') {
        if ((e.target as HTMLElement).tagName === 'INPUT') return;
        if (!isFinished) goToNext();
      } else if (e.key === 'ArrowLeft') {
        if (!isFinished) goToPrev();
      } else if (e.key === 'Control' && !isFinished && currentCard) {
        handleSpeak(currentCard.word, speed, currentCard.audioUrl);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSubmitted, isFinished, goToNext, goToPrev, currentCard, handleSpeak, speed, toggleRecord, currentIdx]);

  if (isFinished) {
    const masteredCount = vocabCards.filter((c) => (wordResults[c.word]?.accuracy ?? 0) >= 80).length;
    const overallScore = Math.round(
      vocabCards.reduce((sum, c) => sum + (wordResults[c.word]?.accuracy ?? 0), 0) / vocabCards.length
    );

    return (
      <Card padding="lg" className="border-success/40 bg-success/5 text-center max-w-xl mx-auto space-y-5">
        <div className="w-14 h-14 bg-success/15 text-success rounded-full flex items-center justify-center mx-auto border border-success/30">
          <Mic className="w-7 h-7" />
        </div>
        <div className="space-y-1">
          <h3 className="text-xl font-bold text-foreground">Hoàn thành Shadowing</h3>
          <p className="text-sm text-secondary-foreground">
            Bạn đã luyện phát âm {vocabCards.length} từ vựng.
          </p>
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
              {masteredCount}/{vocabCards.length}
            </span>
          </div>
        </div>

        <Button variant="success" size="lg" onClick={handleRetry} className="w-full">
          <RotateCcw className="w-4 h-4" />
          Luyện lại từ đầu
        </Button>
      </Card>
    );
  }

  if (!currentCard) return null;

  const currentResult = wordResults[currentCard.word];
  const isCorrect = currentResult && currentResult.accuracy >= 80;
  const isClose = currentResult && currentResult.accuracy >= 50 && currentResult.accuracy < 80;
  const practicedCount = Object.keys(wordResults).length;

  return (
    <div className={`space-y-3 sm:space-y-5 max-w-4xl mx-auto w-full ${shake ? 'animate-shake' : ''}`}>
      <div className="space-y-2">
        <div className="flex justify-between text-xs text-muted-foreground tabular-nums">
          <span>
            Từ {currentIdx + 1} / {vocabCards.length}
          </span>
          <span className="text-success font-medium">{practicedCount} đã luyện</span>
        </div>
        <Progress
          value={practicedCount}
          max={vocabCards.length}
          aria-valuenow={practicedCount}
          aria-label="Tiến độ luyện phát âm từ"
          tone="success"
        />
      </div>

      <Card
        padding="md"
        className={`flex flex-col items-center text-center space-y-4 sm:space-y-6 ${isCorrect
          ? 'border-success/40'
          : isClose
            ? 'border-warning/40'
            : currentResult
              ? 'border-destructive/40'
              : ''
          }`}
      >
        {/* Top Controls + Speaker */}
        <div className="w-full space-y-3 rounded-lg border border-[var(--tower-line)] bg-[var(--tower-panel)] p-4 text-[color:var(--tower-text)]">
          <div className="flex flex-wrap items-center justify-between gap-3 text-left">
            <h2 className="text-base font-bold">Bàn thu âm từ vựng</h2>
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                aria-label="Tốc độ phát âm"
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
                aria-label="Thời gian tự dừng ghi âm"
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
              onClick={() => handleSpeak(currentCard.word, speed, currentCard.audioUrl)}
              disabled={isRecording}
              aria-label={`Nghe mẫu ${currentCard.word}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-md border border-[#836442] bg-[#322b39] px-3 text-sm font-semibold text-[color:var(--tower-gold)] hover:border-[var(--tower-gold)] disabled:opacity-45"
            >
              <Volume2 className="h-5 w-5" />
              Nghe từ mẫu
            </button>
            <TowerAudioMeter />
          </div>
        </div>

        {/* Word Details */}
        <div className="space-y-2.5 w-full">
          {currentCard.synonyms && currentCard.synonyms.length > 0 && (
            <div className="flex items-center flex-wrap justify-center gap-1.5 pb-1">
              <span className="text-xs text-muted-foreground mr-1">Đồng nghĩa:</span>
              {currentCard.synonyms.map((s, i) => (
                <Badge key={i} variant="neutral">
                  {s}
                </Badge>
              ))}
            </div>
          )}

          <p className="text-xs text-muted-foreground">Nghĩa tiếng Việt</p>
          <p className="text-lg sm:text-xl font-bold text-foreground">{currentCard.meaning}</p>
          <InterlinearPhoneticSentence
            text={currentCard.word}
            initialPhonetic={currentCard.phonetic}
            wordClassName="text-2xl sm:text-3xl font-bold"
          />
        </div>

        {/* Record Button */}
        <div className="w-full max-w-xl space-y-3">
          <Button
            variant={isRecording ? 'destructive' : 'success'}
            size="lg"
            onClick={toggleRecord}
            disabled={phase === 'recording' && !isRecording}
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
                <span>Đang thu âm... (chạm để dừng)</span>
              </>
            ) : phase === 'recording' ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Đang nhận diện...</span>
              </>
            ) : (
              <>
                <Mic className="w-5 h-5" />
                <span>{phase === 'result' ? 'Chạm để thử lại' : 'Chạm để ghi âm'}</span>
              </>
            )}
          </Button>

          {!isSupported && (
            <div className="p-3 rounded-md bg-destructive/10 border border-destructive/30 text-destructive text-xs flex items-center justify-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>Trình duyệt không hỗ trợ nhận diện giọng nói. Hãy dùng Chrome, Edge hoặc Safari.</span>
            </div>
          )}

          {phase === 'result' && currentResult !== undefined && (
            <div
              role="status"
              className={`p-4 rounded-md border flex flex-col gap-3 text-left ${isCorrect
                ? 'bg-success/10 border-success/30'
                : isClose
                  ? 'bg-warning/10 border-warning/30'
                  : 'bg-destructive/10 border-destructive/30'
                }`}
            >
              <div className="flex items-center justify-between gap-2 text-sm font-semibold">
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

              <div className="flex flex-wrap gap-x-2 gap-y-1">
                {currentResult.wordDiff?.map((w, i) => (
                  <span
                    key={i}
                    className={`text-base font-semibold ${w.ok ? 'text-success' : 'text-destructive line-through'
                      }`}
                  >
                    {w.word}
                  </span>
                ))}
              </div>

              {!isCorrect && (
                <p className="text-xs text-secondary-foreground">
                  Nhận diện:{' '}
                  <span className="font-medium text-foreground">
                    &ldquo;{currentResult.recognized || 'không nhận diện được'}&rdquo;
                  </span>
                </p>
              )}

              {currentResult.audioBlobUrl && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => new Audio(currentResult.audioBlobUrl!).play()}
                  className="w-full"
                >
                  <Volume2 className="w-3.5 h-3.5 text-primary" />
                  Nghe lại giọng của bạn
                </Button>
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
            { key: '← / →', label: 'Chuyển từ' },
          ]}
        />
      </div>

      <div className="flex justify-between items-center gap-3">
        <Button variant="secondary" onClick={goToPrev} disabled={currentIdx === 0 || phase === 'recording'}>
          <ChevronLeft className="h-4 w-4" />
          Từ trước
        </Button>
        <Button onClick={goToNext} disabled={phase === 'recording'}>
          {currentIdx === vocabCards.length - 1 ? 'Hoàn thành' : 'Từ tiếp theo'}
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
