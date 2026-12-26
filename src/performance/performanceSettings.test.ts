import { describe, expect, it } from 'vitest';
import { FrameRateMonitor, createPerformanceSettings, validatePerformanceSettings } from './performanceSettings';

describe('performance settings', () => {
  it('creates explicit target profiles and clamps user values', () => {
    expect(createPerformanceSettings('low', 30).shadows).toBe(false);
    const settings = validatePerformanceSettings({ quality: 'high', targetFps: 120, resolutionScale: 4, viewDistance: 1 });
    expect(settings.targetFps).toBe(120);
    expect(settings.resolutionScale).toBe(1);
    expect(settings.viewDistance).toBe(100);
  });

  it('reports measured FPS after a sample window', () => {
    const monitor = new FrameRateMonitor(0.5);
    for (let i = 0; i < 30; i += 1) monitor.frame(1 / 60);
    expect(monitor.fps).toBeCloseTo(60, 0);
  });

  it('ignores negative frame deltas instead of producing invalid FPS', () => {
    const monitor = new FrameRateMonitor(0.5);
    monitor.frame(-1);
    expect(monitor.fps).toBe(0);
    for (let i = 0; i < 30; i += 1) monitor.frame(1 / 60);
    expect(Number.isFinite(monitor.fps)).toBe(true);
    expect(monitor.fps).toBeCloseTo(60, 0);
  });
});
