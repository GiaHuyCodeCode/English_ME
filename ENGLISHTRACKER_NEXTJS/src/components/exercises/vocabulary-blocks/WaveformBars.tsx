/** Shows that the microphone hears something. */
export function WaveformBars({ bars }: { bars: number[] }) {
  return (
    <div aria-hidden="true" className="flex items-end gap-1" style={{ height: 22 }}>
      {bars.map((amplitude, i) => (
        <div key={i} className="w-1 bg-current" style={{ height: `${Math.max(0.15, amplitude) * 100}%`, transition: 'height 60ms linear' }} />
      ))}
    </div>
  );
}
