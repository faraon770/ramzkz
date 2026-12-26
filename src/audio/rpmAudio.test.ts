import { describe, expect, it } from 'vitest';
import { VEHICLE_SOUND_PROFILES, rpmToFrequency, rpmToGain } from './rpmAudio';

describe('asset-free RPM audio', () => {
  it('has a profile for each launch vehicle', () => {
    expect(Object.keys(VEHICLE_SOUND_PROFILES)).toHaveLength(9);
  });

  it('maps higher RPM to higher pitch and load to louder output', () => {
    const profile = VEHICLE_SOUND_PROFILES.e60;
    expect(rpmToFrequency(650, profile)).toBeCloseTo(profile.idleHz);
    expect(rpmToFrequency(7000, profile)).toBeGreaterThan(rpmToFrequency(1000, profile));
    expect(rpmToGain(5000, 1)).toBeGreaterThan(rpmToGain(5000, 0));
  });

  it('fails safely without a browser AudioContext', async () => {
    const engine = new (await import('./rpmAudio')).RpmAudioEngine(() => null);
    expect(await engine.start()).toBe(false);
    expect(engine.isRunning).toBe(false);
  });
});
