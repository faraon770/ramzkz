import { test, expect } from '@playwright/test';

test.describe('RMZ KZ smoke journey', () => {
  test('opens the menu, garage, car selection and drive scene', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Город. Скорость.');

    await page.getByRole('button', { name: /ГАРАЖ/ }).click();
    await expect(page.locator('h2')).toHaveText('BMW M5 E60');

    await page.getByRole('button', { name: '05' }).click();
    await expect(page.locator('h2')).toHaveText('Toyota Supra A80');

    await page.getByRole('button', { name: /ВЫЕХАТЬ/ }).click();
    await expect(page.locator('#scene')).toBeVisible();
    await expect(page.getByText('SAINA → MEDEU')).toBeVisible();

    await page.getByRole('button', { name: 'RMZ' }).click();
    await expect(page.locator('h1')).toContainText('Город. Скорость.');
  });
});
