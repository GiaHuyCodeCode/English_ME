/** Learners must be able to tell a stand-in device voice from the lesson's own voice. */
export function DeviceVoiceNotice() {
  return (
    <p role="status" className="inline-flex rounded-md border border-warning/30 bg-warning/10 px-2.5 py-1 text-xs font-medium text-warning">
      Đang dùng giọng máy
    </p>
  );
}
