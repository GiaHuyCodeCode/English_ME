'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseAutoSubmitCountdownOptions {
  enabled: boolean;
  isReady: boolean;
  isSubmitting?: boolean;
  isSubmitted?: boolean;
  durationSec?: number;
  onAutoSubmit: () => void;
}

export interface UseAutoSubmitCountdownResult {
  secondsLeft: number | null;
  isActive: boolean;
  isCancelled: boolean;
  cancel: () => void;
  submitNow: () => void;
  resetCancel: () => void;
}

export function useAutoSubmitCountdown({
  enabled,
  isReady,
  isSubmitting = false,
  isSubmitted = false,
  durationSec = 10,
  onAutoSubmit,
}: UseAutoSubmitCountdownOptions): UseAutoSubmitCountdownResult {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const [isCancelled, setIsCancelled] = useState(false);
  const hasTriggeredRef = useRef(false);
  const onAutoSubmitRef = useRef(onAutoSubmit);
  onAutoSubmitRef.current = onAutoSubmit;

  const canRun = Boolean(enabled && isReady && !isSubmitting && !isSubmitted && !isCancelled);

  useEffect(() => {
    if (!isReady || isSubmitted) {
      hasTriggeredRef.current = false;
      if (!isReady) {
        setIsCancelled(false);
      }
    }
  }, [isReady, isSubmitted]);

  useEffect(() => {
    if (!canRun || hasTriggeredRef.current) {
      setSecondsLeft(null);
      return;
    }
    setSecondsLeft((prev) => (prev === null ? Math.max(1, Math.round(durationSec)) : prev));
  }, [canRun, durationSec]);

  useEffect(() => {
    if (!canRun || secondsLeft === null) return;
    if (secondsLeft <= 0) {
      if (!hasTriggeredRef.current) {
        hasTriggeredRef.current = true;
        setSecondsLeft(null);
        onAutoSubmitRef.current();
      }
      return;
    }
    const timer = setTimeout(() => {
      setSecondsLeft((prev) => (prev !== null ? prev - 1 : null));
    }, 1000);
    return () => clearTimeout(timer);
  }, [canRun, secondsLeft]);

  const cancel = useCallback(() => {
    setIsCancelled(true);
    setSecondsLeft(null);
  }, []);

  const submitNow = useCallback(() => {
    hasTriggeredRef.current = true;
    setSecondsLeft(null);
    onAutoSubmitRef.current();
  }, []);

  const resetCancel = useCallback(() => {
    hasTriggeredRef.current = false;
    setIsCancelled(false);
  }, []);

  return {
    secondsLeft,
    isActive: canRun && secondsLeft !== null && secondsLeft > 0,
    isCancelled,
    cancel,
    submitNow,
    resetCancel,
  };
}
