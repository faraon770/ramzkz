export type PublicAssetKind = 'hdri' | 'pbr-surface';

export interface PublicEnvironmentAsset {
  id: string;
  name: string;
  kind: PublicAssetKind;
  provider: 'Poly Haven' | 'ambientCG';
  license: 'CC0';
  sourceUrl: string;
  localPath?: string;
  note: string;
}

/** Only assets with an explicit CC0 statement are listed here. */
export const PUBLIC_ENVIRONMENT_ASSETS: readonly PublicEnvironmentAsset[] = [
  { id: 'zwartkops-straight-sunset', name: 'Zwartkops Straight Sunset', kind: 'hdri', provider: 'Poly Haven', license: 'CC0', sourceUrl: 'https://polyhaven.com/a/zwartkops_straight_sunset', localPath: 'assets/environment/zwartkops_straight_sunset_1k.hdr', note: 'Warm sunset environment for reflective road and vehicle materials.' },
  { id: 'clarens-night-01', name: 'Clarens Night 01', kind: 'hdri', provider: 'Poly Haven', license: 'CC0', sourceUrl: 'https://polyhaven.com/a/clarens_night_01', localPath: 'assets/environment/clarens_night_01_1k.hdr', note: 'Cool night environment for night lighting and clearcoat reflections.' },
  { id: 'ambientcg-pbr-surfaces', name: 'ambientCG PBR surface library', kind: 'pbr-surface', provider: 'ambientCG', license: 'CC0', sourceUrl: 'https://ambientcg.com/', note: 'Approved source for future asphalt, concrete and road-detail maps; no remote asset is fetched at runtime.' },
];

export function getPublicEnvironmentAsset(id: string): PublicEnvironmentAsset | undefined {
  return PUBLIC_ENVIRONMENT_ASSETS.find((asset) => asset.id === id);
}
