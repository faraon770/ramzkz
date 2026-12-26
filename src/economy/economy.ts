export interface EconomyState { balance: number; fuelLitres: number; totalFuelBought: number; }
export const FUEL_PRICE_PER_LITRE = 205;

export class EconomyService {
  constructor(public state: EconomyState = { balance: 0, fuelLitres: 0, totalFuelBought: 0 }) {}
  earn(amount: number): void { this.requireAmount(amount); this.state.balance += amount; }
  spend(amount: number): void { this.requireAmount(amount); if (amount > this.state.balance) throw new Error('Insufficient funds'); this.state.balance -= amount; }
  refuel(litres: number, pricePerLitre = FUEL_PRICE_PER_LITRE): number {
    if (!Number.isFinite(litres) || litres <= 0) throw new Error('Fuel amount must be positive');
    const cost = Math.ceil(litres * pricePerLitre); this.spend(cost); this.state.fuelLitres += litres; this.state.totalFuelBought += litres; return cost;
  }
  consumeFuel(litres: number): void { if (!Number.isFinite(litres) || litres < 0) throw new Error('Fuel amount must be non-negative'); this.state.fuelLitres = Math.max(0, this.state.fuelLitres - litres); }
  private requireAmount(amount: number): void { if (!Number.isFinite(amount) || amount < 0) throw new Error('Amount must be non-negative'); }
}
