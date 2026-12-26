import * as THREE from 'three';
import { Environment, EnvironmentOptions } from './environmentTypes';

const mountainMaterial = new THREE.MeshStandardMaterial({ color: 0x45494e, roughness: 1 });
const rockMaterial = new THREE.MeshStandardMaterial({ color: 0x68645d, roughness: 1 });
const buildingMaterial = new THREE.MeshStandardMaterial({ color: 0x303740, roughness: 0.7, metalness: 0.15 });
const glassMaterial = new THREE.MeshStandardMaterial({ color: 0x6b91a5, roughness: 0.25, metalness: 0.4, emissive: 0x101d24 });
const signMaterial = new THREE.MeshStandardMaterial({ color: 0x23634f, roughness: 0.75 });
const signTextMaterial = new THREE.MeshBasicMaterial({ color: 0xffe6a0 });
const fuelMaterial = new THREE.MeshStandardMaterial({ color: 0x2a2a2a, roughness: 0.8 });
const fuelLightMaterial = new THREE.MeshStandardMaterial({ color: 0xffb443, emissive: 0xb8540c, emissiveIntensity: 2 });

function seeded(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1103515245 * state + 12345) >>> 0;
    return state / 0x100000000;
  };
}

function mesh(name: string, geometry: THREE.BufferGeometry, material: THREE.Material): THREE.Mesh {
  const value = new THREE.Mesh(geometry, material);
  value.name = name;
  value.castShadow = true;
  value.receiveShadow = true;
  return value;
}

function createMountain(index: number, x: number, z: number, scale: number): THREE.Group {
  const mountain = new THREE.Group();
  mountain.name = `mountain:${index}`;
  mountain.position.set(x, 0, z);
  const base = mesh(`mountain-rock:${index}`, new THREE.ConeGeometry(18 * scale, 32 * scale, 7), mountainMaterial);
  base.position.y = 16 * scale;
  mountain.add(base);
  const snow = mesh(`mountain-snowcap:${index}`, new THREE.ConeGeometry(5 * scale, 9 * scale, 7), rockMaterial);
  snow.position.y = 31 * scale;
  mountain.add(snow);
  return mountain;
}

function createBuilding(index: number, x: number, z: number, height: number): THREE.Group {
  const building = new THREE.Group();
  building.name = `almaty-building:${index}`;
  building.position.set(x, height / 2, z);
  building.add(mesh(`building-body:${index}`, new THREE.BoxGeometry(8, height, 8), buildingMaterial));
  for (let floor = 1; floor < Math.floor(height / 2); floor += 1) {
    const windows = mesh(`building-windows:${index}:${floor}`, new THREE.BoxGeometry(7.3, 0.08, 0.16), glassMaterial);
    windows.position.set(0, -height / 2 + floor * 2, 4.05);
    building.add(windows);
  }
  return building;
}

function createSign(index: number, x: number, z: number, label: string): THREE.Group {
  const sign = new THREE.Group();
  sign.name = `road-sign:${label.toLowerCase()}:${index}`;
  sign.position.set(x, 0, z);
  const pole = mesh(`sign-pole:${index}`, new THREE.CylinderGeometry(0.08, 0.08, 3.2, 8), rockMaterial);
  pole.position.y = 1.6;
  sign.add(pole);
  const board = mesh(`sign-board:${label}:${index}`, new THREE.BoxGeometry(2.8, 0.9, 0.08), signMaterial);
  board.position.y = 3.2;
  sign.add(board);
  const marker = mesh(`sign-label:${label}:${index}`, new THREE.BoxGeometry(1.8, 0.12, 0.1), signTextMaterial);
  marker.position.set(0, 3.2, -0.07);
  sign.add(marker);
  return sign;
}

function createFuelStation(index: number, x: number, z: number): THREE.Group {
  const station = new THREE.Group();
  station.name = `fuel-station:${index}`;
  station.position.set(x, 0, z);
  const roof = mesh(`fuel-canopy:${index}`, new THREE.BoxGeometry(13, 0.35, 8), fuelLightMaterial);
  roof.position.y = 4.5;
  station.add(roof);
  for (const px of [-5.5, 5.5]) {
    const post = mesh(`fuel-canopy-post:${index}:${px}`, new THREE.BoxGeometry(0.25, 4.5, 0.25), fuelMaterial);
    post.position.set(px, 2.25, 0);
    station.add(post);
  }
  const shop = mesh(`fuel-shop:${index}`, new THREE.BoxGeometry(7, 3.5, 5), glassMaterial);
  shop.position.set(0, 1.75, -6);
  station.add(shop);
  const pump = mesh(`fuel-pump:${index}`, new THREE.BoxGeometry(1, 1.7, 0.7), fuelMaterial);
  pump.position.set(0, 0.85, 0);
  station.add(pump);
  return station;
}

export function createEnvironment(options: EnvironmentOptions = {}): Environment {
  const radius = options.radius ?? 260;
  const nextRandom = seeded(options.seed ?? 20261226);
  const group = new THREE.Group();
  group.name = 'rmz-almaty-environment';
  const signs: THREE.Object3D[] = [];
  const fuelStations: THREE.Object3D[] = [];
  const mountains: THREE.Object3D[] = [];

  for (let i = 0; i < 7; i += 1) {
    const angle = (i / 7) * Math.PI * 2;
    const mountain = createMountain(i, Math.cos(angle) * radius * 0.7, Math.sin(angle) * radius * 0.7 - 70, 0.8 + nextRandom() * 0.8);
    mountains.push(mountain);
    group.add(mountain);
  }
  for (let i = 0; i < 12; i += 1) {
    const side = i % 2 === 0 ? -1 : 1;
    group.add(createBuilding(i, side * (18 + nextRandom() * 45), -25 - i * 25, 10 + nextRandom() * 28));
  }
  for (const [index, item] of ['МЕДЕУ', 'АЛМАТЫ', 'САИНА', 'ОГРАНИЧЕНИЕ 80'].entries()) {
    const sign = createSign(index, index % 2 === 0 ? -6 : 6, -45 - index * 85, item);
    signs.push(sign);
    group.add(sign);
  }
  const station = createFuelStation(0, 22, -155);
  fuelStations.push(station);
  group.add(station);
  return { group, signs, fuelStations, mountains };
}
