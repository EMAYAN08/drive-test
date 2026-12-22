import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight, Eye, RotateCcw, Shuffle } from "lucide-react";
import type { SignGroup, SignItem } from "../data/guide";
import type { ProvincePack } from "../data/provinceTypes";
import { SignSvg } from "../app/signs";

type FlashFilter = "all" | "review" | SignGroup;

function shuffleList(arr: SignItem[]): SignItem[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function SignFlashcards({
  province,
  masteredIds,
  onMarkMastered,
  onMarkReview,
  onResetAll,
}: {
  province: ProvincePack;
  masteredIds: string[];
  onMarkMastered: (id: string) => void;
  onMarkReview: (id: string) => void;
  onResetAll: () => void;
}) {
  const { signs } = province;
  const [filter, setFilter] = useState<FlashFilter>("all");
  const [shuffledOrder, setShuffledOrder] = useState<string[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [revealed, setRevealed] = useState(false);

  const deck = useMemo(() => {
    let base: SignItem[];
    if (filter === "all") base = signs;
    else if (filter === "review") base = signs.filter((s) => !masteredIds.includes(s.id));
    else base = signs.filter((s) => s.group === filter);

    if (!shuffledOrder) return base;
    const rank = new Map(shuffledOrder.map((id, i) => [id, i]));
    return [...base].sort((a, b) => (rank.get(a.id) ?? 999) - (rank.get(b.id) ?? 999));
  }, [filter, masteredIds, shuffledOrder, signs]);

  const safeIdx = deck.length > 0 ? Math.min(idx, deck.length - 1) : 0;
  const current = deck[safeIdx];

  useEffect(() => {
    setIdx(0);
    setRevealed(false);
  }, [filter]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (e.code === "Space") {
        if (tag === "BUTTON") return;
        e.preventDefault();
        setRevealed((r) => !r);
      } else if (e.key === "ArrowRight" && deck.length > 0) {
        e.preventDefault();
        setIdx((i) => (i + 1) % deck.length);
        setRevealed(false);
      } else if (e.key === "ArrowLeft" && deck.length > 0) {
        e.preventDefault();
        setIdx((i) => (i - 1 + deck.length) % deck.length);
        setRevealed(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [deck.length]);

  const filters: { id: FlashFilter; label: string }[] = [
    { id: "all", label: `All (${signs.length})` },
    { id: "review", label: `Needs Review (${Math.max(0, signs.length - masteredIds.length)})` },
    { id: "must", label: "Orders" },
    { id: "mandatory", label: "Green Circle" },
    { id: "parking", label: "Parking" },
    { id: "warning", label: "Warning" },
    { id: "work", label: "Work Zones" },
    { id: "guide", label: "Guide" },
  ];

  const advance = () => {
    if (deck.length <= 1) {
      setRevealed(false);
      return;
    }
    setIdx((i) => (i + 1) % deck.length);
    setRevealed(false);
  };

  const handleShuffle = () => {
    setShuffledOrder(shuffleList(signs).map((s) => s.id));
    setIdx(0);
    setRevealed(false);
  };

  const masteredPct = Math.round((masteredIds.length / signs.length) * 100);

  return (
    <div className="space-y-5">
      {/* Mastery progress & group pills */}
      <div className="atlas-card rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap gap-1.5">
          {filters.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                filter === f.id
                  ? "bg-ink text-card"
                  : "bg-surface text-body hover:bg-line hover:text-ink"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleShuffle}
            className="inline-flex items-center gap-1.5 rounded-lg border border-line bg-paper hover:bg-surface px-2.5 py-1.5 text-xs font-semibold text-ink transition"
            title="Shuffle sign deck order"
          >
            <Shuffle className="w-3.5 h-3.5 text-blue" />
            Shuffle
          </button>

          <div className="text-right">
            <div className="font-mono text-xs font-semibold text-ink">
              {masteredIds.length} / {signs.length} Mastered ({masteredPct}%)
            </div>
            <div className="w-32 h-1.5 rounded-full bg-surface overflow-hidden mt-1">
              <div className="h-full bg-emerald transition-all" style={{ width: `${masteredPct}%` }} />
            </div>
          </div>

          {masteredIds.length > 0 && (
            <button
              type="button"
              onClick={onResetAll}
              className="rounded-lg border border-line px-2.5 py-1.5 text-xs text-muted hover:text-ink hover:bg-surface transition"
              title="Reset mastered signs"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {!current ? (
        <div className="atlas-card rounded-2xl p-10 text-center space-y-3">
          <CheckCircle2 className="w-10 h-10 text-emerald mx-auto" />
          <h3 className="text-xl font-bold text-ink">All {signs.length} Road Signs Mastered!</h3>
          <p className="text-sm text-body max-w-md mx-auto">
            You’ve marked every sign in this deck as mastered. Switch back to All Signs or test yourself in the 20-question Visual Road Signs Exam.
          </p>
          <button
            type="button"
            onClick={() => setFilter("all")}
            className="rounded-xl bg-blue-btn text-white font-semibold px-4 py-2 text-sm hover:bg-blue-hover transition"
          >
            Browse Full {signs.length}-Sign Deck
          </button>
        </div>
      ) : (
        <div className="max-w-2xl mx-auto space-y-4">
          <div
            role="button"
            tabIndex={0}
            aria-label={
              revealed
                ? `Sign flashcard showing ${current.name}. Press Space or Enter to hide answer.`
                : `Sign flashcard ${safeIdx + 1} of ${deck.length}. Press Space or Enter to reveal sign name and rule.`
            }
            onClick={() => setRevealed((r) => !r)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                setRevealed((r) => !r);
              }
            }}
            className="atlas-card rounded-2xl p-6 md:p-8 min-h-[340px] flex flex-col items-center justify-between text-center cursor-pointer select-none"
          >
            <div className="w-full flex items-center justify-between text-xs font-mono text-muted">
              <span>
                Card {safeIdx + 1} / {deck.length}
                {shuffledOrder ? " · Shuffled" : ""}
              </span>
              <span
                className={`px-2 py-0.5 rounded-full font-semibold ${
                  masteredIds.includes(current.id)
                    ? "bg-emerald-soft text-emerald"
                    : "bg-surface text-muted"
                }`}
              >
                {masteredIds.includes(current.id) ? "Mastered" : "Needs Review"}
              </span>
            </div>

            <div className="my-5 flex flex-col items-center" aria-live="polite">
              <div className="w-36 h-36 rounded-2xl bg-surface border border-line flex items-center justify-center shadow-inner">
                <SignSvg id={current.id} size={112} province={province.id} />
              </div>

              {revealed ? (
                <div className="mt-5 space-y-2 max-w-lg card-in">
                  <span className="inline-block font-mono text-[11px] uppercase tracking-wider text-blue font-semibold bg-blue-soft px-2.5 py-0.5 rounded-full">
                    {current.kind}
                  </span>
                  <h3 className="text-2xl font-bold text-ink">{current.name}</h3>
                  <p className="text-sm md:text-base text-body leading-relaxed">
                    {current.meaning}
                  </p>
                </div>
              ) : (
                <div className="mt-6 space-y-1.5">
                  <p className="text-sm font-semibold text-ink inline-flex items-center gap-1.5">
                    <Eye className="w-4 h-4 text-blue" />
                    Tap card or press <kbd className="font-mono text-xs px-1.5 py-0.5 rounded bg-surface border border-line">Space</kbd> to reveal
                  </p>
                  <p className="text-xs text-muted">Name the sign and state the exact {province.meta.name} rule before flipping.</p>
                </div>
              )}
            </div>

            <div className="w-full pt-3 border-t border-line flex items-center justify-between text-xs text-muted font-mono">
              <span>← / → navigate</span>
              <span>Space to flip</span>
            </div>
          </div>

          {/* Action Controls: clean 2-row grid on mobile, single row on sm+ */}
          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center sm:justify-between">
            <button
              type="button"
              onClick={() => {
                onMarkReview(current.id);
                advance();
              }}
              className="sm:order-2 inline-flex items-center justify-center gap-1.5 rounded-xl border border-caution/35 bg-caution-soft hover:brightness-95 dark:hover:brightness-110 text-caution font-semibold px-4 py-2.5 text-sm transition"
            >
              <RotateCcw className="w-4 h-4" /> Review Again
            </button>
            <button
              type="button"
              onClick={() => {
                onMarkMastered(current.id);
                if (filter === "review") {
                  setRevealed(false);
                } else {
                  advance();
                }
              }}
              className="sm:order-3 inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-btn hover:opacity-90 text-white font-semibold px-4 py-2.5 text-sm transition"
            >
              <CheckCircle2 className="w-4 h-4" /> Mastered
            </button>

            <button
              type="button"
              onClick={() => {
                setIdx((i) => (i - 1 + deck.length) % deck.length);
                setRevealed(false);
              }}
              className="sm:order-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-card hover:bg-surface px-3.5 py-2.5 text-sm font-medium text-ink transition"
            >
              <ChevronLeft className="w-4 h-4" /> Prev
            </button>
            <button
              type="button"
              onClick={advance}
              className="sm:order-4 inline-flex items-center justify-center gap-1.5 rounded-xl border border-line bg-card hover:bg-surface px-3.5 py-2.5 text-sm font-medium text-ink transition"
            >
              Next <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
