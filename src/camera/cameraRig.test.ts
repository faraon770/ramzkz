import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import { CameraRig } from './cameraRig';

describe('CameraRig', () => {
  it('switches between all driving and photo modes', () => {
    const rig = new CameraRig();
    expect(rig.currentMode).toBe('chase');
    expect(rig.cycle()).toBe('photo');
    expect(rig.cycle()).toBe('cockpit');
    expect(rig.cycle()).toBe('hood');
  });

  it('follows a vehicle transform and applies mode FOV', () => {
    const rig = new CameraRig({ followSmoothing: 1 });
    const vehicle = new THREE.Object3D();
    vehicle.position.set(10, 0, -4);
    vehicle.updateMatrixWorld(true);
    rig.setMode('hood');
    rig.update(vehicle, 1 / 60);
    expect(rig.camera.position.x).toBeCloseTo(10, 4);
    expect(rig.camera.position.z).toBeCloseTo(-5.55, 4);
    expect(rig.camera.fov).toBe(72);
  });
});
