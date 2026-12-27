import { describe, expect, it } from 'vitest';
import { getTrafficAssetOptions, getTrafficAssetPack, isTrafficAssetLoadable, selectTrafficAsset, TRAFFIC_ASSET_PACKS } from './assets';
import { TrafficManager } from './trafficManager';

describe('traffic asset catalog', () => {
  it('contains only sources explicitly marked CC0 and redistributable', () => {
    expect(TRAFFIC_ASSET_PACKS).toHaveLength(2);
    expect(getTrafficAssetOptions()).toHaveLength(2);
    expect(TRAFFIC_ASSET_PACKS.every((pack) => pack.license === 'CC0-1.0' && pack.redistributionAllowed)).toBe(true);
  });

  it('does not invent a local asset URL when files are not vendored', () => {
    const binding = selectTrafficAsset('sedan');
    expect(binding.packId).toBe('kenney-car-kit');
    expect(binding.localUrl).toBeUndefined();
    expect(isTrafficAssetLoadable(binding)).toBe(false);
  });

  it('accepts a local URL only for a known approved pack', () => {
    expect(isTrafficAssetLoadable({ packId: 'quaternius-cars-pack', variantId: 'car-01', localUrl: '/assets/traffic/quaternius/car-01.glb' })).toBe(true);
    expect(getTrafficAssetPack('missing')).toBeUndefined();
  });

  it('attaches a selection hook to spawned traffic without creating fallback geometry', () => {
    const manager = new TrafficManager(undefined, 11);
    const vehicle = manager.spawn('same', 1, 60, { longitudinalM: 0, lane: 0, speedMps: 20 }, 'sedan');
    expect(vehicle?.asset).toMatchObject({ packId: 'kenney-car-kit', variantId: 'sedan' });
    expect(vehicle?.asset?.localUrl).toBeUndefined();
  });
});
