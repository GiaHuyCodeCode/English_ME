'use client';

import { useEffect, useState } from 'react';
import { getVocabularyCards, VocabCard } from '@/lib/local-store';
import { X, Volume2, Loader2 } from 'lucide-react';
import { audioManager } from '@/lib/audio';

interface DictionaryData {
  word: string;
  phonetic?: string;
  meanings: {
    partOfSpeech: string;
    definitions: { definition: string; example?: string }[];
  }[];
}

export function DictionaryPopup() {
  const [selectedWord, setSelectedWord] = useState('');
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isVisible, setIsVisible] = useState(false);
  const [loading, setLoading] = useState(false);

  const [localData, setLocalData] = useState<VocabCard | null>(null);
  const [apiData, setApiData] = useState<DictionaryData | null>(null);
  const [translatedText, setTranslatedText] = useState<string | null>(null);

  useEffect(() => {
    const handleEvent = (e: MouseEvent | TouchEvent) => {
      if ((e.target as HTMLElement).closest('#dictionary-popup')) return;

      const selection = window.getSelection();
      let text = selection?.toString().trim() || '';
      text = text.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, '');

      const isValidWord = (w: string) =>
        Boolean(w && w.length > 1 && w.length < 30 && /^[a-zA-Z]+(?:[-'][a-zA-Z]+)*$/.test(w) && !w.includes(' '));

      if (isValidWord(text)) {
        const range = selection?.getRangeAt(0);
        const rect = range?.getBoundingClientRect();

        if (rect && rect.width > 0) {
          setSelectedWord(text.toLowerCase());
          setPosition({ x: rect.left + rect.width / 2, y: rect.bottom + 10 });
          setIsVisible(true);
          lookupWord(text.toLowerCase());
          return;
        }
      }

      setIsVisible(false);
    };

    document.addEventListener('mouseup', handleEvent);
    document.addEventListener('touchend', handleEvent);

    return () => {
      document.removeEventListener('mouseup', handleEvent);
      document.removeEventListener('touchend', handleEvent);
    };
  }, []);

  const lookupWord = async (word: string) => {
    setLoading(true);
    setLocalData(null);
    setApiData(null);
    setTranslatedText(null);

    const vocabCards = getVocabularyCards();
    const found = vocabCards.find((c) => c.word.toLowerCase() === word);
    if (found) {
      setLocalData(found);
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
      if (res.ok) {
        const data = await res.json();
        setApiData(data[0]);
      }
    } catch {
      // Gracefully ignore third-party dictionary fetch errors
    }

    try {
      const res = await fetch(
        `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=vi&dt=t&q=${encodeURIComponent(word)}`
      );
      if (res.ok) {
        const data = await res.json();
        if (data?.[0]?.[0]?.[0]) {
          setTranslatedText(data[0][0][0]);
        }
      }
    } catch {
      // Gracefully ignore translation fetch errors
    } finally {
      setLoading(false);
    }
  };

  if (!isVisible) return null;

  return (
    <div
      id="dictionary-popup"
      role="dialog"
      aria-label={`Tra từ ${selectedWord}`}
      className="fixed z-[100] -translate-x-1/2 px-3.5 py-2.5 bg-popover border border-border-strong rounded-lg shadow-overlay w-max min-w-[180px] max-w-[260px]"
      style={{
        left: Math.max(130, Math.min(window.innerWidth - 130, position.x)),
        top: Math.max(70, Math.min(window.innerHeight - 110, position.y)),
      }}
    >
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2 whitespace-nowrap">
          <span className="text-sm font-semibold text-primary capitalize truncate max-w-[110px]">
            {selectedWord}
          </span>

          <button
            type="button"
            onClick={() => audioManager.speak(selectedWord)}
            className="h-7 w-7 rounded-sm bg-primary/12 hover:bg-primary/20 text-primary transition-colors shrink-0 flex items-center justify-center cursor-pointer"
            aria-label="Nghe phát âm"
          >
            <Volume2 className="w-3.5 h-3.5" />
          </button>

          {(localData?.phonetic || apiData?.phonetic) && (
            <span className="text-xs font-mono text-muted-foreground shrink-0 truncate max-w-[75px]">
              {localData?.phonetic || apiData?.phonetic}
            </span>
          )}

          <button
            type="button"
            onClick={() => setIsVisible(false)}
            className="h-7 w-7 rounded-sm hover:bg-surface-elevated text-muted-foreground hover:text-foreground shrink-0 ml-auto -mr-1 flex items-center justify-center cursor-pointer"
            aria-label="Đóng tra từ"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="text-xs leading-snug">
          {loading ? (
            <span className="inline-flex items-center gap-1.5 text-muted-foreground">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              Đang tra nghĩa...
            </span>
          ) : localData ? (
            <span className="text-success font-medium line-clamp-2">{localData.meaning}</span>
          ) : translatedText ? (
            <span className="text-foreground capitalize line-clamp-2">{translatedText}</span>
          ) : (
            <span className="text-muted-foreground">Không tìm thấy nghĩa</span>
          )}
        </div>
      </div>
    </div>
  );
}
