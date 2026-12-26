import { VEHICLE_SPECS, type VehicleSpec } from '../core/game';
import type { GarageCar, UpgradeStage } from '../garage/types';

export interface TuningCost { stage: number; engine: number; drivetrain: number; wheels: number; color: number; plate: number; tint: number; }
export const TUNING_COSTS: Record<UpgradeStage, TuningCost> = {
  0: { stage: 0, engine: 0, drivetrain: 0, wheels: 0, color: 0, plate: 0, tint: 0 },
  1: { stage: 1800, engine: 1800, drivetrain: 1200, wheels: 500, color: 250, plate: 100, tint: 300 },
  2: { stage: 4200, engine: 4200, drivetrain: 2800, wheels: 900, color: 250, plate: 100, tint: 300 },
  3: { stage: 9000, engine: 9000, drivetrain: 6000, wheels: 1800, color: 250, plate: 100, tint: 300 },
};

export function getTunedSpec(car: GarageCar): VehicleSpec {
  const base = VEHICLE_SPECS.find((spec) => spec.id === car.vehicleId);
  if (!base) throw new Error(`Unknown vehicle: ${car.vehicleId}`);
  const stage = car.customization.stage;
  const powerMultiplier = [1, 1.08, 1.17, 1.27][stage];
  const gripMultiplier = 1 + stage * .025 + (car.customization.drivetrain === 'awd' ? .08 : 0);
  return {
    ...base,
    powerKw: Math.round(base.powerKw * powerMultiplier),
    peakTorqueNm: Math.round(base.peakTorqueNm * powerMultiplier),
    grip: Math.min(1.2, base.grip * gripMultiplier),
    drivetrainEfficiency: Math.min(.92, base.drivetrainEfficiency + stage * .01),
    drag: car.customization.drivetrain === 'awd' ? base.drag * 1.04 : base.drag,
  };
}

export function canUpgrade(car: GarageCar, nextStage: UpgradeStage): boolean { return nextStage > car.customization.stage && nextStage <= 3 && nextStage === car.customization.stage + 1; }
export function upgrade(car: GarageCar, nextStage: UpgradeStage): GarageCar {
  if (!canUpgrade(car, nextStage)) throw new Error('Stages must be purchased in order');
  return { ...car, customization: { ...car.customization, stage: nextStage } };
}

export function validatePlate(plate: string): boolean { return /^[A-ZА-Я0-9 ]{3,10}$/i.test(plate.trim()); }
