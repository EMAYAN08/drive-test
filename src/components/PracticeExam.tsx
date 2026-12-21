import { useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  XCircle,
} from "lucide-react";
import { questions, type ExamQuestion } from "../data/questions";
import { SignSvg } from "../app/signs";

export type ExamBestScores = {
  rulesBest: number | null;
  signsBest: number | null;
};

type ExamMode = "rules" | "signs" | "mock" | "sprint";

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function shuffleQuestionOptions(q: ExamQuestion): ExamQuestion {
  const tagged = q.options.map((text, idx) => ({ text, isCorrect: idx === q.answerIndex }));
  const mixed = shuffle(tagged);
  return {
    ...q,
    options: [mixed[0].text, mixed[1].text, mixed[2].text, mixed[3].text],
    answerIndex: mixed.findIndex((item) => item.isCorrect),
  };
}

function buildRun(mode: ExamMode): ExamQuestion[] {
  const rulePool = shuffle(questions.filter((q) => q.mode === "rules"));
  const signPool = shuffle(questions.filter((q) => q.mode === "signs"));
  let selected: ExamQuestion[];
  switch (mode) {
    case "rules":
      selected = rulePool.slice(0, 20);
      break;
    case "signs":
      selected = signPool.slice(0, 20);
      break;
    case "mock":
      selected = shuffle([...rulePool.slice(0, 20), ...signPool.slice(0, 20)]);
      break;
    case "sprint":
      selected = shuffle([...rulePool.slice(0, 6), ...signPool.slice(0, 4)]);
      break;
  }
  return selected.map(shuffleQuestionOptions);
}

