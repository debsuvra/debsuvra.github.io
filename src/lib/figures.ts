export type FigureMode = 'waves' | 'scheduler';

export function displacement(position: number, time: number) {
  return 0.55 * Math.sin(Math.PI * position) * Math.cos(time)
    + 0.27 * Math.sin(3 * Math.PI * position) * Math.cos(3 * time + 0.4);
}

type Task = {
  id: string;
  worker: number;
  start: number;
  end: number;
  dependencies: readonly string[];
};

export const tasks: readonly Task[] = [
  { id: 'A', worker: 0, start: 0, end: 1.5, dependencies: [] },
  { id: 'B', worker: 0, start: 1.5, end: 4, dependencies: ['A'] },
  { id: 'C', worker: 1, start: 1.5, end: 3, dependencies: ['A'] },
  { id: 'D', worker: 1, start: 3, end: 5.5, dependencies: ['C'] },
  { id: 'E', worker: 0, start: 5.5, end: 7, dependencies: ['B', 'D'] },
];

export const scheduleEnd = Math.max(...tasks.map((task) => task.end));

export function scheduleProgress(time: number) {
  return time % (scheduleEnd + 1.2);
}

export function drawFigure(context: CanvasRenderingContext2D, width: number, height: number, mode: FigureMode, time: number) {
  context.clearRect(0, 0, width, height);
  if (mode === 'waves') {
    drawWaves(context, width, height, time);
  } else {
    drawSchedule(context, width, height, scheduleProgress(time));
  }
}

function drawWaves(context: CanvasRenderingContext2D, width: number, height: number, time: number) {
  const margin = width * 0.084;
  const span = width - 2 * margin;

  // Each trace is the same fixed-end string at an earlier phase.
  for (let trace = 16; trace >= 0; trace--) {
    const phase = time - trace * 0.14;
    context.strokeStyle = `rgba(128, 236, 205, ${0.15 + (16 - trace) * 0.033})`;
    context.lineWidth = trace === 0 ? 2.1 : 0.8;
    context.beginPath();
    for (let index = 0; index <= 100; index++) {
      const position = index / 100;
      const x = margin + position * span;
      const y = height * (0.52 - 0.38 * displacement(position, phase));
      if (index === 0) context.moveTo(x, y);
      else context.lineTo(x, y);
    }
    context.stroke();
  }
  context.fillStyle = '#d4fff1';
  for (const x of [margin, width - margin]) {
    context.beginPath();
    context.arc(x, height * 0.52, 3.5, 0, 2 * Math.PI);
    context.fill();
  }
}

function drawSchedule(context: CanvasRenderingContext2D, width: number, height: number, time: number) {
  const margin = width * 0.1;
  const scale = (width - 2 * margin) / scheduleEnd;
  const rows = [height * 0.35, height * 0.68];
  const barHeight = Math.min(50, height * 0.17);

  context.lineWidth = 1;
  for (const task of tasks) {
    const y = rows[task.worker];
    for (const id of task.dependencies) {
      const dependency = tasks.find((entry) => entry.id === id);
      if (!dependency) continue;
      const start = margin + dependency.end * scale - 3;
      const end = margin + task.start * scale + 3;
      const dependencyY = rows[dependency.worker];
      const elbow = (start + end) / 2;
      context.strokeStyle = '#a57558';
      context.beginPath();
      context.moveTo(start, dependencyY);
      context.lineTo(elbow, dependencyY);
      context.lineTo(elbow, y);
      context.lineTo(end, y);
      context.stroke();
    }
  }

  for (const task of tasks) {
    const x = margin + task.start * scale + 3;
    const y = rows[task.worker] - barHeight / 2;
    const size = (task.end - task.start) * scale - 6;
    const fraction = Math.min(1, Math.max(0, (time - task.start) / (task.end - task.start)));

    context.fillStyle = '#3b2b25';
    context.fillRect(x, y, size, barHeight);
    context.fillStyle = '#eeaa79';
    context.fillRect(x, y, size * fraction, barHeight);
    context.strokeStyle = '#bc8662';
    context.strokeRect(x, y, size, barHeight);

    context.fillStyle = fraction >= 0.64 ? '#261405' : '#ffe5ce';
    context.font = '500 12px ui-monospace, Menlo, Consolas, monospace';
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(task.id, x + size / 2, y + barHeight / 2);
  }
}
