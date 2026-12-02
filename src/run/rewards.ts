import { nextFloat } from '@/core/rng';
import type { Star } from './constellation';
import type { Rarity } from './definitions';
import { grantReliquary, RARITIES } from './reliquaries';
import { nextAct, type RunState } from './runState';
import { gainFortune } from './fortune';
import { keepSanctuary } from './sanctuary';
import type { PlacedTower } from '@/sim/sanctuaryDefinitions';
import { placedTowers } from '@/sim/systems/building';
import type { World } from '@/sim/world';

/**
 * What a won star gives (GDD §5.1, §6, §9): Starshards, Corruption for a red or black star, and
 * a reliquary, always after an elite, a black star or the boss, sometimes after a combat. The
 * black star's divine reward is a legendary reliquary until the divine fragments come (P7).
 */
export interface Spoils {
  starshards: number;
  corruption: number;
  reliquary: Rarity | null;
}

export function spoilsOf(run: RunState, star: Star): Spoils {
  const rewards = run.setup.rewards;
  const roll = nextFloat(run.streams.loot);
  switch (star.kind) {
    case 'boss':
      return { starshards: rewards.boss, corruption: 0, reliquary: rewards.reliquaries.boss };
    case 'blackStar':
      return {
        starshards: rewards.blackStar,
        corruption: rewards.eliteCorruption,
        reliquary: rewards.reliquaries.blackStar,
      };
    case 'elite':
      return {
        starshards: rewards.elite,
        corruption: rewards.eliteCorruption,
        reliquary: rewards.reliquaries.elite,
      };
    default: {
      const [least, most] = rewards.combat;
      const starshards = least + Math.floor(roll * (most - least + 1));
      const found = nextFloat(run.streams.loot) < rewards.combatReliquary;
      const reliquary = found ? rewards.reliquaries.combat : null;
      return { starshards, corruption: 0, reliquary };
    }
  }
}

function countWin(run: RunState, star: Star): void {
  const { tally } = run;
  if (star.kind === 'boss') tally.bosses += 1;
  else if (star.kind === 'elite' || star.kind === 'blackStar') tally.elites += 1;
  else tally.combats += 1;
}

/** How a combat ended, as the run keeps it. */
export interface CombatResult {
  readonly won: boolean;
  /** Fortune earned in the combat (GDD §7.2). */
  readonly fortune: number;
  /** Rarities of the reliquaries slain Carriers left (GDD §4.8). */
  readonly found: readonly string[];
  /** The vials still carried at the end (GDD §8). */
  readonly vials: readonly string[];
  readonly coreHp: number;
  readonly towers: PlacedTower[];
  readonly glimmer: number;
}

/** What a finished combat leaves to the Night, read from its world. */
export function resultOf(world: World): CombatResult {
  return {
    won: world.outcome === 'victory',
    fortune: world.fortune,
    found: world.found,
    vials: world.vials,
    coreHp: world.coreHp,
    towers: placedTowers(world),
    glimmer: world.glimmer,
  };
}

/**
 * A finished combat (GDD §5): the Star Core and the sanctuary carry on; a defeat ends the
 * Night, a victory pays the star's spoils, and the boss opens the next act. Returns the spoils.
 */
export function settleCombat(run: RunState, star: Star, result: CombatResult): Spoils | null {
  run.coreHp = result.coreHp;
  keepSanctuary(run, { towers: result.towers, glimmer: result.glimmer });
  gainFortune(run, result.fortune);
  run.vials = [...result.vials];
  if (!result.won) {
    run.outcome = 'defeat';
    return null;
  }
  run.resolved = true;
  countWin(run, star);
  for (const rarity of result.found) {
    if ((RARITIES as readonly string[]).includes(rarity)) grantReliquary(run, rarity as Rarity);
  }
  const spoils = spoilsOf(run, star);
  claim(run, spoils);
  if (star.kind === 'boss') nextAct(run);
  return spoils;
}

export function claim(run: RunState, spoils: Spoils): void {
  run.starshards += spoils.starshards;
  run.corruption = Math.min(100, run.corruption + spoils.corruption);
  if (spoils.reliquary) grantReliquary(run, spoils.reliquary);
}
