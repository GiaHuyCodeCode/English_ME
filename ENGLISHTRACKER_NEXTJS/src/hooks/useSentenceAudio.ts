'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { audioManager } from '@/lib/audio';
import { getClipPlayer, sentenceClip, wholeClip, type Clip } from '@/lib/lesson-audio';
import type { DictationSentence } from '@/lib/types';

/** Plays lesson sentences from the lesson file; the device voice reads them when there is no usable file. */
export function useSentenceAudio() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [source, setSource] = useState<'file' | 'device' | null>(null);
  const turn = useRef(0);

  const stop = useCallback(() => {
    turn.current++;
    getClipPlayer().stop();
    audioManager.stop();
    setIsPlaying(false);
  }, []);

  const start = useCallback((clip: Clip | null, text: string, rate: number) => {
    const mine = ++turn.current;
    const current = () => turn.current === mine;
    getClipPlayer().stop();
    audioManager.stop();
    setIsPlaying(true);
    const readAloud = () => {
      setSource('device');
      audioManager.speak(text, rate, undefined, undefined, undefined, undefined, () => {
        if (current()) setIsPlaying(false);
      });
    };
    if (!clip) return readAloud();
    void getClipPlayer().play(clip, rate, {
      onStart: () => {
        if (current()) setSource('file');
      },
      onEnd: (reason) => {
        if (!current()) return;
        if (reason === 'failed') readAloud();
        else setIsPlaying(false);
      },
    });
  }, []);

  const play = useCallback(
    (sentence: DictationSentence, rate = 1) => start(sentenceClip(sentence), sentence.sayAs || sentence.text, rate),
    [start],
  );
  const playWhole = useCallback(
    (sentences: DictationSentence[], rate = 1) => {
      const clip = wholeClip(sentences);
      if (clip) start(clip, sentences.map((s) => s.sayAs || s.text).join(' '), rate);
    },
    [start],
  );

  useEffect(
    () => () => {
      turn.current++;
      getClipPlayer().stop();
      audioManager.stop();
    },
    [],
  );

  return { play, playWhole, stop, isPlaying, source };
}
