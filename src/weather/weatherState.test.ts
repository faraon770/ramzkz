import { describe, expect, it } from 'vitest';
import { advanceWeather, createWeatherState, getLightingState } from './weatherState';

describe('weather state', () => {
  it('normalizes and advances a day cycle', () => {
    const state = createWeatherState('rain', 23.9);
    const next = advanceWeather(state, 2, 1);
    expect(next.timeHours).toBeCloseTo(1.9);
    expect(next.wetness).toBe(1);
  });

  it('produces different lighting for night and day', () => {
    const day = getLightingState(createWeatherState('clear', 12));
    const night = getLightingState(createWeatherState('clear', 0));
    expect(day.sunIntensity).toBeGreaterThan(night.sunIntensity);
    expect(day.skyColor).not.toBe(night.skyColor);
  });
});
