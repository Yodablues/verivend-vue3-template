import { globalIgnores } from 'eslint/config';
import pluginVue from 'eslint-plugin-vue';
import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript';
import pluginVitest from '@vitest/eslint-plugin';
import pluginPlaywright from 'eslint-plugin-playwright';
import storybook from 'eslint-plugin-storybook';
import prettierConfig from '@vue/eslint-config-prettier';

export default defineConfigWithVueTs(
  {
    name: 'app/files-to-lint',
    files: ['**/*.{ts,mts,tsx,vue}'],
  },
  globalIgnores(['**/dist/**', '**/dist-ssr/**', '**/coverage/**', '**/storybook-static/**']),
  pluginVue.configs['flat/recommended'],
  {
    rules: {
      'vue/multi-word-component-names': 'off',
      'no-console': ['error', { allow: ['error'] }],
      'vue/block-order': ['error', { order: ['script', 'template', 'style'] }],
      'no-debugger': 'error',
      '@typescript-eslint/non-nullable-type-assertion-style': 'off',
      'vue/require-default-prop': 'off',
    },
  },
  vueTsConfigs.strictTypeChecked,
  vueTsConfigs.stylisticTypeChecked,
  ...storybook.configs['flat/recommended'],
  {
    ...pluginVitest.configs.recommended,
    files: ['src/**/__tests__/*', 'src/**/*.{test,spec}.{js,ts,jsx,tsx}'],
    settings: {
      vitest: {
        typecheck: true,
      },
    },
  },
  {
    ...pluginPlaywright.configs['flat/recommended'],
    files: ['e2e/**/*.{test,spec}.{js,ts,jsx,tsx}'],
  },
  prettierConfig,
);
