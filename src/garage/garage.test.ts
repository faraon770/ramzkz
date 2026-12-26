import { describe, expect, it } from 'vitest';
import { GarageService } from './garage';
import { GARAGE_SAVE_KEY, type SaveStorage } from './persistence';

class MemoryStorage implements SaveStorage { data = new Map<string, string>(); getItem(key: string) { return this.data.get(key) ?? null; } setItem(key: string, value: string) { this.data.set(key, value); } }

describe('garage persistence and customization', () => {
  it('persists selected car and customization without touching the UI', () => {
    const storage = new MemoryStorage(); const first = new GarageService(storage);
    first.select('g63'); first.customize('g63', { color: '#ff0000', plate: 'RMZ 777', tint: .7 });
    expect(storage.data.has(GARAGE_SAVE_KEY)).toBe(true);
    const second = new GarageService(storage);
    expect(second.selected.vehicleId).toBe('g63'); expect(second.selected.customization.plate).toBe('RMZ 777');
  });
  it('rejects unknown vehicles and negative mileage', () => {
    const garage = new GarageService(new MemoryStorage());
    expect(() => garage.select('unknown')).toThrow(); expect(() => garage.addDistance('e34', -1)).toThrow();
  });
});
