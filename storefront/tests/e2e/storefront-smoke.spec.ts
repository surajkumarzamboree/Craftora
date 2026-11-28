import { test, expect } from '@playwright/test';

test.describe('Craftora Customer Storefront E2E Suite', () => {
  test('homepage renders hero, categories, and featured crafts', async ({ page }) => {
    await page.goto('http://localhost:4002/');
    await expect(page).toHaveTitle(/Craftora/i);
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Made by hands/i);
    await expect(page.getByText(/Shop by Craft Tradition/i)).toBeVisible();
  });

  test('catalog page loads with header and product listing', async ({ page }) => {
    await page.goto('http://localhost:4002/products');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Explore All Creations/i);
    await expect(page.getByPlaceholder('e.g. Brass, Clay, Silk...')).toBeVisible();
  });

  test('categories index renders craft guilds', async ({ page }) => {
    await page.goto('http://localhost:4002/categories');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/Handmade Craft Categories/i);
  });

  test('about page tells BCSP-064 academic craft narrative', async ({ page }) => {
    await page.goto('http://localhost:4002/about');
    await expect(page.getByRole('heading', { level: 1 })).toContainText(/About Craftora/i);
    await expect(page.getByText(/BCA BCSP-064/i).first()).toBeVisible();
  });

  test('customer authentication pages render demo quick-fill logins', async ({ page }) => {
    await page.goto('http://localhost:4002/login');
    await expect(page.getByText(/Demo Customer Credentials/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /Rohan Gupta/i })).toBeVisible();
  });

  test('empty cart view directs user to explore catalog', async ({ page }) => {
    await page.goto('http://localhost:4002/cart');
    await expect(page.getByText(/Please Sign In to Access Your Bag/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /Sign In to Your Account/i })).toBeVisible();
  });
});
