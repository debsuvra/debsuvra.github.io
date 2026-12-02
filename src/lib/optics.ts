/**
 * Polarized-light view of a fixed planar nematic director field, used by the homepage Science figure.
 *
 * Away from the defect cores, the director angle is a harmonic function: a smooth harmonic background
 * plus k·atan2 terms for half-strength defects (the one-constant approximation). The rendering uses
 * the extinction rule for crossed polarizers. It also applies a stylized three-colour version of a
 * full-wave (first-order red) plate.
 *
 * References and tolerances are in .agents/contracts/phase-7-two-ways-of-seeing.md. The brush-rotation
 * rule follows Lydon, Gleeson and Jull, Liquid Crystals 44, 1775 (2017), §4 and Fig. 18:
 * https://doi.org/10.1080/02678292.2017.1336580
 *
 * Coordinates: u runs from 0 to 1 left to right, and v runs from 0 to 1 bottom to top. Distances use
 * x = u × fieldAspect and y = v. Angles are in radians and measured anticlockwise.
 */

export const fieldAspect = 4 / 3;
export const coreRadius = 0.012;
export const degrees = Math.PI / 180;

export interface Defect {
  u: number;
  v: number;
  charge: 0.5 | -0.5;
}

/** Seven +½ and seven −½ defects, so the total charge is zero and the far field stays uniform. */
export const defects: readonly Defect[] = [
  { u: 0.168, v: 0.576, charge: 0.5 },
  { u: 0.444, v: 0.864, charge: -0.5 },
  { u: 0.771, v: 0.356, charge: 0.5 },
  { u: 0.737, v: 0.618, charge: -0.5 },
  { u: 0.866, v: 0.135, charge: 0.5 },
  { u: 0.381, v: 0.121, charge: -0.5 },
  { u: 0.516, v: 0.606, charge: 0.5 },
  { u: 0.691, v: 0.821, charge: -0.5 },
  { u: 0.146, v: 0.218, charge: 0.5 },
  { u: 0.255, v: 0.750, charge: -0.5 },
  { u: 0.918, v: 0.645, charge: 0.5 },
  { u: 0.111, v: 0.825, charge: -0.5 },
  { u: 0.586, v: 0.101, charge: 0.5 },
  { u: 0.559, v: 0.386, charge: -0.5 },
];

/** Director angle θ at (u, v). θ is defined modulo π because the director is headless. */
export function directorAngle(u: number, v: number) {
  const x = u * fieldAspect;
  // sin(kx)·cosh(ky) is harmonic, so the field stays a one-constant equilibrium for fixed cores.
  let theta = 0.3 + 0.12 * Math.sin(1.3 * x) * Math.cosh(1.3 * (v - 0.5));
  for (const defect of defects) theta += defect.charge * Math.atan2(v - defect.v, x - defect.u * fieldAspect);
  return theta;
}

/** Scalar order in [0, 1). It falls to zero at each core and is close to 1 away from the cores. */
export function localOrder(u: number, v: number) {
  let order = 1;
  for (const defect of defects) {
    const dx = (u - defect.u) * fieldAspect;
    const dy = v - defect.v;
    const r2 = dx * dx + dy * dy;
    order *= r2 / (r2 + coreRadius * coreRadius);
  }
  return order;
}

/** Transmission between crossed polarizers (polarizer at alpha, analyzer at alpha + 90°), relative to its maximum. */
export function crossedIntensity(theta: number, order: number, alpha: number) {
  const amplitude = order * Math.sin(2 * (theta - alpha));
  return amplitude * amplitude;
}

/**
 * Signed weight for a full-wave plate whose slow axis is at alpha + 45°. The weight is positive where the
 * director is parallel to the slow axis (addition) and negative where it is perpendicular (subtraction).
 * It is zero at extinction, where the plate's magenta background shows.
 */
export function plateWeight(theta: number, order: number, alpha: number) {
  return order * Math.sin(2 * (theta - alpha));
}

export type Rgb = readonly [number, number, number];

