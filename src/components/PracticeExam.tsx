import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  Clock,
  Filter,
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

type ExamMode = "rules" | "signs" | "mock" | "sprint" | "topic";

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

function buildRun(mode: ExamMode, topicFilter?: string): ExamQuestion[] {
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
    case "topic":
      selected = shuffle(
        topicFilter ? questions.filter((q) => q.topic === topicFilter) : questions
      );
      break;
  }
  return selected.map(shuffleQuestionOptions);
}

function getTimerSeconds(mode: ExamMode, deckLen: number): number {
  switch (mode) {
    case "mock":
      return 30 * 60;
    case "rules":
    case "signs":
      return 15 * 60;
    case "sprint":
      return 8 * 60;
    case "topic":
      return Math.max(3, deckLen) * 60;
  }
}

function formatClock(sec: number): string {
  const s = Math.max(0, sec);
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${r.toString().padStart(2, "0")}`;
}

export function PracticeExam({
  bestScores,
  onSaveScore,
}: {
  bestScores: ExamBestScores;
  onSaveScore: (mode: "rules" | "signs", pct: number) => void;
}) {
  const [activeMode, setActiveMode] = useState<ExamMode | null>(null);
  const [activeTopic, setActiveTopic] = useState<string | undefined>(undefined);
  const [runLabel, setRunLabel] = useState("");
  const [deck, setDeck] = useState<ExamQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [finished, setFinished] = useState(false);

  const [timerEnabled, setTimerEnabled] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [confirmExit, setConfirmExit] = useState(false);

  const rulesPoolCount = useMemo(() => questions.filter((q) => q.mode === "rules").length, []);
  const signsPoolCount = useMemo(() => questions.filter((q) => q.mode === "signs").length, []);

  const topicStats = useMemo(() => {
    const counts = new Map<string, number>();
    for (const q of questions) {
      counts.set(q.topic, (counts.get(q.topic) ?? 0) + 1);
    }
    return Array.from(counts.entries()).sort((a, b) => a[0].localeCompare(b[0]));
  }, []);

  const modes: {
    id: Exclude<ExamMode, "topic">;
    title: string;
    subtitle: string;
    badge: string;
    meta: string;
    best?: number | null;
  }[] = [
    {
      id: "rules",
      title: "Road Rules Exam",
      subtitle: "Speed zones, right-of-way, 2026 TSA updates, impaired driving, GDL & winter control.",
      badge: "20 Qs · Pass 16/20",
      meta: `Draws from ${rulesPoolCount} rules questions`,
      best: bestScores.rulesBest,
    },
    {
      id: "signs",
      title: "Visual Road Signs Exam",
      subtitle: "Identify authentic Canadian TAC & Nova Scotia signs including Green Circle, RA-5 & RB-55.",
      badge: "20 Visual Qs · Pass 16/20",
      meta: `Draws from ${signsPoolCount} visual sign questions`,
      best: bestScores.signsBest,
    },
    {
      id: "mock",
      title: "Full Class 5 Mock Exam",
      subtitle: "Combined 20 rules + 20 signs. Requires ≥16/20 (80%) on BOTH sections independently to pass.",
      badge: "40 Qs · 80% EACH",
      meta: "True Access NS dress rehearsal",
    },
    {
      id: "sprint",
      title: "Quick 10 Sprint",
      subtitle: "Fast 10-question warm-up mixing high-frequency rules and Nova Scotia road signs.",
      badge: "10 Qs · ~3 mins",
      meta: `Draws from ${questions.length}-question bank`,
    },
  ];

  const finishExam = (nextAnswers: Record<string, number>) => {
    const correctCount = deck.reduce(
      (acc, q) => acc + (nextAnswers[q.id] === q.answerIndex ? 1 : 0),
      0
    );
    const pct = deck.length > 0 ? Math.round((correctCount / deck.length) * 100) : 0;
    if (activeMode === "rules" && deck.length === 20) {
      onSaveScore("rules", pct);
    } else if (activeMode === "signs" && deck.length === 20) {
      onSaveScore("signs", pct);
    } else if (activeMode === "mock" && deck.length === 40) {
      const rulesOnly = deck.filter((q) => q.mode === "rules");
      const signsOnly = deck.filter((q) => q.mode === "signs");
      if (rulesOnly.length > 0) {
        const rPct = Math.round(
          (rulesOnly.filter((q) => nextAnswers[q.id] === q.answerIndex).length / rulesOnly.length) * 100
        );
        onSaveScore("rules", rPct);
      }
      if (signsOnly.length > 0) {
        const sPct = Math.round(
          (signsOnly.filter((q) => nextAnswers[q.id] === q.answerIndex).length / signsOnly.length) * 100
        );
        onSaveScore("signs", sPct);
      }
    }
    setFinished(true);
    setConfirmExit(false);
  };

  const startMode = (
    mode: ExamMode,
    label?: string,
    customDeck?: ExamQuestion[],
    topicFilter?: string
  ) => {
    const nextDeck = customDeck
      ? shuffle(customDeck).map(shuffleQuestionOptions)
      : buildRun(mode, topicFilter);
    setActiveMode(mode);
    setActiveTopic(topicFilter);
    setRunLabel(
      label ??
        (mode === "rules"
          ? "Road Rules Exam"
          : mode === "signs"
            ? "Visual Road Signs Exam"
            : mode === "mock"
              ? "Full Class 5 Mock Exam"
              : mode === "topic"
                ? `Topic Drill · ${topicFilter ?? "All"}`
                : "Quick 10 Sprint")
    );
    setDeck(nextDeck);
    setIndex(0);
    setSelected(null);
    setAnswers({});
    setFinished(false);
    setConfirmExit(false);
    setElapsedSec(0);
    setTimeLeft(getTimerSeconds(mode, nextDeck.length));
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
      finishExam(answers);
    }
  };

  // Optional exam countdown & elapsed timer
  useEffect(() => {
    if (!activeMode || finished) return;
    const id = window.setInterval(() => {
      setElapsedSec((e) => e + 1);
      if (timerEnabled) {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [activeMode, finished, timerEnabled]);

  useEffect(() => {
    if (activeMode && !finished && timerEnabled && timeLeft === 0 && elapsedSec > 0) {
      finishExam(answers);
    }
  }, [timeLeft, activeMode, finished, timerEnabled, elapsedSec]);

  // Keyboard shortcuts: A-D / 1-4 select option; Enter advances
  useEffect(() => {
    if (!activeMode || finished || !current) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      const key = e.key.toLowerCase();
      if (selected === null) {
        const letterIdx = ["a", "b", "c", "d"].indexOf(key);
        const numIdx = ["1", "2", "3", "4"].indexOf(key);
        const chosen = letterIdx !== -1 ? letterIdx : numIdx;
        if (chosen !== -1 && chosen < current.options.length) {
          e.preventDefault();
          handleSelect(chosen);
        }
      } else if (e.key === "Enter" && tag !== "BUTTON") {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeMode, finished, current, selected, answers, index, deck.length]);

  const results = useMemo(() => {
    const correct = deck.filter((q) => answers[q.id] === q.answerIndex);
    const missed = deck.filter((q) => answers[q.id] !== q.answerIndex);
    const pct = deck.length > 0 ? Math.round((correct.length / deck.length) * 100) : 0;

    // Independent section check for Mock Exam (Access NS requires >= 80% on BOTH)
    const rulesOnly = deck.filter((q) => q.mode === "rules");
    const signsOnly = deck.filter((q) => q.mode === "signs");
    const hasBothSections =
      activeMode === "mock" && deck.length === 40 && rulesOnly.length > 0 && signsOnly.length > 0;

    const rulesCorrect = rulesOnly.filter((q) => answers[q.id] === q.answerIndex).length;
    const signsCorrect = signsOnly.filter((q) => answers[q.id] === q.answerIndex).length;
    const rulesPct = rulesOnly.length > 0 ? Math.round((rulesCorrect / rulesOnly.length) * 100) : 0;
    const signsPct = signsOnly.length > 0 ? Math.round((signsCorrect / signsOnly.length) * 100) : 0;

    const passed = hasBothSections ? rulesPct >= 80 && signsPct >= 80 : pct >= 80;

    // Per-topic breakdown sorted weakest first
    const byTopic = new Map<string, { topic: string; correct: number; total: number }>();
    for (const q of deck) {
      const entry = byTopic.get(q.topic) ?? { topic: q.topic, correct: 0, total: 0 };
      entry.total += 1;
      if (answers[q.id] === q.answerIndex) entry.correct += 1;
      byTopic.set(q.topic, entry);
    }
    const topicBreakdown = Array.from(byTopic.values())
      .map((t) => ({ ...t, pct: Math.round((t.correct / t.total) * 100) }))
      .sort((a, b) => a.pct - b.pct || a.topic.localeCompare(b.topic));

    return {
      correctCount: correct.length,
      missed,
      pct,
      passed,
      hasBothSections,
      rulesCorrect,
      rulesTotal: rulesOnly.length,
      rulesPct,
      rulesPassed: rulesPct >= 80,
      signsCorrect,
      signsTotal: signsOnly.length,
      signsPct,
      signsPassed: signsPct >= 80,
      topicBreakdown,
    };
  }, [deck, answers, activeMode]);

  // Mode selection lobby
  if (!activeMode) {
    return (
      <section className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-blue font-semibold">
              Access Nova Scotia Format · {questions.length}-Question Bank
            </p>
            <h2 className="section-heading mt-1">Interactive Practice Exams</h2>
            <p className="text-body mt-1.5 max-w-2xl">
              To pass at Access Nova Scotia, you must score at least <strong>16 / 20 (80%)</strong> on <strong>both</strong> the Road Rules test and the Road Signs test independently. Full Mock Exams enforce this exact dual-pass rule.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 font-mono text-xs">
            <button
              type="button"
              onClick={() => setTimerEnabled((v) => !v)}
              aria-pressed={timerEnabled}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 font-semibold transition ${
                timerEnabled
                  ? "border-blue-btn bg-blue-soft text-blue"
                  : "border-line bg-card text-muted hover:text-ink"
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              Timer: {timerEnabled ? "ON" : "OFF"}
            </button>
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

        {/* Topic-Filtered Drill Mode */}
        <div className="atlas-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-bold text-ink">
              <Filter className="w-4 h-4 text-blue" />
              Drill a Specific Topic
            </div>
            <span className="font-mono text-[11px] text-muted">
              {topicStats.length} topics · tap to launch
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {topicStats.map(([topic, count]) => (
              <button
                key={topic}
                type="button"
                onClick={() => startMode("topic", `Topic Drill · ${topic}`, undefined, topic)}
                className="rounded-full border border-line bg-paper hover:border-blue hover:bg-blue-soft/60 px-3 py-1.5 text-xs font-medium text-ink transition"
              >
                {topic} <span className="font-mono text-muted">({count})</span>
              </button>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Score Summary Screen
  if (finished) {
    return (
      <section className="space-y-6 card-in">
        <div className="atlas-card rounded-2xl p-6 md:p-8 space-y-5">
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
                {results.passed
                  ? results.hasBothSections
                    ? "PASS · Both Sections ≥ 80%"
                    : "PASS · ≥ 80% Achieved"
                  : results.hasBothSections
                    ? "FAIL · Both Sections Require ≥ 80%"
                    : "KEEP STUDYING · Below 80%"}
              </div>
              <h2 className="section-heading mt-3">
                {results.correctCount} / {deck.length} Correct ({results.pct}%)
              </h2>
              <p className="text-body mt-1">
                {results.passed
                  ? `Great work on the ${runLabel} (${formatClock(elapsedSec)}). You met Nova Scotia’s official 80% passing standard.`
                  : results.hasBothSections
                    ? `At Access Nova Scotia you must pass BOTH Road Rules and Road Signs independently at ≥80% — a high score on one section cannot offset a score below 80% on the other.`
                    : `You need 80% to pass at Access Nova Scotia. Review the missed items below and retry them right now.`}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5">
              {results.missed.length > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    startMode(activeMode, `${runLabel} — Missed Review`, shuffle(results.missed), activeTopic)
                  }
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-btn hover:bg-blue-hover text-white font-semibold px-4 py-2.5 text-sm transition"
                >
                  <RotateCcw className="w-4 h-4" />
                  Retry {results.missed.length} Missed
                </button>
              )}
              <button
                type="button"
                onClick={() => startMode(activeMode, undefined, undefined, activeTopic)}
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

          {/* Dual Section Pass/Fail Breakdown for Full Mock Exam */}
          {results.hasBothSections && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-line">
              <div
                className={`rounded-xl border p-3.5 flex items-center justify-between ${
                  results.rulesPassed
                    ? "border-emerald/30 bg-emerald-soft/60"
                    : "border-critical/30 bg-critical-soft/60"
                }`}
              >
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-wider text-muted font-semibold">
                    Road Rules Section
                  </div>
                  <div className="text-lg font-bold text-ink mt-0.5">
                    {results.rulesCorrect} / {results.rulesTotal} ({results.rulesPct}%)
                  </div>
                </div>
                <span
                  className={`font-mono text-xs font-bold px-2.5 py-1 rounded-full ${
                    results.rulesPassed ? "bg-emerald-btn text-white" : "bg-critical text-white"
                  }`}
                >
                  {results.rulesPassed ? "PASS" : "FAIL"}
                </span>
              </div>

              <div
                className={`rounded-xl border p-3.5 flex items-center justify-between ${
                  results.signsPassed
                    ? "border-emerald/30 bg-emerald-soft/60"
                    : "border-critical/30 bg-critical-soft/60"
                }`}
              >
                <div>
                  <div className="font-mono text-[11px] uppercase tracking-wider text-muted font-semibold">
                    Visual Signs Section
                  </div>
                  <div className="text-lg font-bold text-ink mt-0.5">
                    {results.signsCorrect} / {results.signsTotal} ({results.signsPct}%)
                  </div>
                </div>
                <span
                  className={`font-mono text-xs font-bold px-2.5 py-1 rounded-full ${
                    results.signsPassed ? "bg-emerald-btn text-white" : "bg-critical text-white"
                  }`}
                >
                  {results.signsPassed ? "PASS" : "FAIL"}
                </span>
              </div>
            </div>
          )}

          {/* Per-Topic Score Breakdown */}
          {results.topicBreakdown.length > 1 && (
            <div className="pt-3 border-t border-line space-y-2.5">
              <div className="flex items-center justify-between text-xs font-mono text-muted uppercase tracking-wider font-semibold">
                <span>Topic Breakdown (Weakest First)</span>
                <span>Time: {formatClock(elapsedSec)}</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                {results.topicBreakdown.map((t) => (
                  <div key={t.topic} className="rounded-lg bg-paper border border-line p-2.5 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-ink truncate">{t.topic}</span>
                      <span
                        className={`font-mono font-bold shrink-0 ${
                          t.pct >= 80 ? "text-emerald" : t.pct >= 50 ? "text-caution" : "text-critical"
                        }`}
                      >
                        {t.correct}/{t.total} ({t.pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-surface overflow-hidden">
                      <div
                        className={`h-full ${
                          t.pct >= 80 ? "bg-emerald" : t.pct >= 50 ? "bg-amber-500" : "bg-critical"
                        }`}
                        style={{ width: `${t.pct}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {results.missed.length > 0 && (
          <div className="space-y-3">
            <h3 className="text-lg font-bold text-ink">
              Missed Questions Review ({results.missed.length})
            </h3>
            <div className="grid grid-cols-1 gap-3">
              {results.missed.map((q) => {
                const chosenIdx = answers[q.id];
                const answered = chosenIdx !== undefined;
                return (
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
                            <strong>Your answer:</strong> {answered ? q.options[chosenIdx] : "Unanswered (timer ended)"}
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
                );
              })}
            </div>
          </div>
        )}
      </section>
    );
  }

  // Active Question Runner
  const progressPct = Math.round(((index + (selected !== null ? 1 : 0)) / deck.length) * 100);
  const answeredCount = Object.keys(answers).length;

  return (
    <section className="max-w-3xl mx-auto space-y-5 card-in">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="font-mono text-xs uppercase tracking-wider text-blue font-semibold">
            {runLabel}
          </span>
          <div className="text-sm text-muted">
            Question <strong className="text-ink">{index + 1}</strong> of {deck.length} · {current.topic}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {timerEnabled && (
            <span
              aria-live="off"
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 font-mono text-xs font-bold ${
                timeLeft <= 60
                  ? "border-critical/40 bg-critical-soft text-critical"
                  : "border-line bg-card text-ink"
              }`}
            >
              <Clock className="w-3.5 h-3.5" />
              {formatClock(timeLeft)}
            </span>
          )}

          {confirmExit ? (
            <div className="inline-flex items-center gap-1.5 rounded-lg border border-critical/30 bg-critical-soft px-2 py-1 text-xs">
              <span className="font-semibold text-critical">Exit?</span>
              <button
                type="button"
                onClick={() => setConfirmExit(false)}
                className="rounded bg-card border border-line px-2 py-0.5 font-semibold text-ink hover:bg-surface"
              >
                Stay
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmExit(false);
                  setActiveMode(null);
                }}
                className="rounded bg-critical px-2 py-0.5 font-semibold text-white"
              >
                Leave
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                if (answeredCount >= 1) {
                  setConfirmExit(true);
                } else {
                  setActiveMode(null);
                }
              }}
              className="rounded-lg border border-line bg-card hover:bg-surface px-3 py-1.5 text-xs font-medium text-muted hover:text-ink transition"
            >
              Exit Exam
            </button>
          )}
        </div>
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

        <div className="text-[11px] font-mono text-muted hidden sm:block">
          Keys: A–D or 1–4 to answer · Enter for next
        </div>

        {/* Instant Handbook Explanation */}
        {selected !== null && (
          <div className="rounded-xl bg-surface border border-line p-4 space-y-3 card-in" aria-live="polite">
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
