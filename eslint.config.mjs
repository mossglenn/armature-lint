// ESLint for this repo's own code (GitHub issue #9; docs/plan.md §2, decision 20).
//
// typescript-eslint's `recommended`, as Quiver runs it, and four rules that read
// the types, chosen because `watch` and `serve` are long-running async loops
// (src/follow.ts, src/report.ts), where a promise not awaited loses its error
// without a word. The whole type-checked set, Biome and oxlint were tried and
// left out; the plan's decision says what each flagged.
//
// No formatting rules: ESLint 10 has none, and nothing here formats (CLAUDE.md).
import js from '@eslint/js';
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  { ignores: ['dist/', 'node_modules/'] },
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    files: ['**/*.ts'],
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      // A leading `_` names what is left out on purpose: `const { '@id': _id, ...rest } = record`.
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', destructuredArrayIgnorePattern: '^_' },
      ],
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/await-thenable': 'error',
      // A new rule family, event kind or command must be handled wherever a switch lists them.
      '@typescript-eslint/switch-exhaustiveness-check': 'error',
    },
  },
);
