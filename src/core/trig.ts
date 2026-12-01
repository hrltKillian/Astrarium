/**
 * Deterministic trigonometry for the pure layers (GDD §14.7): native `Math.cos` may differ
 * between engines, so angles go through approximations built from plain arithmetic.
 */

/** Cosine of an angle in degrees (Bhaskara I, error below 0.002), for 0 to 180 degrees. */
export function cosDegrees(degrees: number): number {
  const angle = Math.abs(degrees) % 360;
  const folded = angle > 180 ? 360 - angle : angle;
  if (folded > 90) return -cosDegrees(180 - folded);
  return (32400 - 4 * folded * folded) / (32400 + folded * folded);
}
