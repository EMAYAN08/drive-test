import { AlertTriangle, Baby, Hash, Shield, WineOff } from "lucide-react";
import type { ProvincePack } from "../data/provinceTypes";

export function QuickReference({ province }: { province: ProvincePack }) {
  const { quickRef } = province;
  const {
    bacLadder,
    childRestraintStages,
    demeritRows,
    gdlThresholds,
    keyNumbers,
  } = quickRef;
  const toneClasses = {
    blue: "border-blue/25 bg-blue-soft/60 text-blue",
    critical: "border-critical/25 bg-critical-soft/70 text-critical",
    caution: "border-caution/25 bg-caution-soft/70 text-caution",
    emerald: "border-emerald/25 bg-emerald-soft/70 text-emerald",
  };

  return (
    <section className="atlas-card rounded-2xl p-5 md:p-6 space-y-6 card-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-line">
        <div>
          <span className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-blue font-semibold">
            <Hash className="w-3.5 h-3.5" /> Quick Reference Sheet
          </span>
          <h2 className="text-xl md:text-2xl font-bold text-ink mt-0.5">
            {quickRef.title}
          </h2>
        </div>
        <span className="font-mono text-xs text-muted">{quickRef.badge}</span>
      </div>

      {/* Key Numbers Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {keyNumbers.map((k) => (
          <div
            key={k.label}
            className="rounded-xl border border-line bg-paper/70 p-3.5 flex flex-col justify-between"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="text-xs font-semibold text-ink">{k.label}</span>
              <span
                className={`font-mono text-xs font-bold px-2 py-0.5 rounded-md border shrink-0 ${toneClasses[k.tone]}`}
              >
                {k.value}
              </span>
            </div>
            <p className="text-xs text-muted mt-1.5 leading-relaxed">{k.detail}</p>
          </div>
        ))}
      </div>

      {/* Child Restraints (Oct 19, 2026 TSA) & BAC Warn Ladder */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pt-1">
        <div className="rounded-xl border border-line bg-paper/70 p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-ink">
              <Baby className="w-4 h-4 text-blue" />
              {quickRef.childHeading}
            </div>
            <span className="font-mono text-[10px] uppercase tracking-wider text-muted">
              {quickRef.childBadge}
            </span>
          </div>
          <div className="space-y-2">
            {childRestraintStages.map((s) => (
              <div
                key={s.stage}
                className="rounded-lg border border-line bg-card p-2.5 flex flex-col gap-0.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="text-xs font-bold text-ink">{s.stage}</span>
                  <span className="font-mono text-[11px] font-semibold text-blue bg-blue-soft px-2 py-0.5 rounded">
                    {s.criteria}
                  </span>
                </div>
                <p className="text-[11px] text-muted leading-snug">{s.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-line bg-paper/70 p-4 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-ink">
            <WineOff className="w-4 h-4 text-critical" />
            {quickRef.bacHeading}
          </div>
          <div className="space-y-2">
            {bacLadder.map((b) => (
              <div
                key={b.range}
                className="rounded-lg border border-line bg-card p-2.5 flex flex-col gap-0.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-1.5">
                  <span className="text-xs font-bold text-ink">{b.label}</span>
                  <span
                    className={`font-mono text-[11px] font-bold px-2 py-0.5 rounded ${
                      b.tone === "critical"
                        ? "bg-critical-soft text-critical"
                        : "bg-caution-soft text-caution"
                    }`}
                  >
                    {b.range}
                  </span>
                </div>
                <p className="text-[11px] text-muted leading-snug">{b.consequence}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Demerit Points & GDL Thresholds */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 pt-2">
        <div className="lg:col-span-3 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-ink">
            <AlertTriangle className="w-4 h-4 text-critical" />
            {quickRef.demeritHeading}
          </div>
          <div className="rounded-xl border border-line overflow-hidden bg-card">
            <table className="w-full text-left text-xs md:text-sm border-collapse">
              <thead>
                <tr className="bg-surface text-muted font-mono text-[11px] uppercase tracking-wider">
                  <th className="py-2.5 px-3.5 font-semibold">Offence</th>
                  <th className="py-2.5 px-3 font-semibold text-center w-16">Pts</th>
                  <th className="py-2.5 px-3.5 font-semibold hidden sm:table-cell">Impact</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {demeritRows.map((row) => (
                  <tr key={row.offence} className="hover:bg-paper/60">
                    <td className="py-2.5 px-3.5 text-ink font-medium align-top">
                      <div>{row.offence}</div>
                      <div className="sm:hidden text-[11px] font-normal text-muted mt-0.5 leading-snug">
                        {row.note}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-center align-top">
                      <span
                        className={`inline-block font-mono font-bold text-xs px-2 py-0.5 rounded-full ${
                          row.points >= 6
                            ? "bg-critical-soft text-critical"
                            : row.points >= 4
                              ? "bg-caution-soft text-caution"
                              : "bg-surface text-ink"
                        }`}
                      >
                        {row.points}
                      </span>
                    </td>
                    <td className="py-2.5 px-3.5 text-muted text-xs hidden sm:table-cell align-top">
                      {row.note}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-[11px] text-muted leading-snug">
            {quickRef.disclaimer}
          </p>
        </div>

        <div className="lg:col-span-2 space-y-2.5">
          <div className="flex items-center gap-2 text-sm font-bold text-ink">
            <Shield className="w-4 h-4 text-blue" />
            {quickRef.thresholdHeading}
          </div>
          {quickRef.noviceEscalatingNote && (
            <div className="rounded-xl border border-critical/30 bg-critical-soft/60 p-3 text-xs text-body leading-relaxed">
              <strong className="text-critical">Escalating Sanctions: </strong>
              {quickRef.noviceEscalatingNote}
            </div>
          )}
          <div className="space-y-2.5">
            {gdlThresholds.map((g) => (
              <div key={g.stage} className="rounded-xl border border-line bg-paper/70 p-3.5 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-sm text-ink">{g.stage}</span>
                  <span className="font-mono text-xs font-bold text-critical bg-critical-soft px-2 py-0.5 rounded-md">
                    Suspend: {g.suspend}
                  </span>
                </div>
                <div className="text-xs text-body">
                  <strong>Warning:</strong> {g.warn}
                </div>
                <div className="text-xs text-muted">
                  <strong>Penalty:</strong> {g.duration}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
