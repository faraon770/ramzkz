import * as THREE from 'three';

export interface SurfacePalette {
  wetness?: number;
  night?: boolean;
}

function makeDataTexture(width: number, height: number, paint: (x: number, y: number) => [number, number, number, number]): THREE.DataTexture {
  const data = new Uint8Array(width * height * 4);
  for (let y = 0; y < height; y += 1) {
    for (let x = 0; x < width; x += 1) {
      const [r, g, b, a] = paint(x, y);
      const offset = (y * width + x) * 4;
      data[offset] = r; data[offset + 1] = g; data[offset + 2] = b; data[offset + 3] = a;
    }
  }
  const texture = new THREE.DataTexture(data, width, height, THREE.RGBAFormat);
  texture.colorSpace = THREE.NoColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;
  return texture;
}

function asphaltMaps(): { normalMap: THREE.DataTexture; roughnessMap: THREE.DataTexture } {
  const normalMap = makeDataTexture(32, 32, (x, y) => {
    const grain = ((x * 17 + y * 31) % 19) - 9;
    return [128 + grain, 128 + grain, 255, 255];
  });
  const roughnessMap = makeDataTexture(32, 32, (x, y) => {
    const variation = (x * 13 + y * 7) % 24;
    return [174 + variation, 174 + variation, 174 + variation, 255];
  });
  normalMap.repeat.set(8, 48);
  roughnessMap.repeat.set(8, 48);
  return { normalMap, roughnessMap };
}

/** Shared PBR materials keep the scene visually coherent and reduce allocations. */
export function createSurfacePalette(options: SurfacePalette = {}) {
  const wetness = THREE.MathUtils.clamp(options.wetness ?? 0.18, 0, 1);
  const night = options.night ?? false;
  const maps = asphaltMaps();
  return {
    asphalt: new THREE.MeshPhysicalMaterial({
      color: night ? 0x161a1e : 0x292d31,
      roughness: 0.78 - wetness * 0.46,
      metalness: 0.08 + wetness * 0.18,
      envMapIntensity: 0.7 + wetness,
      normalMap: maps.normalMap,
      roughnessMap: maps.roughnessMap,
      clearcoat: 0.15 + wetness * 0.65,
      clearcoatRoughness: 0.24 - wetness * 0.12,
    }),
    laneMarking: new THREE.MeshPhysicalMaterial({
      color: 0xe8d59c,
      roughness: 0.48,
      metalness: 0.08,
      clearcoat: 0.25,
      emissive: night ? 0x3b2a12 : 0x171006,
      emissiveIntensity: night ? 0.7 : 0.15,
    }),
    wetReflection: new THREE.MeshBasicMaterial({
      color: night ? 0x34485a : 0x50606c,
      transparent: true,
      opacity: 0.08 + wetness * 0.16,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
    concrete: new THREE.MeshPhysicalMaterial({ color: 0x687077, roughness: 0.7, metalness: 0.18, clearcoat: 0.08 }),
    tunnel: new THREE.MeshPhysicalMaterial({ color: 0x242a2f, roughness: 0.88, metalness: 0.08, clearcoat: 0.05 }),
    emissiveLamp: new THREE.MeshPhysicalMaterial({ color: 0xffc77a, emissive: 0xff7a22, emissiveIntensity: 2.4, clearcoat: 0.35 }),
  };
}

export function configureRenderer(renderer: THREE.WebGLRenderer): void {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
}

