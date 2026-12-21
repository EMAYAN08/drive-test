import { useEffect, useRef, useState, type ReactNode } from "react";
import { Pause, Play, RotateCcw } from "lucide-react";

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Lightweight playback hook:
 * - Tracks user play/pause intent
 * - Uses IntersectionObserver so off-screen diagrams consume 0 CPU
 * - Respects prefers-reduced-motion on initial load (user can still press Play)
 */
export function useDiagramPlayback(defaultPlaying = true) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [playing, setPlaying] = useState<boolean>(() => defaultPlaying && !prefersReducedMotion());
  const [inView, setInView] = useState<boolean>(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) setInView(entry.isIntersecting);
      },
      { threshold: 0.12 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  const active = playing && inView;

  return {
    containerRef,
    playing,
    inView,
    active,
    setPlaying,
    toggle: () => setPlaying((p) => !p),
  };
}

/**
 * Auto-advances a discrete step-by-step diagram ONLY while `active` (playing & visible).
 */
export function useStepAutoPlay(active: boolean, intervalMs: number, onAdvance: () => void) {
  const cbRef = useRef(onAdvance);
  cbRef.current = onAdvance;

  useEffect(() => {
    if (!active) return;
    const id = window.setInterval(() => {
      cbRef.current();
    }, intervalMs);
    return () => window.clearInterval(id);
  }, [active, intervalMs]);
}

/**
 * Crisp tactile Play / Pause button for DiagramShell headers.
 */
