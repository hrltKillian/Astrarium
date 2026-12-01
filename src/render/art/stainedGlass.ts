import { createRng, pick } from '@/core/rng';
import { PALETTE, toCssHex } from '@/core/tokens';
import { engrave, fillPath, glow } from './artKit';
import { TAU, type Point } from './geometry';
import type { Ctx2D } from './visual';

/** Stained glass, reserved for sacred moments and third-rank towers (GDD §11). */
export interface RosetteSpec {
  center: Point;
  radius: number;
  seed: number;
  colors: readonly number[];
  /** Glass opacity; kept low behind characters so they stay readable. */
  opacity: number;
}

const HUB = 0.24;
const RINGS = [
  { inner: HUB, outer: 0.58, cells: 8 },
  { inner: 0.58, outer: 0.86, cells: 16 },
  { inner: 0.86, outer: 1, cells: 24 },
] as const;

interface Sector {
  inner: number;
  outer: number;
  start: number;
  end: number;
}

function sectorPath(center: Point, sector: Sector): Path2D {
  const path = new Path2D();
  path.arc(center.x, center.y, sector.outer, sector.start, sector.end);
  path.arc(center.x, center.y, sector.inner, sector.end, sector.start, true);
  path.closePath();
  return path;
}

/** A pane of coloured glass held by a lead came. */
function paintPane(ctx: Ctx2D, path: Path2D, tint: { color: number; opacity: number }): void {
  fillPath(ctx, path, toCssHex(tint.color, tint.opacity));
  ctx.save();
  ctx.strokeStyle = toCssHex(PALETTE.ink, 0.95);
  ctx.lineWidth = 1.3;
  ctx.stroke(path);
  ctx.restore();
}

export function drawRosette(ctx: Ctx2D, spec: RosetteSpec): void {
  const rng = createRng(spec.seed);
  const { center, radius } = spec;
  for (const ring of RINGS) {
    for (let i = 0; i < ring.cells; i++) {
      const sector = {
        inner: ring.inner * radius,
        outer: ring.outer * radius,
        start: (i / ring.cells) * TAU,
        end: ((i + 1) / ring.cells) * TAU,
      };
      paintPane(ctx, sectorPath(center, sector), {
        color: pick(rng, spec.colors),
        opacity: spec.opacity,
      });
    }
  }
  const hub = new Path2D();
  hub.arc(center.x, center.y, HUB * radius, 0, TAU);
  paintPane(ctx, hub, { color: PALETTE.starlight, opacity: spec.opacity });
  glow(ctx, {
    ...center,
    radius: radius * 0.95,
    color: PALETTE.starlight,
    intensity: spec.opacity * 0.35,
  });
  const rim = new Path2D();
  rim.arc(center.x, center.y, radius, 0, TAU);
  engrave(ctx, rim, { color: PALETTE.gold, width: 1.4 });
}
