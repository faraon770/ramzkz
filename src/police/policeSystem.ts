import { getPoliceSpec } from './data';
import type { PoliceEvent, PolicePlayerSample, PoliceState, PoliceUnit } from './types';

export class PoliceSystem {
  readonly units: PoliceUnit[] = [];
  private sequence = 0;
  private readonly speedLimitMps: number;

  constructor(speedLimitMps = 27.78) { this.speedLimitMps = speedLimitMps; }
  addUnit(specId = 'patrol-sedan', longitudinalM = 0, lane = 0): PoliceUnit {
    const unit: PoliceUnit = { id: `police-${++this.sequence}`, specId, state: 'patrol', longitudinalM, speedMps: getPoliceSpec(specId).patrolSpeedMps, lane, targetPlayer: false, ticketIssued: false, cooldownS: 0 };
    this.units.push(unit);
    return unit;
  }
  update(dt: number, player: PolicePlayerSample): PoliceEvent[] {
    const events: PoliceEvent[] = [];
    for (const unit of this.units) {
      const spec = getPoliceSpec(unit.specId);
      const distance = Math.abs(player.longitudinalM - unit.longitudinalM);
      const speeding = player.speedMps > this.speedLimitMps * 1.12;
      if (unit.state === 'cooldown') {
        unit.cooldownS = Math.max(0, unit.cooldownS - dt);
        if (unit.cooldownS === 0) { unit.state = 'patrol'; unit.ticketIssued = false; }
      } else if (unit.state === 'patrol' && distance <= spec.detectionRangeM && (speeding || player.wantedLevel > 0 || player.recentCollision)) {
        unit.state = 'chase'; unit.targetPlayer = true;
        events.push({ type: 'pursuit-started', unitId: unit.id, reason: speeding ? 'speeding' : player.recentCollision ? 'collision' : 'wanted-level' });
      } else if (unit.state === 'chase') {
        unit.targetPlayer = true;
        if (distance < 12 && player.speedMps < this.speedLimitMps * 1.2 && !unit.ticketIssued) {
          unit.state = 'ticketing'; unit.speedMps = 0; unit.ticketIssued = true;
          events.push({ type: 'ticket-issued', unitId: unit.id, fine: spec.ticketFine, reason: speeding ? 'speeding' : 'traffic violation' });
        }
        if (distance > spec.detectionRangeM * 2.5 && player.wantedLevel === 0) { unit.state = 'patrol'; unit.targetPlayer = false; events.push({ type: 'pursuit-ended', unitId: unit.id, reason: 'lost-target' }); }
      } else if (unit.state === 'ticketing') {
        unit.cooldownS = 8;
        unit.state = 'cooldown'; unit.targetPlayer = false;
      }
      const targetSpeed = unit.state === 'chase' ? spec.chaseSpeedMps : unit.state === 'patrol' ? spec.patrolSpeedMps : 0;
      unit.speedMps += Math.sign(targetSpeed - unit.speedMps) * Math.min(Math.abs(targetSpeed - unit.speedMps), 10 * dt);
      const direction = player.longitudinalM >= unit.longitudinalM ? 1 : -1;
      unit.longitudinalM += unit.speedMps * dt * (unit.state === 'chase' ? direction : 1);
    }
    return events;
  }
  setState(unitId: string, state: PoliceState): void { const unit = this.units.find((candidate) => candidate.id === unitId); if (unit) unit.state = state; }
}
