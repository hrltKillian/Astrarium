import { secondsToTicks, TICK_RATE } from '@/core/fixedLoop';
import type { CombatRules } from '../definitions';
import { spawnGroup } from '../spawn';
import { emit } from '../triggers';
import type { World } from '../world';

/**
 * Wave flow (GDD §4.3): a countdown, then the wave's spawns; once a wave has finished spawning
 * it pays its bonus and the next countdown starts. Calling a wave early pays the skipped seconds.
 * The combat is won when the last wave has spawned and no enemy is left.
 */
interface ScheduledSpawn {
  tick: number;
  enemy: string;
  /** Affixes that make it an elite. */
  affixes?: readonly string[];
  /** With a second breach open, spawns take turns between the routes (GDD §5.2). */
  route?: number;
}

export interface WaveState {
  /** Index of the next wave to start. */
  next: number;
  /** Ticks left before the next wave starts on its own. */
  countdown: number;
  /** Pending spawns of the current wave, in order. */
  schedule: ScheduledSpawn[];
}

export function createWaveState(rules: CombatRules): WaveState {
  return { next: 0, countdown: secondsToTicks(rules.firstCountdown), schedule: [] };
}

function startWave(world: World): void {
  const wave = world.setup.waves[world.waves.next];
  if (!wave) return;
  const schedule = wave.groups.flatMap((group) =>
    Array.from({ length: group.count }, (_, index) => ({
      tick: world.tick + secondsToTicks(group.delay + index * group.every),
      enemy: group.enemy,
      affixes: group.affixes,
    })),
  );
  const routes = world.routes.length;
  world.waves.schedule = schedule
    .sort((a, b) => a.tick - b.tick)
    .map((entry, index) => ({ ...entry, route: index % routes }));
  world.waves.next += 1;
  world.waves.countdown = secondsToTicks(world.setup.rules.betweenWaves);
  world.fx.push({ type: 'waveStart', wave: world.waves.next });
  emit(world, { type: 'waveStarted', wave: world.waves.next });
}

function spawnDue(world: World): void {
  const { schedule } = world.waves;
  while (schedule[0] && schedule[0].tick <= world.tick) {
    const due = schedule.shift();
    const def = due && world.setup.enemies[due.enemy];
    if (def) spawnGroup(world, def, { affixes: due.affixes, route: due.route });
  }
}

function waveBonus(rules: CombatRules, wave: number): number {
  return rules.waveBonus.base + rules.waveBonus.perWave * wave;
}

export function updateWaves(world: World): void {
  const waves = world.waves;
  const wasSpawning = waves.schedule.length > 0;
  spawnDue(world);
  if (waves.schedule.length > 0) return;
  if (wasSpawning) world.glimmer += waveBonus(world.setup.rules, waves.next);
  if (waves.next >= world.setup.waves.length) {
    if (world.enemies.every((enemy) => !enemy.alive)) world.outcome = 'victory';
    return;
  }
  waves.countdown -= 1;
  if (waves.countdown <= 0) startWave(world);
}

/** Starts the next wave now, paying the skipped countdown; refused while a wave is spawning. */
export function callNextWave(world: World): void {
  const waves = world.waves;
  if (waves.schedule.length > 0 || waves.next >= world.setup.waves.length) {
    world.fx.push({ type: 'commandRejected', reason: 'combat.reject.waveInProgress' });
    return;
  }
  const skippedSeconds = Math.ceil(waves.countdown / TICK_RATE);
  world.glimmer += skippedSeconds * world.setup.rules.earlyCallPerSecond;
  startWave(world);
}
