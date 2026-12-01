import { PALETTE, SCHOOL_COLORS, type SchoolId } from '@/core/tokens';
import type { CreatureVisual } from './art/inkCreature';
import type { AvatarVisual } from './art/recipes/avatars/astromancer';
import { greyboxTower } from './art/recipes/towers/greyboxTower';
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

/** Towers drawn with their own recipe; the others stand as grey boxes until P7. */
export const TOWER_VISUALS = byId(
  import.meta.glob<{ default?: TowerVisual }>('./art/recipes/towers/*.ts', { eager: true }),
);

const greyboxes = new Map<string, TowerVisual>();

/** A tower's recipe, or a grey-box obelisk of its school while it has none of its own. */
export function towerVisual(tower: { visual: string; school: SchoolId }): TowerVisual {
  const dedicated = TOWER_VISUALS[tower.visual];
  if (dedicated) return dedicated;
  const greybox = greyboxes.get(tower.visual) ?? greyboxTower(tower.visual, tower.school);
  greyboxes.set(tower.visual, greybox);
  return greybox;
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
