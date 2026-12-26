import * as THREE from 'three';

export interface LightingPreset {
  ambient: number;
  sun: number;
  fog: number;
  color: THREE.Color;
}

export const NIGHT_ALMATY: LightingPreset = {
  ambient: 0.32,
  sun: 0.12,
  fog: 0.012,
  color: new THREE.Color(0x9bb2d1),
};

export function createLighting(preset: LightingPreset = NIGHT_ALMATY): THREE.Group {
  const group = new THREE.Group();
  group.name = 'rmz-lighting-rig';
  const ambient = new THREE.HemisphereLight(0x8fa8c9, 0x11151c, preset.ambient);
  ambient.name = 'sky-fill';
  group.add(ambient);
  const moon = new THREE.DirectionalLight(preset.color, preset.sun);
  moon.name = 'moon-key';
  moon.position.set(-35, 55, 20);
  moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 2048);
  moon.shadow.camera.near = 1;
  moon.shadow.camera.far = 180;
  moon.shadow.camera.left = -70;
  moon.shadow.camera.right = 70;
  moon.shadow.camera.top = 70;
  moon.shadow.camera.bottom = -70;
  group.add(moon);
  return group;
}

export function createStreetLamp(position: THREE.Vector3, color = 0xffb46b): THREE.Group {
  const lamp = new THREE.Group();
  lamp.name = 'street-lamp';
  lamp.position.copy(position);
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.07, 4.2, 8), new THREE.MeshStandardMaterial({ color: 0x252a2f, metalness: 0.75, roughness: 0.35 }));
  pole.position.y = 2.1;
  lamp.add(pole);
  const light = new THREE.PointLight(color, 5, 15, 2);
  light.position.y = 4.1;
  light.castShadow = true;
  lamp.add(light);
  const glow = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 8), new THREE.MeshBasicMaterial({ color, toneMapped: false }));
  glow.position.y = 4.1;
  lamp.add(glow);
  return lamp;
}

