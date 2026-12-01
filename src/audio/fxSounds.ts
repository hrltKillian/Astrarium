import type { SchoolId } from '@/core/tokens';
import type { FxEvent } from '@/sim/fxEvents';
import type { World } from '@/sim/world';
import type { SfxId } from './sounds';

/**
 * What each event of the simulation sounds like (GDD §12, §14.1: audio only listens to the
 * events). A tower's shot sounds like its school; the avatar's like starlight.
 */
const SHOT_BY_SCHOOL: Readonly<Partial<Record<SchoolId, SfxId>>> = {
  pyre: 'shotPyre',
  rime: 'shotRime',
  tempest: 'shotTempest',
};

type Hearing = {
  readonly [K in FxEvent['type']]?: (event: Extract<FxEvent, { type: K }>, world: World) => SfxId;
};

const HEARING: Hearing = {
  shot: (event, world) => {
    const tower = world.towers.find((candidate) => candidate.id === event.sourceId);
    return (tower && SHOT_BY_SCHOOL[tower.def.school]) ?? 'shotStar';
  },
  hit: () => 'hit',
  crit: () => 'crit',
  explosion: () => 'explosion',
  death: () => 'death',
  leak: () => 'leak',
  waveStart: () => 'waveStart',
  towerBuilt: () => 'towerBuilt',
  towerUpgraded: () => 'towerUpgraded',
  towerSold: () => 'towerSold',
  chain: () => 'chain',
  discharge: () => 'discharge',
  pulse: () => 'pulse',
  cone: () => 'cone',
  spell: () => 'spell',
  reaction: () => 'reaction',
  sabotage: () => 'sabotage',
  dispel: () => 'sabotage',
  bossPhase: () => 'bossPhase',
  breach: () => 'bossPhase',
  inkErase: () => 'sabotage',
  relic: () => 'relic',
  rite: () => 'rite',
  vial: () => 'spell',
  ability: () => 'ability',
  dice: () => 'dice',
  prophecy: (event) => (event.fulfilled ? 'prophecyFulfilled' : 'prophecyFailed'),
  commandRejected: () => 'rejected',
};

export function soundsOf(world: World): SfxId[] {
  return world.fx.flatMap((event) => {
    const hear = HEARING[event.type] as ((event: FxEvent, world: World) => SfxId) | undefined;
    return hear ? [hear(event, world)] : [];
  });
}
