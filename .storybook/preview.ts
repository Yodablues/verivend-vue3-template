import '../src/styles/main.css';
import { type Preview, setup } from '@storybook/vue3-vite';
import { withThemeByClassName } from '@storybook/addon-themes';
import { createPinia } from 'pinia';
import { initialize, mswLoader } from 'msw-storybook-addon';
import { type App } from 'vue';
import { Toaster } from 'vue-sonner';

/* Init MSW */
initialize({
  quiet: true,
  onUnhandledRequest: 'bypass',
});

const pinia = createPinia();
let done = false;
setup((app: App) => {
  if (!done) {
    app.use(pinia);
    done = true;
  }
});

const preview: Preview = {
  loaders: [mswLoader],
  decorators: [
    withThemeByClassName({
      themes: {
        light: 'light',
        dark: 'dark',
      },
      defaultTheme: 'light',
    }),
    // Clean up stale body inline styles between stories.
    () => ({
      setup() {
        document.body.style.removeProperty('pointer-events');
        document.body.style.removeProperty('overflow');
        return {};
      },
      template: '<story />',
    }),
    (story) => ({
      components: { story, Toaster },
      template: '<Suspense><story /></Suspense><Toaster position="top-right" />',
    }),
  ],
  parameters: {
    controls: {
      matchers: {
        color: /(background|color)$/i,
        date: /Date$/i,
      },
    },
    a11y: {
      test: 'todo',
    },
    viewport: {
      options: {
        mobile: {
          name: 'Mobile (< 640px)',
          styles: { width: '375px', height: '667px' },
          type: 'mobile',
        },
        sm: {
          name: 'Small (≥ 640px)',
          styles: { width: '640px', height: '800px' },
          type: 'tablet',
        },
        md: {
          name: 'Medium (≥ 768px)',
          styles: { width: '768px', height: '1024px' },
          type: 'tablet',
        },
        lg: {
          name: 'Large (≥ 1024px)',
          styles: { width: '1024px', height: '768px' },
          type: 'desktop',
        },
        xl: {
          name: 'XL (≥ 1280px)',
          styles: { width: '1280px', height: '800px' },
          type: 'desktop',
        },
        '2xl': {
          name: '2XL (≥ 1536px)',
          styles: { width: '1536px', height: '864px' },
          type: 'desktop',
        },
      },
    },
  },
  tags: ['autodocs'],
};

export default preview;
