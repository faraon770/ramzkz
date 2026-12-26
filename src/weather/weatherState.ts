export type WeatherKind = 'clear' | 'cloudy' | 'rain' | 'snow' | 'fog';

export interface WeatherState {
  kind: WeatherKind;
  timeHours: number;
  precipitation: number;
  fogDensity: number;
  cloudiness: number;
  wetness: number;
  windMps: number;
}

export interface LightingState {
  sunIntensity: number;
  ambientIntensity: number;
  sunColor: string;
  skyColor: string;
  fogColor: string;
  exposure: number;
}

const WEATHER_DEFAULTS: Record<WeatherKind, Pick<WeatherState, 'precipitation' | 'fogDensity' | 'cloudiness' | 'wetness'>> = {
  clear: { precipitation: 0, fogDensity: 0.0008, cloudiness: 0.05, wetness: 0 },
  cloudy: { precipitation: 0, fogDensity: 0.0015, cloudiness: 0.75, wetness: 0 },
  rain: { precipitation: 0.75, fogDensity: 0.0035, cloudiness: 0.9, wetness: 1 },
  snow: { precipitation: 0.65, fogDensity: 0.004, cloudiness: 0.85, wetness: 0.35 },
  fog: { precipitation: 0, fogDensity: 0.012, cloudiness: 0.6, wetness: 0.1 },
};

export function createWeatherState(kind: WeatherKind = 'clear', timeHours = 22): WeatherState {
  return { kind, timeHours: normalizeHours(timeHours), windMps: kind === 'clear' ? 2 : 5, ...WEATHER_DEFAULTS[kind] };
}

export function normalizeHours(hours: number): number { return ((hours % 24) + 24) % 24; }

export function advanceWeather(state: WeatherState, deltaSeconds: number, hoursPerSecond = 0): WeatherState {
  return { ...state, timeHours: normalizeHours(state.timeHours + deltaSeconds * hoursPerSecond) };
}

export function getLightingState(state: WeatherState): LightingState {
  const solarAngle = ((state.timeHours - 6) / 12) * Math.PI;
  const daylight = Math.max(0, Math.sin(solarAngle));
  const twilight = Math.max(0, 1 - Math.abs(state.timeHours - 12) / 12);
  const night = 1 - daylight;
  const sunIntensity = (0.15 + daylight * 1.45) * (1 - state.cloudiness * 0.45);
  return {
    sunIntensity,
    ambientIntensity: 0.16 + twilight * 0.28 + night * 0.05,
    sunColor: daylight > 0.35 ? '#fff4d6' : '#8ca7d8',
    skyColor: daylight > 0.35 ? '#86b8e8' : '#101a35',
    fogColor: state.kind === 'snow' ? '#d8e0e5' : (night > 0.6 ? '#10182c' : '#aab8c5'),
    exposure: 0.75 + daylight * 0.35 + (state.kind === 'rain' ? -0.08 : 0),
  };
}
