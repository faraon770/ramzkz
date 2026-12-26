export type PoliceState = 'patrol' | 'chase' | 'ticketing' | 'cooldown';

export interface PoliceUnitSpec { id: string; patrolSpeedMps: number; chaseSpeedMps: number; detectionRangeM: number; ticketFine: number; }
export interface PolicePlayerSample { longitudinalM: number; speedMps: number; lane: number; wantedLevel: number; recentCollision?: boolean; }
export interface PoliceUnit { id: string; specId: string; state: PoliceState; longitudinalM: number; speedMps: number; lane: number; targetPlayer: boolean; ticketIssued: boolean; cooldownS: number; }
export interface PoliceEvent { type: 'pursuit-started' | 'ticket-issued' | 'pursuit-ended'; unitId: string; fine?: number; reason?: string; }
