import { test, expect } from '@playwright/test';
import fs from 'node:fs';

const screenshotDir = 'docs/screenshots/ui-camera';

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
    await expect(page.locator('h2')).toContainText('BMW E34 M5');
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
  test('captures compact HUD and every camera anchor', async ({ page }, testInfo) => {
    const runDir = `${screenshotDir}/${testInfo.project.name}`;
    await page.goto('/');
    await page.getByRole('button', { name: /НА ЛИНИЮ/ }).first().click();
    await expect(page.locator('#scene')).toBeVisible();
    await page.screenshot({ path: `${runDir}/drive-chase.png`, fullPage: true });
    await page.keyboard.press('c');
    await page.screenshot({ path: `${runDir}/drive-photo.png`, fullPage: true });
    await page.keyboard.press('c');
    await page.screenshot({ path: `${runDir}/drive-cockpit.png`, fullPage: true });
    await page.keyboard.press('c');
    await page.screenshot({ path: `${runDir}/drive-hood.png`, fullPage: true });
  });

  test('keeps the driving overlay inside a mobile landscape safe area', async ({ page }, testInfo) => {
    const runDir = `${screenshotDir}/${testInfo.project.name}`;
    await page.setViewportSize({ width: 844, height: 390 });
    await page.goto('/');
    await page.getByRole('button', { name: /НА ЛИНИЮ/ }).first().click();
    await expect(page.locator('#scene')).toBeVisible();
    const hud = await page.locator('.hud').boundingBox();
    const controls = await page.locator('.touch').boundingBox();
    expect(hud).not.toBeNull();
    expect(controls).not.toBeNull();
    expect(hud!.y + hud!.height).toBeLessThan(220);
    expect(controls!.y).toBeGreaterThan(260);
    await page.screenshot({ path: `${runDir}/drive-mobile-landscape.png`, fullPage: true });
  });
});
