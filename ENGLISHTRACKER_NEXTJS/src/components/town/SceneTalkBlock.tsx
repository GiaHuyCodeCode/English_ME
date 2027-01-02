'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight, Lightbulb, Mic, RotateCcw, Send, Square, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { MarkedLine } from '@/components/exercises/DictationSentenceReview';
import { useSpeechRecorder } from '@/components/exercises/vocabulary-blocks/useSpeechRecorder';
import { WaveformBars } from '@/components/exercises/vocabulary-blocks/WaveformBars';
import type { SentenceShadowingResult } from '@/components/exercises/vocabulary-blocks/SentenceShadowingBlock';
import { useSentenceAudio } from '@/hooks/useSentenceAudio';
import { alignDictation } from '@/lib/dictation-scoring';
import { sentenceClip } from '@/lib/lesson-audio';
import { createVoiceDetector, hintLevel, keyWords, micSeconds, PASS, scoreBest, type Round } from '@/lib/town/rounds';
import { isYou, type SceneId } from '@/lib/town/scene';
import type { DictationSentence } from '@/lib/types';
import { SceneLine } from './SceneLine';
import { SceneStage } from './SceneStage';
import { StressCheck } from './StressCheck';

const ROUNDS: Record<Round, string> = { 1: 'Nói theo', 2: 'Từ nhấn', 3: 'Phản xạ' };
/** The longest wait in round 3 before every hint has shown. */
const HINT_WAIT = 7;

type Stage = 'intro' | 'npc' | 'sample' | 'listen' | 'result' | 'roundEnd';
type Heard = { text: string; accuracy: number; target: string; audioUrl?: string; reaction?: number; before?: number };
type Best = { accuracy: number; recognized: string; attempts: number; noText: boolean; userAudioUrl?: string };

const seconds = (s: number) => s.toFixed(1).replace('.', ',');

