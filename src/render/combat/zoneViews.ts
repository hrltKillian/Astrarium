import { Container, Graphics } from 'pixi.js';
import { magicColor } from '@/core/tokens';
import type { Zone } from '@/sim/systems/zones';
import { TILE_SIZE, toScreen } from '../layout';
import { createViewPool, type ViewPool } from './viewPool';

/**
 * Lasting zones on the ground (GDD §4.4: createZone): a disc of their school's colour that
 * breathes a little and fades out over its last half second.
 */
const FADE_TICKS = 30;

export function createZoneViews(layer: Container): ViewPool<Zone, Graphics, { timeMs: number }> {
  return createViewPool<Zone, Graphics, { timeMs: number }>({
    create(zone) {
      const color = magicColor(zone.school);
      const radius = zone.def.radius * TILE_SIZE;
      const view = new Graphics()
        .circle(0, 0, radius)
        .fill({ color, alpha: 0.16 })
        .circle(0, 0, radius)
        .stroke({ width: 1.5, color, alpha: 0.5 });
      const at = toScreen(zone.at);
      view.position.set(at.x, at.y);
      layer.addChild(view);
      return view;
    },
    update(view, zone, frame) {
      const breathing = 0.85 + 0.15 * Math.sin(frame.timeMs * 0.006 + zone.id);
      view.alpha = Math.min(1, zone.ticksLeft / FADE_TICKS) * breathing;
    },
    destroy: (view) => {
      view.destroy();
    },
  });
}