export interface OpticsPalette {
  optics: 'crossed' | 'plate';
  /** The background with no sample birefringence: black for crossed polarizers, magenta with the plate. */
  ground: string;
  tint: Rgb;
  addition: Rgb;
  subtraction: Rgb;
  brush: Rgb;
}

const rgb = (hex: string): Rgb => [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16)) as unknown as Rgb;

export const opticsPalettes: Record<'light' | 'dark', OpticsPalette> = {
  light: {
    optics: 'plate',
    ground: '#b8417f',
    tint: rgb('#b8417f'),
    addition: rgb('#3c66c9'),
    subtraction: rgb('#edbb45'),
    brush: rgb('#efe9da'),
  },
  dark: {
    optics: 'crossed',
    ground: '#000000',
    tint: rgb('#b8417f'),
    addition: rgb('#3c66c9'),
    subtraction: rgb('#edbb45'),
    brush: rgb('#efe9da'),
  },
};

export interface FieldSamples {
  columns: number;
  rows: number;
  cos2: Float32Array;
  sin2: Float32Array;
  order: Float32Array;
}

/** Samples the field at pixel centres, with row 0 at the top as in an image. */
export function sampleField(columns: number, rows: number): FieldSamples {
  const size = columns * rows;
  const cos2 = new Float32Array(size);
  const sin2 = new Float32Array(size);
  const order = new Float32Array(size);
  for (let row = 0; row < rows; row++) {
    const v = 1 - (row + 0.5) / rows;
    for (let column = 0; column < columns; column++) {
      const u = (column + 0.5) / columns;
      const theta = directorAngle(u, v);
      const index = row * columns + column;
      cos2[index] = Math.cos(2 * theta);
      sin2[index] = Math.sin(2 * theta);
      order[index] = localOrder(u, v);
    }
  }
  return { columns, rows, cos2, sin2, order };
}

/**
 * Writes the texture for polarizer angle alpha into an RGB or RGBA pixel buffer. reveal, from 0 to 1,
 * scales the sample's birefringence, so 0 shows the empty background (extinction, or plain magenta with
 * the plate).
 */
export function shadeField(
  field: FieldSamples,
  alpha: number,
  palette: OpticsPalette,
  reveal: number,
  pixels: Uint8Array | Uint8ClampedArray,
  channels: 3 | 4 = 4,
) {
  const cosine = Math.cos(2 * alpha);
  const sine = Math.sin(2 * alpha);
  const { tint, addition, subtraction, brush } = palette;
  const crossed = palette.optics === 'crossed';
  for (let index = 0; index < field.order.length; index++) {
    // sin(2θ − 2α) from the stored cos 2θ and sin 2θ
    const weight = reveal * field.order[index] * (field.sin2[index] * cosine - field.cos2[index] * sine);
    const offset = index * channels;
    if (crossed) {
      const intensity = weight * weight;
      pixels[offset] = brush[0] * intensity;
      pixels[offset + 1] = brush[1] * intensity;
      pixels[offset + 2] = brush[2] * intensity;
    } else {
      const target = weight > 0 ? addition : subtraction;
      const amount = Math.abs(weight) ** 1.5;
      pixels[offset] = tint[0] + (target[0] - tint[0]) * amount;
      pixels[offset + 1] = tint[1] + (target[1] - tint[1]) * amount;
      pixels[offset + 2] = tint[2] + (target[2] - tint[2]) * amount;
    }
    if (channels === 4) pixels[offset + 3] = 255;
  }
}

export interface DirectorSegment {
  u: number;
  v: number;
  theta: number;
}

/** Headless director segments on a regular grid, leaving out the cores where the order is low. */
export function directorSegments(columns: number, rows: number, minimumOrder = 0.35): DirectorSegment[] {
  const segments: DirectorSegment[] = [];
  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const u = (column + 0.5) / columns;
      const v = 1 - (row + 0.5) / rows;
      if (localOrder(u, v) < minimumOrder) continue;
      segments.push({ u, v, theta: directorAngle(u, v) });
    }
  }
  return segments;
}

/** The angle shown in the static frame and used when motion is reduced. */
export const restingPolarizer = 20 * degrees;
