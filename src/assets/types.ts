import type { Group, Material, Object3D, Texture } from 'three';

export type AssetLicense = 'CC0-1.0' | 'CC-BY-4.0' | 'CC-BY-NC-SA-4.0' | 'unverified';
export type AssetKind = 'vehicle' | 'technical-placeholder';
export type AssetAvailability = 'approved' | 'research-only' | 'unavailable';
export type AssetLoadStatus = 'idle' | 'loading' | 'ready' | 'error' | 'blocked';

/** Машина допускается в игру только при approved и redistributionAllowed. */
export interface VehicleAssetMetadata {
  id: string;
  displayName: string;
  kind: AssetKind;
  availability: AssetAvailability;
  license: AssetLicense;
  sourceUrl?: string;
  licenseUrl?: string;
  attribution?: string;
  redistributionAllowed: boolean;
  /** True только для технических образцов, которые нельзя показывать как авто из ТЗ. */
  isPlaceholder: boolean;
  notes: string;
}

export interface VehicleMaterialHooks {
  bodyColor?: string;
  glassColor?: string;
  roughness?: number;
  metalness?: number;
  bodyTexture?: Texture;
}

export interface PlateOptions {
  text: string;
  region?: string;
  width?: number;
  height?: number;
}

export interface WheelHooks {
  wheels: Object3D[];
  rotate(speedMps: number, dt: number): void;
  steer(angleRadians: number): void;
}

export interface VehicleLightHooks {
  headlights: Object3D[];
  brakeLights: Object3D[];
  indicators: Object3D[];
  setHeadlights(enabled: boolean): void;
  setBrakeLights(enabled: boolean): void;
  setIndicators(enabled: boolean): void;
}

export interface CabinHooks {
  cabin: Object3D | null;
  cockpit: Object3D | null;
  dashboard: Object3D | null;
}

export interface VehicleSceneHooks {
  wheels: WheelHooks;
  lights: VehicleLightHooks;
  cabin: CabinHooks;
}

export interface LoadedVehicleAsset {
  metadata: VehicleAssetMetadata;
  scene: Group;
  materials: Material[];
  wheelHooks: WheelHooks;
  normalizedScale: number;
}

export interface AssetLoadState {
  status: AssetLoadStatus;
  assetId: string;
  url: string;
  progress: number;
  error?: string;
  fromCache: boolean;
}