export function SceneTalkBlock({ sentences, scene, objective, assignmentId, startAt, isPractice, onComplete, onDraftInteraction }: {
  sentences: DictationSentence[];
  scene: SceneId;
  objective?: string;
  assignmentId: string;
  startAt: Round;
  isPractice?: boolean;
  onComplete: (results: SentenceShadowingResult[]) => void;
  onDraftInteraction?: () => void;
}) {
  const [stage, setStage] = useState<Stage>('intro');
  const [round, setRound] = useState<Round>(startAt);
  const [idx, setIdx] = useState(0);
  const [heard, setHeard] = useState<Heard | null>(null);
  const [best, setBest] = useState<Record<string, Best>>({});
  const [silent, setSilent] = useState(0);
  const [micProblem, setMicProblem] = useState('');
  const [limit, setLimit] = useState(0);
  const { play, stop: stopSample, blocked } = useSentenceAudio();
  const { isSupported, isRecording, waveformBars, start, stop, cancel } = useSpeechRecorder();

  const sentence = sentences[idx];
  const mine = sentences.filter(isYou);
  /** Changes whenever the learner moves on, so a voice or a timer that ends late does nothing. */
  const turn = useRef(0);
  const opened = useRef(0);
  const spoke = useRef<number | null>(null);
  const hears = useRef(createVoiceDetector());
  const maxHint = useRef(0);
  const sampled = useRef(false);
  const sent = useRef(false);

  const quiet = useCallback(() => {
    turn.current++;
    cancel();
    stopSample();
  }, [cancel, stopSample]);
  useEffect(() => quiet, [quiet]);

  const listen = (s: DictationSentence, r: Round) => {
    stopSample();
    setHeard(null);
    setSilent(0);
    spoke.current = null;
    hears.current = createVoiceDetector();
    if (!isSupported) {
      setMicProblem('Trình duyệt này không nhận được giọng nói. Hãy dùng Chrome, Edge hoặc Safari. Bạn vẫn nghe và đi tiếp được.');
      setStage('result');
      return;
    }
    const mineNow = turn.current;
    const clip = sentenceClip(s);
    const length = micSeconds(clip ? clip.end - clip.start : null, s.text.split(/\s+/).length) + (r === 3 ? HINT_WAIT : 0);
    opened.current = Date.now();
    setLimit(length);
    setStage('listen');
    onDraftInteraction?.();
    start((text, audioUrl) => {
      if (mineNow !== turn.current) return;
      const marked = scoreBest(s, text);
      const key = `town-reaction:${assignmentId}:${s.id}`;
      const reaction = r > 1 && spoke.current ? (spoke.current - opened.current) / 1000 : undefined;
      let before: number | undefined;
      if (reaction !== undefined) {
        before = Number(localStorage.getItem(key)) || undefined;
        localStorage.setItem(key, String(reaction));
      }
      const noText = r === 3 && marked.accuracy >= PASS && maxHint.current === 0 && !sampled.current;
      setBest((prev) => {
        const old = prev[s.id];
        const better = !old || marked.accuracy > old.accuracy;
        return {
          ...prev,
          [s.id]: {
            accuracy: better ? marked.accuracy : old.accuracy,
            recognized: better ? text : old.recognized,
            userAudioUrl: better ? audioUrl : old.userAudioUrl,
            attempts: (old?.attempts ?? 0) + 1,
            noText: Boolean(old?.noText) || noText,
          },
        };
      });
      setHeard({ text, accuracy: marked.accuracy, target: marked.target, audioUrl, reaction, before });
      setStage('result');
    }, length);
  };

  /** Starts a line: the character says theirs; the learner hears the sample first only in the first round. */
  const run = (i: number, r: Round) => {
    quiet();
    const mineNow = turn.current;
    const s = sentences[i];
    setIdx(i);
    setRound(r);
    setHeard(null);
    setSilent(0);
    maxHint.current = 0;
    sampled.current = false;
    const after = (fn: () => void) => () => setTimeout(() => { if (mineNow === turn.current) fn(); }, 350);
    if (!isYou(s)) {
      setStage('npc');
      play(s, 1, (reason) => { if (reason === 'ended') after(() => next(i, r))(); });
    } else if (r === 1) {
      setStage('sample');
      play(s, 1, (reason) => { if (reason === 'ended') after(() => listen(s, r))(); });
    } else {
      setTimeout(() => { if (mineNow === turn.current) listen(s, r); }, 150);
      setStage('sample');
    }
  };

  function next(i: number, r: Round) {
    if (i + 1 < sentences.length) run(i + 1, r);
    else {
      quiet();
      setStage('roundEnd');
    }
  }

  const begin = async (r: Round) => {
    setMicProblem('');
    try {
      // Asked inside the tap, so that later turns can open the microphone by themselves.
      (await navigator.mediaDevices.getUserMedia({ audio: true })).getTracks().forEach((t) => t.stop());
    } catch {
      setMicProblem('Chưa dùng được micro. Hãy cho phép micro trong trình duyệt. Bạn vẫn nghe và đi tiếp được.');
    }
    run(0, r);
  };

  // Round 3: count the silence before the first word, and show the hints as it grows.
  useEffect(() => {
    if (stage !== 'listen' || round !== 3) return;
    const timer = setInterval(() => {
      if (spoke.current) return;
      const s = (Date.now() - opened.current) / 1000;
      maxHint.current = Math.max(maxHint.current, hintLevel(s));
      setSilent(s);
    }, 250);
    return () => clearInterval(timer);
  }, [stage, round]);

  useEffect(() => {
    if (stage === 'listen' && !spoke.current && hears.current(Math.max(...waveformBars))) spoke.current = Date.now();
  }, [stage, waveformBars]);

  const replay = (s: DictationSentence, then?: () => void) => {
    quiet();
    const mineNow = turn.current;
    if (isYou(s)) sampled.current = true;
    play(s, 1, (reason) => { if (reason === 'ended' && mineNow === turn.current) then?.(); });
  };

  const finish = () => {
    if (sent.current) return;
    sent.current = true;
    onComplete(mine.map((s) => ({
      sentenceId: s.id,
      recognized: best[s.id]?.recognized ?? '',
      accuracy: best[s.id]?.accuracy ?? 0,
      attempts: best[s.id]?.attempts ?? 0,
      noText: best[s.id]?.noText ?? false,
      userAudioUrl: best[s.id]?.userAudioUrl,
    })));
  };

  if (stage === 'intro') {
    return (
      <div className="mx-auto w-full max-w-3xl space-y-4">
        <SceneStage scene={scene} speaker={null} />
        <Card padding="lg" className="space-y-3 text-center">
          {objective && <p lang="en" className="text-lg font-medium text-foreground">{objective}</p>}
          <p className="text-sm text-secondary-foreground">Nghe rồi trả lời bằng tiếng Anh. Micro tự mở khi đến lượt bạn.</p>
          <Button size="lg" className="min-h-11 w-full" onClick={() => void begin(startAt)}>
            <Mic className="h-4 w-4" aria-hidden="true" /> Bắt đầu vòng {startAt}: {ROUNDS[startAt]}
          </Button>
        </Card>
      </div>
    );
  }

  if (stage === 'roundEnd') {
    const passed = mine.filter((s) => (best[s.id]?.accuracy ?? 0) >= PASS).length;
    const free = mine.filter((s) => best[s.id]?.noText).length;
    return (
      <div className="mx-auto w-full max-w-3xl space-y-4">
        <SceneStage scene={scene} speaker="npc" mood="wave" />
        <Card padding="lg" className="space-y-3 text-center">
          <h3 className="text-xl font-bold text-foreground">Xong vòng {round}: {ROUNDS[round]}</h3>
          <p className="text-sm text-secondary-foreground">
            Đạt {passed}/{mine.length} câu{round === 3 ? ` · nói được không nhìn chữ ${free}/${mine.length}` : ''}
          </p>
          {round < 3 && (
            <Button size="lg" className="min-h-11 w-full" onClick={() => run(0, (round + 1) as Round)}>
              Vòng {round + 1}: {ROUNDS[(round + 1) as Round]} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
          <Button variant="secondary" className="min-h-11 w-full" onClick={() => run(0, round)}>
            <RotateCcw className="h-4 w-4" aria-hidden="true" /> Làm lại vòng này
          </Button>
          <Button variant={round === 3 ? 'success' : 'outline'} className="min-h-11 w-full" onClick={finish}>
            <Send className="h-4 w-4" aria-hidden="true" /> {isPractice ? 'Xem kết quả' : 'Lưu kết quả & Xem điểm'}
          </Button>
        </Card>
      </div>
    );
  }

  const you = isYou(sentence);
  const level = round === 3 ? Math.max(hintLevel(silent), maxHint.current) : 0;
  const words = keyWords(sentence);
  const showAll = stage === 'result' || round === 1;
  const bubble = showAll ? <SceneLine sentence={sentence} />
    : !you ? <span className="block text-2xl" aria-label="Đang nói">🔊 …</span>
      : (
        <span className="block space-y-1">
          {sentence.cue && <span className="block text-3xl" aria-hidden="true">{sentence.cue}</span>}
          <span lang="en" className="block min-h-7 text-lg font-bold text-foreground">
            {round === 2 ? words.join(' … ') : level === 2 ? words.join(' … ') : level === 1 ? `${words[0] ?? ''} …` : ''}
          </span>
        </span>
      );
  const passed = heard && heard.accuracy >= PASS;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-3">
      <div className="flex items-center justify-between text-xs text-muted-foreground tabular-nums">
        <span>Vòng {round}/3 · {ROUNDS[round]}</span>
        <span>Câu {idx + 1}/{sentences.length}</span>
      </div>
      <SceneStage
        scene={scene}
        speaker={stage === 'npc' ? 'npc' : you ? 'you' : null}
        mood={stage === 'listen' ? 'listen' : stage === 'result' && heard ? (passed ? 'nod' : 'scratch') : 'talk'}
        frozen={stage === 'listen'}
        bubble={bubble}
      />

      {micProblem && <p role="alert" className="rounded-md border border-warning/30 bg-warning/10 p-3 text-sm text-foreground">{micProblem}</p>}
      {blocked && <p role="alert" className="text-sm text-warning">Trình duyệt chặn âm thanh. Bấm “Nghe lại”.</p>}

      {stage === 'listen' && (
        <div className="space-y-1">
          {/* How much of the speaking time is left. */}
          <div className="h-1.5 overflow-hidden rounded-full bg-rail" role="timer" aria-label={`Bạn có ${limit} giây để nói`}>
            <div key={`${idx}-${round}-${opened.current}`} className="h-full origin-left bg-success" style={{ animation: `town-time ${limit}s linear forwards` }} />
          </div>
          <style>{'@keyframes town-time { to { transform: scaleX(0) } }'}</style>
          <Button variant="destructive" size="lg" className="h-14 w-full" onClick={stop} disabled={!isRecording}>
            <WaveformBars bars={waveformBars} /> <span>Đang nghe bạn nói…</span> <Square className="h-4 w-4" aria-hidden="true" /> Dừng
          </Button>
        </div>
      )}

      {stage === 'result' && you && heard && (
        <Card className="space-y-2" padding="sm">
          <p role="status" className={`text-sm font-semibold ${passed ? 'text-success' : 'text-warning'}`}>
            {passed ? 'Đạt' : heard.text ? 'Chưa khớp, thử lại nhé' : 'Chưa nghe được gì, thử lại nhé'} · đúng câu {heard.accuracy}%
          </p>
          {heard.text && heard.accuracy < 100 && (
            <p lang="en" className="break-words text-sm text-foreground">
              <span lang="vi" className="text-muted-foreground">Máy nghe được: </span>
              <MarkedLine ops={alignDictation(heard.target, heard.text).ops} />
            </p>
          )}
          {heard.reaction !== undefined && (
            <p className="text-xs text-muted-foreground">
              Bạn trả lời sau {seconds(heard.reaction)} giây{heard.before !== undefined ? `, lần trước ${seconds(heard.before)} giây` : ''}.
            </p>
          )}
          <StressCheck sentence={sentence} userAudioUrl={heard.audioUrl} onPlaySample={(then) => replay(sentence, then)} open={round === 1} />
        </Card>
      )}

      <div className="flex flex-wrap gap-2">
        {stage === 'listen' && round === 3 && level < 2 && (
          <Button variant="secondary" className="min-h-11 flex-1" onClick={() => { maxHint.current = level + 1; setSilent((s) => s + 0.001); }}>
            <Lightbulb className="h-4 w-4" aria-hidden="true" /> Gợi ý
          </Button>
        )}
        {(stage !== 'listen' || round === 1 || level === 2) && (
          <Button variant="secondary" className="min-h-11 flex-1" onClick={() => replay(sentence, stage === 'listen' ? () => listen(sentence, round) : !you ? () => next(idx, round) : undefined)}>
            <Volume2 className="h-4 w-4" aria-hidden="true" /> {you ? 'Nghe mẫu' : 'Nghe lại'}
          </Button>
        )}
        {you && stage !== 'listen' && isSupported && (
          <Button variant={stage === 'result' ? 'outline' : 'success'} className="min-h-11 flex-1" onClick={() => { quiet(); listen(sentence, round); }}>
            <Mic className="h-4 w-4" aria-hidden="true" /> {stage === 'result' ? 'Nói lại' : 'Nói'}
          </Button>
        )}
        <Button variant={stage === 'listen' ? 'outline' : 'primary'} className="min-h-11 flex-1" onClick={() => next(idx, round)}>
          Đi tiếp <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Button>
      </div>
    </div>
  );
}
