import * as THREE from 'three';
import { Environment, EnvironmentOptions } from './environmentTypes';
import { createStreetLamp } from '../rendering/lighting';
import { createSurfacePalette } from '../rendering/materials';

const palette = createSurfacePalette({ wetness: 0.12, night: false });
const mountainMaterial = new THREE.MeshPhysicalMaterial({ color: 0x68777b, roughness: 0.96, metalness: 0.02 });
const rockMaterial = palette.concrete;
const buildingMaterial = new THREE.MeshPhysicalMaterial({ color: 0x9a8f83, roughness: 0.72, metalness: 0.12, clearcoat: 0.08 });
const glassMaterial = new THREE.MeshPhysicalMaterial({ color: 0x9cc4d3, roughness: 0.16, metalness: 0.22, transmission: 0.22, transparent: true, opacity: 0.78, clearcoat: 0.6 });
const signMaterial = new THREE.MeshPhysicalMaterial({ color: 0x17624f, roughness: 0.48, metalness: 0.1, clearcoat: 0.25 });
const signTextMaterial = new THREE.MeshBasicMaterial({ color: 0xffe6a0 });
const fuelMaterial = new THREE.MeshPhysicalMaterial({ color: 0x2a2a2a, roughness: 0.55, metalness: 0.55 });
const fuelLightMaterial = new THREE.MeshPhysicalMaterial({ color: 0xffb443, emissive: 0xb8540c, emissiveIntensity: 2, clearcoat: 0.35 });
const treeTrunkMaterial = new THREE.MeshPhysicalMaterial({ color: 0x554238, roughness: 0.92 });
const treeCanopyMaterial = new THREE.MeshPhysicalMaterial({ color: 0x2e6b45, roughness: 0.88, clearcoat: 0.04 });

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

function createTree(index: number, x: number, z: number, scale: number): THREE.Group {
  const tree = new THREE.Group();
  tree.name = `almaty-tree:${index}`;
  tree.position.set(x, 0, z);
  const trunk = mesh(`tree-trunk:${index}`, new THREE.CylinderGeometry(0.22 * scale, 0.34 * scale, 2.8 * scale, 8), treeTrunkMaterial);
  trunk.position.y = 1.4 * scale;
  tree.add(trunk);
  const canopy = mesh(`tree-canopy:${index}`, new THREE.IcosahedronGeometry(1.7 * scale, 1), treeCanopyMaterial);
  canopy.position.y = 3.5 * scale;
  canopy.scale.set(1, 1.2, 1);
  tree.add(canopy);
  return tree;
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
  const buildings: THREE.Object3D[] = [];
  const streetLamps: THREE.Object3D[] = [];
  const trees: THREE.Object3D[] = [];

  for (let i = 0; i < 7; i += 1) {
    const angle = (i / 7) * Math.PI * 2;
    const mountain = createMountain(i, Math.cos(angle) * radius * 0.7, Math.sin(angle) * radius * 0.7 - 70, 0.8 + nextRandom() * 0.8);
    mountains.push(mountain);
    group.add(mountain);
  }
  for (let i = 0; i < 12; i += 1) {
    const side = i % 2 === 0 ? -1 : 1;
    const building = createBuilding(i, side * (24 + nextRandom() * 58), -25 - i * 25, 10 + nextRandom() * 28);
    buildings.push(building);
    group.add(building);
  }
  for (let i = 0; i < 22; i += 1) {
    const side = i % 2 === 0 ? -1 : 1;
    const tree = createTree(i, side * (14 + nextRandom() * 12), -8 - i * 18, 0.8 + nextRandom() * 0.55);
    trees.push(tree);
    group.add(tree);
  }
  for (let i = 0; i < 12; i += 1) {
    const side = i % 2 === 0 ? -1 : 1;
    const lamp = createStreetLamp(new THREE.Vector3(side * 6.8, 0, -18 - i * 24), 0xffd49b);
    lamp.name = `street-lamp:${i}`;
    streetLamps.push(lamp);
    group.add(lamp);
  }
  for (const [index, item] of ['МЕДЕУ', 'АЛМАТЫ', 'САИНА', 'ОГРАНИЧЕНИЕ 80'].entries()) {
    const sign = createSign(index, index % 2 === 0 ? -6 : 6, -45 - index * 85, item);
    signs.push(sign);
    group.add(sign);
  }
  const station = createFuelStation(0, 22, -155);
  fuelStations.push(station);
  group.add(station);
  return { group, signs, fuelStations, mountains, buildings, streetLamps, trees };
}
