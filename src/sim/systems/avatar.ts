import { TICK_RATE } from '@/core/fixedLoop';
import { findPath, type Walkable } from '@/core/gridPath';
import { distance, lerp, type Point } from '@/core/vec2';
import { fireAt } from '../archetypes/towers/shooter';
import { attackWhenReady } from '../cooldown';
import type { AvatarDef } from '../definitions';
import { isInsideGrid, tileCenter, tileKey, type Tile } from '../grid';
import { refreshTowerStats } from '../towerStats';
import type { World } from '../world';

/**
 * The avatar (GDD §4.7): sent with a right click, it walks around the towers (A*) and shoots
 * the first enemy in range on its own, weakly, with the same code as shooter towers.
 */
export interface Avatar {
  readonly id: number;
  readonly def: AvatarDef;
  position: Point;
  /** Position at the previous tick, for render interpolation. */
  previous: Point;
  /** Tiles per second, for the render to face its direction. */
  velocity: Point;
  /** Tile centres still to walk through. */
  route: Point[];
  cooldown: number;
  /** Towers within its aura, by id (GDD §4.7). */
  inAura: readonly number[];
}

export function createAvatar(id: number, def: AvatarDef, at: Point): Avatar {
  const still = { x: 0, y: 0 };
  return {
    id,
    def,
    position: at,
    previous: at,
    velocity: still,
    route: [],
    cooldown: 0,
    inAura: [],
  };
}

/** The aura is read about ten times a second (GDD §14.6), and the stats refreshed on a change. */
const AURA_EVERY = 6;

function updateAura(world: World): void {
  const { avatar } = world;
  const aura = avatar.def.aura;
  if (!aura || world.tick % AURA_EVERY !== 0) return;
  const inAura = world.towers
    .filter((tower) => distance(tower.position, avatar.position) <= aura.radius)
    .map((tower) => tower.id);
  if (inAura.join() === avatar.inAura.join()) return;
  avatar.inAura = inAura;
  refreshTowerStats(world);
}

function tileUnder(point: Point): Tile {
  return [Math.floor(point.x), Math.floor(point.y)];
}

function walkable(world: World): Walkable {
  const towers = new Set(world.towers.map((tower) => tileKey(tower.tile)));
  return (tile) => isInsideGrid(tile) && !towers.has(tileKey(tile));
}

/** Sends the avatar to a tile; refused when no way leads there. */
export function sendAvatar(world: World, tile: Tile): void {
  const path = findPath(tileUnder(world.avatar.position), tile, walkable(world));
  if (!path) {
    world.fx.push({ type: 'commandRejected', reason: 'combat.reject.unreachable' });
    return;
  }
  // The tile it stands on is skipped, so it never steps back to that tile's centre.
  const [, ...ahead] = path;
  world.avatar.route = (ahead.length > 0 ? ahead : path).map(tileCenter);
}

function walk(avatar: Avatar): void {
  let step = avatar.def.speed / TICK_RATE;
  for (let next = avatar.route[0]; next && step > 0; next = avatar.route[0]) {
    const gap = distance(avatar.position, next);
    if (gap > step) {
      avatar.position = lerp(avatar.position, next, step / gap);
      return;
    }
    avatar.position = next;
    avatar.route.shift();
    step -= gap;
  }
}

export function updateAvatar(world: World): void {
  const { avatar } = world;
  avatar.previous = avatar.position;
  walk(avatar);
  avatar.velocity = {
    x: (avatar.position.x - avatar.previous.x) * TICK_RATE,
    y: (avatar.position.y - avatar.previous.y) * TICK_RATE,
  };
  updateAura(world);
  attackWhenReady(avatar, avatar.def.cooldown, () =>
    fireAt(world, {
      id: avatar.id,
      position: avatar.position,
      range: avatar.def.range,
      onHit: avatar.def.onHit,
      projectile: avatar.def.projectile,
    }),
  );
}
