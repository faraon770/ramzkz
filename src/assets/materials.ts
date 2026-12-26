import { Color, Mesh, MeshPhysicalMaterial, Object3D, type Material, type Texture } from 'three';
import type { VehicleMaterialHooks } from './types';

export function createVehicleMaterials(options: VehicleMaterialHooks = {}): MeshPhysicalMaterial {
  const material = new MeshPhysicalMaterial({
    color: new Color(options.bodyColor ?? '#a7b0bd'),
    metalness: options.metalness ?? 0.72,
    roughness: options.roughness ?? 0.24,
    clearcoat: 0.65,
    clearcoatRoughness: 0.16,
  });
  if (options.bodyTexture) material.map = options.bodyTexture;
  return material;
}

export function applyVehicleMaterials(root: Object3D, options: VehicleMaterialHooks = {}): Material[] {
  const body = createVehicleMaterials(options);
  const glass = new MeshPhysicalMaterial({ color: new Color(options.glassColor ?? '#172333'), metalness: 0.15, roughness: 0.08, transmission: 0.18, transparent: true, opacity: 0.82 });
  const materials: Material[] = [body, glass];
  root.traverse((node) => {
    if (!(node instanceof Mesh)) return;
    const name = node.name.toLowerCase();
    node.material = name.includes('glass') || name.includes('window') ? glass : body;
  });
  return materials;
}

export function applyBodyTexture(material: Material, texture: Texture): void {
  if (material instanceof MeshPhysicalMaterial) {
    material.map = texture;
    material.needsUpdate = true;
  }
}
