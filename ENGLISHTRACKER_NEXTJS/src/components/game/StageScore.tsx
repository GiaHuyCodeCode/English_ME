import type { ReactNode } from 'react';
import { Star } from 'lucide-react';
import { calculateStars, nextStarScore } from '@/lib/quest-map';

/** The one place a finished lesson shows its score: number, verdict, stars, what is missing, then the next step. */
export function StageScore({ score, passThreshold = 70, label, children }: { score: number; passThreshold?: number; /** What the number means, when it is not a mark for quality. */ label?: string; children?: ReactNode }) {
  const passed = score >= passThreshold;
  const stars = calculateStars(score, passThreshold);
  const nextStar = nextStarScore(score, passThreshold);
  return (
    <section aria-label="Kết quả thử thách" className="tower-result">
      <div role="status" className="tower-result-verdict">
        <p className="tower-result-score">{score}<span>/100</span></p>
        <div>
          {label && <p className="text-sm">{label}</p>}
          <h2 className="text-lg font-bold">{passed ? 'Đạt mốc qua ải' : 'Chưa đạt mốc qua ải'}</h2>
          <div className="tower-result-stars" aria-label={stars + ' trên 3 sao'} role="img">
            {[1, 2, 3].map((star) => (
              <Star key={star} size={20} data-lit={stars >= star || undefined} aria-hidden="true" />
            ))}
          </div>
        </div>
      </div>
      <p className="tower-info text-sm tabular-nums">
        {passed
          ? `Mốc qua ải ${passThreshold} điểm.${nextStar !== null ? ` Đạt ${nextStar} điểm để có ${stars + 1} sao.` : ''}`
          : `Cần thêm ${passThreshold - score} điểm để qua ải.`}
      </p>
      <div className="tower-result-actions">{children}</div>
    </section>
  );
}
