/**
 * Schematic tiled matrix multiply, used by the homepage Engineering figure.
 *
 * The output C = A × B is split into tiles. A GPU computes these tiles in waves of at most `concurrency`
 * tiles. See NVIDIA, "Matrix Multiplication Background", sections on tiles and wave quantization:
 * https://docs.nvidia.com/deeplearning/performance/dl-performance-matrix-multiplication/index.html
 * The tile count and concurrency here are illustrative. They are not RTX 5090 values.
 */

export const tileGrid = { columns: 12, rows: 9 } as const;
export const concurrency = 10;
export const tileCount = tileGrid.columns * tileGrid.rows;
export const waveCount = Math.ceil(tileCount / concurrency);

/** Durations in seconds: one wave, the fade after a tile finishes, and the hold before the cycle restarts. */
export const timing = { wave: 0.65, cool: 3.2, hold: 2.2 } as const;
export const cycle = waveCount * timing.wave + 2 * timing.hold;

/** Time of the static frame, part-way through the run, so the still shows every state. */
export const stillTime = 5.4 * timing.wave;

export type TileState =
  | { phase: 'waiting' }
  | { phase: 'running'; progress: number }
  | { phase: 'done'; age: number };

export function waveOf(tile: number) {
  return Math.floor(tile / concurrency);
}

export function tilePosition(tile: number) {
  return { row: Math.floor(tile / tileGrid.columns), column: tile % tileGrid.columns };
}

function within(time: number) {
  return ((time % cycle) + cycle) % cycle;
}

/** State of one tile at a time on the repeating timeline. age goes from 0 when a tile finishes to 1 when it has fully cooled. */
export function tileState(tile: number, time: number): TileState {
  const now = within(time);
  const start = waveOf(tile) * timing.wave;
  if (now < start) return { phase: 'waiting' };
  if (now < start + timing.wave) return { phase: 'running', progress: (now - start) / timing.wave };
  return { phase: 'done', age: Math.min(1, (now - start - timing.wave) / timing.cool) };
}

/** Index of the running wave, or waveCount once every tile has finished. */
export function waveAt(time: number) {
  return Math.min(waveCount, Math.floor(within(time) / timing.wave));
}

/** Rows of A and columns of B that the running tiles read. */
export function activeBands(time: number) {
  const rows = new Set<number>();
  const columns = new Set<number>();
  const wave = waveAt(time);
  if (wave < waveCount) {
    for (let tile = wave * concurrency; tile < Math.min(tileCount, (wave + 1) * concurrency); tile++) {
      const { row, column } = tilePosition(tile);
      rows.add(row);
      columns.add(column);
    }
  }
  return { rows, columns };
}

/** Geometry of the figure. scale converts CSS pixels into drawing units, for example for an SVG viewBox. */
export function tileLayout(width: number, height: number, scale = 1) {
  const pad = 14 * scale;
  const top = 44 * scale;
  const strip = 10 * scale;
  const gap = 6 * scale;
  const gridX = pad + strip + gap;
  const gridY = top + strip + gap;
  return {
    pad, top, strip, gap, gridX, gridY,
    inset: scale,
    tileWidth: (width - gridX - pad) / tileGrid.columns,
    tileHeight: (height - gridY - pad) / tileGrid.rows,
  };
}

export function waveReadout(time: number) {
  const wave = waveAt(time);
  return wave < waveCount ? `Wave ${wave + 1} of ${waveCount}` : `All ${tileCount} tiles done`;
}

export interface TilePalette {
  ground: string;
  waiting: string;
  band: string;
  bandActive: string;
  runningFrom: string;
  runningTo: string;
  runningEdge?: string;
  /** Colours from a freshly finished tile to a fully aged one. */
  done: readonly string[];
}

/** Light: steel temper colours, darkening as the oxide grows. Dark: forge glow, cooling to scale. */
export const tilePalettes: Record<'light' | 'dark', TilePalette> = {
  light: {
    ground: '#d3d8db',
    waiting: '#dde1e3',
    band: '#bfc6ca',
    bandActive: '#855210',
    runningFrom: '#f6f1dc',
    runningTo: '#f2dc8e',
    runningEdge: '#855210',
    done: ['#e9d28c', '#d5a54d', '#a0652e', '#6f427f', '#2d4e8f'],
  },
  dark: {
    ground: '#000000',
    waiting: '#121212',
    band: '#1e1e1e',
    bandActive: '#ffb347',
    runningFrom: '#e2601a',
    runningTo: '#fff1c2',
    done: ['#ffb347', '#e2601a', '#8f2408', '#4a1c0e', '#2a1a14'],
  },
};

function channels(hex: string) {
  return [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16));
}

export function mixHex(from: string, to: string, amount: number) {
  const a = channels(from);
  const b = channels(to);
  const t = Math.min(1, Math.max(0, amount));
  return `#${a.map((value, index) => Math.round(value + (b[index] - value) * t).toString(16).padStart(2, '0')).join('')}`;
}

export function rampHex(stops: readonly string[], amount: number) {
  const t = Math.min(1, Math.max(0, amount)) * (stops.length - 1);
  const index = Math.min(stops.length - 2, Math.floor(t));
  return mixHex(stops[index], stops[index + 1], t - index);
}

/** Fill colour for a tile state in the given palette. */
export function tileFill(state: TileState, palette: TilePalette) {
  if (state.phase === 'waiting') return palette.waiting;
  if (state.phase === 'running') return mixHex(palette.runningFrom, palette.runningTo, state.progress);
  return rampHex(palette.done, state.age);
}
