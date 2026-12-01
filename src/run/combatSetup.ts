import { forkRng } from '@/core/rng';
import type { CombatSetup, RelicDef, TerrainEffect } from '@/sim/definitions';
import type { Star } from './constellation';
import type { RunState } from './runState';
import { templateOf, terrainOf } from './sanctuary';
import { generateWaves } from './waves';

/**
 * The combat of a star (GDD §3, §5): the act's combat content narrowed to what the Grimoire
 * holds (its towers and their ranks, its spells, its relics and curses), on the act's sanctuary
 * as the earlier combats left it (towers, Glimmer, woken terrain), with the Star Core as the
 * run left it and the star's own waves (drawn from the seed and the star, so a reload sees
 * the same).
 */
export interface CombatContent {
  readonly base: CombatSetup;
  /** What the Grimoire may wear, relics and curses alike, by id. */
  readonly relics: Readonly<Record<string, RelicDef>>;
  /** What each influence does to the tiles it wakes (GDD §5.2). */
  readonly influences: Readonly<Record<string, TerrainEffect>>;
}

export function combatFor(content: CombatContent, run: RunState, star: Star): CombatSetup {
  const { base, relics, influences } = content;
  const owned = run.grimoire.towers;
  const act = run.setup.acts[run.act];
  const rng = forkRng(run.seed, `waves:${star.id}`);
  return {
    ...base,
    waves: act ? generateWaves({ act, star, enemies: base.enemies, rng }) : base.waves,
    towers: Object.fromEntries(Object.entries(base.towers).filter(([id]) => id in owned)),
    spells: base.spells.filter((spell) => run.grimoire.spells.includes(spell.id)),
    relics: [...run.grimoire.relics, ...run.grimoire.curses].flatMap((id) => relics[id] ?? []),
    ranks: owned,
    coreStart: run.coreHp,
    sanctuary: templateOf(run),
    terrain: terrainOf(run, influences),
    placed: run.sanctuary.towers,
    rules: { ...base.rules, startingGlimmer: run.sanctuary.glimmer },
  };
}
