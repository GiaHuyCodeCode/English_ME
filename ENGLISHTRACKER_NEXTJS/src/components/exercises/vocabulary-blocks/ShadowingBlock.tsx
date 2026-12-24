import { useState, useEffect, useCallback, useRef } from 'react';
import { VocabCard } from '@/lib/local-store';
import { audioManager } from '@/lib/audio';
import { scoreSpeaking, type SpokenWord } from '@/lib/speaking-score';
import { speakingKey } from '@/lib/speaking-session';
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
import { useSpeechRecorder } from './useSpeechRecorder';
import { InterlinearPhoneticSentence } from '@/components/ui/InterlinearPhoneticSentence';
import { KeyboardShortcutGuide } from '@/components/ui/KeyboardShortcutGuide';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Select } from '@/components/ui/input';
import { TowerAudioMeter } from '@/components/exercises/TowerAudioMeter';

interface ShadowingWordResult {
  recognized: string;
  accuracy: number;
  wordDiff?: SpokenWord[];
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
  const { isSupported, isRecording, waveformBars, autoStopDuration, setAutoStopDuration, start: startRecording, stop: stopRecording, cancel: cancelRecording, isActive: isRecordingActive } = useSpeechRecorder();

  const phaseRef = useRef(phase);
  const attemptsRef = useRef(attempts);
  useEffect(() => {
    phaseRef.current = phase;
  }, [phase]);
  useEffect(() => {
    attemptsRef.current = attempts;
  }, [attempts]);

  const nextTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  const currentCard = vocabCards[currentIdx];

  useEffect(() => {
    setCurrentIdx(0);
    setPhase('ready');
    setWordResults({});
    setAttempts({});
    setIsFinished(false);
    cancelRecording();
    return () => clearTimeout(nextTimerRef.current);
  }, [vocabCards, cancelRecording]);

  useEffect(() => {
    if (!currentCard || isSubmitted || isFinished) return;
    setPhase('ready');
    const t = setTimeout(() => {
      if (phaseRef.current !== 'recording') handleSpeak(currentCard.word, speed, currentCard.audioUrl);
    }, 400);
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
          clearTimeout(nextTimerRef.current);
          setCurrentIdx(idx);
          setPhase('ready');
        }
      },
    });
  }, [vocabCards, wordResults, currentCard, currentIdx, isFinished, onProgressUpdate]);

  const handleRecordStart = () => {
    if (!currentCard || phaseRef.current === 'recording' || !isSupported) return;
    audioManager.stop(); // the microphone must not hear the sample
    clearTimeout(nextTimerRef.current);
    phaseRef.current = 'recording';
    setPhase('recording');
    const word = currentCard.word;
    startRecording((recognized, audioBlobUrl) => {
      const { accuracy, words } = scoreSpeaking(word, recognized);
      const count = (attemptsRef.current[word] || 0) + 1;
      setWordResults((prev) => ({ ...prev, [word]: { recognized, accuracy, wordDiff: words, audioBlobUrl } }));
      setAttempts((prev) => ({ ...prev, [word]: count }));
      onShadowingResult?.(word, { recognized, accuracy, attempts: count });
      if (!recognized) setShake(true);
      setPhase('result');
      if (accuracy >= 80) nextTimerRef.current = setTimeout(goToNext, 2000);
    });
  };

  const toggleRecord = () => {
    if (isRecordingActive()) stopRecording();
    else handleRecordStart();
  };

  useEffect(() => {
    if (shake) {
      const t = setTimeout(() => setShake(false), 300);
      return () => clearTimeout(t);
    }
  }, [shake]);

  const goToNext = () => {
    clearTimeout(nextTimerRef.current);
    if (currentIdx < vocabCards.length - 1) {
      setCurrentIdx(currentIdx + 1);
      setPhase('ready');
    } else {
      setIsFinished(true);
    }
  };

  const goToPrev = () => {
    if (phase === 'recording' || currentIdx === 0) return;
    clearTimeout(nextTimerRef.current);
    setCurrentIdx(currentIdx - 1);
    setPhase('ready');
  };

  const handleRetry = useCallback(() => {
    setCurrentIdx(0);
    setPhase('ready');
    setIsFinished(false);
  }, []);

  const onKeyRef = useRef<(e: KeyboardEvent) => void>(() => {});
  onKeyRef.current = (e) => {
    if (isSubmitted || isFinished || !currentCard) return;
    const action = speakingKey(e.key, { recording: phase === 'recording', repeat: e.repeat, tag: (e.target as HTMLElement).tagName });
    if (action === 'record') {
      e.preventDefault();
      toggleRecord();
    } else if (action === 'next') goToNext();
    else if (action === 'prev') goToPrev();
    else if (action === 'sample') handleSpeak(currentCard.word, speed, currentCard.audioUrl);
  };
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => onKeyRef.current(e);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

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
    <div className={`space-y-5 max-w-4xl mx-auto w-full ${shake ? 'animate-shake' : ''}`}>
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
        {/* Top Controls + Speaker */}
        <div className="w-full space-y-3 rounded-lg border border-[var(--tower-line)] bg-[var(--tower-panel)] p-4 text-[color:var(--tower-text)]">
          <div className="flex flex-wrap items-center justify-between gap-3 text-left">
            <h2 className="text-base font-bold">Bàn thu âm từ vựng</h2>
            <div className="flex flex-wrap items-center gap-2">
              <Select
                value={speed}
                onChange={(e) => setSpeed(Number(e.target.value))}
                disabled={phase === 'recording'}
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
              disabled={phase === 'recording'}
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
                    className={`text-base font-semibold ${w.ok === null ? 'text-foreground' : w.ok ? 'text-success' : 'text-destructive line-through'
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
