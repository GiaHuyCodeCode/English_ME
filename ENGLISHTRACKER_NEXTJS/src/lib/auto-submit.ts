export interface AutoSubmitPolicyInput {
  type:
    | 'multiple_choice'
    | 'dictation'
    | 'vocabulary'
    | 'repetition'
    | 'vocab_context'
    | 'rewrite_vocab'
    | 'shadowing'
    | 'grammar'
    | string;
  activeMode?: 'flashcard' | 'synonym' | 'dictation' | 'test' | 'game_match' | 'shadowing' | string;
  ordered?: boolean;
  isPracticeMode?: boolean;
  isFinished?: boolean;
  reviewSession?: boolean;
}

export function shouldEnableAutoSubmit({
  type,
  activeMode,
  ordered = false,
  isPracticeMode = false,
  isFinished,
  reviewSession = false,
}: AutoSubmitPolicyInput): boolean {
  if (ordered || isPracticeMode || reviewSession) {
    return false;
  }

  if (type === 'multiple_choice' || type === 'dictation') {
    return isFinished !== false;
  }

  if (type === 'vocabulary' || type === 'repetition') {
    if (activeMode === 'test') {
      return isFinished !== false;
    }
    if (activeMode === 'dictation') {
      return Boolean(isFinished);
    }
    return false;
  }

  return false;
}
