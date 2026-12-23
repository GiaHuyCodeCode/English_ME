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
}

export function shouldEnableAutoSubmit({
  type,
  activeMode,
  ordered = false,
  isPracticeMode = false,
  isFinished,
}: AutoSubmitPolicyInput): boolean {
  if (ordered || isPracticeMode) {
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
