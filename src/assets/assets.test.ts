import { BoxGeometry, Group, Mesh, MeshStandardMaterial } from 'three';
import { describe, expect, it } from 'vitest';
import { getAssetMetadata, VEHICLE_ASSET_CATALOG } from './catalog';
import { AssetLoadError, loadVehicleAsset, normalizeVehicleScale, VehicleAssetPipeline } from './loader';
import { applyVehicleMaterials } from './materials';
import { createKazakhstanPlate } from './plates';
import { createWheelHooks, findWheelNodes } from './wheels';
import { createVehicleScene, describeVehicleAsset } from './vehicleScene';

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

  it('normalizes a loaded scene by its horizontal vehicle length', () => {
    const root = new Group();
    const body = new Mesh(new BoxGeometry(2, 1, 1)); root.add(body);
    expect(normalizeVehicleScale(root, 4)).toBeCloseTo(2);
    expect(root.scale.x).toBeCloseTo(2);
  });

  it('caches one request and exposes ready/loading/error states', async () => {
    const metadata = { id: 'toy-test', displayName: 'Toy', kind: 'vehicle' as const, availability: 'approved' as const, license: 'CC0-1.0' as const, redistributionAllowed: true, isPlaceholder: false, notes: '' };
    const root = new Group(); root.add(new Mesh(new BoxGeometry(2, 1, 1))); const loader = { calls: 0, load(_url: string, onLoad: (value: { scene: Group }) => void) { this.calls += 1; setTimeout(() => onLoad({ scene: root }), 0); } };
    const pipeline = new VehicleAssetPipeline();
    const first = pipeline.load({ metadata, url: '/toy.glb' }, loader);
    expect(pipeline.getState('toy-test')?.status).toBe('loading');
    const second = pipeline.load({ metadata, url: '/toy.glb' }, loader);
    expect(await first).toBe(await second);
    expect(loader.calls).toBe(1);
    expect(pipeline.getState('toy-test')?.status).toBe('ready');
  });

  it('reports blocked assets explicitly without creating fallback geometry', () => {
    const metadata = getAssetMetadata('e60')!;
    const state = { status: 'blocked', error: 'license' };
    expect(describeVehicleAsset(null, state)).toEqual({ status: 'blocked', label: 'Модель недоступна', error: 'license' });
    expect(() => createVehicleScene({ metadata, scene: new Group(), materials: [], wheelHooks: createWheelHooks([]), normalizedScale: 1 })).not.toThrow();
  });

  it('exposes light and cabin hooks from named scene nodes', () => {
    const root = new Group();
    const lamp = new Mesh(undefined, new MeshStandardMaterial()); lamp.name = 'headlight'; root.add(lamp);
    const cabin = new Group(); cabin.name = 'cabin'; root.add(cabin);
    const scene = createVehicleScene({ metadata: getAssetMetadata('e60')!, scene: root, materials: [], wheelHooks: createWheelHooks([]), normalizedScale: 1 });
    expect(scene.hooks.lights.headlights).toHaveLength(1);
    expect(scene.hooks.cabin.cabin).toBe(cabin);
  });
});
