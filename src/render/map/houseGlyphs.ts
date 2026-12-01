import { Graphics } from 'pixi.js';
import type { Point } from '@/core/vec2';
import type { House } from '@/run/definitions';

/**
 * The glyphs of the four celestial Houses (GDD §5.2: the sigil), engraved under each star:
 * a crown, a serpent, a chalice and an eye. `size` is the glyph's half-width in pixels.
 */
type Glyph = (graphics: Graphics, at: Point, size: number) => void;

const GLYPHS: Readonly<Record<House, Glyph>> = {
  crown: (graphics, { x, y }, size) => {
    graphics.poly([
      x - size,
      y + size * 0.6,
      x - size,
      y - size * 0.4,
      x - size * 0.5,
      y + size * 0.1,
      x,
      y - size * 0.7,
      x + size * 0.5,
      y + size * 0.1,
      x + size,
      y - size * 0.4,
      x + size,
      y + size * 0.6,
    ]);
  },
  serpent: (graphics, { x, y }, size) => {
    graphics.moveTo(x - size, y + size * 0.5);
    graphics.bezierCurveTo(x - size * 0.2, y + size * 1.1, x - size * 0.2, y - size * 0.2, x, y);
    graphics.bezierCurveTo(
      x + size * 0.2,
      y + size * 0.2,
      x + size * 0.2,
      y - size * 1.1,
      x + size,
      y - size * 0.5,
    );
  },
  chalice: (graphics, { x, y }, size) => {
    graphics.moveTo(x - size, y - size * 0.7);
    graphics.quadraticCurveTo(x - size, y + size * 0.1, x, y + size * 0.1);
    graphics.quadraticCurveTo(x + size, y + size * 0.1, x + size, y - size * 0.7);
    graphics.moveTo(x, y + size * 0.1);
    graphics.lineTo(x, y + size * 0.6);
    graphics.moveTo(x - size * 0.5, y + size * 0.7);
    graphics.lineTo(x + size * 0.5, y + size * 0.7);
  },
  eye: (graphics, { x, y }, size) => {
    graphics.moveTo(x - size, y);
    graphics.quadraticCurveTo(x, y - size * 0.9, x + size, y);
    graphics.quadraticCurveTo(x, y + size * 0.9, x - size, y);
    graphics.circle(x, y, size * 0.28);
  },
};

export function drawHouseGlyph(
  graphics: Graphics,
  glyph: { house: House; at: Point },
  style: { size: number; color: number; alpha: number },
): void {
  GLYPHS[glyph.house](graphics, glyph.at, style.size);
  graphics.stroke({ width: 1.2, color: style.color, alpha: style.alpha });
}
