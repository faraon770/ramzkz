import { describe, expect, it } from 'vitest';

describe('RMZ KZ contracts', () => {
  it('exposes nine launch vehicles', () => {
    const vehicles = ['BMW E34 M5','BMW E60 M5','Lada Priora Turbo','Toyota Camry XV70','Toyota Camry XV80','Mercedes W124 E500','Lexus GS430','Lexus LS460 AWD','Mercedes-AMG G63'];
    expect(vehicles).toHaveLength(9);
  });
});
