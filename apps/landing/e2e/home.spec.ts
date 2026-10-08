import { expect, test } from '@playwright/test';

test.describe('Landing', () => {
  test('announces it is under construction', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('heading', { level: 1 })).toContainText('chócala');
    await expect(page.getByText('Under construction')).toBeVisible();
  });

  test('links sign-in and sign-up to the BFF login on the subscriptions app', async ({ page }) => {
    await page.goto('/');

    await expect(page.getByRole('link', { name: 'Sign in' })).toHaveAttribute(
      'href',
      /\/api\/auth\/login$/
    );
    await expect(page.getByRole('link', { name: 'Sign up' })).toHaveAttribute(
      'href',
      /\/api\/auth\/login\?screen=signup$/
    );
  });

  test('stacks on mobile without horizontal scroll', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/');

    await expect(page.getByRole('link', { name: 'Sign up' })).toBeVisible();
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth
    );
    expect(overflow).toBe(false);
  });
});
