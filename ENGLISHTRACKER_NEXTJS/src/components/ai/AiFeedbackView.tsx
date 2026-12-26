import { CheckCircle2 } from 'lucide-react';
import type { AiFeedback } from '@/lib/ai';

/** What the AI said, as plain text on the page it sits on: no card of its own. */
export function AiFeedbackView({ feedback, nextLabel = 'Lần tới hãy thử', caveat = 'Nhận xét của AI, để tham khảo. Điểm vẫn do thầy/cô chấm.' }: { feedback: AiFeedback; nextLabel?: string; caveat?: string }) {
  return (
    <div role="status" className="space-y-3 border-t border-border pt-3 text-sm leading-relaxed">
      <div>
        <p className="text-xs font-semibold text-muted-foreground">{caveat}</p>
        <p className="mt-1 whitespace-pre-line break-words text-foreground">{feedback.summary}</p>
      </div>
      {feedback.strengths.length > 0 && (
        <ul className="space-y-1">
          {feedback.strengths.map((s, i) => (
            <li key={i} className="flex items-start gap-2 text-foreground">
              <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-success" aria-hidden="true" />
              <span className="min-w-0 break-words">{s}</span>
            </li>
          ))}
        </ul>
      )}
      {feedback.fixes.length > 0 && (
        <div>
          <p className="font-semibold text-foreground">Nên sửa</p>
          <ul className="mt-1 divide-y divide-border">
            {feedback.fixes.map((f, i) => (
              <li key={i} className="space-y-0.5 break-words py-2">
                {f.quote && <p className="text-muted-foreground">{f.quote}</p>}
                <p className="font-semibold text-foreground">{f.better}</p>
                <p className="text-secondary-foreground">{f.why}</p>
              </li>
            ))}
          </ul>
        </div>
      )}
      {feedback.pronunciation?.length > 0 && (
        <div>
          <p className="font-semibold text-foreground">Phát âm cần để ý</p>
          <dl className="mt-1 space-y-1">
            {feedback.pronunciation.map((p, i) => (
              <div key={i} className="break-words">
                <dt className="inline font-semibold text-foreground">{p.word}: </dt>
                <dd className="inline text-secondary-foreground">{p.tip}</dd>
              </div>
            ))}
          </dl>
        </div>
      )}
      {feedback.nextStep && (
        <p className="break-words text-foreground"><strong>{nextLabel}: </strong>{feedback.nextStep}</p>
      )}
    </div>
  );
}
