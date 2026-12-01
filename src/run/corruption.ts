import type { Star } from './constellation';
import type { CorruptionTier } from './definitions';
import type { RunState } from './runState';

/**
 * Corruption tiers (GDD §5.2): what the Night's Corruption does, every reached tier adding to
 * the ones below. Read when a combat is set up, a reliquary is won or the map is drawn.
 */
export type CorruptionEffects = Required<Omit<CorruptionTier, 'at'>>;

export function corruptionEffects(run: RunState): CorruptionEffects {
  const reached = run.setup.corruption.filter((tier) => run.corruption >= tier.at);
  return {
    enemyHp: reached.reduce((sum, tier) => sum + (tier.enemyHp ?? 0), 0),
    reliquaryRise: reached.reduce((sum, tier) => sum + (tier.reliquaryRise ?? 0), 0),
    affixedCombats: reached.some((tier) => tier.affixedCombats),
    blackStars: reached.some((tier) => tier.blackStars),
    eclipse: Math.max(0, ...reached.map((tier) => tier.eclipse ?? 0)),
    divine: reached.some((tier) => tier.divine),
  };
}

/** Black stars stay hidden until a tier reveals them (GDD §5.1). */
export function isHidden(run: RunState, star: Star): boolean {
  return star.kind === 'blackStar' && !corruptionEffects(run).blackStars;
}

/** Index of the highest tier reached, -1 below the first (the map darkens with it). */
export function corruptionTier(run: RunState): number {
  return run.setup.corruption.filter((tier) => run.corruption >= tier.at).length - 1;
}
