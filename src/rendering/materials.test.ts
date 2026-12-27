import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { createSurfacePalette } from './materials';

describe('PBR rendering contract', () => {
  it('defaults to a daylight palette with physical asphalt', () => {
    const palette = createSurfacePalette();
    expect(palette.asphalt).toBeInstanceOf(THREE.MeshPhysicalMaterial);
    expect(palette.asphalt.normalMap).toBeTruthy();
    expect(palette.asphalt.roughnessMap).toBeTruthy();
    expect(palette.asphalt.clearcoat).toBeGreaterThan(0);
  });

  it('supports a wet night palette without changing the material contract', () => {
    const palette = createSurfacePalette({ wetness: 1, night: true });
    expect(palette.asphalt).toBeInstanceOf(THREE.MeshPhysicalMaterial);
    expect(palette.asphalt.roughness).toBeLessThan(0.4);
    expect(palette.laneMarking.emissiveIntensity).toBeGreaterThan(0);
  });
});
