import { AlertCircle } from 'lucide-react';

export function FormError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div
      role="alert"
      className="flex items-center gap-2 p-3.5 rounded-md bg-destructive/10 border border-destructive/30 text-destructive text-sm"
    >
      <AlertCircle className="h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}
