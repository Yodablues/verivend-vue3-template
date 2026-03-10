import * as a11yAddonAnnotations from '@storybook/addon-a11y/preview';
import { setProjectAnnotations } from '@storybook/vue3-vite';
import * as projectAnnotations from './preview';
import { beforeEach } from 'vitest';

// Clean stale body inline styles between stories.
beforeEach(() => {
  document.body.style.removeProperty('pointer-events');
  document.body.style.removeProperty('overflow');
  document.querySelectorAll('[aria-hidden="true"], [data-aria-hidden="true"]').forEach((el) => {
    el.removeAttribute('aria-hidden');
    el.removeAttribute('data-aria-hidden');
  });
});

setProjectAnnotations([a11yAddonAnnotations, projectAnnotations]);
