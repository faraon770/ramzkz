export type QualityPreset = 'low' | 'medium' | 'high' | 'ultra' | 'auto';
export type FpsTarget = 30 | 60 | 120;

export interface PerformanceSettings {
  quality: QualityPreset;
  targetFps: FpsTarget;
  resolutionScale: number;
  shadows: boolean;
  antialias: boolean;
  maxPixelRatio: number;
  viewDistance: number;
}

const PRESETS: Record<Exclude<QualityPreset, 'auto'>, Omit<PerformanceSettings, 'quality' | 'targetFps'>> = {
  low: { resolutionScale: 0.7, shadows: false, antialias: false, maxPixelRatio: 1, viewDistance: 450 },
  medium: { resolutionScale: 0.85, shadows: true, antialias: false, maxPixelRatio: 1.5, viewDistance: 700 },
  high: { resolutionScale: 1, shadows: true, antialias: true, maxPixelRatio: 2, viewDistance: 1100 },
  ultra: { resolutionScale: 1, shadows: true, antialias: true, maxPixelRatio: 2.5, viewDistance: 1500 },
};

export function createPerformanceSettings(quality: QualityPreset = 'auto', targetFps: FpsTarget = 60): PerformanceSettings {
  const resolved = quality === 'auto' ? 'high' : quality;
  return { quality, targetFps, ...PRESETS[resolved] };
}

export function validatePerformanceSettings(input: Partial<PerformanceSettings>): PerformanceSettings {
  const quality = input.quality ?? 'auto';
  const targetFps = input.targetFps === 30 || input.targetFps === 120 ? input.targetFps : 60;
  const base = createPerformanceSettings(quality, targetFps);
  return {
    ...base,
    resolutionScale: clamp(input.resolutionScale ?? base.resolutionScale, 0.5, 1),
    maxPixelRatio: clamp(input.maxPixelRatio ?? base.maxPixelRatio, 0.75, 3),
    viewDistance: clamp(input.viewDistance ?? base.viewDistance, 100, 2000),
    shadows: input.shadows ?? base.shadows,
    antialias: input.antialias ?? base.antialias,
  };
}

function clamp(value: number, min: number, max: number): number { return Math.max(min, Math.min(max, value)); }

export class FrameRateMonitor {
  private frames = 0;
  private elapsed = 0;
  private currentFps = 0;
  constructor(private readonly sampleSeconds = 0.5) {}
  frame(deltaSeconds: number): number {
    if (!Number.isFinite(deltaSeconds) || deltaSeconds <= 0) return this.currentFps;
    this.frames += 1;
    this.elapsed += deltaSeconds;
    if (this.elapsed + Number.EPSILON >= this.sampleSeconds) {
      this.currentFps = this.frames / this.elapsed;
      this.frames = 0;
      this.elapsed = 0;
    }
    return this.currentFps;
  }
  get fps(): number { return this.currentFps; }
}
