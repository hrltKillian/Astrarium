import { h, render } from 'preact';
import { startGame } from '@/app/game';
import { createUiActions } from '@/app/uiActions';
import { usePseudoLocale } from '@/i18n/i18n';
import { App } from '@/ui/App';
import { applyCssTokens } from '@/ui/applyCssTokens';
import '@/ui/styles/global.css';

function getElement(id: string): HTMLElement {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing #${id} element in index.html`);
  return element;
}

async function bootstrap(): Promise<void> {
  applyCssTokens(document.documentElement);
  // `?locale=pseudo` shows the dev pseudo-locale (GDD §14.9).
  if (import.meta.env.DEV)
    usePseudoLocale(new URLSearchParams(location.search).get('locale') === 'pseudo');
  const game = await startGame(getElement('game'));
  render(h(App, { actions: createUiActions(game) }), getElement('ui-root'));
  if (import.meta.env.DEV) {
    const { mountDebugPanel } = await import('@/dev/debugPanel');
    mountDebugPanel(game);
  }
}

bootstrap().catch((error: unknown) => {
  console.error(error);
});
