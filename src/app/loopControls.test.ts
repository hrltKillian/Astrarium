import { describe, expect, it } from 'vitest';
import { createFixedLoop } from '@/core/fixedLoop';
import { applyLoopAction } from './loopControls';

describe('applyLoopAction', () => {
  it('toggles pause', () => {
    const loop = createFixedLoop();
    applyLoopAction(loop, 'togglePause');
    expect(loop.paused).toBe(true);
    applyLoopAction(loop, 'togglePause');
    expect(loop.paused).toBe(false);
  });

  it('sets the speed and resumes the game', () => {
    const loop = createFixedLoop();
    loop.paused = true;
    applyLoopAction(loop, 'speed3');
    expect(loop.speed).toBe(3);
    expect(loop.paused).toBe(false);
  });
});
