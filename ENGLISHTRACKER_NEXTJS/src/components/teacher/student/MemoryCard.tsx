import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { StatTile } from '@/components/ui/stat-tile';
import type { SrsInsights } from '@/lib/types';

export function MemoryCard({ srs, libraryTotal }: { srs: SrsInsights; libraryTotal: number }) {
  const max = Math.max(1, ...srs.stageCounts);
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Ghi nhớ từ (SRS)</CardTitle>
          <CardDescription>Số từ đã học, phân bố theo bậc ghi nhớ, thẻ quá hạn và tỉ lệ nhớ đúng 30 ngày gần nhất.</CardDescription>
        </div>
      </CardHeader>
      <div className="grid grid-cols-3 gap-3">
        <StatTile label="Từ đã học" value={`${srs.learned}/${libraryTotal}`} />
        <StatTile label="Thẻ quá hạn ôn" value={srs.overdue} tone={srs.overdue >= 10 ? 'warning' : 'default'} />
        <StatTile
          label="Nhớ đúng"
          value={srs.reviewAccuracy30d === null ? '—' : `${Math.round(srs.reviewAccuracy30d * 100)}%`}
          context={srs.reviewAccuracy30d === null ? 'Chưa có lượt ôn' : undefined}
        />
      </div>
      <div className="mt-4 space-y-1.5">
        <p className="text-xs text-muted-foreground">Số từ theo bậc (bậc 1 mới học → bậc 5 chắc nhất)</p>
        {srs.stageCounts.map((count, i) => (
          <div key={i} className="flex items-center gap-2 text-sm">
            <span className="w-12 text-muted-foreground">Bậc {i + 1}</span>
            <div className="flex-1 h-3 rounded bg-surface-elevated border border-border overflow-hidden">
              <div className="h-full bg-primary" style={{ width: `${(count / max) * 100}%` }} />
            </div>
            <span className="w-8 text-right font-mono tabular-nums">{count}</span>
          </div>
        ))}
      </div>
    </Card>
  );
}
