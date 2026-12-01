import { tokensToCssVars } from '@/core/tokens';
import { HUD_ZONES, LOGICAL_HEIGHT, LOGICAL_WIDTH } from '@/render/layout';

function percent(part: number, whole: number): string {
  return `${String((part / whole) * 100)}%`;
}

/** Exposes the shared design tokens and the stage layout to CSS as custom properties. */
export function applyCssTokens(root: HTMLElement): void {
  for (const [name, value] of Object.entries(tokensToCssVars())) {
    root.style.setProperty(name, value);
  }
  root.style.setProperty('--stage-ratio', String(LOGICAL_WIDTH / LOGICAL_HEIGHT));
  root.style.setProperty('--logical-width', String(LOGICAL_WIDTH));
  root.style.setProperty('--hud-top-height', percent(HUD_ZONES.top.height, LOGICAL_HEIGHT));
  root.style.setProperty('--hud-bottom-height', percent(HUD_ZONES.bottom.height, LOGICAL_HEIGHT));
  root.style.setProperty('--hud-bottom-width', percent(HUD_ZONES.bottom.width, LOGICAL_WIDTH));
  root.style.setProperty('--hud-right-width', percent(HUD_ZONES.right.width, LOGICAL_WIDTH));
}
