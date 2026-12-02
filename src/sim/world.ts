import { dispatch, type Handlers } from '@/core/dispatch';
import { forkRng, type Rng } from '@/core/rng';
import type { SchoolId } from '@/core/tokens';
import type { Point } from '@/core/vec2';
import type { Command } from './commands';
import type {
  Action,
  Branch,
  CombatSetup,
  EnemyDef,
  Rank,
  TowerDef,
  TraitDef,
} from './definitions';
import type { FxEvent } from './fxEvents';
import { type Tile } from './grid';
import type { StatusInstance } from './statuses';
import type { TowerStats } from './towerStats';
import { tickStatuses } from './statuses';
import { createAvatar, sendAvatar, updateAvatar, type Avatar } from './systems/avatar';
import { buildTower, placeTowers } from './systems/building';
import { corePosition, groundOf, hangTerrain, type Ground } from './terrain';
import { sellTower, upgradeTower } from './towerProgress';
import { createOwnedEffects, type OwnedEffects } from './owned';
import type { Blessing } from './blessings';
import { updateLinks, type Link } from './links';
import { closeProphecy, hangAugury, type Prophecy } from './prophecies';
import { hangTurns } from './turns';
import { equipRelic } from './relics';
import { hangDeathTraits, updateTraits } from './traits';
import { createTriggerBus, type TriggerBus } from './triggers';
import { resolveLeaks } from './systems/leaks';
import { moveEnemies } from './systems/movement';
import { updateProjectiles, type Projectile } from './systems/projectiles';
import { updateAbility, useAbility } from './systems/ability';
import { invokeRite } from './systems/rite';
import { useVial } from './systems/vials';
import { castSpell, updateSpells } from './systems/spells';
import { updateZones, type Zone } from './systems/zones';
import { updateTowers } from './systems/towers';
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
  statuses: StatusInstance[];
  /** Its active traits: those of its kind, of its affixes, and of the boss phases reached. */
  traits: TraitDef[];
  /** Affixes it was given (an elite has some). */
  readonly affixes: readonly string[];
  /** Ticks since each trait became active, in the order of `traits`. */
  clocks: number[];
  /** Boss phases already reached. */
  phasesReached: number;
  /** Out of the towers' and avatar's sight (invisible trait). */
  hidden: boolean;
  /** Immune to damage for now (phase trait). */
  immune: boolean;
  /** Sideways offset from the path, in tiles (swarms spread out). */
  readonly lateral: number;
  /** Index of the route it walks (GDD §5.2: a second breach opens another). */
  readonly route: number;
  reachedCore: boolean;
  alive: boolean;
}

export interface Tower {
  readonly id: number;
  /** Its content definition. */
  readonly base: TowerDef;
  /** The definition it fights with: the base changed by its stages (towerProgress). */
  def: TowerDef;
  level: 1 | 2 | 3;
  /** Level 4A or 4B once chosen. */
  branch: Branch | null;
  /** Glimmer spent on it, for sales. */
  spent: number;
  /** Waves started when it was built: sold during the same wave, it is fully refunded. */
  builtWave: number;
  /** Ticks it stays silenced by a saboteur or an explosion (GDD §4.8). */
  disabled: number;
  /** Ticks it stays stripped of what others lend it, by a Snuffer (GDD §4.8). */
  dispelled: number;
  readonly tile: Tile;
  /** Tile centre: ranges and targeting start here (GDD §4.4). */
  readonly position: Point;
  /** Ticks before the next attack. */
  cooldown: number;
  /** Stats after modifiers (GDD §14.6), refreshed when the layout changes. */
  stats: TowerStats;
  /** Its on-hit actions once its stats apply (damage scaled, critical chance attached). */
  strike: readonly Action[];
  /** The enemy it keeps attacking (beams ramp up on it), and since which tick. */
  focus: { targetId: number; since: number } | null;
  /** Supports lending this tower their modifiers. */
  boostedBy: readonly number[];
}

export type Outcome = 'playing' | 'victory' | 'defeat';

/** The routes, in tile units from their breach to the Star Core, and the woken terrain. */
export interface World extends Ground {
  tick: number;
  nextId: number;
  readonly setup: CombatSetup;
  enemies: Enemy[];
  towers: Tower[];
  projectiles: Projectile[];
  zones: Zone[];
  /** The combat's own random stream (critical hits…), seeded: replays stay identical. */
  rng: Rng;
  /** Rank of each tower type (★1 when absent). */
  ranks: Map<string, Rank>;
  /** Hooks of resonances and relics (GDD §14.6). */
  triggers: TriggerBus;
  /** Modifiers, tower changes and counters hung by relics (GDD §14.6). */
  owned: OwnedEffects;
  /** Relics equipped for this combat. */
  relics: string[];
  /** Merid's constellation lines between towers (GDD §7.1), derived from the layout. */
  links: Link[];
  /** Towers of each school on the map, which set its resonance tier (GDD §4.5). */
  schoolCounts: Map<SchoolId, number>;
  /** Extra power the resonances give each status. */
  statusPower: Map<string, number>;
  /** Enemies with an aura this tick: the others read their modifiers from these few. */
  auraSources: Enemy[];
  avatar: Avatar;
  coreHp: number;
  glimmer: number;
  mana: number;
  /** Ticks before each spell can be cast again, by spell id. */
  spellCooldowns: Map<string, number>;
  /** The sigil's Rite is still to be invoked (GDD §5.2). */
  riteReady: boolean;
  /** Ticks before the avatar's ability can be used again (GDD §4.7). */
  abilityCooldown: number;
  /** Aléa's prophecy of the current wave (GDD §7.2). */
  prophecy: Prophecy | null;
  /** Fortune earned in this combat, for the Night (GDD §7.2). */
  fortune: number;
  /** Drawn at every wave: which school the turning towers take (GDD §7.2). */
  turn: number;
  /** Rarities of the reliquaries slain Carriers leave to the Night (GDD §4.8, §6). */
  found: string[];
  /** Kinds of enemy that came onto the sanctuary, for the Atlas (GDD §10). */
  met: string[];
  /** Spells' blessings on the towers, while they last (GDD §4.6). */
  blessings: Blessing[];
  /** Vials carried, by slot (GDD §8). */
  vials: string[];
  waves: WaveState;
  commands: Command[];
  /** Events of the last tick, for rendering and audio. */
  fx: FxEvent[];
  outcome: Outcome;
}

