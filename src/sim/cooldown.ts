import { secondsToTicks } from '@/core/fixedLoop';

/**
 * Shared attack rhythm of towers and the avatar: the cooldown counts down in ticks, then the
 * attacker tries to attack; only an attack that happened restarts the cooldown.
 */
export function attackWhenReady(
  attacker: { cooldown: number },
  seconds: number,
  attack: () => boolean,
): void {
  if (attacker.cooldown > 0) {
    attacker.cooldown -= 1;
    return;
  }
  if (attack()) attacker.cooldown = secondsToTicks(seconds);
}
