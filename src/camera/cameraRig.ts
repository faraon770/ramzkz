import * as THREE from 'three';

export type CameraMode = 'cockpit' | 'hood' | 'chase' | 'photo';

export interface CameraRigOptions {
  fov?: number;
  near?: number;
  far?: number;
  followSmoothing?: number;
}

export interface CameraRigPose {
  position: THREE.Vector3;
  lookAt: THREE.Vector3;
  fov: number;
}

const DEFAULT_POSES: Record<Exclude<CameraMode, 'photo'>, CameraRigPose> = {
  cockpit: { position: new THREE.Vector3(0, 1.05, 0.25), lookAt: new THREE.Vector3(0, 1, -8), fov: 78 },
  hood: { position: new THREE.Vector3(0, 1.25, -1.55), lookAt: new THREE.Vector3(0, 1, -12), fov: 72 },
  chase: { position: new THREE.Vector3(0, 2.4, 6.2), lookAt: new THREE.Vector3(0, 1, -3), fov: 70 },
};

/** Presentation-only camera rig. Vehicle physics remains independent of camera mode. */
export class CameraRig {
  readonly camera: THREE.PerspectiveCamera;
  readonly target = new THREE.Object3D();
  private mode: CameraMode = 'chase';
  private smoothing: number;
  private photoPose: CameraRigPose = {
    position: new THREE.Vector3(5, 3, 8),
    lookAt: new THREE.Vector3(0, 1, 0),
    fov: 55,
  };

  constructor(options: CameraRigOptions = {}) {
    this.camera = new THREE.PerspectiveCamera(options.fov ?? 70, 1, options.near ?? 0.05, options.far ?? 1500);
    this.smoothing = Math.max(0.01, Math.min(1, options.followSmoothing ?? 0.18));
  }

  get currentMode(): CameraMode { return this.mode; }

  setMode(mode: CameraMode): void { this.mode = mode; }

  cycle(): CameraMode {
    const modes: CameraMode[] = ['cockpit', 'hood', 'chase', 'photo'];
    this.mode = modes[(modes.indexOf(this.mode) + 1) % modes.length];
    return this.mode;
  }

  setPhotoPose(pose: Partial<CameraRigPose>): void {
    if (pose.position) this.photoPose.position.copy(pose.position);
    if (pose.lookAt) this.photoPose.lookAt.copy(pose.lookAt);
    if (pose.fov !== undefined) this.photoPose.fov = THREE.MathUtils.clamp(pose.fov, 20, 110);
  }

  update(vehicle: THREE.Object3D, dt: number, photoPose?: Partial<CameraRigPose>): void {
    if (photoPose) this.setPhotoPose(photoPose);
    const desired = this.mode === 'photo' ? this.photoPose : DEFAULT_POSES[this.mode];
    const worldPosition = desired.position.clone().applyMatrix4(vehicle.matrixWorld);
    const worldLookAt = desired.lookAt.clone().applyMatrix4(vehicle.matrixWorld);
    const alpha = 1 - Math.pow(1 - this.smoothing, Math.max(0, dt) * 60);
    this.camera.position.lerp(worldPosition, alpha);
    this.target.position.lerp(worldLookAt, alpha);
    this.camera.lookAt(this.target.position);
    this.camera.fov = THREE.MathUtils.lerp(this.camera.fov, desired.fov, alpha);
    this.camera.updateProjectionMatrix();
  }

  resize(width: number, height: number): void {
    this.camera.aspect = Math.max(0.1, width / Math.max(1, height));
    this.camera.updateProjectionMatrix();
  }
}
