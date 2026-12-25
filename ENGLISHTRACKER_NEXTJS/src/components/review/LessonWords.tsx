import type { LessonInfo } from '@/lib/types';

/** Words and sentence patterns of a listening or speaking lesson, shown once the work is done. */
export function LessonWords({ info }: { info: LessonInfo }) {
  const words = info.vocabulary ?? [];
  const patterns = info.patterns ?? [];
  if (!words.length && !patterns.length) return null;
  return (
    <section className="space-y-2">
      <h2 className="text-lg font-bold text-foreground">{!patterns.length ? 'Từ cần nhớ' : !words.length ? 'Mẫu câu cần nhớ' : 'Từ và mẫu câu cần nhớ'}</h2>
      <ul className="divide-y divide-border border-y border-border text-sm">
        {words.map((w, i) => (
          <li key={`w${i}`} className="break-words py-2">
            <span className="font-semibold text-foreground">{w.word}</span>
            {w.ipa && <span className="ml-2 font-mono text-xs text-muted-foreground">{w.ipa}</span>}
            {w.vi && <span className="ml-2 text-secondary-foreground">{w.vi}</span>}
          </li>
        ))}
        {patterns.map((p, i) => (
          <li key={`p${i}`} className="break-words py-2">
            <span className="font-semibold text-foreground">{p.pattern}</span>
            {p.vi && <span className="ml-2 text-secondary-foreground">{p.vi}</span>}
            {p.examples && p.examples.length > 0 && <p className="text-xs text-muted-foreground">Ví dụ: {p.examples.join(', ')}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
