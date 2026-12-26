export interface EngineSoundProfile {
  idleHz: number;
  maxHz: number;
  harmonics: number;
  character: OscillatorType;
}

export const VEHICLE_SOUND_PROFILES: Record<string, EngineSoundProfile> = {
  e34: { idleHz: 48, maxHz: 240, harmonics: 2, character: 'sawtooth' },
  e60: { idleHz: 55, maxHz: 330, harmonics: 3, character: 'sawtooth' },
  priora: { idleHz: 42, maxHz: 220, harmonics: 1, character: 'square' },
  camry70: { idleHz: 45, maxHz: 260, harmonics: 2, character: 'sawtooth' },
  camry80: { idleHz: 40, maxHz: 210, harmonics: 1, character: 'triangle' },
  w124: { idleHz: 46, maxHz: 250, harmonics: 2, character: 'sawtooth' },
  gs430: { idleHz: 50, maxHz: 280, harmonics: 2, character: 'sawtooth' },
  ls460: { idleHz: 43, maxHz: 270, harmonics: 2, character: 'triangle' },
  g63: { idleHz: 52, maxHz: 310, harmonics: 3, character: 'sawtooth' },
};

export function rpmToFrequency(rpm: number, profile: EngineSoundProfile): number {
  const normalized = Math.max(0, Math.min(1, (rpm - 650) / (7800 - 650)));
  return profile.idleHz + (profile.maxHz - profile.idleHz) * Math.pow(normalized, 0.72);
}

export function rpmToGain(rpm: number, throttle = 0): number {
  const normalized = Math.max(0, Math.min(1, (rpm - 650) / (7800 - 650)));
  return Math.min(0.22, 0.035 + normalized * 0.12 + Math.max(0, Math.min(1, throttle)) * 0.07);
}

type AudioContextLike = AudioContext;

/** Asset-free Web Audio fallback. Call start() only from a user gesture on Safari/iOS. */
export class RpmAudioEngine {
  private context: AudioContextLike | null = null;
  private output: GainNode | null = null;
  private oscillators: OscillatorNode[] = [];
  private gains: GainNode[] = [];
  private profile: EngineSoundProfile = VEHICLE_SOUND_PROFILES.e34;
  private running = false;

  constructor(private readonly contextFactory: () => AudioContextLike | null = defaultAudioContext) {}

  get isRunning(): boolean { return this.running; }

  setVehicle(vehicleId: string): void { this.profile = VEHICLE_SOUND_PROFILES[vehicleId] ?? VEHICLE_SOUND_PROFILES.e34; }

  async start(): Promise<boolean> {
    if (this.running) return true;
    this.context = this.contextFactory();
    if (!this.context) return false;
    if (this.context.state === 'suspended') await this.context.resume();
    this.output = this.context.createGain();
    this.output.gain.value = 0.35;
    this.output.connect(this.context.destination);
    for (let i = 0; i < this.profile.harmonics; i += 1) {
      const oscillator = this.context.createOscillator();
      const gain = this.context.createGain();
      oscillator.type = this.profile.character;
      oscillator.frequency.value = this.profile.idleHz * (i + 1);
      gain.gain.value = 0;
      oscillator.connect(gain).connect(this.output);
      oscillator.start();
      this.oscillators.push(oscillator);
      this.gains.push(gain);
    }
    this.running = true;
    this.setRpm(850, 0);
    return true;
  }

  setRpm(rpm: number, throttle = 0): void {
    if (!this.running) return;
    const now = this.context!.currentTime;
    const base = rpmToFrequency(rpm, this.profile);
    const gain = rpmToGain(rpm, throttle);
    this.oscillators.forEach((oscillator, index) => {
      oscillator.frequency.setTargetAtTime(base * (index + 1), now, 0.035);
      this.gains[index].gain.setTargetAtTime(gain / (index + 1), now, 0.035);
    });
  }

  setVolume(volume: number): void { if (this.output) this.output.gain.value = Math.max(0, Math.min(1, volume)); }

  stop(): void {
    this.oscillators.forEach((oscillator) => oscillator.stop());
    this.oscillators = [];
    this.gains = [];
    this.output?.disconnect();
    this.context?.close();
    this.context = null;
    this.output = null;
    this.running = false;
  }
}

function defaultAudioContext(): AudioContextLike | null {
  const AudioContextConstructor = (globalThis as typeof globalThis & { webkitAudioContext?: typeof AudioContext }).AudioContext
    ?? (globalThis as typeof globalThis & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  return AudioContextConstructor ? new AudioContextConstructor() : null;
}
