import { PALETTE, toCssHex, type SchoolId } from '@/core/tokens';
import { engrave, ellipsePath, fillPath, rectPath, shadeVolume } from './artKit';
import type { Point } from '@/core/vec2';
import {
  createMetal,
  drawRankHalo,
  drawRankStars,
  type HaloLayout,
  type Metal,
  type RankDecor,
} from './towerRank';
import { defineVisual, type Ctx2D, type VisualFrame, type VisualRecipe } from './visual';

/**
 * Parts shared by every tower (DRY): plinth, rank halo and rank stars.
 * A tower recipe only paints its own body on top (GDD §4.4, §11).
 */
export const TOWER_STAGES = ['level1', 'level2', 'level3', 'branchA', 'branchB'] as const;
export type TowerStage = (typeof TOWER_STAGES)[number];
export const RANKS = [1, 2, 3] as const;
export type Rank = (typeof RANKS)[number];

export interface TowerLook {
  stage: TowerStage;
  rank: Rank;
  seed: number;
}

export const TOWER_FRAME: VisualFrame = { width: 96, height: 128, anchorX: 48, anchorY: 120 };
/** Height at which every tower body stands. */
export const PLINTH_TOP = 104;

const PLINTH_X = TOWER_FRAME.anchorX;
const HALO_LAYOUT: HaloLayout = {
  frame: TOWER_FRAME,
  ring: { center: { x: PLINTH_X, y: 56 }, radius: 36 },
  emblem: { x: 8, y: 2, width: 80, height: 102 },
};
const TIER_BY_STAGE: Readonly<Record<TowerStage, number>> = {
  level1: 1,
  level2: 2,
  level3: 3,
  branchA: 4,
  branchB: 4,
};

/** Ornament richness: 1 to 3 for levels, 4 once a branch is chosen. */
export function ornamentTier(stage: TowerStage): number {
  return TIER_BY_STAGE[stage];
}

interface Slab {
  topY: number;
  height: number;
  rx: number;
  ry: number;
}

/** Top slab of the plinth (the one the body stands on and the rank stars sit on), by plinth size. */
const SINGLE_TOP: Slab = { topY: PLINTH_TOP, height: 10, rx: 24, ry: 6 };
const DOUBLE_TOP: Slab = { ...SINGLE_TOP, height: 6 };
interface Plinth {
  slabs: readonly Slab[];
  top: Slab;
}

const SINGLE_PLINTH: Plinth = { slabs: [SINGLE_TOP], top: SINGLE_TOP };
const DOUBLE_PLINTH: Plinth = {
  slabs: [{ topY: 110, height: 4, rx: 30, ry: 6 }, DOUBLE_TOP],
  top: DOUBLE_TOP,
};

function slabFront(slab: Slab): Path2D {
  const front = new Path2D();
  front.moveTo(PLINTH_X - slab.rx, slab.topY);
  front.lineTo(PLINTH_X - slab.rx, slab.topY + slab.height);
  front.ellipse(PLINTH_X, slab.topY + slab.height, slab.rx, slab.ry, 0, Math.PI, 0, true);
  front.lineTo(PLINTH_X + slab.rx, slab.topY);
  front.ellipse(PLINTH_X, slab.topY, slab.rx, slab.ry, 0, 0, Math.PI);
  front.closePath();
  return front;
}

function drawSlab(ctx: Ctx2D, slab: Slab, metal: Metal): void {
  const front = slabFront(slab);
  const top = ellipsePath({ x: PLINTH_X, y: slab.topY, rx: slab.rx, ry: slab.ry });
  const sides = { width: 40, height: 40 };
  fillPath(ctx, front, toCssHex(PALETTE.vellum));
  shadeVolume(ctx, front, {
    lit: rectPath(PLINTH_X - slab.rx - 1, slab.topY - 10, { ...sides, width: slab.rx * 0.7 }),
    shadow: rectPath(PLINTH_X + slab.rx * 0.15, slab.topY - 10, sides),
    metal: metal.color,
  });
  fillPath(ctx, top, toCssHex(PALETTE.night));
  engrave(ctx, front, { ...metal, width: 0.8 });
  engrave(ctx, top, { ...metal, width: 0.8 });
}