export function PlayPauseControl({
  playing,
  onToggle,
  onRestart,
  label,
}: {
  playing: boolean;
  onToggle: () => void;
  onRestart?: () => void;
  label?: string;
}) {
  return (
    <div className="inline-flex items-center gap-1">
      {onRestart && (
        <button
          type="button"
          onClick={onRestart}
          title="Restart animation"
          aria-label="Restart animation"
          className="inline-flex items-center justify-center rounded-full bg-slate-800/90 hover:bg-slate-700 border border-slate-700/80 text-slate-300 hover:text-white w-6 h-6 transition"
        >
          <RotateCcw className="w-3 h-3" />
        </button>
      )}
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={playing}
        aria-label={playing ? `Pause ${label ?? "animation"}` : `Play ${label ?? "animation"}`}
        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold transition ${
          playing
            ? "bg-blue/25 border-sky-400/40 text-sky-200 hover:bg-blue/35"
            : "bg-slate-800 border-slate-600/80 text-slate-200 hover:bg-slate-700"
        }`}
      >
        {playing ? (
          <>
            <Pause className="w-2.5 h-2.5 fill-current" />
            Pause
          </>
        ) : (
          <>
            <Play className="w-2.5 h-2.5 fill-current" />
            Play
          </>
        )}
      </button>
    </div>
  );
}

/**
 * Zero-re-render 60fps SVG path follower:
 * Directly updates `transform` on a single <g> element using native SVGPathElement.getPointAtLength(),
 * so coordinates match viewBox 100% across all browsers & screen sizes.
 * Immediately halts rAF when `active === false` (paused or off-screen).
 */
export function MotionPathCar({
  pathD,
  durationMs = 3600,
  active,
  phase = 0,
  holdStart = 0.08,
  holdEnd = 0.14,
  reverse = false,
  loop = true,
  resetKey,
  onProgress,
  children,
}: {
  pathD: string;
  durationMs?: number;
  active: boolean;
  phase?: number;
  holdStart?: number;
  holdEnd?: number;
  reverse?: boolean;
  loop?: boolean;
  resetKey?: string | number;
  onProgress?: (t: number) => void;
  children: ReactNode;
}) {
  const pathRef = useRef<SVGPathElement | null>(null);
  const groupRef = useRef<SVGGElement | null>(null);
  const progressRef = useRef<number>(phase % 1);
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;

  // Apply transform at normalized path progress u in [0, 1]
  const applyAt = (rawT: number) => {
    const path = pathRef.current;
    const g = groupRef.current;
    if (!path || !g) return;
    const total = path.getTotalLength();
    if (total <= 0) return;

    const travelWindow = Math.max(0.1, 1 - holdStart - holdEnd);
    let u = 0;
    if (rawT <= holdStart) {
      u = 0;
    } else if (rawT >= 1 - holdEnd) {
      u = 1;
    } else {
      const linear = (rawT - holdStart) / travelWindow;
      // Smooth ease-in-out
      u = linear < 0.5 ? 2 * linear * linear : 1 - Math.pow(-2 * linear + 2, 2) / 2;
    }

    const dist = u * total;
    const pt = path.getPointAtLength(dist);
    const delta = Math.max(0.8, total * 0.008);
    const ptA = path.getPointAtLength(Math.max(0, dist - delta));
    const ptB = path.getPointAtLength(Math.min(total, dist + delta));
    const rad = Math.atan2(ptB.y - ptA.y, ptB.x - ptA.x);
    // CarSprite natively faces UP (-Y = -90 deg), so +90 aligns nose with forward tangent
    const deg = (rad * 180) / Math.PI + (reverse ? -90 : 90);
    g.setAttribute("transform", `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)}) rotate(${deg.toFixed(1)})`);
  };

  // Reset position when pathD or resetKey changes
  useEffect(() => {
    progressRef.current = phase % 1;
    applyAt(progressRef.current);
  }, [pathD, resetKey, phase, reverse]);

  // Run lightweight rAF ONLY while active
  useEffect(() => {
    applyAt(progressRef.current);
    if (!active) return;

    let rafId = 0;
    let lastTs = 0;
    const tick = (ts: number) => {
      if (lastTs === 0) lastTs = ts;
      const dt = Math.min(80, ts - lastTs); // clamp tab-switch spikes
      lastTs = ts;

      let next = progressRef.current + dt / durationMs;
      if (loop) {
        next = next % 1;
      } else if (next > 1) {
        next = 1;
      }
      progressRef.current = next;
      applyAt(next);
      onProgressRef.current?.(next);

      if (loop || next < 1) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, durationMs, loop, pathD, reverse]);

  return (
    <>
      <path ref={pathRef} d={pathD} fill="none" stroke="none" pointerEvents="none" />
      <g ref={groupRef}>{children}</g>
    </>
  );
}

// ==================== SYNCHRONIZED MULTI-ACTOR SCENE CLOCK ====================
export type SceneClock = {
  getT: () => number;
  subscribe: (fn: (t: number) => void) => () => void;
};

/**
 * Single rAF loop shared by all actors in a multi-car/pedestrian scenario.
 * Guarantees 100% frame-locked timing with 0 React re-renders per frame.
 */
export function useSceneClock(active: boolean, durationMs: number, resetKey: string | number): SceneClock {
  const tRef = useRef(0);
  const listenersRef = useRef<Set<(t: number) => void>>(new Set());

  const clockRef = useRef<SceneClock>({
    getT: () => tRef.current,
    subscribe: (fn) => {
      listenersRef.current.add(fn);
      fn(tRef.current);
      return () => {
        listenersRef.current.delete(fn);
      };
    },
  });

  // Reset timeline on scenario switch or Restart click
  useEffect(() => {
    tRef.current = 0;
    listenersRef.current.forEach((fn) => fn(0));
  }, [resetKey, durationMs]);

  useEffect(() => {
    listenersRef.current.forEach((fn) => fn(tRef.current));
    if (!active) return;

    let rafId = 0;
    let lastTs = 0;
    const tick = (ts: number) => {
      if (lastTs === 0) lastTs = ts;
      const dt = Math.min(80, ts - lastTs);
      lastTs = ts;
      const next = (tRef.current + dt / durationMs) % 1;
      tRef.current = next;
      listenersRef.current.forEach((fn) => fn(next));
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, [active, durationMs]);

  return clockRef.current;
}

export type SceneSegment = {
  /** Timeline start (0..1) */
  t0: number;
  /** Timeline end (0..1) */
  t1: number;
  /** Path progress start (0..1) */
  u0: number;
  /** Path progress end (0..1) */
  u1: number;
};

function easeInOut(x: number): number {
  return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2;
}

/**
 * Frame-locked path follower subscribed to a shared SceneClock.
 * Supports multi-segment stop-and-go choreography (e.g., approach -> wait at yield/crosswalk -> go).
 */
export function SceneActor({
  clock,
  pathD,
  segments,
  startAt = 0.05,
  endAt = 0.9,
  fixedAngle,
  reverse = false,
  fadeEdges = false,
  children,
}: {
  clock: SceneClock;
  pathD: string;
  segments?: SceneSegment[];
  startAt?: number;
  endAt?: number;
  fixedAngle?: number;
  reverse?: boolean;
  fadeEdges?: boolean;
  children: ReactNode;
}) {
  const pathRef = useRef<SVGPathElement | null>(null);
  const groupRef = useRef<SVGGElement | null>(null);

  useEffect(() => {
    const update = (t: number) => {
      const path = pathRef.current;
      const g = groupRef.current;
      if (!path || !g) return;
      const total = path.getTotalLength();
      if (total <= 0) return;

      let u = 0;
      if (segments && segments.length > 0) {
        if (t <= segments[0].t0) {
          u = segments[0].u0;
        } else {
          u = segments[segments.length - 1].u1;
          for (const seg of segments) {
            if (t >= seg.t0 && t <= seg.t1) {
              const span = Math.max(0.001, seg.t1 - seg.t0);
              const local = (t - seg.t0) / span;
              u = seg.u0 + (seg.u1 - seg.u0) * easeInOut(local);
              break;
            }
            if (t > seg.t1) {
              u = seg.u1;
            }
          }
        }
      } else {
        if (t <= startAt) u = 0;
        else if (t >= endAt) u = 1;
        else u = easeInOut((t - startAt) / Math.max(0.01, endAt - startAt));
      }

      const dist = Math.max(0, Math.min(total, u * total));
      const pt = path.getPointAtLength(dist);

      let deg = fixedAngle ?? 0;
      if (fixedAngle === undefined) {
        const delta = Math.max(0.8, total * 0.008);
        const ptA = path.getPointAtLength(Math.max(0, dist - delta));
        const ptB = path.getPointAtLength(Math.min(total, dist + delta));
        const rad = Math.atan2(ptB.y - ptA.y, ptB.x - ptA.x);
        deg = (rad * 180) / Math.PI + (reverse ? -90 : 90);
      }

      g.setAttribute("transform", `translate(${pt.x.toFixed(2)} ${pt.y.toFixed(2)}) rotate(${deg.toFixed(1)})`);

      if (fadeEdges) {
        let op = 1;
        if (t < 0.04) op = t / 0.04;
        else if (t > 0.94) op = Math.max(0, (1 - t) / 0.06);
        g.setAttribute("opacity", op.toFixed(2));
      } else {
        g.removeAttribute("opacity");
      }
    };

    return clock.subscribe(update);
  }, [clock, pathD, segments, startAt, endAt, fixedAngle, reverse, fadeEdges]);

  return (
    <>
      <path ref={pathRef} d={pathD} fill="none" stroke="none" pointerEvents="none" />
      <g ref={groupRef}>{children}</g>
    </>
  );
}

/**
 * Hairline GPU timeline bar driven directly from SceneClock (0 React re-renders).
 */
export function SceneProgressBar({ clock }: { clock: SceneClock }) {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return clock.subscribe((t) => {
      if (barRef.current) {
        barRef.current.style.transform = `scaleX(${t.toFixed(4)})`;
      }
    });
  }, [clock]);

  return (
    <div className="h-0.5 w-full bg-slate-800/90 overflow-hidden" aria-hidden="true">
      <div
        ref={barRef}
        className="h-full w-full bg-sky-400/90 origin-left will-change-transform"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}

