import { VEHICLE_SPECS } from '../core/game';
import { createGarageCar, type GarageCar, type VehicleCustomization } from './types';
import { loadGarage, saveGarage, upsertGarageCar, type GarageSave, type SaveStorage } from './persistence';

export class GarageService {
  private save: GarageSave;
  constructor(private readonly storage?: SaveStorage) {
    this.save = loadGarage(storage);
    if (!this.save.cars.length) this.save = { ...this.save, cars: VEHICLE_SPECS.map((spec) => createGarageCar(spec.id)) };
  }
  get state(): GarageSave { return structuredClone(this.save); }
  get selected(): GarageCar { return this.save.cars.find((car) => car.vehicleId === this.save.selectedVehicleId) ?? this.save.cars[0]; }
  select(vehicleId: string): GarageCar {
    if (!VEHICLE_SPECS.some((spec) => spec.id === vehicleId)) throw new Error(`Unknown vehicle: ${vehicleId}`);
    const car = this.save.cars.find((item) => item.vehicleId === vehicleId) ?? createGarageCar(vehicleId);
    this.save = upsertGarageCar({ ...this.save, selectedVehicleId: vehicleId }, car); this.persist(); return car;
  }
  customize(vehicleId: string, patch: Partial<VehicleCustomization>): GarageCar {
    const current = this.save.cars.find((car) => car.vehicleId === vehicleId) ?? createGarageCar(vehicleId);
    const car = { ...current, customization: { ...current.customization, ...patch } };
    this.save = upsertGarageCar(this.save, car); this.persist(); return car;
  }
  addDistance(vehicleId: string, km: number): void {
    if (!Number.isFinite(km) || km < 0) throw new Error('Distance must be non-negative');
    const car = this.save.cars.find((item) => item.vehicleId === vehicleId) ?? createGarageCar(vehicleId);
    this.save = upsertGarageCar(this.save, { ...car, odometerKm: car.odometerKm + km }); this.persist();
  }
  private persist(): void { saveGarage(this.save, this.storage); }
}
