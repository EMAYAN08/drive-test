import { useState } from "react";
import {
  AlertOctagon,
  Car,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  autoFailTriggers,
  checklist,
  examinerRubric,
  testCentres,
  type ChecklistCat,
} from "../data/guide";
import { HandsDiagram } from "../app/visuals";

const PRETRIP_CONTROLS = [
  { id: "sig", label: "Left & Right Turn Signals", detail: "Show examiner both indicators flash cleanly front and rear." },
  { id: "brake", label: "Brake Lights", detail: "Press brake firmly when asked — examiner stands behind your vehicle." },
  { id: "head", label: "Low & High-Beam Headlights", detail: "Demonstrate full headlights ON (not just DRLs) and high-beam toggle." },
  { id: "horn", label: "Horn", detail: "One brief audible tap on request." },
  { id: "wipers", label: "Windshield Wipers & Defroster", detail: "Know wiper speed dial and front/rear defroster switches without hunting." },
  { id: "parkbrake", label: "Parking Brake & Hazard Flashers", detail: "Show you can firmly engage/release the hand/foot/electronic parking brake." },
];

export function TestDayHub({
  checkedIds,
  onToggleCheck,
  onResetChecks,
}: {
  checkedIds: string[];
  onToggleCheck: (id: string) => void;
  onResetChecks: () => void;
}) {
  const [testedControls, setTestedControls] = useState<string[]>([]);

  const toggleControl = (id: string) => {
    setTestedControls((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const groups: { id: ChecklistCat; title: string; icon: typeof FileText; desc: string }[] = [
    {
      id: "documents",
      title: "Documents in Hand",
      icon: FileText,
      desc: "Missing any one document ends the road test before you turn the key.",
    },
    {
      id: "vehicle",
      title: "Vehicle Pre-Trip Safety",
      icon: Car,
      desc: "Examiners inspect your car even with a valid MVI windshield sticker.",
    },
    {
      id: "mindset",
      title: "Route & Exam Mindset",
      icon: Sparkles,
      desc: "Small habits that keep nerves calm during the 30-minute drive.",
    },
  ];

  const pct = Math.round((checkedIds.length / checklist.length) * 100);

  return (
    <section className="space-y-8 card-in">
      {/* Header & Progress Bar */}
      <div className="atlas-card rounded-2xl p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-blue font-semibold">
            <ClipboardCheck className="w-4 h-4" /> Class 5 Road Exam Readiness
          </span>
          <h2 className="section-heading mt-1">Test-Day Command Centre</h2>
          <p className="text-body mt-1 text-sm md:text-base max-w-2xl">
            Road test fee: <strong>$52.54 (incl. HST)</strong> · Duration: <strong>~30 minutes</strong> · Book at <strong>novascotia.ca</strong> or 902-424-5851.
          </p>
        </div>

        <div className="min-w-[220px] rounded-xl bg-paper border border-line p-4 space-y-2">
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="text-muted">Checklist Progress</span>
            <span className="font-bold text-ink">
              {checkedIds.length}/{checklist.length} ({pct}%)
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-surface overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${
                pct === 100 ? "bg-emerald" : "bg-blue"
              }`}
              style={{ width: `${pct}%` }}
            />
          </div>
          {checkedIds.length > 0 && (
            <button
              type="button"
              onClick={onResetChecks}
              className="inline-flex items-center gap-1 text-[11px] font-mono text-muted hover:text-ink transition"
            >
              <RotateCcw className="w-3 h-3" /> Reset checklist
            </button>
          )}
        </div>
      </div>

      {/* Categorized Readiness Checklist */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {groups.map((g) => {
          const Icon = g.icon;
          const items = checklist.filter((c) => c.cat === g.id);
          const doneCount = items.filter((i) => checkedIds.includes(i.id)).length;
          return (
            <div key={g.id} className="atlas-card rounded-2xl p-5 flex flex-col">
              <div className="flex items-start justify-between gap-2 pb-3 border-b border-line">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-soft text-blue flex items-center justify-center shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-ink">{g.title}</h3>
                    <p className="text-xs text-muted">{g.desc}</p>
                  </div>
                </div>
                <span className="font-mono text-xs font-semibold text-muted shrink-0">
                  {doneCount}/{items.length}
                </span>
              </div>

              <div className="mt-3 space-y-2">
                {items.map((item) => {
                  const checked = checkedIds.includes(item.id);
                  return (
                    <label
                      key={item.id}
                      className={`flex items-start gap-3 rounded-xl p-2.5 border cursor-pointer transition ${
                        checked
                          ? "border-emerald/30 bg-emerald-soft/60"
                          : "border-transparent hover:bg-surface/70"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => onToggleCheck(item.id)}
                        className="mt-1 w-4 h-4 rounded accent-blue shrink-0"
                      />
                      <div className="text-sm leading-snug">
                        <div className={`font-medium ${checked ? "line-through text-muted" : "text-ink"}`}>
                          {item.label}
                        </div>
                        <div className="text-xs text-muted mt-0.5">{item.detail}</div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      {/* Interactive Pre-Trip Controls & Hand Signals */}
      <div className="atlas-card rounded-2xl p-5 md:p-6 grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="space-y-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-blue font-semibold">
              Pre-Drive Walkthrough
            </span>
            <h3 className="text-xl font-bold text-ink mt-0.5">
              Vehicle Controls &amp; Hand Signals Drill
            </h3>
            <p className="text-sm text-body mt-1">
              Before leaving the parking stall, examiners ask you to activate controls and demonstrate left-arm hand signals. Tap each item as you rehearse it in the driver’s seat.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {PRETRIP_CONTROLS.map((ctrl) => {
              const ok = testedControls.includes(ctrl.id);
              return (
                <button
                  key={ctrl.id}
                  type="button"
                  onClick={() => toggleControl(ctrl.id)}
                  aria-pressed={ok}
                  className={`rounded-xl border p-3 text-left transition ${
                    ok
                      ? "border-emerald bg-emerald-soft/70"
                      : "border-line bg-paper/60 hover:border-blue/40"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-ink">{ctrl.label}</span>
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${ok ? "text-emerald" : "text-faint"}`}
                    />
                  </div>
                  <p className="text-[11px] text-muted mt-1 leading-snug">{ctrl.detail}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <HandsDiagram />
        </div>
      </div>

      {/* Examiner 9-Point Rubric & Automatic Fail Triggers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="atlas-card rounded-2xl p-5 md:p-6 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-blue" />
            <h3 className="text-lg font-bold text-ink">Examiner 9-Point Scoring Rubric</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {examinerRubric.map((r) => (
              <div key={r.title} className="rounded-xl bg-paper border border-line p-3">
                <div className="text-xs font-bold text-ink">{r.title}</div>
                <p className="text-xs text-muted mt-1 leading-relaxed">{r.focus}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="atlas-card rounded-2xl p-5 md:p-6 space-y-4 border-critical/25">
          <div className="flex items-center gap-2">
            <AlertOctagon className="w-5 h-5 text-critical" />
            <h3 className="text-lg font-bold text-ink">Automatic Fail Triggers</h3>
          </div>
          <p className="text-sm text-body">
            Any one of these dangerous actions immediately ends or fails the Class 5 road exam regardless of how clean the rest of the drive was:
          </p>
          <div className="space-y-2.5">
            {autoFailTriggers.map((t) => (
              <div
                key={t.label}
                className="rounded-xl border border-critical/20 bg-critical-soft/60 p-3"
              >
                <div className="text-xs font-bold text-critical uppercase tracking-wide font-mono">
                  {t.label}
                </div>
                <p className="text-xs text-body mt-1 leading-relaxed">{t.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Halifax / Dartmouth / Sackville Test Centres */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <MapPin className="w-5 h-5 text-blue" />
          <h3 className="text-xl font-bold text-ink">Halifax-Area Test Centres &amp; Local Routes</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {testCentres.map((tc) => (
            <div key={tc.name} className="atlas-card rounded-2xl p-5 space-y-2.5">
              <h4 className="text-base font-bold text-ink">{tc.name}</h4>
              <p className="text-xs text-body">
                <strong className="text-ink">Typical corridors:</strong> {tc.roads}
              </p>
              <p className="text-xs text-muted bg-surface/80 rounded-lg p-2.5 border border-line leading-relaxed">
                <strong className="text-ink">Watch for:</strong> {tc.watchFor}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
