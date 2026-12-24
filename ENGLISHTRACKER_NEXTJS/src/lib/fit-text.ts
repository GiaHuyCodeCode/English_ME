/** The first (largest) scale that fits, or the last one when none does. `scales` run from large to small. */
export function pickScale(scales: readonly number[], fits: (scale: number) => boolean): number {
  return scales.find(fits) ?? scales[scales.length - 1];
}
