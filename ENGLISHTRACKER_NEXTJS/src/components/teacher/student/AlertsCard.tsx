import { AlertTriangle } from 'lucide-react';
import { Card, CardHeader, CardTitle } from '@/components/ui/card';

export function AlertsCard({ alerts }: { alerts: string[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Cần chú ý</CardTitle>
      </CardHeader>
      {alerts.length === 0 ? (
        <p className="text-sm text-muted-foreground">Không có gì cần chú ý.</p>
      ) : (
        <ul className="space-y-1 text-sm">
          {alerts.map((a) => (
            <li key={a} className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-warning" aria-hidden="true" />
              {a}
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
