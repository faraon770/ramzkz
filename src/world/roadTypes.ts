import * as THREE from 'three';

export type RoadSegmentKind =
  | 'straight'
  | 'narrowing'
  | 'turn-left'
  | 'turn-right'
  | 'tunnel'
  | 'bridge'
  | 'interchange';

export interface RoadSegmentDefinition {
  id: string;
  kind: RoadSegmentKind;
  length: number;
  width: number;
  lanesPerDirection: number;
  position: THREE.Vector3;
  yaw: number;
  pitch: number;
  narrowingFrom?: number;
  narrowingTo?: number;
  medianWidth?: number;
}

export interface RoadNetworkOptions {
  seed?: number;
  segmentCount?: number;
  segmentLength?: number;
  laneWidth?: number;
}

export interface RoadNetwork {
  group: THREE.Group;
  segments: RoadSegmentDefinition[];
  laneWidth: number;
  lanesPerDirection: number;
  medianWidth: number;
}
