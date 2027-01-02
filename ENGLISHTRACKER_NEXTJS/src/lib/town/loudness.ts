/** The loudness of a recording in `bins` equal parts, 0 to 1 of its loudest part: enough to compare where the stress fell. */
export function loudness(pcm: Float32Array, bins: number): number[] {
  const values = Array.from({ length: bins }, (_, i) => {
    const from = Math.floor((i * pcm.length) / bins);
    const to = Math.floor(((i + 1) * pcm.length) / bins);
    let sum = 0;
    for (let k = from; k < to; k++) sum += pcm[k] * pcm[k];
    return to > from ? Math.sqrt(sum / (to - from)) : 0;
  });
  const top = Math.max(0, ...values);
  return top ? values.map((v) => v / top) : values;
}
