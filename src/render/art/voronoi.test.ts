import { describe, expect, it } from 'vitest';
import type { Point } from '@/core/vec2';
import { jitteredSites, voronoiCells } from './voronoi';

const BOUNDS = { x: 0, y: 0, width: 100, height: 60 };

function area(polygon: readonly Point[]): number {
  const twice = polygon.reduce((sum, p, i) => {
    const q = polygon[(i + 1) % polygon.length] ?? p;
    return sum + p.x * q.y - q.x * p.y;
  }, 0);
  return Math.abs(twice) / 2;
}

function contains(polygon: readonly Point[], point: Point): boolean {
  return polygon.every((p, i) => {
    const q = polygon[(i + 1) % polygon.length] ?? p;
    return (q.x - p.x) * (point.y - p.y) - (q.y - p.y) * (point.x - p.x) >= 0;
  });
}

describe('voronoiCells', () => {
  const sites = jitteredSites(BOUNDS, { columns: 5, rows: 3, seed: 4 });
  const cells = voronoiCells(sites, BOUNDS);

  it('gives one cell per site, containing its site', () => {
    expect(cells).toHaveLength(sites.length);
    cells.forEach((cell, i) => {
      const site = sites[i];
      if (!site) throw new Error('missing site');
      expect(contains(cell, site)).toBe(true);
    });
  });

  it('tiles the bounds exactly, without overlap', () => {
    const total = cells.reduce((sum, cell) => sum + area(cell), 0);
    expect(total).toBeCloseTo(BOUNDS.width * BOUNDS.height, 6);
  });

  it('places jittered sites inside the bounds, deterministically', () => {
    for (const site of sites) {
      expect(site.x).toBeGreaterThan(0);
      expect(site.x).toBeLessThan(100);
      expect(site.y).toBeGreaterThan(0);
      expect(site.y).toBeLessThan(60);
    }
    expect(jitteredSites(BOUNDS, { columns: 5, rows: 3, seed: 4 })).toEqual(sites);
  });
});
