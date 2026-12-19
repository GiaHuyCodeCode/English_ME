/** Teacher limits for catch-up lessons (personal SRS mode). Mirrors the backend: 1-10 lessons, 1-200 words. */
export function validateCatchupLimits(maxAssignments: number, maxWords: number): { ok: boolean; error?: string } {
  if (!Number.isInteger(maxAssignments) || maxAssignments < 1 || maxAssignments > 10) {
    return { ok: false, error: 'Số bài bù tối đa nhập số nguyên từ 1 đến 10.' };
  }
  if (!Number.isInteger(maxWords) || maxWords < 1 || maxWords > 200) {
    return { ok: false, error: 'Số từ bù tối đa nhập số nguyên từ 1 đến 200.' };
  }
  return { ok: true };
}
