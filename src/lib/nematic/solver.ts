import { boxSide, periodicNeighbors, type Field } from './model';

export function laplacianAt(values: Float64Array, index: number, west: number, east: number, south: number, north: number, inverseH2: number) {
  return (values[west] + values[east] + values[south] + values[north] - 4 * values[index]) * inverseH2;
}

export class NematicSolver {
  readonly spacing: number;
  readonly timestep: number;
  private readonly previous: Int32Array;
  private readonly next: Int32Array;
  private active: Field;
  private buffer: Field;
  private completed = 0;

  constructor(readonly size: number, initial: Field, timestep = 0.1 * (boxSide / size) ** 2) {
    this.spacing = boxSide / size;
    if (!Number.isInteger(size) || size < 48 || size > 256 || !Number.isFinite(timestep)
      || timestep <= 0 || timestep * (4 / this.spacing ** 2 + 2) > 1
      || initial.real.length !== size * size || initial.imag.length !== size * size) {
      throw new RangeError('Invalid grid, timestep, or initial field');
    }

    this.timestep = timestep;
    const { previous, next } = periodicNeighbors(size);
    this.previous = previous;
    this.next = next;
    this.active = { real: initial.real.slice(), imag: initial.imag.slice() };
    this.buffer = { real: new Float64Array(size * size), imag: new Float64Array(size * size) };
  }

  get field(): Field { return this.active; }
  get stepCount(): number { return this.completed; }
  get time(): number { return this.completed * this.timestep; }

  step(count = 1) {
    if (!Number.isInteger(count) || count < 1) throw new RangeError('Invalid step count');
    const { size, previous, next, timestep } = this;
    const inverseH2 = 1 / (this.spacing * this.spacing);
    for (let k = 0; k < count; k++) {
      const { real, imag } = this.active;
      const output = this.buffer;
      for (let j = 0; j < size; j++) {
        const row = j * size;
        const south = previous[j] * size;
        const north = next[j] * size;
        for (let i = 0; i < size; i++) {
          const index = row + i;
          const west = row + previous[i];
          const east = row + next[i];
          const re = real[index];
          const im = imag[index];
          const reaction = 1 - re * re - im * im;
          output.real[index] = re + timestep * (laplacianAt(real, index, west, east, south + i, north + i, inverseH2) + reaction * re);
          output.imag[index] = im + timestep * (laplacianAt(imag, index, west, east, south + i, north + i, inverseH2) + reaction * im);
        }
      }
      this.active = output;
      this.buffer = { real, imag };
    }
    this.completed += count;
  }
}
