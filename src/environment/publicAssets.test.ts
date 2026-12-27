import { describe, expect, it } from 'vitest';
import { getPublicEnvironmentAsset, PUBLIC_ENVIRONMENT_ASSETS } from './publicAssets';

describe('public environment assets', () => {
  it('contains only explicitly CC0 environment sources', () => {
    expect(PUBLIC_ENVIRONMENT_ASSETS.length).toBeGreaterThanOrEqual(3);
    expect(PUBLIC_ENVIRONMENT_ASSETS.every((asset) => asset.license === 'CC0')).toBe(true);
    expect(getPublicEnvironmentAsset('zwartkops-straight-sunset')?.localPath).toContain('.hdr');
  });

  it('keeps a local low-resolution HDRI for each runtime lighting preset', () => {
    const hdris = PUBLIC_ENVIRONMENT_ASSETS.filter((asset) => asset.kind === 'hdri');
    expect(hdris).toHaveLength(2);
    expect(hdris.every((asset) => asset.localPath?.endsWith('_1k.hdr'))).toBe(true);
  });
});
