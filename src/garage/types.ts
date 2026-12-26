import type { DriveMode } from '../core/game';

export type UpgradeStage = 0 | 1 | 2 | 3;
export type DriveTrain = 'fwd' | 'rwd' | 'awd';

export interface VehicleCustomization {
  color: string;
  wheelStyle: string;
  plate: string;
  drivetrain: DriveTrain;
  transmission: DriveMode;
  tint: number;
  stage: UpgradeStage;
}

export interface GarageCar {
  vehicleId: string;
  customization: VehicleCustomization;
  owned: boolean;
  odometerKm: number;
}

export const DEFAULT_CUSTOMIZATION: VehicleCustomization = {
  color: '#e5e7eb', wheelStyle: 'factory', plate: 'RMZ 001',
  drivetrain: 'rwd', transmission: 'auto', tint: 0, stage: 0,
};

export function createGarageCar(vehicleId: string, customization: Partial<VehicleCustomization> = {}): GarageCar {
  return { vehicleId, customization: { ...DEFAULT_CUSTOMIZATION, ...customization }, owned: true, odometerKm: 0 };
}
