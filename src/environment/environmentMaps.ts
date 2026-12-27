import * as THREE from 'three';
import { RGBELoader } from 'three/examples/jsm/loaders/RGBELoader.js';
import { getPublicEnvironmentAsset } from './publicAssets';

export type EnvironmentMapPreset = 'sunset' | 'night';
const presetIds: Record<EnvironmentMapPreset, string> = { sunset: 'zwartkops-straight-sunset', night: 'clarens-night-01' };

export async function loadEnvironmentMap(renderer: THREE.WebGLRenderer, preset: EnvironmentMapPreset): Promise<THREE.Texture> {
  const asset = getPublicEnvironmentAsset(presetIds[preset]);
  if (!asset?.localPath) throw new Error(`Environment asset is not bundled: ${preset}`);
  const hdr = await new RGBELoader().loadAsync(`${import.meta.env.BASE_URL}${asset.localPath}`);
  const pmrem = new THREE.PMREMGenerator(renderer);
  pmrem.compileEquirectangularShader();
  const environment = pmrem.fromEquirectangular(hdr).texture;
  hdr.dispose();
  pmrem.dispose();
  return environment;
}

export async function applyEnvironmentMap(renderer: THREE.WebGLRenderer, scene: THREE.Scene, preset: EnvironmentMapPreset): Promise<THREE.Texture> {
  const texture = await loadEnvironmentMap(renderer, preset);
  scene.environment = texture;
  return texture;
}
