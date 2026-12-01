import type { AnimatedSprite, Container } from 'pixi.js';
import { PROWLER_HIT_HEIGHT } from '@/render/art/recipes/enemies/prowler';
import { TILE_SIZE } from '@/render/layout';
import { pathLength, pointAlong, type Point } from '@/render/polyline';
import type { GallerySettings } from './settings';
import { prowlerSprite } from './sprites';

/** Prowlers walking the path in every direction (they are drawn facing left and mirrored to go right). */
export interface Walker {
  sprite: AnimatedSprite;
  distance: number;
}

/** Lone creatures and tight packs, to compare how the ink trail builds up. */
const PACK_SIZES = [1, 5, 1, 8, 2] as const;
const PACK_SPACING = 0.45 * TILE_SIZE;
/** Creatures stand slightly below the tile centre so they sit on the path. */
const ENEMY_FOOT = TILE_SIZE * 0.2;

export function spawnWalkers(
  layer: Container,
  points: readonly Point[],
  settings: GallerySettings,
): Walker[] {
  const packGap = pathLength(points) / PACK_SIZES.length;
  return PACK_SIZES.flatMap((size, pack) =>
    Array.from({ length: size }, (_, member) => {
      const sprite = prowlerSprite(settings.seed + ((pack + member) % 3), settings.animate);
      sprite.scale.set(settings.enemyScale);
      layer.addChild(sprite);
      return { sprite, distance: pack * packGap + member * PACK_SPACING };
    }),
  );
}

export function hitPoint(walker: Walker, settings: GallerySettings): Point {
  return { x: walker.sprite.x, y: walker.sprite.y - PROWLER_HIT_HEIGHT * settings.enemyScale };
}

/** Moves every walker along the path; vertical moves keep the last horizontal facing. */
export function createWalk(
  points: readonly Point[],
  walkers: readonly Walker[],
  settings: GallerySettings,
) {
  const total = pathLength(points);
  return (deltaMs: number): void => {
    const advance = (settings.enemySpeed * TILE_SIZE * deltaMs) / 1000;
    for (const walker of walkers) {
      walker.distance = (walker.distance + advance) % total;
      const { point, direction } = pointAlong(points, walker.distance);
      walker.sprite.position.set(point.x, point.y + ENEMY_FOOT);
      if (direction.x !== 0)
        walker.sprite.scale.x = (direction.x > 0 ? -1 : 1) * settings.enemyScale;
      walker.sprite.zIndex = walker.sprite.y;
    }
  };
}
