import { describe, expect, it } from 'vitest';
import { locateDefects, loopCharge } from '../../src/lib/nematic/defects';
import { boxSide, defaultSettings, initialize, periodicNeighbors, validSettings, type Field } from '../../src/lib/nematic/model';
import { measure } from '../../src/lib/nematic/observables';
import { laplacianAt, NematicSolver } from '../../src/lib/nematic/solver';

function helix(size: number, amplitude: number): Field {
  const real = new Float64Array(size ** 2);
  const imag = new Float64Array(size ** 2);
  for (let j = 0; j < size; j++) {
    for (let i = 0; i < size; i++) {
      const phase = 2 * Math.PI * (4 * i + 3 * j) / size;
      real[j * size + i] = amplitude * Math.cos(phase);
      imag[j * size + i] = amplitude * Math.sin(phase);
    }
  }
  return { real, imag };
}

const signs = (field: Field, size: number) => locateDefects(field, size).defects.map(({ charge }) => charge).sort();

describe('passive planar nematic numerical contract', () => {
  it('preserves equilibria and commutes with a uniform phase rotation', () => {
    const size = 48;
    for (const amplitude of [0, 1]) {
      const state = { real: new Float64Array(size ** 2).fill(amplitude * 0.6), imag: new Float64Array(size ** 2).fill(amplitude * 0.8) };
      const solver = new NematicSolver(size, state);
      solver.step(25);
      expect(Math.max(...solver.field.real.map((value, i) => Math.abs(value - state.real[i])))).toBeLessThan(1e-12);
      expect(Math.max(...solver.field.imag.map((value, i) => Math.abs(value - state.imag[i])))).toBeLessThan(1e-12);
    }
    const original = initialize(size, defaultSettings);
    const rotate = ({ real, imag }: Field) => ({
      real: real.map((value, i) => 0.6 * value - 0.8 * imag[i]),
      imag: imag.map((value, i) => 0.8 * real[i] + 0.6 * value),
    });
    const first = new NematicSolver(size, original);
    const second = new NematicSolver(size, rotate(original));
    first.step();
    second.step();
    const expected = rotate(first.field);
    expect(Math.max(...expected.real.map((value, i) => Math.abs(value - second.field.real[i])))).toBeLessThan(1e-12);
    expect(Math.max(...expected.imag.map((value, i) => Math.abs(value - second.field.imag[i])))).toBeLessThan(1e-12);
    expect(() => new NematicSolver(size, original, 1)).toThrow(RangeError);
    expect(() => first.step(-1)).toThrow(RangeError);
  });

  it('approaches the continuum Fourier eigenvalue with second-order spatial error', () => {
    const errors = [64, 128, 256].map((size) => {
      const { real } = helix(size, 1);
      const { previous, next } = periodicNeighbors(size);
      const factor = (size / boxSide) ** 2;
      const exact = -((2 * Math.PI / boxSide) ** 2) * 25;
      let error = 0;
      for (let j = 0; j < size; j++) {
        for (let i = 0; i < size; i++) {
          const a = j * size + i;
          const actual = laplacianAt(real, a, j * size + previous[i], j * size + next[i], previous[j] * size + i, next[j] * size + i, factor);
          error = Math.max(error, Math.abs(actual - exact * real[a]));
        }
      }
      return error;
    });
    const ratios = [errors[0] / errors[1], errors[1] / errors[2]];
    console.info('Fourier spatial errors and ratios', { errors, ratios });
    for (const ratio of ratios) {
      expect(ratio).toBeGreaterThan(3.8);
      expect(ratio).toBeLessThan(4.2);
    }
  });

  it('converges at first order to the analytic semi-discrete helix amplitude', () => {
    const size = 96;
    const initial = 0.4;
    const h = boxSide / size;
    const laplaceEigenvalue = -4 * (Math.sin(4 * Math.PI / size) ** 2 + Math.sin(3 * Math.PI / size) ** 2) / h ** 2;
    const growth = 1 + laplaceEigenvalue;
    const exact = Math.sqrt(growth / (1 + (growth / initial ** 2 - 1) * Math.exp(-2 * growth)));
    const errors = [0.02, 0.01, 0.005].map((dt) => {
      const solver = new NematicSolver(size, helix(size, initial), dt);
      solver.step(Math.round(1 / dt));
      return Math.abs(Math.hypot(solver.field.real[0], solver.field.imag[0]) - exact);
    });
    const ratios = [errors[0] / errors[1], errors[1] / errors[2]];
    console.info('Helix temporal errors and ratios', { errors, ratios });
    for (const ratio of ratios) {
      expect(ratio).toBeGreaterThan(1.8);
      expect(ratio).toBeLessThan(2.2);
    }
  });

  it('finds known signed loops, rejects ambiguous edges, and wraps both seams', () => {
    const real = [1, 0, -1, 0];
    expect(loopCharge(real, [0, 1, 0, -1])).toBe(0.5);
    expect(loopCharge(real, [0, -1, 0, 1])).toBe(-0.5);
    expect(loopCharge([1, 1, 1, 1], [0, 0, 0, 0])).toBe(0);
    expect(loopCharge([1, -1, -1, 1], [0, 0, 0, 0])).toBeNull();
    expect(loopCharge([1, 1e-7, 1, 1], [0, 0, 0, 0])).toBeNull();
    const size = 96;
    const original = initialize(size, defaultSettings);
    const roll = (data: Float64Array) => data.map((_, index) =>
      data[((Math.floor(index / size) + 48) % size) * size + (index % size + 42) % size]
    );
    const wrapped = locateDefects({ real: roll(original.real), imag: roll(original.imag) }, size);
    expect(wrapped.unresolved).toBe(0);
    expect(wrapped.defects).toContainEqual({ x: 0, y: 0, charge: 0.5 });
    expect(wrapped.defects.map(({ charge }) => charge).sort()).toEqual([-0.5, 0.5]);
  });

  it('annihilates the neutral pair on both contract grids', () => {
    const results = [];
    for (const size of [96, 192]) {
      const solver = new NematicSolver(size, initialize(size, defaultSettings));
      expect(signs(solver.field, size)).toEqual([-0.5, 0.5]);
      expect(locateDefects(solver.field, size).unresolved).toBe(0);
      const sample = Math.round(0.25 / solver.timestep);
      const end = Math.round(256 / solver.timestep);
      let firstClear: number | undefined;
      let approaching = false;
      while (solver.stepCount < end) {
        solver.step(Math.min(sample, end - solver.stepCount));
        if (firstClear === undefined) {
          const map = locateDefects(solver.field, size);
          if (map.defects.length === 2) {
            const [first, second] = map.defects;
            const distance = solver.spacing * Math.hypot(second.x - first.x, second.y - first.y);
            if (distance < defaultSettings.separation - solver.spacing) approaching = true;
          }
          if (!map.defects.length && !map.unresolved) firstClear = solver.time;
        }
      }
      expect(approaching).toBe(true);
      expect(firstClear).toBeDefined();
      expect(locateDefects(solver.field, size)).toEqual({ defects: [], unresolved: 0 });
      results.push({ size, firstClear });
    }
    console.info('First sampled clear times (0.25 sampling)', results);
  }, 120_000);

  it('dissipates energy for every checked step and reproduces seeded data', () => {
    const size = 96;
    const settings = [defaultSettings, ...[1, 17, 2026].map((seed) =>
      ({ preset: 'disorder' as const, separation: 6, seed }))];
    const results = [];
    for (const initial of settings) {
      const field = initialize(size, initial);
      const first = new NematicSolver(size, field);
      let stats = measure(first.field, size, first.spacing);
      const start = stats.energyDensity;
      let maxIncrease = 0;
      let maxMagnitude = stats.maxMagnitude;
      const count = Math.round(32 / first.timestep);
      for (let k = 0; k < count; k++) {
        first.step();
        const next = measure(first.field, size, first.spacing);
        if (!Number.isFinite(next.energyDensity) || !Number.isFinite(next.maxMagnitude)
          || next.maxMagnitude > 1 + 1e-12
          || next.energyDensity - stats.energyDensity > 1e-10 * Math.max(1, stats.energyDensity)) {
          throw new Error(`Invalid energy or amplitude at step ${k + 1}`);
        }
        maxIncrease = Math.max(maxIncrease, next.energyDensity - stats.energyDensity);
        maxMagnitude = Math.max(maxMagnitude, next.maxMagnitude);
        stats = next;
      }
      const replay = new NematicSolver(size, initialize(size, initial));
      expect(replay.field.real).toEqual(field.real);
      expect(replay.field.imag).toEqual(field.imag);
      replay.step(count);
      expect(replay.field.real).toEqual(first.field.real);
      expect(replay.field.imag).toEqual(first.field.imag);
      results.push({ preset: initial.preset, seed: initial.seed, start, end: stats.energyDensity, maxIncrease, maxMagnitude });
    }
    expect(validSettings({ ...defaultSettings, seed: 0 })).toBe(false);
    expect(initialize(size, settings[1]).real[0]).not.toBe(initialize(size, settings[2]).real[0]);
    // BigInt masks independently reconstruct the four anchors used by the first output cell.
    let state = 1n;
    const phases: number[] = [];
    for (let i = 0; i < 26; i++) {
      state = BigInt.asUintN(32, state ^ (state << 13n));
      state ^= state >> 17n;
      state = BigInt.asUintN(32, state ^ (state << 5n));
      phases.push(2 * Math.PI * Number(state) / 2 ** 32);
    }
    const weights = [49, 7, 7, 1].map((weight) => weight / 64);
    const used = [0, 1, 24, 25];
    const check = (f: (phase: number) => number) => used.reduce((sum, index, i) => sum + 0.3 * weights[i] * f(phases[index]), 0);
    const seeded = initialize(size, settings[1]);
    expect(seeded.real[0]).toBeCloseTo(check(Math.cos), 15);
    expect(seeded.imag[0]).toBeCloseTo(check(Math.sin), 15);
    console.info('Dissipation through time 32', results);
  }, 120_000);
});
