import { Check, X } from 'lucide-react';
import { Card } from '@/components/ui/card';
import type { GrammarRule } from '@/lib/types';
import { LANGUAGE } from '@/lib/language';

/** The rules of a grammar lesson, one card each. */
export function GrammarRules({ rules }: { rules: GrammarRule[] }) {
  return (
    <ol className="space-y-3">
      {rules.map((rule, i) => (
        <li key={i}>
          <Card className="allow-dictionary select-text space-y-3 break-words">
            <h3 className="text-base font-semibold text-foreground">{i + 1}. {rule.title}</h3>
            {rule.text && <p className="whitespace-pre-line text-base leading-relaxed text-secondary-foreground">{rule.text}</p>}
            {rule.form && (
              <p className="whitespace-pre-line rounded-md border border-primary/35 bg-primary/10 px-3 py-2 text-base font-semibold leading-relaxed text-foreground">
                <span className="sr-only">Công thức: </span>{rule.form}
              </p>
            )}
            {rule.examples && (
              <ul className="space-y-2">
                {rule.examples.map((e, k) => (
                  <li key={k} className="border-l-2 border-border-strong pl-3">
                    <p lang={LANGUAGE.htmlLang} className="text-base text-foreground">{e.en}</p>
                    {e.vi && <p className="text-sm text-secondary-foreground">{e.vi}</p>}
                  </li>
                ))}
              </ul>
            )}
            {rule.mistake && (
              <div className="space-y-1 rounded-md border border-border bg-rail px-3 py-2 text-sm">
                <p className="flex items-start gap-2 text-destructive"><X className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /><span>Sai: <span lang={LANGUAGE.htmlLang}>{rule.mistake.wrong}</span></span></p>
                <p className="flex items-start gap-2 text-success"><Check className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /><span>Đúng: <span lang={LANGUAGE.htmlLang}>{rule.mistake.right}</span></span></p>
              </div>
            )}
          </Card>
        </li>
      ))}
    </ol>
  );
}
