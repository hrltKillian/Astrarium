import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative base so the build works inside itch.io's iframe and later under Electron (file://).
  base: './',
  resolve: {
    alias: { '@': '/src' },
  },
  build: { target: 'es2022' },
  test: {
    include: ['src/**/*.test.ts', 'tools/**/*.test.ts'],
    environment: 'node',
  },
});
