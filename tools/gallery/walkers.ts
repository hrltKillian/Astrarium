import type { Container } from 'pixi.js';
import { pathLength, pointAlong } from '@/core/polyline';
import type { Point } from '@/core/vec2';
import { prowler } from '@/render/art/recipes/enemies/prowler';
import { createCreatureView, type CreatureView } from '@/render/creatureView';
import { CREATURE_FOOT, standAt, TILE_SIZE } from '@/render/layout';
import type { GallerySettings } from './settings';

/** Demo walkers following the path (the real movement comes with the P1 simulation). */
export interface Walker {
  creature: CreatureView;
  travelled: number;
  /** Current velocity in px per ms, used for lead aiming. */
  velocity: Point;
}

/** Lone creatures and tight packs, to compare how the ink trail builds up. */
const PACK_SIZES = [1, 5, 1, 8, 2] as const;
const PACK_SPACING = 0.45 * TILE_SIZE;

export function spawnWalkers(
  layer: Container,
  points: readonly Point[],
  settings: GallerySettings,
): Walker[] {
  const packGap = pathLength(points) / PACK_SIZES.length;
  return PACK_SIZES.flatMap((size, pack) =>
    Array.from({ length: size }, (_, member) => {
      const seed = settings.seed + ((pack + member) % 3);
      const creature = createCreatureView(prowler, { seed, scale: settings.enemyScale });
      if (settings.animate) creature.view.play();
      layer.addChild(creature.view);
      return {
        creature,
        travelled: pack * packGap + member * PACK_SPACING,
        velocity: { x: 0, y: 0 },
      };
    }),
  );
}

export function hitPoint(walker: Walker): Point {
  const { view, hitHeight } = walker.creature;
  return { x: view.x, y: view.y - hitHeight };
}

export function createWalk(
  points: readonly Point[],
  walkers: readonly Walker[],
  settings: GallerySettings,
) {
  const total = pathLength(points);
  const speed = (settings.enemySpeed * TILE_SIZE) / 1000;
  return (deltaMs: number): void => {
    for (const walker of walkers) {
      walker.travelled = (walker.travelled + speed * deltaMs) % total;
      const { point, direction } = pointAlong(points, walker.travelled);
      standAt(walker.creature.view, { x: point.x, y: point.y + CREATURE_FOOT });
      walker.creature.face(direction.x);
      walker.velocity = { x: direction.x * speed, y: direction.y * speed };
    }
  };
}
