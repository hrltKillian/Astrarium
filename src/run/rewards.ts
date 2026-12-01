import { nextFloat } from '@/core/rng';
import type { Star } from './constellation';
import type { Rarity } from './definitions';
import { grantReliquary } from './reliquaries';
import type { RunState } from './runState';

/**
 * What a won star gives (GDD §5.1, §6, §9): Starshards, Corruption for a red star, and a
 * reliquary, always after an elite or the boss, sometimes after a combat.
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
      return { starshards: rewards.boss, corruption: 0, reliquary: 'legendary' };
    case 'elite':
    case 'blackStar':
      return { starshards: rewards.elite, corruption: rewards.eliteCorruption, reliquary: 'rare' };
    default: {
      const [least, most] = rewards.combat;
      const starshards = least + Math.floor(roll * (most - least + 1));
      const reliquary = nextFloat(run.streams.loot) < rewards.combatReliquary ? 'common' : null;
      return { starshards, corruption: 0, reliquary };
    }
  }
}

export function claim(run: RunState, spoils: Spoils): void {
  run.starshards += spoils.starshards;
  run.corruption = Math.min(100, run.corruption + spoils.corruption);
  if (spoils.reliquary) grantReliquary(run, spoils.reliquary);
}
