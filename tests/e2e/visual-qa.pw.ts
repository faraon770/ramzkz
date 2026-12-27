import { test, expect } from '@playwright/test';
import fs from 'node:fs';

const screenshotDir = 'test-results/visual-qa';

test.describe('RMZ KZ visual QA', () => {
  test.beforeEach(async ({ page }, testInfo) => {
    fs.mkdirSync(`${screenshotDir}/${testInfo.project.name}`, { recursive: true });
  });

  test('captures menu, garage and drive with console/network diagnostics', async ({ page }, testInfo) => {
    const runDir = `${screenshotDir}/${testInfo.project.name}`;
    const consoleErrors: string[] = [];
    const failedRequests: string[] = [];
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(message.text());
    });
    page.on('requestfailed', (request) => {
      failedRequests.push(`${request.method()} ${request.url()} :: ${request.failure()?.errorText ?? 'unknown'}`);
    });

    await page.goto('/');
    await expect(page.locator('h1')).toContainText('Город. Скорость.');
    await page.screenshot({ path: `${runDir}/menu.png`, fullPage: true });

    await page.getByRole('button', { name: /ГАРАЖ/ }).click();
    await expect(page.locator('h2')).toHaveText('BMW E34 M5');
    await page.screenshot({ path: `${runDir}/garage.png`, fullPage: true });

    await page.getByRole('button', { name: /ВЫЕХАТЬ/ }).click();
    await expect(page.locator('#scene')).toBeVisible();
    await page.screenshot({ path: `${runDir}/drive.png`, fullPage: true });

    const diagnostics = { consoleErrors, failedRequests };
    await testInfo.attach('browser-diagnostics.json', {
      body: JSON.stringify(diagnostics, null, 2),
      contentType: 'application/json',
    });
    expect(consoleErrors, 'browser console errors').toEqual([]);
    expect(failedRequests, 'failed network requests').toEqual([]);
  });

  test('captures mobile menu and garage layout', async ({ page }, testInfo) => {
    const runDir = `${screenshotDir}/${testInfo.project.name}`;
    await page.goto('/');
    await page.screenshot({ path: `${runDir}/menu-mobile.png`, fullPage: true });
    await page.getByRole('button', { name: /ГАРАЖ/ }).click();
    await expect(page.locator('h2')).toBeVisible();
    await page.screenshot({ path: `${runDir}/garage-mobile.png`, fullPage: true });
  });
});
