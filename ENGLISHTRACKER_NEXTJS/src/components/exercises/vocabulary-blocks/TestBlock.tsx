import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { getGhostPaceConfig, type VocabCard, type Submission } from '@/lib/local-store';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { audioManager } from '@/lib/audio';
import VocabularyScene, { type VocabularySceneGhostOpponent } from './VocabularyScene';
import { bossStageSizes, currentBossIndex, rollRound1BossOrder, type BossArchetypeId } from './boss-stages';
import {
  advanceHeroTransform,
  buildHeroSkillSpec,
  INITIAL_HERO_TRANSFORM_STATE,
  isBossClearedAtStep,
  OVERCLOCK_WINDOW_MS,
  rollMatchWarriors,
  selectBossSkill,
  selectHeroSkill,
  STAGE_CLEAR_PAUSE_MS,
  type BossSkillId,
  type HeroSkillId,
  type HeroSkillSpec,
  type HeroTransformState,
  type WarriorArchetypeId,
} from './combat-engine';

interface TestBlockProps {
  vocabCards: VocabCard[];
  answers: Record<string, string>;
  onAnswerChange: (wordId: string, val: string) => void;
  onFinish?: () => void;
  isSubmitted: boolean;
  onProgressUpdate?: (stats: {
    completed: number;
    incorrect: number;
    pending: number;
    statusMap: Record<string, 'correct' | 'incorrect' | 'pending' | 'active'>;
    currentIdx: number;
    roundWords: VocabCard[];
    onJumpToQuestion?: (idx: number) => void;
  }) => void;
  allSubmissions?: Submission[];
  ordered?: boolean;
  onWordComplete?: () => void;
  renderGhostTrack?: (completed: number, total: number) => ReactNode;
  renderGhostResults?: ReactNode;
  onTriggerStageClear?: (durationMs?: number) => void;
  isBattlePaused?: boolean;
  opponentMode?: 'boss' | 'ghost';
  ghostOpponent?: VocabularySceneGhostOpponent;
}

