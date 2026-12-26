import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import type { LoadedVehicleAsset, VehicleAssetMetadata } from './types';
import { applyVehicleMaterials } from './materials';
import { createWheelHooks, findWheelNodes } from './wheels';

export class AssetLoadError extends Error {
  constructor(message: string) { super(message); this.name = 'AssetLoadError'; }
}

export interface VehicleAssetLoadOptions {
  metadata: VehicleAssetMetadata;
  url: string;
  allowPlaceholder?: boolean;
}

/** Загружает только явно разрешённые GLB/GLTF. Каталог сам по себе ничего не скачивает. */
export function loadVehicleAsset(options: VehicleAssetLoadOptions, loader = new GLTFLoader()): Promise<LoadedVehicleAsset> {
  const { metadata } = options;
  if (!metadata.redistributionAllowed || metadata.availability !== 'approved') {
    return Promise.reject(new AssetLoadError(`Asset "${metadata.id}" не допущен к загрузке: ${metadata.notes}`));
  }
  if (metadata.isPlaceholder && !options.allowPlaceholder) {
    return Promise.reject(new AssetLoadError(`Asset "${metadata.id}" является техническим placeholder и требует явного allowPlaceholder=true`));
  }
  if (metadata.kind !== 'vehicle' && !metadata.isPlaceholder) {
    return Promise.reject(new AssetLoadError(`Asset "${metadata.id}" имеет неподдерживаемый тип`));
  }
  return new Promise((resolve, reject) => {
    loader.load(options.url, (gltf) => {
      const materials = applyVehicleMaterials(gltf.scene);
      resolve({ metadata, scene: gltf.scene, materials, wheelHooks: createWheelHooks(findWheelNodes(gltf.scene)) });
    }, undefined, (error) => reject(new AssetLoadError(`Не удалось загрузить ${metadata.id}: ${String(error)}`)));
  });
}
