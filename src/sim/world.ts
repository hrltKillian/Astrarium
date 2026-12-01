import { pathLength } from '@/core/polyline';
import type { Point } from '@/core/vec2';
import type { Command } from './commands';
import type { CombatSetup, EnemyDef } from './definitions';
import type { FxEvent } from './fxEvents';
import { tileCenter } from './grid';
import { resolveLeaks } from './systems/leaks';
import { moveEnemies } from './systems/movement';
import { callNextWave, createWaveState, updateWaves, type WaveState } from './systems/waves';

/**
 * Combat simulation state (GDD §14.5): plain objects in typed lists, advanced by systems
 * called in a fixed order. Deterministic: no wall clock, no global randomness.
 */
export interface Enemy {
  readonly id: number;
  readonly def: EnemyDef;
  hp: number;
  position: Point;
  /** Position at the previous tick, for render interpolation. */
  previous: Point;
  /** Tiles per second. */
  velocity: Point;
  /** Distance travelled along the path (walkers). */
  travelled: number;
  reachedCore: boolean;
  alive: boolean;
}

export type Outcome = 'playing' | 'victory' | 'defeat';

export interface World {
  tick: number;
  nextId: number;
  readonly setup: CombatSetup;
  /** Enemy path in tile units, from the breach to the Star Core. */
  readonly path: readonly Point[];
  readonly pathLength: number;
  enemies: Enemy[];
  coreHp: number;
  glimmer: number;
  waves: WaveState;
  commands: Command[];
  /** Events of the last tick, for rendering and audio. */
  fx: FxEvent[];
  outcome: Outcome;
}

export function createWorld(setup: CombatSetup): World {
  const path = setup.sanctuary.path.map(tileCenter);
  return {
    tick: 0,
    nextId: 1,
    setup,
    path,
    pathLength: pathLength(path),
    enemies: [],
    coreHp: setup.rules.coreHp,
    glimmer: setup.rules.startingGlimmer,
    waves: createWaveState(setup.rules),
    commands: [],
    fx: [],
    outcome: 'playing',
  };
}

export function queueCommand(world: World, command: Command): void {
  world.commands.push(command);
}

/** One handler per command type; each receives its command already narrowed. */
type CommandHandlers = {
  readonly [K in Command['type']]: (world: World, command: Extract<Command, { type: K }>) => void;
};

const COMMAND_HANDLERS: CommandHandlers = {
  callWave: (world) => {
    callNextWave(world);
  },
};

function applyCommand(world: World, command: Command): void {
  COMMAND_HANDLERS[command.type](world, command);
}

function applyCommands(world: World): void {
  for (const command of world.commands) applyCommand(world, command);
  world.commands = [];
}

/** Advances the simulation by one tick. Time keeps counting once the combat is over. */
export function stepWorld(world: World): void {
  world.tick += 1;
  world.fx = [];
  if (world.outcome !== 'playing') return;
  applyCommands(world);
  updateWaves(world);
  moveEnemies(world);
  resolveLeaks(world);
  world.enemies = world.enemies.filter((enemy) => enemy.alive);
}
