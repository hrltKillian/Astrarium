import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative base so the build works inside itch.io's iframe and later under Electron (file://).
  base: './',
  resolve: {
    alias: { '@': '/src' },
  },
  // The main chunk is the game with Pixi (~600 kB, ~190 kB gzipped), all needed at start:
  // splitting it would not load anything later. The music engine is already apart.
  build: { target: 'es2022', chunkSizeWarningLimit: 700 },
  test: {
    include: ['src/**/*.test.ts', 'tools/**/*.test.ts'],
    environment: 'node',
  },
});
