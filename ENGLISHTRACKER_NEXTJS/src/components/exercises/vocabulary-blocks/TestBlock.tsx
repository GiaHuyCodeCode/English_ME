import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { getGhostPaceConfig, type VocabCard, type Submission } from '@/lib/local-store';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { audioManager } from '@/lib/audio';
import { blankedSentence, filledExample } from '@/lib/vocab-card';
import VocabularyScene, { type VocabularySceneGhostOpponent } from './VocabularyScene';
import { getAura, loadLootState } from './battle-flavor';
import { bossStageSizes, currentBossIndex, rollRound1BossOrder, type BossArchetypeId } from './boss-stages';
import {
  advanceHeroTransform,
  isWarriorMilestone,
  buildHeroSkillSpec,
  buildPromotionUltiSpec,
  heroSequenceDurationMs,
  INITIAL_HERO_TRANSFORM_STATE,
  isBossClearedAtStep,
  selectBossSkill,
  selectHeroSkill,
  STAGE_CLEAR_PAUSE_MS,
  type BossSkillId,
  type HeroSkillId,
  type HeroSkillSpec,
  type HeroTransformState,
  type MatchWarriors,
  heroTransformMsFor,
} from './combat-engine';
import { exchangeEnterAction, heroSequenceTailMs } from './exchange-skip';
import { ultiEffectSpans, ultiEffectsFloor } from './ulti-tail';
import { activeWarrior, drawLineup, permanentStar, rerollLineup, stageAwakened, visualForm } from '@/lib/gacha/battle-heroes';
import { recordMasteryWord, resetMastery } from '@/lib/gacha/mastery-buffer';
import { useBattleHeroes } from '@/lib/gacha/useBattleHeroes';
import { advanceStar, initialStarState } from '@/lib/hero-progress';
import { LANGUAGE } from '@/lib/language';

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
  onTriggerStageClear?: (durationMs?: number) => void;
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
  onTriggerStageClear,
  opponentMode = 'boss',
  ghostOpponent,
}: TestBlockProps) {
  const [shuffledCards, setShuffledCards] = useState<VocabCard[]>([]);
  const [mcOptions, setMcOptions] = useState<Record<string, string[]>>({});
  const [currentActiveIdx, setCurrentActiveIdx] = useState(0);
  const questionHeading = useRef<HTMLHeadingElement>(null);
  const focusQuestion = useRef(false);
  // Auto-advance: the card answered just now, and when its attack (or the wrong-answer read) ends.
  const autoAdvanceCardId = useRef<string | null>(null);
  const exchangeEndsAt = useRef(0);
  // Enter skips a correct answer's battle once: what remains is the stage-clear pause / warrior reveal (tail).
  const [skipKey, setSkipKey] = useState(0);
  const exchangeSkip = useRef({ cardId: '', skipped: true, tailMs: 0 });
  const finishedRace = useRef(false);
  const stageClearLock = useRef(false);
  const finalStageClearRef = useRef(false);
  const stageClearFinishTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const heroAttackSeqRef = useRef(0);
  const bossAttackSeqRef = useRef(0);
  const selectedCards = useRef(new Set<string>());
  const [streak, setStreak] = useState(0);
  const [transformState, setTransformState] = useState<HeroTransformState>(INITIAL_HERO_TRANSFORM_STATE);
  // The equipped loot aura (won in the dictation battle) shines behind the hero here too.
  const [auraColor, setAuraColor] = useState<string>();
  useEffect(() => { setAuraColor(getAura(loadLootState().equipped)?.color); }, []);
  // Heroes come only from the student's chest: Random swaps between owned heroes, Fixed keeps the chosen one.
  const answeredCountRef = useRef(0);
  const heroSetup = useBattleHeroes();
  const fixedStar = heroSetup.hero === 'FIXED' && heroSetup.fixedHeroId ? permanentStar(heroSetup, heroSetup.fixedHeroId) : 1;
  const [matchWarriors, setMatchWarriors] = useState<
    MatchWarriors
  >(() => drawLineup(heroSetup));
  const [starState, setStarState] = useState(() => initialStarState(fixedStar));
  const displayForm = visualForm(heroSetup, transformState, starState, matchWarriors);
  const awakened = stageAwakened(heroSetup, transformState, starState);
  // Every hero that has left the stage this match, so Random mode brings the others in before one comes back.
  const usedHeroesRef = useRef<string[]>([]);
  // Before the first answer, a late-arriving chest (or a changed play style) re-draws the lineup.
  const ownedChestRef = useRef(!heroSetup.emptyChest);
  useEffect(() => {
    const chestJustArrived = !ownedChestRef.current && !heroSetup.emptyChest;
    ownedChestRef.current = !heroSetup.emptyChest;
    if (answeredCountRef.current === 0 || chestJustArrived) {
      setMatchWarriors(drawLineup(heroSetup));
      setStarState(initialStarState(fixedStar));
      usedHeroesRef.current = [];
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [heroSetup]);
  // Dropping a streak level (wrong answer) also brings a new warrior, not the one that form had before.
  const shownFormRef = useRef(transformState.form);
  useEffect(() => {
    const prev = shownFormRef.current;
    shownFormRef.current = transformState.form;
    if (transformState.form < prev) {
      usedHeroesRef.current.push(matchWarriors[prev]);
      const used = usedHeroesRef.current as MatchWarriors[number][];
      setMatchWarriors((m) => rerollLineup(heroSetup, m, transformState.form, m[prev], Math.random, used));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [transformState.form]);
  const [bossOrder, setBossOrder] = useState<BossArchetypeId[]>(() => rollRound1BossOrder());
  const [activeCombat, setActiveCombat] = useState<{
    cardId: string;
    heroSkill?: HeroSkillId;
    heroSkillSpec?: HeroSkillSpec;
    bossSkill?: BossSkillId;
    isStageClear: boolean;
  } | null>(null);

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
    setStreak(0);
    setTransformState(INITIAL_HERO_TRANSFORM_STATE);
    setMatchWarriors(drawLineup(heroSetup));
    setStarState(initialStarState(fixedStar));
    usedHeroesRef.current = [];
    resetMastery();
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
  answeredCountRef.current = answeredCount;
  const nextIdx = currentActiveIdx + 1 < shuffledCards.length
    ? currentActiveIdx + 1
    : shuffledCards.findIndex((item) => !answers[item.id] && item.id !== card?.id);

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
        const advancedTransform = advanceHeroTransform(transformState, true, Math.max(1, distinctCards.length));
        const milestoneUlti = isWarriorMilestone(advancedTransform.streak);
        // The last question: nothing comes after it, so the warrior on stage stays (no swap, no reveal);
        // a streak milestone still fires the ultimate.
        const nextTransform = isFinalQuestion ? { ...advancedTransform, form: transformState.form } : advancedTransform;
        // The next warrior is only decided the moment the streak milestone is hit.
        const switchingWarrior = milestoneUlti && !isFinalQuestion;
        if (switchingWarrior) usedHeroesRef.current.push(matchWarriors[transformState.form]);
        const formWarriors = switchingWarrior
          ? rerollLineup(heroSetup, matchWarriors, nextTransform.form, matchWarriors[transformState.form], Math.random, usedHeroesRef.current as MatchWarriors[number][])
          : matchWarriors;
        if (formWarriors !== matchWarriors) setMatchWarriors(formWarriors);
        setTransformState(nextTransform);
        const nextStars = advanceStar(starState, true, fixedStar);
        setStarState(nextStars);
        const masteryKey = card.id || card.word;
        if (masteryKey) recordMasteryWord(matchWarriors[transformState.form], masteryKey);
        const nextStreak = streak + 1;
        audioManager.setStreak(nextStreak);
        setStreak(nextStreak);

        const newForm = visualForm(heroSetup, nextTransform, nextStars, formWarriors);
        // Reaching a streak milestone: the outgoing warrior fires its ultimate before the new one takes over.
        const promotionSpec = milestoneUlti
          ? buildPromotionUltiSpec({
            fromForm: displayForm,
            fromWarriorId: matchWarriors[transformState.form],
            streak: nextStreak,
            isFinalBoss,
          })
          : null;
        const heroSkill = promotionSpec ? promotionSpec.id : selectHeroSkill(newForm, heroAttackSeqRef.current, {
          isStageClear: stageClearedNow,
          isFinalBoss,
        });
        const heroSkillSpec = promotionSpec ?? buildHeroSkillSpec({
          form: newForm,
          skillId: heroSkill,
          streak: nextStreak,
          warriorId: activeWarrior(formWarriors, nextTransform),
          isStageClear: stageClearedNow,
        });
        heroAttackSeqRef.current += 1;
        setActiveCombat({ cardId: card.id, heroSkill, heroSkillSpec, isStageClear: stageClearedNow });
        const holdMs = heroSequenceDurationMs({
          combo: heroSkillSpec.combo,
          keyboardOpen: false,
          isUlti: Boolean(promotionSpec) || (stageClearedNow && opponentMode !== 'ghost'),
          isStageClear: stageClearedNow && opponentMode !== 'ghost',
          isPromoting: Boolean(promotionSpec),
          transformMs: heroTransformMsFor(newForm),
          warriorId: heroSkillSpec.warriorId,
          // The same time the scene gives the ultimate: until its last effect is over and the boss is down.
          effectsFloor: ultiEffectsFloor(heroSkillSpec.warriorId),
          effectSpans: ultiEffectSpans(heroSkillSpec.warriorId),
        });
        exchangeEndsAt.current = performance.now() + Math.max(850, holdMs);
        exchangeSkip.current = {
          cardId: card.id,
          skipped: false,
          tailMs: heroSequenceTailMs({ isStageClear: stageClearedNow && opponentMode !== 'ghost', isPromoting: Boolean(promotionSpec), transformMs: heroTransformMsFor(newForm) }),
        };
        audioManager.playHeroSkill(heroSkill);
        if (stageClearedNow && opponentMode !== 'ghost') {
          audioManager.playStageClear();
          shouldTriggerStageClear = true;
        }
      } else {
        const bossSkill = selectBossSkill(activeBossId, bossAttackSeqRef.current);
        bossAttackSeqRef.current += 1;
        setTransformState((prev) => advanceHeroTransform(prev, false, Math.max(1, distinctCards.length)));
        setStarState((prev) => advanceStar(prev, false, fixedStar));
        setStreak(0);
        setActiveCombat({ cardId: card.id, bossSkill, isStageClear: false });
        // Teacher-set time to read the correct answer before the next question appears.
        exchangeEndsAt.current = performance.now() + getGhostPaceConfig().wrongReadMs;
        audioManager.playBossSkill(bossSkill);
        audioManager.playError();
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
      autoAdvanceCardId.current = card.id;
      onAnswerChange(card.id, option);
    }
  }, [answeredCount, answers, bossOrder, card, matchWarriors, onAnswerChange, onTriggerStageClear, onWordComplete, opponentMode, ordered, revealed, shuffledCards, streak, transformState]);

  // Move on by itself once the attack has fully played; no "next" click needed.
  useEffect(() => {
    if (isSubmitted || !revealed || nextIdx === -1 || !card || autoAdvanceCardId.current !== card.id) return;
    const timer = setTimeout(() => {
      autoAdvanceCardId.current = null;
      handleJumpToQuestion(nextIdx);
    }, Math.max(300, exchangeEndsAt.current - performance.now()));
    return () => clearTimeout(timer);
  }, [card, handleJumpToQuestion, isSubmitted, nextIdx, revealed, skipKey]);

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
      }, Math.max(STAGE_CLEAR_PAUSE_MS, exchangeEndsAt.current - performance.now()));
    } else {
      onFinish?.();
    }
  }, [activeCombat?.isStageClear, answeredCount, isSubmitted, onFinish, opponentMode, ordered, shuffledCards.length]);

  useEffect(() => {
    if (isSubmitted || !options) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.repeat || event.isComposing || event.ctrlKey || event.metaKey || event.altKey) return;
      if (event.target instanceof HTMLElement && event.target.closest('input, textarea, select, [contenteditable]:not([contenteditable="false"]), [role="dialog"]')) return;

      if (event.key === 'Enter' && revealed && card && exchangeSkip.current.cardId === card.id
        && exchangeEnterAction(performance.now(), exchangeEndsAt.current, exchangeSkip.current.skipped) === 'skip') {
        if (event.target instanceof HTMLElement && event.target.closest('button:enabled, a, [role="button"]')) return;
        // The hero's battle is still playing: jump to its end; the auto-advance follows after its tail.
        event.preventDefault();
        exchangeSkip.current.skipped = true;
        exchangeEndsAt.current = Math.min(exchangeEndsAt.current, performance.now() + exchangeSkip.current.tailMs);
        setSkipKey((k) => k + 1);
      } else if (event.key === 'Enter' && revealed && performance.now() >= exchangeEndsAt.current && (nextIdx !== -1 || (!ordered && onFinish && answeredCount === shuffledCards.length))) {
        if (event.target instanceof HTMLElement && event.target.closest('button:enabled, a, [role="button"]')) return;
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
  }, [answeredCount, card, handleJumpToQuestion, isSubmitted, nextIdx, onFinish, options, ordered, revealed, selectOption, shuffledCards.length]);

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
  const blankedExample = blankedSentence(card);

  const question = <div className="w-full min-w-0 space-y-1.5 sm:space-y-2.5">
        <div className="space-y-0.5 sm:space-y-1">
          <h3 ref={questionHeading} tabIndex={-1} className="text-xs sm:text-sm font-semibold text-muted-foreground">
            Câu {currentActiveIdx + 1}/{shuffledCards.length}{blankedExample && ' · Dẫn chứng'}
          </h3>
          {blankedExample ? (
            <p lang={LANGUAGE.htmlLang} className="text-sm sm:text-base italic leading-snug sm:leading-relaxed text-foreground">&quot;{blankedExample}&quot;</p>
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
                <span lang={LANGUAGE.htmlLang} className="min-w-0 flex-1 break-words">{option}</span>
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
                <p className="font-semibold text-destructive">{chosen ? 'Chưa đúng.' : 'Chưa chọn.'} Đáp án đúng là <span lang={LANGUAGE.htmlLang}>{card.word}</span>.</p>
              )}
              <p className="text-secondary-foreground max-sm:line-clamp-1">{card.meaning}</p>
              {card.example && <p lang={LANGUAGE.htmlLang} className="hidden sm:block italic text-secondary-foreground">&quot;{filledExample(card).join('')}&quot;</p>}
              {card.synonyms?.length > 0 && (
                <p className="hidden sm:block text-secondary-foreground">Đồng nghĩa <span lang={LANGUAGE.htmlLang}>{Array.isArray(card.synonyms) ? card.synonyms.join(', ') : card.synonyms}</span></p>
              )}
            </div>
          )}
        </div>
        {isSubmitted && nextIdx !== -1 && (
          <Button type="button" className="min-h-11 max-sm:w-full" onClick={() => handleJumpToQuestion(nextIdx)}>Tiếp</Button>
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
            heroForm={displayForm}
            awakened={awakened}
            warriorId={matchWarriors[transformState.form]}
            auraColor={auraColor}
            combo={streak >= 3 && revealed && correctChoice}
            heroSkill={activeCombat?.cardId === card.id ? activeCombat.heroSkill : undefined}
            heroSkillSpec={activeCombat?.cardId === card.id ? activeCombat.heroSkillSpec : undefined}
            bossSkill={activeCombat?.cardId === card.id ? activeCombat.bossSkill : undefined}
            bossOrder={bossOrder}
            stageCount={3}
            isStageClear={activeCombat?.cardId === card.id ? activeCombat.isStageClear : false}
            opponentMode={opponentMode}
            ghostOpponent={ghostOpponent}
            track={renderGhostTrack?.(completedWords.size, distinctWords.size)}
            skipKey={skipKey}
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
              <ul lang={LANGUAGE.htmlLang} className="list-inside list-disc text-sm text-foreground">
                {wrongCards.map((item) => <li key={item.id}>{item.word}</li>)}
              </ul>
            </>
          )}
        </Card>
      )}
    </div>
  );
}
