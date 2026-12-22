import { useEffect, useId, useState, type ReactNode, type RefObject } from "react";
import type { Visual } from "../data/guide";
import type { ProvinceId } from "../data/provinceTypes";
import { SignSvg } from "./signs";
import {
  MotionPathCar,
  PlayPauseControl,
  SceneActor,
  SceneProgressBar,
  useDiagramPlayback,
  useSceneClock,
  useStepAutoPlay,
} from "./motion";

// ==================== SHARED PRECISION SVG PRIMITIVES ====================
type CarTone = "ego" | "other" | "parked" | "bus" | "emergency";

function CarSprite({
  x = 0,
  y = 0,
  angle = 0,
  scale = 1,
  tone = "ego",
  wheelAngle = 0,
  signal,
  showWheels = false,
  smooth = false,
}: {
  x?: number;
  y?: number;
  angle?: number;
  scale?: number;
  tone?: CarTone;
  wheelAngle?: number;
  signal?: "left" | "right";
  showWheels?: boolean;
  smooth?: boolean;
}) {
  const palette: Record<CarTone, { body: string; roof: string; rim: string }> = {
    ego: { body: "#2563EB", roof: "#3B82F6", rim: "#93C5FD" },
    other: { body: "#64748B", roof: "#94A3B8", rim: "#CBD5E1" },
    parked: { body: "#475569", roof: "#64748B", rim: "#94A3B8" },
    bus: { body: "#FACC15", roof: "#FDE047", rim: "#FEF08A" },
    emergency: { body: "#F8FAFC", roof: "#E2E8F0", rim: "#CBD5E1" },
  };
  const p = palette[tone];
  const isBus = tone === "bus";
  const h = isBus ? 58 : 42;
  const w = isBus ? 24 : 22;
  const hw = w / 2;
  const hh = h / 2;

  const transformStyle = smooth
    ? { transform: `translate(${x}px, ${y}px) rotate(${angle}deg) scale(${scale})` }
    : undefined;
  const transformAttr = smooth ? undefined : `translate(${x} ${y}) rotate(${angle}) scale(${scale})`;

  return (
    <g
      transform={transformAttr}
      style={transformStyle}
      className={smooth ? "svg-smooth" : undefined}
    >
      {/* Soft ground shadow */}
      <rect x={-hw + 1.2} y={-hh + 2} width={w} height={h} rx="6" fill="#020617" opacity="0.45" />

      {/* Wheels (optional or turned front wheels for Hill/Parallel/Left-turn diagrams) */}
      {(showWheels || wheelAngle !== 0) && (
        <g>
          {/* Rear wheels (always straight) */}
          <rect x={-hw - 2.6} y={hh - 13} width="3.6" height="9" rx="1.4" fill="#0F172A" stroke="#94A3B8" strokeWidth="0.7" />
          <rect x={hw - 1} y={hh - 13} width="3.6" height="9" rx="1.4" fill="#0F172A" stroke="#94A3B8" strokeWidth="0.7" />
          {/* Front wheels (steerable with smooth CSS transition) */}
          <g transform={`translate(${-hw - 0.8} ${-hh + 9})`}>
            <g className="svg-wheel-smooth" style={{ transform: `rotate(${wheelAngle}deg)` }}>
              <rect x="-1.9" y="-4.8" width="3.8" height="9.6" rx="1.4" fill="#0F172A" stroke="#FACC15" strokeWidth="1.1" />
            </g>
          </g>
          <g transform={`translate(${hw + 0.8} ${-hh + 9})`}>
            <g className="svg-wheel-smooth" style={{ transform: `rotate(${wheelAngle}deg)` }}>
              <rect x="-1.9" y="-4.8" width="3.8" height="9.6" rx="1.4" fill="#0F172A" stroke="#FACC15" strokeWidth="1.1" />
            </g>
          </g>
        </g>
      )}

      {/* Side mirrors */}
      <rect x={-hw - 2.4} y={-hh + 12} width="3" height="4.2" rx="1" fill={p.body} />
      <rect x={hw - 0.6} y={-hh + 12} width="3" height="4.2" rx="1" fill={p.body} />

      {/* Main body chassis */}
      <rect x={-hw} y={-hh} width={w} height={h} rx="6" fill={p.body} stroke={p.rim} strokeWidth="0.9" />

      {/* Windshield & Rear glass */}
      {isBus ? (
        <>
          <rect x={-hw + 2.5} y={-hh + 3} width={w - 5} height="6.5" rx="2" fill="#0F172A" />
          <rect x={-hw + 3} y={-hh + 12} width={w - 6} height={h - 20} rx="2" fill={p.roof} opacity="0.8" />
          <line x1={-hw + 4} y1={-4} x2={hw - 4} y2={-4} stroke="#CA8A04" strokeWidth="1" />
          <line x1={-hw + 4} y1={8} x2={hw - 4} y2={8} stroke="#CA8A04" strokeWidth="1" />
          <rect x={-hw + 2.5} y={hh - 6} width={w - 5} height="3.5" rx="1.2" fill="#0F172A" />
        </>
      ) : (
        <>
          <path
            d={`M${-hw + 2.6} ${-hh + 11.5} Q0 ${-hh + 7.5} ${hw - 2.6} ${-hh + 11.5} L${hw - 3.6} ${-hh + 18} H${-hw + 3.6} Z`}
            fill="#0F172A"
          />
          <rect x={-hw + 3.5} y={-hh + 18.5} width={w - 7} height="11.5" rx="2.5" fill={p.roof} opacity="0.9" />
          <path
            d={`M${-hw + 3.6} ${hh - 11.5} H${hw - 3.6} L${hw - 2.6} ${hh - 6} Q0 ${hh - 4.5} ${-hw + 2.6} ${hh - 6} Z`}
            fill="#0F172A"
          />
        </>
      )}

      {/* Emergency light bar (alternating red/blue flash) */}
      {tone === "emergency" && (
        <g>
          <g className="anim-flash-a">
            <rect x={-7.5} y={-3} width="7" height="4.2" rx="1" fill="#EF4444" />
            <circle cx="-4" cy="-0.9" r="6.5" fill="#EF4444" opacity="0.35" />
          </g>
          <g className="anim-flash-b">
            <rect x="0.5" y={-3} width="7" height="4.2" rx="1" fill="#3B82F6" />
            <circle cx="4" cy="-0.9" r="6.5" fill="#3B82F6" opacity="0.35" />
          </g>
        </g>
      )}

      {/* Headlights (front) & Tail lights (rear) */}
      <rect x={-hw + 2.2} y={-hh + 0.5} width="4.5" height="2" rx="0.8" fill="#FEF9C3" />
      <rect x={hw - 6.7} y={-hh + 0.5} width="4.5" height="2" rx="0.8" fill="#FEF9C3" />
      <rect x={-hw + 2.4} y={hh - 2.2} width="4.2" height="1.8" rx="0.7" fill="#EF4444" />
      <rect x={hw - 6.6} y={hh - 2.2} width="4.2" height="1.8" rx="0.7" fill="#EF4444" />

      {/* Turn indicator blink */}
      {signal === "left" && (
        <g className="anim-signal">
          <circle cx={-hw + 1.5} cy={-hh + 2.5} r="5.2" fill="#F59E0B" opacity="0.42" />
          <circle cx={-hw + 1.5} cy={-hh + 2.5} r="2.3" fill="#FBBF24" />
          <circle cx={-hw + 1.5} cy={hh - 2.5} r="3.8" fill="#F59E0B" opacity="0.38" />
          <circle cx={-hw + 1.5} cy={hh - 2.5} r="1.9" fill="#FBBF24" />
        </g>
      )}
      {signal === "right" && (
        <g className="anim-signal">
          <circle cx={hw - 1.5} cy={-hh + 2.5} r="5.2" fill="#F59E0B" opacity="0.42" />
          <circle cx={hw - 1.5} cy={-hh + 2.5} r="2.3" fill="#FBBF24" />
          <circle cx={hw - 1.5} cy={hh - 2.5} r="3.8" fill="#F59E0B" opacity="0.38" />
          <circle cx={hw - 1.5} cy={hh - 2.5} r="1.9" fill="#FBBF24" />
        </g>
      )}
    </g>
  );
}

function ArrowMarkers({ idPrefix }: { idPrefix: string }) {
  return (
    <defs>
      <marker id={`${idPrefix}-blue`} viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="#38BDF8" />
      </marker>
      <marker id={`${idPrefix}-amber`} viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="#FACC15" />
      </marker>
      <marker id={`${idPrefix}-green`} viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="#4ADE80" />
      </marker>
      <marker id={`${idPrefix}-red`} viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
        <path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="#F87171" />
      </marker>
      <marker id={`${idPrefix}-white`} viewBox="0 0 10 10" refX="7.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
        <path d="M1 1.5 L8.5 5 L1 8.5 Z" fill="#F8FAFC" />
      </marker>
    </defs>
  );
}

function PedestrianSprite() {
  return (
    <g>
      <circle cx="0" cy="0" r="10" fill="#F59E0B" opacity="0.22" className="anim-pulse" />
      {/* High-vis shoulders */}
      <ellipse cx="0" cy="0" rx="6.2" ry="3.6" fill="#F59E0B" stroke="#FEF3C7" strokeWidth="1" />
      {/* Head */}
      <circle cx="0" cy="0" r="3.1" fill="#F8FAFC" stroke="#0F172A" strokeWidth="0.9" />
    </g>
  );
}

function MiniStopSign({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <polygon
        points="-4,-9 4,-9 9,-4 9,4 4,9 -4,9 -9,4 -9,-4"
        fill="#DC2626"
        stroke="#FFFFFF"
        strokeWidth="1.2"
      />
      <text
        x="0"
        y="2.2"
        textAnchor="middle"
        fill="#FFFFFF"
        fontSize="4.6"
        fontWeight="800"
        fontFamily="Space Grotesk, sans-serif"
      >
        STOP
      </text>
    </g>
  );
}