/** Spherical finials at both ends of the top slab (once a branch is chosen). */
function drawFinials(ctx: Ctx2D, metal: Metal): void {
  for (const side of [-1, 1]) {
    const finial = ellipsePath({
      x: PLINTH_X + side * DOUBLE_TOP.rx,
      y: PLINTH_TOP - 1.5,
      rx: 2.2,
      ry: 2.2,
    });
    fillPath(ctx, finial, toCssHex(metal.color, 0.9));
    engrave(ctx, finial, { ...metal, width: 0.5 });
  }
}

/** The plinth grows a second slab from level 2. */
function plinthFor(tier: number): Plinth {
  return tier === 1 ? SINGLE_PLINTH : DOUBLE_PLINTH;
}

function drawPlinth(ctx: Ctx2D, tier: number, metal: Metal): void {
  for (const slab of plinthFor(tier).slabs) drawSlab(ctx, slab, metal);
  if (tier >= 4) drawFinials(ctx, metal);
}

/** Middle of the top slab's front face, where the rank stars sit. */
function rankStarRow(tier: number): Point {
  const { top } = plinthFor(tier);
  return { x: PLINTH_X, y: top.topY + top.ry + top.height / 2 };
}

/**
 * A light carried by a tower. Lights are animated at runtime (flickering glow, crackling flame,
 * firing flash) and never baked into the body texture.
 */
export interface TowerLight {
  /** Centre of the glow. The first light is also the muzzle projectiles leave from. */
  center: Point;
  glowRadius: number;
  flame?: { base: Point; height: number; lean?: number };
  /** Hangs from the swinging part, and sways with it. */
  swings?: boolean;
}

/** A part that hangs and sways (GDD §11: the lanterns), painted apart around its pivot. */
export interface TowerSwing {
  pivot: Point;
  paint(ctx: Ctx2D, look: TowerLook, metal: Metal): void;
}

export interface TowerArt {
  id: string;
  school: SchoolId;
  paintBody(ctx: Ctx2D, look: TowerLook, metal: Metal): void;
  lights: (look: TowerLook) => readonly TowerLight[];
  /** The hanging part of this look, if any. */
  swing?: (look: TowerLook) => TowerSwing | null;
}

export interface TowerVisual extends VisualRecipe<TowerLook> {
  readonly school: SchoolId;
  readonly lights: (look: TowerLook) => readonly TowerLight[];
  /** The hanging part, baked apart with the same frame, and where it hangs from. */
  readonly swing: (look: TowerLook) => { recipe: VisualRecipe<TowerLook>; pivot: Point } | null;
}

export function defineTowerVisual(art: TowerArt): TowerVisual {
  const recipe = defineVisual<TowerLook>({
    id: art.id,
    frame: TOWER_FRAME,
    draw(ctx, look) {
      const decor = { rank: look.rank, school: art.school, seed: look.seed };
      const metal = createMetal(ctx, decor, TOWER_FRAME);
      const tier = ornamentTier(look.stage);
      drawPlinth(ctx, tier, metal);
      art.paintBody(ctx, look, metal);
      drawRankStars(ctx, decor, rankStarRow(tier));
    },
  });
  const swingRecipe = defineVisual<TowerLook>({
    id: `${art.id}/swing`,
    frame: TOWER_FRAME,
    draw(ctx, look) {
      const metal = createMetal(
        ctx,
        { rank: look.rank, school: art.school, seed: look.seed },
        TOWER_FRAME,
      );
      art.swing?.(look)?.paint(ctx, look, metal);
    },
  });
  const swing = (look: TowerLook) => {
    const part = art.swing?.(look);
    return part ? { recipe: swingRecipe, pivot: part.pivot } : null;
  };
  return { ...recipe, school: art.school, lights: art.lights, swing };
}

/**
 * The rank halo (gold ring, school emblem) is baked apart from the body, with the same frame,
 * so it can be drawn behind the body and animated (GDD §4.4).
 */
export const towerHalo = defineVisual<RankDecor>({
  id: 'tower/halo',
  frame: TOWER_FRAME,
  draw(ctx, decor) {
    drawRankHalo(ctx, decor, HALO_LAYOUT);
  },
});
