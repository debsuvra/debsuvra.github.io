import { useEffect, useRef, useState } from 'react';
import { drawFigure, type FigureMode } from '../lib/figures';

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

export default function Instrument({ initialMode, selectable = false }: Props) {
  const [mode, setMode] = useState(initialMode);
  const [playing, setPlaying] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [ready, setReady] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const time = useRef(initialMode === 'waves' ? 0.2 : 4.7);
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
    document.addEventListener('visibilitychange', syncLoop);

    return () => {
      cancelAnimationFrame(callback);
      resize.disconnect();
      intersection.disconnect();
      document.removeEventListener('visibilitychange', syncLoop);
    };
  }, [mode, playing, reduced]);

  function selectMode(nextMode: FigureMode) {
    if (nextMode === mode) return;
    time.current = nextMode === 'waves' ? 0.2 : 4.7;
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
      <div className="instrument__screen">
        <div className="instrument__readout" aria-hidden="true">
          <span>{content.label}</span>
          <span>{content.stage}</span>
        </div>
        <canvas ref={canvas} className="instrument__plot" aria-hidden="true" />
        {!ready && <p className="instrument__fallback" aria-hidden="true">{content.detail}</p>}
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
