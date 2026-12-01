import type { Point } from '@/core/vec2';

/**
 * What happened during a tick, for rendering and audio (GDD §14.1). The simulation only
 * emits these; presentation layers read them and never write back.
 */
export type FxEvent =
  | { type: 'waveStart'; wave: number }
  | { type: 'leak'; enemyId: number; at: Point }
  | { type: 'commandRejected'; reason: string };
