import { useEffect, useMemo, useState } from "react";
import {
  AlertOctagon,
  ArrowRight,
  Car,
  CheckCircle2,
  ClipboardCheck,
  ExternalLink,
  FileText,
  Globe,
  MapPin,
  RotateCcw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  autoFailTriggers,
  checklist,
  examinerRubric,
  gdlStages,
  testCentres,
  type ChecklistCat,
} from "../data/guide";
import { HandsDiagram } from "../app/visuals";

const PRETRIP_STORAGE_KEY = "ns_drive_pretrip_v1";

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
  const [testedControls, setTestedControls] = useState<string[]>(() => {
    try {
      const raw = window.localStorage.getItem(PRETRIP_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const [regionFilter, setRegionFilter] = useState<string>("All");

  useEffect(() => {
    try {
      window.localStorage.setItem(PRETRIP_STORAGE_KEY, JSON.stringify(testedControls));
    } catch {
      /* ignore quota errors */
    }
  }, [testedControls]);

  const toggleControl = (id: string) => {
    setTestedControls((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const regions = useMemo(() => {
    const uniq = Array.from(new Set(testCentres.map((tc) => tc.region)));
    return ["All", ...uniq];
  }, []);

  const visibleCentres = useMemo(() => {
    if (regionFilter === "All") return testCentres;
    return testCentres.filter((tc) => tc.region === regionFilter);
  }, [regionFilter]);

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
            Road test fee: <strong>$52.54 (incl. HST)</strong> · Duration: <strong>~30 minutes</strong> · Book at{" "}
            <a
              href="https://novascotia.ca/sns/access/drivers.asp"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-blue hover:underline"
            >
              novascotia.ca
            </a>{" "}
            or{" "}
            <a href="tel:9024245851" className="font-semibold text-blue hover:underline">
              902-424-5851
            </a>
            .
          </p>
        </div>

        <div className="min-w-[248px] rounded-xl bg-paper border border-line p-4 space-y-2 shrink-0">
          <div className="flex items-center justify-between gap-3 text-xs font-mono">
            <span className="text-muted">Checklist Progress</span>
            <span className="font-bold text-ink whitespace-nowrap">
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
                        id={`checklist-${item.id}`}
                        name={`checklist-${item.id}`}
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
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <span className="font-mono text-xs uppercase tracking-wider text-blue font-semibold">
                Pre-Drive Walkthrough
              </span>
              <h3 className="text-xl font-bold text-ink mt-0.5">
                Vehicle Controls &amp; Hand Signals Drill
              </h3>
            </div>
            <div className="flex items-center gap-2 font-mono text-xs">
              <span
                className={`px-2 py-0.5 rounded-full font-semibold ${
                  testedControls.length === PRETRIP_CONTROLS.length
                    ? "bg-emerald-soft text-emerald"
                    : "bg-surface text-ink"
                }`}
              >
                {testedControls.length}/{PRETRIP_CONTROLS.length} rehearsed
              </span>
              {testedControls.length > 0 && (
                <button
                  type="button"
                  onClick={() => setTestedControls([])}
                  className="text-muted hover:text-ink underline text-[11px]"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
          <p className="text-sm text-body">
            Before leaving the parking stall, examiners ask you to activate controls and demonstrate left-arm hand signals. Tap each item as you rehearse it in the driver’s seat (saved automatically).
          </p>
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

      {/* Visual GDL Stage Timeline */}
      <div className="atlas-card rounded-2xl p-5 md:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div>
            <span className="font-mono text-xs uppercase tracking-wider text-blue font-semibold">
              Graduated Driver Licensing (GDL)
            </span>
            <h3 className="text-xl font-bold text-ink mt-0.5">
              Nova Scotia Licensing Progression Timeline
            </h3>
          </div>
          <span className="font-mono text-[11px] text-muted">
            *0.05%–0.079% BAC = warn-range suspension for full Class 5
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {gdlStages.map((s, idx) => (
            <div
              key={s.code}
              className="rounded-xl border border-line bg-paper/70 p-4 flex flex-col justify-between gap-3 relative"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold px-2 py-0.5 rounded-md bg-blue-soft text-blue">
                    {s.code}
                  </span>
                  {idx < gdlStages.length - 1 && (
                    <ArrowRight className="w-3.5 h-3.5 text-muted hidden lg:block" aria-hidden="true" />
                  )}
                </div>
                <div>
                  <h4 className="text-sm font-bold text-ink">{s.title}</h4>
                  <div className="font-mono text-[11px] text-muted">{s.duration}</div>
                </div>
                <ul className="space-y-1 text-xs text-body leading-snug">
                  {s.rules.map((r) => (
                    <li key={r} className="flex items-start gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue mt-1.5 shrink-0" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="pt-2.5 border-t border-line flex items-center justify-between font-mono text-[11px]">
                <span className="text-critical font-semibold">BAC: {s.bac}</span>
                <span className="text-ink font-semibold">Max: {s.suspend}</span>
              </div>
            </div>
          ))}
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
            {examinerRubric.map((r, i) => (
              <div
                key={r.title}
                className={`rounded-xl bg-paper border border-line p-3 ${
                  i === examinerRubric.length - 1 ? "sm:col-span-2" : ""
                }`}
              >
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

      {/* Newcomer / Out-of-Province 90-Day Exchange */}
      <div className="atlas-card rounded-2xl p-5 md:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-soft text-blue flex items-center justify-center shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base md:text-lg font-bold text-ink">
              New to Nova Scotia? 90-Day Licence Exchange
            </h3>
            <p className="text-sm text-body max-w-2xl leading-relaxed">
              New residents may drive on a valid out-of-province or international licence for <strong>up to 90 days</strong>. Reciprocal jurisdictions (Canadian provinces, US states, UK, Germany, South Korea, etc.) may exchange directly; others take the knowledge test, vision screen, and road test. Bring ID, residency proof, and translation/IDP if needed.
            </p>
          </div>
        </div>
        <a
          href="https://novascotia.ca/sns/access/drivers.asp"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-paper hover:bg-surface px-4 py-2 text-xs font-semibold text-ink transition shrink-0 self-start md:self-center"
        >
          Check Reciprocal Rules
          <ExternalLink className="w-3.5 h-3.5 text-blue" />
        </a>
      </div>

      {/* Provincial Nova Scotia Test Centres */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-blue" />
            <h3 className="text-xl font-bold text-ink">
              Nova Scotia Test Centres &amp; Local Routes ({testCentres.length})
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {regions.map((reg) => (
              <button
                key={reg}
                type="button"
                onClick={() => setRegionFilter(reg)}
                className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                  regionFilter === reg
                    ? "bg-ink text-card"
                    : "bg-card border border-line text-body hover:bg-surface"
                }`}
              >
                {reg}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {visibleCentres.map((tc) => (
            <div key={tc.name} className="atlas-card rounded-2xl p-5 space-y-2.5 flex flex-col justify-between">
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <h4 className="text-base font-bold text-ink leading-snug">{tc.name}</h4>
                  <span className="font-mono text-[10px] uppercase tracking-wider bg-surface text-muted px-2 py-0.5 rounded-full shrink-0">
                    {tc.region}
                  </span>
                </div>
                <p className="text-xs text-body">
                  <strong className="text-ink">Typical corridors:</strong> {tc.roads}
                </p>
              </div>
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
