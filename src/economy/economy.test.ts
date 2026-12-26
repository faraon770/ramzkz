import { describe, expect, it } from 'vitest';
import { EconomyService } from './economy';

describe('economy and refuelling', () => {
  it('charges fuel and tracks litres', () => { const economy = new EconomyService({ balance: 10000, fuelLitres: 0, totalFuelBought: 0 }); expect(economy.refuel(10)).toBe(2050); expect(economy.state.fuelLitres).toBe(10); expect(economy.state.balance).toBe(7950); });
  it('does not allow overdraft', () => { expect(() => new EconomyService({ balance: 1, fuelLitres: 0, totalFuelBought: 0 }).refuel(1)).toThrow('Insufficient funds'); });
});
