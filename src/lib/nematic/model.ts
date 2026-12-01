export const boxSide = 48;
export const displaySize = 96;
export const solverRevision = '1';
export const defaultSettings = { preset: 'pair', separation: 6, seed: 2026 } as const;

export interface Field {
  real: Float64Array;
  imag: Float64Array;
}

export interface Settings {
  preset: 'pair' | 'disorder';
  separation: number;
  seed: number;
}

export function validSettings(settings: Settings): boolean {
  return (settings.preset === 'pair' || settings.preset === 'disorder')
    && Number.isFinite(settings.separation) && settings.separation >= 4 && settings.separation <= 8
    && Number.isInteger(settings.seed) && settings.seed >= 1 && settings.seed <= 0xffffffff;
}

export function initialize(size: number, settings: Settings): Field {
  if (!Number.isInteger(size) || size < 48 || size > 256 || !validSettings(settings)) {
    throw new RangeError('Invalid nematic grid or initial conditions');
  }

  return settings.preset === 'pair' ? pair(size, settings.separation) : disorder(size, settings.seed);
}

export function periodicNeighbors(size: number) {
  return {
    previous: Int32Array.from({ length: size }, (_, i) => (i + size - 1) % size),
    next: Int32Array.from({ length: size }, (_, i) => (i + 1) % size),
  };
}

function pair(size: number, separation: number): Field {
  const real = new Float64Array(size * size);
  const imag = new Float64Array(size * size);
  const spacing = boxSide / size;
  for (let j = 0; j < size; j++) {
    const y = (j + 0.5) * spacing - boxSide / 2;
    for (let i = 0; i < size; i++) {
      const x = (i + 0.5) * spacing - boxSide / 2;
      const radius = Math.hypot(x, y);
      const ramp = Math.min(1, Math.max(0, (radius - 12) / 6));
      const blend = 1 - ramp * ramp * (3 - 2 * ramp);
      const fromPositive = x + separation / 2;
      const fromNegative = x - separation / 2;
      const core = Math.tanh(Math.hypot(fromPositive, y) / Math.SQRT2)
        * Math.tanh(Math.hypot(fromNegative, y) / Math.SQRT2);
      const magnitude = 1 - blend * (1 - core);
      // The branch cut lies between the cores, where blend is one.
      const phase = blend * Math.atan2(y * (fromNegative - fromPositive), fromPositive * fromNegative + y * y);
      const index = j * size + i;
      real[index] = magnitude * Math.cos(phase);
      imag[index] = magnitude * Math.sin(phase);
    }
  }
  return { real, imag };
}

function disorder(size: number, seed: number): Field {
  const anchors = 24;
  const anchorReal = new Float64Array(anchors * anchors);
  const anchorImag = new Float64Array(anchors * anchors);
  let random = seed;
  for (let i = 0; i < anchorReal.length; i++) {
    random ^= random << 13;
    random ^= random >>> 17;
    random ^= random << 5;
    const phase = 2 * Math.PI * (random >>> 0) / 0x100000000;
    anchorReal[i] = 0.3 * Math.cos(phase);
    anchorImag[i] = 0.3 * Math.sin(phase);
  }

  const real = new Float64Array(size * size);
  const imag = new Float64Array(size * size);
  for (let j = 0; j < size; j++) {
    const y = (j + 0.5) * anchors / size;
    const y0 = Math.floor(y);
    const y1 = (y0 + 1) % anchors;
    const fy = y - y0;
    for (let i = 0; i < size; i++) {
      const x = (i + 0.5) * anchors / size;
      const x0 = Math.floor(x);
      const x1 = (x0 + 1) % anchors;
      const fx = x - x0;
      const a = y0 * anchors + x0;
      const b = y0 * anchors + x1;
      const c = y1 * anchors + x0;
      const d = y1 * anchors + x1;
      const index = j * size + i;
      real[index] = (1 - fy) * ((1 - fx) * anchorReal[a] + fx * anchorReal[b])
        + fy * ((1 - fx) * anchorReal[c] + fx * anchorReal[d]);
      imag[index] = (1 - fy) * ((1 - fx) * anchorImag[a] + fx * anchorImag[b])
        + fy * ((1 - fx) * anchorImag[c] + fx * anchorImag[d]);
    }
  }
  return { real, imag };
}
