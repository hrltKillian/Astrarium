import type { Container } from 'pixi.js';
import { describe, expect, it } from 'vitest';
import { createScreenShake } from './screenShake';

function stage() {
  const position = { x: 0, y: 0, set: (x: number, y: number) => Object.assign(position, { x, y }) };
  return { view: { position } as unknown as Container, position };
}

describe('screen shake', () => {
  it('jolts the view within the kick, then settles', () => {
    const { view, position } = stage();
    const shake = createScreenShake(view, true);
    shake.update(0);
    shake.kick(8);
    shake.update(10);
    expect(Math.abs(position.x)).toBeLessThanOrEqual(8);
    expect(Math.abs(position.y)).toBeLessThanOrEqual(8);
    shake.update(1000);
    expect(position).toMatchObject({ x: 0, y: 0 });
  });

  it('stays still when the options turn it off', () => {
    const { view, position } = stage();
    const shake = createScreenShake(view, false);
    shake.kick(12);
    shake.update(0);
    shake.update(16);
    expect(position).toMatchObject({ x: 0, y: 0 });
  });
});
