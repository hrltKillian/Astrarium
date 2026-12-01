import { PALETTE, RARITY_COLORS, SCHOOL_COLORS, toCssHex, type SchoolId } from '@/core/tokens';
import { engrave, ellipsePath, fillPath, rectPath, shadeVolume, sparkle } from './artKit';
import { polar, TAU, type Point } from './geometry';
import { drawRosette } from './stainedGlass';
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

const PLINTH_X = 48;
const HALO_CENTER: Point = { x: 48, y: 56 };
const HALO_RADIUS = 36;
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

/** Engraving metal: silver at rank 1, gold from rank 2 (rank 3 adds stained glass). */
export function rankMetal(rank: Rank): number {
  return rank === 1 ? PALETTE.silver : PALETTE.gold;
}

interface Slab {
  topY: number;
  height: number;
  rx: number;
  ry: number;
}

const SINGLE_SLAB: readonly Slab[] = [{ topY: PLINTH_TOP, height: 10, rx: 24, ry: 6 }];
const DOUBLE_SLAB: readonly Slab[] = [
  { topY: 110, height: 4, rx: 30, ry: 6 },
  { topY: PLINTH_TOP, height: 6, rx: 24, ry: 6 },
];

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

function drawSlab(ctx: Ctx2D, slab: Slab, metal: number): void {
  const front = slabFront(slab);
  const top = ellipsePath({ x: PLINTH_X, y: slab.topY, rx: slab.rx, ry: slab.ry });
  const sides = { width: 40, height: 40 };
  fillPath(ctx, front, toCssHex(PALETTE.vellum));
  shadeVolume(ctx, front, {
    lit: rectPath(PLINTH_X - slab.rx - 1, slab.topY - 10, { ...sides, width: slab.rx * 0.7 }),
    shadow: rectPath(PLINTH_X + slab.rx * 0.15, slab.topY - 10, sides),
    metal,
  });
  fillPath(ctx, top, toCssHex(PALETTE.night));
  engrave(ctx, front, { color: metal, width: 0.8 });
  engrave(ctx, top, { color: metal, width: 0.8 });
}

/** Meander band engraved on the front of the top slab (from tier 3). */
function drawFiligree(ctx: Ctx2D, metal: number): void {
  const path = new Path2D();
  for (let x = -20; x <= 20; x += 2) {
    const curve = 6 * Math.sqrt(1 - (x / 24) ** 2);
    const y = PLINTH_TOP + 3 + curve + (x % 4 === 0 ? -1 : 1);
    if (x === -20) path.moveTo(PLINTH_X + x, y);
    else path.lineTo(PLINTH_X + x, y);
  }
  engrave(ctx, path, { color: metal, width: 0.5, alpha: 0.9 });
}

/** Spherical finials at both ends of the top slab (once a branch is chosen). */
function drawFinials(ctx: Ctx2D, metal: number): void {
  for (const side of [-1, 1]) {
    const finial = ellipsePath({ x: PLINTH_X + side * 24, y: PLINTH_TOP - 1.5, rx: 2.2, ry: 2.2 });
    fillPath(ctx, finial, toCssHex(metal, 0.9));
    engrave(ctx, finial, { color: metal, width: 0.5 });
  }
}

function drawPlinth(ctx: Ctx2D, tier: number, metal: number): void {
  for (const slab of tier === 1 ? SINGLE_SLAB : DOUBLE_SLAB) drawSlab(ctx, slab, metal);
  if (tier >= 3) drawFiligree(ctx, metal);
  if (tier >= 4) drawFinials(ctx, metal);
}

function haloColors(school: SchoolId): number[] {
  const schoolColor = SCHOOL_COLORS[school];
  return [
    schoolColor,
    schoolColor,
    RARITY_COLORS.rare,
    RARITY_COLORS.epic,
    RARITY_COLORS.legendary,
  ];
}

function drawRankHalo(ctx: Ctx2D, look: TowerLook, school: SchoolId): void {
  if (look.rank === 3) {
    const colors = haloColors(school);
    drawRosette(ctx, {
      center: HALO_CENTER,
      radius: HALO_RADIUS,
      seed: look.seed,
      colors,
      opacity: 0.42,
    });
    return;
  }
  if (look.rank !== 2) return;
  const ring = new Path2D();
  ring.arc(HALO_CENTER.x, HALO_CENTER.y, HALO_RADIUS, 0, TAU);
  engrave(ctx, ring, { color: PALETTE.gold, width: 0.7, alpha: 0.55 });
  for (let i = 0; i < 8; i++) {
    const mark = polar(HALO_CENTER, HALO_RADIUS, (i / 8) * TAU);
    sparkle(ctx, { ...mark, size: 2.6, color: PALETTE.gold, alpha: 0.8 });
  }
}

/** Rank shown as stars on the plinth, readable without relying on colour (accessibility). */
function drawRankStars(ctx: Ctx2D, rank: Rank, metal: number): void {
  for (let i = 0; i < rank; i++) {
    const x = PLINTH_X + (i - (rank - 1) / 2) * 7;
    sparkle(ctx, { x, y: PLINTH_TOP + 9, size: 2.4, color: metal });
  }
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
}

export interface TowerArt {
  id: string;
  school: SchoolId;
  paintBody(ctx: Ctx2D, look: TowerLook, metal: number): void;
  lights: (look: TowerLook) => readonly TowerLight[];
}

export interface TowerVisual extends VisualRecipe<TowerLook> {
  readonly school: SchoolId;
  readonly lights: (look: TowerLook) => readonly TowerLight[];
}

export function defineTowerVisual(art: TowerArt): TowerVisual {
  const recipe = defineVisual<TowerLook>({
    id: art.id,
    frame: TOWER_FRAME,
    draw(ctx, look) {
      const metal = rankMetal(look.rank);
      drawRankHalo(ctx, look, art.school);
      drawPlinth(ctx, ornamentTier(look.stage), metal);
      art.paintBody(ctx, look, metal);
      drawRankStars(ctx, look.rank, metal);
    },
  });
  return { ...recipe, draw: recipe.draw.bind(recipe), school: art.school, lights: art.lights };
}