function DiagramShell({
  label,
  interactive,
  controls,
  headerRight,
  progressBar,
  footer,
  containerRef,
  paused = false,
  children,
}: {
  label: string;
  interactive?: boolean;
  controls?: ReactNode;
  headerRight?: ReactNode;
  progressBar?: ReactNode;
  footer?: ReactNode;
  containerRef?: RefObject<HTMLDivElement | null>;
  paused?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      ref={containerRef}
      className={`rounded-xl border border-line dark:border-slate-700/80 bg-deep text-slate-100 overflow-hidden shadow-sm ${paused ? "anim-paused" : ""}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-slate-950/70 border-b border-slate-800">
        <span className="font-mono text-[11px] uppercase tracking-wider text-slate-300">{label}</span>
        <div className="flex items-center gap-2">
          {interactive && !headerRight && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-blue/25 border border-sky-400/30 px-2 py-0.5 font-mono text-[10px] font-medium text-sky-300">
              <span className="w-1.5 h-1.5 rounded-full bg-sky-400" />
              Interactive
            </span>
          )}
          {headerRight}
        </div>
      </div>
      {controls && <div className="px-3.5 py-2.5 bg-slate-900/90 border-b border-slate-800">{controls}</div>}
      {progressBar}
      <div className="p-3 bg-asphalt">{children}</div>
      {footer && (
        <div className="px-3.5 py-2 bg-slate-950/60 border-t border-slate-800 text-xs text-slate-300">
          {footer}
        </div>
      )}
    </div>
  );
}

function SteeringGauge({ angle, label }: { angle: number; label: string }) {
  return (
    <div className="flex items-center gap-2.5 rounded-lg bg-slate-900/95 border border-slate-700/80 px-2.5 py-1.5">
      <svg viewBox="0 0 36 36" width="28" height="28" aria-hidden="true">
        <g
          className="svg-smooth"
          style={{ transform: `rotate(${angle}deg)`, transformOrigin: "18px 18px" }}
        >
          <circle cx="18" cy="18" r="13.5" fill="none" stroke="#CBD5E1" strokeWidth="3.2" />
          <rect x="16.2" y="3.5" width="3.6" height="4.2" rx="1" fill="#38BDF8" />
          <line x1="6" y1="18" x2="30" y2="18" stroke="#94A3B8" strokeWidth="2.8" />
          <line x1="18" y1="18" x2="18" y2="30" stroke="#94A3B8" strokeWidth="2.8" />
          <circle cx="18" cy="18" r="4.2" fill="#334155" stroke="#E2E8F0" strokeWidth="1.2" />
        </g>
      </svg>
      <div>
        <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">Wheel</div>
        <div className="text-xs font-semibold text-white leading-tight">{label}</div>
      </div>
    </div>
  );
}

// ==================== 1. ANIMATED INTERACTIVE HILL PARKING ====================
function HillDiagram() {
  const uid = useId().replace(/:/g, "");
  const modes = ["down", "upCurb", "upNoCurb"] as const;
  const [mode, setMode] = useState<(typeof modes)[number]>("down");
  const pb = useDiagramPlayback(true);

  useStepAutoPlay(pb.active, 2900, () => {
    setMode((curr) => modes[(modes.indexOf(curr) + 1) % modes.length]);
  });

  const cfg = {
    down: {
      title: "Downhill (Curb or No Curb)",
      wheel: 32,
      wheelText: "Front Wheels RIGHT →",
      hasCurb: true,
      slopeDir: "down",
      rollPath: "M164 76 Q178 66 190 60",
      caption: "Facing downhill: front wheels turn RIGHT so any forward roll immediately wedges the right tire into the curb (or safely off the edge).",
    },
    upCurb: {
      title: "Uphill WITH Curb",
      wheel: -32,
      wheelText: "← Front Wheels LEFT",
      hasCurb: true,
      slopeDir: "up",
      rollPath: "M164 76 Q178 86 188 94",
      caption: "Facing uphill WITH a curb: turn front wheels LEFT (away from curb) so a backward roll catches the rear of the front tire against the curb.",
    },
    upNoCurb: {
      title: "Uphill NO Curb",
      wheel: 32,
      wheelText: "Front Wheels RIGHT →",
      hasCurb: false,
      slopeDir: "up",
      rollPath: "M150 100 Q176 132 214 146",
      caption: "Facing uphill with NO curb (gravel shoulder): turn front wheels RIGHT so a backward roll carries the car harmlessly off the roadway.",
    },
  }[mode];

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="Hill Parking · Bird’s-Eye Wheel Angle"
      interactive
      headerRight={
        <PlayPauseControl
          playing={pb.playing}
          onToggle={pb.toggle}
          label="hill parking animation"
        />
      }
      controls={
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["down", "Downhill (Curb)"],
              ["upCurb", "Uphill w/ Curb"],
              ["upNoCurb", "Uphill No Curb"],
            ] as const
          ).map(([id, text]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setMode(id);
                pb.setPlaying(false);
              }}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                mode === id
                  ? "bg-blue-btn text-white shadow-sm"
                  : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {text}
            </button>
          ))}
        </div>
      }
      footer={cfg.caption}
    >
      <svg viewBox="0 0 360 190" className="w-full h-auto block" role="img" aria-label={cfg.title}>
        <ArrowMarkers idPrefix={uid} />
        <rect x="0" y="0" width="360" height="190" rx="8" fill="#1E293B" />
        <line x1="60" y1="8" x2="60" y2="182" stroke="#FACC15" strokeWidth="3" strokeDasharray="12 10" />
        <text x="30" y="98" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="JetBrains Mono, monospace">
          LANE
        </text>

        {/* Animated slope direction chevrons */}
        <g stroke="#94A3B8" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round">
          {cfg.slopeDir === "down" ? (
            <>
              <g className="anim-chevron-up">
                <path d="M88 64 L98 52 L108 64" />
                <path d="M88 80 L98 68 L108 80" />
              </g>
              <text x="98" y="42" textAnchor="middle" fill="#CBD5E1" stroke="none" fontSize="9" fontFamily="JetBrains Mono, monospace">
                DOWNHILL ↑
              </text>
            </>
          ) : (
            <>
              <g className="anim-chevron-down">
                <path d="M88 124 L98 136 L108 124" />
                <path d="M88 108 L98 120 L108 108" />
              </g>
              <text x="98" y="154" textAnchor="middle" fill="#CBD5E1" stroke="none" fontSize="9" fontFamily="JetBrains Mono, monospace">
                ROLL BACK ↓
              </text>
            </>
          )}
        </g>

        {/* Right edge: Concrete Curb OR Gravel Shoulder */}
        {cfg.hasCurb ? (
          <>
            <rect x="190" y="0" width="12" height="190" fill="#CBD5E1" />
            <rect x="202" y="0" width="158" height="190" fill="#334155" />
            <text x="278" y="28" textAnchor="middle" fill="#E2E8F0" fontSize="10.5" fontWeight="600" fontFamily="Space Grotesk, sans-serif">
              RAISED CONCRETE CURB
            </text>
          </>
        ) : (
          <>
            <line x1="192" y1="0" x2="192" y2="190" stroke="#F8FAFC" strokeWidth="2.5" />
            <rect x="194" y="0" width="166" height="190" fill="#3F3F46" />
            <g fill="#71717A" opacity="0.7">
              <circle cx="210" cy="30" r="1.5" />
              <circle cx="228" cy="52" r="1.8" />
              <circle cx="248" cy="38" r="1.3" />
              <circle cx="215" cy="95" r="1.6" />
              <circle cx="236" cy="128" r="1.7" />
              <circle cx="262" cy="158" r="1.4" />
              <circle cx="220" cy="164" r="1.5" />
            </g>
            <text x="278" y="28" textAnchor="middle" fill="#FDE68A" fontSize="10.5" fontWeight="600" fontFamily="Space Grotesk, sans-serif">
              NO CURB · GRAVEL SHOULDER
            </text>
          </>
        )}

        {/* Flowing golden roll-catch trajectory */}
        <path
          d={cfg.rollPath}
          fill="none"
          stroke="#FACC15"
          strokeWidth="2.8"
          strokeDasharray="6 4"
          className="anim-dash"
          markerEnd={`url(#${uid}-amber)`}
        />

        {/* Car facing UP with smoothly turning front wheels */}
        <CarSprite x={148} y={96} angle={0} scale={1.5} tone="ego" wheelAngle={cfg.wheel} showWheels />

        {/* Callout panel on right */}
        <rect x="216" y="54" width="130" height="86" rx="8" fill="#0F172A" stroke="#475569" strokeWidth="1" />
        <text x="226" y="74" fill="#94A3B8" fontSize="9" fontFamily="JetBrains Mono, monospace">
          FRONT WHEELS
        </text>
        <text x="226" y="92" fill="#FACC15" fontSize="11.5" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
          {cfg.wheelText}
        </text>
        <text x="226" y="110" fill="#CBD5E1" fontSize="9.5" fontFamily="Inter, sans-serif">
          1. Hold brake &amp; turn wheel
        </text>
        <text x="226" y="124" fill="#CBD5E1" fontSize="9.5" fontFamily="Inter, sans-serif">
          2. Parking brake → Park
        </text>
      </svg>
    </DiagramShell>
  );
}

// ==================== 2. ANIMATED 4-STEP PARALLEL PARK (RIGHT CURB) ====================
function ParallelDiagram() {
  const uid = useId().replace(/:/g, "");
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const pb = useDiagramPlayback(true);

  useStepAutoPlay(pb.active, 2300, () => {
    setStep((s) => (s === 4 ? 1 : ((s + 1) as 1 | 2 | 3 | 4)));
  });

  const steps = {
    1: {
      wheelAngle: 0,
      wheelLabel: "Straight",
      ego: { x: 185, y: 62, angle: 0, wheel: 0, sig: "right" as const },
      path: "M185 110 V76",
      caption: "Step 1 — Align: Signal right, stop parallel ~1 m beside the lead car with rear bumpers even. Check mirrors & blind spots.",
    },
    2: {
      wheelAngle: 120,
      wheelLabel: "Sharp Right",
      ego: { x: 205, y: 98, angle: -42, wheel: 30, sig: "right" as const },
      path: "M185 76 Q190 92 204 102",
      caption: "Step 2 — 45° Back-In: Turn wheel sharp RIGHT and back slowly until angled ~45° toward the right curb.",
    },
    3: {
      wheelAngle: 0,
      wheelLabel: "Straighten",
      ego: { x: 222, y: 120, angle: -40, wheel: 0, sig: "right" as const },
      path: "M205 100 L224 122",
      caption: "Step 3 — Clear Bumper: Straighten wheels and back straight until your front bumper clears the lead car’s rear bumper.",
    },
    4: {
      wheelAngle: -120,
      wheelLabel: "Left → Center",
      ego: { x: 244, y: 124, angle: 0, wheel: 0, sig: undefined },
      path: "M222 120 Q238 134 244 124",
      caption: "Step 4 — Tuck & Straighten: Turn sharp LEFT to swing parallel into the space, straighten wheels, ≤ 30 cm from right curb!",
    },
  }[step];

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="Parallel Parking · Right-Hand Traffic (≤ 30 cm Curb)"
      interactive
      headerRight={
        <PlayPauseControl
          playing={pb.playing}
          onToggle={pb.toggle}
          onRestart={() => {
            setStep(1);
            pb.setPlaying(true);
          }}
          label="parallel parking animation"
        />
      }
      controls={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {([1, 2, 3, 4] as const).map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => {
                  setStep(n);
                  pb.setPlaying(false);
                }}
                className={`rounded-lg px-2.5 py-1 text-xs font-mono font-semibold transition ${
                  step === n ? "bg-blue-btn text-white shadow-sm" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                Step {n}
              </button>
            ))}
          </div>
          <SteeringGauge angle={steps.wheelAngle} label={steps.wheelLabel} />
        </div>
      }
      footer={steps.caption}
    >
      <svg viewBox="0 0 360 220" className="w-full h-auto block" role="img" aria-label={`Parallel parking step ${step}`}>
        <ArrowMarkers idPrefix={uid} />
        <rect x="0" y="0" width="360" height="220" rx="8" fill="#1E293B" />
        <line x1="78" y1="8" x2="78" y2="212" stroke="#FACC15" strokeWidth="2.6" strokeDasharray="10 8" />
        <line x1="132" y1="185" x2="132" y2="145" stroke="#64748B" strokeWidth="2.5" markerEnd={`url(#${uid}-white)`} />
        <text x="132" y="202" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
          TRAVEL ↑
        </text>

        {/* Right curb strictly on the RIGHT */}
        <rect x="266" y="0" width="12" height="220" fill="#CBD5E1" />
        <rect x="278" y="0" width="82" height="220" fill="#334155" />
        <text x="319" y="108" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
          RIGHT
        </text>
        <text x="319" y="122" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
          CURB
        </text>

        {/* Highlight target stall */}
        <rect x="224" y="92" width="40" height="66" rx="4" fill="#0B5ED7" opacity="0.16" stroke="#38BDF8" strokeWidth="1.2" strokeDasharray="4 3" />

        {/* Lead & Rear parked cars — ZERO overlap */}
        <CarSprite x={244} y={54} angle={0} scale={1.1} tone="parked" />
        <CarSprite x={244} y={184} angle={0} scale={1.1} tone="parked" />
        <text x="244" y="24" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
          LEAD CAR
        </text>

        {/* Gap callout in Step 1 or Step 4 */}
        {step === 1 && (
          <g>
            <line x1="186" y1="62" x2="228" y2="62" stroke="#FACC15" strokeWidth="1.8" strokeDasharray="3 2" />
            <rect x="172" y="34" width="42" height="16" rx="4" fill="#0F172A" stroke="#FACC15" strokeWidth="0.9" />
            <text x="193" y="45" textAnchor="middle" fill="#FACC15" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
              ~1.0 m
            </text>
          </g>
        )}
        {step === 4 && (
          <g>
            <rect x="276" y="138" width="76" height="22" rx="5" fill="#15803D" />
            <text x="314" y="152" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              ≤ 30 cm OK
            </text>
          </g>
        )}

        {/* Animated trajectory arrow */}
        <path
          d={steps.path}
          fill="none"
          stroke="#38BDF8"
          strokeWidth="2.4"
          strokeDasharray="6 4"
          className="anim-dash"
          markerEnd={`url(#${uid}-blue)`}
        />

        {/* Smoothly gliding Ego car */}
        <CarSprite
          x={steps.ego.x}
          y={steps.ego.y}
          angle={steps.ego.angle}
          scale={1.1}
          tone="ego"
          wheelAngle={steps.ego.wheel}
          signal={steps.ego.sig}
          showWheels
          smooth
        />
      </svg>
    </DiagramShell>
  );
}

// ==================== 3. ANIMATED MULTI-CASE ROUNDABOUT (7 SCENARIOS + EDGE CASES) ====================
type RoundaboutCase =
  | "right"
  | "straight"
  | "left"
  | "bothlanes"
  | "missed"
  | "ped"
  | "emergency";

function RoundaboutDiagram() {
  const uid = useId().replace(/:/g, "");
  const [scenario, setScenario] = useState<RoundaboutCase>("straight");
  const [resetCount, setResetCount] = useState(0);
  const pb = useDiagramPlayback(true);

  const meta: Record<
    RoundaboutCase,
    {
      label: string;
      isEdge?: boolean;
      duration: number;
      badge: string;
      badgeTone: string;
      guidePath: string;
      caption: string;
    }
  > = {
    right: {
      label: "1st Exit (Right)",
      duration: 4400,
      badge: "RIGHT LANE · SIGNAL RIGHT",
      badgeTone: "#38BDF8",
      guidePath: "M204 220 V174 Q204 134 246 134 H342",
      caption: "1st Exit (Right): Approach in the RIGHT lane, signal right BEFORE entering, yield to circulating cars & crosswalks, and exit right.",
    },
    straight: {
      label: "2nd Exit (Straight)",
      duration: 5000,
      badge: "RIGHT LANE · SIGNAL PAST 1ST",
      badgeTone: "#38BDF8",
      guidePath: "M204 220 V172 C204 160 237 148 237 114 C237 80 204 68 204 54 V12",
      caption: "2nd Exit (Straight): Enter from the right lane (or per overhead arrows), signal RIGHT as you pass the 1st exit, shoulder-check, and exit straight.",
    },
    left: {
      label: "3rd Exit (Left)",
      duration: 5600,
      badge: "INNER LANE · NO LANE CHANGE",
      badgeTone: "#38BDF8",
      guidePath: "M190 220 V164 C190 154 217 142 217 114 A37 37 0 0 0 180 77 C154 77 146 98 122 100 H18",
      caption: "3rd Exit (Left): Enter from the LEFT (inner) lane, stay inside past the 2nd exit, signal RIGHT, shoulder-check right, and exit cleanly west.",
    },
    bothlanes: {
      label: "Edge: Both Lanes",
      isEdge: true,
      duration: 6200,
      badge: "YIELD TO BOTH CIRCULATING LANES",
      badgeTone: "#FACC15",
      guidePath: "M204 220 V172 C204 160 237 148 237 114 C237 80 204 68 204 54 V12",
      caption: "Edge Case — Multi-Lane Yield: Hold behind the yield line until BOTH inner and outer lanes are clear — an inner-lane car may exit across your nose!",
    },
    missed: {
      label: "Edge: Missed Exit",
      isEdge: true,
      duration: 6800,
      badge: "NEVER SWERVE · LOOP 360°",
      badgeTone: "#F87171",
      guidePath:
        "M190 218 V164 C190 152 217 142 217 114 A37 37 0 0 0 143 114 A37 37 0 0 0 217 114 A37 37 0 0 0 180 77 C154 77 146 98 122 100 H18",
      caption: "Edge Case — Missed Exit: If a car occupies the outer lane beside your exit, NEVER brake or cut across. Calmly loop 360° in the inner lane and exit on the next pass.",
    },
    ped: {
      label: "Edge: Exit Ped.",
      isEdge: true,
      duration: 6200,
      badge: "YIELD AT EXIT CROSSWALK",
      badgeTone: "#FACC15",
      guidePath: "M204 220 V172 C204 160 237 148 237 114 C237 80 204 68 204 54 V12",
      caption: "Edge Case — Pedestrian at Exit: Pedestrians have priority at BOTH entry and exit crosswalks. Slow and stop before the exit crosswalk until clear.",
    },
    emergency: {
      label: "Edge: Emergency",
      isEdge: true,
      duration: 6400,
      badge: "EXIT FIRST → PULL RIGHT",
      badgeTone: "#F87171",
      guidePath: "M217 114 C217 86 204 72 204 52 V34 Q204 22 209 16",
      caption: "Edge Case — Emergency Vehicle: If already inside the circle, NEVER stop inside it! Take your exit first, then pull right and stop past the exit.",
    },
  };

  const cur = meta[scenario];
  const clock = useSceneClock(pb.active, cur.duration, `${scenario}-${resetCount}`);

  // Standard safe background circulating path (North -> West -> South, away from east/north exit)
  const bgInnerCirc = "M180 77 A37 37 0 0 0 143 114 A37 37 0 0 0 180 151";

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="Multi-Lane Roundabout · Core Exits & Edge Cases"
      interactive
      headerRight={
        <PlayPauseControl
          playing={pb.playing}
          onToggle={pb.toggle}
          onRestart={() => {
            setResetCount((c) => c + 1);
            pb.setPlaying(true);
          }}
          label="roundabout scenario animation"
        />
      }
      controls={
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(meta) as RoundaboutCase[]).map((id) => {
            const item = meta[id];
            const on = scenario === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setScenario(id);
                  setResetCount((c) => c + 1);
                  pb.setPlaying(true);
                }}
                aria-pressed={on}
                className={`rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                  on
                    ? item.isEdge
                      ? "bg-amber-500 text-slate-950 font-semibold shadow-sm"
                      : "bg-blue-btn text-white shadow-sm"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      }
      progressBar={<SceneProgressBar clock={clock} />}
      footer={cur.caption}
    >
      <svg viewBox="0 0 360 232" className="w-full h-auto block" role="img" aria-label={`Roundabout scenario: ${cur.label}`}>
        <ArrowMarkers idPrefix={uid} />
        <rect x="0" y="0" width="360" height="232" rx="8" fill="#0F172A" />

        {/* Approach legs */}
        <rect x="148" y="0" width="64" height="232" fill="#1E293B" />
        <rect x="0" y="82" width="360" height="64" fill="#1E293B" />

        {/* Outer circular asphalt & inner dashed lane divider */}
        <circle cx="180" cy="114" r="68" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
        <circle cx="180" cy="114" r="47" fill="none" stroke="#94A3B8" strokeWidth="1.5" strokeDasharray="6 6" />

        {/* Central island */}
        <circle cx="180" cy="114" r="25" fill="#15803D" stroke="#CBD5E1" strokeWidth="2.8" />
        <text x="180" y="112" textAnchor="middle" fill="#FFFFFF" fontSize="7.8" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          CCW
        </text>
        <text x="180" y="122" textAnchor="middle" fill="#DCFCE7" fontSize="7" fontFamily="JetBrains Mono, monospace">
          YIELD IN
        </text>

        {/* Median yellow lines */}
        <line x1="180" y1="182" x2="180" y2="232" stroke="#FACC15" strokeWidth="2.4" />
        <line x1="180" y1="0" x2="180" y2="46" stroke="#FACC15" strokeWidth="2.4" />
        <line x1="0" y1="114" x2="112" y2="114" stroke="#FACC15" strokeWidth="2.4" />
        <line x1="248" y1="114" x2="360" y2="114" stroke="#FACC15" strokeWidth="2.4" />

        {/* Crosswalks on all 4 legs */}
        <g stroke="#E2E8F0" strokeWidth="2.2" strokeDasharray="3 3" opacity="0.68">
          <line x1="152" y1="194" x2="208" y2="194" />
          <line x1="152" y1="34" x2="208" y2="34" />
          <line x1="100" y1="86" x2="100" y2="142" />
          <line x1="260" y1="86" x2="260" y2="142" />
        </g>

        {/* Highlight North exit crosswalk during Pedestrian edge case */}
        {scenario === "ped" && (
          <rect
            x="150"
            y="28"
            width="60"
            height="12"
            rx="3"
            fill="#F59E0B"
            opacity="0.28"
            stroke="#FBBF24"
            strokeWidth="1.2"
            className="anim-pulse"
          />
        )}

        {/* Yield shark's-teeth triangles pointing DOWN toward South entry */}
        <polygon points="184,178 190,178 187,184" fill="#F8FAFC" />
        <polygon points="194,178 200,178 197,184" fill="#F8FAFC" />
        <polygon points="203,178 209,178 206,184" fill="#F8FAFC" />

        {/* Highlight yield barrier in Both-Lanes case */}
        {scenario === "bothlanes" && (
          <line x1="182" y1="180" x2="210" y2="180" stroke="#FACC15" strokeWidth="2.4" className="anim-pulse" />
        )}

        {/* No-swerve warning marker in Missed Exit case */}
        {scenario === "missed" && (
          <g>
            <line x1="118" y1="92" x2="132" y2="106" stroke="#EF4444" strokeWidth="2.8" strokeLinecap="round" />
            <line x1="132" y1="92" x2="118" y2="106" stroke="#EF4444" strokeWidth="2.8" strokeLinecap="round" />
            <rect x="8" y="48" width="96" height="20" rx="4" fill="#450A0A" stroke="#EF4444" strokeWidth="1" />
            <text x="56" y="61" textAnchor="middle" fill="#FCA5A5" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              ✕ NO LANE SWERVE
            </text>
          </g>
        )}

        {/* Don't-stop-inside warning in Emergency case */}
        {scenario === "emergency" && (
          <g>
            <rect x="8" y="16" width="126" height="22" rx="4" fill="#450A0A" stroke="#EF4444" strokeWidth="1" />
            <text x="71" y="30" textAnchor="middle" fill="#FCA5A5" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              ✕ DON’T STOP IN CIRCLE
            </text>
            <rect x="224" y="14" width="124" height="22" rx="4" fill="#052E16" stroke="#22C55E" strokeWidth="1" />
            <text x="286" y="28" textAnchor="middle" fill="#86EFAC" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              ✓ PULL RIGHT PAST EXIT
            </text>
          </g>
        )}

        {/* Guide trajectory */}
        <path
          d={cur.guidePath}
          fill="none"
          stroke={scenario === "missed" ? "#FACC15" : "#38BDF8"}
          strokeWidth="2.8"
          strokeDasharray="7 5"
          strokeLinecap="round"
          className="anim-dash"
          markerEnd={`url(#${uid}-${scenario === "missed" ? "amber" : "blue"})`}
        />

        {/* === ACTORS PER SCENARIO === */}

        {/* 1, 2, 3: Core Exits (Right / Straight / Left) */}
        {(scenario === "right" || scenario === "straight" || scenario === "left") && (
          <>
            <SceneActor clock={clock} pathD={bgInnerCirc} startAt={0.04} endAt={0.92} fadeEdges>
              <CarSprite scale={0.72} tone="other" />
            </SceneActor>
            <SceneActor clock={clock} pathD={cur.guidePath} startAt={0.06} endAt={0.9}>
              <CarSprite scale={0.8} tone="ego" signal="right" />
            </SceneActor>
          </>
        )}

        {/* 4. Edge: Yield to BOTH circulating lanes */}
        {scenario === "bothlanes" && (
          <>
            {/* Inner circulating car */}
            <SceneActor
              clock={clock}
              pathD="M143 114 A37 37 0 0 0 217 114 A37 37 0 0 0 180 77"
              startAt={0.04}
              endAt={0.54}
              fadeEdges
            >
              <CarSprite scale={0.74} tone="other" />
            </SceneActor>
            {/* Outer circulating car exiting East */}
            <SceneActor
              clock={clock}
              pathD="M123 114 A57 57 0 0 0 237 114 Q237 134 342 134"
              startAt={0.08}
              endAt={0.52}
              fadeEdges
            >
              <CarSprite scale={0.74} tone="other" signal="right" />
            </SceneActor>
            {/* Ego approaches, HOLDS at yield line (0.14..0.54), then goes once BOTH clear! */}
            <SceneActor
              clock={clock}
              pathD={cur.guidePath}
              segments={[
                { t0: 0.0, t1: 0.14, u0: 0.0, u1: 0.14 },
                { t0: 0.14, t1: 0.54, u0: 0.14, u1: 0.14 },
                { t0: 0.54, t1: 0.94, u0: 0.14, u1: 1.0 },
              ]}
            >
              <CarSprite scale={0.8} tone="ego" signal="right" />
            </SceneActor>
          </>
        )}

        {/* 5. Edge: Missed Exit -> Loop 360° calmly */}
        {scenario === "missed" && (
          <>
            {/* Outer lane car blocking illegal cut-across at West exit */}
            <SceneActor
              clock={clock}
              pathD="M237 114 A57 57 0 0 0 123 114 A57 57 0 0 0 180 171"
              startAt={0.08}
              endAt={0.56}
              fadeEdges
            >
              <CarSprite scale={0.74} tone="other" />
            </SceneActor>
            {/* Ego calmly loops 360° inside inner lane & exits on 2nd pass */}
            <SceneActor clock={clock} pathD={cur.guidePath} startAt={0.04} endAt={0.94}>
              <CarSprite scale={0.8} tone="ego" signal="right" />
            </SceneActor>
          </>
        )}

        {/* 6. Edge: Pedestrian crossing at exit crosswalk */}
        {scenario === "ped" && (
          <>
            {/* Pedestrian walking west -> east across North exit crosswalk */}
            <SceneActor
              clock={clock}
              pathD="M148 34 H216"
              startAt={0.1}
              endAt={0.58}
              fixedAngle={0}
              fadeEdges
            >
              <PedestrianSprite />
            </SceneActor>
            {/* Ego approaches exit, HOLDS before crosswalk (0.36..0.60), then finishes exit */}
            <SceneActor
              clock={clock}
              pathD={cur.guidePath}
              segments={[
                { t0: 0.04, t1: 0.36, u0: 0.0, u1: 0.78 },
                { t0: 0.36, t1: 0.62, u0: 0.78, u1: 0.78 },
                { t0: 0.62, t1: 0.94, u0: 0.78, u1: 1.0 },
              ]}
            >
              <CarSprite scale={0.8} tone="ego" signal="right" />
            </SceneActor>
          </>
        )}

        {/* 7. Edge: Emergency Vehicle approaching while Ego is inside circle */}
        {scenario === "emergency" && (
          <>
            {/* Ego already inside circle: exits North first, THEN pulls right to curb and stops! */}
            <SceneActor
              clock={clock}
              pathD="M217 114 C217 86 204 72 204 52 V34 Q204 22 209 16"
              segments={[
                { t0: 0.02, t1: 0.46, u0: 0.0, u1: 1.0 },
                { t0: 0.46, t1: 0.96, u0: 1.0, u1: 1.0 },
              ]}
            >
              <CarSprite scale={0.78} tone="ego" signal="right" />
            </SceneActor>
            {/* Flashing Emergency vehicle sweeps cleanly through circle & passes Ego on North leg */}
            <SceneActor
              clock={clock}
              pathD="M190 222 V164 C190 152 217 142 217 114 C217 86 190 74 190 52 V8"
              startAt={0.18}
              endAt={0.92}
              fadeEdges
            >
              <CarSprite scale={0.8} tone="emergency" />
            </SceneActor>
          </>
        )}

        {/* Bottom-right status badge */}
        <rect x="218" y="200" width="136" height="24" rx="5" fill="#0F172A" stroke={cur.badgeTone} strokeWidth="1" />
        <text x="286" y="215" textAnchor="middle" fill={cur.badgeTone} fontSize="7.4" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          {cur.badge}
        </text>
      </svg>
    </DiagramShell>
  );
}

// ==================== 4. ANIMATED PAVEMENT LINES (6-PANEL ATLAS) ====================
function LinesDiagram() {
  const pb = useDiagramPlayback(true);
  const panels = [
    {
      title: "Broken Yellow",
      sub: "Pass both ways when clear",
      render: (
        <>
          <line x1="56" y1="4" x2="56" y2="82" stroke="#FACC15" strokeWidth="3" strokeDasharray="10 8" className="anim-dash-rev" />
          <MotionPathCar pathD="M82 78 V8" durationMs={3200} active={pb.active} phase={0.3} holdStart={0} holdEnd={0}>
            <CarSprite scale={0.6} tone="ego" />
          </MotionPathCar>
          <MotionPathCar pathD="M30 8 V78" durationMs={3200} active={pb.active} phase={0.15} holdStart={0} holdEnd={0}>
            <CarSprite scale={0.6} tone="other" />
          </MotionPathCar>
        </>
      ),
    },
    {
      title: "Double Solid Yellow",
      sub: "No passing either way",
      render: (
        <>
          <line x1="53.5" y1="6" x2="53.5" y2="80" stroke="#FACC15" strokeWidth="2.6" />
          <line x1="58.5" y1="6" x2="58.5" y2="80" stroke="#FACC15" strokeWidth="2.6" />
          <MotionPathCar pathD="M82 78 V8" durationMs={3400} active={pb.active} phase={0.45} holdStart={0} holdEnd={0}>
            <CarSprite scale={0.6} tone="ego" />
          </MotionPathCar>
          <MotionPathCar pathD="M30 8 V78" durationMs={3400} active={pb.active} phase={0.4} holdStart={0} holdEnd={0}>
            <CarSprite scale={0.6} tone="other" />
          </MotionPathCar>
        </>
      ),
    },
    {
      title: "Solid + Broken Yellow",
      sub: "Pass only if broken is YOUR side",
      render: (
        <>
          <line x1="53.5" y1="6" x2="53.5" y2="80" stroke="#FACC15" strokeWidth="2.6" />
          <line x1="58.5" y1="6" x2="58.5" y2="80" stroke="#FACC15" strokeWidth="2.6" strokeDasharray="9 7" className="anim-dash-rev" />
          <MotionPathCar pathD="M82 78 V8" durationMs={3000} active={pb.active} phase={0.35} holdStart={0} holdEnd={0}>
            <CarSprite scale={0.6} tone="ego" />
          </MotionPathCar>
          <text x="82" y="16" textAnchor="middle" fill="#4ADE80" fontSize="8" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            OK ↑
          </text>
        </>
      ),
    },
    {
      title: "Broken White",
      sub: "Same direction · lane change OK",
      render: (
        <>
          <line x1="56" y1="4" x2="56" y2="82" stroke="#F8FAFC" strokeWidth="2.6" strokeDasharray="10 8" className="anim-dash-rev" />
          <MotionPathCar pathD="M82 78 C82 54 34 46 34 8" durationMs={3600} active={pb.active} phase={0.2} holdStart={0.05} holdEnd={0.1}>
            <CarSprite scale={0.6} tone="ego" signal="left" />
          </MotionPathCar>
          <MotionPathCar pathD="M30 78 V8" durationMs={4600} active={pb.active} phase={0.65} holdStart={0} holdEnd={0}>
            <CarSprite scale={0.58} tone="other" />
          </MotionPathCar>
        </>
      ),
    },
    {
      title: "Solid White",
      sub: "Same direction · stay in lane",
      render: (
        <>
          <line x1="56" y1="6" x2="56" y2="80" stroke="#F8FAFC" strokeWidth="3" />
          <MotionPathCar pathD="M82 78 V8" durationMs={3500} active={pb.active} phase={0.4} holdStart={0} holdEnd={0}>
            <CarSprite scale={0.6} tone="ego" />
          </MotionPathCar>
          <MotionPathCar pathD="M30 78 V8" durationMs={3500} active={pb.active} phase={0.55} holdStart={0} holdEnd={0}>
            <CarSprite scale={0.6} tone="other" />
          </MotionPathCar>
        </>
      ),
    },
    {
      title: "Bike Lane Buffer",
      sub: "Do not drive or park inside",
      render: (
        <>
          <rect x="74" y="6" width="32" height="74" fill="#15803D" opacity="0.45" />
          <line x1="74" y1="6" x2="74" y2="80" stroke="#F8FAFC" strokeWidth="2.6" />
          {/* Crisp bicycle lane pictogram */}
          <g stroke="#F8FAFC" fill="none" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="90" cy="52" r="5" strokeWidth="1.6" />
            <circle cx="90" cy="30" r="5" strokeWidth="1.6" />
            <path d="M90 52 L90 41 L84 36 L90 30 M90 41 L96 36 L90 30" strokeWidth="1.5" />
            <line x1="85" y1="30" x2="95" y2="30" strokeWidth="1.7" />
            <line x1="87" y1="45" x2="93" y2="45" strokeWidth="1.7" />
          </g>
          <MotionPathCar pathD="M40 78 V8" durationMs={3200} active={pb.active} phase={0.45} holdStart={0} holdEnd={0}>
            <CarSprite scale={0.62} tone="ego" />
          </MotionPathCar>
        </>
      ),
    },
  ];

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="Pavement Markings · Yellow (Opposite) vs White (Same Direction)"
      headerRight={<PlayPauseControl playing={pb.playing} onToggle={pb.toggle} label="pavement lines animation" />}
      footer="Quick rule: Yellow always separates oncoming traffic. White separates lanes travelling the same way."
    >
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {panels.map((p) => (
          <div key={p.title} className="rounded-lg bg-slate-900/90 border border-slate-700/70 p-2">
            <svg viewBox="0 0 112 86" className="w-full h-auto rounded bg-asphalt mb-1.5" aria-hidden="true">
              {p.render}
            </svg>
            <div className="text-[11px] font-semibold text-white leading-tight">{p.title}</div>
            <div className="text-[10px] text-slate-400 leading-tight mt-0.5">{p.sub}</div>
          </div>
        ))}
      </div>
    </DiagramShell>
  );
}

// ==================== 5. ANIMATED TRAFFIC LIGHTS + NS FLASHING GREEN / ON GREEN ARROW & TTC ====================
function LightsDiagram({ provinceId = "ns" }: { provinceId?: ProvinceId }) {
  const uid = useId().replace(/:/g, "");
  const isOn = provinceId === "on";
  const [lamp, setLamp] = useState<"red" | "green" | "amber">("green");
  const pb = useDiagramPlayback(true);

  useStepAutoPlay(pb.active, 1900, () => {
    setLamp((c) => (c === "red" ? "green" : c === "green" ? "amber" : "red"));
  });

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label={
        isOn
          ? "Signals · Standard Stack, Green Arrow & TTC Signal"
          : "Signals · Standard Stack, NS Flashing Green & Bridge Lanes"
      }
      headerRight={<PlayPauseControl playing={pb.playing} onToggle={pb.toggle} label="traffic signals animation" />}
      footer={
        isOn
          ? "Ontario uses a green arrow for protected turns and a white vertical bar (|) for TTC streetcar priority while cars hold on red."
          : "Nova Scotia’s flashing green holds opposing traffic on RED — a protected advance left/straight/right phase."
      }
    >
      <svg
        viewBox="0 0 360 175"
        className="w-full h-auto block"
        role="img"
        aria-label={isOn ? "Traffic signal meanings in Ontario" : "Traffic signal meanings in Nova Scotia"}
      >
        <ArrowMarkers idPrefix={uid} />
        <rect x="0" y="0" width="360" height="175" rx="8" fill="#0F172A" />

        {/* 1. Standard Vertical Signal: RED top, AMBER mid, GREEN bottom */}
        <rect x="14" y="14" width="96" height="147" rx="8" fill="#1E293B" stroke="#334155" strokeWidth="1" />
        <rect x="26" y="28" width="26" height="84" rx="6" fill="#020617" stroke="#475569" strokeWidth="1.2" />
        <circle cx="39" cy="44" r="8" fill="#EF4444" opacity={lamp === "red" ? 1 : 0.22} />
        <circle cx="39" cy="70" r="8" fill="#F59E0B" opacity={lamp === "amber" ? 1 : 0.22} />
        <circle cx="39" cy="96" r="8" fill="#22C55E" opacity={lamp === "green" ? 1 : 0.22} />
        <text x="58" y="47" fill={lamp === "red" ? "#FCA5A5" : "#94A3B8"} fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">STOP</text>
        <text x="58" y="73" fill={lamp === "amber" ? "#FDE68A" : "#94A3B8"} fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">CLEAR</text>
        <text x="58" y="99" fill={lamp === "green" ? "#86EFAC" : "#94A3B8"} fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">GO SAFE</text>
        <text x="62" y="135" textAnchor="middle" fill="#CBD5E1" fontSize="9" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
          STANDARD
        </text>
        <text x="62" y="148" textAnchor="middle" fill="#94A3B8" fontSize="7.8" fontFamily="Inter, sans-serif">
          Red top · Green bottom
        </text>

        {/* 2. NS Flashing Green OR Ontario Green Left Arrow */}
        <rect x="122" y="14" width="118" height="147" rx="8" fill="#1E293B" stroke="#22C55E" strokeWidth="1.2" />
        {isOn ? (
          <>
            <rect x="137" y="30" width="32" height="44" rx="6" fill="#020617" stroke="#475569" strokeWidth="1.3" />
            <g className="anim-pulse">
              <circle cx="153" cy="52" r="14" fill="#22C55E" opacity="0.22" />
            </g>
            <path d="M161 52 H147" stroke="#4ADE80" strokeWidth="3.6" strokeLinecap="round" />
            <polygon points="141,52 150,45 150,59" fill="#4ADE80" />
            <path
              d="M214 78 V52 Q214 44 204 44 H192"
              fill="none"
              stroke="#4ADE80"
              strokeWidth="3"
              strokeDasharray="6 4"
              className="anim-dash"
              markerEnd={`url(#${uid}-green)`}
            />
            <text x="181" y="102" textAnchor="middle" fill="#4ADE80" fontSize="9.2" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
              GREEN LEFT ARROW
            </text>
            <text x="181" y="118" textAnchor="middle" fill="#E2E8F0" fontSize="8.2" fontFamily="Inter, sans-serif">
              Opposing traffic has RED
            </text>
            <text x="181" y="132" textAnchor="middle" fill="#CBD5E1" fontSize="8" fontFamily="Inter, sans-serif">
              Protected Left Advance
            </text>
            <text x="181" y="148" textAnchor="middle" fill="#94A3B8" fontSize="7.5" fontFamily="JetBrains Mono, monospace">
              (Scan crosswalks!)
            </text>
          </>
        ) : (
          <>
            <g className="anim-ns-green">
              <circle cx="152" cy="52" r="18" fill="#22C55E" opacity="0.25" />
              <circle cx="152" cy="52" r="11" fill="#22C55E" stroke="#BBF7D0" strokeWidth="1.8" />
              <g stroke="#4ADE80" strokeWidth="2" strokeLinecap="round">
                <line x1="152" y1="26" x2="152" y2="32" />
                <line x1="152" y1="72" x2="152" y2="78" />
                <line x1="128" y1="52" x2="134" y2="52" />
                <line x1="170" y1="52" x2="176" y2="52" />
              </g>
            </g>
            <path
              d="M214 78 V52 Q214 44 204 44 H192"
              fill="none"
              stroke="#4ADE80"
              strokeWidth="3"
              strokeDasharray="6 4"
              className="anim-dash"
              markerEnd={`url(#${uid}-green)`}
            />
            <text x="181" y="102" textAnchor="middle" fill="#4ADE80" fontSize="9.5" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
              NS FLASHING GREEN
            </text>
            <text x="181" y="118" textAnchor="middle" fill="#E2E8F0" fontSize="8.2" fontFamily="Inter, sans-serif">
              Opposing traffic has RED
            </text>
            <text x="181" y="132" textAnchor="middle" fill="#CBD5E1" fontSize="8" fontFamily="Inter, sans-serif">
              Protected Left / Straight
            </text>
            <text x="181" y="148" textAnchor="middle" fill="#94A3B8" fontSize="7.5" fontFamily="JetBrains Mono, monospace">
              (Still scan crosswalks!)
            </text>
          </>
        )}

        {/* 3. NS Bridge Reversible Lanes OR Ontario TTC Transit Priority Signal */}
        <rect x="252" y="14" width="94" height="147" rx="8" fill="#1E293B" stroke="#334155" strokeWidth="1" />
        {isOn ? (
          <>
            <rect x="281" y="24" width="36" height="58" rx="6" fill="#020617" stroke="#475569" strokeWidth="1.4" />
            {/* White vertical bar (TTC proceed) */}
            <rect x="295.5" y="31" width="7" height="22" rx="2.5" fill="#FFFFFF" className="anim-pulse" />
            {/* Red stop lamp below for cars */}
            <circle cx="299" cy="68" r="8.5" fill="#EF4444" />
            <text x="299" y="102" textAnchor="middle" fill="#F8FAFC" fontSize="8.6" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
              TTC SIGNAL
            </text>
            <text x="299" y="118" textAnchor="middle" fill="#FFFFFF" fontSize="7.6" fontFamily="JetBrains Mono, monospace">
              WHITE | = TRAM GO
            </text>
            <text x="299" y="132" textAnchor="middle" fill="#FCA5A5" fontSize="7.6" fontFamily="JetBrains Mono, monospace">
              CARS HOLD ON RED
            </text>
            <text x="299" y="148" textAnchor="middle" fill="#94A3B8" fontSize="7.4" fontFamily="Inter, sans-serif">
              Transit Priority
            </text>
          </>
        ) : (
          <>
            <rect x="262" y="34" width="74" height="44" rx="5" fill="#020617" stroke="#475569" strokeWidth="1.4" />
            <line x1="299" y1="38" x2="299" y2="74" stroke="#334155" strokeWidth="1.2" />
            <path d="M271 45 L289 65 M289 45 L271 65" stroke="#EF4444" strokeWidth="3.6" strokeLinecap="round" className="anim-pulse" />
            <g className="anim-chevron-down">
              <line x1="318" y1="44" x2="318" y2="59" stroke="#22C55E" strokeWidth="3.6" strokeLinecap="round" />
              <polygon points="318,67 310,56 326,56" fill="#22C55E" />
            </g>
            <text x="299" y="102" textAnchor="middle" fill="#F8FAFC" fontSize="9" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
              BRIDGE LANES
            </text>
            <text x="299" y="118" textAnchor="middle" fill="#FCA5A5" fontSize="8" fontFamily="JetBrains Mono, monospace">
              RED X = CLOSED
            </text>
            <text x="299" y="132" textAnchor="middle" fill="#86EFAC" fontSize="8" fontFamily="JetBrains Mono, monospace">
              GREEN ↓ = OPEN
            </text>
            <text x="299" y="148" textAnchor="middle" fill="#94A3B8" fontSize="7.5" fontFamily="Inter, sans-serif">
              Macdonald Bridge
            </text>
          </>
        )}
      </svg>
    </DiagramShell>
  );
}

// ==================== 6. ANIMATED HAND SIGNALS ====================
export function HandsDiagram() {
  const [activeIdx, setActiveIdx] = useState(0);
  const pb = useDiagramPlayback(true);

  useStepAutoPlay(pb.active, 2000, () => {
    setActiveIdx((i) => (i + 1) % 3);
  });

  const signals = [
    {
      title: "LEFT TURN",
      sub: "Arm straight out",
      color: "#38BDF8",
      arm: (
        <>
          <line x1="56" y1="48" x2="18" y2="48" stroke="#38BDF8" strokeWidth="6" strokeLinecap="round" />
          <circle cx="17" cy="48" r="3.6" fill="#7DD3FC" />
        </>
      ),
    },
    {
      title: "RIGHT TURN",
      sub: "Bent 90° UP at elbow",
      color: "#4ADE80",
      arm: (
        <>
          <path d="M56 48 H31 V20" fill="none" stroke="#4ADE80" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="31" cy="19" r="3.6" fill="#86EFAC" />
        </>
      ),
    },
    {
      title: "STOP / SLOW",
      sub: "Bent 90° DOWN at elbow",
      color: "#F87171",
      arm: (
        <>
          <path d="M56 48 H31 V76" fill="none" stroke="#F87171" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="31" cy="77" r="3.6" fill="#FCA5A5" />
        </>
      ),
    },
  ];

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="Canadian Left-Arm Hand Signals (Driver’s Window)"
      interactive
      headerRight={<PlayPauseControl playing={pb.playing} onToggle={pb.toggle} label="hand signals animation" />}
      footer="Always extend your LEFT arm horizontally out the driver’s window first — straight for Left, 90° up for Right, 90° down for Stop."
    >
      <div className="grid grid-cols-3 gap-2">
        {signals.map((s, idx) => {
          const on = idx === activeIdx;
          return (
            <button
              key={s.title}
              type="button"
              onClick={() => {
                setActiveIdx(idx);
                pb.setPlaying(false);
              }}
              aria-pressed={on}
              className={`rounded-lg border p-2 text-center transition ${
                on
                  ? "bg-slate-800 border-sky-400/80 shadow-sm"
                  : "bg-slate-900/80 border-slate-700/70 opacity-75 hover:opacity-100"
              }`}
            >
              <svg viewBox="0 0 110 92" className="w-full h-auto rounded bg-asphalt mb-1.5" aria-hidden="true">
                <rect x="56" y="42" width="44" height="36" rx="4" fill="#334155" stroke="#64748B" strokeWidth="1.4" />
                <path d="M58 42 L65 24 H96 L100 42 Z" fill="#1E293B" stroke="#64748B" strokeWidth="1.4" />
                <circle cx="71" cy="36" r="6" fill="#94A3B8" />
                <line x1="56" y1="45" x2="62" y2="45" stroke="#CBD5E1" strokeWidth="2.5" />
                <g className={on ? "anim-signal" : undefined}>{s.arm}</g>
              </svg>
              <div className="text-xs font-bold text-white font-display">{s.title}</div>
              <div className="text-[10px] text-slate-400">{s.sub}</div>
            </button>
          );
        })}
      </div>
    </DiagramShell>
  );
}

// ==================== 7. ANIMATED SCHOOL BUS (UNDIVIDED VS DIVIDED) ====================
function BusDiagram({ provinceId = "ns" }: { provinceId?: ProvinceId }) {
  const uid = useId().replace(/:/g, "");
  const isOn = provinceId === "on";
  const pb = useDiagramPlayback(true);

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label={
        isOn
          ? "School Bus Flashing Red Lights · ≥ 20 m Behind"
          : "School Bus Flashing Red Lights · Undivided vs Divided"
      }
      headerRight={<PlayPauseControl playing={pb.playing} onToggle={pb.toggle} label="school bus animation" />}
      footer={
        isOn
          ? "Behind: stop ≥ 20 m back. Front: stop safely before reaching bus. Opposite side exempt ONLY with physical median (6 pts, $400–$2,000)."
          : "Stop BOTH ways on any undivided road. Only traffic across a physical raised median may proceed with caution."
      }
    >
      <svg viewBox="0 0 360 186" className="w-full h-auto block" role="img" aria-label="School bus stopping rules on undivided and divided highways">
        <ArrowMarkers idPrefix={uid} />
        {/* Panel A: Undivided */}
        <rect x="0" y="0" width="360" height="86" rx="7" fill="#1E293B" />
        <text x="12" y="16" fill="#FCA5A5" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          A. UNDIVIDED ROAD — BOTH DIRECTIONS STOP
        </text>
        <line x1="8" y1="52" x2="352" y2="52" stroke="#FACC15" strokeWidth="2.5" strokeDasharray="10 8" />
        <CarSprite x={175} y={66} angle={90} scale={0.82} tone="bus" />
        {/* Alternating flashing red overhead bus lights */}
        <g className="anim-flash-a">
          <circle cx="198" cy="57" r="6.5" fill="#EF4444" opacity="0.35" />
          <circle cx="198" cy="57" r="3.6" fill="#EF4444" />
        </g>
        <g className="anim-flash-b">
          <circle cx="152" cy="57" r="6.5" fill="#EF4444" opacity="0.35" />
          <circle cx="152" cy="57" r="3.6" fill="#EF4444" />
        </g>
        <rect x="182" y="48" width="12" height="7" rx="1.5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="0.8" />
        {/* Stopped cars */}
        <CarSprite x={isOn ? 72 : 92} y={66} angle={90} scale={0.78} tone="ego" />
        <line x1={isOn ? 102 : 122} y1="54" x2={isOn ? 102 : 122} y2="80" stroke="#EF4444" strokeWidth="2.5" />
        {isOn && (
          <g>
            <line x1="104" y1="66" x2="148" y2="66" stroke="#FACC15" strokeWidth="1.6" strokeDasharray="3 2" />
            <rect x="108" y="55" width="34" height="12" rx="3" fill="#0F172A" opacity="0.95" />
            <text x="125" y="63.5" textAnchor="middle" fill="#FDE047" fontSize="6.8" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              ≥ 20 m
            </text>
          </g>
        )}
        <text x={isOn ? 72 : 92} y="83" textAnchor="middle" fill="#FCA5A5" fontSize="8" fontWeight="700" fontFamily="JetBrains Mono, monospace">STOP</text>
        <CarSprite x={268} y={34} angle={-90} scale={0.78} tone="ego" />
        <line x1="238" y1="22" x2="238" y2="48" stroke="#EF4444" strokeWidth="2.5" />
        <text x="268" y="21" textAnchor="middle" fill="#FCA5A5" fontSize="8" fontWeight="700" fontFamily="JetBrains Mono, monospace">STOP</text>

        {/* Panel B: Divided Highway */}
        <rect x="0" y="96" width="360" height="90" rx="7" fill="#1E293B" />
        <text x="12" y="112" fill="#86EFAC" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          B. DIVIDED HIGHWAY (MEDIAN) — OPPOSITE SIDE MAY PROCEED
        </text>
        <rect x="8" y="144" width="344" height="10" rx="3" fill="#15803D" stroke="#CBD5E1" strokeWidth="1.2" />
        <text x="180" y="151.5" textAnchor="middle" fill="#FFFFFF" fontSize="7" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          PHYSICAL MEDIAN
        </text>
        <CarSprite x={175} y={170} angle={90} scale={0.8} tone="bus" />
        <g className="anim-flash-a">
          <circle cx="198" cy="161" r="6" fill="#EF4444" opacity="0.35" />
          <circle cx="198" cy="161" r="3.4" fill="#EF4444" />
        </g>
        <g className="anim-flash-b">
          <circle cx="152" cy="161" r="6" fill="#EF4444" opacity="0.35" />
          <circle cx="152" cy="161" r="3.4" fill="#EF4444" />
        </g>
        <rect x="182" y="152" width="12" height="7" rx="1.5" fill="#DC2626" stroke="#FFFFFF" strokeWidth="0.8" />
        <CarSprite x={92} y={170} angle={90} scale={0.78} tone="ego" />
        <line x1="122" y1="158" x2="122" y2="182" stroke="#EF4444" strokeWidth="2.5" />

        {/* Opposite side car cruising cleanly past */}
        <line x1="320" y1="129" x2="60" y2="129" stroke="#4ADE80" strokeWidth="2" strokeDasharray="6 5" className="anim-dash" markerEnd={`url(#${uid}-green)`} />
        <MotionPathCar pathD="M332 129 H36" durationMs={3800} active={pb.active} phase={0.2} holdStart={0} holdEnd={0}>
          <CarSprite scale={0.76} tone="other" />
        </MotionPathCar>
        <text x="112" y="124" fill="#86EFAC" fontSize="8" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          CAUTION OK
        </text>
      </svg>
    </DiagramShell>
  );
}

// ==================== 8. INTERACTIVE STOPPING DISTANCES (DRY / WET / ICE) ====================
function DistanceDiagram({ provinceId = "ns" }: { provinceId?: ProvinceId }) {
  const isOn = provinceId === "on";
  const surfaces = ["dry", "wet", "ice"] as const;
  const [surface, setSurface] = useState<(typeof surfaces)[number]>("dry");
  const pb = useDiagramPlayback(false);

  useStepAutoPlay(pb.active, 2400, () => {
    setSurface((s) => surfaces[(surfaces.indexOf(s) + 1) % surfaces.length]);
  });

  const mult = surface === "dry" ? 1 : surface === "wet" ? 1.8 : 3.2;
  const rows = [
    { speed: "50 km/h", react: 35, brake: Math.round(28 * mult) },
    { speed: "80 km/h", react: 56, brake: Math.round(84 * mult) },
    { speed: "100 km/h", react: 69, brake: Math.round(136 * mult) },
    { speed: "110 km/h", react: 76, brake: Math.round(170 * mult) },
  ];
  const max = Math.max(250, ...rows.map((r) => r.react + r.brake));

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="Total Stopping Distance · Reaction + Braking"
      interactive
      headerRight={<PlayPauseControl playing={pb.playing} onToggle={pb.toggle} label="stopping distance comparison" />}
      controls={
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["dry", "Dry Pavement (1×)"],
              ["wet", "Rain / Wet (~1.8–2×)"],
              ["ice", "Packed Snow (~3× · Ice to 10×)"],
            ] as const
          ).map(([id, text]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setSurface(id);
                pb.setPlaying(false);
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                surface === id ? "bg-blue-btn text-white shadow-sm" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {text}
            </button>
          ))}
        </div>
      }
      footer={
        isOn
          ? "Dry baselines (reaction + braking): 63 m / 140 m / 205 m / 246 m (50 / 80 / 100 / 110 km/h). Wet ~1.8–2×, snow ~3×, black ice up to 10×."
          : "2026 NS dry baselines: 63 m / 140 m / 205 m / 246 m. Chart bars scale to 3.2× packed snow; black ice can multiply braking up to 10×."
      }
    >
      <div className="space-y-3 py-1">
        <div className="flex items-center gap-4 text-[11px] font-mono">
          <span className="inline-flex items-center gap-1.5 text-sky-300">
            <span className="w-2.5 h-2.5 rounded-sm bg-sky-500" /> Reaction (m)
          </span>
          <span className="inline-flex items-center gap-1.5 text-rose-300">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" /> Braking (m)
          </span>
        </div>
        {rows.map((r) => {
          const total = r.react + r.brake;
          const rPct = (r.react / max) * 100;
          const bPct = (r.brake / max) * 100;
          return (
            <div key={r.speed} className="space-y-1">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-semibold text-white">{r.speed}</span>
                <span className="text-slate-300">
                  {r.react}m + {r.brake}m = <strong className="text-amber-300">{total} m</strong>
                </span>
              </div>
              <div className="h-4 w-full rounded bg-slate-900 overflow-hidden flex border border-slate-700/70">
                <div style={{ width: `${rPct}%` }} className="bg-sky-500 h-full bar-smooth" />
                <div style={{ width: `${bPct}%` }} className="bg-rose-500 h-full bar-smooth" />
              </div>
            </div>
          );
        })}
      </div>
    </DiagramShell>
  );
}

