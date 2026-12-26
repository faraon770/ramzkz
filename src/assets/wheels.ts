import type { Object3D } from 'three';
import type { WheelHooks } from './types';

export function createWheelHooks(wheels: Object3D[]): WheelHooks {
  const frontWheels = wheels.filter((wheel) => /front|f[lr]/i.test(wheel.name));
  return {
    wheels,
    rotate(speedMps, dt) {
      const angle = speedMps * dt / 0.34;
      wheels.forEach((wheel) => { wheel.rotateX(angle); });
    },
    steer(angleRadians) {
      frontWheels.forEach((wheel) => { wheel.rotation.y = angleRadians; });
    },
  };
}

export function findWheelNodes(root: Object3D): Object3D[] {
  const wheels: Object3D[] = [];
  root.traverse((node) => { if (/wheel|tire|tyre/i.test(node.name)) wheels.push(node); });
  return wheels;
}
