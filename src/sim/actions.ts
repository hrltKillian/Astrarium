import { nextFloat } from '@/core/rng';
import type { Point } from '@/core/vec2';
import { dealDamage } from './damage';
import type { Action } from './definitions';
import { enemiesWithin } from './queries';
import { triggerReaction } from './reactions';
import { addStatus } from './statuses';
import type { Enemy, World } from './world';

/** Shared effects (GDD §4.4): towers, spells, reactions, relics and Rites all apply them here. */
function applyStatus(world: World, enemy: Enemy, action: Action & { type: 'applyStatus' }): void {
  const applied = addStatus(world, enemy, action);
  const reaction = applied && triggerReaction(world, enemy, applied);
  if (!reaction) return;
  if (reaction.radius === undefined) runActions(world, enemy, reaction.actions);
  else
    runActionsAround(world, { center: enemy.position, radius: reaction.radius }, reaction.actions);
}

/** Rolls the striker's critical chance from the combat's random stream (GDD §14.7). */
function strike(world: World, enemy: Enemy, action: Action & { type: 'damage' }): void {
  const { crit } = action;
  const critical = crit !== undefined && nextFloat(world.rng) < crit.chance;
  const amount = critical ? action.amount * crit.multiplier : action.amount;
  if (critical) world.fx.push({ type: 'crit', at: enemy.position, amount });
  dealDamage(world, enemy, { amount, direct: true, school: action.school });
}

/** Walkers go back along their path; flyers, who follow none, are not moved. */
function knockBack(enemy: Enemy, action: Action & { type: 'knockback' }): void {
  if (enemy.def.archetype === 'flyer') return;
  enemy.travelled = Math.max(0, enemy.travelled - action.distance);
}

export function runActions(world: World, enemy: Enemy, actions: readonly Action[]): void {
  for (const action of actions) {
    if (action.type === 'damage') strike(world, enemy, action);
    else if (action.type === 'applyStatus') applyStatus(world, enemy, action);
    else knockBack(enemy, action);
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
