import { pathLength } from '@/core/polyline';
import type { Point } from '@/core/vec2';
import type { CombatSetup, EnemyStat, TowerStat } from './definitions';
import type { TerrainEffect } from './sanctuaryDefinitions';
import { isInsideGrid, pathTileKeys, tileCenter, tileKey, type Tile } from './grid';
import type { Modifier } from './stats';
import { addHook } from './triggers';
import type { Enemy, Tower, World } from './world';

/**
 * The sanctuary's ground (GDD §4.1, §5.2): the enemy routes, from the main breach and from any
 * second breach an influence opened, and the effects the influences woke tile by tile. Built
 * when a combat starts; the Ink Shepherd may still open a breach or spread ink during it.
 * The systems ask it what lies under a tower or an enemy.
 */
export interface Route {
  readonly points: readonly Point[];
  readonly length: number;
}

export interface Ground {
  /** The main path first. */
  routes: readonly [Route, ...Route[]];
  /** Tiles covered by a route, where nothing can be built. */
  pathKeys: Set<string>;
  /** Woken effects by tile key. */
  terrain: Map<string, readonly TerrainEffect[]>;
}

function routeOf(corners: readonly Tile[]): Route {
  const points = corners.map(tileCenter);
  return { points, length: pathLength(points) };
}

function effectsByTile(setup: CombatSetup): Map<string, TerrainEffect[]> {
  const byTile = new Map<string, TerrainEffect[]>();
  for (const { tiles, effect } of setup.terrain ?? []) {
    if (effect.breach) continue;
    for (const tile of tiles) {
      const key = tileKey(tile);
      byTile.set(key, [...(byTile.get(key) ?? []), effect]);
    }
  }
  return byTile;
}

export function groundOf(setup: CombatSetup): Ground {
  const breaches = (setup.terrain ?? []).filter(({ effect }) => effect.breach);
  const corners = [setup.sanctuary.path, ...breaches.map(({ tiles }) => tiles)];
  return {
    routes: [routeOf(setup.sanctuary.path), ...breaches.map(({ tiles }) => routeOf(tiles))],
    pathKeys: new Set(corners.flatMap((path) => [...pathTileKeys(path)])),
    terrain: effectsByTile(setup),
  };
}

/** Where the routes end. */
export function corePosition(world: Pick<World, 'routes'>): Point {
  return world.routes[0].points.at(-1) ?? { x: 0, y: 0 };
}

/** The route an enemy walks (the main one when the index is unknown). */
export function routeAt(world: World, index: number): Route {
  return world.routes[index] ?? world.routes[0];
}

const NOTHING: readonly TerrainEffect[] = [];

export function terrainAt(world: World, tile: Tile): readonly TerrainEffect[] {
  return world.terrain.get(tileKey(tile)) ?? NOTHING;
}

function tileUnder(point: Point): Tile {
  return [Math.floor(point.x), Math.floor(point.y)];
}

export function isBuildable(world: World, tile: Tile): boolean {
  if (!isInsideGrid(tile) || world.pathKeys.has(tileKey(tile))) return false;
  return !terrainAt(world, tile).some((effect) => effect.blocked);
}

/** Silenced by a saboteur, or standing where nothing can stand any more (GDD §4.8, §5.2). */
export function outOfService(world: World, tower: Tower): boolean {
  return tower.disabled > 0 || !isBuildable(world, tower.tile);
}

export function terrainTowerModifiers(world: World, tile: Tile): Modifier<TowerStat>[] {
  return terrainAt(world, tile).flatMap((effect) => effect.towerModifiers ?? []);
}

export function terrainEnemyModifiers(world: World, enemy: Enemy): Modifier<EnemyStat>[] {
  if (world.terrain.size === 0) return [];
  return terrainAt(world, tileUnder(enemy.position)).flatMap(
    (effect) => effect.enemyModifiers ?? [],
  );
}

export function rankBonus(world: World, tile: Tile): number {
  return terrainAt(world, tile).reduce((sum, effect) => sum + (effect.rankBonus ?? 0), 0);
}

/** Wells of Glimmer pay for each death on their tiles. */
export function hangTerrain(world: World): void {
  addHook(world, {
    owner: 'terrain',
    on: 'enemyKilled',
    priority: 0,
    handle: (current, { enemy }) => {
      const tile = tileUnder(enemy.position);
      current.glimmer += terrainAt(current, tile).reduce(
        (sum, effect) => sum + (effect.killGlimmer ?? 0),
        0,
      );
    },
  });
}

/** A new route from a dormant second breach of the sanctuary not opened yet (the Ink Shepherd). */
export function openBreach(world: World): number | undefined {
  const opened = new Set(world.routes.map((route) => JSON.stringify(route.points)));
  const corners = (world.setup.sanctuary.dormant?.secondary_breach ?? []).find(
    (slot) => !opened.has(JSON.stringify(slot.map(tileCenter))),
  );
  if (!corners) return undefined;
  world.routes = [...world.routes, routeOf(corners)];
  for (const key of pathTileKeys(corners)) world.pathKeys.add(key);
  return world.routes.length - 1;
}

const INK: TerrainEffect = { blocked: true };

/** Tiles around a point become ink: nothing can be built there, towers there go silent. */
export function spreadInk(world: World, tiles: readonly Tile[]): void {
  for (const tile of tiles) {
    const key = tileKey(tile);
    world.terrain.set(key, [...(world.terrain.get(key) ?? []), INK]);
  }
}
