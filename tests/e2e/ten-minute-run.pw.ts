import { test, expect } from '@playwright/test';

test.describe.configure({ timeout: 660_000 });

test('real ten minute driving run metrics', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: /НА ЛИНИЮ/ }).click();
  await expect(page.locator('#scene')).toBeVisible();
  const metrics = await page.evaluate(async () => {
    const start = performance.now(); let last = start; let frames = 0; const frameTimes: number[] = [];
    return await new Promise<{ durationMs:number; avgFps:number; p1FrameMs:number; p99FrameMs:number; memoryMb:number|null }>((resolve) => {
      const sample = (now: number) => { const dt = now - last; last = now; frames += 1; frameTimes.push(dt); if (now - start >= 600_000) { const sorted = [...frameTimes].sort((a,b)=>a-b); const memory = (performance as Performance & { memory?: { usedJSHeapSize:number } }).memory; resolve({ durationMs: now-start, avgFps: frames / ((now-start)/1000), p1FrameMs: sorted[Math.floor(sorted.length*.01)] ?? 0, p99FrameMs: sorted[Math.floor(sorted.length*.99)] ?? 0, memoryMb: memory ? memory.usedJSHeapSize/1048576 : null }); return; } requestAnimationFrame(sample); };
      requestAnimationFrame(sample);
    });
  });
  console.log('TEN_MINUTE_METRICS', JSON.stringify(metrics));
  expect(metrics.durationMs).toBeGreaterThanOrEqual(600_000);
  expect(metrics.avgFps).toBeGreaterThan(0);
});