// ==================== 9. ANIMATED 2-SECOND FOLLOWING RULE ====================
function SecondsDiagram() {
  const uid = useId().replace(/:/g, "");
  const pb = useDiagramPlayback(true);
  const [secLabel, setSecLabel] = useState("2.0s");

  useEffect(() => {
    if (!pb.active) return;
    const vals = ["0.5s", "1.0s", "1.5s", "2.0s OK"];
    let i = 0;
    const id = window.setInterval(() => {
      i = (i + 1) % vals.length;
      setSecLabel(vals[i]);
    }, 650);
    return () => window.clearInterval(id);
  }, [pb.active]);

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="Safe Following Distance · The 2-Second Rule"
      headerRight={<PlayPauseControl playing={pb.playing} onToggle={pb.toggle} label="2-second rule animation" />}
      footer="Start counting when the lead car’s rear bumper passes a sign. Dry = 2 seconds; Rain/Winter = 4–6+ seconds."
    >
      <svg viewBox="0 0 360 120" className="w-full h-auto block" role="img" aria-label="2-second following distance rule">
        <ArrowMarkers idPrefix={uid} />
        <rect x="0" y="0" width="360" height="120" rx="8" fill="#1E293B" />
        <line x1="0" y1="24" x2="360" y2="24" stroke="#F8FAFC" strokeWidth="2" />
        <line x1="0" y1="96" x2="360" y2="96" stroke="#FACC15" strokeWidth="2" strokeDasharray="10 8" className="anim-dash-rev" />

        {/* Fixed roadside landmark / sign */}
        <line x1="246" y1="10" x2="246" y2="96" stroke="#FACC15" strokeWidth="1.6" strokeDasharray="4 4" />
        <rect x="234" y="4" width="24" height="14" rx="2" fill="#15803D" stroke="#FFFFFF" strokeWidth="1" />
        <text x="246" y="13.5" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          SIGN
        </text>

        {/* Moving Lead car & Ego car maintaining safe spacing */}
        <MotionPathCar pathD="M40 60 H340" durationMs={4200} active={pb.active} phase={0.72} holdStart={0} holdEnd={0}>
          <CarSprite scale={0.92} tone="other" />
        </MotionPathCar>
        <MotionPathCar pathD="M40 60 H340" durationMs={4200} active={pb.active} phase={0.18} holdStart={0} holdEnd={0}>
          <CarSprite scale={0.92} tone="ego" />
        </MotionPathCar>

        {/* Gap indicator */}
        <line x1="112" y1="82" x2="240" y2="82" stroke="#38BDF8" strokeWidth="2.2" strokeDasharray="5 3" className="anim-dash" markerEnd={`url(#${uid}-blue)`} />
        <rect x="116" y="29" width="118" height="19" rx="5" fill="#0F172A" stroke="#38BDF8" strokeWidth="1" />
        <text x="175" y="41.5" textAnchor="middle" fill="#38BDF8" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          COUNT: {secLabel} · 4s WET
        </text>
      </svg>
    </DiagramShell>
  );
}

// ==================== 10. ANIMATED 100-SERIES / 400-SERIES HIGHWAY MERGE ====================
function MergeDiagram({ provinceId = "ns" }: { provinceId?: ProvinceId }) {
  const uid = useId().replace(/:/g, "");
  const isOn = provinceId === "on";
  const [resetCount, setResetCount] = useState(0);
  const pb = useDiagramPlayback(true);

  const mergePath = "M20 132 L100 108 Q165 98 228 69 H340";

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label={
        isOn
          ? "400-Series Highway · Acceleration Merge & Exit Ramp"
          : "100-Series Highway · Acceleration Merge & Exit Ramp"
      }
      headerRight={
        <PlayPauseControl
          playing={pb.playing}
          onToggle={pb.toggle}
          onRestart={() => {
            setResetCount((c) => c + 1);
            pb.setPlaying(true);
          }}
          label="highway merge animation"
        />
      }
      footer={
        isOn
          ? "Match 100 km/h (110 km/h designated corridors) ON the acceleration lane; never cross painted gore stripes; brake only on the off-ramp."
          : "Match 100–110 km/h ON the acceleration ramp, never cross the painted gore zone, and brake only on the off-ramp."
      }
    >
      <svg viewBox="0 0 360 156" className="w-full h-auto block" role="img" aria-label="Highway merge and exit diagram">
        <ArrowMarkers idPrefix={uid} />
        <rect x="0" y="0" width="360" height="156" rx="8" fill="#14532D" opacity="0.45" />

        {/* Main highway */}
        <rect x="0" y="18" width="360" height="68" fill="#1E293B" />
        <line x1="0" y1="18" x2="360" y2="18" stroke="#FACC15" strokeWidth="2.4" />
        <line x1="0" y1="52" x2="360" y2="52" stroke="#F8FAFC" strokeWidth="2" strokeDasharray="12 10" className="anim-dash-rev" />
        <line x1="0" y1="86" x2="108" y2="86" stroke="#F8FAFC" strokeWidth="2.2" />
        <line x1="258" y1="86" x2="360" y2="86" stroke="#F8FAFC" strokeWidth="2.2" />

        {/* On-ramp / acceleration lane */}
        <path d="M0 144 L96 116 H220 L258 86 H108 Z" fill="#1E293B" />
        <line x1="108" y1="86" x2="225" y2="86" stroke="#F8FAFC" strokeWidth="2.2" strokeDasharray="6 6" />
        <polygon points="88,86 108,86 88,108" fill="#F8FAFC" opacity="0.8" />
        <text x="58" y="102" fill="#FDE68A" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">GORE</text>

        {/* Merge dashed guide */}
        <path d={mergePath} fill="none" stroke="#38BDF8" strokeWidth="2.4" strokeDasharray="6 4" className="anim-dash" markerEnd={`url(#${uid}-blue)`} />

        {/* Highway traffic cruising smoothly */}
        <MotionPathCar pathD="M-20 35 H380" durationMs={3200} active={pb.active} phase={0.22} holdStart={0} holdEnd={0}>
          <CarSprite scale={0.76} tone="other" />
        </MotionPathCar>
        <MotionPathCar pathD="M-20 69 H380" durationMs={3900} active={pb.active} phase={0.78} holdStart={0} holdEnd={0}>
          <CarSprite scale={0.76} tone="other" />
        </MotionPathCar>
        <MotionPathCar pathD="M-20 69 H380" durationMs={3900} active={pb.active} phase={0.18} holdStart={0} holdEnd={0}>
          <CarSprite scale={0.76} tone="other" />
        </MotionPathCar>

        {/* Merging Ego car matching speed & gliding smoothly into the gap */}
        <MotionPathCar
          pathD={mergePath}
          durationMs={4000}
          active={pb.active}
          phase={0.05}
          holdStart={0.05}
          holdEnd={0.12}
          resetKey={resetCount}
        >
          <CarSprite scale={0.8} tone="ego" signal="left" />
        </MotionPathCar>

        <rect x="84" y="2" width="192" height="14" rx="4" fill="#0F172A" opacity="0.92" />
        <text x="180" y="11.8" textAnchor="middle" fill="#E2E8F0" fontSize="8" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          100–110 km/h THROUGH TRAFFIC
        </text>
        <text x="180" y="147" textAnchor="middle" fill="#38BDF8" fontSize="8.2" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          ACCELERATE ON RAMP → SHOULDER CHECK → MERGE SMOOTHLY
        </text>
      </svg>
    </DiagramShell>
  );
}

