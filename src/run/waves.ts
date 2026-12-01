import { nextFloat, pickFrom, type Rng } from '@/core/rng';
import type { EnemyDef, WaveDef, WaveGroup } from '@/sim/definitions';
import type { Star } from './constellation';
import type { ActDef } from './definitions';

/**
 * The waves of a star (GDD §4.3): 5 to 7 for a combat, 6 to 8 with elites for a red star, a
 * long climb to the Mother Star for the boss. Each wave spends a threat budget that grows with
 * the wave and the star's row; an enemy costs its reward.
 */
export interface WaveSpec {
  act: ActDef;
  star: Star;
  enemies: Readonly<Record<string, EnemyDef>>;
  rng: Rng;
}

const BOSS_WAVES = 8;

function waveCount(spec: WaveSpec): number {
  const { kind } = spec.star;
  if (kind === 'boss') return BOSS_WAVES;
  const first = kind === 'combat' ? 5 : 6;
  return first + Math.floor(nextFloat(spec.rng) * 3);
}

function costOf(enemy: EnemyDef): number {
  return Math.max(1, enemy.reward * (enemy.swarm?.size ?? 1));
}

/** One group of a wave: as many enemies of a family as its share of the threat buys. */
interface Share {
  family: string;
  threat: number;
  /** Order in the wave: later groups come a little later. */
  index: number;
}

function group(spec: WaveSpec, share: Share): WaveGroup | null {
  const enemy = spec.enemies[share.family];
  if (!enemy) return null;
  const count = Math.max(1, Math.round(share.threat / costOf(enemy)));
  const every = Math.min(1.5, Math.max(0.3, 8 / count));
  return { enemy: share.family, count, every, delay: share.index * 3 };
}

function familiesOf(spec: WaveSpec): readonly string[] {
  return spec.star.families.length > 0 ? spec.star.families : spec.act.families;
}

function regularWave(spec: WaveSpec, wave: number): WaveDef {
  const { pace } = spec.act;
  const threat = pace.firstWave + pace.perWave * wave + pace.perRow * spec.star.row;
  const families = familiesOf(spec);
  const shares = families.length > 1 ? [0.6, 0.4] : [1];
  const groups = shares.flatMap((share, index) => {
    const family = families[(wave + index) % families.length] ?? families[0] ?? '';
    return group(spec, { family, threat: threat * share, index }) ?? [];
  });
  return { groups };
}

/** A red star's last wave brings elites: its own enemies with one or two affixes. */
function withElites(spec: WaveSpec, wave: WaveDef): WaveDef {
  const family = pickFrom(spec.rng, familiesOf(spec));
  const affixes = [pickFrom(spec.rng, spec.act.affixes)];
  if (spec.star.row >= 4) affixes.push(pickFrom(spec.rng, spec.act.affixes));
  const elites = {
    enemy: family,
    count: 1 + Math.floor(spec.star.row / 3),
    every: 3,
    delay: 2,
    affixes,
  };
  return { groups: [...wave.groups, elites] };
}

export function generateWaves(spec: WaveSpec): WaveDef[] {
  const count = waveCount(spec);
  const waves = Array.from({ length: count }, (_, wave) => regularWave(spec, wave));
  const last = waves[count - 1];
  if (!last) return waves;
  const { kind } = spec.star;
  if (kind === 'boss') {
    const boss: WaveGroup = { enemy: spec.act.boss, count: 1, every: 1, delay: 4 };
    waves[count - 1] = { groups: [...last.groups, boss] };
  } else if (kind !== 'combat') {
    waves[count - 1] = withElites(spec, last);
  }
  return waves;
}
