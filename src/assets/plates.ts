import { CanvasTexture, Color, Group, Mesh, MeshBasicMaterial, PlaneGeometry, type Texture } from 'three';
import type { PlateOptions } from './types';

export function createKazakhstanPlateTexture(options: PlateOptions): Texture | undefined {
  if (typeof document === 'undefined') return undefined;
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 128;
  const context = canvas.getContext('2d');
  if (!context) return undefined;
  context.fillStyle = '#f8fafc'; context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = '#111827'; context.lineWidth = 5; context.strokeRect(2, 2, 508, 124);
  context.fillStyle = '#111827'; context.font = 'bold 56px Arial'; context.textAlign = 'center'; context.textBaseline = 'middle';
  context.fillText(options.text.toUpperCase().slice(0, 10), 280, 66);
  context.fillStyle = '#0b5cab'; context.fillRect(420, 2, 88, 124);
  context.fillStyle = '#f8fafc'; context.font = 'bold 26px Arial'; context.fillText(options.region ?? 'KZ', 464, 92);
  return new CanvasTexture(canvas);
}

export function createKazakhstanPlate(options: PlateOptions): Group {
  const group = new Group(); group.name = 'kazakhstan-plate';
  const texture = createKazakhstanPlateTexture(options);
  const material = new MeshBasicMaterial({ color: texture ? new Color('#ffffff') : new Color('#f8fafc') });
  if (texture) material.map = texture;
  const mesh = new Mesh(new PlaneGeometry(options.width ?? 0.5, options.height ?? 0.125), material);
  mesh.name = 'kazakhstan-plate-surface'; group.add(mesh);
  return group;
}
