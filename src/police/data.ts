import type { PoliceUnitSpec } from './types';
export const POLICE_UNIT_SPECS: readonly PoliceUnitSpec[] = [
  { id: 'patrol-sedan', patrolSpeedMps: 22, chaseSpeedMps: 45, detectionRangeM: 85, ticketFine: 5000 },
  { id: 'patrol-suv', patrolSpeedMps: 20, chaseSpeedMps: 40, detectionRangeM: 105, ticketFine: 7000 },
];
export function getPoliceSpec(id: string): PoliceUnitSpec { return POLICE_UNIT_SPECS.find((spec) => spec.id === id) ?? POLICE_UNIT_SPECS[0]; }
