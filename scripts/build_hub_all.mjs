import { execFileSync } from 'node:child_process';

const GAMES = [
  { id: '2048', config: 'vite.2048.config.ts' },
  { id: 'minesweeper', config: 'vite.minesweeper.config.ts' },
  { id: 'sudoku', config: 'vite.sudoku.config.ts' },
  { id: 'snake', config: 'vite.snake.config.ts' },
  { id: 'blocks', config: 'vite.blocks.config.ts' },
  { id: 'wordplay', config: 'vite.wordplay.config.ts' },
  { id: 'memory', config: 'vite.memory.config.ts' },
];

const viteBin = process.platform === 'win32' ? 'npx.cmd' : 'npx';
const rawBase = process.env.VITE_HUB_BASE_PATH || '/';
const hubBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

console.log(`Building The Games, Briefly Hub root (base=${hubBase}) -> dist-hub/`);
execFileSync(viteBin, ['vite', 'build', '--config', 'vite.hub.config.ts'], {
  stdio: 'inherit',
  env: { ...process.env, VITE_HUB_BASE_PATH: hubBase },
});

for (const game of GAMES) {
  const gameBase = `${hubBase}${game.id}/`;
  console.log(`Building ${gameBase} -> dist-hub/${game.id}/`);
  execFileSync(viteBin, ['vite', 'build', '--config', game.config], {
    stdio: 'inherit',
    env: {
      ...process.env,
      VITE_BASE_PATH: gameBase,
      VITE_OUT_DIR: `dist-hub/${game.id}`,
    },
  });
}

console.log('Unified The Games, Briefly Hub bundle built cleanly in dist-hub/');
