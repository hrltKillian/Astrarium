import { createRng, nextFloat } from '@/core/rng';
import type { Point, Rect } from '@/core/vec2';

/**
 * Voronoi tessellation used to cut stained glass into irregular panes (GDD §14.10).
 * Each cell is the bounding rectangle clipped by the bisector half-planes of every other site:
 * O(n²) but n stays small (a few dozen panes), and it needs no dependency.
 */
function rectPolygon(bounds: Rect): Point[] {
  const { x, y, width, height } = bounds;
  return [
    { x, y },
    { x: x + width, y },
    { x: x + width, y: y + height },
    { x, y: y + height },
  ];
}

/** Keeps the part of a convex polygon that is closer to `site` than to `other`. */
function clipToSite(polygon: readonly Point[], site: Point, other: Point): Point[] {
  const normal = { x: other.x - site.x, y: other.y - site.y };
  const middle = { x: (site.x + other.x) / 2, y: (site.y + other.y) / 2 };
  const side = (p: Point): number => (p.x - middle.x) * normal.x + (p.y - middle.y) * normal.y;
  const kept: Point[] = [];
  polygon.forEach((from, index) => {
    const to = polygon[(index + 1) % polygon.length] ?? from;
    const fromSide = side(from);
    const toSide = side(to);
    if (fromSide <= 0) kept.push(from);
    if (fromSide * toSide < 0) {
      const t = fromSide / (fromSide - toSide);
      kept.push({ x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t });
    }
  });
  return kept;
}

export function voronoiCells(sites: readonly Point[], bounds: Rect): Point[][] {
  return sites.map((site) =>
    sites.reduce<Point[]>(
      (cell, other) => (other === site ? cell : clipToSite(cell, site, other)),
      rectPolygon(bounds),
    ),
  );
}

/** Evenly spread but irregular sites: one per grid cell, jittered from a seed. */
export function jitteredSites(
  bounds: Rect,
  grid: { columns: number; rows: number; seed: number },
): Point[] {
  const rng = createRng(grid.seed);
  const cellWidth = bounds.width / grid.columns;
  const cellHeight = bounds.height / grid.rows;
  return Array.from({ length: grid.columns * grid.rows }, (_, index) => ({
    x: bounds.x + ((index % grid.columns) + 0.15 + nextFloat(rng) * 0.7) * cellWidth,
    y: bounds.y + (Math.floor(index / grid.columns) + 0.15 + nextFloat(rng) * 0.7) * cellHeight,
  }));
}
