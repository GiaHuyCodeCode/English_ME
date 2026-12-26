import { useState } from 'react';
import { Undo2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { LANGUAGE } from '@/lib/language';

/** Tap words in order to build a sentence; tap a chosen word to take it back. Words keep their place, so keyboard focus is never lost. */
export function OrderWords({ words, label, onChange }: { words: string[]; label: string; /** The sentence once every word is used, '' before that. */ onChange: (sentence: string) => void }) {
  const [picked, setPicked] = useState<number[]>([]);
  const pick = (next: number[]) => {
    setPicked(next);
    onChange(next.length === words.length ? next.map((i) => words[i]).join(' ') : '');
  };
  return (
    <div role="group" aria-label={label} className="space-y-3">
      <p aria-live="polite" className="flex min-h-12 items-center rounded-md border border-dashed border-border-strong px-3 py-2 text-base text-foreground">
        {picked.length ? <span lang={LANGUAGE.htmlLang} className="min-w-0 break-words">{picked.map((i) => words[i]).join(' ')}</span> : <span className="text-sm text-muted-foreground">Chạm vào từng từ theo thứ tự đúng.</span>}
      </p>
      <div className="flex flex-wrap gap-2">
        {words.map((word, i) => {
          const used = picked.includes(i);
          return (
            <button
              key={i}
              type="button"
              lang={LANGUAGE.htmlLang}
              aria-pressed={used}
              onClick={() => pick(used ? picked.filter((p) => p !== i) : [...picked, i])}
              className={`min-h-11 min-w-11 max-w-full cursor-pointer break-words rounded-md border px-3 py-2 text-base focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring ${used ? 'border-dashed border-border bg-transparent text-muted-foreground' : 'border-border-strong bg-surface-elevated text-foreground'}`}
            >
              {word}
            </button>
          );
        })}
      </div>
      <Button variant="ghost" className="min-h-11" aria-disabled={!picked.length} onClick={() => pick(picked.slice(0, -1))}>
        <Undo2 className="h-4 w-4" aria-hidden="true" />
        Bỏ từ cuối
      </Button>
    </div>
  );
}
