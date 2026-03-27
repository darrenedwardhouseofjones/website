// ESLint v9+ Flat Config for Next.js + TypeScript + React + Accessibility
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import globals from 'globals';

// Recreate __dirname for ESM modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

import tseslint from '@typescript-eslint/eslint-plugin';
import tsParser from '@typescript-eslint/parser';
import reactHooks from 'eslint-plugin-react-hooks';
import jsxA11y from 'eslint-plugin-jsx-a11y';
import react from 'eslint-plugin-react';
import nextPlugin from '@next/eslint-plugin-next';

export default [
  // ─────────────────────────────────────────────
  // CommonJS JavaScript files (*.cjs)
  // ─────────────────────────────────────────────
  {
    files: ['**/*.cjs'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'commonjs',
    },
    rules: {
      'no-unused-vars': 'warn',
      'no-undef': 'off',
      'no-case-declarations': 'warn',
      'no-useless-escape': 'warn',
      'no-constant-condition': 'warn',
    },
  },

  // ─────────────────────────────────────────────
  // ES Module JavaScript files (*.js, *.mjs)
  // ─────────────────────────────────────────────
  {
    files: ['**/*.js', '**/*.mjs'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'module',
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      'no-unused-vars': [
        'warn',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' },
      ],
      'no-undef': 'off',
      'no-case-declarations': 'warn',
      'no-useless-escape': 'warn',
      'no-constant-condition': 'warn',
    },
  },

  // ─────────────────────────────────────────────
  // Script TypeScript files (disable project-based parsing)
  // ─────────────────────────────────────────────
  {
    plugins: {
      '@typescript-eslint': tseslint,
    },
    files: ['scripts/**/*.ts'],
    languageOptions: {
      parser: tsParser,
      parserOptions: { project: false, sourceType: 'module' },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': 'warn',
      '@typescript-eslint/no-explicit-any': 'off',
    },
  },

  // ─────────────────────────────────────────────
  // TypeScript + React + Next.js + JSX-A11y
  // ─────────────────────────────────────────────
  {
    files: ['src/**/*.{ts,tsx}'],
    plugins: {
      'react-hooks': reactHooks,
      'react': react,
      '@typescript-eslint': tseslint,
      'jsx-a11y': jsxA11y,
      '@next/next': nextPlugin,
    },
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        project: `${__dirname}/tsconfig.json`,
        ecmaFeatures: {
          jsx: true,
        },
      },
      globals: {
        ...globals.browser,
        ...globals.node,
        React: true,
        JSX: true,
      },
    },
    settings: { react: { version: 'detect' } },
    rules: {
      // React hooks
      'react-hooks/exhaustive-deps': 'warn',

      // React
      'react/no-array-index-key': 'warn',
      'react/react-in-jsx-scope': 'off',

      // TypeScript
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_', caughtErrorsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/no-redeclare': 'error',
      '@typescript-eslint/no-unused-expressions': 'error',
      '@typescript-eslint/consistent-type-imports': 'warn',
      '@typescript-eslint/no-explicit-any': 'error',

      // Accessibility
      'jsx-a11y/alt-text': 'error',
      'jsx-a11y/aria-props': 'error',
      'jsx-a11y/role-has-required-aria-props': 'error',
      'jsx-a11y/role-supports-aria-props': 'error',
      'jsx-a11y/interactive-supports-focus': 'error',
      'jsx-a11y/click-events-have-key-events': 'error',
      'jsx-a11y/no-static-element-interactions': 'error',
      'jsx-a11y/no-redundant-roles': 'error',

      // General JS
      'no-undef': 'error',
      'no-case-declarations': 'error',
      'no-useless-escape': 'warn',
      'no-constant-condition': 'warn',
      'no-constant-binary-expression': 'error',
      'prefer-const': 'error',
    },
  },

  // ─────────────────────────────────────────────
  // Root TypeScript config files
  // ─────────────────────────────────────────────
  {
    files: ['*.ts'],
    plugins: {
      '@typescript-eslint': tseslint,
    },
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        project: false,
      },
      globals: { ...globals.node },
    },
    rules: {
      '@typescript-eslint/no-unused-vars': 'warn',
      '@typescript-eslint/no-explicit-any': 'warn',
    },
  },

  // ─────────────────────────────────────────────
  // Next.js files - general React and TypeScript rules
  // ─────────────────────────────────────────────
  {
    files: ['**/*.{js,jsx,ts,tsx}'],
    ignores: ['node_modules/', '.next/', 'out/', 'build/', 'dist/'],
    plugins: {
      'react-hooks': reactHooks,
      'react': react,
    },
    rules: {
      // React rules
      'react-hooks/exhaustive-deps': 'warn',
      'react/no-array-index-key': 'warn',
      'react/react-in-jsx-scope': 'off',
    },
    settings: { react: { version: 'detect' } },
  },

  // ─────────────────────────────────────────────
  // Ignore patterns
  // ─────────────────────────────────────────────
  {
    ignores: [
      'node_modules/',
      '.next/',
      'out/',
      'build/',
      'dist/',
      'backup/',
      'backups/',
      '.env*',
      '*.log',
      'coverage/',
      '.nyc_output/',
      'tmp/',
      'temp/',
      'prisma/',
      'src/generated/',
      'src/lib/prisma/',
      '.DS_Store',
      'Thumbs.db',
      '.vscode/',
      '.idea/',
      'next-env.d.ts',
      'tailwind.config.ts',
      'postcss.config.mjs',
      '*-password-*.ts',
      'test-*.ts',
      'debug-*.ts',
      'create-test-*.ts',
    ],
  },
];
