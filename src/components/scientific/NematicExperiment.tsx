import { useEffect, useRef, useState, type CSSProperties, type SubmitEvent } from 'react';
import { defaultSettings, initialize, solverRevision, validSettings, type Settings } from '../../lib/nematic/model';
import { paintField, paintHistory, surface, traces, type PlotKind } from '../../lib/nematic/render';
import { useNematic } from './useNematic';
import './nematic.css';

const schematicGrid = 16;
const schematic = initialize(48, defaultSettings);
const directors = Array.from({ length: schematicGrid ** 2 }, (_, cell) => {
  const x = cell % schematicGrid * 3 + 1;
  const y = (schematicGrid - 1 - Math.floor(cell / schematicGrid)) * 3 + 1;
  const index = y * 48 + x;
  const { real, imag } = schematic;
  return {
    angle: (-Math.atan2(imag[index], real[index]) * 90 / Math.PI).toFixed(3),
    opacity: (0.25 + 0.75 * Math.hypot(real[index], imag[index])).toFixed(3),
  };
});

function StaticField() {
  return (
    <div className="nematic__schematic" role="img" aria-label="Schematic of the initial neutral pair with a positive and a negative defect">
      <div className="nematic__glyphs" aria-hidden="true">
        {directors.map(({ angle, opacity }, index) => <i key={index} style={{ '--director-angle': `${angle}deg`, '--director-alpha': opacity } as CSSProperties} />)}
      </div>
      <span className="nematic__marker nematic__marker--plus" aria-hidden="true">+</span>
      <span className="nematic__marker nematic__marker--minus" aria-hidden="true">−</span>
    </div>
  );
}

function useCanvas(draw?: (context: NonNullable<ReturnType<typeof surface>>) => void) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const latest = useRef(draw);

  useEffect(() => {
    latest.current = draw;
    if (!canvas.current || !draw) return;
    const target = surface(canvas.current);
    if (target) draw(target);
  }, [draw]);

  useEffect(() => {
    const element = canvas.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      if (!latest.current) return;
      const target = surface(element);
      if (target) latest.current(target);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  return canvas;
}

export default function NematicExperiment() {
  const experiment = useNematic();
  const { snapshot, history, settings, unavailable } = experiment;
  const [edit, setEdit] = useState<{ preset?: Settings['preset']; seed?: string; separation?: string }>({});
  const [message, setMessage] = useState('');
  const [plot, setPlot] = useState<PlotKind>('order');
  const fieldCanvas = useCanvas(snapshot && ((target) => paintField(target, snapshot)));
  const traceData = snapshot && history.at(-1)?.time !== snapshot.time ? [...history, snapshot] : history;
  const historyCanvas = useCanvas(snapshot && ((target) => paintHistory(target, traceData, plot)));
  const preset = edit.preset ?? settings.preset;
  const separation = edit.separation ?? String(settings.separation);
  const seed = edit.seed ?? String(settings.seed);

  function apply(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = {
      preset,
      seed: preset === 'disorder' ? Number(seed) : settings.seed,
      separation: preset === 'pair' ? Number(separation) : settings.separation,
    };
    if ((preset === 'disorder' && !/^\d+$/.test(seed)) || !validSettings(next)) {
      setMessage(preset === 'disorder'
        ? 'Enter a whole-number seed from 1 to 4294967295.'
        : 'Enter a pair separation from 4 to 8.');
      return;
    }
    setEdit({});
    setMessage('');
    experiment.reset(next);
  }

  return (
    <section ref={experiment.root} className="nematic" aria-label="Interactive nematic experiment">
      {snapshot && !unavailable && (
        <form className="nematic__controls" onSubmit={apply} noValidate>
          <label>Initial condition
            <select value={preset} onChange={(event) => setEdit({ ...edit, preset: event.target.value === 'disorder' ? 'disorder' : 'pair' })}>
              <option value="pair">Defect pair</option>
              <option value="disorder">Seeded disorder</option>
            </select>
          </label>
          {preset === 'pair' ? (
            <label>Pair separation
              <input type="number" min="4" max="8" step="any" value={separation} onChange={(event) => setEdit({ ...edit, separation: event.target.value })} />
            </label>
          ) : (
            <label>Seed
              <input inputMode="numeric" value={seed} onChange={(event) => setEdit({ ...edit, seed: event.target.value })} />
            </label>
          )}
          <button type="submit">Reset with settings</button>
          {message && <p role="alert">{message}</p>}
        </form>
      )}

      <div className="nematic__workspace">
        <figure className="nematic__field">
          <div className="nematic__stage">
            <canvas ref={fieldCanvas} hidden={!snapshot || unavailable} aria-hidden="true" />
            {(!snapshot || unavailable) && <StaticField />}
          </div>
          <figcaption>Headless lines show the director. The + and − symbols mark positive and negative half-strength defects.</figcaption>
        </figure>

        {snapshot && !unavailable ? (
          <div className="nematic__sidebar">
            <div className="nematic__playback">
              {!experiment.reduced && (
                <button type="button" onClick={() => experiment.setPlaying(!experiment.playing)}>
                  {experiment.playing ? 'Pause' : 'Play'}
                </button>
              )}
              <button type="button" disabled={experiment.playing} onClick={experiment.step}>Single step</button>
              {!experiment.reduced && (
                <label>Steps per second
                  <select value={experiment.speed} onChange={(event) => experiment.setSpeed(Number(event.target.value))}>
                    <option value="120">120</option>
                    <option value="360">360</option>
                    <option value="720">720</option>
                  </select>
                </label>
              )}
            </div>
            <dl className="nematic__readout">
              <dt>Time</dt><dd data-testid="nematic-time">{snapshot.time.toFixed(3)}</dd>
              <dt>Steps</dt><dd data-testid="nematic-steps">{snapshot.step}</dd>
              <dt>Free-energy density</dt><dd>{snapshot.energyDensity.toPrecision(4)}</dd>
              <dt>Positive defects (+½)</dt><dd>{snapshot.positive}</dd>
              <dt>Negative defects (−½)</dt><dd>{snapshot.negative}</dd>
              <dt>Unresolved loops</dt><dd>{snapshot.unresolved}</dd>
              <dt>Mean local order</dt><dd>{snapshot.localOrder.toFixed(3)}</dd>
              <dt>Global alignment</dt><dd>{snapshot.globalOrder.toFixed(3)}</dd>
            </dl>
            <p className="nematic__revision">Solver {solverRevision} · {snapshot.size} × {snapshot.size} · Δt = {snapshot.timestep.toFixed(3)}</p>
          </div>
        ) : (
          <p className="nematic__static-note">
            {unavailable ? 'The browser could not start the simulation worker. The schematic shows the initial defect pair.' : 'Initial condition for the defect-pair preset.'}
          </p>
        )}
      </div>

      <figure className="nematic__plot" hidden={!snapshot || unavailable}>
        <label>Plot
          <select value={plot} onChange={(event) => setPlot(event.target.value as PlotKind)}>
            <option value="order">Local and global order</option>
            <option value="energy">Free-energy density</option>
            <option value="defects">Signed defect counts</option>
          </select>
        </label>
        <canvas ref={historyCanvas} aria-hidden="true" />
        <figcaption>
          <ul>{traces[plot].map(({ label, dashed }) => <li key={label}>{label}{dashed ? ' (dashed)' : ' (solid)'}</li>)}</ul>
          <span>Horizontal axis is dimensionless time. Current values appear above.</span>
        </figcaption>
      </figure>
    </section>
  );
}
