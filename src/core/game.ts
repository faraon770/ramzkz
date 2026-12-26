export type DriveMode = 'auto' | 'manual';
export type DriveTrain = 'fwd' | 'rwd' | 'awd';
export interface VehicleSpec {
  id: string; name: string; massKg: number; powerKw: number; peakTorqueNm: number;
  grip: number; gears: number[]; finalDrive: number; wheelRadiusM: number; drag: number;
  frontalAreaM2: number; rollingResistance: number; drivetrainEfficiency: number;
  redlineRpm: number; idleRpm: number; brakeForceN: number; driveTrain: DriveTrain;
}
export interface VehicleState { speedMps: number; positionM: number; lateralM: number; rpm: number; gear: number; fuel: number; damage: number; }
export const FIXED_STEP = 1 / 60;
const G = 9.81; const AIR_DENSITY = 1.225;
export class VehicleRuntime {
  readonly state: VehicleState = { speedMps: 0, positionM: 0, lateralM: 0, rpm: 850, gear: 1, fuel: 1, damage: 0 };
  constructor(public readonly spec: VehicleSpec, public mode: DriveMode = 'auto') { this.state.rpm = spec.idleRpm; }
  private engineTorque(rpm: number): number {
    const x = Math.max(0, Math.min(1, (rpm - 1200) / (this.spec.redlineRpm - 1200)));
    return this.spec.peakTorqueNm * (x < .35 ? .82 + x * .5 : 1 - (x - .35) * .28);
  }
  step(input: { throttle: number; brake: number; steer: number; handbrake?: boolean }, dt = FIXED_STEP) {
    const throttle = Math.max(0, Math.min(1, input.throttle)), brake = Math.max(0, Math.min(1, input.brake));
    const ratio = this.spec.gears[this.state.gear - 1] ?? this.spec.gears.at(-1)!;
    const wheelRpm = this.state.speedMps / (2 * Math.PI * this.spec.wheelRadiusM) * 60;
    const rpm = Math.max(this.spec.idleRpm, wheelRpm * ratio * this.spec.finalDrive);
    if (this.mode === 'auto') {
      if (rpm > this.spec.redlineRpm * .93 && this.state.gear < this.spec.gears.length) this.state.gear++;
      else if (rpm < 1800 && this.state.gear > 1) this.state.gear--;
    }
    this.state.rpm = Math.min(this.spec.redlineRpm, rpm);
    const currentRatio = this.spec.gears[this.state.gear - 1] ?? ratio;
    const driveForce = throttle * this.engineTorque(this.state.rpm) * currentRatio * this.spec.finalDrive * this.spec.drivetrainEfficiency / this.spec.wheelRadiusM;
    const tractionLimit = this.spec.grip * this.massForTraction() * G;
    const aero = .5 * AIR_DENSITY * this.spec.drag * this.spec.frontalAreaM2 * this.state.speedMps ** 2;
    const rolling = this.spec.rollingResistance * this.spec.massKg * G;
    const brakeForce = brake * this.spec.brakeForceN * (input.handbrake ? 1.2 : 1);
    this.state.speedMps = Math.max(0, this.state.speedMps + (Math.min(driveForce, tractionLimit) - aero - rolling - brakeForce) / this.spec.massKg * dt);
    this.state.positionM += this.state.speedMps * dt;
    this.state.lateralM += input.steer * this.spec.grip * Math.min(1, this.state.speedMps / 12) * dt;
    this.state.fuel = Math.max(0, this.state.fuel - throttle * (.00055 + this.state.rpm / this.spec.redlineRpm * .00045) * dt);
    return this.state;
  }
  private massForTraction() { return this.spec.massKg * (this.spec.driveTrain === 'awd' ? .82 : .58) * (this.state.damage > .5 ? .85 : 1); }
  collide(impact: number) { this.state.damage = Math.min(1, this.state.damage + Math.max(0, impact) / 5); this.state.speedMps *= .35; }
  repair() { this.state.damage = 0; }
}
type Raw = [string,string,number,number,number,number,number,number[],number,number,number,number,number,number,number,number,DriveTrain];
const raw: Raw[] = [
 ['e34','BMW E34 M5 3.8',1650,250,360,.92,3.8,[3.8,2.2,1.52,1.22,1,.8],3.91,.33,2.25,.014,.86,7200,850,11000,'rwd'],
 ['e60','BMW E60 M5 V10',1830,373,520,.88,4.1,[2.81,1.81,1.3,1,.83,.69],3.62,.32,2.25,.014,.84,8250,900,12000,'rwd'],
 ['priora','Lada Priora 1.6 Turbo',1200,110,190,.78,3.6,[3.64,2.14,1.48,1.12,.89],4.1,.32,2.05,.015,.83,6500,850,8500,'fwd'],
 ['camry70','Toyota Camry XV70',1590,224,360,.86,3.5,[3.36,2.06,1.42,1.03,.77,.63],3.63,.29,2.25,.014,.86,6600,800,10500,'fwd'],
 ['camry80','Toyota Camry XV80 Hybrid',1680,165,221,.9,3.2,[2.8,1.8,1.2,.85],3.54,.28,2.25,.013,.9,6000,800,10500,'fwd'],
 ['w124','Mercedes W124 E500',1710,240,480,.9,3.8,[3.87,2.25,1.45,1,.8],3.27,.31,2.18,.014,.84,6200,750,11000,'rwd'],
 ['gs430','Lexus GS430',1730,208,441,.87,3.5,[3.52,2.04,1.4,1,.71],3.27,.31,2.25,.014,.85,6200,750,11000,'rwd'],
 ['ls460','Lexus LS460 AWD',1940,255,500,.93,3.3,[3.3,2.1,1.5,1,.77,.63],3.13,.29,2.25,.015,.86,6500,700,12000,'awd'],
 ['g63','Mercedes-AMG G63',2560,430,850,.82,3,[4.38,2.86,1.92,1.37,1,.82,.73],3.45,.55,2.45,.018,.82,6500,700,14500,'awd'],
];
export const VEHICLE_SPECS: VehicleSpec[] = raw.map(([id,name,massKg,powerKw,peakTorqueNm,grip,_unused,gears,finalDrive,wheelRadiusM,frontalAreaM2,rollingResistance,drivetrainEfficiency,redlineRpm,idleRpm,brakeForceN,driveTrain]) => ({id,name,massKg,powerKw,peakTorqueNm,grip,gears,finalDrive,wheelRadiusM,drag:id === 'g63' ? .42 : .31,frontalAreaM2,rollingResistance,drivetrainEfficiency,redlineRpm,idleRpm,brakeForceN,driveTrain}));
export class FixedStepLoop { private accumulator = 0; constructor(private readonly update: (dt: number) => void) {} tick(frameDt: number) { this.accumulator += Math.min(frameDt, .25); while (this.accumulator >= FIXED_STEP) { this.update(FIXED_STEP); this.accumulator -= FIXED_STEP; } } }