// ==================== 11. FOUR PARK TYPES OVERVIEW ====================
function ParkTypesDiagram() {
  return (
    <DiagramShell
      label="Four Test Parking Types · Right-Hand Traffic"
      footer="Every park ends straight, centred, within 30 cm of the curb/lines, parking brake set, then shifted to Park."
    >
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        <div className="rounded-lg bg-slate-900/90 border border-slate-700/70 p-2 text-center">
          <svg viewBox="0 0 90 80" className="w-full h-auto rounded bg-asphalt mb-1" aria-hidden="true">
            <rect x="70" y="0" width="20" height="80" fill="#475569" />
            <rect x="66" y="0" width="4" height="80" fill="#CBD5E1" />
            <CarSprite x={50} y={40} angle={0} scale={0.68} tone="ego" />
            <text x="24" y="44" textAnchor="middle" fill="#4ADE80" fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">≤30cm</text>
          </svg>
          <div className="text-[11px] font-semibold text-white">Parallel</div>
        </div>
        <div className="rounded-lg bg-slate-900/90 border border-slate-700/70 p-2 text-center">
          <svg viewBox="0 0 90 80" className="w-full h-auto rounded bg-asphalt mb-1" aria-hidden="true">
            <line x1="20" y1="68" x2="54" y2="12" stroke="#F8FAFC" strokeWidth="1.8" />
            <line x1="56" y1="68" x2="88" y2="14" stroke="#F8FAFC" strokeWidth="1.8" />
            <CarSprite x={54} y={42} angle={32} scale={0.66} tone="ego" />
          </svg>
          <div className="text-[11px] font-semibold text-white">Angle</div>
        </div>
        <div className="rounded-lg bg-slate-900/90 border border-slate-700/70 p-2 text-center">
          <svg viewBox="0 0 90 80" className="w-full h-auto rounded bg-asphalt mb-1" aria-hidden="true">
            <line x1="25" y1="14" x2="25" y2="68" stroke="#F8FAFC" strokeWidth="1.8" />
            <line x1="65" y1="14" x2="65" y2="68" stroke="#F8FAFC" strokeWidth="1.8" />
            <line x1="25" y1="14" x2="65" y2="14" stroke="#F8FAFC" strokeWidth="1.8" />
            <CarSprite x={45} y={43} angle={0} scale={0.68} tone="ego" />
          </svg>
          <div className="text-[11px] font-semibold text-white">90° Stall</div>
        </div>
        <div className="rounded-lg bg-slate-900/90 border border-slate-700/70 p-2 text-center">
          <svg viewBox="0 0 90 80" className="w-full h-auto rounded bg-asphalt mb-1" aria-hidden="true">
            <rect x="70" y="0" width="20" height="80" fill="#475569" />
            <rect x="66" y="0" width="4" height="80" fill="#CBD5E1" />
            <CarSprite x={46} y={42} angle={0} scale={0.68} tone="ego" wheelAngle={32} showWheels />
          </svg>
          <div className="text-[11px] font-semibold text-white">Hill Park</div>
        </div>
      </div>
    </DiagramShell>
  );
}

// ==================== 12. ANIMATED ANGLE PARKING ====================
function AngleDiagram() {
  const uid = useId().replace(/:/g, "");
  const [resetCount, setResetCount] = useState(0);
  const pb = useDiagramPlayback(true);

  const anglePath = "M36 34 H110 Q144 34 156 68 L175 109";

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="Angle Parking · 1.5 m Approach & Clean Turn-In"
      headerRight={
        <PlayPauseControl
          playing={pb.playing}
          onToggle={pb.toggle}
          onRestart={() => {
            setResetCount((c) => c + 1);
            pb.setPlaying(true);
          }}
          label="angle parking animation"
        />
      }
      footer="Approach 1.5 m out, turn right as your front aligns with the stall, and reverse straight back until your front clears adjacent cars."
    >
      <svg viewBox="0 0 360 150" className="w-full h-auto block" role="img" aria-label="Angle parking sequence">
        <ArrowMarkers idPrefix={uid} />
        <rect x="0" y="0" width="360" height="150" rx="8" fill="#1E293B" />
        <rect x="0" y="136" width="360" height="14" fill="#475569" />
        <line x1="0" y1="136" x2="360" y2="136" stroke="#CBD5E1" strokeWidth="2.5" />

        {[60, 125, 190, 255, 320].map((x) => (
          <line key={x} x1={x} y1="78" x2={x + 34} y2="136" stroke="#F8FAFC" strokeWidth="2" />
        ))}

        <CarSprite x={108} y={108} angle={150} scale={0.78} tone="parked" />
        <CarSprite x={238} y={108} angle={150} scale={0.78} tone="parked" />

        {/* Flowing turn-in guide */}
        <path d={anglePath} fill="none" stroke="#38BDF8" strokeWidth="2.4" strokeDasharray="6 4" className="anim-dash" markerEnd={`url(#${uid}-blue)`} />

        {/* Animated ego car turning smoothly into stall */}
        <MotionPathCar
          pathD={anglePath}
          durationMs={3400}
          active={pb.active}
          phase={0.05}
          holdStart={0.1}
          holdEnd={0.22}
          resetKey={resetCount}
        >
          <CarSprite scale={0.78} tone="ego" signal="right" />
        </MotionPathCar>

        <line x1="84" y1="48" x2="84" y2="76" stroke="#FACC15" strokeWidth="1.6" strokeDasharray="3 2" />
        <text x="58" y="65" fill="#FACC15" fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">1.5 m</text>
        <text x="275" y="42" fill="#CBD5E1" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
          BACK OUT STRAIGHT
        </text>
        <text x="275" y="54" fill="#94A3B8" fontSize="8" fontFamily="Inter, sans-serif">
          Watch front swing!
        </text>
      </svg>
    </DiagramShell>
  );
}

// ==================== 13. ANIMATED 90-DEGREE STALL (NOSE-IN & BACK-IN) ====================
function StallDiagram() {
  const uid = useId().replace(/:/g, "");
  const [resetCount, setResetCount] = useState(0);
  const pb = useDiagramPlayback(true);

  const nosePath = "M28 116 Q96 116 97 46";
  const backPath = "M322 114 Q260 114 259 46";

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="90-Degree Stalls · Nose-In vs Back-In"
      headerRight={
        <PlayPauseControl
          playing={pb.playing}
          onToggle={pb.toggle}
          onRestart={() => {
            setResetCount((c) => c + 1);
            pb.setPlaying(true);
          }}
          label="90-degree stall animation"
        />
      }
      footer="Centre evenly between lines, stop before the back line, and follow the examiner’s exact instruction (‘pull in’ vs ‘back in’)."
    >
      <svg viewBox="0 0 360 158" className="w-full h-auto block" role="img" aria-label="90 degree stall parking nose-in and back-in">
        <ArrowMarkers idPrefix={uid} />
        <rect x="0" y="0" width="360" height="158" rx="8" fill="#1E293B" />

        <line x1="16" y1="14" x2="344" y2="14" stroke="#F8FAFC" strokeWidth="2.2" />
        {[16, 70, 124, 178, 232, 286, 340].map((x) => (
          <line key={x} x1={x} y1="14" x2={x} y2="74" stroke="#F8FAFC" strokeWidth="2" />
        ))}

        <CarSprite x={43} y={46} angle={0} scale={0.78} tone="parked" />
        <CarSprite x={151} y={46} angle={0} scale={0.78} tone="parked" />
        <CarSprite x={205} y={46} angle={0} scale={0.78} tone="parked" />
        <CarSprite x={313} y={46} angle={0} scale={0.78} tone="parked" />

        {/* Left: Animated Nose-In */}
        <path d={nosePath} fill="none" stroke="#38BDF8" strokeWidth="2.4" strokeDasharray="6 4" className="anim-dash" markerEnd={`url(#${uid}-blue)`} />
        <MotionPathCar
          pathD={nosePath}
          durationMs={3400}
          active={pb.active}
          phase={0.06}
          holdStart={0.1}
          holdEnd={0.22}
          resetKey={resetCount}
        >
          <CarSprite scale={0.76} tone="ego" signal="left" />
        </MotionPathCar>
        <text x="97" y="144" textAnchor="middle" fill="#38BDF8" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          NOSE-IN (Mirror → Line)
        </text>

        {/* Right: Animated Back-In (reversing smoothly!) */}
        <path d="M214 114 H322" fill="none" stroke="#94A3B8" strokeWidth="1.4" strokeDasharray="4 4" />
        <path d={backPath} fill="none" stroke="#4ADE80" strokeWidth="2.4" strokeDasharray="6 4" className="anim-dash" markerEnd={`url(#${uid}-green)`} />
        <MotionPathCar
          pathD={backPath}
          durationMs={3400}
          active={pb.active}
          phase={0.06}
          holdStart={0.1}
          holdEnd={0.22}
          reverse
          resetKey={resetCount}
        >
          <CarSprite scale={0.76} tone="ego" signal="right" />
        </MotionPathCar>
        <text x="262" y="144" textAnchor="middle" fill="#4ADE80" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          BACK-IN (Pass → Reverse Arc)
        </text>
      </svg>
    </DiagramShell>
  );
}

// ==================== 14. NO-STOPPING STATUTORY DISTANCES MAP ====================
function ParkBanDiagram({ provinceId = "ns" }: { provinceId?: ProvinceId }) {
  const isOn = provinceId === "on";
  const cardsData = isOn
    ? [
        { d: "3 m", l: "Hydrant · 6m Entr.", x: 0, w: 86 },
        { d: "9 m", l: "Unctrl. Corner", x: 92, w: 74 },
        { d: "15 m", l: "Signal / Rail", x: 172, w: 78 },
        { d: "100/125 m", l: "Bridge / Rural", x: 256, w: 84 },
      ]
    : [
        { d: "5 m", l: "Hydrant / Crosswalk", x: 0, w: 86 },
        { d: "7.5 m", l: "Corner", x: 92, w: 72 },
        { d: "10 m", l: "Stop / Signal", x: 170, w: 82 },
        { d: "15 m", l: "Railway Rail", x: 258, w: 82 },
      ];

  return (
    <DiagramShell
      label={isOn ? "Ontario Statutory Parking Bans (Even Without Signs)" : "Statutory No-Stopping Zones (Even Without Signs)"}
      footer={
        isOn
          ? "Ontario ladder: 3 m hydrant · 6 m entrance · 9 m uncontrolled corner · 15 m signal/rail · 100 m bridge/tunnel · 125 m rural clear view · ≤ 30 cm curb."
          : "Memorize the ladder: 5 m hydrant/crosswalk · 7.5 m corner · 10 m stop/signal · 15 m railway rail · ≤ 30 cm curb."
      }
    >
      <svg
        viewBox="0 0 360 176"
        className="w-full h-auto block"
        role="img"
        aria-label={isOn ? "Ontario statutory parking ban distances" : "Nova Scotia statutory no-stopping distances"}
      >
        <rect x="0" y="0" width="360" height="176" rx="8" fill="#1E293B" />

        <rect x="0" y="26" width="360" height="62" fill="#0F172A" />
        <rect x="36" y="0" width="52" height="106" fill="#0F172A" />
        <g stroke="#E2E8F0" strokeWidth="2.4" strokeDasharray="4 3">
          <line x1="94" y1="30" x2="94" y2="84" />
          <line x1="102" y1="30" x2="102" y2="84" />
        </g>

        <rect x="88" y="76" width="84" height="12" fill="#DC2626" opacity="0.88" />
        <text x="130" y="85" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          {isOn ? "3m / 9m / 15m" : "5m / 7.5m / 10m"}
        </text>

        <rect x="174" y="76" width="86" height="12" fill="#15803D" opacity="0.88" />
        <text x="217" y="85" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          LEGAL ≤ 30 cm
        </text>
        <CarSprite x={217} y={66} angle={90} scale={0.72} tone="ego" />

        <line x1="334" y1="14" x2="334" y2="96" stroke="#CBD5E1" strokeWidth="2" />
        <line x1="342" y1="14" x2="342" y2="96" stroke="#CBD5E1" strokeWidth="2" />
        <rect x="264" y="76" width="68" height="12" fill="#DC2626" opacity="0.88" />
        <text x="298" y="85" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          15 m RAIL
        </text>

        <g transform="translate(10 108)">
          {cardsData.map((b) => (
            <g key={b.d} transform={`translate(${b.x} 0)`}>
              <rect x="0" y="0" width={b.w} height="52" rx="6" fill="#0F172A" stroke="#DC2626" strokeWidth="1" />
              <text x="8" y="21" fill="#F87171" fontSize={b.d.length > 6 ? "10" : "12"} fontWeight="700" fontFamily="JetBrains Mono, monospace">
                {b.d}
              </text>
              <text x="8" y="38" fill="#CBD5E1" fontSize="7.8" fontFamily="Inter, sans-serif">
                {b.l}
              </text>
            </g>
          ))}
        </g>
      </svg>
    </DiagramShell>
  );
}

// ==================== 15. PARKING SIGN COMPARISON ====================
function ParkCompareDiagram({ provinceId = "ns" }: { provinceId?: ProvinceId }) {
  const isOn = provinceId === "on";
  const cols = isOn
    ? [
        {
          id: "nopark",
          title: "No Parking",
          tag: "Passengers / goods",
          tone: "text-amber-300",
          desc: "No unattended parking. Brief attended stops for passengers OR goods OK.",
        },
        {
          id: "nostanding",
          title: "No Standing",
          tag: "Passengers ONLY",
          tone: "text-orange-300",
          desc: "Momentary passenger drop-off/pick-up ONLY — no goods or waiting.",
        },
        {
          id: "nostop",
          title: "No Stopping",
          tag: "Zero stops allowed",
          tone: "text-rose-400",
          desc: "Do NOT stop for any reason except traffic controls, police, or safety.",
        },
        {
          id: "accessible",
          title: "Accessible Only",
          tag: "Permit required",
          tone: "text-sky-300",
          desc: "Valid Ontario Accessible Parking Permit must be displayed.",
        },
      ]
    : [
        {
          id: "nopark",
          title: "No Parking",
          tag: "Brief drop-off OK",
          tone: "text-amber-300",
          desc: "Do not leave vehicle. Momentary stop only to load/unload passengers.",
        },
        {
          id: "nostop",
          title: "No Stopping",
          tag: "Zero stops allowed",
          tone: "text-rose-400",
          desc: "Do NOT stop for any reason — not even 3 seconds — except traffic/safety.",
        },
        {
          id: "accessible",
          title: "Accessible Only",
          tag: "Permit mandatory",
          tone: "text-sky-300",
          desc: "Valid provincial permit must be displayed on dash. Heavy fine without.",
        },
      ];
  return (
    <DiagramShell
      label={
        isOn
          ? "Toronto 3-Tier Curb Signs & Accessible Parking"
          : "Parking Sign Comparison · Authentic Canadian Signs"
      }
      footer={
        isOn
          ? "Three distinct Toronto rules: No Parking (passengers or goods) · No Standing (passengers ONLY) · No Stopping (zero stops)."
          : "Never confuse the slashed P (No Parking) with the slashed red octagon (No Stopping — RB-55)."
      }
    >
      <div className={isOn ? "grid grid-cols-2 sm:grid-cols-4 gap-2" : "grid grid-cols-3 gap-2"}>
        {cols.map((c) => (
          <div key={c.id} className="rounded-lg bg-slate-900/95 border border-slate-700/80 p-2.5 flex flex-col items-center text-center">
            <div className="mb-2 bg-white/5 p-1.5 rounded-lg">
              <SignSvg id={c.id} size={46} province={provinceId} />
            </div>
            <div className="text-xs font-bold text-white font-display">{c.title}</div>
            <div className={`text-[10px] font-mono font-semibold mt-0.5 ${c.tone}`}>{c.tag}</div>
            <p className="text-[10.5px] text-slate-400 leading-snug mt-1 mb-0">{c.desc}</p>
          </div>
        ))}
      </div>
    </DiagramShell>
  );
}

// ==================== 16. NOVA SCOTIA / ONTARIO SPEED PLATES ====================
function SpeedDiagram({ provinceId = "ns" }: { provinceId?: ProvinceId }) {
  const isOn = provinceId === "on";
  const plates = isOn
    ? [
        { val: "30", label: "Toronto Local", sub: "Posted residential", bg: "bg-white text-slate-950 border-slate-900" },
        { val: "40", label: "Arterial / School", sub: "Posted municipal sign", bg: "bg-white text-slate-950 border-slate-900" },
        { val: "50", label: "Urban Default", sub: "Unposted cities/towns", bg: "bg-white text-slate-950 border-slate-900" },
        { val: "80", label: "Rural Default", sub: "Unposted highway", bg: "bg-white text-slate-950 border-slate-900" },
        { val: "100", label: "400-Series", sub: "Standard posted max", bg: "bg-white text-slate-950 border-slate-900" },
        { val: "110", label: "Designated 400", sub: "401/402/404/406/416/417/QEW", bg: "bg-white text-slate-950 border-slate-900" },
        { val: "60", label: "Work Zone", sub: "Orange · workers = 2×", bg: "bg-[#F97316] text-slate-950 border-slate-900" },
        { val: "40+", label: "Stunt Driving", sub: "40+ <80 · 50+ ≥80 · ≥150", bg: "bg-[#DC2626] text-white border-red-300" },
      ]
    : [
        { val: "30", label: "School Zone", sub: "Kids within 30 m", bg: "bg-white text-slate-950 border-slate-900" },
        { val: "40", label: "Halifax Local", sub: "Posted calm streets", bg: "bg-white text-slate-950 border-slate-900" },
        { val: "50", label: "Urban Default", sub: "Unposted / School >50", bg: "bg-white text-slate-950 border-slate-900" },
        { val: "60", label: "Move Over", sub: "Flashing emergency", bg: "bg-white text-slate-950 border-slate-900" },
        { val: "80", label: "Rural Default", sub: "Unposted highway", bg: "bg-white text-slate-950 border-slate-900" },
        { val: "100", label: "100-Series", sub: "100–110 km/h posted", bg: "bg-white text-slate-950 border-slate-900" },
        { val: "60", label: "Work Zone", sub: "Orange · fines 2×", bg: "bg-[#F97316] text-slate-950 border-slate-900" },
      ];

  return (
    <DiagramShell
      label={
        isOn
          ? "Ontario Speed Limits · Posted & Default Ceilings"
          : "Nova Scotia Speed Limits · Posted & Default Ceilings"
      }
      footer={
        isOn
          ? "No single provincial school-zone speed — obey posted municipal signs. CSZ & work zones (workers present) DOUBLE fines."
          : "Signs set the legal maximum under ideal dry weather — always reduce speed for fog, rain, or snow."
      }
    >
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {plates.map((p) => (
          <div key={p.label} className="rounded-lg bg-slate-900/90 border border-slate-700/70 p-2 flex items-center gap-2.5">
            <div className={`w-10 h-12 shrink-0 rounded border-2 flex flex-col items-center justify-center leading-none ${p.bg}`}>
              <span className="text-[6px] font-bold tracking-wider">{p.val === "40+" ? "STUNT" : "MAX"}</span>
              <span className={`font-display font-bold mt-0.5 ${p.val.length >= 3 ? "text-xs" : "text-base"}`}>{p.val}</span>
            </div>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-white truncate">{p.label}</div>
              <div className="text-[10px] text-slate-400 leading-tight">{p.sub}</div>
            </div>
          </div>
        ))}
      </div>
    </DiagramShell>
  );
}

