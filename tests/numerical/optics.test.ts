import { describe, expect, it } from 'vitest';
import {
  crossedIntensity, defects, degrees, directorAngle, fieldAspect, localOrder, opticsPalettes, plateWeight, sampleField, shadeField,
} from '../../src/lib/optics';

// Tolerances follow .agents/contracts/phase-7-two-ways-of-seeing.md and were fixed before implementation.

const wrap = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));

/** Accumulated change of 2θ along a closed path given as physical (x, y) points. */
function winding(points: [number, number][]) {
  let total = 0;
  let previous = 2 * directorAngle(points[0][0] / fieldAspect, points[0][1]);
  for (const [x, y] of [...points.slice(1), points[0]]) {
    const current = 2 * directorAngle(x / fieldAspect, y);
    total += wrap(current - previous);
    previous = current;
  }
  return total;
}

function circle(x: number, y: number, radius: number, samples = 720): [number, number][] {
  return Array.from({ length: samples }, (_, index) => {
    const phi = (2 * Math.PI * index) / samples;
    return [x + radius * Math.cos(phi), y + radius * Math.sin(phi)];
  });
}

describe('director field', () => {
  it('has zero total charge', () => {
    expect(defects.reduce((sum, { charge }) => sum + charge, 0)).toBe(0);
  });

  it.each(defects.map((defect, index) => [index, defect] as const))('winds by 2π·2k around defect %i', (_, defect) => {
    const total = winding(circle(defect.u * fieldAspect, defect.v, 0.01));
    expect(Math.abs(total - 2 * Math.PI * 2 * defect.charge)).toBeLessThan(1e-6);
  });

  it('has no net winding around every defect at once', () => {
    const points: [number, number][] = [];
    const steps = 2000;
    const [x0, x1, y0, y1] = [-0.05 * fieldAspect, 1.05 * fieldAspect, -0.05, 1.05];
    for (let index = 0; index < steps; index++) points.push([x0 + ((x1 - x0) * index) / steps, y0]);
    for (let index = 0; index < steps; index++) points.push([x1, y0 + ((y1 - y0) * index) / steps]);
    for (let index = 0; index < steps; index++) points.push([x1 - ((x1 - x0) * index) / steps, y1]);
    for (let index = 0; index < steps; index++) points.push([x0, y1 - ((y1 - y0) * index) / steps]);
    expect(Math.abs(winding(points))).toBeLessThan(1e-6);
  });

  it('loses order only at the cores', () => {
    for (const defect of defects) expect(localOrder(defect.u, defect.v)).toBe(0);
    expect(localOrder(0.02, 0.98)).toBeGreaterThan(0.95);
  });
});

describe('crossed polarizers', () => {
  it('extinguishes light where the director is parallel to the polarizer or analyzer', () => {
    for (const alpha of [0, 17 * degrees, 63 * degrees]) {
      expect(crossedIntensity(alpha, 1, alpha)).toBeLessThan(1e-12);
      expect(crossedIntensity(alpha + Math.PI / 2, 1, alpha)).toBeLessThan(1e-12);
      expect(crossedIntensity(alpha + Math.PI / 4, 0.8, alpha)).toBeCloseTo(0.64, 12);
    }
  });

  it('stays between 0 and 1', () => {
    for (let theta = -4; theta < 4; theta += 0.07) {
      const intensity = crossedIntensity(theta, 1, 0.3);
      expect(intensity).toBeGreaterThanOrEqual(0);
      expect(intensity).toBeLessThanOrEqual(1);
    }
  });
});

describe('full-wave plate', () => {
  it('adds where the director is parallel to the slow axis and subtracts where perpendicular', () => {
    const alpha = 25 * degrees;
    expect(plateWeight(alpha + Math.PI / 4, 0.9, alpha)).toBeCloseTo(0.9, 12);
    expect(plateWeight(alpha - Math.PI / 4, 0.9, alpha)).toBeCloseTo(-0.9, 12);
    expect(Math.abs(plateWeight(alpha, 0.9, alpha))).toBeLessThan(1e-12);
  });
});

describe('brush rotation (Lydon, Gleeson and Jull 2017, Fig. 18)', () => {
  /** Azimuth of the brush where the director is parallel to the polarizer, on a small circle round a core. */
  function brushAzimuth(x: number, y: number, alpha: number, radius = 0.001) {
    const residue = (phi: number) => Math.sin(2 * (directorAngle((x + radius * Math.cos(phi)) / fieldAspect, y + radius * Math.sin(phi)) - alpha));
    const aligned = (phi: number) => Math.cos(2 * (directorAngle((x + radius * Math.cos(phi)) / fieldAspect, y + radius * Math.sin(phi)) - alpha)) > 0;
    const samples = 3600;
    for (let index = 0; index < samples; index++) {
      let low = (2 * Math.PI * index) / samples;
      let high = (2 * Math.PI * (index + 1)) / samples;
      if (Math.sign(residue(low)) === Math.sign(residue(high)) || !aligned(low)) continue;
      for (let step = 0; step < 60; step++) {
        const middle = (low + high) / 2;
        if (Math.sign(residue(middle)) === Math.sign(residue(low))) low = middle;
        else high = middle;
      }
      return (low + high) / 2;
    }
    throw new Error('No brush found');
  }

  it.each(defects.map((defect, index) => [index, defect] as const))('turns brushes by δ/k around defect %i', (_, defect) => {
    const x = defect.u * fieldAspect;
    const delta = 10 * degrees;
    const turn = wrap(brushAzimuth(x, defect.v, 0.4 + delta) - brushAzimuth(x, defect.v, 0.4));
    expect(Math.abs(turn - delta / defect.charge) / degrees).toBeLessThan(0.5);
  });
});

describe('shading', () => {
  const field = sampleField(40, 30);

  it('shows the empty background before the sample is revealed', () => {
    const crossed = new Uint8Array(40 * 30 * 3);
    shadeField(field, 0.2, opticsPalettes.dark, 0, crossed, 3);
    expect(crossed.every((value) => value === 0)).toBe(true);
    const plate = new Uint8Array(40 * 30 * 3);
    shadeField(field, 0.2, opticsPalettes.light, 0, plate, 3);
    expect([...plate.slice(0, 3)]).toEqual([...opticsPalettes.light.tint]);
  });

  it('repeats every 180° of polarizer rotation', () => {
    const first = new Uint8ClampedArray(40 * 30 * 4);
    const second = new Uint8ClampedArray(40 * 30 * 4);
    shadeField(field, 0.3, opticsPalettes.light, 1, first);
    shadeField(field, 0.3 + Math.PI, opticsPalettes.light, 1, second);
    const largest = Math.max(...first.map((value, index) => Math.abs(value - second[index])));
    expect(largest).toBeLessThanOrEqual(1);
  });
});
