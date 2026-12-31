import { execFileSync } from 'node:child_process';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildServiceWorkerSource } from './sw_template.mjs';

const GAMES = [
  { id: '2048', config: 'vite.2048.config.ts' },
  { id: 'minesweeper', config: 'vite.minesweeper.config.ts' },
  { id: 'sudoku', config: 'vite.sudoku.config.ts' },
  { id: 'nonogram', config: 'vite.nonogram.config.ts' },
  { id: 'snake', config: 'vite.snake.config.ts' },
  { id: 'blocks', config: 'vite.blocks.config.ts' },
  { id: 'breakout', config: 'vite.breakout.config.ts' },
  { id: 'connect4', config: 'vite.connect4.config.ts' },
  { id: 'reversi', config: 'vite.reversi.config.ts' },
  { id: 'checkers', config: 'vite.checkers.config.ts' },
  { id: 'mancala', config: 'vite.mancala.config.ts' },
  { id: 'dotsboxes', config: 'vite.dotsboxes.config.ts' },
  { id: 'gomoku', config: 'vite.gomoku.config.ts' },
  { id: 'uttt', config: 'vite.uttt.config.ts' },
  { id: 'chess', config: 'vite.chess.config.ts' },
  { id: 'hex', config: 'vite.hex.config.ts' },
  { id: 'go', config: 'vite.go.config.ts' },
  { id: 'morris', config: 'vite.morris.config.ts' },
  { id: 'backgammon', config: 'vite.backgammon.config.ts' },
  { id: 'hnefatafl', config: 'vite.hnefatafl.config.ts' },
  { id: 'wordplay', config: 'vite.wordplay.config.ts' },
  { id: 'memory', config: 'vite.memory.config.ts' },
  { id: 'klondike', config: 'vite.klondike.config.ts' },
  { id: 'freecell', config: 'vite.freecell.config.ts' },
  { id: 'spider', config: 'vite.spider.config.ts' },
  { id: 'blackjack', config: 'vite.blackjack.config.ts' },
  { id: 'mahjong', config: 'vite.mahjong.config.ts' },
  { id: 'mastermind', config: 'vite.mastermind.config.ts' },
  { id: 'fifteen', config: 'vite.fifteen.config.ts' },
  { id: 'lightsout', config: 'vite.lightsout.config.ts' },
  { id: 'kenken', config: 'vite.kenken.config.ts' },
  { id: 'floodit', config: 'vite.floodit.config.ts' },
  { id: 'pegsolitaire', config: 'vite.pegsolitaire.config.ts' },
  { id: 'pipes', config: 'vite.pipes.config.ts' },
  { id: 'hanoi', config: 'vite.hanoi.config.ts' },
  { id: 'pong', config: 'vite.pong.config.ts' },
  { id: 'invaders', config: 'vite.invaders.config.ts' },
  { id: 'asteroids', config: 'vite.asteroids.config.ts' },
  { id: 'simon', config: 'vite.simon.config.ts' },
  { id: 'yahtzee', config: 'vite.yahtzee.config.ts' },
  { id: 'battleship', config: 'vite.battleship.config.ts' },
  { id: 'quoridor', config: 'vite.quoridor.config.ts' },
  { id: 'xiangqi', config: 'vite.xiangqi.config.ts' },
  { id: 'shogi', config: 'vite.shogi.config.ts' },
];

// Run Vite's own script with Node: Windows refuses to spawn npx.cmd without a shell.
const viteBin = fileURLToPath(new URL('../node_modules/vite/bin/vite.js', import.meta.url));
const rawBase = process.env.VITE_HUB_BASE_PATH || '/';
const hubBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

console.log(`Building The Games, Briefly Hub root (base=${hubBase}) -> dist-hub/`);
execFileSync(process.execPath, [viteBin, 'build', '--config', 'vite.hub.config.ts'], {
  stdio: 'inherit',
  env: { ...process.env, VITE_HUB_BASE_PATH: hubBase },
});

for (const game of GAMES) {
  const gameBase = `${hubBase}${game.id}/`;
  console.log(`Building ${gameBase} -> dist-hub/${game.id}/`);
  execFileSync(process.execPath, [viteBin, 'build', '--config', game.config], {
    stdio: 'inherit',
    env: {
      ...process.env,
      VITE_BASE_PATH: gameBase,
      VITE_OUT_DIR: `dist-hub/${game.id}`,
    },
  });
}

// Generate unified offline Service Worker pre-caching all built assets
function walkFiles(dir, rootDir) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...walkFiles(full, rootDir));
    } else if (entry.name !== 'sw.js') {
      const rel = path.relative(rootDir, full).split(path.sep).join('/');
      out.push(rel);
    }
  }
  return out;
}

const distRoot = path.resolve(process.cwd(), 'dist-hub');
const relFiles = walkFiles(distRoot, distRoot).sort();
const precacheUrls = [
  hubBase,
  ...GAMES.map((g) => `${hubBase}${g.id}/`),
  ...relFiles.map((f) => `${hubBase}${f}`),
];
const uniqueUrls = [...new Set(precacheUrls)];
const versionHash = crypto
  .createHash('sha256')
  .update(uniqueUrls.join('\n'))
  .digest('hex')
  .slice(0, 10);

const swSource = buildServiceWorkerSource({ version: versionHash, precacheUrls: uniqueUrls, hubBase });

fs.writeFileSync(path.join(distRoot, 'sw.js'), swSource);
console.log(`Generated offline Service Worker dist-hub/sw.js (${uniqueUrls.length} cached URLs, cache=${versionHash})`);
console.log('Unified The Games, Briefly Hub bundle built cleanly in dist-hub/');
