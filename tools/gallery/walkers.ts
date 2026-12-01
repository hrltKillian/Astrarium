import type { AnimatedSprite, Container } from 'pixi.js';
import { TILE_SIZE } from '@/render/layout';
import { pathLength, pointAlong, type Point } from './polyline';
import type { GallerySettings } from './settings';
import { prowlerSprite } from './sprites';

/** Prowlers walking the path in every direction (they are drawn facing left and mirrored to go right). */
export interface Walker {
  sprite: AnimatedSprite;
  distance: number;
}

const ENEMY_COUNT = 10;
/** Feet sit slightly below the tile centre so creatures stand on their tile. */
const ENEMY_FOOT = TILE_SIZE * 0.2;
/** Height of the body centre above the feet, before scaling: where projectiles hit. */
const BODY_HEIGHT = 20;

/** Spreads the creatures evenly along the whole path so every direction of travel is visible. */
export function spawnWalkers(
  layer: Container,
  points: readonly Point[],
  settings: GallerySettings,
): Walker[] {
  const gap = pathLength(points) / ENEMY_COUNT;
  return Array.from({ length: ENEMY_COUNT }, (_, index) => {
    const sprite = prowlerSprite(settings.seed + (index % 3), settings.animate);
    sprite.scale.set(settings.enemyScale);
    layer.addChild(sprite);
    return { sprite, distance: index * gap };
  });
}

export function hitPoint(walker: Walker, settings: GallerySettings): Point {
  return { x: walker.sprite.x, y: walker.sprite.y - BODY_HEIGHT * settings.enemyScale };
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
