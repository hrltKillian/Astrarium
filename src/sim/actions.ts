import type { Point } from '@/core/vec2';
import { dealDamage } from './damage';
import type { Action } from './definitions';
import { enemiesWithin } from './queries';
import { triggerReaction } from './reactions';
import { addStatus } from './statuses';
import type { Enemy, World } from './world';

/** Shared effects (GDD §4.4): towers, spells, reactions and later relics all apply them here. */
function applyStatus(world: World, enemy: Enemy, action: Action & { type: 'applyStatus' }): void {
  const applied = addStatus(world, enemy, action);
  const reaction = applied && triggerReaction(world, enemy, applied);
  if (!reaction) return;
  if (reaction.radius === undefined) runActions(world, enemy, reaction.actions);
  else
    runActionsAround(world, { center: enemy.position, radius: reaction.radius }, reaction.actions);
}

export function runActions(world: World, enemy: Enemy, actions: readonly Action[]): void {
  for (const action of actions) {
    if (action.type === 'damage') dealDamage(world, enemy, { amount: action.amount, direct: true });
    else applyStatus(world, enemy, action);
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

/** Same actions with their damage multiplied (chain falloff, tower damage stat…). */
export function scaleDamage(actions: readonly Action[], factor: number): Action[] {
  return actions.map((action) =>
    action.type === 'damage' ? { ...action, amount: action.amount * factor } : action,
  );
}
