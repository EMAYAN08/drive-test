import { useEffect, useId, useState, type ReactNode, type RefObject } from "react";
import type { Visual } from "../data/guide";
import { SignSvg } from "./signs";
import {
  MotionPathCar,
  PlayPauseControl,
  useDiagramPlayback,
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

function DiagramShell({
  label,
  interactive,
  controls,
  headerRight,
  footer,
  containerRef,
  paused = false,
  children,
}: {
  label: string;
  interactive?: boolean;
  controls?: ReactNode;
  headerRight?: ReactNode;
  footer?: ReactNode;
  containerRef?: RefObject<HTMLDivElement | null>;
  paused?: boolean;
  children: ReactNode;
}) {
  return (
    <div
      ref={containerRef}
      className={`rounded-xl border border-line bg-deep text-slate-100 overflow-hidden shadow-sm ${paused ? "anim-paused" : ""}`}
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
      rollPath: "M150 112 Q165 82 184 72",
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
                  ? "bg-blue text-white shadow-sm"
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
                  step === n ? "bg-blue text-white shadow-sm" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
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
            <line x1="200" y1="62" x2="230" y2="62" stroke="#FACC15" strokeWidth="1.8" strokeDasharray="3 2" />
            <rect x="195" y="34" width="40" height="16" rx="4" fill="#0F172A" />
            <text x="215" y="45" textAnchor="middle" fill="#FACC15" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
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

// ==================== 3. ANIMATED INTERACTIVE ROUNDABOUT ====================
function RoundaboutDiagram() {
  const uid = useId().replace(/:/g, "");
  const [exit, setExit] = useState<"right" | "straight" | "left">("straight");
  const [resetCount, setResetCount] = useState(0);
  const pb = useDiagramPlayback(true);

  const paths = {
    right: {
      d: "M204 208 V162 Q204 128 242 128 H326",
      duration: 3200,
      laneBadge: "RIGHT LANE",
      caption: "1st Exit (Right): Enter from RIGHT lane, signal right on approach, yield to circulating cars & crosswalks, exit immediately.",
    },
    straight: {
      d: "M204 208 V158 A50 50 0 0 0 204 62 V12",
      duration: 4200,
      laneBadge: "RIGHT LANE",
      caption: "2nd Exit (Straight): Stay in outer/right lane (or as lane arrows direct), signal RIGHT once past the 1st exit, shoulder-check, exit straight.",
    },
    left: {
      d: "M186 208 V152 A38 38 0 1 0 144 100 H36",
      duration: 5000,
      laneBadge: "LEFT / INNER LANE",
      caption: "3rd Exit (Left): Enter from LEFT (inner) lane, circulate counter-clockwise past the 2nd exit, signal RIGHT, shoulder-check, and exit left.",
    },
  }[exit];

  // Counter-clockwise circulating priority car path around outer-mid ring
  const circPath = "M 180 160 A 50 50 0 1 0 180 60 A 50 50 0 1 0 180 160";

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="Multi-Lane Roundabout · Counter-Clockwise"
      interactive
      headerRight={
        <PlayPauseControl
          playing={pb.playing}
          onToggle={pb.toggle}
          onRestart={() => {
            setResetCount((c) => c + 1);
            pb.setPlaying(true);
          }}
          label="roundabout animation"
        />
      }
      controls={
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ["right", "1st Exit (Right)"],
              ["straight", "2nd Exit (Straight)"],
              ["left", "3rd Exit (Left)"],
            ] as const
          ).map(([id, text]) => (
            <button
              key={id}
              type="button"
              onClick={() => {
                setExit(id);
                setResetCount((c) => c + 1);
                pb.setPlaying(true);
              }}
              className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                exit === id ? "bg-blue text-white shadow-sm" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {text}
            </button>
          ))}
        </div>
      }
      footer={paths.caption}
    >
      <svg viewBox="0 0 360 220" className="w-full h-auto block" role="img" aria-label={`Roundabout ${exit} exit diagram`}>
        <ArrowMarkers idPrefix={uid} />
        <rect x="0" y="0" width="360" height="220" rx="8" fill="#0F172A" />

        {/* Approach legs */}
        <rect x="148" y="0" width="64" height="220" fill="#1E293B" />
        <rect x="0" y="78" width="360" height="64" fill="#1E293B" />

        {/* Outer circular asphalt */}
        <circle cx="180" cy="110" r="68" fill="#1E293B" stroke="#475569" strokeWidth="1.5" />
        <circle cx="180" cy="110" r="48" fill="none" stroke="#94A3B8" strokeWidth="1.6" strokeDasharray="6 6" />

        {/* Central island */}
        <circle cx="180" cy="110" r="26" fill="#15803D" stroke="#CBD5E1" strokeWidth="3" />
        <text x="180" y="108" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          CCW
        </text>
        <text x="180" y="119" textAnchor="middle" fill="#DCFCE7" fontSize="7.5" fontFamily="JetBrains Mono, monospace">
          YIELD IN
        </text>

        {/* Median islands + Crosswalks */}
        <line x1="180" y1="176" x2="180" y2="220" stroke="#FACC15" strokeWidth="2.5" />
        <line x1="180" y1="0" x2="180" y2="44" stroke="#FACC15" strokeWidth="2.5" />
        <line x1="0" y1="110" x2="114" y2="110" stroke="#FACC15" strokeWidth="2.5" />
        <line x1="246" y1="110" x2="360" y2="110" stroke="#FACC15" strokeWidth="2.5" />

        <g stroke="#E2E8F0" strokeWidth="2" strokeDasharray="3 3" opacity="0.7">
          <line x1="152" y1="184" x2="208" y2="184" />
          <line x1="152" y1="36" x2="208" y2="36" />
          <line x1="104" y1="82" x2="104" y2="138" />
          <line x1="256" y1="82" x2="256" y2="138" />
        </g>

        {/* Yield shark's-teeth triangles pointing DOWN toward approaching drivers */}
        <polygon points="184,168 190,168 187,174" fill="#F8FAFC" />
        <polygon points="196,168 202,168 199,174" fill="#F8FAFC" />

        {/* Flowing trajectory */}
        <path
          d={paths.d}
          fill="none"
          stroke="#38BDF8"
          strokeWidth="3"
          strokeDasharray="8 5"
          strokeLinecap="round"
          className="anim-dash"
          markerEnd={`url(#${uid}-blue)`}
        />

        {/* Live circulating priority car */}
        <MotionPathCar
          pathD={circPath}
          durationMs={6200}
          active={pb.active}
          phase={0.62}
          holdStart={0}
          holdEnd={0}
        >
          <CarSprite scale={0.76} tone="other" />
        </MotionPathCar>

        {/* Live Ego car gliding smoothly through the chosen exit */}
        <MotionPathCar
          pathD={paths.d}
          durationMs={paths.duration}
          active={pb.active}
          phase={0.05}
          holdStart={0.06}
          holdEnd={0.14}
          resetKey={`${exit}-${resetCount}`}
        >
          <CarSprite scale={0.84} tone="ego" signal="right" />
        </MotionPathCar>

        {/* Entry badge */}
        <rect x="228" y="182" width="118" height="24" rx="5" fill="#1E293B" stroke="#38BDF8" strokeWidth="1" />
        <text x="287" y="197" textAnchor="middle" fill="#38BDF8" fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          USE {paths.laneBadge}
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
          <circle cx="90" cy="48" r="5" fill="none" stroke="#F8FAFC" strokeWidth="1.6" />
          <circle cx="90" cy="34" r="5" fill="none" stroke="#F8FAFC" strokeWidth="1.6" />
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

// ==================== 5. ANIMATED TRAFFIC LIGHTS + NS FLASHING GREEN + BRIDGE LANES ====================
function LightsDiagram() {
  const uid = useId().replace(/:/g, "");
  const [lamp, setLamp] = useState<"red" | "green" | "amber">("green");
  const pb = useDiagramPlayback(true);

  useStepAutoPlay(pb.active, 1900, () => {
    setLamp((c) => (c === "red" ? "green" : c === "green" ? "amber" : "red"));
  });

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="Signals · Standard Stack, NS Flashing Green & Bridge Lanes"
      headerRight={<PlayPauseControl playing={pb.playing} onToggle={pb.toggle} label="traffic signals animation" />}
      footer="Nova Scotia’s flashing green holds opposing traffic on RED — a protected advance left/straight/right phase."
    >
      <svg viewBox="0 0 360 175" className="w-full h-auto block" role="img" aria-label="Traffic signal meanings in Nova Scotia">
        <ArrowMarkers idPrefix={uid} />
        <rect x="0" y="0" width="360" height="175" rx="8" fill="#0F172A" />

        {/* 1. Standard Vertical Signal: RED top, AMBER mid, GREEN bottom */}
        <rect x="14" y="14" width="96" height="147" rx="8" fill="#1E293B" stroke="#334155" strokeWidth="1" />
        <rect x="26" y="28" width="26" height="84" rx="6" fill="#020617" stroke="#475569" strokeWidth="1.2" />
        <circle cx="39" cy="44" r="8" fill="#EF4444" opacity={lamp === "red" ? 1 : 0.22} />
        <circle cx="39" cy="70" r="8" fill="#F59E0B" opacity={lamp === "amber" ? 1 : 0.22} />
        <circle cx="39" cy="96" r="8" fill="#22C55E" opacity={lamp === "green" ? 1 : 0.22} />
        <text x="58" y="47" fill={lamp === "red" ? "#FCA5A5" : "#64748B"} fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">STOP</text>
        <text x="58" y="73" fill={lamp === "amber" ? "#FDE68A" : "#64748B"} fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">CLEAR</text>
        <text x="58" y="99" fill={lamp === "green" ? "#86EFAC" : "#64748B"} fontSize="8.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">GO SAFE</text>
        <text x="62" y="135" textAnchor="middle" fill="#CBD5E1" fontSize="9" fontWeight="700" fontFamily="Space Grotesk, sans-serif">
          STANDARD
        </text>
        <text x="62" y="148" textAnchor="middle" fill="#94A3B8" fontSize="7.8" fontFamily="Inter, sans-serif">
          Red top · Green bottom
        </text>

        {/* 2. NS Flashing Green */}
        <rect x="122" y="14" width="118" height="147" rx="8" fill="#1E293B" stroke="#22C55E" strokeWidth="1.2" />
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

        {/* 3. Reversible Overhead Lane Control */}
        <rect x="252" y="14" width="94" height="147" rx="8" fill="#1E293B" stroke="#334155" strokeWidth="1" />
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
function BusDiagram() {
  const uid = useId().replace(/:/g, "");
  const pb = useDiagramPlayback(true);

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="School Bus Flashing Red Lights · Undivided vs Divided"
      headerRight={<PlayPauseControl playing={pb.playing} onToggle={pb.toggle} label="school bus animation" />}
      footer="Stop BOTH ways on any undivided road. Only traffic across a physical raised median may proceed with caution."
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
        <CarSprite x={92} y={66} angle={90} scale={0.78} tone="ego" />
        <line x1="122" y1="54" x2="122" y2="80" stroke="#EF4444" strokeWidth="2.5" />
        <text x="92" y="83" textAnchor="middle" fill="#FCA5A5" fontSize="8" fontWeight="700" fontFamily="JetBrains Mono, monospace">STOP</text>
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
function DistanceDiagram() {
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
              ["wet", "Rain / Wet (~1.8×)"],
              ["ice", "Snow / Black Ice (3×+)"],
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
                surface === id ? "bg-blue text-white shadow-sm" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
              }`}
            >
              {text}
            </button>
          ))}
        </div>
      }
      footer="Official 2026 NS dry baselines: 63 m / 140 m / 205 m / 246 m. Wet or icy roads dramatically multiply braking distance."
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

// ==================== 10. ANIMATED 100-SERIES HIGHWAY MERGE ====================
function MergeDiagram() {
  const uid = useId().replace(/:/g, "");
  const [resetCount, setResetCount] = useState(0);
  const pb = useDiagramPlayback(true);

  const mergePath = "M20 132 L100 108 Q165 98 228 69 H340";

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="100-Series Highway · Acceleration Merge & Exit Ramp"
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
      footer="Match 100–110 km/h ON the acceleration ramp, never cross the painted gore zone, and brake only on the off-ramp."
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

        <text x="180" y="37" textAnchor="middle" fill="#94A3B8" fontSize="8.5" fontFamily="JetBrains Mono, monospace">
          100–110 km/h THROUGH TRAFFIC
        </text>
        <text x="180" y="146" textAnchor="middle" fill="#38BDF8" fontSize="8.2" fontWeight="700" fontFamily="JetBrains Mono, monospace">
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
function ParkBanDiagram() {
  return (
    <DiagramShell
      label="Statutory No-Stopping Zones (Even Without Signs)"
      footer="Memorize the ladder: 5 m hydrant/crosswalk · 7.5 m corner · 10 m stop/signal · 15 m railway rail · ≤ 30 cm curb."
    >
      <svg viewBox="0 0 360 176" className="w-full h-auto block" role="img" aria-label="Nova Scotia statutory no-stopping distances">
        <rect x="0" y="0" width="360" height="176" rx="8" fill="#1E293B" />

        <rect x="0" y="26" width="360" height="62" fill="#0F172A" />
        <rect x="36" y="0" width="52" height="106" fill="#0F172A" />
        <g stroke="#E2E8F0" strokeWidth="2.4" strokeDasharray="4 3">
          <line x1="94" y1="30" x2="94" y2="84" />
          <line x1="102" y1="30" x2="102" y2="84" />
        </g>

        <rect x="88" y="76" width="84" height="12" fill="#DC2626" opacity="0.88" />
        <text x="130" y="85" textAnchor="middle" fill="#FFFFFF" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          5m / 7.5m / 10m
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
          {[
            { d: "5 m", l: "Hydrant / Crosswalk", x: 0 },
            { d: "7.5 m", l: "Corner", x: 92 },
            { d: "10 m", l: "Stop / Signal", x: 170 },
            { d: "15 m", l: "Railway Rail", x: 258 },
          ].map((b) => (
            <g key={b.d} transform={`translate(${b.x} 0)`}>
              <rect x="0" y="0" width={b.x === 0 ? 86 : b.x === 92 ? 72 : 82} height="52" rx="6" fill="#0F172A" stroke="#DC2626" strokeWidth="1" />
              <text x="8" y="21" fill="#F87171" fontSize="12" fontWeight="700" fontFamily="JetBrains Mono, monospace">
                {b.d}
              </text>
              <text x="8" y="38" fill="#CBD5E1" fontSize="8" fontFamily="Inter, sans-serif">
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
function ParkCompareDiagram() {
  const cols = [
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
      label="Parking Sign Comparison · Authentic Canadian Signs"
      footer="Never confuse the slashed P (No Parking) with the slashed red octagon (No Stopping — RB-55)."
    >
      <div className="grid grid-cols-3 gap-2">
        {cols.map((c) => (
          <div key={c.id} className="rounded-lg bg-slate-900/95 border border-slate-700/80 p-2.5 flex flex-col items-center text-center">
            <div className="mb-2 bg-white/5 p-1.5 rounded-lg">
              <SignSvg id={c.id} size={46} />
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

// ==================== 16. NOVA SCOTIA SPEED PLATES ====================
function SpeedDiagram() {
  const plates = [
    { val: "30", label: "School Zone", sub: "Kids within 30 m", bg: "bg-white text-ink border-ink" },
    { val: "40", label: "Halifax Local", sub: "Posted calm streets", bg: "bg-white text-ink border-ink" },
    { val: "50", label: "Urban Default", sub: "Unposted / School >50", bg: "bg-white text-ink border-ink" },
    { val: "60", label: "Move Over", sub: "Flashing emergency", bg: "bg-white text-ink border-ink" },
    { val: "80", label: "Rural Default", sub: "Unposted highway", bg: "bg-white text-ink border-ink" },
    { val: "100", label: "100-Series", sub: "100–110 km/h posted", bg: "bg-white text-ink border-ink" },
    { val: "60", label: "Work Zone", sub: "Orange · fines 2×", bg: "bg-[#F97316] text-ink border-ink" },
  ];

  return (
    <DiagramShell
      label="Nova Scotia Speed Limits · Posted & Default Ceilings"
      footer="Signs set the legal maximum under ideal dry weather — always reduce speed for fog, rain, or snow."
    >
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {plates.map((p) => (
          <div key={p.label} className="rounded-lg bg-slate-900/90 border border-slate-700/70 p-2 flex items-center gap-2.5">
            <div className={`w-10 h-12 shrink-0 rounded border-2 flex flex-col items-center justify-center leading-none ${p.bg}`}>
              <span className="text-[6px] font-bold tracking-wider">MAX</span>
              <span className="font-display text-base font-bold mt-0.5">{p.val}</span>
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
                step === n ? "bg-blue text-white shadow-sm" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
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
function CyclistPassDiagram() {
  const uid = useId().replace(/:/g, "");
  const [resetCount, setResetCount] = useState(0);
  const pb = useDiagramPlayback(true);

  const passPath = "M36 84 C96 84 126 38 185 38 C244 38 270 84 334 84";

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="Nova Scotia 1-Metre Cyclist Law · Safe Pass"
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
      footer="You may cross a solid yellow centre line when oncoming traffic is clear to guarantee ≥ 1.0 m of space."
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
          ONCOMING CLEAR → OK TO CROSS SOLID YELLOW
        </text>
        <text x="180" y="126" textAnchor="middle" fill="#E2E8F0" fontSize="8" fontFamily="JetBrains Mono, monospace">
          DUTCH REACH: OPEN CAR DOOR WITH FAR HAND TO CHECK FOR BIKES
        </text>
      </svg>
    </DiagramShell>
  );
}

// ==================== 20. ANIMATED MOVE OVER LAW ====================
function MoveOverDiagram() {
  const uid = useId().replace(/:/g, "");
  const [resetCount, setResetCount] = useState(0);
  const pb = useDiagramPlayback(true);

  const movePath = "M36 74 H102 C136 74 150 34 196 34 H336";

  return (
    <DiagramShell
      containerRef={pb.containerRef}
      paused={!pb.active}
      label="Nova Scotia Move Over Law · Flashing Lights on Shoulder"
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
      footer="Slow to 60 km/h (or posted limit if lower) AND safely change one lane farther away."
    >
      <svg viewBox="0 0 360 138" className="w-full h-auto block" role="img" aria-label="Move Over law slow to 60 and change lanes">
        <ArrowMarkers idPrefix={uid} />
        <rect x="0" y="0" width="360" height="138" rx="8" fill="#1E293B" />
        <line x1="0" y1="14" x2="360" y2="14" stroke="#FACC15" strokeWidth="2.4" />
        <line x1="0" y1="54" x2="360" y2="54" stroke="#F8FAFC" strokeWidth="2" strokeDasharray="10 8" className="anim-dash-rev" />
        <line x1="0" y1="94" x2="360" y2="94" stroke="#F8FAFC" strokeWidth="2.2" />
        <rect x="0" y="96" width="360" height="42" fill="#334155" />

        {/* Stopped Emergency Vehicle with flashing lightbar */}
        <CarSprite x={246} y={114} angle={90} scale={0.92} tone="emergency" />
        <text x="246" y="135" textAnchor="middle" fill="#FCA5A5" fontSize="7.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          POLICE / TOW / AMBULANCE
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

        <rect x="128" y="18" width="84" height="22" rx="5" fill="#DC2626" />
        <text x="170" y="32.5" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontWeight="700" fontFamily="JetBrains Mono, monospace">
          ≤ 60 km/h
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
              dimmed ? "bg-blue text-white font-semibold" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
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
                step === n ? "bg-blue text-white shadow-sm" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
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
          {/* Animated gentle push-pull rotation on the rim + spokes */}
          <g className="anim-wheel-rock" style={{ transformOrigin: "0px 0px" }}>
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

// ==================== MASTER VISUAL ROUTER ====================
export function VisualBlock({ kind }: { kind: Visual }) {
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
      return <LightsDiagram />;
    case "hands":
      return <HandsDiagram />;
    case "bus":
      return <BusDiagram />;
    case "distances":
      return <DistanceDiagram />;
    case "seconds":
      return <SecondsDiagram />;
    case "merge":
      return <MergeDiagram />;
    case "parktypes":
      return <ParkTypesDiagram />;
    case "angle":
      return <AngleDiagram />;
    case "stall":
      return <StallDiagram />;
    case "parkban":
      return <ParkBanDiagram />;
    case "parkcmp":
      return <ParkCompareDiagram />;
    case "speeds":
      return <SpeedDiagram />;
    case "blindspot":
      return <BlindSpotDiagram />;
    case "row":
      return <RightOfWayDiagram />;
    case "cyclist":
      return <CyclistPassDiagram />;
    case "moveover":
      return <MoveOverDiagram />;
    case "highbeam":
      return <HighBeamDiagram />;
    case "threepoint":
      return <ThreePointTurnDiagram />;
    case "winter":
      return <WinterSkidDiagram />;
    case "steering":
      return <SteeringDiagram />;
  }
}