// ==================== 17. ANIMATED INTERACTIVE BLIND SPOTS & MSPSL ====================
function BlindSpotDiagram() {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const pb = useDiagramPlayback(true);

  useStepAutoPlay(pb.active, 2100, () => {
    setStep((s) => (s === 4 ? 1 : ((s + 1) as 1 | 2 | 3 | 4)));
  });

  const egoX = step === 4 ? 102 : 180;
  const egoAngle = step === 4 ? -6 : 0;
  const hiddenY = step === 4 ? 22 : 96;

  const captions: Record<1 | 2 | 3 | 4, string> = {
    1: "Step 1 — Mirror: Scan rear-view and left side mirror (green cones) to assess closing traffic.",
    2: "Step 2 — Signal: Activate your left turn signal early so nearby drivers know your intent.",
    3: "Step 3 — Shoulder Check: Physically turn your chin toward your left shoulder to spot the car hiding in the red blind spot!",
    4: "Step 4 — Move: Once the blind-spot car clears safely ahead, steer smoothly into the left lane.",
  };

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="Mirror Fields vs Blind Spots · MSPSL Sequence"
      interactive
      headerRight={
        <PlayPauseControl
          playing={pb.playing}
          onToggle={pb.toggle}
          onRestart={() => {
            setStep(1);
            pb.setPlaying(true);
          }}
          label="blind spot MSPSL animation"
        />
      }
      controls={
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              [1, "1. Mirror"],
              [2, "2. Signal"],
              [3, "3. Shoulder"],
              [4, "4. Move"],
            ] as const
          ).map(([n, label]) => (
            <button
              key={n}
              type="button"
              onClick={() => {
                setStep(n);
                pb.setPlaying(false);
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-mono font-semibold transition ${
                step === n ? "bg-blue-btn text-white shadow-sm" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      }
      footer={captions[step]}
    >
      <svg viewBox="0 0 360 150" className="w-full h-auto block" role="img" aria-label="Car mirror coverage versus red blind spot wedges">
        <rect x="0" y="0" width="360" height="150" rx="8" fill="#1E293B" />
        <line x1="126" y1="6" x2="126" y2="144" stroke="#F8FAFC" strokeWidth="1.6" strokeDasharray="8 8" opacity="0.55" className="anim-dash-rev" />
        <line x1="234" y1="6" x2="234" y2="144" stroke="#F8FAFC" strokeWidth="1.6" strokeDasharray="8 8" opacity="0.55" className="anim-dash-rev" />

        {/* Green mirror vision cones (brightened on Step 1) */}
        <g opacity={step === 1 ? 1 : 0.45}>
          <polygon points="180,82 146,146 214,146" fill="#22C55E" opacity={step === 1 ? "0.34" : "0.2"} />
          <polygon points="164,56 76,144 134,144" fill="#22C55E" opacity={step === 1 ? "0.3" : "0.16"} />
          <polygon points="196,56 226,144 284,144" fill="#22C55E" opacity={step === 1 ? "0.3" : "0.16"} />
        </g>

        {/* Red blind-spot wedges (pulsing on Step 3) */}
        <polygon
          points="164,62 66,76 82,128 156,92"
          fill="#EF4444"
          opacity={step === 3 ? "0.52" : "0.28"}
          stroke="#F87171"
          strokeWidth={step === 3 ? "2" : "1.2"}
          strokeDasharray="4 3"
          className={step === 3 ? "anim-pulse" : undefined}
        />
        <polygon
          points="196,62 294,76 278,128 204,92"
          fill="#EF4444"
          opacity="0.24"
          stroke="#F87171"
          strokeWidth="1.2"
          strokeDasharray="4 3"
        />

        {/* Hidden car in left blind spot -> clears ahead on Step 4 */}
        <CarSprite x={102} y={hiddenY} angle={0} scale={0.72} tone="other" smooth />

        <text x="102" y="64" textAnchor="middle" fill="#FCA5A5" fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          {step === 3 ? "⚠ CHECK BLIND SPOT" : "BLIND SPOT"}
        </text>
        <text x="258" y="64" textAnchor="middle" fill="#FCA5A5" fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          BLIND SPOT
        </text>
        <text x="180" y="138" textAnchor="middle" fill="#86EFAC" fontSize="8" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          REAR MIRROR
        </text>

        {/* Ego car moving smoothly on Step 4 */}
        <CarSprite
          x={egoX}
          y={66}
          angle={egoAngle}
          scale={1.06}
          tone="ego"
          signal={step >= 2 ? "left" : undefined}
          smooth
        />
      </svg>
    </DiagramShell>
  );
}

// ==================== 18. ANIMATED 4-PANEL RIGHT-OF-WAY ATLAS ====================
function RightOfWayDiagram() {
  const uid = useId().replace(/:/g, "");
  const pb = useDiagramPlayback(true);

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="Right-of-Way Matrix · Four Key Scenarios"
      headerRight={<PlayPauseControl playing={pb.playing} onToggle={pb.toggle} label="right of way animation" />}
      footer="Never wave another driver into a multi-lane crossing — predictable rules prevent collisions."
    >
      <svg viewBox="0 0 360 220" className="w-full h-auto block" role="img" aria-label="Four right-of-way intersection rules">
        <ArrowMarkers idPrefix={uid} />

        {/* Panel 1: Uncontrolled -> Yield to Right */}
        <g transform="translate(0 0)">
          <rect x="0" y="0" width="175" height="106" rx="7" fill="#0F172A" stroke="#334155" strokeWidth="1" />
          <rect x="64" y="6" width="46" height="94" fill="#1E293B" />
          <rect x="6" y="34" width="163" height="38" fill="#1E293B" />
          <CarSprite x={98} y={84} angle={0} scale={0.62} tone="ego" />
          <line x1="146" y1="44" x2="40" y2="44" stroke="#4ADE80" strokeWidth="2" strokeDasharray="5 4" className="anim-dash" markerEnd={`url(#${uid}-green)`} />
          <MotionPathCar pathD="M152 44 H28" durationMs={2800} active={pb.active} phase={0.1} holdStart={0.12} holdEnd={0.16}>
            <CarSprite scale={0.6} tone="other" />
          </MotionPathCar>
          <text x="10" y="18" fill="#F8FAFC" fontSize="8.5" fontWeight="700" fontFamily="Space Grotesk, sans-serif">1. UNCONTROLLED</text>
          <text x="10" y="30" fill="#FACC15" fontSize="7.5" fontFamily="JetBrains Mono, monospace">Yield to RIGHT</text>
        </g>

        {/* Panel 2: T-Intersection */}
        <g transform="translate(185 0)">
          <rect x="0" y="0" width="175" height="106" rx="7" fill="#0F172A" stroke="#334155" strokeWidth="1" />
          <rect x="6" y="28" width="163" height="38" fill="#1E293B" />
          <rect x="64" y="60" width="46" height="40" fill="#1E293B" />
          <CarSprite x={98} y={84} angle={0} scale={0.62} tone="ego" />
          <line x1="28" y1="55" x2="152" y2="55" stroke="#4ADE80" strokeWidth="2" strokeDasharray="5 4" className="anim-dash" markerEnd={`url(#${uid}-green)`} />
          <MotionPathCar pathD="M24 55 H156" durationMs={2800} active={pb.active} phase={0.35} holdStart={0.08} holdEnd={0.14}>
            <CarSprite scale={0.6} tone="other" />
          </MotionPathCar>
          <text x="10" y="18" fill="#F8FAFC" fontSize="8.5" fontWeight="700" fontFamily="Space Grotesk, sans-serif">2. T-INTERSECTION</text>
          <text x="108" y="18" fill="#4ADE80" fontSize="7.5" fontFamily="JetBrains Mono, monospace">Through goes 1st</text>
        </g>

        {/* Panel 3: Left Turn — Straight Wheels! */}
        <g transform="translate(0 114)">
          <rect x="0" y="0" width="175" height="106" rx="7" fill="#0F172A" stroke="#334155" strokeWidth="1" />
          <rect x="64" y="6" width="46" height="94" fill="#1E293B" />
          <rect x="6" y="34" width="163" height="38" fill="#1E293B" />
          <CarSprite x={98} y={64} angle={0} scale={0.65} tone="ego" signal="left" wheelAngle={0} showWheels />
          <line x1="76" y1="20" x2="76" y2="92" stroke="#4ADE80" strokeWidth="2" strokeDasharray="5 4" className="anim-dash" markerEnd={`url(#${uid}-green)`} />
          <MotionPathCar pathD="M76 16 V94" durationMs={2600} active={pb.active} phase={0.15} holdStart={0.08} holdEnd={0.12}>
            <CarSprite scale={0.6} tone="other" />
          </MotionPathCar>
          <text x="10" y="18" fill="#F8FAFC" fontSize="8.5" fontWeight="700" fontFamily="Space Grotesk, sans-serif">3. LEFT TURN</text>
          <text x="10" y="96" fill="#38BDF8" fontSize="7.5" fontFamily="JetBrains Mono, monospace">Keep wheels STRAIGHT</text>
        </g>

        {/* Panel 4: All-Way Stop Tie-Breaker */}
        <g transform="translate(185 114)">
          <rect x="0" y="0" width="175" height="106" rx="7" fill="#0F172A" stroke="#334155" strokeWidth="1" />
          <rect x="64" y="6" width="46" height="94" fill="#1E293B" />
          <rect x="6" y="34" width="163" height="38" fill="#1E293B" />
          <line x1="88" y1="72" x2="110" y2="72" stroke="#F8FAFC" strokeWidth="2.4" />
          <line x1="112" y1="34" x2="112" y2="54" stroke="#F8FAFC" strokeWidth="2.4" />
          <CarSprite x={98} y={86} angle={0} scale={0.6} tone="ego" />
          <line x1="138" y1="44" x2="40" y2="44" stroke="#4ADE80" strokeWidth="2" strokeDasharray="5 4" className="anim-dash" markerEnd={`url(#${uid}-green)`} />
          <MotionPathCar pathD="M136 44 H32" durationMs={3000} active={pb.active} phase={0.0} holdStart={0.22} holdEnd={0.14}>
            <CarSprite scale={0.6} tone="other" />
          </MotionPathCar>
          <text x="10" y="18" fill="#F8FAFC" fontSize="8.5" fontWeight="700" fontFamily="Space Grotesk, sans-serif">4. ALL-WAY STOP</text>
          <text x="10" y="96" fill="#FACC15" fontSize="7.5" fontFamily="JetBrains Mono, monospace">1st stopped · Tie = Right</text>
        </g>
      </svg>
    </DiagramShell>
  );
}

// ==================== 19. ANIMATED CYCLIST 1-METRE PASS ====================
function CyclistPassDiagram({ provinceId = "ns" }: { provinceId?: ProvinceId }) {
  const uid = useId().replace(/:/g, "");
  const isOn = provinceId === "on";
  const [resetCount, setResetCount] = useState(0);
  const pb = useDiagramPlayback(true);

  const passPath = "M36 84 C96 84 126 38 185 38 C244 38 270 84 334 84";

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label={
        isOn
          ? "Ontario 1-Metre Cyclist Law · Safe Pass"
          : "Nova Scotia 1-Metre Cyclist Law · Safe Pass"
      }
      headerRight={
        <PlayPauseControl
          playing={pb.playing}
          onToggle={pb.toggle}
          onRestart={() => {
            setResetCount((c) => c + 1);
            pb.setPlaying(true);
          }}
          label="cyclist 1-metre pass animation"
        />
      }
      footer={
        isOn
          ? "Leave ≥ 1.0 m passing a cyclist. Dooring carries 2 pts (MTO summary) / 3 pts (reg) — always use the Dutch Reach."
          : "You may cross a solid yellow centre line when oncoming traffic is clear to guarantee ≥ 1.0 m of space."
      }
    >
      <svg viewBox="0 0 360 132" className="w-full h-auto block" role="img" aria-label="1 metre passing clearance for cyclists">
        <ArrowMarkers idPrefix={uid} />
        <rect x="0" y="0" width="360" height="132" rx="8" fill="#1E293B" />
        <line x1="0" y1="54" x2="360" y2="54" stroke="#FACC15" strokeWidth="2.6" />
        <rect x="0" y="114" width="360" height="18" fill="#334155" />
        <line x1="0" y1="114" x2="360" y2="114" stroke="#CBD5E1" strokeWidth="2.2" />

        {/* Cyclist */}
        <g transform="translate(185 98)">
          <circle cx="0" cy="0" r="14" fill="#22C55E" opacity="0.16" className="anim-pulse" />
          <line x1="-10" y1="0" x2="10" y2="0" stroke="#4ADE80" strokeWidth="3.2" strokeLinecap="round" />
          <circle cx="0" cy="0" r="4.5" fill="#F8FAFC" stroke="#15803D" strokeWidth="1.5" />
        </g>

        {/* Flowing passing trajectory */}
        <path
          d={passPath}
          fill="none"
          stroke="#38BDF8"
          strokeWidth="2.6"
          strokeDasharray="6 4"
          className="anim-dash"
          markerEnd={`url(#${uid}-blue)`}
        />

        {/* Animated passing Ego car */}
        <MotionPathCar
          pathD={passPath}
          durationMs={3800}
          active={pb.active}
          phase={0.1}
          holdStart={0.05}
          holdEnd={0.12}
          resetKey={resetCount}
        >
          <CarSprite scale={0.88} tone="ego" />
        </MotionPathCar>

        {/* 1.0 m clearance badge */}
        <line x1="185" y1="56" x2="185" y2="91" stroke="#4ADE80" strokeWidth="2.2" />
        <rect x="196" y="64" width="66" height="18" rx="4" fill="#15803D" />
        <text x="229" y="76" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          ≥ 1.0 m
        </text>

        <text x="12" y="18" fill="#CBD5E1" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
          {isOn ? "PASS ONLY WHEN CLEAR & SAFE · ≥ 1.0 m" : "ONCOMING CLEAR → OK TO CROSS SOLID YELLOW"}
        </text>
        <text x="180" y="126" textAnchor="middle" fill="#E2E8F0" fontSize="8" fontFamily="JetBrains Mono, monospace">
          DUTCH REACH: OPEN CAR DOOR WITH FAR HAND TO CHECK FOR BIKES
        </text>
      </svg>
    </DiagramShell>
  );
}

// ==================== 20. ANIMATED MOVE OVER LAW ====================
function MoveOverDiagram({ provinceId = "ns" }: { provinceId?: ProvinceId }) {
  const uid = useId().replace(/:/g, "");
  const isOn = provinceId === "on";
  const [resetCount, setResetCount] = useState(0);
  const pb = useDiagramPlayback(true);

  const movePath = "M36 74 H102 C136 74 150 34 196 34 H336";

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label={
        isOn
          ? "Ontario Move Over Law (HTA s.159) · Emergency & Tow"
          : "Nova Scotia Move Over Law · Flashing Lights on Shoulder"
      }
      headerRight={
        <PlayPauseControl
          playing={pb.playing}
          onToggle={pb.toggle}
          onRestart={() => {
            setResetCount((c) => c + 1);
            pb.setPlaying(true);
          }}
          label="move over law animation"
        />
      }
      footer={
        isOn
          ? "Slow down cautiously & move over one lane if safe for flashing red/blue emergency or amber tow trucks (3 pts, $490–$2,000). No fixed 60 km/h cap."
          : "2026 TSA: recovery/tow trucks may flash red or amber lights. Slow to ≤60 km/h (or posted if lower) AND move over one lane."
      }
    >
      <svg
        viewBox="0 0 360 138"
        className="w-full h-auto block"
        role="img"
        aria-label={isOn ? "Ontario Move Over law slow down and change lanes" : "Move Over law slow to 60 and change lanes"}
      >
        <ArrowMarkers idPrefix={uid} />
        <rect x="0" y="0" width="360" height="138" rx="8" fill="#1E293B" />
        <line x1="0" y1="14" x2="360" y2="14" stroke="#FACC15" strokeWidth="2.4" />
        <line x1="0" y1="54" x2="360" y2="54" stroke="#F8FAFC" strokeWidth="2" strokeDasharray="10 8" className="anim-dash-rev" />
        <line x1="0" y1="94" x2="360" y2="94" stroke="#F8FAFC" strokeWidth="2.2" />
        <rect x="0" y="96" width="360" height="42" fill="#334155" />

        {/* Stopped Emergency / Recovery Vehicle with flashing lightbar */}
        <CarSprite x={246} y={114} angle={90} scale={0.92} tone="emergency" />
        <text x="246" y="135" textAnchor="middle" fill="#FCA5A5" fontSize="7" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          {isOn ? "EMERGENCY (RED·BLUE) / TOW (AMBER)" : "EMERGENCY / TOW (RED·BLUE·AMBER)"}
        </text>

        {/* Flowing lane-change path */}
        <path d={movePath} fill="none" stroke="#38BDF8" strokeWidth="2.6" strokeDasharray="6 4" className="anim-dash" markerEnd={`url(#${uid}-blue)`} />

        {/* Live Ego car signalling left and moving one lane away */}
        <MotionPathCar
          pathD={movePath}
          durationMs={3800}
          active={pb.active}
          phase={0.05}
          holdStart={0.05}
          holdEnd={0.12}
          resetKey={resetCount}
        >
          <CarSprite scale={0.86} tone="ego" signal="left" />
        </MotionPathCar>

        <rect x="122" y="18" width="96" height="22" rx="5" fill="#DC2626" />
        <text x="170" y="32.5" textAnchor="middle" fill="#FFFFFF" fontSize="9.2" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          {isOn ? "SLOW + MOVE" : "≤ 60 km/h"}
        </text>
      </svg>
    </DiagramShell>
  );
}

// ==================== 21. ANIMATED HIGH BEAMS (150 m / 60 m) ====================
function HighBeamDiagram() {
  const [dimmed, setDimmed] = useState(false);
  const pb = useDiagramPlayback(true);

  useStepAutoPlay(pb.active, 2100, () => {
    setDimmed((d) => !d);
  });

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="Night Driving · High-Beam Dimming Thresholds"
      interactive
      headerRight={<PlayPauseControl playing={pb.playing} onToggle={pb.toggle} label="high beam dimming animation" />}
      controls={
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setDimmed(false);
              pb.setPlaying(false);
            }}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
              !dimmed ? "bg-amber-500 text-slate-950 font-semibold" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            High Beams (Open Road)
          </button>
          <button
            type="button"
            onClick={() => {
              setDimmed(true);
              pb.setPlaying(false);
            }}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
              dimmed ? "bg-blue-btn text-white font-semibold" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Dimmed Low Beams (≤150m / ≤60m)
          </button>
        </div>
      }
      footer="Dim high beams at 150 m for oncoming cars and 60 m when following. Use full headlights (not DRLs) so tail lights turn on."
    >
      <svg viewBox="0 0 360 156" className="w-full h-auto block" role="img" aria-label="High beam dimming distances 150m oncoming and 60m following">
        <rect x="0" y="0" width="360" height="156" rx="8" fill="#020617" />

        {/* Top: Oncoming 150 m */}
        <rect x="8" y="8" width="344" height="66" rx="6" fill="#0F172A" stroke="#1E293B" strokeWidth="1" />
        <line x1="12" y1="41" x2="348" y2="41" stroke="#FACC15" strokeWidth="1.6" strokeDasharray="8 6" />
        {/* Dynamic beam cone */}
        <polygon
          points={dimmed ? "74,54 156,42 156,66" : "74,54 276,22 276,68"}
          fill={dimmed ? "#38BDF8" : "#FEF08A"}
          opacity={dimmed ? "0.26" : "0.24"}
        />
        <CarSprite x={54} y={54} angle={90} scale={0.76} tone="ego" />
        <CarSprite x={dimmed ? 228 : 302} y={28} angle={-90} scale={0.76} tone="other" smooth />
        <rect x="118" y="12" width="124" height="18" rx="4" fill="#1E293B" stroke={dimmed ? "#38BDF8" : "#FACC15"} strokeWidth="1" />
        <text x="180" y="24" textAnchor="middle" fill={dimmed ? "#7DD3FC" : "#FDE047"} fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          {dimmed ? "≤ 150 m → LOW BEAM" : "ONCOMING: DIM AT 150 m"}
        </text>

        {/* Bottom: Following 60 m */}
        <rect x="8" y="82" width="344" height="66" rx="6" fill="#0F172A" stroke="#1E293B" strokeWidth="1" />
        <polygon
          points={dimmed ? "104,118 168,108 168,128" : "104,118 248,96 248,138"}
          fill={dimmed ? "#38BDF8" : "#FEF08A"}
          opacity={dimmed ? "0.26" : "0.24"}
        />
        <CarSprite x={84} y={118} angle={90} scale={0.76} tone="ego" />
        <CarSprite x={dimmed ? 214 : 272} y={118} angle={90} scale={0.76} tone="other" smooth />
        <rect x="118" y="86" width="124" height="18" rx="4" fill="#1E293B" stroke={dimmed ? "#38BDF8" : "#FACC15"} strokeWidth="1" />
        <text x="180" y="98" textAnchor="middle" fill={dimmed ? "#7DD3FC" : "#FDE047"} fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          {dimmed ? "≤ 60 m → LOW BEAM" : "FOLLOWING: DIM AT 60 m"}
        </text>
      </svg>
    </DiagramShell>
  );
}

// ==================== 22. ANIMATED INTERACTIVE 3-POINT TURN (K-TURN) ====================
function ThreePointTurnDiagram() {
  const uid = useId().replace(/:/g, "");
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [autoCycle, setAutoCycle] = useState(true);
  const [resetCount, setResetCount] = useState(0);
  const pb = useDiagramPlayback(true);

  useStepAutoPlay(pb.active && autoCycle, 2700, () => {
    setStep((s) => (s === 3 ? 1 : ((s + 1) as 1 | 2 | 3)));
  });

  const stepCfg = {
    1: {
      pathD: "M64 118 Q154 116 178 36",
      reverse: false,
      signal: "left" as const,
      caption: "Step 1 — Forward Left: Stop at right curb, 360° scan, signal left, turn wheel full LEFT across the road to opposite curb.",
    },
    2: {
      pathD: "M178 36 Q212 64 238 118",
      reverse: true,
      signal: "right" as const,
      caption: "Step 2 — Reverse Right: Shift to Reverse, scan both ways, turn wheel full RIGHT and back smoothly toward the near curb.",
    },
    3: {
      pathD: "M238 118 Q186 116 146 44 H48",
      reverse: false,
      signal: "left" as const,
      caption: "Step 3 — Drive Away: Shift to Drive, check mirrors & blind spot, turn left and proceed smoothly in the opposite lane.",
    },
  }[step];

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="3-Point Turn · Residential Narrow Street"
      interactive
      headerRight={
        <PlayPauseControl
          playing={pb.playing}
          onToggle={() => {
            if (!pb.playing) setAutoCycle(true);
            pb.toggle();
          }}
          onRestart={() => {
            setStep(1);
            setAutoCycle(true);
            setResetCount((c) => c + 1);
            pb.setPlaying(true);
          }}
          label="3-point turn animation"
        />
      }
      controls={
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              [1, "1. Full Left"],
              [2, "2. Reverse Right"],
              [3, "3. Drive Away"],
            ] as const
          ).map(([n, label]) => (
            <button
              key={n}
              type="button"
              onClick={() => {
                setStep(n);
                setAutoCycle(false);
                setResetCount((c) => c + 1);
                pb.setPlaying(true);
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-mono font-semibold transition ${
                step === n ? "bg-blue-btn text-white shadow-sm" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      }
      footer={stepCfg.caption}
    >
      <svg viewBox="0 0 360 156" className="w-full h-auto block" role="img" aria-label={`Three-point turn step ${step}`}>
        <ArrowMarkers idPrefix={uid} />
        <rect x="0" y="0" width="360" height="156" rx="8" fill="#1E293B" />
        <rect x="0" y="0" width="360" height="14" fill="#475569" />
        <rect x="0" y="142" width="360" height="14" fill="#475569" />
        <line x1="0" y1="78" x2="360" y2="78" stroke="#FACC15" strokeWidth="2" strokeDasharray="10 8" opacity="0.7" />

        {/* Arc 1 */}
        <path
          d="M64 118 Q154 116 178 36"
          fill="none"
          stroke="#38BDF8"
          strokeWidth={step === 1 ? "3" : "2"}
          opacity={step === 1 ? 1 : 0.32}
          strokeDasharray={step === 1 ? "6 4" : undefined}
          className={step === 1 ? "anim-dash" : undefined}
          markerEnd={`url(#${uid}-blue)`}
        />
        <circle cx="136" cy="96" r="9.5" fill={step === 1 ? "#0B5ED7" : "#334155"} />
        <text x="136" y="99.5" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">1</text>

        {/* Arc 2 */}
        <path
          d="M178 36 Q212 64 238 118"
          fill="none"
          stroke="#FACC15"
          strokeWidth={step === 2 ? "3" : "2"}
          opacity={step === 2 ? 1 : 0.32}
          strokeDasharray="5 3"
          className={step === 2 ? "anim-dash" : undefined}
          markerEnd={`url(#${uid}-amber)`}
        />
        <circle cx="212" cy="76" r="9.5" fill={step === 2 ? "#B45309" : "#334155"} />
        <text x="212" y="79.5" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">2</text>

        {/* Arc 3 */}
        <path
          d="M238 118 Q186 116 146 44 H48"
          fill="none"
          stroke="#4ADE80"
          strokeWidth={step === 3 ? "3" : "2"}
          opacity={step === 3 ? 1 : 0.32}
          strokeDasharray={step === 3 ? "6 4" : undefined}
          className={step === 3 ? "anim-dash" : undefined}
          markerEnd={`url(#${uid}-green)`}
        />
        <circle cx="110" cy="44" r="9.5" fill={step === 3 ? "#15803D" : "#334155"} />
        <text x="110" y="47.5" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">3</text>

        {/* Animated car executing current step (including true REVERSE in Step 2!) */}
        <MotionPathCar
          pathD={stepCfg.pathD}
          durationMs={2200}
          active={pb.active}
          phase={0}
          holdStart={0.08}
          holdEnd={0.14}
          reverse={stepCfg.reverse}
          loop={false}
          resetKey={`${step}-${resetCount}`}
        >
          <CarSprite scale={0.78} tone="ego" signal={stepCfg.signal} />
        </MotionPathCar>
      </svg>
    </DiagramShell>
  );
}

// ==================== 23. ANIMATED WINTER (ABS & SKID RECOVERY) ====================
function WinterSkidDiagram() {
  const uid = useId().replace(/:/g, "");
  const [resetCount, setResetCount] = useState(0);
  const pb = useDiagramPlayback(true);

  const absPath = "M88 126 Q88 86 132 62 V28";
  const skidPath = "M260 124 C266 102 282 94 276 74 Q282 52 272 28";

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="Winter Control · ABS Braking & Rear Skid Recovery"
      headerRight={
        <PlayPauseControl
          playing={pb.playing}
          onToggle={pb.toggle}
          onRestart={() => {
            setResetCount((c) => c + 1);
            pb.setPlaying(true);
          }}
          label="winter control animation"
        />
      }
      footer="Bridges & overpasses freeze first (cold air underneath). Clear ALL snow off roof, windows, and lights."
    >
      <svg viewBox="0 0 360 162" className="w-full h-auto block" role="img" aria-label="ABS braking and skid recovery techniques">
        <ArrowMarkers idPrefix={uid} />

        {/* Panel A: ABS */}
        <rect x="0" y="0" width="175" height="162" rx="8" fill="#0F172A" stroke="#334155" strokeWidth="1" />
        <text x="10" y="18" fill="#38BDF8" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          A. ABS EMERGENCY STOP
        </text>
        <rect x="66" y="34" width="42" height="16" rx="4" fill="#DC2626" opacity="0.88" className="anim-pulse" />
        <text x="87" y="45" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">HAZARD</text>
        <path d={absPath} fill="none" stroke="#38BDF8" strokeWidth="2.4" strokeDasharray="6 4" className="anim-dash" markerEnd={`url(#${uid}-blue)`} />
        <MotionPathCar
          pathD={absPath}
          durationMs={3400}
          active={pb.active}
          phase={0.05}
          holdStart={0.08}
          holdEnd={0.18}
          resetKey={resetCount}
        >
          <CarSprite scale={0.72} tone="ego" />
        </MotionPathCar>
        <text x="10" y="142" fill="#E2E8F0" fontSize="8" fontWeight="600" fontFamily="Inter, sans-serif">
          STOMP &amp; HOLD FIRMLY
        </text>
        <text x="10" y="154" fill="#94A3B8" fontSize="7.5" fontFamily="Inter, sans-serif">
          Steer around · Never pump ABS
        </text>

        {/* Panel B: Rear Skid Recovery */}
        <rect x="185" y="0" width="175" height="162" rx="8" fill="#0F172A" stroke="#334155" strokeWidth="1" />
        <text x="195" y="18" fill="#FACC15" fontSize="9" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          B. REAR SKID RECOVERY
        </text>
        <ellipse cx="272" cy="86" rx="48" ry="20" fill="#38BDF8" opacity="0.18" stroke="#38BDF8" strokeWidth="1" strokeDasharray="3 3" />
        <path d={skidPath} fill="none" stroke="#4ADE80" strokeWidth="2.2" strokeDasharray="5 4" className="anim-dash" markerEnd={`url(#${uid}-green)`} />
        <MotionPathCar
          pathD={skidPath}
          durationMs={3400}
          active={pb.active}
          phase={0.05}
          holdStart={0.08}
          holdEnd={0.18}
          resetKey={resetCount}
        >
          <CarSprite scale={0.72} tone="ego" showWheels />
        </MotionPathCar>
        <text x="195" y="142" fill="#E2E8F0" fontSize="8" fontWeight="600" fontFamily="Inter, sans-serif">
          EASE OFF GAS · NO SLAM BRAKE
        </text>
        <text x="195" y="154" fill="#94A3B8" fontSize="7.5" fontFamily="Inter, sans-serif">
          Look &amp; steer where you want to go
        </text>
      </svg>
    </DiagramShell>
  );
}

// ==================== 24. ANIMATED 9-AND-3 STEERING & AIRBAG ZONE ====================
function SteeringDiagram() {
  const uid = useId().replace(/:/g, "");
  const pb = useDiagramPlayback(true);

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="Airbag-Safe Steering · 9 & 3 Hand Position"
      headerRight={<PlayPauseControl playing={pb.playing} onToggle={pb.toggle} label="steering wheel animation" />}
      footer="9-and-3 keeps wrists out of the central airbag deployment zone and gives balanced push-pull steering control."
    >
      <svg viewBox="0 0 360 156" className="w-full h-auto block" role="img" aria-label="9 and 3 airbag-safe steering wheel grip">
        <ArrowMarkers idPrefix={uid} />
        <rect x="0" y="0" width="360" height="156" rx="8" fill="#0F172A" />

        {/* Steering wheel centred at 112, 78 */}
        <g transform="translate(112 78)">
          {/* Animated gentle push-pull rotation on the rim + spokes (rotates around local 0,0 without fill-box) */}
          <g className="anim-wheel-rock">
            <circle cx="0" cy="0" r="54" fill="none" stroke="#CBD5E1" strokeWidth="10" />
            <line x1="-48" y1="4" x2="48" y2="4" stroke="#64748B" strokeWidth="9" />
            <line x1="0" y1="8" x2="0" y2="50" stroke="#64748B" strokeWidth="9" />
            <rect x="-64" y="-12" width="18" height="24" rx="7" fill="#0B5ED7" stroke="#93C5FD" strokeWidth="1.6" />
            <text x="-55" y="4" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">9</text>
            <rect x="46" y="-12" width="18" height="24" rx="7" fill="#0B5ED7" stroke="#93C5FD" strokeWidth="1.6" />
            <text x="55" y="4" textAnchor="middle" fill="#FFFFFF" fontSize="10" fontWeight="700" fontFamily="JetBrains Mono, monospace">3</text>
          </g>

          {/* Static centre airbag hub */}
          <circle cx="0" cy="0" r="22" fill="#1E293B" stroke="#EF4444" strokeWidth="2" strokeDasharray="4 2" />
          <text x="0" y="-2" textAnchor="middle" fill="#FCA5A5" fontSize="7" fontWeight="700" fontFamily="JetBrains Mono, monospace">
            AIRBAG
          </text>
          <text x="0" y="8" textAnchor="middle" fill="#94A3B8" fontSize="6.5" fontFamily="JetBrains Mono, monospace">
            CLEAR
          </text>

          {/* Push-pull curved arrows */}
          <path d="M-44 -34 A55 55 0 0 1 -16 -52" fill="none" stroke="#4ADE80" strokeWidth="2.4" strokeDasharray="5 3" className="anim-dash" markerEnd={`url(#${uid}-green)`} />
          <path d="M44 34 A55 55 0 0 1 16 52" fill="none" stroke="#38BDF8" strokeWidth="2.4" strokeDasharray="5 3" className="anim-dash" markerEnd={`url(#${uid}-blue)`} />
        </g>

        {/* Explanatory callouts on right */}
        <g transform="translate(200 24)">
          <rect x="0" y="0" width="146" height="108" rx="8" fill="#1E293B" stroke="#334155" strokeWidth="1" />
          <text x="12" y="22" fill="#38BDF8" fontSize="9.5" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
            PUSH-PULL METHOD
          </text>
          <text x="12" y="40" fill="#E2E8F0" fontSize="8.5" fontFamily="Inter, sans-serif">
            • Left hand pushes up
          </text>
          <text x="12" y="55" fill="#E2E8F0" fontSize="8.5" fontFamily="Inter, sans-serif">
            • Right hand pulls down
          </text>
          <text x="12" y="70" fill="#E2E8F0" fontSize="8.5" fontFamily="Inter, sans-serif">
            • Never cross over airbag
          </text>
          <text x="12" y="92" fill="#FACC15" fontSize="8" fontFamily="JetBrains Mono, monospace">
            25+ cm chest → wheel gap
          </text>
        </g>
      </svg>
    </DiagramShell>
  );
}

