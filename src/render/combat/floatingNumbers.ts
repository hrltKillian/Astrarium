import { BitmapText, Container } from 'pixi.js';
import { SERIF_FONT } from '@/core/tokens';
import type { Point } from '@/core/vec2';
import { formatNumber } from '@/i18n/i18n';

/**
 * Numbers that rise and fade over the sanctuary (GDD §11: juice), for the critical blows. They
 * are bitmap texts (GDD §14.10: the floating texts layer), drawn from a fixed pool: past it,
 * the oldest number gives its place to the newest.
 */
export interface FloatingNumbers {
  view: Container;
  show(at: Point, value: number, color: number): void;
  update(deltaMs: number): void;
}

const CAPACITY = 48;
const LIFE_MS = 700;
/** Pixels risen over a number's life. */
const RISE = 28;
const STYLE = { fontFamily: SERIF_FONT, fontSize: 20, fill: 0xffffff } as const;

interface Floating {
  text: BitmapText;
  ageMs: number;
  from: Point;
}

export function createFloatingNumbers(): FloatingNumbers {
  const view = new Container();
  const pool: Floating[] = [];
  let next = 0;
  return {
    view,
    show(at, value, color) {
      if (pool.length < CAPACITY) {
        const text = new BitmapText({ text: '', style: STYLE, anchor: 0.5 });
        view.addChild(text);
        pool.push({ text, ageMs: LIFE_MS, from: at });
      }
      const floating = pool[next % pool.length];
      next += 1;
      if (!floating) return;
      floating.text.text = formatNumber(Math.round(value));
      floating.text.tint = color;
      floating.ageMs = 0;
      floating.from = at;
    },
    update(deltaMs) {
      for (const floating of pool) {
        floating.ageMs = Math.min(LIFE_MS, floating.ageMs + deltaMs);
        const progress = floating.ageMs / LIFE_MS;
        floating.text.visible = progress < 1;
        floating.text.alpha = 1 - progress * progress;
        floating.text.position.set(floating.from.x, floating.from.y - 18 - RISE * progress);
      }
    },
  };
}
