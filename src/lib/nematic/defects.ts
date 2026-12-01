import { periodicNeighbors, type Field } from './model';

export interface Defect {
  x: number;
  y: number;
  charge: number;
}

export interface DefectMap {
  defects: Defect[];
  unresolved: number;
}

function phaseEdge(ar: number, ai: number, br: number, bi: number) {
  if (ar * ar + ai * ai < 1e-12 || br * br + bi * bi < 1e-12) return NaN;
  const phase = Math.atan2(ar * bi - ai * br, ar * br + ai * bi);
  return Math.PI - Math.abs(phase) <= 1e-6 ? NaN : phase;
}

export function loopCharge(real: readonly number[], imag: readonly number[]) {
  let winding = 0;
  for (let i = 0; i < real.length; i++) {
    const next = (i + 1) % real.length;
    winding += phaseEdge(real[i], imag[i], real[next], imag[next]);
  }
  return Number.isNaN(winding) ? null : Math.round(winding / (2 * Math.PI)) / 2 || 0;
}

export function locateDefects({ real, imag }: Field, size: number): DefectMap {
  const { next } = periodicNeighbors(size);
  const horizontal = new Float64Array(size * size);
  const vertical = new Float64Array(size * size);
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const a = j * size + i;
      const east = j * size + next[i];
      const north = next[j] * size + i;
      horizontal[a] = phaseEdge(real[a], imag[a], real[east], imag[east]);
      vertical[a] = phaseEdge(real[a], imag[a], real[north], imag[north]);
    }
  }

  const defects: Defect[] = [];
  let unresolved = 0;
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const a = j * size + i;
      const winding = horizontal[a] + vertical[j * size + next[i]]
        - horizontal[next[j] * size + i] - vertical[a];
      if (Number.isNaN(winding)) {
        unresolved++;
        continue;
      }
      const charge = Math.round(winding / (2 * Math.PI)) / 2;
      if (charge) defects.push({ x: (i + 1) % size, y: (j + 1) % size, charge });
    }
  }
  return { defects, unresolved };
}
