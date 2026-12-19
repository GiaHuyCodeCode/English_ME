export interface FormationSlot {
  /** 1-based rank of the hero standing here. */
  rank: number;
  /** Sideways offset from the stage centre in hero widths; negative is left. */
  dx: number;
  /** How far back from the front apex the hero stands, in rows. */
  depth: number;
}

/**
 * Where each rank stands in the V. Rank 1 is at the apex in front; odd ranks take the left arm and even ranks the
 * right arm, each pair one row further back, so the picture is symmetric for any head count. With an odd count rank 1
 * is exactly in the middle; with an even count ranks 1 and 2 share the apex either side of the middle.
 */
export function formationSlots(count: number): FormationSlot[] {
  const slots: FormationSlot[] = [];
  const odd = count % 2 === 1;
  for (let rank = 1; rank <= count; rank++) {
    const side = rank % 2 === 1 ? -1 : 1;
    if (odd) {
      const row = Math.floor(rank / 2);
      slots.push({ rank, dx: rank === 1 ? 0 : side * row, depth: row });
    } else {
      const row = Math.floor((rank - 1) / 2);
      slots.push({ rank, dx: side * (0.5 + row), depth: row });
    }
  }
  return slots;
}
