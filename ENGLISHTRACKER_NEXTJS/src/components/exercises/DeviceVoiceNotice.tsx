/** Learners must be able to tell a stand-in device voice from the lesson's own voice. */
export function DeviceVoiceNotice() {
  return (
    <p role="status" className="inline-flex rounded-md border border-[#d8b98a] bg-[var(--tower-cream,#f8f1e5)] px-2.5 py-1 text-xs font-semibold text-warning">
      Đang dùng giọng máy
    </p>
  );
}

/** Nothing was heard. `button` is the one on this screen that plays the sound. */
export function AudioBlockedNotice({ video, button, note }: { video: boolean; button: string; note?: string }) {
  return (
    <p role="status" className="text-xs font-medium text-warning">
      {video ? `Trình duyệt chưa tự phát video. Bấm nút phát trên video, hoặc bấm ${button}.` : `Trình duyệt chưa phát được âm thanh. Hãy bấm ${button} lần nữa.`} {note}
    </p>
  );
}
