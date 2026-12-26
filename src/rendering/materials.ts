import * as THREE from 'three';

export interface SurfacePalette {
  wetness?: number;
  night?: boolean;
}

/** Shared PBR materials keep the scene visually coherent and reduce allocations. */
export function createSurfacePalette(options: SurfacePalette = {}) {
  const wetness = THREE.MathUtils.clamp(options.wetness ?? 0.18, 0, 1);
  const night = options.night ?? true;
  return {
    asphalt: new THREE.MeshStandardMaterial({
      color: night ? 0x161a1e : 0x292d31,
      roughness: 0.78 - wetness * 0.42,
      metalness: 0.08 + wetness * 0.2,
      envMapIntensity: 0.7 + wetness,
    }),
    laneMarking: new THREE.MeshStandardMaterial({
      color: 0xe8d59c,
      roughness: 0.48,
      metalness: 0.08,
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
    concrete: new THREE.MeshStandardMaterial({ color: 0x687077, roughness: 0.7, metalness: 0.28 }),
    tunnel: new THREE.MeshStandardMaterial({ color: 0x242a2f, roughness: 0.88, metalness: 0.08 }),
    emissiveLamp: new THREE.MeshStandardMaterial({ color: 0xffc77a, emissive: 0xff7a22, emissiveIntensity: 2.4 }),
  };
}

export function configureRenderer(renderer: THREE.WebGLRenderer): void {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
}

