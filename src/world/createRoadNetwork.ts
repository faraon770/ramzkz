import * as THREE from 'three';
import { RoadNetwork, RoadNetworkOptions, RoadSegmentDefinition, RoadSegmentKind } from './roadTypes';
import { createSurfacePalette } from '../rendering/materials';

const palette = createSurfacePalette({ wetness: 0.35, night: false });
const roadMaterial = palette.asphalt;
const wetRoadMaterial = palette.wetReflection;
const shoulderMaterial = palette.concrete;
const lineMaterial = palette.laneMarking;
const barrierMaterial = new THREE.MeshPhysicalMaterial({ color: 0x9ca3a8, roughness: 0.42, metalness: 0.72, clearcoat: 0.22 });
const tunnelMaterial = palette.tunnel;
const lampMaterial = palette.emissiveLamp;

const sequence: RoadSegmentKind[] = [
  'straight', 'straight', 'turn-right', 'narrowing', 'bridge', 'turn-left',
  'tunnel', 'straight', 'interchange', 'narrowing', 'turn-right', 'straight',
];

function random(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

function mesh(name: string, geometry: THREE.BufferGeometry, material: THREE.Material): THREE.Mesh {
  const result = new THREE.Mesh(geometry, material);
  result.name = name;
  result.castShadow = true;
  result.receiveShadow = true;
  return result;
}

function placeSegment(segment: RoadSegmentDefinition): THREE.Group {
  const group = new THREE.Group();
  group.name = `road-segment:${segment.id}`;
  group.position.copy(segment.position);
  group.rotation.set(segment.pitch, segment.yaw, 0, 'YXZ');
  group.userData = { kind: segment.kind, lanesPerDirection: segment.lanesPerDirection };

  const road = mesh(`road-surface:${segment.id}`, new THREE.BoxGeometry(segment.width, 0.16, segment.length), roadMaterial);
  road.position.y = -0.08;
  group.add(road);
  const wetSheen = mesh(`wet-sheen:${segment.id}`, new THREE.BoxGeometry(segment.width * 0.96, 0.012, segment.length * 0.94), wetRoadMaterial);
  wetSheen.position.y = 0.012;
  group.add(wetSheen);

  const shoulderWidth = 0.45;
  for (const side of [-1, 1]) {
    const shoulder = mesh(`road-shoulder:${segment.id}:${side}`, new THREE.BoxGeometry(shoulderWidth, 0.1, segment.length), shoulderMaterial);
    shoulder.position.set(side * (segment.width / 2 + shoulderWidth / 2), -0.03, 0);
    group.add(shoulder);
  }

  const medianWidth = segment.medianWidth ?? 1.2;
  const laneWidth = (segment.width - medianWidth) / (segment.lanesPerDirection * 2);
  const leftRoadEdge = -segment.width / 2;
  const medianLeft = -medianWidth / 2;
  const medianRight = medianWidth / 2;
  const laneCenters = (side: -1 | 1) => Array.from({ length: segment.lanesPerDirection }, (_, index) => {
    const distance = laneWidth * (index + 0.5);
    return side < 0 ? medianLeft - distance : medianRight + distance;
  });
  for (const [side, centers] of [[-1, laneCenters(-1)], [1, laneCenters(1)]] as const) {
    centers.forEach((center, laneIndex) => {
      const edgeLine = laneIndex === 0;
      addDashedLine(group, `lane-line:${segment.id}:${side}:${laneIndex}`, center - (side * laneWidth / 2), segment.length, edgeLine ? 0.11 : 0.07, lineMaterial);
    });
  }
  addSolidLine(group, `median-line:${segment.id}:left`, medianLeft, segment.length, 0.12, lineMaterial);
  addSolidLine(group, `median-line:${segment.id}:right`, medianRight, segment.length, 0.12, lineMaterial);
  const median = mesh(`median-barrier:${segment.id}`, new THREE.BoxGeometry(medianWidth, 0.42, segment.length), barrierMaterial);
  median.position.y = 0.13;
  group.add(median);
  for (const side of [-1, 1] as const) {
    const edge = side * (segment.width / 2 - 0.2);
    addSolidLine(group, `shoulder-line:${segment.id}:${side}`, edge, segment.length, 0.12, lineMaterial);
    addGuardRail(group, segment, side);
  }

  if (segment.kind === 'narrowing') addNarrowingArrows(group, segment, laneWidth);
  if (segment.kind === 'tunnel') addTunnel(group, segment);
  if (segment.kind === 'bridge') addBridge(group, segment);
  if (segment.kind === 'interchange') addInterchange(group, segment);
  return group;
}

function addDashedLine(group: THREE.Group, name: string, x: number, length: number, width: number, material: THREE.Material): void {
  const dashLength = 3.2;
  const gap = 5.2;
  for (let z = -length / 2 + dashLength / 2; z < length / 2; z += dashLength + gap) {
    const dash = mesh(`${name}:${Math.round(z)}`, new THREE.BoxGeometry(width, 0.025, dashLength), material);
    dash.position.set(x, 0.05, z);
    group.add(dash);
  }
}

function addSolidLine(group: THREE.Group, name: string, x: number, length: number, width: number, material: THREE.Material): void {
  const line = mesh(name, new THREE.BoxGeometry(width, 0.026, length), material);
  line.position.set(x, 0.052, 0);
  group.add(line);
}

function addGuardRail(group: THREE.Group, segment: RoadSegmentDefinition, side: -1 | 1): void {
  const x = side * (segment.width / 2 + 0.48);
  const rail = mesh(`guardrail-beam:${segment.id}:${side}`, new THREE.BoxGeometry(0.12, 0.34, segment.length), barrierMaterial);
  rail.position.set(x, 0.72, 0);
  group.add(rail);
  for (let z = -segment.length / 2 + 3; z < segment.length / 2; z += 8) {
    const post = mesh(`guardrail-post:${segment.id}:${side}:${Math.round(z)}`, new THREE.BoxGeometry(0.1, 0.75, 0.1), barrierMaterial);
    post.position.set(x, 0.36, z);
    group.add(post);
  }
}

function addNarrowingArrows(group: THREE.Group, segment: RoadSegmentDefinition, laneWidth: number): void {
  const from = segment.narrowingFrom ?? 4;
  const to = segment.narrowingTo ?? 2;
  const arrowMaterial = new THREE.MeshBasicMaterial({ color: 0xf6e4a0 });
  for (let lane = to; lane < from; lane += 1) {
    const arrow = mesh(`merge-arrow:${segment.id}:${lane}`, new THREE.ConeGeometry(0.18, 1.1, 3), arrowMaterial);
    arrow.rotation.x = -Math.PI / 2;
    arrow.position.set(-segment.width / 2 + laneWidth * (lane + 0.5), 0.1, segment.length * 0.18);
    group.add(arrow);
  }
}

function addTunnel(group: THREE.Group, segment: RoadSegmentDefinition): void {
  const arch = mesh(`tunnel-arch:${segment.id}`, new THREE.CylinderGeometry(segment.width / 2 + 1.15, segment.width / 2 + 1.15, 1.5, 16, 1, true, 0, Math.PI), tunnelMaterial);
  arch.rotation.z = Math.PI / 2;
  arch.position.y = 2.8;
  group.add(arch);
  for (let z = -segment.length / 2 + 5; z < segment.length / 2; z += 10) {
    const lamp = mesh(`tunnel-lamp:${segment.id}:${z}`, new THREE.BoxGeometry(1.2, 0.08, 0.32), lampMaterial);
    lamp.position.set(0, 5.05, z);
    group.add(lamp);
  }
  for (const z of [-segment.length / 2 + 2, segment.length / 2 - 2]) {
    const portal = mesh(`tunnel-portal:${segment.id}:${z}`, new THREE.BoxGeometry(segment.width + 2.2, 5.7, 0.6), tunnelMaterial);
    portal.position.set(0, 2.5, z);
    group.add(portal);
  }
}

function addBridge(group: THREE.Group, segment: RoadSegmentDefinition): void {
  for (const z of [-segment.length * 0.32, segment.length * 0.32]) {
    const pillar = mesh(`bridge-pillar:${segment.id}:${z}`, new THREE.BoxGeometry(1.1, 8, 1.1), barrierMaterial);
    pillar.position.set(0, -4, z);
    group.add(pillar);
  }
  const rail = mesh(`bridge-rail:${segment.id}`, new THREE.BoxGeometry(segment.width + 1.2, 0.75, segment.length), barrierMaterial);
  rail.position.y = 0.55;
  group.add(rail);
}

function addInterchange(group: THREE.Group, segment: RoadSegmentDefinition): void {
  const ramp = mesh(`interchange-ramp:${segment.id}`, new THREE.TorusGeometry(segment.width * 0.9, 0.16, 6, 24, Math.PI), roadMaterial);
  ramp.rotation.x = Math.PI / 2;
  ramp.rotation.z = Math.PI / 2;
  ramp.position.set(segment.width * 0.9, 0.25, 0);
  group.add(ramp);
  for (const x of [-segment.width * 0.9, segment.width * 0.9]) {
    const support = mesh(`interchange-support:${segment.id}:${x}`, new THREE.BoxGeometry(0.4, 2.8, 0.4), barrierMaterial);
    support.position.set(x, -1.35, 0);
    group.add(support);
  }
}

export function createRoadNetwork(options: RoadNetworkOptions = {}): RoadNetwork {
  const laneWidth = options.laneWidth ?? 3.5;
  const segmentLength = options.segmentLength ?? 70;
  const segmentCount = Math.max(1, options.segmentCount ?? sequence.length);
  const medianWidth = 1.2;
  const nextRandom = random(options.seed ?? 20261226);
  const group = new THREE.Group();
  group.name = 'rmz-road-network';
  group.userData = { lanesPerDirection: 4, laneWidth };

  const segments: RoadSegmentDefinition[] = [];
  let position = new THREE.Vector3(0, 0, 0);
  let yaw = 0;
  for (let i = 0; i < segmentCount; i += 1) {
    const kind = sequence[i % sequence.length];
    const turn = kind === 'turn-left' ? -0.13 : kind === 'turn-right' ? 0.13 : 0;
    yaw += turn;
    const pitch = kind === 'bridge' ? 0.035 : kind === 'tunnel' ? -0.01 : (nextRandom() - 0.5) * 0.008;
  const width = laneWidth * 8 + medianWidth;
    const segment: RoadSegmentDefinition = {
      id: `s${String(i + 1).padStart(2, '0')}`,
      kind,
      length: segmentLength,
      width,
      lanesPerDirection: 4,
      position: position.clone(),
      yaw,
      pitch,
      medianWidth,
      ...(kind === 'narrowing' ? { narrowingFrom: 4, narrowingTo: 2 } : {}),
    };
    segments.push(segment);
    group.add(placeSegment(segment));
    position = position.clone().add(new THREE.Vector3(Math.sin(yaw) * segmentLength, Math.sin(pitch) * segmentLength, Math.cos(yaw) * -segmentLength));
  }
  return { group, segments, laneWidth, lanesPerDirection: 4, medianWidth };
}
