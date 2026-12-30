# The Games, Briefly — Instant Offline PWA Game Suite

Just one quick round. A standalone, 100% client-side, mobile-first PWA game suite: one unified **Hub** at `/` plus **44 playable subpath games** under `/<game>/` sharing `localStorage` themes, 9-language localization (including How to Play instructions), sound, haptics, high-contrast mode, per-game settings, high scores, and win streaks—with full offline Service Worker pre-caching.

Live on GitHub Pages: **https://simply-random.github.io/the-games-briefly/**

## 1. The Suite at a Glance

| App | Category | Hub Subpath | Local Dev |
|---|---|---|---|
| **The Games, Briefly Hub** (`hub/`) | Unified launcher + live stats | `/` | `npm run dev:hub` (`:5190`) |
| **2048** (`games/2048/`) | Slide Puzzle (4×4 & 5×5) | `/2048/` | `npm run dev:2048` (`:5191`) |
| **Minesweeper** (`games/minesweeper/`) | Classic Grid | `/minesweeper/` | `npm run dev:minesweeper` (`:5192`) |
| **Sudoku** (`games/sudoku/`) | Number Logic | `/sudoku/` | `npm run dev:sudoku` (`:5193`) |
| **Nonogram** (`games/nonogram/`) | Picross Grid | `/nonogram/` | `npm run dev:nonogram` (`:5201`) |
| **15-Puzzle** (`games/fifteen/`) | Sliding Tiles (3×3–5×5) | `/fifteen/` | `npm run dev:fifteen` (`:5219`) |
| **Lights Out** (`games/lightsout/`) | Toggle Grid (4×4–6×6) | `/lightsout/` | `npm run dev:lightsout` (`:5220`) |
| **KenKen** (`games/kenken/`) | Calcudoku (4×4–6×6) | `/kenken/` | `npm run dev:kenken` (`:5221`) |
| **Flood-It** (`games/floodit/`) | Color Flood | `/floodit/` | `npm run dev:floodit` (`:5222`) |
| **Peg Solitaire** (`games/pegsolitaire/`) | English & European Boards | `/pegsolitaire/` | `npm run dev:pegsolitaire` (`:5223`) |
| **Pipes** (`games/pipes/`) | Netwalk Grid | `/pipes/` | `npm run dev:pipes` (`:5224`) |
| **Klondike Solitaire** (`games/klondike/`) | Draw 1 / Draw 3 Deck | `/klondike/` | `npm run dev:klondike` (`:5213`) |
| **FreeCell** (`games/freecell/`) | Open Solitaire | `/freecell/` | `npm run dev:freecell` (`:5214`) |
| **Spider Solitaire** (`games/spider/`) | 1 / 2 / 4 Suits | `/spider/` | `npm run dev:spider` (`:5215`) |
| **Blackjack** (`games/blackjack/`) | Casino 21 | `/blackjack/` | `npm run dev:blackjack` (`:5216`) |
| **Mahjong Solitaire** (`games/mahjong/`) | Layered Tile Match | `/mahjong/` | `npm run dev:mahjong` (`:5217`) |
| **Snake** (`games/snake/`) | Retro Arcade | `/snake/` | `npm run dev:snake` (`:5194`) |
| **Blocks** (`games/blocks/`) | Falling Blocks | `/blocks/` | `npm run dev:blocks` (`:5195`) |
| **Breakout** (`games/breakout/`) | Brick Breaker | `/breakout/` | `npm run dev:breakout` (`:5200`) |
| **Pong** (`games/pong/`) | Arcade Duel vs. AI / 2P | `/pong/` | `npm run dev:pong` (`:5226`) |
| **Space Invaders** (`games/invaders/`) | Retro Shooter | `/invaders/` | `npm run dev:invaders` (`:5227`) |
| **Asteroids** (`games/asteroids/`) | Vector Space | `/asteroids/` | `npm run dev:asteroids` (`:5228`) |
| **Simon Says** (`games/simon/`) | Tone Memory | `/simon/` | `npm run dev:simon` (`:5229`) |
| **Connect 4** (`games/connect4/`) | Tabletop vs. AI / 2P | `/connect4/` | `npm run dev:connect4` (`:5198`) |
| **Reversi** (`games/reversi/`) | Strategy vs. AI / 2P | `/reversi/` | `npm run dev:reversi` (`:5199`) |
| **Checkers** (`games/checkers/`) | Classic Board vs. AI / 2P | `/checkers/` | `npm run dev:checkers` (`:5202`) |
| **Mancala** (`games/mancala/`) | Pit & Stone vs. AI / 2P | `/mancala/` | `npm run dev:mancala` (`:5203`) |
| **Dots & Boxes** (`games/dotsboxes/`) | Territory Grid vs. AI / 2P | `/dotsboxes/` | `npm run dev:dotsboxes` (`:5204`) |
| **Gomoku** (`games/gomoku/`) | Five in a Row vs. AI / 2P | `/gomoku/` | `npm run dev:gomoku` (`:5205`) |
| **Ultimate Tic-Tac-Toe** (`games/uttt/`) | Meta Strategy vs. AI / 2P | `/uttt/` | `npm run dev:uttt` (`:5206`) |
| **Chess** (`games/chess/`) | Full Rules vs. AI / 2P | `/chess/` | `npm run dev:chess` (`:5207`) |
| **Hex** (`games/hex/`) | Connection vs. AI / 2P | `/hex/` | `npm run dev:hex` (`:5208`) |
| **Go** (`games/go/`) | 9×9, 13×13 & 19×19 vs. AI / 2P | `/go/` | `npm run dev:go` (`:5209`) |
| **Nine Men’s Morris** (`games/morris/`) | Ancient Classic vs. AI / 2P | `/morris/` | `npm run dev:morris` (`:5210`) |
| **Backgammon** (`games/backgammon/`) | Dice & Race vs. AI / 2P | `/backgammon/` | `npm run dev:backgammon` (`:5211`) |
| **Hnefatafl** (`games/hnefatafl/`) | Viking Chess vs. AI / 2P | `/hnefatafl/` | `npm run dev:hnefatafl` (`:5212`) |
| **Yahtzee** (`games/yahtzee/`) | Dice Scorecard Solo / 2P | `/yahtzee/` | `npm run dev:yahtzee` (`:5230`) |
| **Battleship** (`games/battleship/`) | Naval Tactics vs. AI | `/battleship/` | `npm run dev:battleship` (`:5231`) |
| **Quoridor** (`games/quoridor/`) | Maze Race vs. AI / 2P | `/quoridor/` | `npm run dev:quoridor` (`:5232`) |
| **Xiangqi** (`games/xiangqi/`) | Chinese Chess vs. AI / 2P | `/xiangqi/` | `npm run dev:xiangqi` (`:5233`) |
| **Shogi** (`games/shogi/`) | Japanese Chess vs. AI / 2P | `/shogi/` | `npm run dev:shogi` (`:5234`) |
| **Wordplay** (`games/wordplay/`) | Daily & Free Word | `/wordplay/` | `npm run dev:wordplay` (`:5196`) |
| **Memory Match** (`games/memory/`) | Visual Recall | `/memory/` | `npm run dev:memory` (`:5197`) |
| **Mastermind** (`games/mastermind/`) | Codebreaker | `/mastermind/` | `npm run dev:mastermind` (`:5218`) |
| **Towers of Hanoi** (`games/hanoi/`) | Classic Logic | `/hanoi/` | `npm run dev:hanoi` (`:5225`) |

