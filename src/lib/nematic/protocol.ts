import type { Defect } from './defects';
import type { Settings } from './model';

export const maximumBatch = 48;

export type Request =
  | { type: 'reset'; run: number; settings: Settings }
  | { type: 'advance'; run: number; count: number };

export interface Sample {
  time: number;
  energyDensity: number;
  localOrder: number;
  globalOrder: number;
  positive: number;
  negative: number;
  unresolved: number;
}

export interface Snapshot extends Sample {
  run: number;
  step: number;
  size: number;
  timestep: number;
  real: Float32Array<ArrayBuffer>;
  imag: Float32Array<ArrayBuffer>;
  defects: Defect[];
}

export type Reply = Snapshot | { run: number; error: string };
