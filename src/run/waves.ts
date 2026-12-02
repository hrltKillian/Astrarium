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
  /** What the Corruption adds (GDD §5.2): affixes in plain combats, the chance of an Eclipse. */
  dark?: { affixedCombats: boolean; eclipse: number };
}

/** A black star fights as if it stood this many rows further. */
const BLACK_STAR_ROWS = 2;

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

function rowOf(star: Star): number {
  return star.row + (star.kind === 'blackStar' ? BLACK_STAR_ROWS : 0);
}

function regularWave(spec: WaveSpec, wave: number): WaveDef {
  const { pace } = spec.act;
  const threat = pace.firstWave + pace.perWave * wave + pace.perRow * rowOf(spec.star);
  const families = familiesOf(spec);
  const shares = families.length > 1 ? [0.6, 0.4] : [1];
  const groups = shares.flatMap((share, index) => {
    const family = families[(wave + index) % families.length] ?? families[0] ?? '';
    return group(spec, { family, threat: threat * share, index }) ?? [];
  });
  return { groups };
}

/** Distinct affixes: an elite with two never has the same one twice. */
function affixesOf(spec: WaveSpec, count: number): string[] {
  const affixes: string[] = [];
  while (affixes.length < Math.min(count, new Set(spec.act.affixes).size)) {
    const affix = pickFrom(spec.rng, spec.act.affixes);
    if (!affixes.includes(affix)) affixes.push(affix);
  }
  return affixes;
}

/**
 * A red or black star's last wave brings elites: its own enemies, or the act's elite-only ones,
 * with one or two affixes.
 */
function withElites(spec: WaveSpec, wave: WaveDef): WaveDef {
  const row = rowOf(spec.star);
  const elites = {
    enemy: pickFrom(spec.rng, [...familiesOf(spec), ...(spec.act.elites ?? [])]),
    count: 1 + Math.floor(row / 3),
    every: 3,
    delay: 2,
    affixes: affixesOf(spec, row >= 4 ? 2 : 1),
  };
  return { groups: [...wave.groups, elites] };
}

/**
 * The Corruption's touch: from the third wave on, a plain combat's first group carries an
 * affix; and the last wave may bring an Eclipse, an enemy with two affixes (GDD §5.2).
 */
function darkened(spec: WaveSpec, waves: WaveDef[]): WaveDef[] {
  const { dark } = spec;
  if (!dark) return waves;
  const touched = waves.map((wave, index) => {
    const [first, ...rest] = wave.groups;
    if (!dark.affixedCombats || spec.star.kind !== 'combat' || index < 2 || !first) return wave;
    return { groups: [{ ...first, affixes: affixesOf(spec, 1) }, ...rest] };
  });
  const last = touched.at(-1);
  if (!last || spec.star.kind === 'boss' || nextFloat(spec.rng) >= dark.eclipse) return touched;
  const eclipse = { enemy: pickFrom(spec.rng, familiesOf(spec)), count: 1, every: 1, delay: 6 };
  touched[touched.length - 1] = {
    groups: [...last.groups, { ...eclipse, affixes: affixesOf(spec, 2) }],
  };
  return touched;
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
  return darkened(spec, waves);
}
