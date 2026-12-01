import { secondsToTicks } from '@/core/fixedLoop';

/**
 * Shared attack rhythm of towers and the avatar: the cooldown counts down in ticks and the
 * attacker tries to attack on the tick it runs out, so a 0.25 s cooldown attacks every 15 ticks;
 * only an attack that happened restarts the cooldown.
 */
export function attackWhenReady(
  attacker: { cooldown: number },
  seconds: number,
  attack: () => boolean,
): void {
  if (attacker.cooldown > 0) attacker.cooldown -= 1;
  if (attacker.cooldown > 0) return;
  if (attack()) attacker.cooldown = secondsToTicks(seconds);
}
