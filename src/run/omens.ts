import type { Constellation, Star } from './constellation';
import { isHidden } from './corruption';
import { currentStar, type RunState } from './runState';

/**
 * What the player can see of the constellation (GDD §5.1, §5.2): black stars stay hidden until
 * the Corruption reveals them, and the omens of distant rows are fogged.
 */
/** The map without its hidden stars, nor the links leading to them. */
export function visibleMap(run: RunState): Constellation {
  const hidden = new Set(run.map.stars.filter((star) => isHidden(run, star)).map(({ id }) => id));
  if (hidden.size === 0) return run.map;
  const stars = run.map.stars
    .filter((star) => !hidden.has(star.id))
    .map((star) => ({ ...star, next: star.next.filter((id) => !hidden.has(id)) }));
  return { ...run.map, stars };
}

/** The Hollow a star's omen names: its families, and for a red or black star the act's elites. */
export function omenFamilies(run: RunState, star: Star): readonly string[] {
  const elites = run.setup.acts[run.act]?.elites ?? [];
  const elite = star.kind === 'elite' || star.kind === 'blackStar';
  return elite ? [...star.families, ...elites] : star.families;
}

export function isFogged(run: RunState, star: Star): boolean {
  const row = currentStar(run)?.row ?? -1;
  return star.row > row + run.setup.omenRange;
}
