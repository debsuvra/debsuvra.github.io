import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { opticsPalettes } from '../../src/lib/optics';
import {
  activeBands, concurrency, cycle, stillTime, tileCount, tilePalettes, tilePosition, tileState, timing, waveAt, waveCount, waveOf,
} from '../../src/lib/tiles';

describe('tiled matrix multiply schedule', () => {
  it('uses ceil(tiles / concurrency) waves and assigns tile i to wave floor(i / concurrency)', () => {
    expect(waveCount).toBe(Math.ceil(tileCount / concurrency));
    for (let tile = 0; tile < tileCount; tile++) expect(waveOf(tile)).toBe(Math.floor(tile / concurrency));
  });

  it('computes every tile exactly once per cycle and never runs more than the concurrency limit', () => {
    const runs = new Array(tileCount).fill(0);
    const wasRunning = new Array(tileCount).fill(false);
    for (let time = 0; time < cycle; time += 0.005) {
      let running = 0;
      for (let tile = 0; tile < tileCount; tile++) {
        const isRunning = tileState(tile, time).phase === 'running';
        if (isRunning) running++;
        if (isRunning && !wasRunning[tile]) runs[tile]++;
        wasRunning[tile] = isRunning;
      }
      expect(running).toBeLessThanOrEqual(concurrency);
    }
    expect(runs.every((count) => count === 1)).toBe(true);
  });

  it('repeats after one cycle', () => {
    for (const time of [0.1, 2.7, 6.9]) {
      for (const tile of [0, 37, tileCount - 1]) expect(tileState(tile, time + cycle)).toEqual(tileState(tile, time));
    }
    expect(waveAt(cycle - 0.01)).toBe(waveCount);
  });

  it('highlights only the bands read by running tiles', () => {
    const time = 3.2 * timing.wave;
    const { rows, columns } = activeBands(time);
    const running = Array.from({ length: tileCount }, (_, tile) => tile).filter((tile) => tileState(tile, time).phase === 'running');
    expect(running.length).toBe(concurrency);
    expect([...rows].sort()).toEqual([...new Set(running.map((tile) => tilePosition(tile).row))].sort());
    expect([...columns].sort((a, b) => a - b)).toEqual([...new Set(running.map((tile) => tilePosition(tile).column))].sort((a, b) => a - b));
  });

  it('shows waiting, running and finished tiles in the static frame', () => {
    const phases = new Set(Array.from({ length: tileCount }, (_, tile) => tileState(tile, stillTime).phase));
    expect(phases).toEqual(new Set(['waiting', 'running', 'done']));
  });
});

it('keeps figure backgrounds in the stylesheet in step with the figure palettes', () => {
  const css = readFileSync(new URL('../../src/styles/global.css', import.meta.url), 'utf8');
  const [light, dark] = css.split('/* Dark theme */');
  expect(light).toContain(`--optics-ground: ${opticsPalettes.light.ground};`);
  expect(light).toContain(`--tiles-ground: ${tilePalettes.light.ground};`);
  expect(dark).toContain(`--optics-ground: ${opticsPalettes.dark.ground};`);
  expect(dark).toContain(`--tiles-ground: ${tilePalettes.dark.ground};`);
});
