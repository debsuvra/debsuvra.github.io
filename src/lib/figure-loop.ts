// Browser lifecycle shared by the homepage figures. A figure plays only while it is visible, the tab is
// shown, motion is allowed and the reader hasn't paused it. A pause lasts for the browser session.

export type Theme = 'light' | 'dark';

export function currentTheme(): Theme {
  return getComputedStyle(document.documentElement).colorScheme.includes('dark') ? 'dark' : 'light';
}

/** Sizes a canvas backing store to its box at up to 2× device pixels and returns the size in CSS pixels. */
export function fitCanvas(canvas: HTMLCanvasElement) {
  const bounds = canvas.getBoundingClientRect();
  const ratio = Math.min(devicePixelRatio || 1, 2);
  const width = Math.max(1, Math.round(bounds.width * ratio));
  const height = Math.max(1, Math.round(bounds.height * ratio));
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  return { width: bounds.width, height: bounds.height, ratio };
}

interface FigureOptions {
  /** Key for the session-long pause. */
  name: string;
  canvas: HTMLCanvasElement;
  button: HTMLButtonElement;
  /** Advances the figure while it plays. */
  step(seconds: number): void;
  /** Draws the current state. */
  paint(): void;
  /** Called once, the first time the figure is on screen. animate is false under reduced motion or a remembered pause. */
  start(animate: boolean): void;
}

export interface FigureController {
  setPlaying(playing: boolean, remember?: boolean): void;
  repaint(): void;
  destroy(): void;
}

export function runFigure({ name, canvas, button, step, paint, start }: FigureOptions): FigureController {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const scheme = matchMedia('(prefers-color-scheme: dark)');
  const events = new AbortController();
  const options = { signal: events.signal };
  const action = button.querySelector('[data-action]');
  const pausedKey = `labforge-figure-paused-${name}`;
  let playing = !motion.matches && !rememberedPause();
  let visible = false;
  let started = false;
  let frame = 0;
  let previous = 0;

  function rememberedPause() {
    try { return sessionStorage.getItem(pausedKey) === '1'; } catch { return false; }
  }
  function rememberPause() {
    try {
      if (playing) sessionStorage.removeItem(pausedKey);
      else sessionStorage.setItem(pausedKey, '1');
    } catch {
      // The pause still applies to this page when storage is unavailable.
    }
  }

  function tick(now: number) {
    if (previous) step(Math.min((now - previous) / 1000, 0.05));
    previous = now;
    paint();
    frame = requestAnimationFrame(tick);
  }
  function sync() {
    cancelAnimationFrame(frame);
    frame = 0;
    previous = 0;
    if (playing && visible && !motion.matches && !document.hidden) frame = requestAnimationFrame(tick);
  }
  function update() {
    if (motion.matches) playing = false;
    button.hidden = motion.matches;
    button.dataset.state = playing ? 'playing' : 'paused';
    if (action) action.textContent = playing ? 'Pause' : 'Play';
    sync();
  }
  function repaint() {
    if (visible) paint();
  }

  const intersection = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible && !started) {
      started = true;
      start(playing && !motion.matches);
    }
    if (visible) paint();
    sync();
  });
  const resize = new ResizeObserver(repaint);
  // Repaint for theme changes, including while paused.
  const theme = new MutationObserver(repaint);
  intersection.observe(canvas);
  resize.observe(canvas);
  theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  scheme.addEventListener('change', repaint, options);
  motion.addEventListener('change', update, options);
  document.addEventListener('visibilitychange', sync, options);
  document.fonts?.ready.then(repaint).catch(() => {});
  button.addEventListener('click', () => {
    playing = !playing;
    rememberPause();
    update();
  }, options);
  update();

  return {
    setPlaying(next, remember = true) {
      playing = next && !motion.matches;
      if (remember) rememberPause();
      update();
    },
    repaint,
    destroy() {
      cancelAnimationFrame(frame);
      intersection.disconnect();
      resize.disconnect();
      theme.disconnect();
      events.abort();
    },
  };
}
