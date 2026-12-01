import type { CombatSetup, RelicDef } from '@/sim/definitions';
import type { RunState } from './runState';

/**
 * The combat of a star (GDD §3, §5): the act's combat content narrowed to what the Grimoire
 * holds (its towers and their ranks, its spells, its relics), with the Star Core as the run
 * left it.
 */
export interface CombatContent {
  readonly base: CombatSetup;
  readonly relics: Readonly<Record<string, RelicDef>>;
}

export function combatFor(content: CombatContent, run: RunState): CombatSetup {
  const { base, relics } = content;
  const owned = run.grimoire.towers;
  return {
    ...base,
    towers: Object.fromEntries(Object.entries(base.towers).filter(([id]) => id in owned)),
    spells: base.spells.filter((spell) => run.grimoire.spells.includes(spell.id)),
    relics: run.grimoire.relics.flatMap((id) => relics[id] ?? []),
    ranks: owned,
    coreStart: run.coreHp,
  };
}
