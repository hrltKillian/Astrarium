import { Application, Container, Graphics } from 'pixi.js';
import { Pane } from 'tweakpane';
import { createRng, nextFloat } from '@/core/rng';
import { PALETTE } from '@/core/tokens';
import { buildEnemyRow, buildTowerGrid } from './layout';

/** Dev-only art gallery (GDD §14.10): open /tools/gallery/ while `npm run dev` is running. */
const MARGIN = 48;
const GRID_STEP = 32;
const settings = { seed: 1, zoom: 1.5, background: true, animate: true };

/** Engraved celestial grid on night vellum, to judge sprites on the in-game background. */
function drawAtlas(background: Graphics, size: { width: number; height: number }): void {
  background.clear().rect(0, 0, size.width, size.height).fill(PALETTE.night);
  if (!settings.background) return;
  for (let x = 0; x <= size.width; x += GRID_STEP) background.moveTo(x, 0).lineTo(x, size.height);
  for (let y = 0; y <= size.height; y += GRID_STEP) background.moveTo(0, y).lineTo(size.width, y);
  background.stroke({ width: 1, color: PALETTE.gold, alpha: 0.14 });
  const rng = createRng(7);
  for (let i = 0; i < 160; i++) {
    const star = { x: nextFloat(rng) * size.width, y: nextFloat(rng) * size.height };
    background
      .circle(star.x, star.y, 0.6 + nextFloat(rng))
      .fill({ color: PALETTE.starlight, alpha: 0.5 });
  }
}

function buildContent(): Container {
  const content = new Container();
  const towers = buildTowerGrid(settings.seed);
  const enemies = buildEnemyRow(settings.seed, settings.animate);
  enemies.position.set(0, towers.height + 24);
  content.addChild(towers, enemies);
  content.scale.set(settings.zoom);
  content.position.set(MARGIN, MARGIN);
  return content;
}

async function start(): Promise<void> {
  const app = new Application();
  await app.init({ antialias: true, autoDensity: true, resolution: window.devicePixelRatio });
  document.body.appendChild(app.canvas);
  const background = new Graphics();
  app.stage.addChild(background);
  let content: Container | null = null;
  const render = (): void => {
    content?.destroy({ children: true, texture: true, textureSource: true });
    content = buildContent();
    app.stage.addChild(content);
    const size = {
      width: Math.max(window.innerWidth, content.width + MARGIN * 2),
      height: Math.max(window.innerHeight, content.height + MARGIN * 2),
    };
    app.renderer.resize(size.width, size.height);
    drawAtlas(background, size);
  };
  render();
  const pane = new Pane({ title: 'Gallery' });
  pane.addBinding(settings, 'seed', { min: 1, max: 999, step: 1 });
  pane.addBinding(settings, 'zoom', { min: 0.5, max: 4, step: 0.25 });
  pane.addBinding(settings, 'background');
  pane.addBinding(settings, 'animate');
  pane.on('change', render);
}

start().catch((error: unknown) => {
  console.error(error);
});
