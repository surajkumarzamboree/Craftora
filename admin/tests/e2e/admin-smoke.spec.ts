import { test, expect } from '@playwright/test';

test.describe('Craftora Admin Panel Operations E2E Smoke Tests', () => {
  test('unauthenticated visitor is redirected to /login', async ({ page }) => {
    await page.goto('http://localhost:4010/dashboard');
    await expect(page).toHaveURL(/.*login/);
    await expect(page.locator('text=Sign in to access platform oversight')).toBeVisible();
  });

  test('login page contains brand emblem, email, password fields', async ({ page }) => {
    await page.goto('http://localhost:4010/login');
    await expect(page.getByText('CRAFTORA', { exact: true })).toBeVisible();
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });
});
