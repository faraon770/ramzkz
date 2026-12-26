import { describe, expect, it } from 'vitest';
import { readRenderMetrics } from './renderMetrics';
describe('renderer metrics contract', () => { it('reads draw calls and triangle counters', () => { const renderer = { info: { render: { calls: 12, triangles: 345, points: 0, lines: 4 }, memory: { geometries: 8, textures: 3 } } } as never; expect(readRenderMetrics(renderer)).toEqual({ calls: 12, triangles: 345, points: 0, lines: 4, geometries: 8, textures: 3 }); }); });
