export type DriveMode = 'auto' | 'manual';
export interface VehicleSpec { id: string; name: string; massKg: number; powerKw: number; grip: number; gears: number[]; drag: number; }
export interface VehicleState { speedMps: number; positionM: number; lateralM: number; rpm: number; gear: number; fuel: number; damage: number; }
export const FIXED_STEP = 1 / 60;

export class VehicleRuntime {
  readonly state: VehicleState = { speedMps: 0, positionM: 0, lateralM: 0, rpm: 850, gear: 1, fuel: 1, damage: 0 };
  constructor(public readonly spec: VehicleSpec, public mode: DriveMode = 'auto') {}
  step(input: { throttle: number; brake: number; steer: number; handbrake?: boolean }, dt = FIXED_STEP) {
    const throttle = Math.max(0, Math.min(1, input.throttle));
    const brake = Math.max(0, Math.min(1, input.brake));
    const traction = this.spec.grip * (input.handbrake ? .35 : 1);
    const acceleration = throttle * this.spec.powerKw * 0.018 / this.spec.massKg * 1000 - brake * 13 - this.spec.drag * this.state.speedMps ** 2;
    this.state.speedMps = Math.max(0, this.state.speedMps + acceleration * dt);
    this.state.positionM += this.state.speedMps * dt;
    this.state.lateralM += input.steer * traction * Math.min(1, this.state.speedMps / 8) * dt;
    if (this.mode === 'auto') this.state.gear = Math.max(1, Math.min(this.spec.gears.length, Math.floor(this.state.speedMps / 8) + 1));
    this.state.rpm = Math.max(850, Math.min(7800, 850 + this.state.speedMps * 420 / this.state.gear));
    this.state.fuel = Math.max(0, this.state.fuel - throttle * dt * .0008);
    return this.state;
  }
  collide(impact: number) { this.state.damage = Math.min(1, this.state.damage + Math.max(0, impact) / 5); this.state.speedMps *= .35; }
  repair() { this.state.damage = 0; }
}

export const VEHICLE_SPECS: VehicleSpec[] = [
  ['e34','BMW E34 M5 3.8',1650,250,.92,[3.8,2.2,1.5,1.0,.8],.002], ['e60','BMW E60 M5 V10',1830,373,.88,[3.1,2.1,1.6,1.2,.9,.7],.002],
  ['priora','Lada Priora 1.6 Turbo',1200,110,.78,[3.6,2.1,1.4,1,.8],.002], ['camry70','Toyota Camry XV70',1590,224,.86,[3.5,2.1,1.4,1,.7],.002],
  ['camry80','Toyota Camry XV80 Hybrid',1680,165,.9,[3.2,1.9,1.2,.8],.0018], ['w124','Mercedes W124 E500',1710,240,.9,[3.8,2.2,1.4,1,.8],.002],
  ['gs430','Lexus GS430',1730,208,.87,[3.5,2.1,1.4,1,.8],.002], ['ls460','Lexus LS460 AWD',1940,255,.93,[3.3,2.1,1.5,1,.75],.0022],
  ['g63','Mercedes-AMG G63',2560,430,.82,[3.0,2.0,1.4,1,.75],.003]
].map(([id,name,massKg,powerKw,grip,gears,drag])=>({id,name,massKg,powerKw,grip,gears,drag} as VehicleSpec));

export class FixedStepLoop { private accumulator = 0; constructor(private readonly update: (dt: number) => void) {} tick(frameDt: number) { this.accumulator += Math.min(frameDt, .25); while (this.accumulator >= FIXED_STEP) { this.update(FIXED_STEP); this.accumulator -= FIXED_STEP; } } }
