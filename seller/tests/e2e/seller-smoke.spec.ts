import { test, expect } from '@playwright/test';

test.describe('Craftora Seller Studio E2E Smoke Tests', () => {
  test('renders login page with artisan branding and quick-fill demo sellers', async ({ page }) => {
    await page.goto('http://localhost:4001/login');
    await expect(page.getByText('Craftora Seller Studio', { exact: true })).toBeVisible();
    await expect(page.getByLabel('Email Address')).toBeVisible();
    await expect(page.getByLabel('Password')).toBeVisible();
    await expect(page.getByRole('button', { name: /Sign In to Studio/i })).toBeVisible();
    await expect(page.getByText('Quick Fill Demo Sellers')).toBeVisible();
  });

  test('renders artisan partner registration multi-step wizard', async ({ page }) => {
    await page.goto('http://localhost:4001/register');
    await expect(page.getByText('Artisan Partner Registration', { exact: true })).toBeVisible();
    await expect(page.getByText('Step 1: Artisan Account Credentials')).toBeVisible();
    await expect(page.getByLabel('Full Name / Master Artisan')).toBeVisible();
    await expect(page.getByRole('button', { name: /Continue/i })).toBeVisible();
  });
});
