import RAPIER from '@dimforge/rapier3d-compat';

export interface PhysicsBody { body: RAPIER.RigidBody; collider: RAPIER.Collider; }
export type PhysicsAuthority = 'runtime' | 'rapier';

export async function createPhysicsWorld() {
  await RAPIER.init();
  const world = new RAPIER.World({ x: 0, y: -9.81, z: 0 });
  world.integrationParameters.dt = 1 / 60;
  return world;
}

export function addVehicleBody(world: RAPIER.World, massKg: number): PhysicsBody {
  const body = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setAdditionalMass(massKg).setTranslation(0, .5, 0));
  const collider = world.createCollider(RAPIER.ColliderDesc.cuboid(.9, .3, 1.8).setFriction(.9), body);
  return { body, collider };
}

/** Runtime-authoritative bridge: Rapier handles contacts, while VehicleRuntime owns longitudinal force. */
export function syncRuntimeVelocity(body: RAPIER.RigidBody, speedMps: number, lateralMps = 0): void {
  body.setLinvel({ x: lateralMps, y: 0, z: -Math.max(0, speedMps) }, true);
}

export function applyRapierDriveForce(body: RAPIER.RigidBody, forceN: number, dt = 1 / 60): void {
  body.applyImpulse({ x: 0, y: 0, z: -forceN * dt }, true);
}
