import type { Enemy, World } from './world';

/**
 * TriggerBus (GDD §14.6): a typed, synchronous bus on which resonances, relics and later
 * characters hang their effects. Each hook has an owner, so everything an owner hung can be
 * taken down at once; chains of triggers stop at a fixed depth. Event types are added as
 * content needs them.
 */
export type Trigger =
  | { type: 'enemyKilled'; enemy: Enemy }
  | { type: 'enemyLeaked'; enemy: Enemy }
  /** `wave` counts from 1. */
  | { type: 'waveStarted'; wave: number }
  | { type: 'reactionTriggered'; reaction: string };

export type TriggerType = Trigger['type'];

export interface Hook<K extends TriggerType = TriggerType> {
  readonly owner: string;
  readonly on: K;
  /** Lower runs first. */
  readonly priority: number;
  readonly handle: (world: World, trigger: Extract<Trigger, { type: K }>) => void;
}

export interface TriggerBus {
  /** Hooks of each trigger type, by priority. */
  hooks: Map<TriggerType, Hook[]>;
  depth: number;
}

/** Triggers set off by triggers stop here, so no chain can run away. */
export const MAX_TRIGGER_DEPTH = 8;

export function createTriggerBus(): TriggerBus {
  return { hooks: new Map(), depth: 0 };
}

export function addHook<K extends TriggerType>(world: World, hook: Hook<K>): void {
  const { hooks } = world.triggers;
  const list = [...(hooks.get(hook.on) ?? []), hook as unknown as Hook];
  hooks.set(
    hook.on,
    list.sort((a, b) => a.priority - b.priority),
  );
}

export function removeByOwner(world: World, owner: string): void {
  const { hooks } = world.triggers;
  for (const [type, list] of hooks) {
    hooks.set(
      type,
      list.filter((hook) => hook.owner !== owner),
    );
  }
}

export function emit(world: World, trigger: Trigger): void {
  const bus = world.triggers;
  if (bus.depth >= MAX_TRIGGER_DEPTH) return;
  bus.depth += 1;
  for (const hook of bus.hooks.get(trigger.type) ?? []) hook.handle(world, trigger);
  bus.depth -= 1;
}
