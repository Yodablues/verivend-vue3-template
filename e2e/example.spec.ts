import { test, expect } from '@playwright/test';

test('homepage has title', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1')).toContainText('Vue 3 Template');
});

test('counter increments', async ({ page }) => {
  await page.goto('/');
  const countDisplay = page.locator('span.tabular-nums');
  await expect(countDisplay).toHaveText('0');

  await page.getByRole('button', { name: '+' }).click();
  await expect(countDisplay).toHaveText('1');
});
