import RAPIER from '@dimforge/rapier3d-compat';

export interface PhysicsBody { body: RAPIER.RigidBody; collider: RAPIER.Collider; }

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
