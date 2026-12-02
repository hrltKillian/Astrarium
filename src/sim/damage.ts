import { distance } from '@/core/vec2';
import { enemyStat } from './enemyStats';
import { resistanceTo } from './traits';
import { emit } from './triggers';
import type { Enemy, World } from './world';

/**
 * Damage (GDD §14.6): a direct hit loses the target's armour (never below one point), then
 * every hit is multiplied by the damage the target takes; a discharging status may then relay
 * a direct hit to the nearest other enemy. Phases are added here as content needs them.
 */
const MIN_DAMAGE = 1;

export interface Hit {
  amount: number;
  /** Direct hits meet armour and set off discharges; damage over time does neither. */
  direct: boolean;
  /** The school striking, for resistances. */
  school?: string;
}

/** The Star Core mends, never past its maximum. */
export function healCore(world: World, amount: number): void {
  world.coreHp = Math.min(world.setup.rules.coreHp, world.coreHp + amount);
}

export function gainMana(world: World, amount: number): void {
  world.mana = Math.min(world.setup.rules.mana.max, world.mana + amount);
}

/** Removes hit points; a kill pays the enemy's reward in Glimmer and a little mana (GDD §4.2). */
function harm(world: World, enemy: Enemy, amount: number): void {
  enemy.hp -= amount;
  if (enemy.hp > 0) return;
  enemy.alive = false;
  world.glimmer += enemy.def.reward;
  gainMana(world, world.setup.rules.mana.perKill);
  const boss = enemy.def.archetype === 'boss';
  world.fx.push({ type: 'death', enemyId: enemy.id, at: enemy.position, boss });
  emit(world, { type: 'enemyKilled', enemy });
}

function nearestOther(world: World, enemy: Enemy, range: number): Enemy | undefined {
  let best: Enemy | undefined;
  let bestGap = range;
  for (const other of world.enemies) {
    const gap = distance(other.position, enemy.position);
    if (other !== enemy && other.alive && gap <= bestGap) {
      best = other;
      bestGap = gap;
    }
  }
  return best;
}

/** The first discharging status of a hit enemy ends, sending part of the hit to a neighbour. */
function discharge(world: World, enemy: Enemy, amount: number): void {
  const status = enemy.statuses.find((candidate) => candidate.def.discharge);
  const relay = status?.def.discharge;
  if (!status || !relay) return;
  enemy.statuses = enemy.statuses.filter((candidate) => candidate !== status);
  const target = nearestOther(world, enemy, relay.range);
  if (!target) return;
  const school = status.def.school;
  world.fx.push({ type: 'discharge', from: enemy.position, to: target.position, school });
  dealDamage(world, target, { amount: amount * relay.share, direct: true });
}

export function dealDamage(world: World, enemy: Enemy, hit: Hit): void {
  if (!enemy.alive || enemy.immune) return;
  const reduced = hit.direct
    ? Math.max(MIN_DAMAGE, hit.amount - enemyStat(world, enemy, 'armor'))
    : hit.amount;
  const resisted = reduced * (1 - resistanceTo(enemy, hit.school));
  const amount = resisted * enemyStat(world, enemy, 'damageTaken');
  harm(world, enemy, amount);
  if (hit.direct) discharge(world, enemy, amount);
}
