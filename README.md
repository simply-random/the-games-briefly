# The Games, Briefly — Instant PWA Game Suite

Just one quick round. A standalone, 100% client-side, mobile-first PWA game suite: one unified **Briefly Hub** at `/` plus **7 playable subpath games** under `/<game>/` sharing `localStorage` themes, sound settings, high scores, and win streaks—or buildable individually as standalone PWAs.

## 1. The Suite at a Glance

| App | Category | Hub Subpath | Local Dev |
|---|---|---|---|
| **The Games, Briefly Hub** (`hub/`) | Unified launcher + live stats | `/` | `npm run dev:hub` (`:5190`) |
| **2048** (`games/2048/`) | Slide Puzzle | `/2048/` | `npm run dev:2048` (`:5191`) |
| **Minesweeper** (`games/minesweeper/`) | Classic Grid | `/minesweeper/` | `npm run dev:minesweeper` (`:5192`) |
| **Sudoku** (`games/sudoku/`) | Number Logic | `/sudoku/` | `npm run dev:sudoku` (`:5193`) |
| **Snake** (`games/snake/`) | Retro Arcade | `/snake/` | `npm run dev:snake` (`:5194`) |
| **Blocks** (`games/blocks/`) | Falling Blocks | `/blocks/` | `npm run dev:blocks` (`:5195`) |
| **Wordplay** (`games/wordplay/`) | Daily & Free Word | `/wordplay/` | `npm run dev:wordplay` (`:5196`) |
| **Memory Match** (`games/memory/`) | Visual Recall | `/memory/` | `npm run dev:memory` (`:5197`) |

## 2. Run & Build Locally

```bash
npm install
npm test                    # Run Vitest unit tests across all 7 game engines
npm run build:hub:all       # Build unified Hub + all 7 games into dist-hub/
npm run preview:hub         # Preview the unified dist-hub/ bundle locally
```

### Standalone Game Builds

Every game has its own `vite.<game>.config.ts` supporting `VITE_BASE_PATH` and `VITE_OUT_DIR`:

```bash
npm run build:2048          # -> dist-2048/
npm run build:minesweeper   # -> dist-minesweeper/
npm run build:sudoku        # -> dist-sudoku/
npm run build:snake         # -> dist-snake/
npm run build:blocks        # -> dist-blocks/
npm run build:wordplay      # -> dist-wordplay/
npm run build:memory        # -> dist-memory/
```

## 3. Architecture Highlights

- **Same-Origin Unified Hub:** `npm run build:hub:all` outputs the Hub to `dist-hub/` and each game to `dist-hub/<game>/`. Installing the Hub to a phone's Home Screen gives full-screen standalone access to all 7 games with a 1-tap **All Games** switcher button in every game's top bar and automatic shared stats/themes.
- **Zero Backend & Zero Ads:** Pure React 19 + TypeScript + Vite 6 + Web Audio API synthesized sound effects. Works directly in the browser or deployed to Cloudflare Pages (`dist-hub/`).
- **Accessible & Modern Web Standards:** Uses `<meta name="color-scheme">` + `light-dark()` with FOUC prevention for Auto/Light/Dark themes, and native `<dialog closedby="any">` modals with light-dismiss fallback for Help dialogs.
