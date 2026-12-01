import { periodicNeighbors, type Field } from './model';

export interface Observables {
  energyDensity: number;
  localOrder: number;
  globalOrder: number;
  maxMagnitude: number;
}

export function measure({ real, imag }: Field, size: number, spacing: number): Observables {
  const { next } = periodicNeighbors(size);
  const gradientWeight = 0.5 / (spacing * spacing);
  let energy = 0;
  let local = 0;
  let meanReal = 0;
  let meanImag = 0;
  let maxMagnitude = 0;

  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const a = j * size + i;
      const east = j * size + next[i];
      const north = next[j] * size + i;
      const re = real[a];
      const im = imag[a];
      const squared = re * re + im * im;
      const magnitude = Math.sqrt(squared);
      const bulk = 1 - squared;
      energy += gradientWeight * ((real[east] - re) ** 2 + (imag[east] - im) ** 2
        + (real[north] - re) ** 2 + (imag[north] - im) ** 2) + 0.25 * bulk * bulk;
      local += magnitude;
      meanReal += re;
      meanImag += im;
      maxMagnitude = Math.max(maxMagnitude, magnitude);
    }
  }

  const cells = size * size;
  return {
    energyDensity: energy / cells,
    localOrder: local / cells,
    globalOrder: Math.hypot(meanReal, meanImag) / cells,
    maxMagnitude,
  };
}
