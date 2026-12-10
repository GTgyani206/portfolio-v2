# Graph Report - portfolio-v2  (2026-12-10)

## Corpus Check
- Corpus is ~13,795 words - fits in a single context window. You may not need a graph.

## Summary
- 212 nodes · 408 edges · 12 communities (10 shown, 2 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS · INFERRED: 2 edges (avg confidence: 0.9)
- Token cost: 49,021 input · 0 output

## Community Hubs (Navigation)
- Window Manager & Shell
- Garden Engine Runtime
- Build Tooling & Scripts
- Garden Scene Types & Glyphs
- Portfolio Content Apps
- TypeScript Config
- Terminal Emulator
- Garden Canvas & Top Bar
- Root Layout & Fonts
- Favicon Enso Mark
- Next.js Config
- PostCSS Config

## God Nodes (most connected - your core abstractions)
1. `GardenEngine` - 35 edges
2. `compilerOptions` - 16 edges
3. `Desktop()` - 15 edges
4. `TerminalApp()` - 11 edges
5. `lucide-react` - 11 edges
6. `react` - 10 edges
7. `profile` - 9 edges
8. `line()` - 8 edges
9. `clamp()` - 7 edges
10. `AppContent` - 7 edges

## Surprising Connections (you probably didn't know these)
- `Home()` --calls--> `Desktop()`  [EXTRACTED]
  app/page.tsx → components/os/Desktop.tsx
- `AppContent` --calls--> `TerminalApp()`  [EXTRACTED]
  components/os/Desktop.tsx → components/apps/TerminalApp.tsx
- `KoiGarden` --calls--> `GardenEngine`  [EXTRACTED]
  components/garden/KoiGarden.tsx → components/garden/engine.ts
- `Desktop()` --calls--> `KoiGarden`  [EXTRACTED]
  components/os/Desktop.tsx → components/garden/KoiGarden.tsx
- `Desktop()` --calls--> `BootScreen()`  [EXTRACTED]
  components/os/Desktop.tsx → components/os/BootScreen.tsx

## Import Cycles
- None detected.

## Communities (12 total, 2 thin omitted)

### Community 0 - "Window Manager & Shell"
Cohesion: 0.11
Nodes (33): Home(), APP_ORDER, AppId, AppMeta, APPS, Desktop(), ease, useViewport() (+25 more)

### Community 1 - "Garden Engine Runtime"
Cohesion: 0.12
Nodes (5): clamp(), code(), GardenEngine, rand(), wrapAngle()

### Community 2 - "Build Tooling & Scripts"
Cohesion: 0.10
Nodes (24): devDependencies, autoprefixer@^10.4.20, postcss@^8, tailwindcss@^3.4.17, @types/node@^22, @types/react@^19, @types/react-dom@^19, typescript@^5 (+16 more)

### Community 3 - "Garden Scene Types & Glyphs"
Cohesion: 0.11
Nodes (18): Circle, Cloud, ellipseGlyph(), Food, GardenOptions, Koi, P, Pad (+10 more)

### Community 4 - "Portfolio Content Apps"
Cohesion: 0.19
Nodes (14): AboutApp(), ContactApp(), ProjectsApp(), ICONS, Meter(), SkillsApp(), AppContent, profile (+6 more)

### Community 5 - "TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 6 - "Terminal Emulator"
Cohesion: 0.27
Nodes (15): aboutOut(), APP_ALIASES, COMPLETIONS, Entry, esc(), helpOut(), htopOut(), line() (+7 more)

### Community 7 - "Garden Canvas & Top Bar"
Cohesion: 0.16
Nodes (13): GardenHandle, KoiGarden, monoFamily(), Enso(), TopBar(), TopBarProps, useClock(), dependencies (+5 more)

### Community 8 - "Root Layout & Fonts"
Cohesion: 0.22
Nodes (6): metadata, mono, sans, viewport, next@^15.5.9, next

### Community 9 - "Favicon Enso Mark"
Cohesion: 0.67
Nodes (4): App Icon (icon.svg favicon), Icon Brand Color Palette (mint #eef7f8, green #3f7a4e, orange-red #e2552c), Next.js App Router File-based Icon Convention, Open Ring + Center Dot Logo Mark

## Knowledge Gaps
- **1 isolated node(s):** `Next.js App Router File-based Icon Convention`
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 72 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `GardenEngine` connect `Garden Engine Runtime` to `Garden Scene Types & Glyphs`, `Garden Canvas & Top Bar`?**
  _High betweenness centrality (0.220) - this node is a cross-community bridge._
- **What connects `Next.js App Router File-based Icon Convention` to the rest of the system?**
  _1 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Window Manager & Shell` be split into smaller, more focused modules?**
  _Cohesion score 0.1141025641025641 - nodes in this community are weakly interconnected._
- **Why does `react` connect `Garden Canvas & Top Bar` to `Window Manager & Shell`, `Build Tooling & Scripts`, `Garden Scene Types & Glyphs`, `Portfolio Content Apps`, `Terminal Emulator`?**
  _High betweenness centrality (0.185) - this node is a cross-community bridge._
- **Should `Garden Engine Runtime` be split into smaller, more focused modules?**
  _Cohesion score 0.12162162162162163 - nodes in this community are weakly interconnected._
- **Why does `KoiGarden` connect `Garden Canvas & Top Bar` to `Window Manager & Shell`, `Garden Engine Runtime`?**
  _High betweenness centrality (0.059) - this node is a cross-community bridge._
- **Should `Build Tooling & Scripts` be split into smaller, more focused modules?**
  _Cohesion score 0.09846153846153846 - nodes in this community are weakly interconnected._