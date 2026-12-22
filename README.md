# Drive Test — Multi-Province Study Atlas (NS Class 5 & ON G1 / G2 / G)

A visual, interactive study atlas and exam trainer for passing the **Nova Scotia Class 5** and **Ontario G1 / G2 / G** (Toronto & GTA) written and road tests — featuring a live **`NS | ON`** province switcher with completely isolated study progress.

**Live site:** https://emayan08.github.io/drive-test/

## Provinces Included

- **Nova Scotia (Class 5 — 2026 Traffic Safety Act, effective Oct 19, 2026):** **56 study modules**, **60 authentic TAC/NS road signs** (incl. Green Circle, RA-5, RB-55), **29 interactive/animated SVG diagrams**, **84 practice exam questions** (52 rules + 32 visual signs, Access NS 80% dual-section pass), **10 NS test centres**, and GDL progression (`Class 7 → 5N → 5R → 5`).
- **Ontario (Toronto & GTA — G1 / G2 / G, 2026 Safer Roads & Communities Act & Bill 60):** **57 study modules**, **71 authentic MTO/TAC road signs** (incl. PXO, No Standing, Snow Route, CSZ, HOV 2+, Streetcar, Hwy 401 Crown, 407 ETR, EDR, No Bicycles, Max 40/100), **32 interactive/animated SVG diagrams** (adding `StreetcarDiagram`, `Highway400HovDiagram`, and `OntarioPxoDiagram`), **84 practice exam questions** (52 rules + 32 visual signs, DriveTest 80% dual-section pass), **10 Toronto & Ontario DriveTest centres**, fee schedule + 50% out-of-order warning, and licensing timeline (`G1 → G2 → Full G ≤21 → Full G 22+`).

*(Independent study resource — not an official government site.)*

## What’s inside

- `src/data/` — province registry (`provinces.ts`, `provinceTypes.ts`), untouched Nova Scotia dataset (`guide.ts`, `questions.ts`), and full-parity Ontario dataset (`ontario/guide.ts`, `ontario/questions.ts`)
- `src/app/` — multi-province shell (`GuideApp.tsx` with `NS | ON` switcher & `#ns/<tab>` / `#on/<tab>` / legacy `#<tab>` routing), 72 authentic Canadian/provincial SVG signs (`signs.tsx`), 32 interactive/animated SVG driving diagrams (`visuals.tsx`), and SVG motion engine (`motion.tsx`)
- `src/components/` — province-aware `PracticeExam.tsx`, `SignFlashcards.tsx`, `TestDayHub.tsx`, `QuickReference.tsx`
- `public/` — bespoke editorial hero illustrations (`hero-atlas.jpg`, `hero-ontario.jpg`) and `favicon.svg`
- `docs/` — production GitHub Pages bundle

## Local Development

```bash
npm install
npm run dev        # local dev server
npm run typecheck  # TypeScript strict check
npm run build      # rebuild GitHub Pages bundle into docs/
```