## 2. Run & Build Locally

```bash
npm install
npm test                    # Run Vitest unit tests across all 44 game engines + i18n
npm run build:hub:all       # Build unified Hub + all 44 games + offline sw.js into dist-hub/
npm run preview:hub         # Preview the unified dist-hub/ bundle locally
```

## 3. Architecture Highlights

- **True Offline PWA:** `npm run build:hub:all` generates `dist-hub/sw.js` pre-caching the Hub and all 44 games so the entire suite works offline on flights or subways.
- **Per-Game & Global Settings:** Every game includes a Settings dialog (theme, 9 languages with device auto-detection, sound, mobile haptics, high-contrast palette, plus game-specific options like grid sizes, AI difficulty, speeds, ghost piece, hard mode, and mistake checks).
- **Languages:** English, Deutsch, Español, Français, Italiano, Português, 简体中文, 日本語, and 한국어 (`shared/i18n/`), persisted across the Hub, all 44 games, and every game's How to Play instructions.
- **Zero Backend & Zero Ads:** Pure React 19 + TypeScript + Vite 6 + Web Audio API synthesized sound effects. Deploys automatically to GitHub Pages via `.github/workflows/deploy-pages.yml` (and also supports root-domain Cloudflare Pages builds via `VITE_HUB_BASE_PATH=/`).

## 4. License

Copyright (c) 2026 simply-random. [All rights reserved](LICENSE): the code is public to read, but may not be reused without written permission.
