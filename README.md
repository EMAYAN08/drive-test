# Drive Test — Nova Scotia Class 5 Study Atlas

A complete, visual study atlas and interactive exam trainer for passing the **Nova Scotia Class 5** written and road tests (car).

Covers the **2026 Nova Scotia Driver’s Handbook (Traffic Safety Act, effective October 19, 2026)**, Canadian driving tactics, **56 study modules**, **60 authentic TAC/NS road signs** (including Green Circle mandatory/permissive signs), **29 technical driving diagrams** (interactive & animated explainers covering parking, roundabouts, truck No-Zones, specialized markings, impaired BAC penalties, and cockpit setup), an **84-question NS Knowledge Practice Exam** (with Access NS dual-section 80% pass enforcement, topic drills, optional timer, and keyboard shortcuts), a **Road Sign Flashcard Drill**, and a **Test-Day Command Centre** (with visual GDL progression timeline, newcomer 90-day exchange guide, and **10 provincial Nova Scotia test centres**). Not an official government site.

**Live site:** https://emayan08.github.io/drive-test/

## What’s inside

- `docs/` — production GitHub Pages bundle
- `src/app/` — application shell (`GuideApp.tsx`), 60 authentic Canadian road signs (`signs.tsx`), 29 technical driving diagrams (`visuals.tsx`), and SVG motion engine (`motion.tsx`)
- `src/components/` — `PracticeExam.tsx`, `SignFlashcards.tsx`, `TestDayHub.tsx`, `QuickReference.tsx`
- `src/data/` — 2026 NS handbook rules, VRU/dooring/e-bike laws, impaired BAC ladder, child restraint stages, demerit points, GDL stages, 10 NS test centres (`guide.ts`), and 84 practice exam questions (`questions.ts`: 52 rules + 32 visual signs)
- `public/` — bespoke editorial hero illustration (`hero-atlas.jpg`) and `favicon.svg`
- `pages-src/` — static Vite entry with Open Graph metadata used to build `docs/`

## Local Development

```bash
npm install
npm run dev        # local dev server
npm run typecheck  # TypeScript strict check
npm run build      # rebuild GitHub Pages bundle into docs/
```
