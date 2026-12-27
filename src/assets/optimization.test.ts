import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

type OptimizationConfig = { version: number; defaults: { lodNames: string[] }; profiles: Record<string, { maxTriangles: number; textureMaxSize: number; lodRatios: number[] }> };
const config = JSON.parse(readFileSync(resolve(process.cwd(), 'scripts/assets/optimization-config.json'), 'utf8')) as OptimizationConfig;

describe('glTF optimization contract', () => {
  it('defines conservative player and traffic budgets', () => {
    expect(config.profiles.player.maxTriangles).toBe(150_000);
    expect(config.profiles.traffic.maxTriangles).toBe(20_000);
    expect(config.profiles.player.textureMaxSize).toBe(1024);
    expect(config.profiles.distant.textureMaxSize).toBe(512);
  });
  it('defines three ordered LOD levels without inventing assets', () => {
    expect(config.defaults.lodNames).toEqual(['hero', 'mid', 'far']);
    for (const profile of Object.values(config.profiles)) {
      expect(profile.lodRatios).toHaveLength(3);
      expect(profile.lodRatios[0]).toBe(1);
      expect(profile.lodRatios[1]).toBeLessThan(profile.lodRatios[0]);
      expect(profile.lodRatios[2]).toBeLessThan(profile.lodRatios[1]);
    }
  });
  it('keeps the pipeline as an explicit opt-in build tool', () => {
    const packageJson = JSON.parse(readFileSync(resolve(process.cwd(), 'package.json'), 'utf8')) as { scripts: Record<string, string> };
    expect(packageJson.scripts['assets:optimize']).toContain('scripts/assets/optimize-assets.mjs');
    expect(packageJson.scripts['assets:validate']).toContain('--validate-only');
  });
});
