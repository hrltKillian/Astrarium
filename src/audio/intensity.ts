import { distanceToCore } from '@/sim/systems/movement';
import type { World } from '@/sim/world';

/**
 * Intensity of the combat for the music (GDD §12, §14.11), from 0 (calm) to 1 (on the brink),
 * on four levels: calm away from combat, rising between waves, the wave, the boss. The enemy
 * pressure (how many, how close to the Star Core) and a jolt when it is hit add to the level,
 * smoothed so the music swells and settles instead of jumping.
 */
const CALM = 0.05;
const BETWEEN_WAVES = 0.1;
const DURING_WAVE = 0.25;
/** With a boss on the field, every layer plays, percussion included. */
const BOSS = 0.7;
/** Weighted enemies (one at the Star Core weighs 1) that bring the pressure to its maximum. */
const FULL_PRESSURE = 12;
const PRESSURE_SHARE = 0.65;
const LEAK_JOLT = 0.35;
const JOLT_FADE_MS = 6000;
const SMOOTHING_MS = 2000;

/** Pressure in [0, 1]: each enemy weighs more as it nears the Star Core. */
export function enemyPressure(world: World): number {
  let weight = 0;
  for (const enemy of world.enemies) {
    if (!enemy.alive) continue;
    const progress = 1 - distanceToCore(world, enemy) / world.routes[0].length;
    weight += 0.3 + 0.7 * Math.min(1, Math.max(0, progress));
  }
  return Math.min(1, weight / FULL_PRESSURE);
}

function baseline(world: World): number {
  if (world.outcome !== 'playing') return CALM;
  if (world.enemies.some((enemy) => enemy.alive && enemy.def.archetype === 'boss')) return BOSS;
  const fighting = world.waves.schedule.length > 0 || world.enemies.length > 0;
  return fighting ? DURING_WAVE : BETWEEN_WAVES;
}

export interface IntensityDirector {
  /** Smoothed intensity after `deltaMs` of real time. */
  update(world: World, deltaMs: number): number;
}

export function createIntensityDirector(): IntensityDirector {
  let intensity = CALM;
  let jolt = 0;
  let lastCoreHp: number | null = null;
  return {
    update(world, deltaMs) {
      if (lastCoreHp !== null && world.coreHp < lastCoreHp) jolt = LEAK_JOLT;
      lastCoreHp = world.coreHp;
      jolt = Math.max(0, jolt - (LEAK_JOLT * deltaMs) / JOLT_FADE_MS);
      const target = baseline(world) + PRESSURE_SHARE * enemyPressure(world) + jolt;
      intensity += (Math.min(1, target) - intensity) * (1 - Math.exp(-deltaMs / SMOOTHING_MS));
      return intensity;
    },
  };
}
