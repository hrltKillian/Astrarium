import { tokensToCssVars } from '@/core/tokens';
import { LOGICAL_HEIGHT, LOGICAL_WIDTH } from '@/render/layout';

/** Exposes the shared design tokens and the stage ratio to CSS as custom properties. */
export function applyCssTokens(root: HTMLElement): void {
  for (const [name, value] of Object.entries(tokensToCssVars())) {
    root.style.setProperty(name, value);
  }
  root.style.setProperty('--stage-ratio', String(LOGICAL_WIDTH / LOGICAL_HEIGHT));
}