// ==================== 25. ANIMATED MULTI-CASE ALL-WAY STOP (6 SCENARIOS + EDGE CASES) ====================
type AllWayCase = "first" | "tie" | "facing" | "fourway" | "ped" | "dark";

function AllWayStopDiagram({ provinceId = "ns" }: { provinceId?: ProvinceId }) {
  const uid = useId().replace(/:/g, "");
  const isOn = provinceId === "on";
  const [scenario, setScenario] = useState<AllWayCase>("first");
  const [resetCount, setResetCount] = useState(0);
  const pb = useDiagramPlayback(true);

  const meta: Record<
    AllWayCase,
    {
      label: string;
      isEdge?: boolean;
      duration: number;
      badge: string;
      badgeTone: string;
      caption: string;
    }
  > = {
    first: {
      label: "1st-to-Stop",
      duration: 6600,
      badge: "1ST STOPPED GOES 1ST",
      badgeTone: "#4ADE80",
      caption: "Sequential Arrival: West car completes its stop 1st → crosses first. You (South) stopped 2nd → cross 2nd. North car stopped 3rd → goes last.",
    },
    tie: {
      label: "2-Car Tie (Right)",
      duration: 5800,
      badge: "TIE → YIELD TO RIGHT",
      badgeTone: "#FACC15",
      caption: "Simultaneous Arrival (Tie): You (South) and the East car stop at the exact same instant. Yield to the driver on your RIGHT, then proceed.",
    },
    facing: {
      label: "Facing · Left Yields",
      duration: 6000,
      badge: "STRAIGHT > LEFT TURN",
      badgeTone: "#38BDF8",
      caption: "Facing Cars (Tie): Both arrive simultaneously — the oncoming straight car goes 1st while you hold with STRAIGHT front wheels, then turn left 2nd.",
    },
    fourway: {
      label: "Edge: 4-Way Tie",
      isEdge: true,
      duration: 7400,
      badge: "4-WAY TIE · EYE CONTACT",
      badgeTone: "#FACC15",
      caption: "Edge Case — 4-Way Deadlock: All 4 cars arrive simultaneously. Make eye contact, inch gently forward to establish intent (or hold if another commits), then clear one by one.",
    },
    ped: {
      label: "Edge: Pedestrian",
      isEdge: true,
      duration: 6200,
      badge: "PEDESTRIAN GOES FIRST",
      badgeTone: "#F87171",
      caption: "Edge Case — Pedestrian in Crosswalk: Even when you stopped 1st among cars, a pedestrian in a marked or unmarked crosswalk ALWAYS has top priority.",
    },
    dark: {
      label: "Edge: Power Out",
      isEdge: true,
      duration: 6000,
      badge: "DARK LIGHT = ALL-WAY",
      badgeTone: "#F87171",
      caption: isOn
        ? "Edge Case — Dark Traffic Lights: During an Ontario power outage, dead signals legally become an ALL-WAY STOP. Come to a full stop and follow normal tie rules."
        : "Edge Case — Dark Traffic Lights: During a Nova Scotia storm outage, dead signals legally become an ALL-WAY STOP. Come to a full stop and follow normal tie rules.",
    },
  };

  const cur = meta[scenario];
  const clock = useSceneClock(pb.active, cur.duration, `${scenario}-${resetCount}`);

  // Standard stop-line & cross-through paths (center = 180, 118)
  // Southbound lane x=162 | Northbound lane x=198 | Westbound lane y=100 | Eastbound lane y=136
  // Stop positions: South (198,184) | North (162,52) | East (246,100) | West (114,136)
  const southStraight = "M198 222 V14";
  const southLeft = "M198 222 V130 Q198 100 162 100 H22";
  const southRight = "M198 222 V158 Q198 136 222 136 H338";
  const northStraight = "M162 14 V222";
  const eastStraight = "M338 100 H22";
  const westStraight = "M22 136 H338";

  // Helper badge pill inside SVG
  const OrderTag = ({
    x,
    y,
    text,
    bg,
    fg = "#FFFFFF",
  }: {
    x: number;
    y: number;
    text: string;
    bg: string;
    fg?: string;
  }) => (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-26" y="-9" width="52" height="18" rx="4" fill={bg} opacity="0.95" />
      <text
        x="0"
        y="3"
        textAnchor="middle"
        fill={fg}
        fontSize="7.6"
        fontWeight="700"
        fontFamily="JetBrains Mono, monospace"
      >
        {text}
      </text>
    </g>
  );

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="All-Way Stops · Turn Order & Edge Cases"
      interactive
      headerRight={
        <PlayPauseControl
          playing={pb.playing}
          onToggle={pb.toggle}
          onRestart={() => {
            setResetCount((c) => c + 1);
            pb.setPlaying(true);
          }}
          label="all-way stop scenario animation"
        />
      }
      controls={
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(meta) as AllWayCase[]).map((id) => {
            const item = meta[id];
            const on = scenario === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setScenario(id);
                  setResetCount((c) => c + 1);
                  pb.setPlaying(true);
                }}
                aria-pressed={on}
                className={`rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                  on
                    ? item.isEdge
                      ? "bg-amber-500 text-slate-950 font-semibold shadow-sm"
                      : "bg-blue-btn text-white shadow-sm"
                    : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      }
      progressBar={<SceneProgressBar clock={clock} />}
      footer={cur.caption}
    >
      <svg viewBox="0 0 360 236" className="w-full h-auto block" role="img" aria-label={`All-way stop scenario: ${cur.label}`}>
        <ArrowMarkers idPrefix={uid} />
        <rect x="0" y="0" width="360" height="236" rx="8" fill="#0F172A" />

        {/* Roads */}
        <rect x="144" y="0" width="72" height="236" fill="#1E293B" />
        <rect x="0" y="82" width="360" height="72" fill="#1E293B" />

        {/* Yellow centre lines */}
        <line x1="180" y1="0" x2="180" y2="72" stroke="#FACC15" strokeWidth="2.2" />
        <line x1="180" y1="164" x2="180" y2="236" stroke="#FACC15" strokeWidth="2.2" />
        <line x1="0" y1="118" x2="134" y2="118" stroke="#FACC15" strokeWidth="2.2" />
        <line x1="226" y1="118" x2="360" y2="118" stroke="#FACC15" strokeWidth="2.2" />

        {/* Crosswalk stripes on all 4 legs */}
        <g stroke="#E2E8F0" strokeWidth="2" strokeDasharray="3 3" opacity="0.55">
          <line x1="146" y1="158" x2="214" y2="158" />
          <line x1="146" y1="78" x2="214" y2="78" />
          <line x1="220" y1="84" x2="220" y2="152" />
          <line x1="140" y1="84" x2="140" y2="152" />
        </g>

        {/* Highlight East crosswalk in Pedestrian edge case */}
        {scenario === "ped" && (
          <rect
            x="215"
            y="84"
            width="11"
            height="68"
            rx="2.5"
            fill="#F59E0B"
            opacity="0.32"
            stroke="#FBBF24"
            strokeWidth="1.2"
            className="anim-pulse"
          />
        )}

        {/* Crisp white stop lines */}
        <line x1="182" y1="164" x2="214" y2="164" stroke="#F8FAFC" strokeWidth="3" />
        <line x1="146" y1="72" x2="178" y2="72" stroke="#F8FAFC" strokeWidth="3" />
        <line x1="226" y1="84" x2="226" y2="116" stroke="#F8FAFC" strokeWidth="3" />
        <line x1="134" y1="120" x2="134" y2="152" stroke="#F8FAFC" strokeWidth="3" />

        {/* 4-Way STOP signs OR Dark Traffic Signals (Power Out edge case) */}
        {scenario === "dark" ? (
          <g>
            {/* Dark overhead signal gantry across center */}
            <line x1="132" y1="70" x2="228" y2="166" stroke="#475569" strokeWidth="1.4" strokeDasharray="3 3" />
            <g transform="translate(180 118)">
              <rect x="-18" y="-9" width="36" height="18" rx="4" fill="#020617" stroke="#64748B" strokeWidth="1.4" />
              <circle cx="-10" cy="0" r="3.6" fill="#1E293B" stroke="#475569" strokeWidth="0.8" />
              <circle cx="0" cy="0" r="3.6" fill="#1E293B" stroke="#475569" strokeWidth="0.8" />
              <circle cx="10" cy="0" r="3.6" fill="#1E293B" stroke="#475569" strokeWidth="0.8" />
            </g>
            <rect x="8" y="14" width="124" height="22" rx="4" fill="#450A0A" stroke="#EF4444" strokeWidth="1" className="anim-pulse" />
            <text x="70" y="28" textAnchor="middle" fill="#FCA5A5" fontSize="7.6" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              ⚡ POWER OUT · DARK LIGHT
            </text>
          </g>
        ) : (
          <>
            <MiniStopSign x={228} y={172} />
            <MiniStopSign x={132} y={64} />
            <MiniStopSign x={232} y={68} />
            <MiniStopSign x={128} y={168} />
          </>
        )}

        {/* === SCENARIO 1: FIRST-TO-STOP ORDER === */}
        {scenario === "first" && (
          <>
            <OrderTag x={66} y={184} text="1ST · W" bg="#15803D" />
            <OrderTag x={286} y={196} text="2ND · YOU" bg="#0B5ED7" />
            <OrderTag x={72} y={42} text="3RD · N" bg="#B45309" />

            {/* West car 1st: stop at x=114 (u=0.29), then cross */}
            <SceneActor
              clock={clock}
              pathD={westStraight}
              segments={[
                { t0: 0.0, t1: 0.1, u0: 0.0, u1: 0.29 },
                { t0: 0.1, t1: 0.19, u0: 0.29, u1: 0.29 },
                { t0: 0.19, t1: 0.45, u0: 0.29, u1: 1.0 },
              ]}
              fadeEdges
            >
              <CarSprite scale={0.78} tone="other" />
            </SceneActor>

            {/* Ego South 2nd: stop at y=184 (u=0.18), wait until West clears, then cross */}
            <SceneActor
              clock={clock}
              pathD={southStraight}
              segments={[
                { t0: 0.04, t1: 0.18, u0: 0.0, u1: 0.18 },
                { t0: 0.18, t1: 0.44, u0: 0.18, u1: 0.18 },
                { t0: 0.44, t1: 0.72, u0: 0.18, u1: 1.0 },
              ]}
            >
              <CarSprite scale={0.8} tone="ego" />
            </SceneActor>

            {/* North car 3rd: stop at y=52 (u=0.18), wait until Ego clears, then cross */}
            <SceneActor
              clock={clock}
              pathD={northStraight}
              segments={[
                { t0: 0.08, t1: 0.24, u0: 0.0, u1: 0.18 },
                { t0: 0.24, t1: 0.68, u0: 0.18, u1: 0.18 },
                { t0: 0.68, t1: 0.96, u0: 0.18, u1: 1.0 },
              ]}
              fadeEdges
            >
              <CarSprite scale={0.78} tone="parked" />
            </SceneActor>
          </>
        )}

        {/* === SCENARIO 2: 2-CAR TIE (YIELD TO RIGHT) === */}
        {scenario === "tie" && (
          <>
            <path d="M244 100 H128" fill="none" stroke="#4ADE80" strokeWidth="2.4" strokeDasharray="6 4" className="anim-dash" markerEnd={`url(#${uid}-green)`} />
            <OrderTag x={294} y={44} text="1ST · RIGHT" bg="#15803D" />
            <OrderTag x={286} y={196} text="2ND · YIELD" bg="#0B5ED7" />

            {/* East car (on Ego's RIGHT) stops simultaneously, goes 1st */}
            <SceneActor
              clock={clock}
              pathD={eastStraight}
              segments={[
                { t0: 0.0, t1: 0.16, u0: 0.0, u1: 0.29 },
                { t0: 0.16, t1: 0.28, u0: 0.29, u1: 0.29 },
                { t0: 0.28, t1: 0.6, u0: 0.29, u1: 1.0 },
              ]}
              fadeEdges
            >
              <CarSprite scale={0.8} tone="other" />
            </SceneActor>

            {/* Ego (South) stops simultaneously, yields to East, goes 2nd */}
            <SceneActor
              clock={clock}
              pathD={southStraight}
              segments={[
                { t0: 0.0, t1: 0.16, u0: 0.0, u1: 0.18 },
                { t0: 0.16, t1: 0.58, u0: 0.18, u1: 0.18 },
                { t0: 0.58, t1: 0.94, u0: 0.18, u1: 1.0 },
              ]}
            >
              <CarSprite scale={0.8} tone="ego" />
            </SceneActor>
          </>
        )}

        {/* === SCENARIO 3: FACING CARS — LEFT TURN YIELDS === */}
        {scenario === "facing" && (
          <>
            <path d="M162 56 V176" fill="none" stroke="#4ADE80" strokeWidth="2.2" strokeDasharray="6 4" className="anim-dash" markerEnd={`url(#${uid}-green)`} />
            <path d="M198 176 V130 Q198 100 162 100 H88" fill="none" stroke="#38BDF8" strokeWidth="2.2" strokeDasharray="6 4" className="anim-dash" markerEnd={`url(#${uid}-blue)`} />
            <OrderTag x={72} y={42} text="1ST · STR" bg="#15803D" />
            <OrderTag x={286} y={196} text="2ND · LEFT" bg="#0B5ED7" />

            {/* Oncoming straight car goes 1st */}
            <SceneActor
              clock={clock}
              pathD={northStraight}
              segments={[
                { t0: 0.0, t1: 0.16, u0: 0.0, u1: 0.18 },
                { t0: 0.16, t1: 0.26, u0: 0.18, u1: 0.18 },
                { t0: 0.26, t1: 0.58, u0: 0.18, u1: 1.0 },
              ]}
              fadeEdges
            >
              <CarSprite scale={0.78} tone="other" />
            </SceneActor>

            {/* Ego waits with STRAIGHT front wheels & left blinker, then turns left 2nd */}
            <SceneActor
              clock={clock}
              pathD={southLeft}
              segments={[
                { t0: 0.0, t1: 0.16, u0: 0.0, u1: 0.14 },
                { t0: 0.16, t1: 0.56, u0: 0.14, u1: 0.14 },
                { t0: 0.56, t1: 0.94, u0: 0.14, u1: 1.0 },
              ]}
            >
              <CarSprite scale={0.8} tone="ego" signal="left" wheelAngle={0} showWheels />
            </SceneActor>
          </>
        )}

        {/* === SCENARIO 4: EDGE — 4-WAY SIMULTANEOUS DEADLOCK === */}
        {scenario === "fourway" && (
          <>
            <OrderTag x={286} y={196} text="1ST · INCH" bg="#0B5ED7" />
            <OrderTag x={294} y={44} text="2ND · E" bg="#15803D" />
            <OrderTag x={72} y={42} text="3RD · N" bg="#B45309" />
            <OrderTag x={66} y={184} text="4TH · W" bg="#475569" />

            {/* Ego inches forward gently (0.20..0.28) to break tie, then goes 1st */}
            <SceneActor
              clock={clock}
              pathD={southStraight}
              segments={[
                { t0: 0.0, t1: 0.12, u0: 0.0, u1: 0.18 },
                { t0: 0.12, t1: 0.2, u0: 0.18, u1: 0.18 },
                { t0: 0.2, t1: 0.27, u0: 0.18, u1: 0.23 },
                { t0: 0.27, t1: 0.5, u0: 0.23, u1: 1.0 },
              ]}
            >
              <CarSprite scale={0.78} tone="ego" />
            </SceneActor>

            {/* East car goes 2nd */}
            <SceneActor
              clock={clock}
              pathD={eastStraight}
              segments={[
                { t0: 0.0, t1: 0.12, u0: 0.0, u1: 0.29 },
                { t0: 0.12, t1: 0.46, u0: 0.29, u1: 0.29 },
                { t0: 0.46, t1: 0.68, u0: 0.29, u1: 1.0 },
              ]}
              fadeEdges
            >
              <CarSprite scale={0.76} tone="other" />
            </SceneActor>

            {/* North car goes 3rd */}
            <SceneActor
              clock={clock}
              pathD={northStraight}
              segments={[
                { t0: 0.0, t1: 0.12, u0: 0.0, u1: 0.18 },
                { t0: 0.12, t1: 0.64, u0: 0.18, u1: 0.18 },
                { t0: 0.64, t1: 0.84, u0: 0.18, u1: 1.0 },
              ]}
              fadeEdges
            >
              <CarSprite scale={0.76} tone="parked" />
            </SceneActor>

            {/* West car goes 4th */}
            <SceneActor
              clock={clock}
              pathD={westStraight}
              segments={[
                { t0: 0.0, t1: 0.12, u0: 0.0, u1: 0.29 },
                { t0: 0.12, t1: 0.78, u0: 0.29, u1: 0.29 },
                { t0: 0.78, t1: 0.98, u0: 0.29, u1: 1.0 },
              ]}
              fadeEdges
            >
              <CarSprite scale={0.76} tone="other" />
            </SceneActor>
          </>
        )}

        {/* === SCENARIO 5: EDGE — PEDESTRIAN OVERRIDES VEHICLE ORDER === */}
        {scenario === "ped" && (
          <>
            <path d="M198 176 V158 Q198 136 224 136 H312" fill="none" stroke="#38BDF8" strokeWidth="2.2" strokeDasharray="6 4" className="anim-dash" markerEnd={`url(#${uid}-blue)`} />
            <OrderTag x={294} y={44} text="1ST · PED" bg="#B45309" />
            <OrderTag x={286} y={196} text="WAIT · YOU" bg="#0B5ED7" />

            {/* Pedestrian walks South -> North across East crosswalk (priority #1!) */}
            <SceneActor
              clock={clock}
              pathD="M220 156 V82"
              startAt={0.08}
              endAt={0.56}
              fixedAngle={90}
              fadeEdges
            >
              <PedestrianSprite />
            </SceneActor>

            {/* Ego stopped 1st among cars, MUST HOLD until pedestrian finishes crossing, then turns right */}
            <SceneActor
              clock={clock}
              pathD={southRight}
              segments={[
                { t0: 0.0, t1: 0.14, u0: 0.0, u1: 0.18 },
                { t0: 0.14, t1: 0.56, u0: 0.18, u1: 0.18 },
                { t0: 0.56, t1: 0.9, u0: 0.18, u1: 1.0 },
              ]}
            >
              <CarSprite scale={0.8} tone="ego" signal="right" />
            </SceneActor>

            {/* West car stopped 2nd, waits politely behind stop line */}
            <SceneActor
              clock={clock}
              pathD={westStraight}
              segments={[
                { t0: 0.06, t1: 0.2, u0: 0.0, u1: 0.29 },
                { t0: 0.2, t1: 0.72, u0: 0.29, u1: 0.29 },
                { t0: 0.72, t1: 0.98, u0: 0.29, u1: 1.0 },
              ]}
              fadeEdges
            >
              <CarSprite scale={0.76} tone="other" />
            </SceneActor>
          </>
        )}

        {/* === SCENARIO 6: EDGE — DARK TRAFFIC LIGHTS (POWER OUTAGE) === */}
        {scenario === "dark" && (
          <>
            <OrderTag x={294} y={44} text="1ST · STOP" bg="#15803D" />
            <OrderTag x={286} y={196} text="2ND · STOP" bg="#0B5ED7" />

            {/* East car comes to FULL STOP at dark light, proceeds 1st */}
            <SceneActor
              clock={clock}
              pathD={eastStraight}
              segments={[
                { t0: 0.0, t1: 0.18, u0: 0.0, u1: 0.29 },
                { t0: 0.18, t1: 0.3, u0: 0.29, u1: 0.29 },
                { t0: 0.3, t1: 0.62, u0: 0.29, u1: 1.0 },
              ]}
              fadeEdges
            >
              <CarSprite scale={0.8} tone="other" />
            </SceneActor>

            {/* Ego comes to FULL STOP at dark light, proceeds 2nd */}
            <SceneActor
              clock={clock}
              pathD={southStraight}
              segments={[
                { t0: 0.02, t1: 0.18, u0: 0.0, u1: 0.18 },
                { t0: 0.18, t1: 0.58, u0: 0.18, u1: 0.18 },
                { t0: 0.58, t1: 0.94, u0: 0.18, u1: 1.0 },
              ]}
            >
              <CarSprite scale={0.8} tone="ego" />
            </SceneActor>
          </>
        )}

        {/* Bottom-left status badge (strictly clear of road x=144..216) */}
        <rect x="8" y="206" width="130" height="22" rx="5" fill="#0F172A" stroke={cur.badgeTone} strokeWidth="1" />
        <text x="73" y="220" textAnchor="middle" fill={cur.badgeTone} fontSize="7" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          {cur.badge}
        </text>
      </svg>
    </DiagramShell>
  );
}

