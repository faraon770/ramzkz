import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js';
import { Box3, Vector3 } from 'three';
import type { AssetLoadState, LoadedVehicleAsset, VehicleAssetMetadata } from './types';
import { applyVehicleMaterials } from './materials';
import { createWheelHooks, findWheelNodes } from './wheels';

export class AssetLoadError extends Error {
  constructor(message: string) { super(message); this.name = 'AssetLoadError'; }
}

export interface VehicleAssetLoadOptions {
  metadata: VehicleAssetMetadata;
  url: string;
  allowPlaceholder?: boolean;
  /** If present, GLTFLoader is configured to decode Draco-compressed meshes. */
  draco?: { decoderPath: string; workerLimit?: number };
  /** Target longest horizontal vehicle dimension in meters. */
  targetLength?: number;
  onProgress?: (progress: number) => void;
}

export interface AssetLoaderLike {
  load(
    url: string,
    onLoad: (gltf: { scene: import('three').Group }) => void,
    onProgress?: (event: ProgressEvent<EventTarget>) => void,
    onError?: (error: unknown) => void,
  ): void;
  setDRACOLoader?(decoder: DRACOLoader): AssetLoaderLike;
}

export function createGLTFLoader(options: Pick<VehicleAssetLoadOptions, 'draco'> = {}): GLTFLoader {
  const loader = new GLTFLoader();
  if (options.draco) {
    const decoder = new DRACOLoader();
    decoder.setDecoderPath(options.draco.decoderPath);
    if (options.draco.workerLimit !== undefined) decoder.setWorkerLimit(options.draco.workerLimit);
    loader.setDRACOLoader(decoder);
  }
  return loader;
}

export function normalizeVehicleScale(root: import('three').Object3D, targetLength = 4.7): number {
  if (!Number.isFinite(targetLength) || targetLength <= 0) throw new AssetLoadError('targetLength должен быть положительным числом');
  root.updateWorldMatrix(true, true);
  const size = new Vector3();
  new Box3().setFromObject(root).getSize(size);
  const horizontalLength = Math.max(size.x, size.z);
  if (!Number.isFinite(horizontalLength) || horizontalLength <= 0) throw new AssetLoadError('У модели отсутствуют видимые габариты');
  const scale = targetLength / horizontalLength;
  root.scale.multiplyScalar(scale);
  root.updateMatrixWorld(true);
  return scale;
}

export function getAssetAdmissionState(metadata: VehicleAssetMetadata, allowPlaceholder = false): Pick<AssetLoadState, 'status' | 'error'> {
  if (!metadata.redistributionAllowed || metadata.availability !== 'approved') {
    return { status: 'blocked', error: `Asset "${metadata.id}" не допущен к загрузке: ${metadata.notes}` };
  }
  if (metadata.isPlaceholder && !allowPlaceholder) {
    return { status: 'blocked', error: `Asset "${metadata.id}" является техническим placeholder и требует явного allowPlaceholder=true` };
  }
  if (metadata.kind !== 'vehicle' && !metadata.isPlaceholder) {
    return { status: 'blocked', error: `Asset "${metadata.id}" имеет неподдерживаемый тип` };
  }
  return { status: 'idle' };
}

/** Загружает только явно разрешённые GLB/GLTF. Каталог сам по себе ничего не скачивает. */
export function loadVehicleAsset(options: VehicleAssetLoadOptions, loader: AssetLoaderLike = createGLTFLoader(options)): Promise<LoadedVehicleAsset> {
  const { metadata } = options;
  const admission = getAssetAdmissionState(metadata, options.allowPlaceholder);
  if (admission.status === 'blocked') return Promise.reject(new AssetLoadError(admission.error ?? 'Asset заблокирован'));
  return new Promise((resolve, reject) => {
    loader.load(options.url, (gltf) => {
      const normalizedScale = normalizeVehicleScale(gltf.scene, options.targetLength);
      const materials = applyVehicleMaterials(gltf.scene);
      options.onProgress?.(1);
      resolve({ metadata, scene: gltf.scene, materials, wheelHooks: createWheelHooks(findWheelNodes(gltf.scene)), normalizedScale });
    }, (event) => {
      const progress = event.lengthComputable && event.total > 0 ? Math.min(1, event.loaded / event.total) : 0;
      options.onProgress?.(progress);
    }, (error) => reject(new AssetLoadError(`Не удалось загрузить ${metadata.id}: ${String(error)}`)));
  });
}

export class VehicleAssetPipeline {
  private readonly cache = new Map<string, Promise<LoadedVehicleAsset>>();
  private readonly states = new Map<string, AssetLoadState>();

  getState(assetId: string): AssetLoadState | undefined { return this.states.get(assetId); }

  load(options: VehicleAssetLoadOptions, loader?: AssetLoaderLike): Promise<LoadedVehicleAsset> {
    const existing = this.cache.get(options.url);
    if (existing) {
      this.states.set(options.metadata.id, { assetId: options.metadata.id, url: options.url, status: 'loading', progress: 0, fromCache: true });
      return existing;
    }
    const admission = getAssetAdmissionState(options.metadata, options.allowPlaceholder);
    if (admission.status === 'blocked') {
      this.states.set(options.metadata.id, { assetId: options.metadata.id, url: options.url, status: 'blocked', progress: 0, error: admission.error, fromCache: false });
      return Promise.reject(new AssetLoadError(admission.error ?? 'Asset заблокирован'));
    }
    this.states.set(options.metadata.id, { assetId: options.metadata.id, url: options.url, status: 'loading', progress: 0, fromCache: false });
    const promise = loadVehicleAsset({ ...options, onProgress: (progress) => {
      const current = this.states.get(options.metadata.id);
      if (current) this.states.set(options.metadata.id, { ...current, progress });
      options.onProgress?.(progress);
    } }, loader).then((asset) => {
      this.states.set(options.metadata.id, { assetId: options.metadata.id, url: options.url, status: 'ready', progress: 1, fromCache: false });
      return asset;
    }).catch((error: unknown) => {
      const message = error instanceof Error ? error.message : String(error);
      this.states.set(options.metadata.id, { assetId: options.metadata.id, url: options.url, status: 'error', progress: 0, error: message, fromCache: false });
      this.cache.delete(options.url);
      throw error;
    });
    this.cache.set(options.url, promise);
    return promise;
  }

  clear(url?: string): void {
    if (url) this.cache.delete(url); else this.cache.clear();
  }
}
