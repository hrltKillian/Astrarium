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

/** Layers a pure layer may never import, whether through the `@/` alias or a relative path. */
const PRESENTATION_LAYERS = ['app', 'render', 'ui', 'audio', 'platform', 'input', 'dev'];

const DETERMINISM_HINT =
  'Not deterministic across engines: use core/rng, core/vec2 or plain arithmetic.';

/** Determinism: the simulation must never read wall-clock time, global randomness or approximated maths. */
const APPROXIMATED_MATHS = [
  'random',
  'sin',
  'cos',
  'tan',
  'asin',
  'acos',
  'atan',
  'atan2',
  'sinh',
  'cosh',
  'tanh',
  'asinh',
  'acosh',
  'atanh',
  'exp',
  'expm1',
  'log',
  'log1p',
  'log2',
  'log10',
  'pow',
  'cbrt',
  'hypot',
].map((property) => ({ object: 'Math', property, message: DETERMINISM_HINT }));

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
              group: ['pixi.js', 'preact', 'preact/*', '@preact/*', 'tweakpane'],
              message: 'Pure layers must not depend on rendering or UI.',
            },
            {
              group: PRESENTATION_LAYERS.flatMap((layer) => [`@/${layer}/*`, `**/${layer}/*`]),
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
        ...APPROXIMATED_MATHS,
        { object: 'Date', property: 'now', message: 'Not deterministic: use the simulation tick.' },
      ],
      'no-restricted-syntax': [
        'error',
        { selector: "BinaryExpression[operator='**']", message: DETERMINISM_HINT },
        { selector: "AssignmentExpression[operator='**=']", message: DETERMINISM_HINT },
      ],
    },
  },
  {
    files: ['src/**/*.test.ts', 'tools/**/*.test.ts'],
    rules: { 'max-lines-per-function': 'off' },
  },
  {
    // The headless runner is a Node script.
    files: ['tools/sim-runner/**'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['**/*.js', '**/*.cjs'],
    extends: [tseslint.configs.disableTypeChecked],
  },
  {
    // The Electron shell is a CommonJS Node script.
    files: ['electron/**'],
    languageOptions: { globals: globals.node, sourceType: 'commonjs' },
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
  prettier,
);
