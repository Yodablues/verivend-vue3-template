import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwind from '@tailwindcss/vite';
import vueDevTools from 'vite-plugin-vue-devtools';
import checker from 'vite-plugin-checker';

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    vue(),
    tailwind(),
    !process.env.VITEST && process.env.npm_lifecycle_event !== 'storybook'
      ? vueDevTools()
      : undefined,
    !process.env.VITEST
      ? checker({
          enableBuild: false,
          vueTsc: true,
          stylelint: {
            lintCommand: 'stylelint "src/**/*.{css,scss,vue}"',
          },
        })
      : undefined,
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    host: true,
  },
});
