import { Card, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { StatTile } from '@/components/ui/stat-tile';
import { Badge } from '@/components/ui/badge';
import { getTypeLabel } from '@/lib/copy';
import { getAssignment } from '@/lib/local-store';
import type { CatchupHistoryItem, CatchupInsights } from '@/lib/types';
import { lessonKind } from '@/lib/writing-grade';

const typeOf = (h: CatchupHistoryItem) => {
  const lesson = getAssignment(h.assignmentId, true);
  return lesson ? lessonKind(lesson) : h.type;
};
const ddmm = (ymd: string) => ymd.split('-').reverse().slice(0, 2).join('/');
const ddmmFromIso = (iso: string) => {
  const d = new Date(iso);
  return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`;
};

export function CatchupCard({ catchup }: { catchup: CatchupInsights }) {
  return (
    <Card>
      <CardHeader>
        <div>
          <CardTitle>Bù bài</CardTitle>
          <CardDescription>Các bài cũ được cấp để học viên theo kịp lớp.</CardDescription>
        </div>
      </CardHeader>
      <div className="grid grid-cols-3 gap-3">
        <StatTile label="Đang bù" value={catchup.open} />
        <StatTile label="Còn để theo kịp" value={catchup.remaining} context="bài" />
        <StatTile label="Từ đang bù" value={`${catchup.openWords}/${catchup.maxWords}`} />
      </div>
      <ul className="mt-4 divide-y divide-border text-sm">
        {catchup.history.map((h) => (
          <li key={h.assignmentId} className="py-2 flex items-center justify-between gap-3">
            <span>
              {h.title} <span className="text-muted-foreground">· {getTypeLabel(typeOf(h))} · bài ngày {ddmm(h.originalDate)}</span>
            </span>
            {h.completedAt ? (
              <Badge variant="success">✓ {ddmmFromIso(h.completedAt)}</Badge>
            ) : (
              <Badge variant="warning">Chưa xong · cấp {ddmm(h.grantedOn)}</Badge>
            )}
          </li>
        ))}
      </ul>
    </Card>
  );
}
