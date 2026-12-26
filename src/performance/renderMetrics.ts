import type * as THREE from 'three';

export interface RenderMetrics { calls: number; triangles: number; points: number; lines: number; geometries: number; textures: number; }

/** Read-only snapshot of Three.js renderer counters for QA and adaptive quality. */
export function readRenderMetrics(renderer: THREE.WebGLRenderer): RenderMetrics {
  const info = renderer.info;
  return { calls: info.render.calls, triangles: info.render.triangles, points: info.render.points, lines: info.render.lines, geometries: info.memory.geometries, textures: info.memory.textures };
}
