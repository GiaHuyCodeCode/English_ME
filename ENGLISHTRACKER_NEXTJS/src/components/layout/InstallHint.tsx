'use client';

import { useEffect, useState } from 'react';
import { Share, X } from 'lucide-react';
import { IOS_HINT_DISMISS_KEY, shouldShowIosInstallHint } from '@/lib/pwa-install';
import { LANGUAGE } from '@/lib/language';

/** One-time tip for iPhone/iPad visitors in the browser: add the app to the home screen. */
export function InstallHint() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let dismissed = false;
    try { dismissed = localStorage.getItem(IOS_HINT_DISMISS_KEY) === '1'; } catch { /* storage blocked */ }
    const standalone =
      (navigator as Navigator & { standalone?: boolean }).standalone === true ||
      window.matchMedia('(display-mode: standalone)').matches;
    setVisible(shouldShowIosInstallHint({
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      maxTouchPoints: navigator.maxTouchPoints,
      standalone,
      dismissed,
    }));
  }, []);

  if (!visible) return null;

  const dismiss = () => {
    try { localStorage.setItem(IOS_HINT_DISMISS_KEY, '1'); } catch { /* storage blocked */ }
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-label={`Cài ${LANGUAGE.brand} lên màn hình chính`}
      className="fixed inset-x-3 bottom-3 z-[95] flex items-start gap-3 rounded-2xl border border-white/10 bg-[#141A26] p-3 pb-[calc(0.75rem+env(safe-area-inset-bottom,0px))] text-sm text-white shadow-lg"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/icons/icon-192.png" alt="" width={44} height={44} className="h-11 w-11 shrink-0 rounded-xl" />
      <p className="min-w-0 flex-1 leading-snug">
        Cài {LANGUAGE.brand} như một app: bấm <Share className="mx-0.5 inline h-4 w-4 align-text-bottom" aria-label="Chia sẻ" /> rồi chọn <b>Thêm vào MH chính</b>.
      </p>
      <button
        type="button"
        onClick={dismiss}
        aria-label="Đóng gợi ý"
        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-white/70 hover:bg-white/10"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}
