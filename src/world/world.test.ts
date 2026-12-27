import { describe, expect, it } from 'vitest';
import { createRoadNetwork } from './createRoadNetwork';

describe('procedural road network', () => {
  it('builds four lanes in each direction and all required segment types', () => {
    const network = createRoadNetwork({ seed: 7 });
    const kinds = new Set(network.segments.map((segment) => segment.kind));

    expect(network.lanesPerDirection).toBe(4);
    expect(network.medianWidth).toBeGreaterThan(0);
    expect(network.segments).toHaveLength(12);
    expect(kinds).toEqual(new Set([
      'straight', 'narrowing', 'turn-left', 'turn-right', 'tunnel', 'bridge', 'interchange',
    ]));
    expect(network.segments.find((segment) => segment.kind === 'narrowing')).toMatchObject({
      narrowingFrom: 4,
      narrowingTo: 2,
    });
  });

  it('creates named Three.js meshes for road surface, markings and infrastructure', () => {
    const network = createRoadNetwork();
    const names: string[] = [];
    network.group.traverse((object) => names.push(object.name));

    expect(names).toContain('road-surface:s01');
    expect(names.some((name) => name.startsWith('lane-line:s01:'))).toBe(true);
    expect(names.some((name) => name.startsWith('tunnel-portal:'))).toBe(true);
    expect(names.some((name) => name.startsWith('bridge-pillar:'))).toBe(true);
    expect(names.some((name) => name.startsWith('interchange-ramp:'))).toBe(true);
    expect(names.some((name) => name.startsWith('guardrail-beam:'))).toBe(true);
    expect(names.some((name) => name.startsWith('median-barrier:'))).toBe(true);
    expect(names.some((name) => name.startsWith('lane-line:s01:-1:'))).toBe(true);
  });

  it('is deterministic for a fixed seed', () => {
    const first = createRoadNetwork({ seed: 123 });
    const second = createRoadNetwork({ seed: 123 });
    expect(first.segments.map((segment) => segment.position.toArray())).toEqual(second.segments.map((segment) => segment.position.toArray()));
  });
});
