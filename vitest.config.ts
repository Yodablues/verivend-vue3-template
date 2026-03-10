import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { mergeConfig, defineConfig, configDefaults } from 'vitest/config';
import viteConfig from './vite.config';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';

const dirname =
  typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url));

export default mergeConfig(
  viteConfig,
  defineConfig({
    test: {
      reporters: ['default'],
      globals: true,
      exclude: [...configDefaults.exclude, 'e2e/**'],
      root: fileURLToPath(new URL('./', import.meta.url)),
      setupFiles: './src/tests/setup.ts',
      teardownTimeout: 30000,
      coverage: {
        reporter: ['text', 'json', 'html'],
        provider: 'v8',
        include: ['src/**/*.{ts,tsx,vue}'],
        exclude: [
          // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
          ...configDefaults.coverage.exclude!,
          'src/main.ts',
          'src/router/index.ts',
          'src/types/**/*',
          'src/tests/**/*',
          'src/**/*.stories.ts',
          'src/components/**/index.ts',
        ],
        thresholds: {
          statements: 50,
          branches: 50,
          functions: 50,
          lines: 50,
        },
      },
      projects: [
        {
          extends: true,
          test: {
            name: 'unit',
            environment: 'jsdom',
          },
        },
        {
          extends: true,
          plugins: [storybookTest({ configDir: path.join(dirname, '.storybook') })],
          test: {
            name: 'storybook',
            browser: {
              enabled: true,
              headless: true,
              provider: 'playwright',
              instances: [{ browser: 'chromium' }],
            },
            setupFiles: ['.storybook/vitest.setup.ts'],
            retry: 2,
          },
        },
      ],
    },
  }),
);
