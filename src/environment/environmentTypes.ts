import * as THREE from 'three';

export interface EnvironmentOptions {
  seed?: number;
  radius?: number;
}

export interface Environment {
  group: THREE.Group;
  signs: THREE.Object3D[];
  fuelStations: THREE.Object3D[];
  mountains: THREE.Object3D[];
  buildings: THREE.Object3D[];
  streetLamps: THREE.Object3D[];
  trees: THREE.Object3D[];
}
