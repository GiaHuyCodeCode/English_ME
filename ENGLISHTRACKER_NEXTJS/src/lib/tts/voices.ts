/** The better-graded Kokoro voices. The first letter is the accent: a = American, b = British; the second f/m. */
export const VOICES = [
  { id: 'bf_emma', label: 'Emma · Nữ · Anh' },
  { id: 'bm_george', label: 'George · Nam · Anh' },
  { id: 'bf_isabella', label: 'Isabella · Nữ · Anh' },
  { id: 'bm_fable', label: 'Fable · Nam · Anh' },
  { id: 'af_heart', label: 'Heart · Nữ · Mỹ' },
  { id: 'am_michael', label: 'Michael · Nam · Mỹ' },
  { id: 'af_bella', label: 'Bella · Nữ · Mỹ' },
  { id: 'am_fenrir', label: 'Fenrir · Nam · Mỹ' },
  { id: 'af_nicole', label: 'Nicole · Nữ · Mỹ (nói nhỏ nhẹ)' },
  { id: 'am_puck', label: 'Puck · Nam · Mỹ' },
] as const;

export const VOICE_SPEEDS = [
  { value: 0.85, label: 'Chậm' },
  { value: 1, label: 'Bình thường' },
  { value: 1.15, label: 'Nhanh' },
];

/** Keeps the voices already chosen and gives everyone else a different one. */
export function assignVoices(speakers: string[], chosen: Record<string, string | undefined> = {}): Record<string, string> {
  const valid = new Set<string>(VOICES.map((v) => v.id));
  const out: Record<string, string> = {};
  for (const s of speakers) if (chosen[s] && valid.has(chosen[s] as string)) out[s] = chosen[s] as string;
  for (const s of speakers) {
    if (out[s]) continue;
    const used = new Set(Object.values(out));
    out[s] = (VOICES.find((v) => !used.has(v.id)) || VOICES[0]).id;
  }
  return out;
}
