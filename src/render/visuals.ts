import { PALETTE, SCHOOL_COLORS } from '@/core/tokens';
import type { CreatureVisual } from './art/inkCreature';
import type { AvatarVisual } from './art/recipes/avatars/astromancer';
import type { TowerVisual } from './art/towerFrame';

/**
 * Links the visual ids named in the content to their recipes (content stays free of rendering).
 * Each recipe file registers itself by its default export (GDD §16: adding a tower or an enemy
 * only touches its content file, its recipe and its texts); helper modules export none.
 */
function byId<T extends { id: string }>(
  modules: Record<string, { default?: T }>,
): Readonly<Record<string, T>> {
  const visuals = Object.values(modules).flatMap((module) => module.default ?? []);
  return Object.fromEntries(visuals.map((visual) => [visual.id, visual]));
}

/** Every tower is drawn with its own recipe (the content tests check none is missing). */
export const TOWER_VISUALS = byId(
  import.meta.glob<{ default?: TowerVisual }>('./art/recipes/towers/*.ts', { eager: true }),
);

export function towerVisual(tower: { id: string; visual: string }): TowerVisual {
  const visual = TOWER_VISUALS[tower.visual];
  if (!visual) throw new Error(`No recipe for the tower "${tower.id}"`);
  return visual;
}

/** Elites are ink tinted by their affixes (GDD §4.8); schools keep their own colour. */
export const AFFIX_TINTS: Readonly<Record<string, number>> = {
  armored: PALETTE.silver,
  hasty: PALETTE.gold,
  regenerating: SCHOOL_COLORS.dawn,
  ghostly: PALETTE.starlight,
  explosive: PALETTE.alarm,
  pyre_resistant: SCHOOL_COLORS.pyre,
  rime_resistant: SCHOOL_COLORS.rime,
  tempest_resistant: SCHOOL_COLORS.tempest,
  enraged: SCHOOL_COLORS.ichor,
};

export const CREATURE_VISUALS = byId(
  import.meta.glob<{ default?: CreatureVisual }>('./art/recipes/enemies/*.ts', { eager: true }),
);

export const AVATAR_VISUALS = byId(
  import.meta.glob<{ default?: AvatarVisual }>('./art/recipes/avatars/*.ts', { eager: true }),
);

export function visualFor<T>(visuals: Readonly<Record<string, T>>, id: string): T {
  const visual = visuals[id];
  if (!visual) throw new Error(`No visual recipe for "${id}"`);
  return visual;
}
