import type { SandboxCard } from './types';

export const SANDBOX_CARDS: readonly SandboxCard[] = [
  {
    id: 'sandbox-apple',
    word: 'apple',
    phonetic: '/ˈæp.əl/',
    synonyms: ['fruit'],
    meaning: 'Quả táo',
    example: 'She eats a fresh apple every morning.',
  },
  {
    id: 'sandbox-brave',
    word: 'brave',
    phonetic: '/breɪv/',
    synonyms: ['courageous', 'bold'],
    meaning: 'Dũng cảm, gan dạ',
    example: 'The brave hero stood firm to protect the village.',
  },
] as const;
