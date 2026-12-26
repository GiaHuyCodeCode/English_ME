'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { audioManager } from '@/lib/audio';
import { canPlayWhole, getClipPlayer, sentenceClip, wholeClip, type Clip, type ClipEnd } from '@/lib/lesson-audio';
import { getYoutubeController, youtubeReady } from '@/lib/youtube-player';
import type { DictationSentence } from '@/lib/types';

/** Plays lesson sentences from the lesson file; the device voice reads them when there is no usable file. */
export function useSentenceAudio() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [source, setSource] = useState<'file' | 'device' | null>(null);
  /** Nothing was heard, mostly because the browser wants a tap first; the learner has to play it again. */
  const [blocked, setBlocked] = useState(false);
  const turn = useRef(0);

  const stop = useCallback(() => {
    turn.current++;
    getClipPlayer().stop();
    getYoutubeController()?.stop();
    audioManager.stop();
    setIsPlaying(false);
  }, []);

  const start = useCallback((clip: Clip | null, text: string, rate: number, onEnd?: (reason: ClipEnd) => void, onStart?: () => void) => {
    const mine = ++turn.current;
    const current = () => turn.current === mine;
    getClipPlayer().stop();
    getYoutubeController()?.stop();
    audioManager.stop();
    setBlocked(false);
    setIsPlaying(true);
    const finish = (reason: ClipEnd) => {
      if (!current()) return;
      setIsPlaying(false);
      onEnd?.(reason);
    };
    const readAloud = () => {
      setSource('device');
      let heard = false;
      const begin = () => {
        if (!current()) return;
        heard = true;
        onStart?.();
      };
      audioManager.speak(text, rate, undefined, undefined, undefined, begin, () => {
        if (current() && !heard) setBlocked(true);
        finish('ended');
      });
    };
    if (!clip) return readAloud();
    const events = {
      onStart: () => {
        if (!current()) return;
        setSource('file');
        onStart?.();
      },
      onEnd: (reason: ClipEnd) => {
        if (!current()) return;
        if (reason === 'failed') readAloud();
        else {
          if (reason === 'blocked') setBlocked(true);
          finish(reason);
        }
      },
    };
    if (clip.videoId) {
      const youtube = getYoutubeController();
      if (youtube) return youtube.play(clip, rate, events);
      void youtubeReady().then((ready) => {
        if (!current()) return;
        if (ready) ready.play(clip, rate, events);
        else readAloud();
      });
      return;
    }
    void getClipPlayer().play(clip, rate, events);
  }, []);

  /** `onEnd` is not called when another sound or `stop` takes over. */
  const play = useCallback(
    (sentence: DictationSentence, rate = 1, onEnd?: (reason: ClipEnd) => void) =>
      start(sentenceClip(sentence), sentence.sayAs || sentence.text, rate, onEnd),
    [start],
  );
  /** `onStart` is called once the learner can hear it. */
  const playWhole = useCallback(
    (sentences: DictationSentence[], rate = 1, onStart?: () => void) => {
      const clip = wholeClip(sentences);
      if (canPlayWhole(sentences)) start(clip, sentences.map((s) => s.sayAs || s.text).join(' '), rate, undefined, onStart);
    },
    [start],
  );

  useEffect(
    () => () => {
      turn.current++;
      getClipPlayer().stop();
      getYoutubeController()?.stop();
      audioManager.stop();
    },
    [],
  );

  return { play, playWhole, stop, isPlaying, source, blocked };
}
