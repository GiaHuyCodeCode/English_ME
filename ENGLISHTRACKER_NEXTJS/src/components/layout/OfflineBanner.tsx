'use client';

import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '@/hooks/useOnlineStatus';
import { OFFLINE_BANNER_TEXT } from '@/lib/offline';

export function OfflineBanner() {
  const online = useOnlineStatus();
  if (online) return null;
  return (
    <div
      role="status"
      className="fixed inset-x-0 top-0 z-[90] flex items-center justify-center gap-2 bg-amber-500 px-3 py-1.5 pt-[calc(0.375rem+env(safe-area-inset-top,0px))] text-xs font-semibold text-black"
    >
      <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
      {OFFLINE_BANNER_TEXT}
    </div>
  );
}
