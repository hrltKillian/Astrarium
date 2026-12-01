/** Organic light flicker around 1 (about ±12 %), de-synchronised between lights by `phase`. */
export function flicker(timeMs: number, phase: number): number {
  return (
    1 + 0.07 * Math.sin(timeMs * 0.013 + phase) + 0.05 * Math.sin(timeMs * 0.031 + phase * 2.3)
  );
}
