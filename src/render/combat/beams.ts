import { Graphics } from 'pixi.js';
import { PALETTE, SCHOOL_COLORS } from '@/core/tokens';
import { lerp, type Point } from '@/core/vec2';
import { beamRamp } from '@/sim/archetypes/towers/beam';
import type { World } from '@/sim/world';
import { toScreen } from '../layout';

/**
 * Rays of the beam archetype (GDD §4.4): drawn every frame from the tower's light to the enemy
 * it holds, wider and brighter as its damage ramps up.
 */
/** Where a ray meets a creature: above its ground point, at the height of its body. */
const BODY_HEIGHT = 14;

export interface Beams {
  view: Graphics;
  update(
    world: World,
    frame: { alpha: number; muzzleOf: (id: number, tile: Point) => Point },
  ): void;
}

export function createBeams(): Beams {
  const view = new Graphics();
  view.blendMode = 'add';
  return {
    view,
    update(world, frame) {
      view.clear();
      for (const tower of world.towers) {
        const focus = tower.focus;
        const target = focus && world.enemies.find((enemy) => enemy.id === focus.targetId);
        if (!target?.alive || tower.def.archetype !== 'beam') continue;
        const from = frame.muzzleOf(tower.id, tower.position);
        const to = toScreen(lerp(target.previous, target.position, frame.alpha));
        const ramp = beamRamp(tower, world.tick);
        const color = SCHOOL_COLORS[tower.def.school];
        view.moveTo(from.x, from.y).lineTo(to.x, to.y - BODY_HEIGHT);
        view.stroke({ width: 2 + ramp * 1.5, color, alpha: 0.55 });
        view.moveTo(from.x, from.y).lineTo(to.x, to.y - BODY_HEIGHT);
        view.stroke({ width: 1, color: PALETTE.starlight, alpha: 0.9 });
      }
    },
  };
}
