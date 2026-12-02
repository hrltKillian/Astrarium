import { forkRng, hashString } from '@/core/rng';
import type { CombatRules, CombatSetup, EnemyDef, RelicDef, VialDef } from '@/sim/definitions';
import type { RiteDef, TerrainEffect } from '@/sim/sanctuaryDefinitions';
import type { Star } from './constellation';
import { characterOf, type RunState } from './runState';
import { corruptionEffects } from './corruption';
import { templateOf, terrainOf } from './sanctuary';
import { riteOf, sigilOf } from './sigil';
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
  /** The Rite of each House, and of Harmony, at power 1 (GDD §5.2). */
  readonly rites: Readonly<Record<string, RiteDef>>;
  /** Every vial, by id (GDD §8). */
  readonly vials: Readonly<Record<string, VialDef>>;
}

/** The Corruption thickens the Hollow (GDD §5.2). */
function hardened(
  enemies: Readonly<Record<string, EnemyDef>>,
  extraHp: number,
): Readonly<Record<string, EnemyDef>> {
  if (extraHp <= 0) return enemies;
  return Object.fromEntries(
    Object.entries(enemies).map(([id, enemy]) => [id, { ...enemy, hp: enemy.hp * (1 + extraHp) }]),
  );
}

/**
 * The combat's rules for the Night: the sanctuary's Glimmer, the Night's Star Core, and the mana
 * the Mechanism adds (GDD §10).
 */
function rulesOf(rules: CombatRules, run: RunState): CombatRules {
  const bonus = run.setup.mana ?? { max: 0, start: 0, regen: 0 };
  const mana = {
    ...rules.mana,
    max: rules.mana.max + bonus.max,
    start: rules.mana.start + bonus.start,
    perSecond: rules.mana.perSecond * (1 + bonus.regen),
  };
  return { ...rules, startingGlimmer: run.sanctuary.glimmer, coreHp: run.setup.coreHp, mana };
}

/** The sigil's Rite, at the boss only. */
function riteFor(content: CombatContent, run: RunState, star: Star): RiteDef | undefined {
  const sigil = sigilOf(run);
  const def = sigil && content.rites[sigil.rite];
  return star.kind === 'boss' && sigil && def ? riteOf(def, sigil.power) : undefined;
}

export function combatFor(content: CombatContent, run: RunState, star: Star): CombatSetup {
  const { base, relics, influences } = content;
  const owned = run.grimoire.towers;
  const act = run.setup.acts[run.act];
  const rng = forkRng(run.seed, `waves:${star.id}`);
  const dark = corruptionEffects(run);
  const enemies = hardened(base.enemies, dark.enemyHp);
  const character = characterOf(run.setup, run.character);
  const worn = [...run.grimoire.relics, ...run.grimoire.curses].flatMap((id) => relics[id] ?? []);
  return {
    ...base,
    seed: hashString(`${run.seed}:combat:${run.act}:${star.id}`),
    enemies,
    waves: act ? generateWaves({ act, star, enemies, rng, dark }) : base.waves,
    towers: Object.fromEntries(Object.entries(base.towers).filter(([id]) => id in owned)),
    spells: base.spells.filter((spell) => run.grimoire.spells.includes(spell.id)),
    avatar: character.avatar,
    links: character.links,
    augury: character.augury,
    relics: character.passive ? [character.passive, ...worn] : worn,
    ranks: owned,
    coreStart: run.coreHp,
    sanctuary: templateOf(run),
    terrain: terrainOf(run, influences),
    placed: run.sanctuary.towers,
    rite: riteFor(content, run, star),
    vials: { pool: Object.values(content.vials), carried: run.vials, slots: run.setup.vials.slots },
    rules: rulesOf(base.rules, run),
  };
}
