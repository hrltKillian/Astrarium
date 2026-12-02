import { describe, expect, it } from 'vitest';
import { createRng } from '@/core/rng';
import { TEST_SETUP } from '@/sim/testSetup';
import type { Star } from './constellation';
import type { NodeKind } from './definitions';
import { TEST_ACT } from './testSetup';
import { generateWaves } from './waves';

function star(kind: NodeKind, row: number): Star {
  return {
    id: 's',
    row,
    x: 0.5,
    kind,
    house: null,
    influence: null,
    families: ['runner'],
    next: [],
  };
}

const wavesOf = (kind: NodeKind, row = 2, seed = 1) =>
  generateWaves({
    act: TEST_ACT,
    star: star(kind, row),
    enemies: TEST_SETUP.enemies,
    rng: createRng(seed),
  });

const total = (waves: ReturnType<typeof wavesOf>): number =>
  waves.flatMap((wave) => wave.groups).reduce((sum, group) => sum + group.count, 0);

describe('star waves', () => {
  it('number 5 to 7 for a combat, 6 to 8 for an elite, 8 for the boss', () => {
    for (let seed = 0; seed < 20; seed++) {
      expect(wavesOf('combat', 2, seed).length).toBeGreaterThanOrEqual(5);
      expect(wavesOf('combat', 2, seed).length).toBeLessThanOrEqual(7);
      expect(wavesOf('elite', 2, seed).length).toBeGreaterThanOrEqual(6);
    }
    expect(wavesOf('boss', 6)).toHaveLength(8);
  });

  it('grow harder from wave to wave and from row to row', () => {
    const waves = wavesOf('combat', 1);
    const counts = waves.map((wave) => wave.groups.reduce((sum, group) => sum + group.count, 0));
    expect(counts[counts.length - 1]).toBeGreaterThan(counts[0] ?? 0);
    expect(total(wavesOf('combat', 5, 3))).toBeGreaterThan(total(wavesOf('combat', 0, 3)));
  });

  it('bring elites at the end of a red star, and the boss at the end of the Mother Star', () => {
    const elite = wavesOf('elite').at(-1)?.groups.at(-1);
    expect(elite?.affixes).toHaveLength(1);
    expect(TEST_ACT.affixes).toContain(elite?.affixes?.[0]);
    const boss = wavesOf('boss', 6).at(-1)?.groups.at(-1);
    expect(boss?.enemy).toBe(TEST_ACT.boss);
  });
});