// ==================== 26. INTERACTIVE TRUCK NO-ZONES & WIDE RIGHT TURN ====================
function TruckNoZoneDiagram() {
  const uid = useId().replace(/:/g, "");
  const modes = ["nozones", "wideturn", "gap"] as const;
  const [mode, setMode] = useState<(typeof modes)[number]>("nozones");
  const pb = useDiagramPlayback(true);
  const [resetCount, setResetCount] = useState(0);

  const info = {
    nozones: {
      label: "4 No-Zones",
      caption: "If you cannot see the driver’s face in their side mirror, they cannot see you. The RIGHT side blind spot spans 2 full lanes.",
    },
    wideturn: {
      label: "Wide Right Turn",
      caption: "Articulated trailers track sharply inside on right turns — NEVER squeeze between a turning truck and the right curb.",
    },
    gap: {
      label: "60 m Hwy Gap",
      caption: "Leave at least 60 m behind a transport truck on highways so you can see around it and stop safely.",
    },
  }[mode];

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="Large Trucks · Blind Spots, Off-Tracking & Following Gap"
      interactive
      headerRight={
        <PlayPauseControl
          playing={pb.playing}
          onToggle={pb.toggle}
          onRestart={() => {
            setResetCount((c) => c + 1);
            pb.setPlaying(true);
          }}
          label="truck safety animation"
        />
      }
      controls={
        <div className="flex flex-wrap gap-1.5">
          {modes.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                setMode(m);
                setResetCount((c) => c + 1);
              }}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                mode === m ? "bg-blue-btn text-white shadow-sm" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {m === "nozones" ? "4 No-Zones" : m === "wideturn" ? "Wide Right Turn" : "60 m Hwy Gap"}
            </button>
          ))}
        </div>
      }
      footer={info.caption}
    >
      <svg viewBox="0 0 360 198" className="w-full h-auto block" role="img" aria-label={`Truck safety diagram: ${info.label}`}>
        <ArrowMarkers idPrefix={uid} />
        <rect x="0" y="0" width="360" height="198" rx="8" fill="#1E293B" />

        {mode === "nozones" && (
          <>
            {/* Three vertical highway lanes */}
            <line x1="90" y1="0" x2="90" y2="198" stroke="#F8FAFC" strokeWidth="1.6" strokeDasharray="8 8" opacity="0.55" />
            <line x1="220" y1="0" x2="220" y2="198" stroke="#F8FAFC" strokeWidth="1.6" strokeDasharray="8 8" opacity="0.55" />

            {/* 4 Red No-Zone wedges */}
            {/* Front No-Zone */}
            <rect x="134" y="12" width="42" height="32" rx="4" fill="#EF4444" opacity="0.34" stroke="#F87171" strokeWidth="1.2" strokeDasharray="4 2" className="anim-pulse" />
            <text x="155" y="31" textAnchor="middle" fill="#FCA5A5" fontSize="7.2" fontWeight="700" fontFamily="JetBrains Mono, monospace">FRONT</text>
            {/* Rear No-Zone */}
            <rect x="134" y="144" width="42" height="44" rx="4" fill="#EF4444" opacity="0.34" stroke="#F87171" strokeWidth="1.2" strokeDasharray="4 2" className="anim-pulse" />
            <text x="155" y="168" textAnchor="middle" fill="#FCA5A5" fontSize="7.2" fontWeight="700" fontFamily="JetBrains Mono, monospace">REAR</text>
            {/* Left side small No-Zone */}
            <polygon points="134,58 76,78 76,126 134,112" fill="#F59E0B" opacity="0.3" stroke="#FBBF24" strokeWidth="1.2" strokeDasharray="4 2" className="anim-pulse" />
            <text x="104" y="99" textAnchor="middle" fill="#FDE68A" fontSize="7" fontWeight="700" fontFamily="JetBrains Mono, monospace">LEFT</text>
            {/* Right side HUGE No-Zone */}
            <polygon points="176,58 298,84 298,170 176,144" fill="#EF4444" opacity="0.4" stroke="#F87171" strokeWidth="1.5" strokeDasharray="4 2" className="anim-pulse" />
            <text x="242" y="114" textAnchor="middle" fill="#FECACA" fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">HUGE RIGHT</text>
            <text x="242" y="126" textAnchor="middle" fill="#FECACA" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">BLIND SPOT</text>

            {/* Articulated Semi-Truck (tractor + trailer) */}
            <g transform="translate(155 94)">
              {/* Cab */}
              <rect x="-15" y="-44" width="30" height="22" rx="4" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
              <rect x="-12" y="-40" width="24" height="7" rx="1.5" fill="#0F172A" />
              <rect x="-18" y="-36" width="3" height="6" rx="1" fill="#94A3B8" />
              <rect x="15" y="-36" width="3" height="6" rx="1" fill="#94A3B8" />
              {/* Trailer */}
              <rect x="-16" y="-19" width="32" height="64" rx="3" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.2" />
              <text x="0" y="15" textAnchor="middle" fill="#1E293B" fontSize="7" fontWeight="800" fontFamily="Space Grotesk, sans-serif">53’</text>
              <text x="0" y="24" textAnchor="middle" fill="#334155" fontSize="5.8" fontWeight="700" fontFamily="JetBrains Mono, monospace">TRUCK</text>
            </g>

            {/* Passing car in safe left lane beyond blind spot */}
            <MotionPathCar pathD="M58 184 V14" durationMs={4600} active={pb.active} phase={0.1} holdStart={0} holdEnd={0} resetKey={resetCount}>
              <CarSprite scale={0.78} tone="ego" />
            </MotionPathCar>
            <g>
              <rect x="6" y="84" width="32" height="26" rx="4" fill="#0F172A" opacity="0.88" stroke="#4ADE80" strokeWidth="1" />
              <text x="22" y="95" textAnchor="middle" fill="#86EFAC" fontSize="6.6" fontWeight="700" fontFamily="JetBrains Mono, monospace">PASS</text>
              <text x="22" y="104" textAnchor="middle" fill="#86EFAC" fontSize="6.6" fontWeight="700" fontFamily="JetBrains Mono, monospace">LEFT</text>
            </g>
          </>
        )}

        {mode === "wideturn" && (
          <>
            {/* Intersection corner */}
            <rect x="172" y="108" width="188" height="90" fill="#334155" />
            <rect x="164" y="100" width="196" height="10" rx="3" fill="#CBD5E1" />
            <path d="M164 110 Q164 100 174 100" fill="none" stroke="#CBD5E1" strokeWidth="10" />
            <line x1="78" y1="0" x2="78" y2="198" stroke="#FACC15" strokeWidth="2.4" />
            <line x1="78" y1="62" x2="360" y2="62" stroke="#FACC15" strokeWidth="2.4" />

            {/* Truck wide-turn path */}
            <path d="M138 176 C128 112 138 78 214 78 H332" fill="none" stroke="#FACC15" strokeWidth="2.5" strokeDasharray="6 4" className="anim-dash" markerEnd={`url(#${uid}-amber)`} />
            {/* Danger pinch zone */}
            <polygon points="150,104 166,104 166,158 148,142" fill="#EF4444" opacity="0.45" className="anim-pulse" />
            <rect x="192" y="128" width="142" height="44" rx="6" fill="#450A0A" stroke="#EF4444" strokeWidth="1.2" />
            <text x="263" y="146" textAnchor="middle" fill="#FCA5A5" fontSize="8" fontWeight="700" fontFamily="JetBrains Mono, monospace">✕ CRUSH / SQUEEZE ZONE</text>
            <text x="263" y="160" textAnchor="middle" fill="#FECACA" fontSize="7" fontFamily="Inter, sans-serif">Trailer cuts close to right curb</text>

            {/* Tractor already curving right, trailer still angled */}
            <g transform="translate(158 84) rotate(68)">
              <rect x="-12" y="-18" width="24" height="22" rx="3" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
              <rect x="-9" y="-15" width="18" height="6" rx="1" fill="#0F172A" />
            </g>
            <g transform="translate(132 128) rotate(22)">
              <rect x="-13" y="-26" width="26" height="52" rx="3" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.2" />
            </g>

            {/* Ego waits back safely */}
            <CarSprite x={136} y={176} angle={0} scale={0.78} tone="ego" />
            <line x1="112" y1="152" x2="156" y2="152" stroke="#4ADE80" strokeWidth="2.2" />
            <text x="68" y="178" textAnchor="middle" fill="#86EFAC" fontSize="7.4" fontWeight="700" fontFamily="JetBrains Mono, monospace">WAIT BACK</text>
          </>
        )}

        {mode === "gap" && (
          <>
            <line x1="0" y1="42" x2="360" y2="42" stroke="#FACC15" strokeWidth="2.4" />
            <line x1="0" y1="118" x2="360" y2="118" stroke="#F8FAFC" strokeWidth="2" strokeDasharray="10 8" className="anim-dash-rev" />
            {/* Semi truck right side */}
            <g transform="translate(278 82) rotate(90)">
              <rect x="-13" y="-42" width="26" height="20" rx="3" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
              <rect x="-14" y="-19" width="28" height="54" rx="3" fill="#CBD5E1" stroke="#64748B" strokeWidth="1.2" />
            </g>
            {/* Ego far back */}
            <CarSprite x={64} y={82} angle={90} scale={0.88} tone="ego" />
            {/* 60m gap bar */}
            <line x1="90" y1="138" x2="232" y2="138" stroke="#4ADE80" strokeWidth="2.2" markerStart={`url(#${uid}-green)`} markerEnd={`url(#${uid}-green)`} />
            <rect x="118" y="126" width="88" height="22" rx="5" fill="#052E16" stroke="#22C55E" strokeWidth="1" />
            <text x="162" y="140.5" textAnchor="middle" fill="#86EFAC" fontSize="8.8" fontWeight="700" fontFamily="JetBrains Mono, monospace">≥ 60 m GAP</text>
            <text x="180" y="172" textAnchor="middle" fill="#CBD5E1" fontSize="8" fontFamily="Inter, sans-serif">
              Stay far enough back to see the truck’s side mirrors &amp; the road ahead
            </text>
          </>
        )}
      </svg>
    </DiagramShell>
  );
}

// ==================== 27. INTERACTIVE SPECIALIZED PAVEMENT MARKINGS ====================
function SpecializedMarkingsDiagram() {
  const uid = useId().replace(/:/g, "");
  const modes = ["twoway", "hov", "bikebox", "teeth"] as const;
  const [mode, setMode] = useState<(typeof modes)[number]>("twoway");
  const pb = useDiagramPlayback(true);

  const cfg = {
    twoway: {
      title: "Two-Way Turn Lane",
      caption: "Solid outer + broken inner yellow lines: shared for LEFT turns only. Never cruise straight through or use it to pass.",
    },
    hov: {
      title: "HOV / Bus ◇ Lane",
      caption: "White painted diamond (◇) reserves the lane for transit buses, carpools, or taxis during posted hours.",
    },
    bikebox: {
      title: "Green Bike Box",
      caption: "Stop behind the white stop bar BEFORE the green box on red so cyclists can wait safely ahead of turning cars.",
    },
    teeth: {
      title: "Shark’s-Teeth Yield",
      caption: "Row of white triangles pointing toward you marks the exact yield line at roundabouts and yield ramps.",
    },
  }[mode];

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="Specialized Markings · Centre Turn, HOV, Bike Box & Yield Teeth"
      interactive
      headerRight={<PlayPauseControl playing={pb.playing} onToggle={pb.toggle} label="specialized markings animation" />}
      controls={
        <div className="flex flex-wrap gap-1.5">
          {modes.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setMode(m)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                mode === m ? "bg-blue-btn text-white shadow-sm" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {m === "twoway" ? "Two-Way Turn" : m === "hov" ? "HOV / Bus ◇" : m === "bikebox" ? "Bike Box" : "Shark’s Teeth"}
            </button>
          ))}
        </div>
      }
      footer={cfg.caption}
    >
      <svg viewBox="0 0 360 170" className="w-full h-auto block" role="img" aria-label={`Pavement marking: ${cfg.title}`}>
        <ArrowMarkers idPrefix={uid} />
        <rect x="0" y="0" width="360" height="170" rx="8" fill="#1E293B" />

        {mode === "twoway" && (
          <>
            {/* Solid outer + broken inner yellow lines defining centre lane */}
            <line x1="138" y1="0" x2="138" y2="170" stroke="#FACC15" strokeWidth="2.4" />
            <line x1="145" y1="0" x2="145" y2="170" stroke="#FACC15" strokeWidth="2" strokeDasharray="8 6" />
            <line x1="215" y1="0" x2="215" y2="170" stroke="#FACC15" strokeWidth="2" strokeDasharray="8 6" />
            <line x1="222" y1="0" x2="222" y2="170" stroke="#FACC15" strokeWidth="2.4" />
            <rect x="146" y="0" width="68" height="170" fill="#FACC15" opacity="0.06" />

            {/* Opposing turn arrows painted in centre lane */}
            <path d="M180 54 V34 Q180 28 190 28 H198" fill="none" stroke="#F8FAFC" strokeWidth="2.5" opacity="0.6" markerEnd={`url(#${uid}-white)`} />
            <path d="M180 116 V94 Q180 86 168 86 H160" fill="none" stroke="#F8FAFC" strokeWidth="2.5" opacity="0.6" markerEnd={`url(#${uid}-white)`} />

            {/* Ego car entering close to turn */}
            <path d="M270 156 C270 120 180 120 180 88 C180 68 140 66 56 66" fill="none" stroke="#38BDF8" strokeWidth="2.4" strokeDasharray="6 4" className="anim-dash" markerEnd={`url(#${uid}-blue)`} />
            <MotionPathCar pathD="M270 156 C270 120 180 120 180 88 C180 68 140 66 56 66" durationMs={4200} active={pb.active} phase={0.05} holdStart={0.08} holdEnd={0.1}>
              <CarSprite scale={0.76} tone="ego" signal="left" />
            </MotionPathCar>
            <text x="64" y="24" fill="#FDE68A" fontSize="8" fontWeight="700" fontFamily="JetBrains Mono, monospace">SHARED LEFT ONLY</text>
            <text x="292" y="24" textAnchor="middle" fill="#94A3B8" fontSize="7.4" fontFamily="JetBrains Mono, monospace">NO PASSING</text>
          </>
        )}

        {mode === "hov" && (
          <>
            <line x1="120" y1="0" x2="120" y2="170" stroke="#FACC15" strokeWidth="2.4" />
            <line x1="240" y1="0" x2="240" y2="170" stroke="#F8FAFC" strokeWidth="3" />
            <rect x="242" y="0" width="118" height="170" fill="#0B5ED7" opacity="0.2" />
            {/* Painted white diamond ◇ */}
            <polygon points="300,32 320,66 300,100 280,66" fill="none" stroke="#F8FAFC" strokeWidth="4" />
            <text x="300" y="128" textAnchor="middle" fill="#93C5FD" fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">BUS / HOV</text>
            <text x="300" y="142" textAnchor="middle" fill="#93C5FD" fontSize="7.5" fontFamily="JetBrains Mono, monospace">ONLY</text>
            <MotionPathCar pathD="M180 164 V8" durationMs={3400} active={pb.active} phase={0.2} holdStart={0} holdEnd={0}>
              <CarSprite scale={0.8} tone="ego" />
            </MotionPathCar>
            <text x="60" y="88" textAnchor="middle" fill="#94A3B8" fontSize="7.5" fontFamily="JetBrains Mono, monospace">OPPOSING</text>
          </>
        )}

        {mode === "bikebox" && (
          <>
            {/* Green Bike Box across right approach ahead of white stop bar */}
            <line x1="118" y1="0" x2="118" y2="170" stroke="#FACC15" strokeWidth="2.4" />
            <rect x="120" y="34" width="176" height="44" fill="#15803D" opacity="0.72" />
            <rect x="256" y="78" width="40" height="92" fill="#15803D" opacity="0.4" />
            {/* White stop line BEFORE box */}
            <line x1="120" y1="80" x2="296" y2="80" stroke="#F8FAFC" strokeWidth="4" />
            {/* Bike pictogram inside box */}
            <g stroke="#F8FAFC" fill="none" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="192" cy="56" r="6" strokeWidth="1.8" />
              <circle cx="216" cy="56" r="6" strokeWidth="1.8" />
              <path d="M192 56 L202 44 H212 L216 56 M202 44 L205 56 H192" strokeWidth="1.6" />
            </g>
            {/* Crosswalk above box */}
            <line x1="120" y1="18" x2="296" y2="18" stroke="#E2E8F0" strokeWidth="5" strokeDasharray="10 8" />
            {/* Car stopped behind stop line */}
            <CarSprite x={188} y={118} angle={0} scale={0.86} tone="ego" />
            <rect x="14" y="96" width="96" height="36" rx="5" fill="#0F172A" stroke="#22C55E" strokeWidth="1" />
            <text x="62" y="111" textAnchor="middle" fill="#86EFAC" fontSize="7.4" fontWeight="700" fontFamily="JetBrains Mono, monospace">STOP BEHIND</text>
            <text x="62" y="123" textAnchor="middle" fill="#86EFAC" fontSize="7.4" fontWeight="700" fontFamily="JetBrains Mono, monospace">WHITE LINE</text>
          </>
        )}

        {mode === "teeth" && (
          <>
            <line x1="0" y1="54" x2="360" y2="54" stroke="#38BDF8" strokeWidth="2.5" strokeDasharray="8 6" className="anim-dash" markerEnd={`url(#${uid}-blue)`} />
            <MotionPathCar pathD="M20 54 H340" durationMs={3600} active={pb.active} phase={0.15} holdStart={0} holdEnd={0}>
              <CarSprite scale={0.78} tone="other" />
            </MotionPathCar>
            <text x="180" y="24" textAnchor="middle" fill="#93C5FD" fontSize="8" fontWeight="700" fontFamily="JetBrains Mono, monospace">PRIORITY / CIRCULATING TRAFFIC →</text>

            {/* Row of white Yield Shark's Teeth pointing down at approaching car */}
            {[140, 160, 180, 200, 220].map((tx) => (
              <polygon key={tx} points={`${tx - 7},86 ${tx + 7},86 ${tx},100`} fill="#F8FAFC" />
            ))}
            <CarSprite x={180} y={136} angle={0} scale={0.84} tone="ego" />
            <rect x="16" y="112" width="112" height="30" rx="5" fill="#0F172A" stroke="#FACC15" strokeWidth="1" />
            <text x="72" y="125" textAnchor="middle" fill="#FDE68A" fontSize="7.2" fontWeight="700" fontFamily="JetBrains Mono, monospace">YIELD LINE</text>
            <text x="72" y="136" textAnchor="middle" fill="#CBD5E1" fontSize="6.8" fontFamily="Inter, sans-serif">Triangles point at you</text>
          </>
        )}
      </svg>
    </DiagramShell>
  );
}

