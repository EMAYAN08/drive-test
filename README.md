# Drive Test — Nova Scotia Class 5 Study Atlas

A complete, visual study atlas and interactive exam trainer for passing the **Nova Scotia Class 5** written and road tests (car).

Covers the **2026 Nova Scotia Driver's Handbook (Traffic Safety Act)**, Canadian driving tactics, 48 authentic TAC/NS road signs, 24 technical driving diagrams (including interactive Hill Parking, Parallel Parking, and Roundabout explainers), a 50-question NS Knowledge Practice Exam, a Road Sign Flashcard Drill, and a Test-Day Readiness Hub. Not an official government site.

**Live site:** https://emayan08.github.io/drive-test/

## What’s inside

- `docs/` — production GitHub Pages bundle
- `src/app/` — application shell (`GuideApp.tsx`), 48 authentic Canadian road signs (`signs.tsx`), and 24 technical driving diagrams (`visuals.tsx`)
- `src/components/` — `PracticeExam.tsx`, `SignFlashcards.tsx`, `TestDayHub.tsx`, `QuickReference.tsx`
- `src/data/` — 2026 NS handbook rules, demerit points, auto-fail triggers, Halifax route tactics (`guide.ts`), and 50 practice exam questions (`questions.ts`)
- `public/` — bespoke editorial hero illustration (`hero-atlas.jpg`) and `favicon.svg`
- `pages-src/` — static Vite entry used to build `docs/`

## Local Development

```bash
npm install
npm run dev        # local dev server
npm run typecheck  # TypeScript strict check
npm run build      # rebuild GitHub Pages bundle into docs/
```
