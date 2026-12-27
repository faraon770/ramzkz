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
    expect(rig.camera.position.z).toBeCloseTo(-5.62, 4);
    expect(rig.camera.fov).toBe(72);
  });

  it('keeps a complete vehicle in the chase framing and exposes stable anchors', () => {
    const rig = new CameraRig({ followSmoothing: 1, vehicleLength: 5.1, vehicleHeight: 1.6 });
    const chase = rig.getAnchor('chase');
    expect(chase.position.z).toBeGreaterThan(7.8);
    expect(chase.position.y).toBeGreaterThan(2.7);
    expect(rig.getAnchor('cockpit').fov).toBe(78);
    expect(rig.getAnchor('hood').position.z).toBeLessThan(0);
  });
});
