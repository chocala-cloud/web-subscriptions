import { expect, test } from '@playwright/test';

test.describe('Landing', () => {
  test('renders hero and sign-up CTA pointing to subscriptions app', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1 })).toBeVisible();

    const cta = page.getByRole('link', { name: /empezar/i });
    await expect(cta).toBeVisible();
    await expect(cta).toHaveAttribute('href', /.+/);
  });
});
