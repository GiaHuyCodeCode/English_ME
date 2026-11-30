const heights = [4, 8, 12, 18, 11, 20, 26, 32, 22, 12, 18, 26, 20, 14, 8, 12, 4];

export function TowerAudioMeter({ active = false }: { active?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className="flex h-9 w-full max-w-48 items-center justify-center gap-[3px] text-[color:var(--tower-gold)]"
    >
      {heights.map((height, index) => (
        <span
          key={index}
          className={active ? 'waveform-bar w-1 bg-current' : 'w-1 bg-current opacity-55'}
          style={{ height, animationDelay: active ? `${index * 37}ms` : undefined }}
        />
      ))}
    </div>
  );
}
