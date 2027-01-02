'use client';

import { useEffect, useState } from 'react';
import { Check, Volume2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { sentenceClip } from '@/lib/lesson-audio';
import { loudness } from '@/lib/town/loudness';
import { keyWords } from '@/lib/town/rounds';
import type { DictationSentence } from '@/lib/types';

const BINS = 48;

/** The loudness of a recording (or of part of it) with the quiet ends cut off. */
async function envelope(url: string, from = 0, to?: number): Promise<number[]> {
  const data = await (await fetch(url)).arrayBuffer();
  const ctx = new AudioContext();
  try {
    const audio = await ctx.decodeAudioData(data);
    let pcm = audio.getChannelData(0).subarray(Math.floor(from * audio.sampleRate), to ? Math.ceil(to * audio.sampleRate) : undefined);
    const top = pcm.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
    const loud = (v: number) => Math.abs(v) > top * 0.08;
    const first = pcm.findIndex(loud);
    let last = pcm.length - 1;
    while (last > first && !loud(pcm[last])) last--;
    if (first >= 0) pcm = pcm.subarray(first, last + 1);
    return loudness(pcm, BINS);
  } finally {
    void ctx.close();
  }
}

function Bars({ label, values, tone }: { label: string; values: number[]; tone: string }) {
  return (
    <div className="flex items-end gap-2">
      <span className="w-9 shrink-0 text-xs text-muted-foreground">{label}</span>
      <div className="flex h-9 flex-1 items-end gap-px" role="img" aria-label={`Độ to của ${label.toLowerCase()} theo thời gian`}>
        {values.map((v, i) => <span key={i} className={`flex-1 rounded-t-sm ${tone}`} style={{ height: `${Math.max(6, v * 100)}%` }} />)}
      </div>
    </div>
  );
}

/** Stress practice with no score from the machine: compare by ear and by loudness, then tick what you stressed. */
export function StressCheck({ sentence, userAudioUrl, onPlaySample, open }: {
  open?: boolean;
  sentence: DictationSentence;
  userAudioUrl?: string;
  /** The screen's own player: a second one would cut its sound when this box goes away. */
  onPlaySample: (then?: () => void) => void;
}) {
  const words = keyWords(sentence);
  const [model, setModel] = useState<number[] | null>(null);
  const [mine, setMine] = useState<number[] | null>(null);
  const [ticked, setTicked] = useState<Set<number>>(new Set());

  useEffect(() => {
    let active = true;
    setModel(null);
    setMine(null);
    setTicked(new Set());
    const clip = sentenceClip(sentence);
    // A device voice or a video has no sound file to measure: the sample row is then left out.
    if (clip && !clip.videoId) envelope(clip.url, clip.start, clip.end).then((v) => active && setModel(v)).catch(() => {});
    if (userAudioUrl) envelope(userAudioUrl).then((v) => active && setMine(v)).catch(() => {});
    return () => { active = false; };
  }, [sentence, userAudioUrl]);

  if (!words.length) return null;
  return (
    <details open={open} className="space-y-2 rounded-md border border-border bg-rail px-3 pb-3 [&:not([open])]:pb-0">
      <summary className="min-h-11 cursor-pointer py-3 text-xs font-semibold text-muted-foreground">Nhấn câu: nghe so rồi tự đánh dấu, không tính điểm</summary>
      {model && <Bars label="Mẫu" values={model} tone="bg-primary/70" />}
      {mine && <Bars label="Bạn" values={mine} tone="bg-success/70" />}
      <Button
        variant="outline"
        size="sm"
        className="min-h-11"
        onClick={() => onPlaySample(userAudioUrl ? () => void new Audio(userAudioUrl).play() : undefined)}
      >
        <Volume2 className="h-4 w-4" aria-hidden="true" /> {userAudioUrl ? 'Nghe mẫu rồi nghe bạn' : 'Nghe mẫu'}
      </Button>
      <div className="flex flex-wrap items-center gap-2">
        {words.map((w, i) => (
          <Button
            key={i}
            variant={ticked.has(i) ? 'success' : 'outline'}
            size="sm"
            className="min-h-11 font-bold"
            aria-pressed={ticked.has(i)}
            onClick={() => setTicked((prev) => { const next = new Set(prev); if (!next.delete(i)) next.add(i); return next; })}
          >
            {ticked.has(i) && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
            {w}
          </Button>
        ))}
        <span className="text-xs text-muted-foreground" role="status">{ticked.size}/{words.length} từ nhấn</span>
      </div>
    </details>
  );
}
