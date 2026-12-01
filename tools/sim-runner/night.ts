import { RUN_COMBAT, RUN_SETUP } from '@/content/run';
import type { Star } from '@/run/constellation';
import { combatFor } from '@/run/combatSetup';
import { openReliquary } from '@/run/reliquaries';
import { settleCombat } from '@/run/rewards';
import { reachableStars, startRun, travel, type RunState } from '@/run/runState';
import { canTake, choicesAt, isVisit, leave, take } from '@/run/visits';
import type { Tile } from '@/sim/grid';
import { MAX_TICKS } from '@/sim/headless';
import { buildRefusal, placedTowers } from '@/sim/systems/building';
import { upgradeRefusal } from '@/sim/towerProgress';
import { abilityRefusal } from '@/sim/systems/ability';
import { distanceToCore } from '@/sim/systems/movement';
import { createWorld, queueCommand, stepWorld, type World } from '@/sim/world';

/**
 * A whole Night played without rendering (GDD §14.12, §15: act 1 from end to end), by a plain
 * autopilot: it takes the first star within reach, the first choice it can afford, the first
 * offer of each reliquary; in combat it builds along the act 1 trail, then upgrades, and uses
 * the avatar's ability on the Hollow nearest the Star Core whenever it is ready. The report
 * says how the Astromancer played (GDD §15, P4: two clearly different styles).
 */
export interface NightReport {
  outcome: RunState['outcome'];
  stars: string[];
  coreHp: number;
  corruption: number;
  /** Most constellation lines held at the end of a combat (Merid). */
  links: number;
  /** Prophecies fulfilled (Aléa). */
  prophecies: number;
  fortune: number;
  abilities: number;
}

type Tally = Pick<NightReport, 'links' | 'prophecies' | 'abilities'>;

/**
 * Tiles of the act 1 trail, nearest the Star Core first: there the path and the crows' flight
 * meet, so every tower sees every Hollow.
 */
const TILES: readonly Tile[] = [
  [4, 8],
  [6, 7],
  [3, 10],
  [6, 10],
  [9, 7],
  [10, 5],
  [12, 9],
  [7, 5],
  [12, 6],
  [15, 4],
  [17, 5],
  [20, 7],
  [2, 8],
  [14, 10],
  [20, 10],
  [17, 3],
];

/** Towers it builds before it starts upgrading them. */
const FIRST_TOWERS = 6;
const THINK_EVERY = 30;

/**
 * Builds the next tower of the Grimoire on the next free tile; once it has a few, upgrades the
 * least grown first, and builds again when nothing is left to grow.
 */
function build(world: World): void {
  const types = Object.keys(world.setup.towers);
  const tower = types[world.towers.length % types.length] ?? '';
  const tile = TILES.find(
    (candidate) => buildRefusal(world, { tower, tile: candidate }) === undefined,
  );
  if (tile) queueCommand(world, { type: 'build', tower, tile });
}

function upgrade(world: World): boolean {
  const growing = [...world.towers].sort((a, b) => a.level - b.level);
  for (const candidate of growing) {
    const request = {
      towerId: candidate.id,
      branch: candidate.level === 3 ? ('A' as const) : undefined,
    };
    if (upgradeRefusal(world, request) === undefined) {
      queueCommand(world, { type: 'upgrade', ...request });
      return true;
    }
  }
  return false;
}

function think(world: World): void {
  const grown = world.towers.every((tower) => tower.branch !== null);
  if (world.towers.length < FIRST_TOWERS || grown) build(world);
  else upgrade(world);
}

/** The ability, whenever ready, on the Hollow nearest the Star Core. */
function strike(world: World): void {
  if (abilityRefusal(world) !== undefined) return;
  const target = [...world.enemies]
    .filter((enemy) => enemy.alive)
    .sort((a, b) => distanceToCore(world, a) - distanceToCore(world, b))[0];
  if (target) queueCommand(world, { type: 'useAbility', at: target.position });
}

function tallied(world: World, tally: Tally): void {
  for (const event of world.fx) {
    if (event.type === 'prophecy' && event.fulfilled) tally.prophecies += 1;
    if (event.type === 'ability' || event.type === 'dice') tally.abilities += 1;
  }
}

function fight(run: RunState, star: Star, tally: Tally): void {
  const world = createWorld(combatFor(RUN_COMBAT, run, star), run.seed);
  while (world.outcome === 'playing' && world.tick < MAX_TICKS) {
    if (world.tick % THINK_EVERY === 0) {
      think(world);
      strike(world);
    }
    stepWorld(world);
    tallied(world, tally);
  }
  tally.links = Math.max(tally.links, world.links.length);
  settleCombat(run, star, {
    won: world.outcome === 'victory',
    fortune: world.fortune,
    found: world.found,
    vials: world.vials,
    coreHp: world.coreHp,
    towers: placedTowers(world),
    glimmer: world.glimmer,
  });
}

function visit(run: RunState, star: Star): void {
  const choice = choicesAt(run, star).find((candidate) => canTake(run, candidate));
  if (choice) take(run, star, choice.id);
  if (!run.resolved) leave(run);
}

export function playNight(seed: number, character?: string): NightReport {
  const run = startRun(RUN_SETUP, seed, character);
  const stars: string[] = [];
  const tally: Tally = { links: 0, prophecies: 0, abilities: 0 };
  for (
    let star = reachableStars(run)[0];
    star && run.outcome === 'playing';
    star = reachableStars(run)[0]
  ) {
    travel(run, star.id);
    stars.push(star.kind);
    if (isVisit(star)) visit(run, star);
    else fight(run, star, tally);
    while (run.reliquaries.length > 0) openReliquary(run, 0);
  }
  const { outcome, coreHp, corruption, fortune } = run;
  return { outcome, stars, coreHp, corruption, fortune, ...tally };
}
