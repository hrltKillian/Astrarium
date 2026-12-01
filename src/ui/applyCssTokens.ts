import { tokensToCssVars } from '@/core/tokens';

/** Exposes the shared design tokens to CSS as custom properties on the given element. */
export function applyCssTokens(root: HTMLElement): void {
  for (const [name, value] of Object.entries(tokensToCssVars())) {
    root.style.setProperty(name, value);
  }
}
