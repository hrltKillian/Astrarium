import type { Point } from '@/core/vec2';
import { harm } from './damage';
import type { Action } from './definitions';
import { enemiesWithin } from './queries';
import { addStatus } from './statuses';
import type { Enemy, World } from './world';

/** Shared effects (GDD §4.4): towers, spells and later relics all apply them through here. */
const MIN_DAMAGE = 1;

export function runActions(world: World, enemy: Enemy, actions: readonly Action[]): void {
  for (const action of actions) {
    switch (action.type) {
      case 'damage':
        harm(world, enemy, Math.max(MIN_DAMAGE, action.amount - enemy.def.armor));
        break;
      case 'applyStatus':
        addStatus(enemy, action);
        break;
    }
  }
}

/** Applies actions to every enemy around a point (pulses, area spells); returns how many were hit. */
export function runActionsAround(
  world: World,
  area: { center: Point; radius: number },
  actions: readonly Action[],
): number {
  const targets = enemiesWithin(world, area.center, area.radius);
  for (const enemy of targets) runActions(world, enemy, actions);
  return targets.length;
}

/** Same actions with their damage multiplied (chain falloff, spell power…). */
export function scaleDamage(actions: readonly Action[], factor: number): Action[] {
  return actions.map((action) =>
    action.type === 'damage' ? { ...action, amount: action.amount * factor } : action,
  );
}
