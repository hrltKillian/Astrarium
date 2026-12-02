import type { HintMoment } from '@/meta/hints';
import { hinted, isHinted } from '@/meta/hints';
import type { World } from '@/sim/world';
import type { Game } from './game';
import { publishHint } from './hubBridge';
import { saveProfile } from './nightSave';
import { publishLoopState } from './uiBridge';

/**
 * The Clockmaker's hints (GDD §13: onboarding), one at a time. A hint that comes during a
 * combat pauses it, and dismissing the hint resumes it.
 */
export function hint(game: Game, moment: HintMoment): void {
  if (game.hint || isHinted(game.profile, moment)) return;
  game.profile = hinted(game.profile, moment);
  saveProfile(game.profileSlot, game.profile);
  const pauses = game.combat !== null && !game.loop.paused;
  if (pauses) game.loop.paused = true;
  game.hint = { moment, paused: pauses };
  publishHint(moment);
  publishLoopState(game.loop);
}

export function dismissHint(game: Game): void {
  if (game.hint?.paused && game.combat) game.loop.paused = false;
  game.hint = null;
  publishHint(null);
  publishLoopState(game.loop);
}

/** The moments a combat's tick brings: its first two waves, its first leak. */
export function hintsOf(world: World): HintMoment[] {
  return world.fx.flatMap((event): HintMoment[] => {
    if (event.type === 'leak') return ['leak'];
    if (event.type !== 'waveStart') return [];
    if (event.wave === 1) return ['wave1'];
    return event.wave === 2 ? ['wave2'] : [];
  });
}
