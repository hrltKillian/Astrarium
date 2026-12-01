import { secondsToTicks } from '@/core/fixedLoop';
import { nextFloat } from '@/core/rng';
import { distance, lerp, type Point } from '@/core/vec2';
import { runActionsAround } from '../actions';
import { releaseBurst } from '../burst';
import type { Burst } from '../burst';
import type { ZoneDef } from '../definitions';
import { enemiesWithin } from '../queries';
import type { World } from '../world';
import { createZone } from './zones';

/**
 * The avatar's ability (GDD §4.7), used with its key and aimed at a point, then cooling down.
 * A line runs from the avatar towards the point, as long as the ability allows, and lays its
 * zones one tile apart. Dice are thrown on the point: their sum strikes around it, and a double
 * releases its own burst, around the point or everywhere.
 */
/**
 * The avatar's ability (GDD §4.7), aimed at a point. A line (Merid's Trace) runs from the avatar
 * towards that point and lays zones along it. Dice (Aléa's Knucklebones) are thrown on it: their
 * sum strikes around, and a double releases its own burst.
 */
export type AbilityDef = {
  readonly id: string;
  /** Seconds before it can be used again. */
  readonly cooldown: number;
} & (
  | {
      readonly kind: 'line';
      /** Tiles, at most. */
      readonly length: number;
      readonly zone: ZoneDef;
    }
  | {
      readonly kind: 'dice';
      /** Tiles around the aimed point. */
      readonly radius: number;
      /** Damage for each pip of the two dice. */
      readonly damagePerPip: number;
      /** The burst of each double, from 1-1 to 6-6; `everywhere` strikes every Hollow. */
      readonly doubles: readonly (Burst & { readonly everywhere?: boolean })[];
    }
);

type LineAbility = Extract<AbilityDef, { kind: 'line' }>;
type DiceAbility = Extract<AbilityDef, { kind: 'dice' }>;

export function abilityRefusal(world: World): string | undefined {
  if (!world.avatar.def.ability) return 'combat.reject.noAbility';
  return world.abilityCooldown > 0 ? 'combat.reject.abilityCooling' : undefined;
}

/** Where the ability lands: the end of its line, or the aimed point for the dice. */
export function abilityTarget(world: World, at: Point): Point {
  const ability = world.avatar.def.ability;
  if (ability?.kind !== 'line') return at;
  const from = world.avatar.position;
  const gap = distance(from, at);
  return gap <= ability.length ? at : lerp(from, at, ability.length / gap);
}

export function abilityRadius(ability: AbilityDef): number {
  return ability.kind === 'line' ? ability.zone.radius : ability.radius;
}

function drawLine(world: World, ability: LineAbility, at: Point): void {
  const from = world.avatar.position;
  const to = abilityTarget(world, at);
  const steps = Math.max(1, Math.floor(distance(from, to)));
  for (let step = 0; step <= steps; step++) {
    createZone(world, { def: ability.zone, at: lerp(from, to, step / steps) });
  }
  world.fx.push({ type: 'ability', ability: ability.id, from, to });
}

const die = (world: World): number => 1 + Math.floor(nextFloat(world.rng) * 6);

function throwDice(world: World, ability: DiceAbility, at: Point): void {
  const faces = [die(world), die(world)] as const;
  const area = { center: at, radius: ability.radius };
  const amount = (faces[0] + faces[1]) * ability.damagePerPip;
  runActionsAround(world, area, [{ type: 'damage', amount }]);
  const double = faces[0] === faces[1] ? ability.doubles[faces[0] - 1] : undefined;
  if (double) {
    const targets = double.everywhere ? world.enemies : enemiesWithin(world, at, ability.radius);
    releaseBurst(world, double, targets);
  }
  world.fx.push({ type: 'dice', at, radius: ability.radius, faces: [faces[0], faces[1]] });
}

export function useAbility(world: World, at: Point): void {
  const ability = world.avatar.def.ability;
  const reason = abilityRefusal(world);
  if (reason !== undefined || !ability) {
    world.fx.push({ type: 'commandRejected', reason: reason ?? 'combat.reject.noAbility' });
    return;
  }
  if (ability.kind === 'line') drawLine(world, ability, at);
  else throwDice(world, ability, at);
  world.abilityCooldown = secondsToTicks(ability.cooldown);
}

export function updateAbility(world: World): void {
  if (world.abilityCooldown > 0) world.abilityCooldown -= 1;
}
