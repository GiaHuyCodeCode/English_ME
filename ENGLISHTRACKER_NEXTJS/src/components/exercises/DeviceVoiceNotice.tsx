/** Learners must be able to tell a stand-in device voice from the lesson's own voice. */
export function DeviceVoiceNotice() {
  return (
    <p role="status" className="inline-flex rounded-md border border-[#d8b98a] bg-[var(--tower-cream,#f8f1e5)] px-2.5 py-1 text-xs font-semibold text-warning">
      Đang dùng giọng máy
    </p>
  );
}
