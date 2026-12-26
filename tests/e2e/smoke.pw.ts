import { test, expect } from '@playwright/test';

test.describe('RMZ KZ smoke journey', () => {
  test('opens the menu, garage, car selection and drive scene', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Город. Скорость.');

    await page.getByRole('button', { name: /ГАРАЖ/ }).click();
    await expect(page.locator('h2')).toHaveText('BMW E34 M5');

    await page.getByRole('button', { name: 'Toyota Camry XV80' }).click();
    await expect(page.locator('h2')).toHaveText('Toyota Camry XV80');

    await page.getByRole('button', { name: /ВЫЕХАТЬ/ }).click();
    await expect(page.locator('#scene')).toBeVisible();
    await expect(page.getByText('SAINA → MEDEU')).toBeVisible();
    await page.screenshot({ path: 'test-results/rmz-drive.png', fullPage: true });

    await page.getByRole('button', { name: 'RMZ' }).click();
    await expect(page.locator('h1')).toContainText('Город. Скорость.');
  });
});
