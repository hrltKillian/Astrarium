import { harm } from './damage';
import type { Action } from './definitions';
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

/** Same actions with their damage multiplied (chain falloff, spell power…). */
export function scaleDamage(actions: readonly Action[], factor: number): Action[] {
  return actions.map((action) =>
    action.type === 'damage' ? { ...action, amount: action.amount * factor } : action,
  );
}
