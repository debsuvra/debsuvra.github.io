import { useEffect, useRef, useState, type CSSProperties, type PointerEvent } from 'react';
import { displacement, drawFigure, scheduleEnd, tasks, type FigureMode } from '../lib/concept-figures';

const figureText = {
  waves: {
    label: 'Standing waves',
    detail: 'Two harmonics on a string with fixed ends. Fainter traces show earlier phases.',
    stage: 'MODES 1 + 3',
  },
  scheduler: {
    label: 'Task schedule',
    detail: 'Five tasks across two workers. A task starts after all its dependencies finish.',
    stage: '2 WORKERS',
  },
} as const;

interface Props {
  initialMode: FigureMode;
  selectable?: boolean;
}

const initialTime = { waves: 0.2, scheduler: 4.7 } as const;
const wavePoints = Array.from({ length: 41 }, (_, index) => {
  const position = index / 40;
  return { x: 8.4 + 83.2 * position, y: 52 - 38 * displacement(position, initialTime.waves) };
});
const waveSilhouette = `polygon(${[
  ...wavePoints.map(({ x, y }) => `${x.toFixed(2)}% ${(y - 0.5).toFixed(2)}%`),
  ...wavePoints.toReversed().map(({ x, y }) => `${x.toFixed(2)}% ${(y + 0.5).toFixed(2)}%`),
].join(',')})`;

function StaticFigure({ mode }: { mode: FigureMode }) {
  return mode === 'waves' ? (
    <div className="instrument__still" aria-hidden="true">
      <span className="instrument__wave" style={{ '--wave-silhouette': waveSilhouette } as CSSProperties} />
    </div>
  ) : (
    <div className="instrument__still" aria-hidden="true">
      {tasks.map(({ id, start, end, worker }) => (
        <span key={id} className="instrument__task" style={{
          left: `${10 + 80 * start / scheduleEnd}%`,
          width: `calc(${80 * (end - start) / scheduleEnd}% - 3px)`,
          top: worker === 0 ? '26.5%' : '59.5%',
        }}>{id}</span>
      ))}
    </div>
  );
}

function trackProbe(event: PointerEvent<HTMLDivElement>) {
  if (event.pointerType !== 'mouse' || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const screen = event.currentTarget;
  const bounds = screen.getBoundingClientRect();
  const x = 100 * (event.clientX - bounds.left) / bounds.width;
  screen.style.setProperty('--probe-position', `${x}%`);
  screen.dataset.probing = '';
}

export default function Instrument({ initialMode, selectable = false }: Props) {
  const [mode, setMode] = useState(initialMode);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [ready, setReady] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const time = useRef(initialTime[initialMode]);
  const content = figureText[mode];

  useEffect(() => {
    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    function syncPreference() {
      setReduced(preference.matches);
      if (preference.matches) setPlaying(false);
    }
    syncPreference();
    preference.addEventListener('change', syncPreference);
    return () => preference.removeEventListener('change', syncPreference);
  }, []);

  useEffect(() => {
    const plot = canvas.current;
    const drawingContext = plot?.getContext('2d');
    if (!plot || !drawingContext) return;
    const element = plot;
    const context = drawingContext;

    let callback = 0;
    let previous = 0;
    let visible = false;
    function draw() {
      const bounds = element.getBoundingClientRect();
      const ratio = Math.min(devicePixelRatio || 1, 2);
      const width = Math.max(1, Math.round(bounds.width * ratio));
      const height = Math.max(1, Math.round(bounds.height * ratio));
      if (element.width !== width || element.height !== height) {
        element.width = width;
        element.height = height;
      }
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      drawFigure(context, width / ratio, height / ratio, mode, time.current);
    }
    function tick(now: number) {
      if (previous) time.current += Math.min((now - previous) / 1000, 0.05);
      previous = now;
      draw();
      callback = requestAnimationFrame(tick);
    }
    function syncLoop() {
      cancelAnimationFrame(callback);
      previous = 0;
      if (playing && !reduced && visible && !document.hidden) callback = requestAnimationFrame(tick);
    }

    draw();
    setReady(true);
    const resize = new ResizeObserver(draw);
    resize.observe(element);
    const intersection = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncLoop();
    });
    intersection.observe(element);
    function stopBeforeSwap() {
      visible = false;
      syncLoop();
    }
    document.addEventListener('visibilitychange', syncLoop);
    document.addEventListener('astro:before-swap', stopBeforeSwap);

    return () => {
      cancelAnimationFrame(callback);
      resize.disconnect();
      intersection.disconnect();
      document.removeEventListener('visibilitychange', syncLoop);
      document.removeEventListener('astro:before-swap', stopBeforeSwap);
    };
  }, [mode, playing, reduced]);

  function selectMode(nextMode: FigureMode) {
    if (nextMode === mode) return;
    time.current = initialTime[nextMode];
    setPlaying(false);
    setMode(nextMode);
  }

  return (
    <figure className={`instrument instrument--${mode}`}>
      {selectable && ready && (
        <div className="instrument__selector" role="group" aria-label="Visualization">
          <button type="button" aria-pressed={mode === 'waves'} onClick={() => selectMode('waves')}>Standing waves</button>
          <button type="button" aria-pressed={mode === 'scheduler'} onClick={() => selectMode('scheduler')}>Task schedule</button>
        </div>
      )}
      <div className="instrument__screen" onPointerMove={trackProbe}
        onPointerLeave={(event) => { delete event.currentTarget.dataset.probing; }}>
        <div className="instrument__readout" aria-hidden="true">
          <span>{content.label}</span>
          <span>{content.stage}</span>
        </div>
        <canvas ref={canvas} className="instrument__plot" aria-hidden="true" />
        {!ready && <StaticFigure mode={mode} />}
        <div className="instrument__axes" aria-hidden="true">
          <span>{mode === 'waves' ? 'FIXED END' : 'START'}</span>
          <span>{mode === 'waves' ? 'POSITION ALONG STRING' : 'ELAPSED TIME'}</span>
          <span>{mode === 'waves' ? 'FIXED END' : 'FINISH'}</span>
        </div>
      </div>
      <figcaption className="instrument__caption">
        <span>{content.detail}</span>
        {ready && !reduced && (
          <button type="button" onClick={() => setPlaying(!playing)}>
            {playing ? 'Pause motion' : 'Play motion'}
            <span className="sr-only"> for {content.label.toLowerCase()}</span>
          </button>
        )}
      </figcaption>
    </figure>
  );
}
