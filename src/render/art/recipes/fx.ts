import { PALETTE } from '@/core/tokens';
import { glow } from '../artKit';
import { TAU } from '../geometry';
import { paintStain } from '../inkCreature';
import { drawFlame } from '../motifs';
import { defineVisual } from '../visual';

/** Effect textures shared by every tower and creature (DRY): animated flames, light halo, ink stain. */
export const FLAME_FRAME_COUNT = 6;
/** Height of the canonical flame; runtime flames are scaled from it. */
export const FLAME_HEIGHT = 30;

export interface FlameLook {
  phase: number;
  color: number;
}

/** One frame of a crackling flame: the tip sways and the tongue stretches over the loop. */
export const flameFrame = defineVisual<FlameLook>({
  id: 'fx/flame',
  frame: { width: 24, height: 40, anchorX: 12, anchorY: 38 },
  draw(ctx, look) {
    const sway = Math.sin(look.phase * TAU);
    const flutter = Math.sin(look.phase * 2 * TAU + 1);
    drawFlame(ctx, {
      x: 12,
      baseY: 38,
      width: 6 * (1 - 0.08 * flutter),
      height: FLAME_HEIGHT * (1 + 0.1 * flutter),
      color: look.color,
      lean: sway * 2,
      halo: 0,
    });
  },
});

export const GLOW_SIZE = 64;

/** Soft disc of light in warm white, tinted at runtime with each school colour. */
export const glowDisc = defineVisual<null>({
  id: 'fx/glow',
  frame: { width: GLOW_SIZE, height: GLOW_SIZE, anchorX: GLOW_SIZE / 2, anchorY: GLOW_SIZE / 2 },
  draw(ctx) {
    const center = GLOW_SIZE / 2;
    glow(ctx, { x: center, y: center, radius: center, color: PALETTE.starlight, intensity: 1 });
  },
});

/**
 * Ink left behind by the Hollow. Each stamp is faint, so the trail builds up where many
 * creatures pass, and fades as the map heals.
 */
export const inkStain = defineVisual<null>({
  id: 'fx/ink_stain',
  frame: { width: 96, height: 48, anchorX: 48, anchorY: 24 },
  draw(ctx) {
    paintStain(ctx, { x: 48, y: 24, rx: 46, ry: 22, color: PALETTE.ink });
  },
});
