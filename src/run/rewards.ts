import { nextFloat } from '@/core/rng';
import type { Star } from './constellation';
import type { Rarity } from './definitions';
import { grantReliquary } from './reliquaries';
import type { RunState } from './runState';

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
      return { starshards: rewards.boss, corruption: 0, reliquary: 'legendary' };
    case 'blackStar':
      return {
        starshards: rewards.blackStar,
        corruption: rewards.eliteCorruption,
        reliquary: 'legendary',
      };
    case 'elite':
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
