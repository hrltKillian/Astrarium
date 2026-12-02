import { describe, expect, it } from 'vitest';
import {
  fitTransform,
  HUD_ZONES,
  LOGICAL_HEIGHT,
  LOGICAL_WIDTH,
  MAP_AREA,
  tileCenter,
  toSimulation,
} from './layout';
import { tileUnder } from '@/sim/grid';

describe('layout', () => {
  it('keeps the map inside the stage and clear of the HUD', () => {
    expect(MAP_AREA.y).toBeGreaterThanOrEqual(HUD_ZONES.top.height);
    expect(MAP_AREA.y + MAP_AREA.height).toBeLessThanOrEqual(HUD_ZONES.bottom.y);
    expect(MAP_AREA.x + MAP_AREA.width).toBeLessThanOrEqual(HUD_ZONES.right.x);
  });

  it('places tile centres on the grid', () => {
    expect(tileCenter(0, 0)).toEqual({ x: MAP_AREA.x + 32, y: MAP_AREA.y + 32 });
  });

  it('finds the tile under a screen point', () => {
    expect(tileUnder(toSimulation(tileCenter(5, 3)))).toEqual([5, 3]);
  });

  it('fits the stage at scale 1 on a 1080p screen', () => {
    expect(fitTransform({ width: LOGICAL_WIDTH, height: LOGICAL_HEIGHT })).toEqual({
      scale: 1,
      x: 0,
      y: 0,
    });
  });

  it('letterboxes a wider screen horizontally', () => {
    const fit = fitTransform({ width: 2560, height: 1080 });
    expect(fit.scale).toBe(1);
    expect(fit.x).toBe(320);
    expect(fit.y).toBe(0);
  });
});
