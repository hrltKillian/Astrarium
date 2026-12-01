import { forkRng } from '@/core/rng';
import type { CombatSetup, RelicDef } from '@/sim/definitions';
import type { Star } from './constellation';
import type { RunState } from './runState';
import { generateWaves } from './waves';

/**
 * The combat of a star (GDD §3, §5): the act's combat content narrowed to what the Grimoire
 * holds (its towers and their ranks, its spells, its relics and curses), with the Star Core as the run
 * left it and the star's own waves (drawn from the seed and the star, so a reload sees the same).
 */
export interface CombatContent {
  readonly base: CombatSetup;
  /** What the Grimoire may wear, relics and curses alike, by id. */
  readonly relics: Readonly<Record<string, RelicDef>>;
}

export function combatFor(content: CombatContent, run: RunState, star: Star): CombatSetup {
  const { base, relics } = content;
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
  };
}
