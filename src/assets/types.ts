import type { Group, Material, Object3D, Texture } from 'three';

export type AssetLicense = 'CC0-1.0' | 'CC-BY-4.0' | 'CC-BY-NC-SA-4.0' | 'unverified';
export type AssetKind = 'vehicle' | 'technical-placeholder';
export type AssetAvailability = 'approved' | 'research-only' | 'unavailable';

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

export interface LoadedVehicleAsset {
  metadata: VehicleAssetMetadata;
  scene: Group;
  materials: Material[];
  wheelHooks: WheelHooks;
}