export function PracticeExam({
  bestScores,
  onSaveScore,
}: {
  bestScores: ExamBestScores;
  onSaveScore: (mode: "rules" | "signs", pct: number) => void;
}) {
  const [activeMode, setActiveMode] = useState<ExamMode | null>(null);
  const [runLabel, setRunLabel] = useState("");
  const [deck, setDeck] = useState<ExamQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);

  const modes: {
    id: ExamMode;
    title: string;
    subtitle: string;
    badge: string;
    meta: string;
    best?: number | null;
  }[] = [
    {
      id: "rules",
      title: "Road Rules Exam",
      subtitle: "Speed zones, right-of-way, parking distances, GDL, demerits & winter control.",
      badge: "20 Qs · Pass 16/20",
      meta: "Official Access NS format (80%)",
      best: bestScores.rulesBest,
    },
    {
      id: "signs",
      title: "Visual Road Signs Exam",
      subtitle: "Identify authentic Canadian TAC & Nova Scotia signs including RA-5, RB-55 & WA-36.",
      badge: "20 Visual Qs · Pass 16/20",
      meta: "Official Access NS format (80%)",
      best: bestScores.signsBest,
    },
    {
      id: "mock",
      title: "Full Class 5 Mock Exam",
      subtitle: "Combined 20 rules + 20 visual road signs in one complete timed-style rehearsal.",
      badge: "40 Qs · Pass 32/40",
      meta: "Best final dress rehearsal",
    },
    {
      id: "sprint",
      title: "Quick 10 Sprint",
      subtitle: "Fast 10-question warm-up mixing high-frequency rules and Nova Scotia road signs.",
      badge: "10 Qs · ~3 mins",
      meta: "Great for daily repetition",
    },
  ];

  const startMode = (mode: ExamMode, label?: string, customDeck?: ExamQuestion[]) => {
    const nextDeck = customDeck
      ? shuffle(customDeck).map(shuffleQuestionOptions)
      : buildRun(mode);
    setActiveMode(mode);
    setRunLabel(
      label ??
        (mode === "rules"
          ? "Road Rules Exam"
          : mode === "signs"
            ? "Visual Road Signs Exam"
            : mode === "mock"
              ? "Full Class 5 Mock Exam"
              : "Quick 10 Sprint")
    );
    setDeck(nextDeck);
    setIndex(0);
    setSelected(null);
    setAnswers({});
    setFinished(false);
  };

  const current = deck[index];

  const handleSelect = (optionIdx: number) => {
    if (selected !== null || !current) return;
    setSelected(optionIdx);
    setAnswers((prev) => ({ ...prev, [current.id]: optionIdx }));
  };

  const handleNext = () => {
    if (index + 1 < deck.length) {
      setIndex((i) => i + 1);
      setSelected(null);
    } else {
      // Compute final score and save best scores
      const correctCount = deck.reduce(
        (acc, q) => acc + (answers[q.id] === q.answerIndex ? 1 : 0),
        0
      );
      const pct = Math.round((correctCount / deck.length) * 100);
      if (activeMode === "rules" && deck.length === 20) {
        onSaveScore("rules", pct);
      } else if (activeMode === "signs" && deck.length === 20) {
        onSaveScore("signs", pct);
      } else if (activeMode === "mock" && deck.length === 40) {
        const rulesOnly = deck.filter((q) => q.mode === "rules");
        const signsOnly = deck.filter((q) => q.mode === "signs");
        if (rulesOnly.length > 0) {
          const rPct = Math.round(
            (rulesOnly.filter((q) => answers[q.id] === q.answerIndex).length / rulesOnly.length) * 100
          );
          onSaveScore("rules", rPct);
        }
        if (signsOnly.length > 0) {
          const sPct = Math.round(
            (signsOnly.filter((q) => answers[q.id] === q.answerIndex).length / signsOnly.length) * 100
          );
          onSaveScore("signs", sPct);
        }
      }
      setFinished(true);
    }
  };

  const results = useMemo(() => {
    const correct = deck.filter((q) => answers[q.id] === q.answerIndex);
    const missed = deck.filter((q) => answers[q.id] !== q.answerIndex);
    const pct = deck.length > 0 ? Math.round((correct.length / deck.length) * 100) : 0;
    return { correctCount: correct.length, missed, pct, passed: pct >= 80 };
  }, [deck, answers]);

  // Mode selection lobby
  if (!activeMode) {
    return (
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-blue font-semibold">
              Access Nova Scotia Format · 80% Pass Threshold
            </p>
            <h2 className="section-heading mt-1">Interactive Practice Exams</h2>
            <p className="text-body mt-1.5 max-w-2xl">
              To earn your Nova Scotia licence, you must score at least <strong>16 / 20 (80%)</strong> on both the Road Rules test and the Road Signs test. Every question below is grounded in the 2026 Driver’s Handbook.
            </p>
          </div>
          <div className="flex items-center gap-3 font-mono text-xs">
            <div className="rounded-lg bg-card border border-line px-3 py-2">
              <span className="text-muted block">Rules Best</span>
              <span className="text-sm font-bold text-ink">
                {bestScores.rulesBest !== null ? `${bestScores.rulesBest}%` : "—"}
              </span>
            </div>
            <div className="rounded-lg bg-card border border-line px-3 py-2">
              <span className="text-muted block">Signs Best</span>
              <span className="text-sm font-bold text-ink">
                {bestScores.signsBest !== null ? `${bestScores.signsBest}%` : "—"}
              </span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => startMode(m.id)}
              className="atlas-card rounded-2xl p-5 text-left flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-soft text-blue font-mono text-xs font-semibold px-2.5 py-1">
                    {m.badge}
                  </span>
                  {m.best !== undefined && m.best !== null && (
                    <span
                      className={`font-mono text-xs font-semibold px-2 py-0.5 rounded-full ${
                        m.best >= 80
                          ? "bg-emerald-soft text-emerald"
                          : "bg-caution-soft text-caution"
                      }`}
                    >
                      Best: {m.best}%
                    </span>
                  )}
                </div>
                <h3 className="text-lg font-bold text-ink group-hover:text-blue transition">
                  {m.title}
                </h3>
                <p className="text-sm text-body mt-1.5">{m.subtitle}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-line flex items-center justify-between text-xs">
                <span className="font-mono text-muted">{m.meta}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-blue">
                  Start Exam <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>
    );
  }

  // Score Summary Screen
  if (finished) {
    return (
      <section className="space-y-6 card-in">
        <div className="atlas-card rounded-2xl p-6 md:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div
                className={`inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-xs font-bold uppercase tracking-wider ${
                  results.passed
                    ? "bg-emerald-soft text-emerald border border-emerald/20"
                    : "bg-critical-soft text-critical border border-critical/20"
                }`}
              >
                {results.passed ? <Award className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
                {results.passed ? "PASS · ≥ 80% Achieved" : "KEEP STUDYING · Below 80%"}
              </div>
              <h2 className="section-heading mt-3">
                {results.correctCount} / {deck.length} Correct ({results.pct}%)
              </h2>
              <p className="text-body mt-1">
                {results.passed
                  ? `Great work on the ${runLabel}. You met or beat Nova Scotia’s official 80% passing standard.`
                  : `You need 80% to pass at Access Nova Scotia. Review the missed items below and retry them right now.`}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {results.missed.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    startMode(activeMode, `${runLabel} — Missed Review`, shuffle(results.missed))
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-btn hover:bg-blue-hover text-white font-semibold px-4 py-2.5 text-sm transition"
                >
                  <RotateCcw className="w-4 h-4" />
                  Retry {results.missed.length} Missed
                </button>
              )}
              <button
                type="button"
                onClick={() => startMode(activeMode)}
                className="inline-flex items-center gap-2 rounded-xl bg-surface hover:bg-line text-ink font-semibold px-4 py-2.5 text-sm transition"
              >
                <Sparkles className="w-4 h-4" />
                New Shuffled Run
              </button>
              <button
                type="button"
                onClick={() => setActiveMode(null)}
                className="inline-flex items-center gap-2 rounded-xl border border-line bg-card hover:bg-surface text-body font-medium px-4 py-2.5 text-sm transition"
              >
                All Exam Modes
              </button>
            </div>
          </div>
        </div>

        {results.missed.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-lg font-bold text-ink">
              Missed Questions Review ({results.missed.length})
            </h3>
            <div className="grid grid-cols-1 gap-3">
              {results.missed.map((q) => (
                <div key={q.id} className="atlas-card rounded-xl p-4 md:p-5 flex flex-col sm:flex-row gap-4">
                  {q.signId && (
                    <div className="w-20 h-20 rounded-xl bg-surface border border-line flex items-center justify-center shrink-0">
                      <SignSvg id={q.signId} size={62} />
                    </div>
                  )}
                  <div className="space-y-2 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-muted">
                        {q.topic}
                      </span>
                    </div>
                    <p className="font-semibold text-ink">{q.prompt}</p>
                    <div className="text-sm space-y-1">
                      <p className="text-critical flex items-start gap-1.5">
                        <XCircle className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>
                          <strong>Your answer:</strong> {q.options[answers[q.id]]}
                        </span>
                      </p>
                      <p className="text-emerald flex items-start gap-1.5">
                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                        <span>
                          <strong>Correct answer:</strong> {q.options[q.answerIndex]}
                        </span>
                      </p>
                    </div>
                    <p className="text-sm text-body bg-surface/80 rounded-lg px-3 py-2 border border-line">
                      {q.explanation}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>
    );
  }

  // Active Question Runner
  const progressPct = Math.round(((index + (selected !== null ? 1 : 0)) / deck.length) * 100);

  return (
    <section className="max-w-3xl mx-auto space-y-5 card-in">
      <div className="flex items-center justify-between gap-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-blue font-semibold">
            {runLabel}
          </span>
          <div className="text-sm text-muted">
            Question <strong className="text-ink">{index + 1}</strong> of {deck.length} · {current.topic}
          </div>
        </div>
        <button
          type="button"
          onClick={() => setActiveMode(null)}
          className="rounded-lg border border-line bg-card hover:bg-surface px-3 py-1.5 text-xs font-medium text-muted hover:text-ink transition"
        >
          Exit Exam
        </button>
      </div>

      {/* Progress bar */}
      <div className="h-2 w-full rounded-full bg-surface overflow-hidden">
        <div
          className="h-full bg-blue transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="atlas-card rounded-2xl p-5 md:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row items-start gap-5">
          {current.signId && (
            <div className="w-28 h-28 rounded-2xl bg-surface border border-line flex items-center justify-center shrink-0 mx-auto sm:mx-0">
              <SignSvg id={current.signId} size={88} />
            </div>
          )}
          <h3 className="text-lg md:text-xl font-bold text-ink leading-snug">
            {current.prompt}
          </h3>
        </div>

        <div className="space-y-2.5">
          {current.options.map((opt, idx) => {
            const isChosen = selected === idx;
            const isCorrect = idx === current.answerIndex;
            let styles =
              "border-line bg-card hover:border-blue/50 hover:bg-blue-soft/40 text-ink";
            if (selected !== null) {
              if (isCorrect) {
                styles = "border-emerald bg-emerald-soft text-emerald font-semibold";
              } else if (isChosen && !isCorrect) {
                styles = "border-critical bg-critical-soft text-critical";
              } else {
                styles = "border-line bg-card text-muted opacity-70";
              }
            }

            return (
              <button
                key={idx}
                type="button"
                disabled={selected !== null}
                onClick={() => handleSelect(idx)}
                className={`w-full rounded-xl border-2 px-4 py-3 text-left text-sm md:text-base transition flex items-start gap-3 ${styles}`}
              >
                <span className="font-mono text-xs font-bold mt-0.5 w-6 h-6 rounded-md bg-surface text-ink flex items-center justify-center shrink-0">
                  {String.fromCharCode(65 + idx)}
                </span>
                <span className="flex-1">{opt}</span>
                {selected !== null && isCorrect && (
                  <CheckCircle2 className="w-5 h-5 text-emerald shrink-0 mt-0.5" />
                )}
                {selected !== null && isChosen && !isCorrect && (
                  <XCircle className="w-5 h-5 text-critical shrink-0 mt-0.5" />
                )}
              </button>
            );
          })}
        </div>

        {/* Instant Handbook Explanation */}
        {selected !== null && (
          <div className="rounded-xl bg-surface border border-line p-4 space-y-3 card-in">
            <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-ink">
              <BookOpen className="w-4 h-4 text-blue" />
              2026 NS Handbook Explanation
            </div>
            <p className="text-sm text-body leading-relaxed">{current.explanation}</p>
            <div className="pt-1 flex justify-end">
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-xl bg-blue-btn hover:bg-blue-hover text-white font-semibold px-5 py-2.5 text-sm transition"
              >
                {index + 1 < deck.length ? "Next Question" : "View Final Score"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
