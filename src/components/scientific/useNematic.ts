import { useEffect, useRef, useState } from 'react';
import { defaultSettings, solverRevision, validSettings, type Settings } from '../../lib/nematic/model';
import { maximumBatch, type Reply, type Request, type Sample, type Snapshot } from '../../lib/nematic/protocol';

const storageKey = `labforge-nematic-${solverRevision}`;
const displayInterval = 60;

export function useNematic() {
  const root = useRef<HTMLElement>(null);
  const worker = useRef<Worker | null>(null);
  const generation = useRef(0);
  const inFlight = useRef(false);
  const pendingStep = useRef(false);
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [snapshot, setSnapshot] = useState<Snapshot>();
  const [history, setHistory] = useState<Sample[]>([]);
  const [playing, setPlaying] = useState(false);
  const [visible, setVisible] = useState(false);
  const [foreground, setForeground] = useState(true);
  const [reduced, setReduced] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [speed, setSpeed] = useState(120);

  function reset(next: Settings) {
    if (!worker.current || !validSettings(next)) return;
    setSettings(next);
    setPlaying(false);
    setHistory([]);
    pendingStep.current = false;
    inFlight.current = true;
    const request: Request = { type: 'reset', run: ++generation.current, settings: next };
    worker.current.postMessage(request);
    try { sessionStorage.setItem(storageKey, JSON.stringify(next)); } catch {}
  }

  function sendSteps(count: number) {
    if (!worker.current || inFlight.current || document.hidden) return;
    inFlight.current = true;
    const request: Request = { type: 'advance', run: generation.current, count };
    worker.current.postMessage(request);
  }

  function flushStep() {
    if (!pendingStep.current || inFlight.current || document.hidden) return;
    pendingStep.current = false;
    sendSteps(1);
  }

  useEffect(() => {
    let instance: Worker;
    try {
      instance = new Worker(new URL('../../workers/nematic.ts', import.meta.url), { type: 'module' });
    } catch {
      setUnavailable(true);
      return;
    }
    worker.current = instance;

    function dispose() {
      instance.terminate();
      worker.current = null;
      inFlight.current = false;
      pendingStep.current = false;
    }
    function fail() {
      dispose();
      setUnavailable(true);
      setPlaying(false);
    }
    instance.onerror = (error) => {
      error.preventDefault();
      fail();
    };
    instance.onmessage = ({ data }: MessageEvent<Reply>) => {
      if (data.run !== generation.current) return;
      if ('error' in data) {
        fail();
        return;
      }
      inFlight.current = false;
      setSnapshot(data);
      const { time, energyDensity, localOrder, globalOrder, positive, negative, unresolved } = data;
      const sample = { time, energyDensity, localOrder, globalOrder, positive, negative, unresolved };
      setHistory((points) => {
        const last = points.at(-1);
        if (!last || time - last.time >= 0.5) return [...points.slice(-255), sample];
        return points;
      });
      flushStep();
    };

    let initial: Settings = defaultSettings;
    try {
      const stored = JSON.parse(sessionStorage.getItem(storageKey) ?? 'null');
      if (stored && validSettings(stored)) initial = stored;
    } catch {}
    reset(initial);

    const preference = matchMedia('(prefers-reduced-motion: reduce)');
    function updatePreference() {
      setReduced(preference.matches);
      if (preference.matches) setPlaying(false);
    }
    function updateForeground() {
      setForeground(!document.hidden);
      flushStep();
    }
    updatePreference();
    updateForeground();
    preference.addEventListener('change', updatePreference);
    document.addEventListener('visibilitychange', updateForeground);
    document.addEventListener('astro:before-swap', dispose);
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    if (root.current) observer.observe(root.current);

    return () => {
      dispose();
      preference.removeEventListener('change', updatePreference);
      document.removeEventListener('visibilitychange', updateForeground);
      document.removeEventListener('astro:before-swap', dispose);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!playing || !visible || !foreground || reduced) return;
    let previous = performance.now();
    let pending = 0;
    const timer = window.setInterval(() => {
      const now = performance.now();
      pending = Math.min(maximumBatch, pending + (now - previous) * speed / 1000);
      previous = now;
      if (pending < 1 || inFlight.current) return;
      const count = Math.floor(pending);
      pending -= count;
      sendSteps(count);
    }, displayInterval);
    return () => window.clearInterval(timer);
  }, [playing, visible, foreground, reduced, speed]);

  return {
    root, snapshot, history, settings, reset, playing, setPlaying, reduced, unavailable, speed, setSpeed,
    step: () => {
      pendingStep.current = true;
      flushStep();
    },
  };
}
