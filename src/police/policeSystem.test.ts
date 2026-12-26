import { describe, expect, it } from 'vitest';
import { PoliceSystem } from './policeSystem';

describe('PoliceSystem', () => {
  it('transitions patrol to chase after detecting speeding', () => {
    const police = new PoliceSystem();
    const unit = police.addUnit('patrol-sedan', 0, 1);
    const events = police.update(1 / 60, { longitudinalM: 20, speedMps: 40, lane: 1, wantedLevel: 0 });
    expect(unit.state).toBe('chase');
    expect(events[0]).toMatchObject({ type: 'pursuit-started', unitId: unit.id, reason: 'speeding' });
  });

  it('issues a ticket when the chase catches a slowed player', () => {
    const police = new PoliceSystem();
    const unit = police.addUnit('patrol-suv', 0, 1);
    police.update(1 / 60, { longitudinalM: 10, speedMps: 40, lane: 1, wantedLevel: 0 });
    unit.longitudinalM = 10;
    const events = police.update(1 / 60, { longitudinalM: 10, speedMps: 20, lane: 1, wantedLevel: 0 });
    expect(unit.state).toBe('ticketing');
    expect(events).toContainEqual(expect.objectContaining({ type: 'ticket-issued', fine: 7000 }));
  });

  it('returns from cooldown to patrol and can end a lost pursuit', () => {
    const police = new PoliceSystem();
    const unit = police.addUnit('patrol-sedan', 0, 1);
    police.update(1 / 60, { longitudinalM: 20, speedMps: 40, lane: 1, wantedLevel: 0 });
    const events = police.update(1 / 60, { longitudinalM: 500, speedMps: 20, lane: 1, wantedLevel: 0 });
    expect(unit.state).toBe('patrol');
    expect(events).toContainEqual(expect.objectContaining({ type: 'pursuit-ended' }));
  });
});
