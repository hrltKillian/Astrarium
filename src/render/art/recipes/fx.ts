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

const FLAME_FRAME = { width: 24, height: 40, anchorX: 12, anchorY: 38 } as const;

export interface FlameLook {
  phase: number;
  color: number;
}

/** One frame of a crackling flame: the tip sways and the tongue stretches over the loop. */
export const flameFrame = defineVisual<FlameLook>({
  id: 'fx/flame',
  frame: FLAME_FRAME,
  draw(ctx, look) {
    const sway = Math.sin(look.phase * TAU);
    const flutter = Math.sin(look.phase * 2 * TAU + 1);
    drawFlame(ctx, {
      x: FLAME_FRAME.anchorX,
      baseY: FLAME_FRAME.anchorY,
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
const STAIN_FRAME = { width: 96, height: 48, anchorX: 48, anchorY: 24 } as const;
/** Keeps the stain's soft edge inside its frame. */
const STAIN_MARGIN = 2;

export const inkStain = defineVisual<null>({
  id: 'fx/ink_stain',
  frame: STAIN_FRAME,
  draw(ctx) {
    paintStain(ctx, {
      x: STAIN_FRAME.anchorX,
      y: STAIN_FRAME.anchorY,
      rx: STAIN_FRAME.width / 2 - STAIN_MARGIN,
      ry: STAIN_FRAME.height / 2 - STAIN_MARGIN,
      color: PALETTE.ink,
    });
  },
});
