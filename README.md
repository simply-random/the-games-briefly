# The Games, Briefly — Instant Offline PWA Game Suite

Just one quick round. A standalone, 100% client-side, mobile-first PWA game suite: one unified **Hub** at `/` plus **125 playable subpath games** under `/<game>/` sharing `localStorage` themes, 9-language localization (including How to Play instructions), sound, haptics, high-contrast mode, per-game settings, high scores, and win streaks—with full offline Service Worker pre-caching.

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
| **Sokoban** (`games/sokoban/`) | Box Pusher | `/sokoban/` | `npm run dev:sokoban` (`:5235`) |
| **Slitherlink** (`games/slitherlink/`) | Loop Puzzle | `/slitherlink/` | `npm run dev:slitherlink` (`:5236`) |
| **Kakuro** (`games/kakuro/`) | Number Crossword | `/kakuro/` | `npm run dev:kakuro` (`:5237`) |
| **Hashi** (`games/hashi/`) | Bridge Builder | `/hashi/` | `npm run dev:hashi` (`:5238`) |
| **Futoshiki** (`games/futoshiki/`) | Inequality Grid | `/futoshiki/` | `npm run dev:futoshiki` (`:5239`) |
| **Nurikabe** (`games/nurikabe/`) | Islands & Sea | `/nurikabe/` | `npm run dev:nurikabe` (`:5240`) |
| **Hitori** (`games/hitori/`) | Shade Duplicates | `/hitori/` | `npm run dev:hitori` (`:5241`) |
| **Star Battle** (`games/starbattle/`) | One Star Each | `/starbattle/` | `npm run dev:starbattle` (`:5242`) |
| **Binairo** (`games/binairo/`) | Zeros & Ones | `/binairo/` | `npm run dev:binairo` (`:5243`) |
| **Killer Sudoku** (`games/killersudoku/`) | Sudoku with Sums | `/killersudoku/` | `npm run dev:killersudoku` (`:5244`) |
| **Water Sort** (`games/watersort/`) | Colour Pouring | `/watersort/` | `npm run dev:watersort` (`:5245`) |
| **Block Fit** (`games/blockfit/`) | 10×10 Blocks | `/blockfit/` | `npm run dev:blockfit` (`:5246`) |
| **Tangram** (`games/tangram/`) | Seven Pieces | `/tangram/` | `npm run dev:tangram` (`:5247`) |
| **Hearts** (`games/hearts/`) | Avoid the Tricks | `/hearts/` | `npm run dev:hearts` (`:5248`) |
| **Spades** (`games/spades/`) | Bid & Trump | `/spades/` | `npm run dev:spades` (`:5249`) |
| **Gin Rummy** (`games/ginrummy/`) | Sets & Runs | `/ginrummy/` | `npm run dev:ginrummy` (`:5250`) |
| **Crazy Eights** (`games/crazyeights/`) | Shedding Game | `/crazyeights/` | `npm run dev:crazyeights` (`:5251`) |
| **Cribbage** (`games/cribbage/`) | Fifteens & Pegs | `/cribbage/` | `npm run dev:cribbage` (`:5252`) |
| **Pyramid** (`games/pyramid/`) | Pairs of 13 | `/pyramid/` | `npm run dev:pyramid` (`:5253`) |
| **TriPeaks** (`games/tripeaks/`) | Three Peaks | `/tripeaks/` | `npm run dev:tripeaks` (`:5254`) |
| **Golf Solitaire** (`games/golf/`) | Seven Columns | `/golf/` | `npm run dev:golf` (`:5255`) |
| **Video Poker** (`games/videopoker/`) | Jacks or Better | `/videopoker/` | `npm run dev:videopoker` (`:5256`) |
| **Gem Match** (`games/match3/`) | Match Three | `/match3/` | `npm run dev:match3` (`:5257`) |
| **Bubble Shooter** (`games/bubbles/`) | Aim & Pop | `/bubbles/` | `npm run dev:bubbles` (`:5258`) |
| **Maze Chase** (`games/mazechase/`) | Cat & Mouse | `/mazechase/` | `npm run dev:mazechase` (`:5259`) |
| **Road Hopper** (`games/roadhop/`) | Cross the Road | `/roadhop/` | `npm run dev:roadhop` (`:5260`) |
| **Meteor Defense** (`games/missiles/`) | Defend the City | `/missiles/` | `npm run dev:missiles` (`:5261`) |
| **Mole Bop** (`games/moles/`) | 45-Second Rush | `/moles/` | `npm run dev:moles` (`:5262`) |
| **Dominoes** (`games/dominoes/`) | Draw Game | `/dominoes/` | `npm run dev:dominoes` (`:5263`) |
| **Chinese Checkers** (`games/chinesecheckers/`) | Star Race | `/chinesecheckers/` | `npm run dev:chinesecheckers` (`:5264`) |
| **Pentago** (`games/pentago/`) | Five with a Twist | `/pentago/` | `npm run dev:pentago` (`:5265`) |
| **Fox & Geese** (`games/foxgeese/`) | Uneven Hunt | `/foxgeese/` | `npm run dev:foxgeese` (`:5266`) |
| **Ludo** (`games/ludo/`) | Race Home | `/ludo/` | `npm run dev:ludo` (`:5267`) |
| **Pig** (`games/pig/`) | Push Your Luck | `/pig/` | `npm run dev:pig` (`:5268`) |
| **Liar’s Dice** (`games/liarsdice/`) | Bluffing Dice | `/liarsdice/` | `npm run dev:liarsdice` (`:5269`) |
| **Word Search** (`games/wordsearch/`) | Hidden Words | `/wordsearch/` | `npm run dev:wordsearch` (`:5270`) |
| **Hangman** (`games/hangman/`) | Guess the Word | `/hangman/` | `npm run dev:hangman` (`:5271`) |
| **Anagrams** (`games/anagrams/`) | Unscramble | `/anagrams/` | `npm run dev:anagrams` (`:5272`) |
| **Letter Grid** (`games/lettergrid/`) | Connected Letters | `/lettergrid/` | `npm run dev:lettergrid` (`:5273`) |
| **Reaction Test** (`games/reaction/`) | Reflex Check | `/reaction/` | `npm run dev:reaction` (`:5274`) |
| **Number Link** (`games/numberlink/`) | Connect the Pairs | `/numberlink/` | `npm run dev:numberlink` (`:5275`) |
| **Light Up** (`games/akari/`) | Place the Bulbs | `/akari/` | `npm run dev:akari` (`:5276`) |
| **Skyscrapers** (`games/skyscrapers/`) | City Views | `/skyscrapers/` | `npm run dev:skyscrapers` (`:5277`) |
| **Tents** (`games/tents/`) | Camp by the Trees | `/tents/` | `npm run dev:tents` (`:5278`) |
| **Masyu** (`games/masyu/`) | Loop of Pearls | `/masyu/` | `npm run dev:masyu` (`:5279`) |
| **Yukon** (`games/yukon/`) | No Stock Pile | `/yukon/` | `npm run dev:yukon` (`:5280`) |
| **Euchre** (`games/euchre/`) | Partners & Bowers | `/euchre/` | `npm run dev:euchre` (`:5281`) |
| **Durak** (`games/durak/`) | Don’t Be the Fool | `/durak/` | `npm run dev:durak` (`:5282`) |
| **Texas Hold’em** (`games/holdem/`) | No-Limit Poker | `/holdem/` | `npm run dev:holdem` (`:5283`) |
| **Royal Game of Ur** (`games/ur/`) | 4,500 Years Old | `/ur/` | `npm run dev:ur` (`:5284`) |
| **Lines of Action** (`games/loa/`) | Gather Your Group | `/loa/` | `npm run dev:loa` (`:5285`) |
| **Lunar Lander** (`games/lunar/`) | Gentle Touchdown | `/lunar/` | `npm run dev:lunar` (`:5286`) |
| **Shikaku** (`games/shikaku/`) | Cut into Rectangles | `/shikaku/` | `npm run dev:shikaku` (`:5287`) |
| **Go Fish** (`games/gofish/`) | Collect Sets of Four | `/gofish/` | `npm run dev:gofish` (`:5288`) |
| **Konane** (`games/konane/`) | Hawaiian Jumping | `/konane/` | `npm run dev:konane` (`:5289`) |
| **Tower Stack** (`games/stack/`) | Perfect Timing | `/stack/` | `npm run dev:stack` (`:5290`) |
| **Luzhanqi** (`games/junqi/`) | Chinese Army Chess: Flip & Hidden | `/junqi/` | `npm run dev:junqi` (`:5291`) |
| **Jungle** (`games/jungle/`) | Animal Chess | `/jungle/` | `npm run dev:jungle` (`:5292`) |
| **Banqi** (`games/banqi/`) | Blind Chinese Chess | `/banqi/` | `npm run dev:banqi` (`:5293`) |
| **Ataxx** (`games/ataxx/`) | Spread & Convert | `/ataxx/` | `npm run dev:ataxx` (`:5294`) |
| **Traffic Jam** (`games/trafficjam/`) | Sliding Cars | `/trafficjam/` | `npm run dev:trafficjam` (`:5295`) |
| **Fillomino** (`games/fillomino/`) | Number Regions | `/fillomino/` | `npm run dev:fillomino` (`:5296`) |
| **Heyawake** (`games/heyawake/`) | Shaded Rooms | `/heyawake/` | `npm run dev:heyawake` (`:5297`) |
| **Oh Hell** (`games/ohhell/`) | Exact Bids | `/ohhell/` | `npm run dev:ohhell` (`:5298`) |
| **Big Two** (`games/bigtwo/`) | Shedding Classic | `/bigtwo/` | `npm run dev:bigtwo` (`:5299`) |
| **Dou Dizhu** (`games/doudizhu/`) | Fight the Landlord | `/doudizhu/` | `npm run dev:doudizhu` (`:5300`) |
| **Tile Rummy** (`games/tilerummy/`) | Runs & Groups | `/tilerummy/` | `npm run dev:tilerummy` (`:5301`) |
| **Mahjong** (`games/mahjong4/`) | Four Players | `/mahjong4/` | `npm run dev:mahjong4` (`:5302`) |
| **Bridge** (`games/bridge/`) | Contract Bridge | `/bridge/` | `npm run dev:bridge` (`:5303`) |
| **Cryptogram** (`games/cryptogram/`) | Secret Sayings | `/cryptogram/` | `npm run dev:cryptogram` (`:5304`) |
| **Koi-Koi** (`games/koikoi/`) | Flower Cards | `/koikoi/` | `npm run dev:koikoi` (`:5305`) |
| **Tractor** (`games/tractor/`) | Level Up | `/tractor/` | `npm run dev:tractor` (`:5306`) |
| **Amazons** (`games/amazons/`) | Queens & Arrows | `/amazons/` | `npm run dev:amazons` (`:5307`) |
| **Galaxies** (`games/galaxies/`) | Symmetric Areas | `/galaxies/` | `npm run dev:galaxies` (`:5308`) |
| **Canasta** (`games/canasta/`) | Partnership Rummy | `/canasta/` | `npm run dev:canasta` (`:5309`) |
| **Scopa** (`games/scopa/`) | Italian Classic | `/scopa/` | `npm run dev:scopa` (`:5310`) |
| **President** (`games/president/`) | Race to the Top | `/president/` | `npm run dev:president` (`:5311`) |
| **Yut Nori** (`games/yutnori/`) | Korean Stick Race | `/yutnori/` | `npm run dev:yutnori` (`:5312`) |
| **Yajilin** (`games/yajilin/`) | Arrows & Loop | `/yajilin/` | `npm run dev:yajilin` (`:5313`) |
| **Jigsaw Sudoku** (`games/jigsawsudoku/`) | Crooked Regions | `/jigsawsudoku/` | `npm run dev:jigsawsudoku` (`:5314`) |
| **Forty Thieves** (`games/fortythieves/`) | Two-Deck Solitaire | `/fortythieves/` | `npm run dev:fortythieves` (`:5315`) |

