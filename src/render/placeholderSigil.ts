import { Container, Graphics } from 'pixi.js';
import { PALETTE } from '@/core/tokens';

/**
 * Temporary celestial dial used to check the fixed loop (pause, x2, x3) until real combat views exist (P1).
 * Drawn at a fixed radius, then scaled to the screen.
 */
const RADIUS = 200;
const TICK_MARKS = 72;
const SCREEN_FRACTION = 0.3;

function drawDial(): Graphics {
  const dial = new Graphics();
  dial.circle(0, 0, RADIUS).stroke({ width: 2, color: PALETTE.gold });
  dial.circle(0, 0, RADIUS * 0.92).stroke({ width: 1, color: PALETTE.gold, alpha: 0.7 });
  for (let i = 0; i < TICK_MARKS; i++) {
    const angle = (i / TICK_MARKS) * Math.PI * 2;
    const inner = RADIUS * (i % 6 === 0 ? 0.84 : 0.92);
    dial.moveTo(Math.cos(angle) * inner, Math.sin(angle) * inner);
    dial.lineTo(Math.cos(angle) * RADIUS, Math.sin(angle) * RADIUS);
  }
  return dial.stroke({ width: 1, color: PALETTE.gold, alpha: 0.8 });
}

function drawStar(): Graphics {
  return new Graphics()
    .star(0, 0, 8, RADIUS * 0.62, RADIUS * 0.22)
    .stroke({ width: 1.5, color: PALETTE.silver, alpha: 0.9 });
}

/** Soft starlight: stacked translucent discs fake a glow without any filter. */
function drawCore(): Graphics {
  const core = new Graphics();
  for (let layer = 6; layer >= 1; layer--) {
    core.circle(0, 0, RADIUS * 0.04 * layer).fill({ color: PALETTE.starlight, alpha: 0.12 });
  }
  return core;
}

export interface PlaceholderSigil {
  view: Container;
  /** `time` is the interpolated simulation tick (tick + alpha). */
  update(time: number, screen: { width: number; height: number }): void;
}

export function createPlaceholderSigil(): PlaceholderSigil {
  const dial = drawDial();
  const star = drawStar();
  const view = new Container();
  view.addChild(dial, star, drawCore());
  return {
    view,
    update(time, screen) {
      view.position.set(screen.width / 2, screen.height / 2);
      view.scale.set((Math.min(screen.width, screen.height) * SCREEN_FRACTION) / RADIUS);
      dial.rotation = time * 0.002;
      star.rotation = -time * 0.006;
    },
  };
}
