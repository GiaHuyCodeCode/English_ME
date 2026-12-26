import { useState, useEffect } from 'react';
import { getLocalIPA } from './ipa-dictionary';
import { IS_ENGLISH } from './language';

const phoneticCache = new Map<string, string>();

export interface WordPhoneticToken {
  text: string;
  isWord: boolean;
  ipa: string;
}

export async function getSingleWordIPA(token: string): Promise<string> {
  if (!/[a-zA-Z]/.test(token)) return '';
  const word = token.toLowerCase();

  // 1. First check local instant IPA dictionary
  const localIpa = getLocalIPA(word);
  if (localIpa) {
    phoneticCache.set(word, localIpa);
    return localIpa;
  }

  // 2. Check memory cache
  if (phoneticCache.has(word)) return phoneticCache.get(word)!;

  if (typeof navigator !== 'undefined' && !navigator.onLine) {
    phoneticCache.set(word, '');
    return '';
  }

  // 3. Fallback online API fetch
  try {
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`, { signal: AbortSignal.timeout(3000) });
    if (res.ok) {
      const data = await res.json();
      const phonetic = data[0]?.phonetic || data[0]?.phonetics?.find((p: any) => p.text)?.text;
      if (phonetic) {
        phoneticCache.set(word, phonetic);
        return phonetic;
      }
    }
    // If not found in API, check fallback base word
    if (word.endsWith('s')) {
      const baseIpa = getLocalIPA(word.slice(0, -1));
      if (baseIpa) {
        const ipaStr = `${baseIpa.replace(/^\/|\/$/g, '')}z`;
        phoneticCache.set(word, `/${ipaStr}/`);
        return `/${ipaStr}/`;
      }
    }
    phoneticCache.set(word, '');
    return '';
  } catch {
    phoneticCache.set(word, '');
    return '';
  }
}

/**
 * Returns structured word-by-word IPA tokens for vertical interlinear gloss layout
 */
export async function getPhoneticTokens(sentence: string): Promise<WordPhoneticToken[]> {
  if (!sentence) return [];

  // Split into words and non-words (preserves punctuation and spaces)
  const tokens = sentence.split(/([a-zA-Z]+(?:['\-][a-zA-Z]+)*)/);

  const tokenResults = await Promise.all(
    tokens.map(async (token) => {
      const isWord = /[a-zA-Z]/.test(token);
      if (!isWord) {
        return { text: token, isWord: false, ipa: '' };
      }
      const ipa = await getSingleWordIPA(token);
      return { text: token, isWord: true, ipa };
    })
  );

  return tokenResults;
}

export async function getSentencePhonetic(sentence: string): Promise<string> {
  if (!sentence) return '';
  const tokens = await getPhoneticTokens(sentence);
  return tokens.map(t => (t.isWord ? (t.ipa || t.text) : t.text)).join('');
}

export function usePhonetic(text: string | undefined, initialPhonetic?: string) {
  const [phonetic, setPhonetic] = useState<string>(initialPhonetic || '');
  const [tokens, setTokens] = useState<WordPhoneticToken[]>([]);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!text) {
      setPhonetic('');
      setTokens([]);
      setLoading(false);
      return;
    }

    // No IPA outside English: only a stored transcription (pinyin, kana) shows, and nothing is looked up.
    if (!IS_ENGLISH) {
      setPhonetic(initialPhonetic || '');
      setTokens([{ text, isWord: false, ipa: '' }]);
      setLoading(false);
      return;
    }

    let isMounted = true;
    setLoading(true);

    getPhoneticTokens(text).then((resolvedTokens) => {
      if (isMounted) {
        setTokens(resolvedTokens);
        const fullPhonetic = initialPhonetic || resolvedTokens.map(t => (t.isWord ? (t.ipa || t.text) : t.text)).join('');
        setPhonetic(fullPhonetic);
        setLoading(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [text, initialPhonetic]);

  return { phonetic, tokens, loading };
}
