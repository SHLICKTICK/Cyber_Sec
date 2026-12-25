import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'
import unicorn from 'eslint-plugin-unicorn'

export default defineConfig([
  globalIgnores(['dist']),
  {
  files: ['src/**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
      parserOptions: { ecmaFeatures: { jsx: true } },
    },
    plugins: {
      unicorn,
    },
    rules: {
      // Enforce PascalCase filenames for React component files
      'unicorn/filename-case': [
        'error',
        {
          case: 'pascalCase',
          ignore: ['^index$'],
        },
      ],
    },
  },
])
