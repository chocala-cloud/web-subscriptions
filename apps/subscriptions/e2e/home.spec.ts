import { expect, test } from '@playwright/test';

test.describe('Subscriptions', () => {
  test('renders the home page', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
    await expect(page.getByRole('banner')).toBeVisible();
  });
});