/** The avatar starts at the Star Core (GDD §4.7). */
export function createWorld(setup: CombatSetup, seed = setup.seed ?? 1): World {
  const ground = groundOf(setup);
  const core = corePosition(ground);
  const world: World = {
    tick: 0,
    nextId: 2,
    setup,
    ...ground,
    enemies: [],
    towers: [],
    projectiles: [],
    zones: [],
    rng: forkRng(seed, 'combat'),
    ranks: new Map(Object.entries(setup.ranks ?? {})),
    triggers: createTriggerBus(),
    owned: createOwnedEffects(),
    relics: [],
    links: [],
    schoolCounts: new Map(),
    statusPower: new Map(),
    auraSources: [],
    avatar: createAvatar(1, setup.avatar, core),
    coreHp: setup.coreStart ?? setup.rules.coreHp,
    glimmer: setup.rules.startingGlimmer,
    mana: setup.rules.mana.start,
    spellCooldowns: new Map(),
    riteReady: setup.rite !== undefined,
    abilityCooldown: 0,
    prophecy: null,
    fortune: 0,
    turn: 0,
    found: [],
    met: [],
    blessings: [],
    vials: [...(setup.vials?.carried ?? [])],
    waves: createWaveState(setup.rules),
    commands: [],
    fx: [],
    outcome: 'playing',
  };
  hangDeathTraits(world);
  hangTerrain(world);
  hangAugury(world);
  hangTurns(world);
  for (const relic of setup.relics ?? []) equipRelic(world, relic);
  placeTowers(world, setup.placed ?? []);
  return world;
}

export function queueCommand(world: World, command: Command): void {
  world.commands.push(command);
}

const COMMAND_HANDLERS: Handlers<Command, World> = {
  callWave: (_command, world) => {
    callNextWave(world);
  },
  build: (command, world) => {
    buildTower(world, command);
  },
  upgrade: (command, world) => {
    upgradeTower(world, command);
  },
  sell: (command, world) => {
    sellTower(world, command.towerId);
  },
  moveAvatar: (command, world) => {
    sendAvatar(world, command.tile);
  },
  castSpell: (command, world) => {
    castSpell(world, command);
  },
  invokeRite: (_command, world) => {
    invokeRite(world);
  },
  useAbility: (command, world) => {
    useAbility(world, command.at);
  },
  useVial: (command, world) => {
    useVial(world, command.slot);
  },
};

/** Spells, the Rite and the ability used during the pause take effect on resume (GDD §4.3). */
function waitsForResume(command: Command): boolean {
  return ['castSpell', 'invokeRite', 'useAbility'].includes(command.type);
}

function applyCommands(world: World): void {
  for (const command of world.commands) dispatch(COMMAND_HANDLERS, command, world);
  world.commands = [];
}

/**
 * Applies the queued commands without advancing time: during the active pause, building,
 * calling a wave or moving the avatar take effect at once, spells wait for the resume
 * (GDD §4.3). Its events replace those of the last tick.
 */
export function applyCommandsNow(world: World): void {
  world.fx = [];
  if (world.outcome !== 'playing') return;
  const waiting = world.commands.filter(waitsForResume);
  world.commands = world.commands.filter((command) => !waitsForResume(command));
  applyCommands(world);
  world.commands = waiting;
}

/** Advances the simulation by one tick. Time keeps counting once the combat is over. */
export function stepWorld(world: World): void {
  world.tick += 1;
  world.fx = [];
  if (world.outcome !== 'playing') return;
  applyCommands(world);
  // Enemies move first so towers aim at up-to-date positions and velocities.
  updateWaves(world);
  updateTraits(world);
  moveEnemies(world);
  updateLinks(world);
  resolveLeaks(world);
  updateTowers(world);
  updateAvatar(world);
  updateProjectiles(world);
  updateZones(world);
  tickStatuses(world);
  updateSpells(world);
  updateAbility(world);
  closeProphecy(world);
  world.enemies = world.enemies.filter((enemy) => enemy.alive);
  world.projectiles = world.projectiles.filter((projectile) => projectile.alive);
  world.zones = world.zones.filter((zone) => zone.ticksLeft > 0);
}
