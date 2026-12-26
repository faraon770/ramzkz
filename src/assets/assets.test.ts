import { Group, Mesh } from 'three';
import { describe, expect, it } from 'vitest';
import { getAssetMetadata, VEHICLE_ASSET_CATALOG } from './catalog';
import { AssetLoadError, loadVehicleAsset } from './loader';
import { applyVehicleMaterials } from './materials';
import { createKazakhstanPlate } from './plates';
import { createWheelHooks, findWheelNodes } from './wheels';

describe('safe assets pipeline', () => {
  it('keeps all nine real vehicles non-approved until licenses are verified', () => {
    const realVehicles = VEHICLE_ASSET_CATALOG.filter((asset) => asset.kind === 'vehicle');
    expect(realVehicles).toHaveLength(9);
    expect(realVehicles.every((asset) => !asset.redistributionAllowed)).toBe(true);
  });

  it('marks Khronos Toy Car as a technical CC0 placeholder', () => {
    const asset = getAssetMetadata('khronos-toy-car');
    expect(asset?.license).toBe('CC0-1.0');
    expect(asset?.isPlaceholder).toBe(true);
    expect(asset?.kind).toBe('technical-placeholder');
  });

  it('rejects research-only assets before any network request', async () => {
    const asset = getAssetMetadata('e60')!;
    await expect(loadVehicleAsset({ metadata: asset, url: 'https://example.invalid/e60.glb' })).rejects.toBeInstanceOf(AssetLoadError);
  });

  it('requires explicit opt-in for the technical placeholder', async () => {
    const asset = getAssetMetadata('khronos-toy-car')!;
    await expect(loadVehicleAsset({ metadata: asset, url: 'https://example.invalid/toy.glb' })).rejects.toThrow('placeholder');
  });

  it('provides material, plate and wheel hooks without changing the game entrypoint', () => {
    const root = new Group(); const wheel = new Mesh(); wheel.name = 'front-left-wheel'; root.add(wheel);
    expect(applyVehicleMaterials(root)).toHaveLength(2);
    expect(createKazakhstanPlate({ text: 'RMZ 001' }).name).toBe('kazakhstan-plate');
    const wheels = findWheelNodes(root); expect(wheels).toHaveLength(1);
    const hooks = createWheelHooks(wheels); hooks.rotate(20, 1 / 60); hooks.steer(0.1);
    expect(wheel.rotation.x).not.toBe(0);
  });
});
