import { describe, expect, it } from 'vitest';
import { TICK_RATE } from '@/core/fixedLoop';
import { ACT1_COMBAT } from '@/content/combat';
import { stateHash } from './hash';
import { playScript, type ScriptedCommand } from './headless';

/** Every kind of command, at various moments of the act 1 combat. */
const SCRIPT: readonly ScriptedCommand[] = [
  { tick: 0, command: { type: 'build', tower: 'penitent_lantern', tile: [15, 4] } },
  { tick: 0, command: { type: 'build', tower: 'penitent_lantern', tile: [12, 9] } },
  { tick: 60, command: { type: 'callWave' } },
  { tick: 90, command: { type: 'moveAvatar', tile: [10, 8] } },
  { tick: 20 * TICK_RATE, command: { type: 'build', tower: 'votive_rod', tile: [20, 7] } },
  {
    tick: 25 * TICK_RATE,
    command: { type: 'castSpell', spell: 'star_rain', at: { x: 16.5, y: 4 } },
  },
  { tick: 40 * TICK_RATE, command: { type: 'build', tower: 'pale_moon_wolf', tile: [10, 5] } },
  {
    tick: 50 * TICK_RATE,
    command: { type: 'castSpell', spell: 'frost_nova', at: { x: 11, y: 8 } },
  },
];

describe('headless combat', () => {
  it('plays the whole act 1 combat to its end', () => {
    const world = playScript(ACT1_COMBAT, SCRIPT);
    expect(world.outcome).not.toBe('playing');
    expect(world.waves.next).toBeGreaterThan(0);
  });

  it('is deterministic: the same script always ends in the same state', () => {
    const hashes = [0, 1, 2].map(() => stateHash(playScript(ACT1_COMBAT, SCRIPT)));
    expect(new Set(hashes).size).toBe(1);
  });

  it('depends on the commands: another script gives another state', () => {
    const other = SCRIPT.filter((entry) => entry.command.type !== 'castSpell');
    expect(stateHash(playScript(ACT1_COMBAT, other))).not.toBe(
      stateHash(playScript(ACT1_COMBAT, SCRIPT)),
    );
  });
});
