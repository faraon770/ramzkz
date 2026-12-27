import { Mesh, Object3D, type Group } from 'three';
import type { CabinHooks, LoadedVehicleAsset, VehicleLightHooks, VehicleSceneHooks } from './types';
import { createWheelHooks, findWheelNodes } from './wheels';

function findNamed(root: Object3D, patterns: RegExp): Object3D[] {
  const result: Object3D[] = [];
  root.traverse((node) => { if (patterns.test(node.name)) result.push(node); });
  return result;
}

function setEmissive(nodes: Object3D[], enabled: boolean): void {
  nodes.forEach((node) => {
    if (!(node instanceof Mesh)) return;
    const materials = Array.isArray(node.material) ? node.material : [node.material];
    materials.forEach((material) => {
      if ('emissiveIntensity' in material) (material as { emissiveIntensity: number }).emissiveIntensity = enabled ? 3 : 0.2;
    });
  });
}

export function createVehicleLightHooks(root: Object3D): VehicleLightHooks {
  const headlights = findNamed(root, /head.?light|front.?lamp/i);
  const brakeLights = findNamed(root, /brake|stop.?light|rear.?lamp/i);
  const indicators = findNamed(root, /indicator|turn.?signal|blinker/i);
  return {
    headlights, brakeLights, indicators,
    setHeadlights: (enabled) => setEmissive(headlights, enabled),
    setBrakeLights: (enabled) => setEmissive(brakeLights, enabled),
    setIndicators: (enabled) => setEmissive(indicators, enabled),
  };
}

export function findCabinHooks(root: Object3D): CabinHooks {
  const cabin = findNamed(root, /cabin|interior|cockpit/i)[0] ?? null;
  const cockpit = findNamed(root, /cockpit|driver.?seat/i)[0] ?? null;
  const dashboard = findNamed(root, /dashboard|dash|instrument/i)[0] ?? null;
  return { cabin, cockpit, dashboard };
}

export function createVehicleScene(asset: LoadedVehicleAsset): { root: Group; hooks: VehicleSceneHooks } {
  return {
    root: asset.scene,
    hooks: { wheels: createWheelHooks(findWheelNodes(asset.scene)), lights: createVehicleLightHooks(asset.scene), cabin: findCabinHooks(asset.scene) },
  };
}

/** Explicit status-only representation for UI; it never creates a red rectangle or fallback car. */
export function describeVehicleAsset(asset: LoadedVehicleAsset | null, state: { status: string; error?: string }): { status: string; label: string; error?: string } {
  if (asset) return { status: 'ready', label: asset.metadata.displayName };
  return { status: state.status, label: state.status === 'loading' ? 'Загрузка модели…' : 'Модель недоступна', error: state.error };
}
