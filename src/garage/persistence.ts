import type { GarageCar } from './types';

export interface GarageSave {
  version: 1;
  selectedVehicleId: string;
  cars: GarageCar[];
}

export interface SaveStorage { getItem(key: string): string | null; setItem(key: string, value: string): void; }
export const GARAGE_SAVE_KEY = 'rmz-garage-v1';

const emptySave = (vehicleId = 'e34'): GarageSave => ({ version: 1, selectedVehicleId: vehicleId, cars: [] });

export function loadGarage(storage: SaveStorage | undefined = globalThis.localStorage): GarageSave {
  try {
    const raw = storage?.getItem(GARAGE_SAVE_KEY);
    if (!raw) return emptySave();
    const value = JSON.parse(raw) as Partial<GarageSave>;
    if (value.version !== 1 || !Array.isArray(value.cars)) return emptySave();
    return { version: 1, selectedVehicleId: value.selectedVehicleId || 'e34', cars: value.cars };
  } catch { return emptySave(); }
}

export function saveGarage(save: GarageSave, storage: SaveStorage | undefined = globalThis.localStorage): void {
  storage?.setItem(GARAGE_SAVE_KEY, JSON.stringify(save));
}

export function upsertGarageCar(save: GarageSave, car: GarageCar): GarageSave {
  const cars = save.cars.filter((item) => item.vehicleId !== car.vehicleId);
  cars.push(car);
  return { ...save, cars };
}
