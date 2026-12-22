import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  ArrowUp,
  BookOpen,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Compass,
  ExternalLink,
  GraduationCap,
  Hash,
  Layers,
  Maximize2,
  Moon,
  Search,
  Signpost,
  Sun,
  X,
} from "lucide-react";
import {
  levelLabel,
  type Card,
  type Level,
  type SignGroup,
  type StudyFilterId,
} from "../data/guide";
import {
  PROVINCE_LIST,
  PROVINCE_STORAGE_KEY,
  PROVINCES,
  type ProvinceId,
} from "../data/provinces";
import { SignSvg } from "./signs";
import { VisualBlock } from "./visuals";
import { PracticeExam, type ExamBestScores } from "../components/PracticeExam";
import { SignFlashcards } from "../components/SignFlashcards";
import { QuickReference } from "../components/QuickReference";
import { TestDayHub } from "../components/TestDayHub";

type AppTab = "study" | "signs" | "exam" | "testday";

const VALID_TABS: AppTab[] = ["study", "signs", "exam", "testday"];
const THEME_STORAGE_KEY = "ns_drive_theme";

type ThemeMode = "light" | "dark";

function getInitialTheme(): ThemeMode {
  if (typeof window === "undefined") return "light";
  if (document.documentElement.classList.contains("dark")) return "dark";
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    /* ignore */
  }
  return window.matchMedia?.("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function parseHash(rawHash: string): { province: ProvinceId | null; tab: AppTab | null } {
  const cleaned = rawHash.replace(/^#/, "").trim().toLowerCase();
  if (!cleaned) return { province: null, tab: null };
  if (cleaned === "ns" || cleaned === "on") {
    return { province: cleaned, tab: null };
  }
  if (VALID_TABS.includes(cleaned as AppTab)) {
    // Legacy NS hash (#study, #signs, #exam, #testday) defaults strictly to NS
    return { province: "ns", tab: cleaned as AppTab };
  }
  const match = cleaned.match(/^(ns|on)\/(study|signs|exam|testday)$/);
  if (match) {
    return { province: match[1] as ProvinceId, tab: match[2] as AppTab };
  }
  return { province: null, tab: null };
}

function getInitialRoute(): { province: ProvinceId; tab: AppTab } {
  if (typeof window === "undefined") return { province: "ns", tab: "study" };
  const fromHash = parseHash(window.location.hash);
  if (fromHash.province) {
    return { province: fromHash.province, tab: fromHash.tab ?? "study" };
  }
  try {
    const queryProv = new URLSearchParams(window.location.search).get("province")?.toLowerCase();
    if (queryProv === "ns" || queryProv === "on") {
      return { province: queryProv, tab: fromHash.tab ?? "study" };
    }
    const stored = window.localStorage.getItem(PROVINCE_STORAGE_KEY);
    if (stored === "ns" || stored === "on") {
      return { province: stored, tab: fromHash.tab ?? "study" };
    }
  } catch {
    /* ignore */
  }
  return { province: "ns", tab: fromHash.tab ?? "study" };
}

function loadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

const levelBadgeStyles: Record<Level, string> = {
  critical: "bg-critical-soft text-critical border-critical/20",
  essential: "bg-blue-soft text-blue border-blue/20",
  caution: "bg-caution-soft text-caution border-caution/20",
  note: "bg-surface text-muted border-line",
};

export function GuideApp() {
  const [initialRoute] = useState(getInitialRoute);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [provinceId, setProvinceId] = useState<ProvinceId>(initialRoute.province);
  const [tab, setTab] = useState<AppTab>(initialRoute.tab);
  const [studyFilter, setStudyFilter] = useState<StudyFilterId>("all");
  const [criticalOnly, setCriticalOnly] = useState(false);
  const [studyQuery, setStudyQuery] = useState("");
  const [showQuickRef, setShowQuickRef] = useState(false);
  const [showBackTop, setShowBackTop] = useState(false);

  const [signsMode, setSignsMode] = useState<"browse" | "flashcards">("browse");
  const [signGroupFilter, setSignGroupFilter] = useState<"all" | SignGroup>("all");
  const [signQuery, setSignQuery] = useState("");
  const [activeSignId, setActiveSignId] = useState<string | null>(null);

  // Isolated per-province persisted user study state (zero cross-province collision)
  const [savedByProv, setSavedByProv] = useState<Record<ProvinceId, string[]>>(() => ({
    ns: loadJson(PROVINCES.ns.storageKeys.saved, []),
    on: loadJson(PROVINCES.on.storageKeys.saved, []),
  }));
  const [studiedByProv, setStudiedByProv] = useState<Record<ProvinceId, string[]>>(() => ({
    ns: loadJson(PROVINCES.ns.storageKeys.studied, []),
    on: loadJson(PROVINCES.on.storageKeys.studied, []),
  }));
  const [masteredByProv, setMasteredByProv] = useState<Record<ProvinceId, string[]>>(() => ({
    ns: loadJson(PROVINCES.ns.storageKeys.mastered, []),
    on: loadJson(PROVINCES.on.storageKeys.mastered, []),
  }));
  const [checkedByProv, setCheckedByProv] = useState<Record<ProvinceId, string[]>>(() => ({
    ns: loadJson(PROVINCES.ns.storageKeys.checklist, []),
    on: loadJson(PROVINCES.on.storageKeys.checklist, []),
  }));
  const [scoresByProv, setScoresByProv] = useState<Record<ProvinceId, ExamBestScores>>(() => ({
    ns: loadJson(PROVINCES.ns.storageKeys.scores, { rulesBest: null, signsBest: null }),
    on: loadJson(PROVINCES.on.storageKeys.scores, { rulesBest: null, signsBest: null }),
  }));

  const province = PROVINCES[provinceId];
  const { cards, signs, signGroups, studyCategories, questions, sourceLabel, shapeDecoder, meta } = province;
  const { checklist } = province.testDay;

  const savedIds = savedByProv[provinceId];
  const studiedIds = studiedByProv[provinceId];
  const masteredSignIds = masteredByProv[provinceId];
  const checkedIds = checkedByProv[provinceId];
  const bestScores = scoresByProv[provinceId];

  const searchInputRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeModalBtnRef = useRef<HTMLButtonElement>(null);
  const lastTriggerRef = useRef<HTMLElement | null>(null);

  const visualCount = useMemo(() => cards.filter((c) => Boolean(c.visual)).length, [cards]);
  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { all: cards.length, saved: savedIds.length };
    for (const c of cards) {
      map[c.cat] = (map[c.cat] ?? 0) + 1;
    }
    return map;
  }, [cards, savedIds.length]);

  useEffect(() => {
    const isDark = theme === "dark";
    document.documentElement.classList.toggle("dark", isDark);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", isDark ? "#090e1a" : "#eef2f6");
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  // Dynamic page title & persisted active province
  useEffect(() => {
    document.title = meta.pageTitle;
    try {
      window.localStorage.setItem(PROVINCE_STORAGE_KEY, provinceId);
    } catch {
      /* ignore */
    }
  }, [provinceId, meta.pageTitle]);

  // URL hash synchronization (supports legacy #study and new #ns/study | #on/study)
  useEffect(() => {
    const onHash = () => {
      const parsed = parseHash(window.location.hash);
      if (parsed.province && parsed.province !== provinceId) {
        setProvinceId(parsed.province);
        setStudyFilter("all");
        setCriticalOnly(false);
        setStudyQuery("");
        setSignGroupFilter("all");
        setSignQuery("");
        setActiveSignId(null);
      }
      if (parsed.tab) {
        setTab(parsed.tab);
      }
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, [provinceId]);

  // Show Back-to-Top button after scrolling > 600px
  useEffect(() => {
    const onScroll = () => setShowBackTop(window.scrollY > 600);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const toggleTheme = () => setTheme((prev) => (prev === "dark" ? "light" : "dark"));

  useEffect(() => {
    try {
      window.localStorage.setItem(PROVINCES.ns.storageKeys.saved, JSON.stringify(savedByProv.ns));
      window.localStorage.setItem(PROVINCES.on.storageKeys.saved, JSON.stringify(savedByProv.on));
    } catch {
      /* ignore quota errors */
    }
  }, [savedByProv]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROVINCES.ns.storageKeys.studied, JSON.stringify(studiedByProv.ns));
      window.localStorage.setItem(PROVINCES.on.storageKeys.studied, JSON.stringify(studiedByProv.on));
    } catch {
      /* ignore quota errors */
    }
  }, [studiedByProv]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROVINCES.ns.storageKeys.mastered, JSON.stringify(masteredByProv.ns));
      window.localStorage.setItem(PROVINCES.on.storageKeys.mastered, JSON.stringify(masteredByProv.on));
    } catch {
      /* ignore */
    }
  }, [masteredByProv]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROVINCES.ns.storageKeys.checklist, JSON.stringify(checkedByProv.ns));
      window.localStorage.setItem(PROVINCES.on.storageKeys.checklist, JSON.stringify(checkedByProv.on));
    } catch {
      /* ignore */
    }
  }, [checkedByProv]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PROVINCES.ns.storageKeys.scores, JSON.stringify(scoresByProv.ns));
      window.localStorage.setItem(PROVINCES.on.storageKeys.scores, JSON.stringify(scoresByProv.on));
    } catch {
      /* ignore */
    }
  }, [scoresByProv]);

  const filteredCards = useMemo(() => {
    const q = studyQuery.trim().toLowerCase();
    return cards.filter((card) => {
      if (studyFilter === "saved" && !savedIds.includes(card.id)) return false;
      if (studyFilter !== "all" && studyFilter !== "saved" && card.cat !== studyFilter) {
        return false;
      }
      if (criticalOnly && card.level !== "critical") return false;
      if (!q) return true;
      const haystack = `${card.title} ${card.lede} ${(card.bullets ?? []).join(" ")}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [cards, studyFilter, criticalOnly, studyQuery, savedIds]);

  const filteredSigns = useMemo(() => {
    const q = signQuery.trim().toLowerCase();
    return signs.filter((s) => {
      if (signGroupFilter !== "all" && s.group !== signGroupFilter) return false;
      if (!q) return true;
      return `${s.name} ${s.kind} ${s.meaning}`.toLowerCase().includes(q);
    });
  }, [signs, signGroupFilter, signQuery]);

  const openSignModal = (id: string) => {
    lastTriggerRef.current = document.activeElement as HTMLElement | null;
    setActiveSignId(id);
  };

  const closeSignModal = () => {
    setActiveSignId(null);
  };

  const isModalOpen = Boolean(activeSignId);

  // Focus management and scroll lock strictly on modal open/close transitions
  useEffect(() => {
    if (!isModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const timer = window.setTimeout(() => closeModalBtnRef.current?.focus(), 0);
    return () => {
      window.clearTimeout(timer);
      document.body.style.overflow = prevOverflow;
      lastTriggerRef.current?.focus?.();
    };
  }, [isModalOpen]);

  // Global keyboard shortcut: modal trap/arrows/Escape, '/' focuses search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (activeSignId) {
        if (e.key === "Escape") {
          e.preventDefault();
          closeSignModal();
          return;
        }
        if (e.key === "Tab" && modalRef.current) {
          const focusables = modalRef.current.querySelectorAll<HTMLElement>(
            'button:not([disabled]), [href], input:not([disabled]), [tabindex]:not([tabindex="-1"])'
          );
          if (focusables.length > 0) {
            const first = focusables[0];
            const last = focusables[focusables.length - 1];
            if (e.shiftKey && document.activeElement === first) {
              e.preventDefault();
              last.focus();
            } else if (!e.shiftKey && document.activeElement === last) {
              e.preventDefault();
              first.focus();
            }
          }
          return;
        }
        const list = filteredSigns.length > 0 ? filteredSigns : signs;
        const idx = list.findIndex((s) => s.id === activeSignId);
        if (idx !== -1 && list.length > 1) {
          if (e.key === "ArrowRight") {
            e.preventDefault();
            setActiveSignId(list[(idx + 1) % list.length].id);
            return;
          }
          if (e.key === "ArrowLeft") {
            e.preventDefault();
            setActiveSignId(list[(idx - 1 + list.length) % list.length].id);
            return;
          }
        }
        return;
      }

      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      const isFormField = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      if (e.key === "/" && !isFormField) {
        if (tab === "study" || (tab === "signs" && signsMode === "browse")) {
          e.preventDefault();
          searchInputRef.current?.focus();
        }
      } else if (e.key === "Escape") {
        if (tab === "study" && studyQuery) {
          setStudyQuery("");
          searchInputRef.current?.blur();
        } else if (tab === "signs" && signQuery) {
          setSignQuery("");
          searchInputRef.current?.blur();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [tab, signsMode, studyQuery, signQuery, activeSignId, filteredSigns, signs]);

  const toggleSave = (id: string) => {
    setSavedByProv((prev) => {
      const list = prev[provinceId];
      const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
      return { ...prev, [provinceId]: next };
    });
  };

  const toggleStudied = (id: string) => {
    setStudiedByProv((prev) => {
      const list = prev[provinceId];
      const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
      return { ...prev, [provinceId]: next };
    });
  };

  const markSignMastered = (id: string) => {
    setMasteredByProv((prev) => {
      const list = prev[provinceId];
      return list.includes(id) ? prev : { ...prev, [provinceId]: [...list, id] };
    });
  };

  const markSignReview = (id: string) => {
    setMasteredByProv((prev) => ({
      ...prev,
      [provinceId]: prev[provinceId].filter((x) => x !== id),
    }));
  };

  const toggleSignMastered = (id: string) => {
    setMasteredByProv((prev) => {
      const list = prev[provinceId];
      const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
      return { ...prev, [provinceId]: next };
    });
  };

  const resetMasteredSigns = () => {
    setMasteredByProv((prev) => ({ ...prev, [provinceId]: [] }));
  };

  const toggleChecklist = (id: string) => {
    setCheckedByProv((prev) => {
      const list = prev[provinceId];
      const next = list.includes(id) ? list.filter((x) => x !== id) : [...list, id];
      return { ...prev, [provinceId]: next };
    });
  };

  const resetChecklist = () => {
    setCheckedByProv((prev) => ({ ...prev, [provinceId]: [] }));
  };

  const handleSaveScore = (mode: "rules" | "signs", pct: number) => {
    setScoresByProv((prev) => {
      const curr = prev[provinceId];
      return {
        ...prev,
        [provinceId]: {
          rulesBest:
            mode === "rules"
              ? curr.rulesBest === null
                ? pct
                : Math.max(curr.rulesBest, pct)
              : curr.rulesBest,
          signsBest:
            mode === "signs"
              ? curr.signsBest === null
                ? pct
                : Math.max(curr.signsBest, pct)
              : curr.signsBest,
        },
      };
    });
  };

  const checklistPct = Math.round((checkedIds.length / checklist.length) * 100);

  const navTabs: { id: AppTab; label: string; shortLabel: string; icon: typeof BookOpen }[] = [
    { id: "study", label: "Study Guide", shortLabel: "Study", icon: BookOpen },
    { id: "signs", label: "Road Signs", shortLabel: "Signs", icon: Signpost },
    { id: "exam", label: "Practice Exam", shortLabel: "Exam", icon: GraduationCap },
    { id: "testday", label: "Test Day", shortLabel: "Test Day", icon: ClipboardCheck },
  ];

  const switchTab = (next: AppTab) => {
    setTab(next);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${provinceId}/${next}`);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const switchProvince = (next: ProvinceId) => {
    if (next === provinceId) return;
    setProvinceId(next);
    // Reset transient filters/search/modal cleanly so no stale NS/ON state leaks
    setStudyFilter("all");
    setCriticalOnly(false);
    setStudyQuery("");
    setSignGroupFilter("all");
    setSignQuery("");
    setActiveSignId(null);
    if (typeof window !== "undefined") {
      window.history.replaceState(null, "", `#${next}/${tab}`);
    }
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const heroImageUrl = `${import.meta.env.BASE_URL}${meta.heroImage}`;

  return (
    <div className="min-h-screen flex flex-col bg-paper text-ink pb-[calc(5.25rem+env(safe-area-inset-bottom))] md:pb-0">
      {/* Skip to Main Content (Accessibility) */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[60] focus:rounded-xl focus:bg-blue-btn focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:text-white focus:shadow-lg"
      >
        Skip to main content
      </a>

      {/* ==================== STICKY TOP BAR ==================== */}
      <header className="sticky top-0 z-40 bg-paper/90 backdrop-blur-md border-b border-line">
        <div className="max-w-6xl mx-auto px-3 sm:px-6 h-15 flex items-center justify-between gap-2 sm:gap-3">
          {/* Brand */}
          <button
            type="button"
            onClick={() => {
              setStudyFilter("all");
              setCriticalOnly(false);
              switchTab("study");
            }}
            className="flex items-center gap-2 sm:gap-2.5 text-left group shrink-0 min-w-0"
          >
            <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-ink text-card flex items-center justify-center shadow-sm group-hover:bg-blue-btn group-hover:text-white transition shrink-0">
              <Compass className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="font-display font-bold text-sm sm:text-base leading-none text-ink truncate">
                Drive Test
              </div>
              <div className="font-mono text-[9.5px] sm:text-[10px] text-muted tracking-wider uppercase mt-0.5 truncate">
                {meta.brandSubtitle}
              </div>
            </div>
          </button>

          {/* Desktop Mode Navigation */}
          <nav aria-label="Primary sections" className="hidden md:flex items-center gap-1 bg-surface p-1 rounded-xl border border-line">
            {navTabs.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchTab(item.id)}
                  aria-current={active ? "page" : undefined}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 lg:px-3.5 py-1.5 text-sm font-medium transition whitespace-nowrap ${
                    active
                      ? "bg-card text-ink shadow-xs font-semibold"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  <Icon className={`w-4 h-4 ${active ? "text-blue" : ""}`} />
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Actions: Province Switcher + Theme Toggle + Saved Cards */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            <div
              role="radiogroup"
              aria-label="Select province"
              className="inline-flex items-center rounded-xl border border-line bg-surface p-0.5"
            >
              {PROVINCE_LIST.map((p) => {
                const active = p.id === provinceId;
                return (
                  <button
                    key={p.id}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    aria-label={p.meta.name}
                    title={`Switch to ${p.meta.name}`}
                    onClick={() => switchProvince(p.id)}
                    className={`rounded-lg px-2 sm:px-2.5 py-1 font-mono text-[11px] font-bold tracking-wide transition ${
                      active
                        ? "bg-blue-btn text-white shadow-xs"
                        : "text-muted hover:text-ink"
                    }`}
                  >
                    {p.shortCode}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={toggleTheme}
              aria-pressed={theme === "dark"}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              title={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-card hover:bg-surface px-2 sm:px-2.5 lg:px-3 py-1.5 text-xs font-mono font-semibold text-ink transition"
            >
              {theme === "dark" ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-400" />
                  <span className="hidden lg:inline">Light</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-blue" />
                  <span className="hidden lg:inline">Dark</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => {
                setStudyFilter((prev) => (tab === "study" && prev === "saved" ? "all" : "saved"));
                switchTab("study");
              }}
              aria-label={`Saved study cards (${savedIds.length})`}
              className={`inline-flex items-center gap-1 sm:gap-1.5 rounded-xl border px-2 sm:px-3 py-1.5 text-xs font-mono font-semibold transition ${
                tab === "study" && studyFilter === "saved"
                  ? "border-blue-btn bg-blue-btn text-white"
                  : "border-line bg-card text-ink hover:bg-surface"
              }`}
              title="View saved study cards"
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Saved</span>
              <span
                className={`rounded-full px-1.5 py-0.5 text-[11px] leading-none ${
                  tab === "study" && studyFilter === "saved"
                    ? "bg-white/20 text-white"
                    : "bg-surface text-ink"
                }`}
              >
                {savedIds.length}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* ==================== MAIN CONTENT ==================== */}
      <main id="main-content" tabIndex={-1} className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 md:py-9 space-y-7 focus:outline-none">
        {/* 2-COLUMN EDITORIAL HERO (Displayed on Study Guide) */}
        {tab === "study" && (
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <div className="inline-flex items-center gap-2 rounded-full border border-blue/20 bg-blue-soft px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-blue">
                {meta.heroEyebrow}
              </div>

              <h1 className="display-hero text-ink">
                {meta.heroTitle}
              </h1>

              <p className="text-body text-base md:text-lg max-w-xl leading-relaxed">
                {meta.heroIntroLead}{" "}
                <strong>{visualCount} interactive &amp; animated SVG diagrams</strong>,{" "}
                <strong>{signs.length} authentic Canadian road signs</strong>, and{" "}
                <strong>{questions.length} practice exam questions</strong>.
              </p>

              {/* 4 Vitals Pills */}
              <div className="flex flex-wrap gap-2 pt-1">
                {meta.vitals.map((vital) => (
                  <span
                    key={vital}
                    className="rounded-lg border border-line bg-card px-2.5 py-1 font-mono text-xs font-medium text-ink shadow-2xs"
                  >
                    {vital}
                  </span>
                ))}
              </div>

              {/* Primary CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => switchTab("exam")}
                  className="inline-flex items-center gap-2 rounded-xl bg-blue-btn hover:bg-blue-hover text-white font-semibold px-5 py-2.5 text-sm shadow-xs transition"
                >
                  <GraduationCap className="w-4 h-4" />
                  Take Practice Exam
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSignsMode("flashcards");
                    switchTab("signs");
                  }}
                  className="inline-flex items-center gap-2 rounded-xl border border-line bg-card hover:bg-surface text-ink font-semibold px-5 py-2.5 text-sm transition"
                >
                  <Signpost className="w-4 h-4 text-blue" />
                  Drill {signs.length} Road Signs
                </button>
              </div>
            </div>

            {/* Framed Editorial Illustration */}
            <div className="lg:col-span-5">
              <div className="atlas-card rounded-2xl p-2.5 bg-card">
                <div className="relative rounded-xl overflow-hidden bg-surface aspect-[16/10] ring-1 ring-line">
                  <img
                    src={heroImageUrl}
                    alt={meta.heroAlt}
                    className="w-full h-full object-cover dark:brightness-[0.92] dark:contrast-[1.06] transition"
                    loading="eager"
                  />
                </div>
                <div className="px-2 pt-2.5 pb-1 flex items-center justify-between text-[11px] font-mono text-muted">
                  <span>{meta.heroCaption}</span>
                  <span className="text-ink font-semibold">{visualCount} Diagrams · {signs.length} Signs</span>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* LIVE STUDY READINESS STRIP (Balanced 6-tile grid on Study Guide tab) */}
        {tab === "study" && (
          <section
            aria-label="Study readiness progress"
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5"
          >
            <button
              type="button"
              onClick={() => switchTab("exam")}
              className="atlas-card rounded-xl px-3.5 py-2.5 text-left"
            >
              <div className="font-mono text-[10px] uppercase tracking-wider text-muted">
                Rules Best
              </div>
              <div className="mt-0.5 flex items-baseline justify-between">
                <span
                  className={`font-display text-lg font-bold ${
                    bestScores.rulesBest !== null && bestScores.rulesBest >= 80
                      ? "text-emerald"
                      : "text-ink"
                  }`}
                >
                  {bestScores.rulesBest !== null ? `${bestScores.rulesBest}%` : "—"}
                </span>
                <span className="font-mono text-[10px] text-muted">≥80%</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => switchTab("exam")}
              className="atlas-card rounded-xl px-3.5 py-2.5 text-left"
            >
              <div className="font-mono text-[10px] uppercase tracking-wider text-muted">
                Signs Best
              </div>
              <div className="mt-0.5 flex items-baseline justify-between">
                <span
                  className={`font-display text-lg font-bold ${
                    bestScores.signsBest !== null && bestScores.signsBest >= 80
                      ? "text-emerald"
                      : "text-ink"
                  }`}
                >
                  {bestScores.signsBest !== null ? `${bestScores.signsBest}%` : "—"}
                </span>
                <span className="font-mono text-[10px] text-muted">≥80%</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => {
                setSignsMode("flashcards");
                switchTab("signs");
              }}
              className="atlas-card rounded-xl px-3.5 py-2.5 text-left"
            >
              <div className="font-mono text-[10px] uppercase tracking-wider text-muted">
                Signs Mastered
              </div>
              <div className="mt-0.5 flex items-baseline justify-between">
                <span className="font-display text-lg font-bold text-ink">
                  {masteredSignIds.length}/{signs.length}
                </span>
                <span className="font-mono text-[10px] text-blue">Drill →</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setStudyFilter("all")}
              className="atlas-card rounded-xl px-3.5 py-2.5 text-left"
            >
              <div className="font-mono text-[10px] uppercase tracking-wider text-muted">
                Cards Studied
              </div>
              <div className="mt-0.5 flex items-baseline justify-between">
                <span
                  className={`font-display text-lg font-bold ${
                    studiedIds.length === cards.length ? "text-emerald" : "text-ink"
                  }`}
                >
                  {studiedIds.length}/{cards.length}
                </span>
                <span className="font-mono text-[10px] text-muted">
                  {Math.round((studiedIds.length / cards.length) * 100)}%
                </span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setStudyFilter("saved")}
              className="atlas-card rounded-xl px-3.5 py-2.5 text-left"
            >
              <div className="font-mono text-[10px] uppercase tracking-wider text-muted">
                Saved Cards
              </div>
              <div className="mt-0.5 flex items-baseline justify-between">
                <span className="font-display text-lg font-bold text-ink">{savedIds.length}</span>
                <span className="font-mono text-[10px] text-muted">of {cards.length}</span>
              </div>
            </button>

            <button
              type="button"
              onClick={() => switchTab("testday")}
              className="atlas-card rounded-xl px-3.5 py-2.5 text-left"
            >
              <div className="font-mono text-[10px] uppercase tracking-wider text-muted">
                Test-Day Ready
              </div>
              <div className="mt-0.5 flex items-baseline justify-between">
                <span
                  className={`font-display text-lg font-bold ${
                    checklistPct === 100 ? "text-emerald" : "text-ink"
                  }`}
                >
                  {checklistPct}%
                </span>
                <span className="font-mono text-[10px] text-muted">
                  {checkedIds.length}/{checklist.length}
                </span>
              </div>
            </button>
          </section>
        )}

        {/* ==================== TAB 1: STUDY GUIDE ==================== */}
        {tab === "study" && (
          <section className="space-y-5">
            {/* Search + Critical Toggle + Quick Reference Bar */}
            <div className="flex flex-col md:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  ref={searchInputRef}
                  id="study-search"
                  name="study-search"
                  type="search"
                  aria-label="Search study modules"
                  value={studyQuery}
                  onChange={(e) => setStudyQuery(e.target.value)}
                  placeholder={meta.studySearchPlaceholder}
                  className="w-full rounded-xl border border-line bg-card pl-10 pr-9 py-2.5 text-sm text-ink placeholder:text-faint shadow-2xs focus:border-blue focus:outline-none"
                />
                {studyQuery && (
                  <button
                    type="button"
                    onClick={() => setStudyQuery("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-ink"
                    aria-label="Clear search"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setCriticalOnly((v) => !v)}
                  aria-pressed={criticalOnly}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-sm font-semibold transition ${
                    criticalOnly
                      ? "border-critical bg-critical-soft text-critical"
                      : "border-line bg-card text-ink hover:bg-surface"
                  }`}
                >
                  <AlertCircle className="w-4 h-4" />
                  Critical only
                </button>

                <button
                  type="button"
                  onClick={() => setShowQuickRef((v) => !v)}
                  className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                    showQuickRef
                      ? "border-blue-btn bg-blue-btn text-white"
                      : "border-line bg-card text-ink hover:bg-surface"
                  }`}
                >
                  <Hash className="w-4 h-4" />
                  <span className="hidden sm:inline">
                    {showQuickRef ? "Hide Key Numbers" : "Key Numbers & Demerits"}
                  </span>
                  <span className="sm:hidden">Numbers</span>
                </button>
              </div>
            </div>

            {/* Category Filter Pills with scroll-fade affordance & counts */}
            <div className="relative">
              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 pr-6 scroll-fade-r">
                {studyCategories.map((c) => {
                  const active = studyFilter === c.id;
                  const count = categoryCounts[c.id] ?? 0;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setStudyFilter(c.id)}
                      className={`rounded-full px-3.5 py-1.5 text-xs font-semibold whitespace-nowrap transition ${
                        active
                          ? "bg-ink text-card shadow-xs"
                          : "bg-card border border-line text-body hover:bg-surface hover:text-ink"
                      }`}
                    >
                      {c.label}
                      <span className={active ? "opacity-75 ml-1" : "text-muted ml-1"}>
                        ({count})
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Collapsible Quick Reference Sheet */}
            {showQuickRef && <QuickReference province={province} />}

            {/* Results Counter */}
            <div className="flex items-center justify-between text-xs font-mono text-muted">
              <span>
                Showing <strong className="text-ink">{filteredCards.length}</strong> of {cards.length} study modules
                {criticalOnly ? " · Critical filter active" : ""}
              </span>
              {(studyFilter !== "all" || studyQuery || criticalOnly) && (
                <button
                  type="button"
                  onClick={() => {
                    setStudyFilter("all");
                    setStudyQuery("");
                    setCriticalOnly(false);
                  }}
                  className="text-blue hover:underline font-semibold"
                >
                  Reset filters
                </button>
              )}
            </div>

            {/* Adaptive Card Grid — ZERO masonry voids! */}
            {filteredCards.length === 0 ? (
              <div className="atlas-card rounded-2xl p-10 text-center space-y-3">
                <p className="text-base font-semibold text-ink">No matching study cards found.</p>
                <p className="text-sm text-muted">
                  {studyFilter === "saved"
                    ? "Tap the bookmark button on any card to build your personal pre-test review list."
                    : "Try a shorter keyword or reset your filters."}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setStudyFilter("all");
                    setStudyQuery("");
                    setCriticalOnly(false);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-btn hover:bg-blue-hover text-white font-semibold px-4 py-2 text-xs transition"
                >
                  Reset filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {filteredCards.map((card) => {
                  const isSaved = savedIds.includes(card.id);
                  const isStudied = studiedIds.includes(card.id);
                  const hasVisual = Boolean(card.visual);
                  return (
                    <article
                      key={card.id}
                      className={`atlas-card rounded-2xl p-5 md:p-6 flex flex-col justify-between ${
                        hasVisual ? "lg:col-span-2" : ""
                      } ${isStudied ? "border-emerald/35" : ""}`}
                    >
                      <div
                        className={
                          hasVisual
                            ? "grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-7 items-start"
                            : "space-y-3"
                        }
                      >
                        {/* Copy Column */}
                        <div className={hasVisual ? "lg:col-span-5 space-y-3" : "space-y-3"}>
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span
                                className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide ${
                                  levelBadgeStyles[card.level]
                                }`}
                              >
                                {levelLabel[card.level]}
                              </span>
                              <span className="font-mono text-[11px] text-muted px-2 py-0.5 rounded-full bg-surface">
                                {sourceLabel[card.source]}
                              </span>
                            </div>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => toggleStudied(card.id)}
                                aria-pressed={isStudied}
                                aria-label={isStudied ? "Mark card unstudied" : "Mark card studied"}
                                title={isStudied ? "Studied (click to unmark)" : "Mark as studied"}
                                className={`p-1.5 rounded-lg border transition ${
                                  isStudied
                                    ? "border-emerald/35 bg-emerald-soft text-emerald"
                                    : "border-transparent text-muted hover:text-ink hover:bg-surface"
                                }`}
                              >
                                <CheckCircle2 className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleSave(card.id)}
                                aria-pressed={isSaved}
                                aria-label={isSaved ? "Remove from saved" : "Save card"}
                                className={`p-1.5 rounded-lg border transition ${
                                  isSaved
                                    ? "border-blue bg-blue-soft text-blue"
                                    : "border-transparent text-muted hover:text-ink hover:bg-surface"
                                }`}
                              >
                                <Bookmark
                                  className="w-4 h-4"
                                  fill={isSaved ? "currentColor" : "none"}
                                />
                              </button>
                            </div>
                          </div>

                          <h2 className="text-lg md:text-xl font-bold text-ink leading-snug">
                            {card.title}
                          </h2>
                          <p className="text-sm md:text-[15px] text-body leading-relaxed">
                            {card.lede}
                          </p>

                          {card.bullets && card.bullets.length > 0 && (
                            <ul className="space-y-1.5 pt-1 text-sm text-body">
                              {card.bullets.map((b, i) => (
                                <li key={i} className="flex items-start gap-2 leading-relaxed">
                                  <span className="w-1.5 h-1.5 rounded-full bg-blue mt-2 shrink-0" />
                                  <span>{b}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                        </div>

                        {/* Precision Visual Diagram Column */}
                        {card.visual && (
                          <div className="lg:col-span-7">
                            <VisualBlock kind={card.visual} provinceId={provinceId} />
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        )}

        {/* ==================== TAB 2: ROAD SIGNS ==================== */}
        {tab === "signs" && (
          <section className="space-y-6 card-in">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <p className="font-mono text-xs uppercase tracking-wider text-blue font-semibold">
                  {meta.signsEyebrowPrefix} · {signs.length} Signs
                </p>
                <h2 className="section-heading mt-1">Road Signs Atlas &amp; Flashcards</h2>
                <p className="text-body mt-1 max-w-2xl">
                  {meta.signsIntro}
                </p>
              </div>

              {/* Browse vs Flashcard Mode Toggle */}
              <div className="inline-flex items-center bg-surface p-1 rounded-xl border border-line shrink-0">
                <button
                  type="button"
                  onClick={() => setSignsMode("browse")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                    signsMode === "browse"
                      ? "bg-card text-ink shadow-xs"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  <Signpost className="w-3.5 h-3.5 text-blue" />
                  Browse All {signs.length} Signs
                </button>
                <button
                  type="button"
                  onClick={() => setSignsMode("flashcards")}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                    signsMode === "flashcards"
                      ? "bg-card text-ink shadow-xs"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  <Layers className="w-3.5 h-3.5 text-blue" />
                  Flashcard Drill
                </button>
              </div>
            </div>

            {/* Sign Shape & Colour Decoder Strip */}
            <div className="atlas-card rounded-2xl p-4 space-y-2.5">
              <div className="font-mono text-[11px] uppercase tracking-wider text-muted font-semibold">
                Sign Shape &amp; Colour Decoder (Recognize Before Reading)
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2">
                {shapeDecoder.map((d) => (
                  <div key={d.shape} className="rounded-xl bg-paper border border-line p-2.5 space-y-1">
                    <span className={`inline-block rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${d.bg}`}>
                      {d.color}
                    </span>
                    <div className="text-xs font-bold text-ink leading-tight">{d.shape}</div>
                    <div className="text-[11px] text-muted leading-tight">{d.meaning}</div>
                  </div>
                ))}
              </div>
            </div>

            {signsMode === "flashcards" ? (
              <SignFlashcards
                key={provinceId}
                province={province}
                masteredIds={masteredSignIds}
                onMarkMastered={markSignMastered}
                onMarkReview={markSignReview}
                onResetAll={resetMasteredSigns}
              />
            ) : (
              <div className="space-y-5">
                {/* Search + Group Filter */}
                <div className="flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
                  <div className="relative flex-1 max-w-md">
                    <Search className="w-4 h-4 text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={searchInputRef}
                      id="sign-search"
                      name="sign-search"
                      type="search"
                      aria-label="Filter road signs"
                      value={signQuery}
                      onChange={(e) => setSignQuery(e.target.value)}
                      placeholder={meta.signsSearchPlaceholder}
                      className="w-full rounded-xl border border-line bg-card pl-10 pr-8 py-2 text-sm text-ink placeholder:text-faint focus:border-blue focus:outline-none"
                    />
                    {signQuery && (
                      <button
                        type="button"
                        onClick={() => setSignQuery("")}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-ink"
                        aria-label="Clear sign search"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        ["all", `All (${signs.length})`],
                        ["must", "Orders"],
                        ["mandatory", "Green Circle"],
                        ["parking", "Parking"],
                        ["warning", "Warning"],
                        ["work", "Work Zones"],
                        ["guide", "Guide"],
                      ] as const
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setSignGroupFilter(id)}
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                          signGroupFilter === id
                            ? "bg-ink text-card"
                            : "bg-card border border-line text-body hover:bg-surface hover:text-ink"
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Empty State when no signs match */}
                {filteredSigns.length === 0 ? (
                  <div className="atlas-card rounded-2xl p-10 text-center space-y-3">
                    <p className="text-base font-semibold text-ink">No matching road signs found.</p>
                    <p className="text-sm text-muted">
                      {meta.signsEmptyHint}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setSignQuery("");
                        setSignGroupFilter("all");
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-blue-btn hover:bg-blue-hover text-white font-semibold px-4 py-2 text-xs transition"
                    >
                      Reset filters
                    </button>
                  </div>
                ) : (
                  <div className="space-y-7">
                    {signGroups
                      .filter((g) => signGroupFilter === "all" || g.id === signGroupFilter)
                      .map((group) => {
                        const items = filteredSigns.filter((s) => s.group === group.id);
                        if (items.length === 0) return null;
                        return (
                          <div key={group.id} className="space-y-3">
                            <div className="border-b border-line pb-2">
                              <h3 className="text-lg font-bold text-ink">
                                {group.title}{" "}
                                <span className="font-mono text-xs font-normal text-muted">
                                  ({items.length})
                                </span>
                              </h3>
                              <p className="text-sm text-muted">{group.lede}</p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                              {items.map((sign) => {
                                const mastered = masteredSignIds.includes(sign.id);
                                return (
                                  <article
                                    key={sign.id}
                                    className="atlas-card rounded-2xl relative group hover:border-blue/60 transition"
                                  >
                                    {/* Primary full-card trigger (sibling, NOT nested!) */}
                                    <button
                                      type="button"
                                      onClick={() => openSignModal(sign.id)}
                                      className="w-full h-full p-4 pr-12 flex items-start gap-3.5 text-left rounded-2xl focus-visible:outline-2 focus-visible:outline-blue"
                                    >
                                      <div className="w-16 h-16 rounded-xl bg-surface border border-line flex items-center justify-center shrink-0">
                                        <SignSvg id={sign.id} size={52} province={provinceId} />
                                      </div>
                                      <div className="min-w-0 flex-1 space-y-1">
                                        <h4 className="text-sm font-bold text-ink group-hover:text-blue transition leading-snug">
                                          {sign.name}
                                        </h4>
                                        <div className="font-mono text-[10.5px] text-muted">
                                          {sign.kind}
                                        </div>
                                        <p className="text-xs text-body leading-relaxed pt-0.5">
                                          {sign.meaning}
                                        </p>
                                      </div>
                                    </button>

                                    {/* Sibling Mastered toggle & expand indicator */}
                                    <div className="absolute top-3.5 right-3 z-10 flex flex-col items-center gap-1">
                                      <button
                                        type="button"
                                        onClick={() => toggleSignMastered(sign.id)}
                                        aria-pressed={mastered}
                                        aria-label={
                                          mastered
                                            ? `Unmark ${sign.name} as mastered`
                                            : `Mark ${sign.name} as mastered`
                                        }
                                        title={mastered ? "Mastered (click to unmark)" : "Mark as mastered"}
                                        className={`p-1.5 rounded-lg transition ${
                                          mastered
                                            ? "text-emerald bg-emerald-soft"
                                            : "text-faint hover:text-ink hover:bg-surface"
                                        }`}
                                      >
                                        <CheckCircle2 className="w-4 h-4" />
                                      </button>
                                      <span
                                        className="p-1 text-faint opacity-0 group-hover:opacity-100 transition hidden sm:inline-flex pointer-events-none"
                                        aria-hidden="true"
                                      >
                                        <Maximize2 className="w-3.5 h-3.5" />
                                      </span>
                                    </div>
                                  </article>
                                );
                              })}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            )}
          </section>
        )}

        {/* ==================== TAB 3: PRACTICE EXAM ==================== */}
        {tab === "exam" && (
          <PracticeExam
            key={provinceId}
            province={province}
            bestScores={bestScores}
            onSaveScore={handleSaveScore}
          />
        )}

        {/* ==================== TAB 4: TEST DAY HUB ==================== */}
        {tab === "testday" && (
          <TestDayHub
            key={provinceId}
            province={province}
            checkedIds={checkedIds}
            onToggleCheck={toggleChecklist}
            onResetChecks={resetChecklist}
          />
        )}
      </main>

      {/* ==================== FOOTER ==================== */}
      <footer className="border-t border-line bg-card mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-7 flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs text-muted">
          <div className="space-y-1">
            <div className="font-display font-bold text-ink text-sm">
              {meta.footerTitle}
            </div>
            <p className="leading-relaxed max-w-2xl">
              {meta.footerDisclaimer}
            </p>
          </div>
          <a
            href={meta.bookingUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-paper hover:bg-surface px-3.5 py-2 font-semibold text-ink transition shrink-0 self-start md:self-center"
          >
            {meta.bookingCta}
            <ExternalLink className="w-3.5 h-3.5 text-blue" />
          </a>
        </div>
      </footer>

      {/* ==================== BACK TO TOP FLOATING BUTTON ==================== */}
      {showBackTop && !activeSignId && (
        <button
          type="button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          aria-label="Back to top"
          className="fixed right-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] md:bottom-6 z-30 w-10 h-10 rounded-full border border-line bg-card/95 backdrop-blur-md shadow-md hover:bg-surface flex items-center justify-center text-ink transition"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

      {/* ==================== FULL-SCREEN SIGN LIGHTBOX MODAL ==================== */}
      {(() => {
        if (!activeSignId) return null;
        const activeSign = signs.find((s) => s.id === activeSignId);
        if (!activeSign) return null;
        const groupInfo = signGroups.find((g) => g.id === activeSign.group);
        const list = filteredSigns.length > 0 ? filteredSigns : signs;
        const idx = list.findIndex((s) => s.id === activeSign.id);
        const isMastered = masteredSignIds.includes(activeSign.id);

        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="sign-modal-title"
            onClick={closeSignModal}
            className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 card-in"
          >
            <div
              ref={modalRef}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-xl max-h-[90vh] flex flex-col rounded-3xl border border-line bg-card shadow-2xl overflow-hidden"
            >
              {/* Pinned Header Bar with Category + Close Button */}
              <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-3.5 border-b border-line bg-paper/70 shrink-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold uppercase tracking-wide ${
                      levelBadgeStyles[activeSign.level]
                    }`}
                  >
                    {levelLabel[activeSign.level]}
                  </span>
                  {groupInfo && (
                    <span className="font-mono text-[11px] text-muted uppercase tracking-wider">
                      {groupInfo.title}
                    </span>
                  )}
                </div>
                <button
                  ref={closeModalBtnRef}
                  type="button"
                  onClick={closeSignModal}
                  aria-label="Close full-screen sign view"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-card hover:bg-surface px-3 py-1.5 text-xs font-semibold text-ink transition shrink-0"
                >
                  <X className="w-4 h-4" />
                  <span>Close</span>
                </button>
              </div>

              {/* Scrollable Main Sign Showcase */}
              <div className="flex-1 overflow-y-auto p-5 sm:p-7 flex flex-col items-center text-center space-y-4 sm:space-y-5">
                <div className="w-40 h-40 sm:w-56 sm:h-56 rounded-3xl bg-surface border border-line flex items-center justify-center shadow-inner shrink-0">
                  <SignSvg id={activeSign.id} size={148} province={provinceId} className="sm:w-[180px] sm:h-[180px]" />
                </div>

                <div className="space-y-2 max-w-md">
                  <div className="font-mono text-xs uppercase tracking-wider text-blue font-semibold">
                    {activeSign.kind}
                  </div>
                  <h2 id="sign-modal-title" className="text-xl sm:text-3xl font-bold text-ink leading-tight">
                    {activeSign.name}
                  </h2>
                  <p className="text-sm sm:text-base text-body leading-relaxed pt-1">
                    {activeSign.meaning}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => toggleSignMastered(activeSign.id)}
                  aria-pressed={isMastered}
                  className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
                    isMastered
                      ? "border-emerald/35 bg-emerald-soft text-emerald"
                      : "border-line bg-surface hover:bg-line text-ink"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {isMastered ? "Mastered Sign" : "Mark as Mastered"}
                </button>
              </div>

              {/* Pinned Footer Navigation (Prev / Counter / Next) */}
              <div className="flex items-center justify-between gap-3 px-5 sm:px-6 py-3 border-t border-line bg-paper/70 shrink-0">
                <button
                  type="button"
                  disabled={list.length <= 1}
                  onClick={() => {
                    if (idx !== -1 && list.length > 1) {
                      setActiveSignId(list[(idx - 1 + list.length) % list.length].id);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-card hover:bg-surface disabled:opacity-40 px-3 py-1.5 text-xs font-semibold text-ink transition"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Prev
                </button>

                <span className="font-mono text-xs text-muted">
                  {idx !== -1 ? `${idx + 1} / ${list.length}` : ""} · Esc to close
                </span>

                <button
                  type="button"
                  disabled={list.length <= 1}
                  onClick={() => {
                    if (idx !== -1 && list.length > 1) {
                      setActiveSignId(list[(idx + 1) % list.length].id);
                    }
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-line bg-card hover:bg-surface disabled:opacity-40 px-3 py-1.5 text-xs font-semibold text-ink transition"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* ==================== MOBILE SLIM BOTTOM NAV BAR ==================== */}
      <nav
        aria-label="Mobile sections"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-card/95 backdrop-blur-md border-t border-line px-2 pt-1.5 pb-[calc(0.375rem+env(safe-area-inset-bottom))]"
      >
        <div className="grid grid-cols-4 gap-1">
          {navTabs.map((item) => {
            const Icon = item.icon;
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => switchTab(item.id)}
                aria-current={active ? "page" : undefined}
                className={`flex flex-col items-center justify-center py-1.5 rounded-xl text-[11px] font-medium transition ${
                  active ? "text-blue bg-blue-soft font-semibold" : "text-muted"
                }`}
              >
                <Icon className="w-4 h-4 mb-0.5" />
                <span>{item.shortLabel}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