// ==================== 28. INTERACTIVE IMPAIRED BAC LADDER & CONSEQUENCES ====================
function ImpairedBacDiagram({ provinceId = "ns" }: { provinceId?: ProvinceId }) {
  const isOn = provinceId === "on";
  const tiers = ["gdl", "warn", "criminal"] as const;
  const [tier, setTier] = useState<(typeof tiers)[number]>("gdl");

  const data = (
    isOn
      ? {
          gdl: {
            badge: "0.00% BAC & ZERO DRUGS",
            title: "Zero Tolerance (G1, G2, M1, M2, ≤21 & Commercial)",
            color: "#FBBF24",
            fillWidth: 16,
            points: [
              "Applies to G1/G2/M1/M2, commercial drivers, and ALL drivers aged 21 & under (even Full G!).",
              "Triggers immediate roadside suspension and novice escalating sanctions (30d / 90d / cancel).",
              "Mandatory Alcohol Screening applies at any lawful traffic stop in Canada.",
            ],
          },
          warn: {
            badge: "0.05% – 0.079% BAC",
            title: "Ontario Warn Range (2026 Safer Roads Act)",
            color: "#F97316",
            fillWidth: 52,
            points: [
              "1st offence: immediate 7-day roadside suspension + $250 fee.",
              "2nd offence (within 10 yrs): 14-day suspension + $350 fee + mandatory education.",
              "3rd+ offence (within 10 yrs): 30-day suspension + $450 fee + treatment / interlock.",
            ],
          },
          criminal: {
            badge: "≥ 0.08% BAC / REFUSE / DRUGS",
            title: "Criminal Code + July 1, 2026 Interlock",
            color: "#EF4444",
            fillWidth: 100,
            points: [
              "Immediate 90-day ADLS suspension + 7-day vehicle impound + $550 administrative fee.",
              "Conviction: 1 yr (1st) · 3 yrs (2nd) · lifetime (3rd+) suspension + Back on Track.",
              "July 1, 2026 rule: mandatory ignition interlock (≤0.02% lockout) + 6-mo ‘P’ zero-tolerance.",
            ],
          },
        }
      : {
          gdl: {
            badge: "0.00% BAC & ZERO DRUGS",
            title: "GDL Zero Tolerance (Class 7, 5N, 5R)",
            color: "#FBBF24",
            fillWidth: 16,
            points: [
              "Any detectable alcohol or cannabis/drugs violates licence conditions.",
              "Triggers immediate roadside suspension and GDL stage restart / delay.",
              "Mandatory Alcohol Screening applies at any lawful traffic stop in Canada.",
            ],
          },
          warn: {
            badge: "0.05% – 0.079% BAC",
            title: "Provincial Warn Range Suspension",
            color: "#F97316",
            fillWidth: 52,
            points: [
              "1st offence: immediate 7-day roadside licence suspension.",
              "2nd offence (within 10 yrs): 15-day roadside suspension.",
              "3rd+ offence (within 10 yrs): 30-day suspension + assessment / fees.",
            ],
          },
          criminal: {
            badge: "≥ 0.08% BAC OR REFUSE TEST",
            title: "Criminal Code Impaired Offence",
            color: "#EF4444",
            fillWidth: 100,
            points: [
              "Immediate 90-day roadside suspension + vehicle seizure + ignition interlock.",
              "Criminal conviction suspension: 1 yr (1st) · 3 yrs (2nd) · 10 yrs (3rd+).",
              "Refusing a breath, oral-fluid, or sobriety test carries the same criminal penalty.",
            ],
          },
        }
  )[tier];

  return (
    <DiagramShell
      label={
        isOn
          ? "Impaired Driving · Ontario 2026 BAC & Penalty Ladder"
          : "Impaired Driving · Nova Scotia BAC & Penalty Ladder"
      }
      interactive
      controls={
        <div className="flex flex-wrap gap-1.5">
          {tiers.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setTier(id)}
              className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
                tier === id ? "bg-blue-btn text-white shadow-sm" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {id === "gdl"
                ? isOn
                  ? "0.00% G1/G2/≤21"
                  : "0.00% GDL"
                : id === "warn"
                  ? "0.05–0.079% Warn"
                  : "≥0.08% Criminal"}
            </button>
          ))}
        </div>
      }
      footer="Combining alcohol with cannabis multiplies crash risk. Rest every 150–200 km / 2 hours to prevent drowsy driving."
    >
      <div className="space-y-4 py-1">
        {/* Visual BAC Scale Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[10.5px] font-mono text-slate-300">
            <span>{isOn ? "0.00% (G1/G2/≤21)" : "0.00% (GDL Max)"}</span>
            <span>0.05% (Warn)</span>
            <span>0.08%+ (Criminal)</span>
          </div>
          <div className="h-5 w-full rounded-lg bg-slate-900 border border-slate-700 overflow-hidden flex">
            <div className="h-full w-[16%] bg-emerald-600/80 border-r border-slate-950" />
            <div className="h-full w-[36%] bg-amber-500/80 border-r border-slate-950" />
            <div className="h-full w-[48%] bg-red-600/85" />
          </div>
          <div className="relative h-2 w-full">
            <div
              className="h-2 rounded-full bar-smooth"
              style={{ width: `${data.fillWidth}%`, backgroundColor: data.color }}
            />
          </div>
        </div>

        {/* Active Tier Detail Card */}
        <div
          className="rounded-xl bg-slate-900/95 border p-3.5 space-y-2"
          style={{ borderColor: `${data.color}66` }}
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs font-bold" style={{ color: data.color }}>
              {data.badge}
            </span>
            <span className="text-xs font-semibold text-white">{data.title}</span>
          </div>
          <ul className="space-y-1.5 text-xs text-slate-200 leading-relaxed">
            {data.points.map((pt) => (
              <li key={pt} className="flex items-start gap-2">
                <span className="w-1.5 h-1.5 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: data.color }} />
                <span>{pt}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </DiagramShell>
  );
}

// ==================== 29. INTERACTIVE COCKPIT SETUP & DASH WARNING LIGHTS ====================
function CockpitDashDiagram() {
  const [tab, setTab] = useState<"setup" | "dash">("setup");

  const lights = [
    { color: "#EF4444", bg: "#450A0A", tone: "RED · STOP SAFELY", items: "Oil pressure · Engine overheat · Brake system · Battery/charging" },
    { color: "#F59E0B", bg: "#451A03", tone: "AMBER · CAUTION / SERVICE", items: "Check engine · ABS fault · Low tire pressure (TPMS) · Low fuel" },
    { color: "#22C55E", bg: "#052E16", tone: "GREEN / BLUE · STATUS ON", items: "Turn signals · Low beams (green) · High beams ON (blue)" },
  ];

  return (
    <DiagramShell
      label="Pre-Drive Safety · Cockpit Setup & Dashboard Warning Lights"
      interactive
      controls={
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setTab("setup")}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
              tab === "setup" ? "bg-blue-btn text-white shadow-sm" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Seat, Airbag &amp; Mirrors
          </button>
          <button
            type="button"
            onClick={() => setTab("dash")}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
              tab === "dash" ? "bg-blue-btn text-white shadow-sm" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Dash Warning Lights
          </button>
        </div>
      }
      footer={
        tab === "setup"
          ? "Adjust seat, mirrors, head restraint, and belt BEFORE putting the vehicle in Drive."
          : "Rule of thumb: RED means pull over and stop safely right away; AMBER means service soon; GREEN/BLUE is informational."
      }
    >
      {tab === "setup" ? (
        <svg viewBox="0 0 360 156" className="w-full h-auto block" role="img" aria-label="Ergonomic seat, 25 cm airbag clearance, and head restraint alignment">
          <rect x="0" y="0" width="360" height="156" rx="8" fill="#0F172A" />
          {/* Side profile seat + head restraint */}
          <path d="M84 128 L108 128 L116 74" stroke="#94A3B8" strokeWidth="9" strokeLinecap="round" fill="none" />
          <line x1="116" y1="68" x2="118" y2="54" stroke="#CBD5E1" strokeWidth="4" />
          <rect x="111" y="34" width="14" height="24" rx="5" fill="#475569" stroke="#CBD5E1" strokeWidth="1.2" />
          {/* Head alignment guide */}
          <circle cx="144" cy="46" r="11" fill="#38BDF8" opacity="0.25" stroke="#38BDF8" strokeWidth="1.6" />
          <line x1="118" y1="35" x2="162" y2="35" stroke="#4ADE80" strokeWidth="1.2" strokeDasharray="3 2" />
          <text x="16" y="40" fill="#86EFAC" fontSize="7" fontWeight="700" fontFamily="JetBrains Mono, monospace">HEAD RESTRAINT</text>
          <text x="16" y="51" fill="#CBD5E1" fontSize="6.5" fontFamily="Inter, sans-serif">Level with top of ears</text>

          {/* Driver torso + steering wheel */}
          <line x1="138" y1="60" x2="132" y2="108" stroke="#38BDF8" strokeWidth="6" strokeLinecap="round" />
          <line x1="132" y1="108" x2="168" y2="116" stroke="#38BDF8" strokeWidth="6" strokeLinecap="round" />
          <line x1="168" y1="116" x2="194" y2="132" stroke="#38BDF8" strokeWidth="5" strokeLinecap="round" />

          {/* Steering column + wheel */}
          <line x1="208" y1="76" x2="188" y2="86" stroke="#64748B" strokeWidth="4" />
          <line x1="184" y1="66" x2="194" y2="104" stroke="#E2E8F0" strokeWidth="5" strokeLinecap="round" />
          {/* Airbag zone */}
          <circle cx="182" cy="85" r="9" fill="#EF4444" opacity="0.25" stroke="#F87171" strokeWidth="1.2" strokeDasharray="2 2" />

          {/* 25 cm gap indicator */}
          <line x1="139" y1="84" x2="182" y2="84" stroke="#FACC15" strokeWidth="2" />
          <rect x="218" y="30" width="128" height="96" rx="8" fill="#1E293B" stroke="#334155" strokeWidth="1" />
          <text x="230" y="50" fill="#FACC15" fontSize="8" fontWeight="700" fontFamily="JetBrains Mono, monospace">≥ 25 cm (10 in)</text>
          <text x="230" y="62" fill="#E2E8F0" fontSize="7.4" fontFamily="Inter, sans-serif">Chest → Airbag centre</text>
          <text x="230" y="84" fill="#38BDF8" fontSize="8" fontWeight="700" fontFamily="JetBrains Mono, monospace">LOW-OVERLAP MIRRORS</text>
          <text x="230" y="96" fill="#E2E8F0" fontSize="7.2" fontFamily="Inter, sans-serif">Angle side mirrors slightly</text>
          <text x="230" y="107" fill="#E2E8F0" fontSize="7.2" fontFamily="Inter, sans-serif">outward + shoulder-check!</text>
        </svg>
      ) : (
        <div className="space-y-2.5 py-1">
          {lights.map((l) => (
            <div
              key={l.tone}
              className="rounded-xl border px-3.5 py-2.5 flex items-start gap-3"
              style={{ backgroundColor: l.bg, borderColor: `${l.color}66` }}
            >
              <span className="w-3.5 h-3.5 rounded-full shrink-0 mt-1 shadow-sm" style={{ backgroundColor: l.color }} />
              <div className="space-y-0.5">
                <div className="font-mono text-xs font-bold" style={{ color: l.color }}>
                  {l.tone}
                </div>
                <div className="text-xs text-slate-200 leading-relaxed">{l.items}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </DiagramShell>
  );
}

// ==================== 30. INTERACTIVE TORONTO TTC STREETCAR DIAGRAM ====================
function StreetcarDiagram() {
  const uid = useId().replace(/:/g, "");
  const [mode, setMode] = useState<"noIsland" | "island">("noIsland");
  const [resetCount, setResetCount] = useState(0);
  const pb = useDiagramPlayback(true);

  const islandPassPath = "M28 118 H332";

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="TTC Streetcar Passing · No Island vs Raised Safety Island"
      interactive
      headerRight={
        <PlayPauseControl
          playing={pb.playing}
          onToggle={pb.toggle}
          onRestart={() => {
            setResetCount((c) => c + 1);
            pb.setPlaying(true);
          }}
          label="TTC streetcar diagram animation"
        />
      }
      controls={
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setMode("noIsland");
              setResetCount((c) => c + 1);
            }}
            aria-pressed={mode === "noIsland"}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
              mode === "noIsland" ? "bg-blue-btn text-white shadow-sm" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            No Safety Island (STOP ≥ 2 m)
          </button>
          <button
            type="button"
            onClick={() => {
              setMode("island");
              setResetCount((c) => c + 1);
            }}
            aria-pressed={mode === "island"}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
              mode === "island" ? "bg-blue-btn text-white shadow-sm" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Raised Safety Island (Pass Slowly)
          </button>
        </div>
      }
      footer={
        mode === "noIsland"
          ? "No safety island: STOP ≥ 2 m behind rear doors until doors close and riders reach the curb. White vertical bar (|) = streetcar moves while cars hold on red."
          : "Raised safety island: pass right of the island SLOWLY with caution. Never pass a streetcar on the left on a two-way street."
      }
    >
      <svg
        viewBox="0 0 360 176"
        className="w-full h-auto block"
        role="img"
        aria-label={mode === "noIsland" ? "Stop 2 metres behind streetcar rear doors when no safety island" : "Pass slowly right of raised concrete safety island"}
      >
        <ArrowMarkers idPrefix={uid} />
        <rect x="0" y="0" width="360" height="176" rx="8" fill="#1E293B" />

        {/* Opposing lane top */}
        <line x1="0" y1="48" x2="360" y2="48" stroke="#FACC15" strokeWidth="2.4" strokeDasharray="10 8" />
        <rect x="12" y="12" width="102" height="18" rx="4" fill="#450A0A" stroke="#EF4444" strokeWidth="1" />
        <text x="63" y="24" textAnchor="middle" fill="#FCA5A5" fontSize="7.4" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          ✕ NO LEFT PASS
        </text>

        {/* Twin steel streetcar rails */}
        <line x1="0" y1="68" x2="360" y2="68" stroke="#94A3B8" strokeWidth="1.8" />
        <line x1="0" y1="86" x2="360" y2="86" stroke="#94A3B8" strokeWidth="1.8" />

        {/* Curb & sidewalk bottom */}
        <rect x="0" y="144" width="360" height="32" fill="#475569" />
        <line x1="0" y1="144" x2="360" y2="144" stroke="#CBD5E1" strokeWidth="2.4" />
        <text x="308" y="162" textAnchor="middle" fill="#E2E8F0" fontSize="7.8" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          SIDEWALK
        </text>

        {/* Red & white TTC streetcar body */}
        <g transform="translate(178 60)">
          <rect x="0" y="0" width="128" height="34" rx="5" fill="#DC2626" stroke="#F8FAFC" strokeWidth="1.4" />
          <rect x="6" y="5" width="116" height="8" rx="2" fill="#F8FAFC" opacity="0.92" />
          <text x="64" y="26" textAnchor="middle" fill="#FFFFFF" fontSize="7.6" fontWeight="700" fontFamily="Space Grotesk, sans-serif" letterSpacing="0.8">
            TTC STREETCAR
          </text>
          {/* Open door warning beacons */}
          <circle cx="24" cy="34" r="4.5" fill="#F59E0B" className="anim-signal" />
          <circle cx="72" cy="34" r="4.5" fill="#F59E0B" className="anim-signal" />
        </g>

        {mode === "noIsland" ? (
          <>
            {/* Pedestrian stepping from streetcar doors to curb */}
            <path d="M202 96 V138" fill="none" stroke="#FACC15" strokeWidth="1.8" strokeDasharray="3 3" />
            <g transform="translate(202 118)">
              <PedestrianSprite />
            </g>
            <g transform="translate(250 128)">
              <PedestrianSprite />
            </g>
            {/* 2 m Stop Line behind rear doors */}
            <line x1="136" y1="54" x2="136" y2="140" stroke="#EF4444" strokeWidth="3" />
            <line x1="138" y1="118" x2="178" y2="118" stroke="#4ADE80" strokeWidth="2" strokeDasharray="4 2" />
            <rect x="139" y="102" width="38" height="14" rx="3" fill="#15803D" />
            <text x="158" y="112" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              ≥ 2 m
            </text>
            {/* Stopped Ego car */}
            <CarSprite x={100} y={118} angle={90} scale={0.86} tone="ego" />
            <rect x="20" y="104" width="54" height="16" rx="4" fill="#DC2626" />
            <text x="47" y="115" textAnchor="middle" fill="#FFFFFF" fontSize="7.6" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              STOP
            </text>
          </>
        ) : (
          <>
            {/* Raised Concrete Safety Island */}
            <rect x="176" y="98" width="132" height="10" rx="3" fill="#94A3B8" stroke="#F8FAFC" strokeWidth="1.2" />
            <text x="242" y="105.5" textAnchor="middle" fill="#0F172A" fontSize="6" fontWeight="800" fontFamily="JetBrains Mono, monospace">
              SAFETY ISLAND
            </text>
            <g transform="translate(204 102)">
              <PedestrianSprite />
            </g>
            <g transform="translate(258 102)">
              <PedestrianSprite />
            </g>
            {/* Caution slow pass lane */}
            <path
              d={islandPassPath}
              fill="none"
              stroke="#FACC15"
              strokeWidth="2.4"
              strokeDasharray="6 4"
              className="anim-dash"
              markerEnd={`url(#${uid}-amber)`}
            />
            <MotionPathCar
              pathD={islandPassPath}
              durationMs={4800}
              active={pb.active}
              phase={0.05}
              holdStart={0.05}
              holdEnd={0.1}
              resetKey={resetCount}
            >
              <CarSprite scale={0.8} tone="ego" />
            </MotionPathCar>
            <rect x="176" y="128" width="132" height="14" rx="4" fill="#92400E" stroke="#FACC15" strokeWidth="1" />
            <text x="242" y="138" textAnchor="middle" fill="#FEF3C7" fontSize="7" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              PASS SLOWLY · CAUTION
            </text>
          </>
        )}
      </svg>
    </DiagramShell>
  );
}

// ==================== 31. INTERACTIVE 400-SERIES HOV 2+ CORRIDOR ====================
function Highway400HovDiagram() {
  const uid = useId().replace(/:/g, "");
  const [tab, setTab] = useState<"enter" | "eligible">("enter");
  const [resetCount, setResetCount] = useState(0);
  const pb = useDiagramPlayback(true);

  const transferPath = "M28 96 H120 C150 96 164 42 206 42 H338";

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="400-Series HOV (2+) Lane · Buffer Zones & Eligibility"
      interactive
      headerRight={
        <PlayPauseControl
          playing={pb.playing}
          onToggle={pb.toggle}
          onRestart={() => {
            setResetCount((c) => c + 1);
            pb.setPlaying(true);
          }}
          label="400-series HOV animation"
        />
      }
      controls={
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => {
              setTab("enter");
              setResetCount((c) => c + 1);
            }}
            aria-pressed={tab === "enter"}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
              tab === "enter" ? "bg-blue-btn text-white shadow-sm" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Dashed Entry / Exit Zone
          </button>
          <button
            type="button"
            onClick={() => setTab("eligible")}
            aria-pressed={tab === "eligible"}
            className={`rounded-lg px-2.5 py-1 text-xs font-medium transition ${
              tab === "eligible" ? "bg-blue-btn text-white shadow-sm" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
            }`}
          >
            Who Can Drive Solo / Eligible
          </button>
        </div>
      }
      footer="Enter/exit HOV 2+ lanes strictly inside broken dashed zones. Crossing the double solid white buffer = 3 demerit points."
    >
      <svg viewBox="0 0 360 164" className="w-full h-auto block" role="img" aria-label="Ontario 400-series HOV 2+ lane entry and double solid white buffer">
        <ArrowMarkers idPrefix={uid} />
        <rect x="0" y="0" width="360" height="164" rx="8" fill="#1E293B" />

        {/* HOV Leftmost lane (blue-tinted) */}
        <rect x="0" y="18" width="360" height="46" fill="#0C2A4A" />
        <line x1="0" y1="18" x2="360" y2="18" stroke="#FACC15" strokeWidth="2.6" />

        {/* Painted white HOV diamond */}
        <polygon points="56,31 68,41 56,51 44,41" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />
        <text x="80" y="44" fill="#93C5FD" fontSize="8" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          HOV 2+
        </text>
        <polygon points="300,31 312,41 300,51 288,41" fill="none" stroke="#FFFFFF" strokeWidth="2.2" />

        {/* Double solid white buffer LEFT (0..120) */}
        <line x1="0" y1="64" x2="120" y2="64" stroke="#FFFFFF" strokeWidth="2.2" />
        <line x1="0" y1="70" x2="120" y2="70" stroke="#FFFFFF" strokeWidth="2.2" />
        {/* Broken dashed transfer zone (120..240) */}
        <rect x="120" y="60" width="120" height="14" fill="#15803D" opacity="0.28" />
        <line x1="120" y1="67" x2="240" y2="67" stroke="#4ADE80" strokeWidth="2.2" strokeDasharray="8 6" />
        {/* Double solid white buffer RIGHT (240..360) */}
        <line x1="240" y1="64" x2="360" y2="64" stroke="#FFFFFF" strokeWidth="2.2" />
        <line x1="240" y1="70" x2="360" y2="70" stroke="#FFFFFF" strokeWidth="2.2" />

        {/* General-purpose lane divider */}
        <line x1="0" y1="118" x2="360" y2="118" stroke="#CBD5E1" strokeWidth="1.8" strokeDasharray="10 10" />
        <line x1="0" y1="152" x2="360" y2="152" stroke="#F8FAFC" strokeWidth="2" />

        {/* Zone badges */}
        <rect x="6" y="75" width="106" height="14" rx="3" fill="#450A0A" stroke="#EF4444" strokeWidth="0.9" />
        <text x="59" y="84.5" textAnchor="middle" fill="#FCA5A5" fontSize="6.7" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          ✕ NO CROSS · 3 PTS
        </text>
        <rect x="126" y="75" width="108" height="14" rx="3" fill="#052E16" stroke="#4ADE80" strokeWidth="0.9" />
        <text x="180" y="84.5" textAnchor="middle" fill="#86EFAC" fontSize="6.7" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          ✓ ENTER / EXIT ZONE
        </text>
        <rect x="248" y="75" width="106" height="14" rx="3" fill="#450A0A" stroke="#EF4444" strokeWidth="0.9" />
        <text x="301" y="84.5" textAnchor="middle" fill="#FCA5A5" fontSize="6.7" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          ✕ NO CROSS · 3 PTS
        </text>

        {/* Transfer trajectory */}
        <path d={transferPath} fill="none" stroke="#38BDF8" strokeWidth="2.2" strokeDasharray="6 4" className="anim-dash" markerEnd={`url(#${uid}-blue)`} />

        {/* Green-plate EV solo car cruising inside HOV lane */}
        <MotionPathCar pathD="M-20 42 H380" durationMs={3800} active={pb.active} phase={0.55} holdStart={0} holdEnd={0}>
          <CarSprite scale={0.74} tone="other" />
        </MotionPathCar>

        {/* Ego car moving cleanly in dashed zone */}
        <MotionPathCar
          pathD={transferPath}
          durationMs={4200}
          active={pb.active}
          phase={0.04}
          holdStart={0.05}
          holdEnd={0.12}
          resetKey={resetCount}
        >
          <CarSprite scale={0.78} tone="ego" signal="left" />
        </MotionPathCar>

        {tab === "eligible" && (
          <g>
            <rect x="14" y="106" width="332" height="40" rx="6" fill="#0F172A" opacity="0.96" stroke="#38BDF8" strokeWidth="1.2" />
            <text x="180" y="121" textAnchor="middle" fill="#93C5FD" fontSize="7.4" fontWeight="700" fontFamily="JetBrains Mono, monospace">
              ELIGIBLE FOR ONTARIO 400-SERIES HOV 2+ LANES
            </text>
            <text x="180" y="136" textAnchor="middle" fill="#F8FAFC" fontSize="7.4" fontFamily="Inter, sans-serif">
              2+ Occupants · ON Green Plate EV/PHEV (Solo) · Buses · Taxis · Emergency
            </text>
          </g>
        )}
      </svg>
    </DiagramShell>
  );
}

// ==================== 32. SYNCHRONIZED ONTARIO PXO (ENTIRE ROADWAY RULE) ====================
function OntarioPxoDiagram() {
  const uid = useId().replace(/:/g, "");
  const [resetCount, setResetCount] = useState(0);
  const pb = useDiagramPlayback(true);
  const clock = useSceneClock(pb.active, 6200, `pxo-${resetCount}`);

  const pedPath = "M180 156 V12";
  const egoPath = "M204 166 V10";
  const oncomingPath = "M156 10 V166";

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="Ontario PXO & School Crossing · Entire Roadway Rule"
      headerRight={
        <PlayPauseControl
          playing={pb.playing}
          onToggle={pb.toggle}
          onRestart={() => {
            setResetCount((c) => c + 1);
            pb.setPlaying(true);
          }}
          label="Ontario PXO animation"
        />
      }
      progressBar={<SceneProgressBar clock={clock} />}
      footer="BOTH directions MUST stop and STAY stopped until the pedestrian or crossing guard reaches the FAR curb (4 pts). No passing within 30 m."
    >
      <svg viewBox="0 0 360 168" className="w-full h-auto block" role="img" aria-label="Ontario PXO requires both directions wait until pedestrian clears entire roadway">
        <ArrowMarkers idPrefix={uid} />
        <rect x="0" y="0" width="360" height="168" rx="8" fill="#1E293B" />

        {/* Curbs top & bottom */}
        <rect x="0" y="0" width="360" height="22" fill="#475569" />
        <rect x="0" y="146" width="360" height="22" fill="#475569" />
        <line x1="0" y1="22" x2="360" y2="22" stroke="#CBD5E1" strokeWidth="2.2" />
        <line x1="0" y1="146" x2="360" y2="146" stroke="#CBD5E1" strokeWidth="2.2" />

        {/* 30 m no-pass shaded zones behind stop lines */}
        <rect x="196" y="114" width="60" height="30" fill="#DC2626" opacity="0.16" />
        <rect x="104" y="24" width="60" height="30" fill="#DC2626" opacity="0.16" />

        {/* Centre line */}
        <line x1="180" y1="22" x2="180" y2="146" stroke="#FACC15" strokeWidth="2" strokeDasharray="7 6" opacity="0.7" />

        {/* Vertical ladder crosswalk bars */}
        {[28, 44, 60, 76, 92, 108, 124].map((y) => (
          <rect key={y} x="166" y={y} width="28" height="8" rx="1.5" fill="#F8FAFC" opacity="0.82" />
        ))}

        {/* Stop lines */}
        <line x1="198" y1="112" x2="232" y2="112" stroke="#FFFFFF" strokeWidth="3" />
        <line x1="128" y1="56" x2="162" y2="56" stroke="#FFFFFF" strokeWidth="3" />

        {/* PXO overhead amber beacons */}
        <circle cx="152" cy="20" r="5" fill="#F59E0B" className="anim-flash-a" />
        <circle cx="208" cy="148" r="5" fill="#F59E0B" className="anim-flash-b" />

        {/* Mini PXO X sign badge */}
        <rect x="18" y="34" width="98" height="24" rx="5" fill="#0F172A" stroke="#FACC15" strokeWidth="1.2" />
        <text x="67" y="49" textAnchor="middle" fill="#FDE047" fontSize="7.4" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          WAIT → FAR CURB
        </text>
        <rect x="242" y="110" width="106" height="24" rx="5" fill="#450A0A" stroke="#EF4444" strokeWidth="1.1" />
        <text x="295" y="125" textAnchor="middle" fill="#FCA5A5" fontSize="6.9" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          ✕ NO PASS 30 m · 4 PTS
        </text>

        {/* Pedestrian crossing ENTIRE roadway (t=0.06..0.82) */}
        <SceneActor
          clock={clock}
          pathD={pedPath}
          fixedAngle={0}
          segments={[
            { t0: 0, t1: 0.06, u0: 0, u1: 0 },
            { t0: 0.06, t1: 0.82, u0: 0, u1: 1 },
            { t0: 0.82, t1: 1, u0: 1, u1: 1 },
          ]}
        >
          <PedestrianSprite />
        </SceneActor>

        {/* Ego car holds until t=0.84 (far curb reached!) */}
        <SceneActor
          clock={clock}
          pathD={egoPath}
          segments={[
            { t0: 0, t1: 0.16, u0: 0.04, u1: 0.24 },
            { t0: 0.16, t1: 0.84, u0: 0.24, u1: 0.24 },
            { t0: 0.84, t1: 1, u0: 0.24, u1: 0.96 },
          ]}
          fadeEdges
        >
          <CarSprite scale={0.78} tone="ego" />
        </SceneActor>

        {/* Oncoming car ALSO holds until t=0.84 */}
        <SceneActor
          clock={clock}
          pathD={oncomingPath}
          segments={[
            { t0: 0, t1: 0.18, u0: 0.04, u1: 0.22 },
            { t0: 0.18, t1: 0.84, u0: 0.22, u1: 0.22 },
            { t0: 0.84, t1: 1, u0: 0.22, u1: 0.96 },
          ]}
          fadeEdges
        >
          <CarSprite scale={0.78} tone="other" />
        </SceneActor>
      </svg>
    </DiagramShell>
  );
}

// ==================== MASTER VISUAL ROUTER ====================
export function VisualBlock({ kind, provinceId = "ns" }: { kind: Visual; provinceId?: ProvinceId }) {
  switch (kind) {
    case "hill":
      return <HillDiagram />;
    case "parallel":
      return <ParallelDiagram />;
    case "roundabout":
      return <RoundaboutDiagram />;
    case "lines":
      return <LinesDiagram />;
    case "lights":
      return <LightsDiagram provinceId={provinceId} />;
    case "hands":
      return <HandsDiagram />;
    case "bus":
      return <BusDiagram provinceId={provinceId} />;
    case "distances":
      return <DistanceDiagram provinceId={provinceId} />;
    case "seconds":
      return <SecondsDiagram />;
    case "merge":
      return <MergeDiagram provinceId={provinceId} />;
    case "parktypes":
      return <ParkTypesDiagram />;
    case "angle":
      return <AngleDiagram />;
    case "stall":
      return <StallDiagram />;
    case "parkban":
      return <ParkBanDiagram provinceId={provinceId} />;
    case "parkcmp":
      return <ParkCompareDiagram provinceId={provinceId} />;
    case "speeds":
      return <SpeedDiagram provinceId={provinceId} />;
    case "blindspot":
      return <BlindSpotDiagram />;
    case "row":
      return <RightOfWayDiagram />;
    case "allway":
      return <AllWayStopDiagram provinceId={provinceId} />;
    case "cyclist":
      return <CyclistPassDiagram provinceId={provinceId} />;
    case "moveover":
      return <MoveOverDiagram provinceId={provinceId} />;
    case "highbeam":
      return <HighBeamDiagram />;
    case "threepoint":
      return <ThreePointTurnDiagram />;
    case "winter":
      return <WinterSkidDiagram />;
    case "steering":
      return <SteeringDiagram />;
    case "truck":
      return <TruckNoZoneDiagram />;
    case "markings":
      return <SpecializedMarkingsDiagram />;
    case "impaired":
      return <ImpairedBacDiagram provinceId={provinceId} />;
    case "cockpit":
      return <CockpitDashDiagram />;
    case "streetcar":
      return <StreetcarDiagram />;
    case "hov400":
      return <Highway400HovDiagram />;
    case "pxo":
      return <OntarioPxoDiagram />;
  }
}