function generateOptions(correct: VocabCard, allCards: VocabCard[], chosen?: string): string[] {
  const options = [
    correct.word,
    ...(chosen ? [chosen] : []),
    ...allCards.map((card) => card.word).sort(() => Math.random() - 0.5),
  ];
  const seen = new Set<string>();
  return options.filter((option) => {
    const key = option.trim().toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 4).sort(() => Math.random() - 0.5);
}

export function TestBlock({
  vocabCards,
  answers,
  onAnswerChange,
  onFinish,
  isSubmitted,
  onProgressUpdate,
  ordered = false,
  onWordComplete,
  renderGhostTrack,
  renderGhostResults,
  onTriggerStageClear,
  isBattlePaused = false,
  opponentMode = 'boss',
  ghostOpponent,
}: TestBlockProps) {
  const [shuffledCards, setShuffledCards] = useState<VocabCard[]>([]);
  const [mcOptions, setMcOptions] = useState<Record<string, string[]>>({});
  const [currentActiveIdx, setCurrentActiveIdx] = useState(0);
  const questionHeading = useRef<HTMLHeadingElement>(null);
  const focusQuestion = useRef(false);
  const nextButton = useRef<HTMLButtonElement>(null);
  const finishedRace = useRef(false);
  const stageClearLock = useRef(false);
  const finalStageClearRef = useRef(false);
  const stageClearFinishTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heroAttackSeqRef = useRef(0);
  const bossAttackSeqRef = useRef(0);
  const selectedCards = useRef(new Set<string>());
  const [{ streak, rankDamaged }, setRunFeedback] = useState({ streak: 0, rankDamaged: false });
  const [transformState, setTransformState] = useState<HeroTransformState>(INITIAL_HERO_TRANSFORM_STATE);
  const [matchWarriors, setMatchWarriors] = useState<
    readonly [WarriorArchetypeId, WarriorArchetypeId, WarriorArchetypeId, WarriorArchetypeId]
  >(() => rollMatchWarriors());
  const [bossOrder, setBossOrder] = useState<BossArchetypeId[]>(() => rollRound1BossOrder());
  const [activeCombat, setActiveCombat] = useState<{
    cardId: string;
    heroSkill?: HeroSkillId;
    heroSkillSpec?: HeroSkillSpec;
    bossSkill?: BossSkillId;
    isStageClear: boolean;
  } | null>(null);
  const [perfectRemaining, setPerfectRemaining] = useState(OVERCLOCK_WINDOW_MS);
  const perfectStarted = useRef(0);
  const perfectPausedAt = useRef<number | null>(null);
  const perfectTotalPausedMs = useRef(0);
  const pendingOverclockReset = useRef(false);
  const isBattlePausedRef = useRef(isBattlePaused);
  isBattlePausedRef.current = isBattlePaused;

  useEffect(() => {
    const shuffled = ordered ? vocabCards : [...vocabCards].sort(() => Math.random() - 0.5);
    setShuffledCards(shuffled);
    setMcOptions(Object.fromEntries(shuffled.map((card) => [card.id, generateOptions(card, shuffled, answers[card.id])])));
    setCurrentActiveIdx(0);
    focusQuestion.current = ordered && !isSubmitted;
    finishedRace.current = false;
    if (stageClearFinishTimer.current) {
      clearTimeout(stageClearFinishTimer.current);
      stageClearFinishTimer.current = null;
    }
    stageClearLock.current = false;
    finalStageClearRef.current = false;
    heroAttackSeqRef.current = 0;
    bossAttackSeqRef.current = 0;
    selectedCards.current.clear();
    setRunFeedback({ streak: 0, rankDamaged: false });
    setTransformState(INITIAL_HERO_TRANSFORM_STATE);
    setMatchWarriors(rollMatchWarriors());
    setBossOrder(rollRound1BossOrder());
    setActiveCombat(null);
    // The order and options remain stable while answers are entered.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ordered, vocabCards]);

  useEffect(() => () => {
    if (stageClearFinishTimer.current) clearTimeout(stageClearFinishTimer.current);
  }, []);

  useEffect(() => {
    if (focusQuestion.current) {
      focusQuestion.current = false;
      questionHeading.current?.focus();
    }
  }, [currentActiveIdx, shuffledCards]);

  const handleJumpToQuestion = useCallback((idx: number) => {
    if (!shuffledCards[idx] || idx === currentActiveIdx) return;
    focusQuestion.current = true;
    setCurrentActiveIdx(idx);
  }, [currentActiveIdx, shuffledCards]);

  const card = shuffledCards[currentActiveIdx];
  const chosen = card ? answers[card.id] : undefined;
  const revealed = Boolean(chosen) || isSubmitted;
  const correctChoice = chosen === card?.word;
  const options = card ? mcOptions[card.id] : undefined;
  const answeredCount = shuffledCards.filter((item) => answers[item.id]).length;
  const nextIdx = currentActiveIdx + 1 < shuffledCards.length
    ? currentActiveIdx + 1
    : shuffledCards.findIndex((item) => !answers[item.id] && item.id !== card?.id);
  const pace = getGhostPaceConfig();
  const chargeDurationMs = Math.round((pace.minSecPerWord + pace.maxSecPerWord) * 500);

  useEffect(() => {
    if (!card || revealed || isSubmitted) return;
    perfectPausedAt.current = null;
    perfectTotalPausedMs.current = 0;
    setPerfectRemaining(OVERCLOCK_WINDOW_MS);
    if (isBattlePausedRef.current) {
      pendingOverclockReset.current = true;
      perfectStarted.current = 0;
      return;
    }
    pendingOverclockReset.current = false;
    perfectStarted.current = performance.now();
  }, [card, revealed, isSubmitted]);

  useEffect(() => {
    if (!card || revealed || isSubmitted) return;
    const now = performance.now();
    if (isBattlePaused) {
      if (perfectStarted.current > 0 && perfectPausedAt.current === null) {
        perfectPausedAt.current = now;
      }
      return;
    }
    if (pendingOverclockReset.current || perfectStarted.current === 0) {
      pendingOverclockReset.current = false;
      perfectStarted.current = now;
      perfectPausedAt.current = null;
      perfectTotalPausedMs.current = 0;
      setPerfectRemaining(OVERCLOCK_WINDOW_MS);
    } else if (perfectPausedAt.current !== null) {
      perfectTotalPausedMs.current += Math.max(0, now - perfectPausedAt.current);
      perfectPausedAt.current = null;
    }
    const timer = setInterval(() => {
      if (isBattlePausedRef.current || perfectStarted.current === 0) return;
      const elapsed = performance.now() - perfectStarted.current - perfectTotalPausedMs.current;
      setPerfectRemaining(Math.max(0, OVERCLOCK_WINDOW_MS - elapsed));
    }, 100);
    return () => clearInterval(timer);
  }, [card, revealed, isSubmitted, isBattlePaused]);

  const selectOption = useCallback((option: string) => {
    if (card && !revealed && !stageClearLock.current && !selectedCards.current.has(card.id)) {
      selectedCards.current.add(card.id);

      const distinctCards = Array.from(new Map(shuffledCards.map((item) => [item.word.trim().toLowerCase(), item])).values());
      const sizes = bossStageSizes(distinctCards.length, 3);
      const completedBefore = distinctCards.filter((item) => Boolean(answers[item.id])).length;
      const bossIdx = currentBossIndex(completedBefore, sizes);
      const activeBossId = bossOrder[bossIdx] ?? bossOrder[0];
      const stageStart = sizes.slice(0, bossIdx).reduce((sum, item) => sum + item, 0);
      const stageEnd = stageStart + (sizes[bossIdx] ?? 0);
      const targetNorm = card.word.trim().toLowerCase();
      const currentBossSealsAfter = distinctCards.slice(stageStart, stageEnd).map((item) => {
        const itemNorm = item.word.trim().toLowerCase();
        if (itemNorm === targetNorm) {
          return option === card.word ? ('broken' as const) : ('missed' as const);
        }
        return !answers[item.id] ? ('pending' as const) : answers[item.id] === item.word ? ('broken' as const) : ('missed' as const);
      });
      const stageClearedNow = isBossClearedAtStep(completedBefore, sizes, currentBossSealsAfter);
      const isFinalBoss = bossIdx === sizes.length - 1;
      const isFinalQuestion = answeredCount + 1 >= shuffledCards.length;

      let shouldTriggerStageClear = false;
      if (option === card.word) {
        const nextTransform = advanceHeroTransform(transformState, true, Math.max(1, distinctCards.length));
        setTransformState(nextTransform);
        const nextStreak = nextTransform.streak;
        audioManager.setStreak(nextStreak);
        const overclock = perfectRemaining > 0;
        setRunFeedback({ streak: nextStreak, rankDamaged });

        const newForm = nextTransform.form;
        const heroSkill = selectHeroSkill(newForm, heroAttackSeqRef.current, {
          isStageClear: stageClearedNow,
          isOverclock: overclock,
          isFinalBoss,
        });
        const heroSkillSpec = buildHeroSkillSpec({
          form: newForm,
          skillId: heroSkill,
          streak: nextStreak,
          warriorId: matchWarriors[newForm],
          isStageClear: stageClearedNow,
        });
        heroAttackSeqRef.current += 1;
        setActiveCombat({ cardId: card.id, heroSkill, heroSkillSpec, isStageClear: stageClearedNow });
        audioManager.playHeroSkill(heroSkill);
        if (stageClearedNow && opponentMode !== 'ghost') {
          audioManager.playStageClear();
          shouldTriggerStageClear = true;
        }
      } else {
        const bossSkill = selectBossSkill(activeBossId, bossAttackSeqRef.current);
        bossAttackSeqRef.current += 1;
        setTransformState((prev) => advanceHeroTransform(prev, false, Math.max(1, distinctCards.length)));
        setRunFeedback({ streak: 0, rankDamaged: true });
        setActiveCombat({ cardId: card.id, bossSkill, isStageClear: false });
        audioManager.playBossSkill(bossSkill);
        audioManager.playError();
        if (!rankDamaged) {
          audioManager.playRankCrack();
        }
      }

      if (isFinalQuestion) {
        finalStageClearRef.current = opponentMode !== 'ghost' && stageClearedNow;
      }
      if (ordered && isFinalQuestion && stageClearedNow && opponentMode !== 'ghost') {
        stageClearLock.current = true;
      }

      onWordComplete?.();
      if (shouldTriggerStageClear) {
        onTriggerStageClear?.(STAGE_CLEAR_PAUSE_MS);
      }
      onAnswerChange(card.id, option);
    }
  }, [answeredCount, answers, bossOrder, card, matchWarriors, onAnswerChange, onTriggerStageClear, onWordComplete, opponentMode, ordered, perfectRemaining, rankDamaged, revealed, shuffledCards, transformState]);

  useEffect(() => {
    if (ordered && revealed && !isSubmitted) nextButton.current?.focus({ preventScroll: true });
  }, [isSubmitted, ordered, revealed]);

  useEffect(() => {
    if (!ordered || isSubmitted || !answeredCount || answeredCount !== shuffledCards.length || finishedRace.current) return;
    finishedRace.current = true;
    const isCurrentStageClear = opponentMode !== 'ghost' && (finalStageClearRef.current || Boolean(activeCombat?.isStageClear));
    if (isCurrentStageClear) {
      stageClearLock.current = true;
      if (stageClearFinishTimer.current) clearTimeout(stageClearFinishTimer.current);
      stageClearFinishTimer.current = setTimeout(() => {
        stageClearFinishTimer.current = null;
        onFinish?.();
      }, STAGE_CLEAR_PAUSE_MS);
    } else {
      onFinish?.();
    }
  }, [activeCombat?.isStageClear, answeredCount, isSubmitted, onFinish, ordered, shuffledCards.length]);

  useEffect(() => {
    if (isSubmitted || !options) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="dialog"]')) return;

      if (event.key === 'Enter' && revealed && (nextIdx !== -1 || (!ordered && onFinish && answeredCount === shuffledCards.length))) {
        if (event.target instanceof HTMLElement && event.target.closest('button:enabled:not([data-test-next]), a, [role="button"]:not([data-test-next])')) return;
        event.preventDefault();
        if (nextIdx !== -1) handleJumpToQuestion(nextIdx);
        else onFinish?.();
      } else if (!revealed && /^[1-4a-d]$/i.test(event.key)) {
        const key = event.key.toLowerCase();
        const option = options['1234'.includes(key) ? '1234'.indexOf(key) : 'abcd'.indexOf(key)];
        if (option !== undefined) {
          event.preventDefault();
          selectOption(option);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [answeredCount, handleJumpToQuestion, isSubmitted, nextIdx, onFinish, options, ordered, revealed, selectOption, shuffledCards.length]);

  useEffect(() => {
    if (ordered) return;
    const handleJump = (event: Event) => {
      const targetWord = vocabCards[(event as CustomEvent).detail?.index];
      if (targetWord) handleJumpToQuestion(shuffledCards.findIndex((item) => item.id === targetWord.id));
    };
    window.addEventListener('vocab-jump', handleJump);
    return () => window.removeEventListener('vocab-jump', handleJump);
  }, [vocabCards, shuffledCards, handleJumpToQuestion, ordered]);

  useEffect(() => {
    if (!onProgressUpdate || shuffledCards.length === 0) return;
    let completed = 0;
    let incorrect = 0;
    const statusMap: Record<string, 'correct' | 'incorrect' | 'pending' | 'active'> = {};
    shuffledCards.forEach((item, idx) => {
      if (answers[item.id] || isSubmitted) {
        if (answers[item.id] === item.word) {
          statusMap[item.id] = 'correct';
          completed++;
        } else {
          statusMap[item.id] = 'incorrect';
          incorrect++;
        }
      } else {
        statusMap[item.id] = idx === currentActiveIdx ? 'active' : 'pending';
      }
    });
    onProgressUpdate({
      completed,
      incorrect,
      pending: shuffledCards.length - completed - incorrect,
      statusMap,
      currentIdx: currentActiveIdx,
      roundWords: shuffledCards,
      onJumpToQuestion: handleJumpToQuestion,
    });
  }, [shuffledCards, answers, isSubmitted, currentActiveIdx, onProgressUpdate, handleJumpToQuestion]);

  if (!card || !options) return null;

  const distinctWords = new Set(shuffledCards.map((item) => item.word.trim().toLowerCase()));
  const completedWords = new Set(shuffledCards.filter((item) => answers[item.id]).map((item) => item.word.trim().toLowerCase()));
  const seals = Array.from(new Map(shuffledCards.map((item) => [item.word.trim().toLowerCase(), item])).values())
    .map((item) => !answers[item.id] ? 'pending' as const : answers[item.id] === item.word ? 'broken' as const : 'missed' as const);
  const wrongCards = shuffledCards.filter((item) => (isSubmitted || answers[item.id]) && answers[item.id] !== item.word);
  const example = card.example?.replace(new RegExp(card.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'gi'), '___');
  const blankedExample = example !== card.example ? example : undefined;

  const question = <div className="space-y-1.5 sm:space-y-2.5">
        <div className="space-y-0.5 sm:space-y-1">
          <h3 ref={questionHeading} tabIndex={-1} className="text-xs sm:text-sm font-semibold text-muted-foreground">
            Câu {currentActiveIdx + 1}/{shuffledCards.length}{blankedExample && ' · Dẫn chứng'}
          </h3>
          {blankedExample ? (
            <p lang="en" className="text-sm sm:text-base italic leading-snug sm:leading-relaxed text-foreground">&quot;{blankedExample}&quot;</p>
          ) : (
            <p className="text-sm sm:text-base font-medium text-foreground">Chọn từ đúng cho &quot;{card.meaning}&quot;</p>
          )}
        </div>

        <div className="grid grid-cols-1 gap-1.5 sm:grid-cols-2 sm:gap-2.5">
          {options.map((option, index) => {
            const correct = revealed && option === card.word;
            const wrong = revealed && option === chosen && !correct;
            const color = correct
              ? 'border-success bg-success/15 text-success'
              : wrong
                ? 'border-destructive bg-destructive/15 text-destructive'
                : 'border-border bg-rail text-secondary-foreground enabled:hover:border-border-strong enabled:hover:text-foreground';
            return (
              <button
                key={option}
                type="button"
                disabled={revealed}
                aria-pressed={option === chosen}
                aria-keyshortcuts={`${index + 1} ${'ABCD'[index]}`}
                onClick={() => selectOption(option)}
                className={`flex min-h-[44px] items-center gap-2 sm:gap-2.5 rounded-md border px-3 py-1.5 sm:px-3.5 sm:py-2.5 text-left text-sm font-medium transition-colors ${color}`}
              >
                <span className="grid size-6 shrink-0 place-items-center rounded-sm border border-current font-mono text-xs font-bold">
                  {'ABCD'[index]}
                </span>
                <span lang="en" className="min-w-0 flex-1 break-words">{option}</span>
                {correct && <CheckCircle2 aria-hidden="true" className="size-4 shrink-0" />}
                {wrong && <XCircle aria-hidden="true" className="size-4 shrink-0" />}
              </button>
            );
          })}
        </div>

        <div role="status" className="text-sm">
          {revealed && (
            <div className="space-y-0.5 sm:space-y-1 border-t border-border pt-3 max-sm:text-xs max-sm:pt-1.5">
              {correctChoice ? (
                <p className="font-semibold text-success">Chính xác!</p>
              ) : (
                <p className="font-semibold text-destructive">{chosen ? 'Chưa đúng.' : 'Chưa chọn.'} Đáp án đúng là <span lang="en">{card.word}</span>.</p>
              )}
              <p className="text-secondary-foreground max-sm:line-clamp-1">{card.meaning}</p>
              {card.example && <p lang="en" className="hidden sm:block italic text-secondary-foreground">&quot;{card.example}&quot;</p>}
              {card.synonyms?.length > 0 && (
                <p className="hidden sm:block text-secondary-foreground">Đồng nghĩa <span lang="en">{Array.isArray(card.synonyms) ? card.synonyms.join(', ') : card.synonyms}</span></p>
              )}
            </div>
          )}
        </div>
        {revealed && nextIdx !== -1 && (
          <Button ref={nextButton} type="button" data-test-next aria-keyshortcuts="Enter" className="min-h-11 max-sm:w-full" onClick={() => handleJumpToQuestion(nextIdx)}>Tiếp</Button>
        )}
        {isSubmitted && currentActiveIdx > 0 && (
          <Button type="button" variant="outline" onClick={() => handleJumpToQuestion(currentActiveIdx - 1)}>Câu trước</Button>
        )}
      </div>;

  return (
    <div className="mx-auto w-full max-w-3xl space-y-2 sm:space-y-4">

      {isSubmitted ? <Card>{question}</Card> : (
          <VocabularyScene
            phase={!revealed ? 'idle' : correctChoice ? 'first-correct' : 'wrong'}
            eventKey={`${card.id}:${chosen ?? ''}`}
            completed={completedWords.size}
            total={distinctWords.size}
            seals={seals}
            streak={streak}
            heroForm={transformState.form}
            warriorId={matchWarriors[transformState.form]}
            combo={streak >= 3 && revealed && correctChoice}
            rankDamaged={rankDamaged}
            chargeDurationMs={chargeDurationMs}
            heroSkill={activeCombat?.cardId === card.id ? activeCombat.heroSkill : undefined}
            heroSkillSpec={activeCombat?.cardId === card.id ? activeCombat.heroSkillSpec : undefined}
            bossSkill={activeCombat?.cardId === card.id ? activeCombat.bossSkill : undefined}
            bossOrder={bossOrder}
            stageCount={3}
            isStageClear={activeCombat?.cardId === card.id ? activeCombat.isStageClear : false}
            paused={isBattlePaused}
            opponentMode={opponentMode}
            ghostOpponent={ghostOpponent}
            onChargeComplete={() => {
              const sizes = bossStageSizes(distinctWords.size, 3);
              const bossIdx = currentBossIndex(completedWords.size, sizes);
              const activeBossId = bossOrder[bossIdx] ?? bossOrder[0];
              const burstSkill = selectBossSkill(activeBossId, bossAttackSeqRef.current);
              bossAttackSeqRef.current += 1;
              setActiveCombat({
                cardId: card.id,
                bossSkill: burstSkill,
                isStageClear: false,
              });
              audioManager.playBossWarning();
              audioManager.playBossSkill(burstSkill);
            }}
            track={renderGhostTrack?.(completedWords.size, distinctWords.size)}
          >
            {question}
          </VocabularyScene>
         )}
      {(isSubmitted || (!ordered && answeredCount === shuffledCards.length)) && (
        <Card className="space-y-2">
          <h3 className="font-semibold text-foreground">Đúng {shuffledCards.length - wrongCards.length}/{shuffledCards.length} câu</h3>
          {wrongCards.length > 0 && (
            <>
              <p className="text-sm text-secondary-foreground">Từ cần ôn lại</p>
              <ul lang="en" className="list-inside list-disc text-sm text-foreground">
                {wrongCards.map((item) => <li key={item.id}>{item.word}</li>)}
              </ul>
            </>
          )}
        </Card>
      )}
      {(isSubmitted || answeredCount === shuffledCards.length) && renderGhostResults}
    </div>
  );
}
