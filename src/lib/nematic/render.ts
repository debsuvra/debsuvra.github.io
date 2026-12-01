import type { Sample, Snapshot } from './protocol';

interface Surface {
  context: CanvasRenderingContext2D;
  width: number;
  height: number;
}

export function surface(canvas: HTMLCanvasElement): Surface | undefined {
  const context = canvas.getContext('2d');
  if (!context) return;
  const { width, height } = canvas.getBoundingClientRect();
  const ratio = Math.min(window.devicePixelRatio || 1, 2);
  const pixelsWide = Math.max(1, Math.round(width * ratio));
  const pixelsHigh = Math.max(1, Math.round(height * ratio));
  if (canvas.width !== pixelsWide) canvas.width = pixelsWide;
  if (canvas.height !== pixelsHigh) canvas.height = pixelsHigh;
  context.setTransform(ratio, 0, 0, ratio, 0, 0);
  context.clearRect(0, 0, width, height);
  return { context, width, height };
}

export function paintField({ context, width, height }: Surface, state: Snapshot) {
  const { size, real, imag, defects } = state;
  const side = Math.min(width, height);
  const offsetX = (width - side) / 2;
  const offsetY = (height - side) / 2;
  const step = side / size;
  const stride = 3;
  const halfLength = step * stride * 0.41;

  context.strokeStyle = '#a9ecd5';
  context.lineWidth = 1.15;
  for (let j = 1; j < size; j += stride) {
    for (let i = 1; i < size; i += stride) {
      const index = j * size + i;
      const magnitude = Math.hypot(real[index], imag[index]);
      if (magnitude < 0.04) continue;
      const theta = 0.5 * Math.atan2(imag[index], real[index]);
      const x = offsetX + (i + 0.5) * step;
      const y = offsetY + side - (j + 0.5) * step;
      const dx = halfLength * Math.cos(theta);
      const dy = halfLength * Math.sin(theta);
      context.globalAlpha = 0.15 + 0.85 * magnitude;
      context.beginPath();
      context.moveTo(x - dx, y + dy);
      context.lineTo(x + dx, y - dy);
      context.stroke();
    }
  }
  context.globalAlpha = 1;
  context.lineWidth = 1.6;
  context.font = '700 13px system-ui';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  for (const { x, y, charge } of defects) {
    const centerX = offsetX + x * step;
    const centerY = offsetY + (size - y) * step;
    const xs = x === 0 ? [centerX, centerX + side] : [centerX];
    const ys = y === 0 ? [centerY, centerY - side] : [centerY];
    for (const px of xs) {
      for (const py of ys) {
        const ink = charge > 0 ? '#ffdbab' : '#9bd9ff';
        context.beginPath();
        context.ellipse(px, py, 7, 7, 0, 0, 2 * Math.PI);
        context.fillStyle = '#102622';
        context.fill();
        context.strokeStyle = ink;
        context.stroke();
        context.fillStyle = ink;
        context.fillText(charge > 0 ? '+' : '−', px, py);
      }
    }
  }
}

export const traces = {
  order: [
    { key: 'localOrder', label: 'Mean local order', color: '#a9ecd5', dashed: false },
    { key: 'globalOrder', label: 'Global alignment', color: '#ffdbab', dashed: true },
  ],
  energy: [
    { key: 'energyDensity', label: 'Free-energy density', color: '#a9ecd5', dashed: false },
  ],
  defects: [
    { key: 'positive', label: 'Positive', color: '#ffdbab', dashed: false },
    { key: 'negative', label: 'Negative', color: '#9bd9ff', dashed: true },
  ],
} as const;
export type PlotKind = keyof typeof traces;

export function paintHistory({ context, width, height }: Surface, history: readonly Sample[], kind: PlotKind) {
  const left = 45;
  const top = 17;
  const spanX = Math.max(1, width - left - 16);
  const spanY = Math.max(1, height - top - 33);
  const series = traces[kind];
  const start = history[0]?.time ?? 0;
  const end = history.at(-1)?.time ?? start;
  const length = Math.max(0.5, end - start);
  const observedMax = Math.max(0, ...history.flatMap((sample) => series.map(({ key }) => sample[key])));
  const limit = kind === 'order' ? 1 : kind === 'energy' ? Math.max(0.002, observedMax) : Math.max(1, observedMax);

  context.strokeStyle = '#36544b';
  context.fillStyle = '#d0e8de';
  context.font = '11px ui-monospace, monospace';
  context.textAlign = 'right';
  context.textBaseline = 'middle';
  for (const fraction of [0, 0.5, 1]) {
    const y = top + (1 - fraction) * spanY;
    context.beginPath();
    context.moveTo(left, y);
    context.lineTo(left + spanX, y);
    context.stroke();
    const value = limit * fraction;
    context.fillText(kind === 'energy' ? value.toPrecision(2) : String(value), left - 6, y);
  }
  context.fillText((start + length).toFixed(2), left + spanX, height - 13);
  context.textAlign = 'left';
  context.fillText(start.toFixed(2), left, height - 13);

  for (const { key, color, dashed } of series) {
    context.strokeStyle = color;
    context.fillStyle = color;
    context.lineWidth = 2;
    context.setLineDash(dashed ? [5, 4] : []);
    context.beginPath();
    for (const [index, sample] of history.entries()) {
      const x = left + spanX * (sample.time - start) / length;
      const y = top + spanY * (1 - sample[key] / limit);
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.stroke();
    if (history.length === 1) {
      context.beginPath();
      context.arc(left, top + spanY * (1 - history[0][key] / limit), 2.5, 0, 2 * Math.PI);
      context.fill();
    }
  }
  context.setLineDash([]);
}
