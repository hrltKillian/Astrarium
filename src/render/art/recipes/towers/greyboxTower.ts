import { PALETTE, SCHOOL_COLORS, toCssHex, type SchoolId } from '@/core/tokens';
import { engrave, fillPath, rectPath, shadeVolume } from '../../artKit';
import { closedPath } from '../../geometry';
import { defineTowerVisual, PLINTH_TOP, TOWER_FRAME, type TowerVisual } from '../../towerFrame';

/**
 * Grey-box tower for the P1 combat: an engraved obelisk carrying its school's light, on the
 * shared plinth. Each tower gets its real recipe during content production (P7).
 */
const OBELISK = { x: TOWER_FRAME.anchorX, base: PLINTH_TOP, top: 44, halfBase: 11, halfTop: 6 };
const LIGHT = { x: OBELISK.x, y: OBELISK.top - 6 };

function obeliskPath(): Path2D {
  const { x, base, top, halfBase, halfTop } = OBELISK;
  return closedPath([
    { x: x - halfBase, y: base },
    { x: x - halfTop, y: top },
    { x: x + halfTop, y: top },
    { x: x + halfBase, y: base },
  ]);
}

function capPath(): Path2D {
  const { x, y } = LIGHT;
  return closedPath([
    { x, y: y - 7 },
    { x: x + 6, y },
    { x, y: y + 7 },
    { x: x - 6, y },
  ]);
}

export function greyboxTower(id: string, school: SchoolId): TowerVisual {
  return defineTowerVisual({
    id,
    school,
    lights: () => [{ center: LIGHT, glowRadius: 16 }],
    paintBody(ctx, _look, metal) {
      const body = obeliskPath();
      const height = OBELISK.base - OBELISK.top;
      fillPath(ctx, body, toCssHex(PALETTE.vellum));
      shadeVolume(ctx, body, {
        lit: rectPath(OBELISK.x - OBELISK.halfBase - 1, OBELISK.top, {
          width: OBELISK.halfBase,
          height,
        }),
        shadow: rectPath(OBELISK.x + 2, OBELISK.top, { width: OBELISK.halfBase, height }),
        metal: metal.color,
      });
      engrave(ctx, body, { ...metal, width: 1 });
      const cap = capPath();
      fillPath(ctx, cap, toCssHex(SCHOOL_COLORS[school], 0.55));
      engrave(ctx, cap, { ...metal, width: 0.8 });
    },
  });
}
