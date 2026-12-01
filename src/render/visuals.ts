import type { SchoolId } from '@/core/tokens';
import type { CreatureVisual } from './art/inkCreature';
import { astromancer, type AvatarVisual } from './art/recipes/avatars/astromancer';
import { colossus } from './art/recipes/enemies/colossus';
import { inkCrow } from './art/recipes/enemies/inkCrow';
import { prowler } from './art/recipes/enemies/prowler';
import { greyboxTower } from './art/recipes/towers/greyboxTower';
import { penitentLantern } from './art/recipes/towers/penitentLantern';
import type { TowerVisual } from './art/towerFrame';

/** Links the visual ids named in the content to their recipes (content stays free of rendering). */
function byId<T extends { id: string }>(visuals: readonly T[]): Readonly<Record<string, T>> {
  return Object.fromEntries(visuals.map((visual) => [visual.id, visual]));
}

/** Towers drawn with their own recipe; the others stand as grey boxes until P7. */
export const TOWER_VISUALS = byId<TowerVisual>([penitentLantern]);

const greyboxes = new Map<string, TowerVisual>();

/** A tower's recipe, or a grey-box obelisk of its school while it has none of its own. */
export function towerVisual(tower: { visual: string; school: SchoolId }): TowerVisual {
  const dedicated = TOWER_VISUALS[tower.visual];
  if (dedicated) return dedicated;
  const greybox = greyboxes.get(tower.visual) ?? greyboxTower(tower.visual, tower.school);
  greyboxes.set(tower.visual, greybox);
  return greybox;
}

export const CREATURE_VISUALS = byId<CreatureVisual>([prowler, colossus, inkCrow]);

export const AVATAR_VISUALS = byId<AvatarVisual>([astromancer]);

export function visualFor<T>(visuals: Readonly<Record<string, T>>, id: string): T {
  const visual = visuals[id];
  if (!visual) throw new Error(`No visual recipe for "${id}"`);
  return visual;
}
