// @ts-check
import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import { defineConfig } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

/** Layers that must stay pure: no rendering, DOM, audio or browser APIs (docs/conventions.md). */
const PURE_LAYERS = ['src/core/**', 'src/sim/**', 'src/run/**', 'src/meta/**', 'src/content/**'];

/** KISS / SRP guard rails: small files, small functions, low complexity (GDD §14.0). */
const SIZE_RULES = {
  'max-lines': ['error', { max: 300, skipBlankLines: true, skipComments: true }],
  'max-lines-per-function': ['error', { max: 50, skipBlankLines: true, skipComments: true }],
  complexity: ['error', 10],
  'max-depth': ['error', 3],
  'max-params': ['error', 3],
};

/** Determinism: the simulation must never read wall-clock time, global randomness or engine-dependent maths. */
const NON_DETERMINISTIC = ['random', 'sin', 'cos', 'tan', 'atan2', 'exp', 'log', 'pow'].map(
  (property) => ({
    object: 'Math',
    property,
    message: 'Not deterministic: use core/rng or core/math.',
  }),
);

export default defineConfig(
  { ignores: ['dist', 'coverage', 'report'] },
  js.configs.recommended,
  tseslint.configs.strictTypeChecked,
  {
    languageOptions: {
      globals: globals.browser,
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      ...SIZE_RULES,
      '@typescript-eslint/restrict-template-expressions': ['error', { allowNumber: true }],
    },
  },
  {
    files: PURE_LAYERS,
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['pixi.js', 'preact', 'preact/*', '@preact/*'],
              message: 'Pure layers must not depend on rendering or UI.',
            },
            {
              group: ['@/app/*', '@/render/*', '@/ui/*', '@/audio/*', '@/platform/*', '@/input/*'],
              message: 'Pure layers must not depend on presentation or platform layers.',
            },
          ],
        },
      ],
      'no-restricted-globals': [
        'error',
        'window',
        'document',
        'navigator',
        'localStorage',
        'performance',
      ],
      'no-restricted-properties': [
        'error',
        ...NON_DETERMINISTIC,
        { object: 'Date', property: 'now', message: 'Not deterministic: use the simulation tick.' },
      ],
    },
  },
  {
    files: ['src/**/*.test.ts'],
    rules: { 'max-lines-per-function': 'off' },
  },
  {
    files: ['**/*.js'],
    extends: [tseslint.configs.disableTypeChecked],
  },
  prettier,
);
