import { describe, expect, it } from 'vitest';
import { attackWhenReady } from './cooldown';

describe('attack rhythm', () => {
  it('attacks at once, then exactly every cooldown', () => {
    const attacker = { cooldown: 0 };
    const attackTicks: number[] = [];
    for (let tick = 0; tick < 50; tick++) {
      attackWhenReady(attacker, 0.25, () => {
        attackTicks.push(tick);
        return true;
      });
    }
    expect(attackTicks).toEqual([0, 15, 30, 45]);
  });

  it('keeps trying while there is nothing to attack', () => {
    const attacker = { cooldown: 0 };
    let tries = 0;
    for (let tick = 0; tick < 3; tick++) {
      attackWhenReady(attacker, 1, () => {
        tries += 1;
        return false;
      });
    }
    expect(tries).toBe(3);
  });
});
