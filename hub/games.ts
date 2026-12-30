import icon2048 from '../games/2048/public/icon.svg?url';
import iconBlocks from '../games/blocks/public/icon.svg?url';
import iconMemory from '../games/memory/public/icon.svg?url';
import iconMinesweeper from '../games/minesweeper/public/icon.svg?url';
import iconSnake from '../games/snake/public/icon.svg?url';
import iconSudoku from '../games/sudoku/public/icon.svg?url';
import iconWordplay from '../games/wordplay/public/icon.svg?url';
import type { GameId } from '../shared/stats';

export interface GameEntry {
  id: GameId;
  name: string;
  tagline: string;
  badge: string;
  group: 'puzzle' | 'arcade' | 'logic';
  icon: string;
  devPort: number;
  accent: string;
  highlights: string[];
}

export const HUB_GAMES: readonly GameEntry[] = [
  {
    id: '2048',
    name: '2048',
    tagline: 'Slide & merge matching tiles on a 4×4 grid to reach 2048 — or push far beyond.',
    badge: 'Slide Puzzle',
    group: 'puzzle',
    icon: icon2048,
    devPort: 5191,
    accent: '#f59e0b',
    highlights: ['Keyboard arrows, WASD & touch swipe', '1-step undo & endless mode', 'Best score saved automatically'],
  },
  {
    id: 'minesweeper',
    name: 'Minesweeper',
    tagline: 'Uncover safe squares, flag hidden mines, and clear the field as fast as you can.',
    badge: 'Classic Grid',
    group: 'puzzle',
    icon: iconMinesweeper,
    devPort: 5192,
    accent: '#ef4444',
    highlights: ['Easy 9×9, Medium 12×12 & Hard 16×16', 'First click is always safe', 'Tap-to-flag mode for mobile'],
  },
  {
    id: 'sudoku',
    name: 'Sudoku',
    tagline: 'Freshly generated 9×9 logic puzzles with pencil notes, conflict highlights, and hints.',
    badge: 'Number Logic',
    group: 'puzzle',
    icon: iconSudoku,
    devPort: 5193,
    accent: '#38bdf8',
    highlights: ['Easy, Medium & Hard generator', 'Pencil-mark notes & auto-highlight', 'Instant conflict & completion checks'],
  },
  {
    id: 'snake',
    name: 'Snake',
    tagline: 'Guide the neon serpent, eat glowing apples, and grow without hitting walls or yourself.',
    badge: 'Retro Arcade',
    group: 'arcade',
    icon: iconSnake,
    devPort: 5194,
    accent: '#22c55e',
    highlights: ['Classic walls or wrap-around mode', 'Smooth 60fps canvas + speed scaling', 'Swipe, D-pad & keyboard controls'],
  },
  {
    id: 'blocks',
    name: 'Blocks',
    tagline: 'Rotate, drop, and stack falling tetrominoes to clear lines and rack up combo bonuses.',
    badge: 'Falling Blocks',
    group: 'arcade',
    icon: iconBlocks,
    devPort: 5195,
    accent: '#a855f7',
    highlights: ['Ghost piece preview & next queue', 'Hard drop, wall kicks & level speedups', 'On-screen controls for touch play'],
  },
  {
    id: 'wordplay',
    name: 'Wordplay',
    tagline: 'Guess the secret 5-letter word in 6 tries with color-coded letter feedback.',
    badge: 'Daily & Free',
    group: 'logic',
    icon: iconWordplay,
    devPort: 5196,
    accent: '#14b8a6',
    highlights: ['Daily word + unlimited Free Play', 'On-screen & physical keyboard support', 'Tracks win streaks & solved count'],
  },
  {
    id: 'memory',
    name: 'Memory Match',
    tagline: 'Flip cards to find matching pairs with combo multipliers and minimal moves.',
    badge: 'Visual Recall',
    group: 'logic',
    icon: iconMemory,
    devPort: 5197,
    accent: '#ec4899',
    highlights: ['4×4 Relaxed & 6×4 Challenge boards', 'Streak combo scoring & timer', 'Crisp vector symbols, zero lag'],
  },
];
