import { h, render } from 'preact';
import { createRenderer } from '@/render/createRenderer';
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
  await createRenderer(getElement('game'));
  render(h(App, null), getElement('ui-root'));
}

bootstrap().catch((error: unknown) => {
  console.error(error);
});
