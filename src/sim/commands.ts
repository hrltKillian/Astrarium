import type { Tile } from './grid';

/** Player actions, applied at the start of the next tick (GDD §14.1): one queue for every input. */
export type Command = { type: 'callWave' } | { type: 'build'; tower: string; tile: Tile };