## 2. Run & Build Locally

```bash
npm install
npm test                    # Run Vitest unit tests across all 125 game engines + i18n
npm run build:hub:all       # Build unified Hub + all 125 games + offline sw.js into dist-hub/
npm run preview:hub         # Preview the unified dist-hub/ bundle locally
```

## 3. Architecture Highlights

- **True Offline PWA:** `npm run build:hub:all` generates `dist-hub/sw.js` pre-caching the Hub and all 125 games so the entire suite works offline on flights or subways. The hub and all games come out of one build (`vite.suite.config.ts`), so they share a single copy of React, the shell, and the translations (about 3 MB in total).
- **Per-Game & Global Settings:** Every game includes a Settings dialog (theme, 9 languages with device auto-detection, sound, mobile haptics, high-contrast palette, plus game-specific options like grid sizes, AI difficulty, speeds, ghost piece, hard mode, and mistake checks).
- **Languages:** English, Deutsch, Español, Français, Italiano, Português, 简体中文, 日本語, and 한국어 (`shared/i18n/`), persisted across the Hub, all 125 games, and every game's How to Play instructions.
- **Zero Backend & Zero Ads:** Pure React 19 + TypeScript + Vite 6 + Web Audio API synthesized sound effects. Deploys automatically to GitHub Pages via `.github/workflows/deploy-pages.yml` (and also supports root-domain Cloudflare Pages builds via `VITE_HUB_BASE_PATH=/`).

## 4. License

Copyright (c) 2027 simply-random. [All rights reserved](LICENSE): the code is public to read, but may not be reused without written permission.
