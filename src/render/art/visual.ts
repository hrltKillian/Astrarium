/** Every visual is painted with Canvas2D on an OffscreenCanvas, so the same code can later run in a Web Worker. */
export type Ctx2D = OffscreenCanvasRenderingContext2D;

/** Logical size of a visual and its anchor (the ground contact point), in logical pixels. */
export interface VisualFrame {
  width: number;
  height: number;
  anchorX: number;
  anchorY: number;
}

/** A visual recipe draws one look of an entity from plain parameters (GDD §14.10). */
export interface VisualRecipe<P> {
  readonly id: string;
  readonly frame: VisualFrame;
  draw(ctx: Ctx2D, params: P): void;
}

export function defineVisual<P>(recipe: VisualRecipe<P>): VisualRecipe<P> {
  return recipe;
}
