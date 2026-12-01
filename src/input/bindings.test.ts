import { describe, expect, it } from 'vitest';
import { DEFAULT_BINDINGS, rebind, resolveAction } from './bindings';

describe('bindings', () => {
  it('resolves a physical key to its action', () => {
    expect(resolveAction(DEFAULT_BINDINGS, 'Space')).toBe('togglePause');
    expect(resolveAction(DEFAULT_BINDINGS, 'Numpad3')).toBe('speed3');
  });

  it('ignores unbound keys', () => {
    expect(resolveAction(DEFAULT_BINDINGS, 'KeyZ')).toBeUndefined();
  });

  it('rebinds an action and frees the key from other actions', () => {
    const next = rebind(DEFAULT_BINDINGS, 'togglePause', 'Digit1');
    expect(next.togglePause).toEqual(['Digit1']);
    expect(next.speed1).toEqual(['Numpad1']);
    expect(resolveAction(next, 'Space')).toBeUndefined();
  });

  it('does not mutate the original bindings', () => {
    rebind(DEFAULT_BINDINGS, 'speed2', 'KeyP');
    expect(DEFAULT_BINDINGS.speed2).toEqual(['Digit2', 'Numpad2']);
  });
});
