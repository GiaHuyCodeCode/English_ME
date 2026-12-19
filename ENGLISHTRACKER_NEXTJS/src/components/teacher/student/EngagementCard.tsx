import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { StatTile } from '@/components/ui/stat-tile';
import { cn } from '@/lib/utils';

interface Props {
  activeIn14: number;
  streak: number;
  lastActive: string | null;
  grid: { day: string; active: boolean }[];
  completion: { done: number; given: number; rate: number | null };
}

const ddmm = (ymd: string) => ymd.split('-').reverse().slice(0, 2).join('/');

export function EngagementCard({ activeIn14, streak, lastActive, grid, completion }: Props) {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Đều đặn</CardTitle>
          <CardDescription>Số ngày có học trong 14 ngày gần nhất và mức hoàn thành bài được giao.</CardDescription>
        </div>
      </CardHeader>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatTile label="Ngày có học" value={`${activeIn14}/14`} />
        <StatTile label="Chuỗi ngày" value={streak} context="liên tiếp" />
        <StatTile label="Lần học cuối" value={lastActive ? ddmm(lastActive) : '—'} />
        <StatTile
          label="Hoàn thành bài giao"
          value={completion.rate === null ? '—' : `${Math.round(completion.rate * 100)}%`}
          context={completion.given ? `${completion.done}/${completion.given} bài` : 'Chưa có bài được giao'}
        />
      </div>
      <div className="mt-4">
        <p className="text-xs text-muted-foreground mb-2">30 ngày gần nhất (ô tô màu là ngày có học)</p>
        <div className="flex flex-wrap gap-1" role="img" aria-label={`${grid.filter((g) => g.active).length}/30 ngày có học`}>
          {grid.map((g) => (
            <span
              key={g.day}
              title={`${ddmm(g.day)}${g.active ? ' · có học' : ''}`}
              className={cn('h-5 w-5 rounded-sm border', g.active ? 'bg-primary border-primary' : 'bg-surface border-border')}
            />
          ))}
        </div>
      </div>
    </Card>
  );
}
