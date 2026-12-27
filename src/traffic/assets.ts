/**
 * Legally approved traffic asset packs.
 *
 * These records intentionally describe the public download pages, not guessed
 * archive URLs. A pack becomes runtime-loadable only after its files are
 * vendored under public/assets/traffic and a localUrl is supplied by the
 * integration layer.
 */
export type TrafficAssetPackId = 'kenney-car-kit' | 'quaternius-cars-pack';

export interface TrafficAssetPackMetadata {
  id: TrafficAssetPackId;
  displayName: string;
  sourceUrl: string;
  licenseUrl: string;
  license: 'CC0-1.0';
  redistributionAllowed: true;
  formats: readonly string[];
  modelCount: number;
  notes: string;
}

export interface TrafficAssetBinding {
  packId: TrafficAssetPackId;
  variantId: string;
  /** Local URL is absent until the legally downloaded file is vendored. */
  localUrl?: string;
}

export const TRAFFIC_ASSET_PACKS: readonly TrafficAssetPackMetadata[] = [
  {
    id: 'kenney-car-kit',
    displayName: 'Kenney Car Kit',
    sourceUrl: 'https://kenney.nl/assets/car-kit',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    license: 'CC0-1.0',
    redistributionAllowed: true,
    formats: ['glTF', 'OBJ', 'FBX'],
    modelCount: 45,
    notes: 'Official Kenney page lists 45 models and CC0. Prefer for varied traffic.'
  },
  {
    id: 'quaternius-cars-pack',
    displayName: 'Quaternius Cars Pack',
    sourceUrl: 'https://quaternius.com/packs/cars.html',
    licenseUrl: 'https://creativecommons.org/publicdomain/zero/1.0/',
    license: 'CC0-1.0',
    redistributionAllowed: true,
    formats: ['FBX', 'OBJ', 'Blend'],
    modelCount: 8,
    notes: 'Official page lists 8 models and CC0; convert to GLB before browser use.'
  }
];

export function getTrafficAssetPack(id: string): TrafficAssetPackMetadata | undefined {
  return TRAFFIC_ASSET_PACKS.find((pack) => pack.id === id);
}

export function getTrafficAssetOptions(): readonly TrafficAssetPackMetadata[] {
  return TRAFFIC_ASSET_PACKS.filter((pack) => pack.redistributionAllowed);
}

/**
 * Selects a source for a traffic vehicle without pretending that a model file
 * exists locally. The renderer must keep the vehicle unbound until localUrl is
 * present and the GLTF loader succeeds.
 */
export function selectTrafficAsset(
  variantId: string,
  preferredPack: TrafficAssetPackId = 'kenney-car-kit'
): TrafficAssetBinding {
  const pack = getTrafficAssetPack(preferredPack) ?? TRAFFIC_ASSET_PACKS[0];
  return { packId: pack.id, variantId };
}

export function isTrafficAssetLoadable(binding: TrafficAssetBinding): boolean {
  return Boolean(binding.localUrl && getTrafficAssetPack(binding.packId)?.redistributionAllowed);
}
