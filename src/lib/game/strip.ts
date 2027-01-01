/** Plassen på stripen som står under pekeren når hjulet har stoppet. */
export const TARGET_SLOT = 60;

/**
 * Hvilken kandidat som står på en plass i den uendelige stripen.
 * Regnes ut fra målplassen, så den alltid viser vinneren uansett antall navn.
 */
export function slotCandidate(slot: number, count: number, targetSlot: number, winnerIndex: number): number {
  return (((winnerIndex + slot - targetSlot) % count) + count) % count;
}
