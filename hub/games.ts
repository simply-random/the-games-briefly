import icon2048 from '../games/2048/public/icon.svg?url';
import iconBackgammon from '../games/backgammon/public/icon.svg?url';
import iconBlocks from '../games/blocks/public/icon.svg?url';
import iconBreakout from '../games/breakout/public/icon.svg?url';
import iconCheckers from '../games/checkers/public/icon.svg?url';
import iconChess from '../games/chess/public/icon.svg?url';
import iconConnect4 from '../games/connect4/public/icon.svg?url';
import iconDotsBoxes from '../games/dotsboxes/public/icon.svg?url';
import iconGo from '../games/go/public/icon.svg?url';
import iconGomoku from '../games/gomoku/public/icon.svg?url';
import iconHex from '../games/hex/public/icon.svg?url';
import iconHnefatafl from '../games/hnefatafl/public/icon.svg?url';
import iconMancala from '../games/mancala/public/icon.svg?url';
import iconMemory from '../games/memory/public/icon.svg?url';
import iconMinesweeper from '../games/minesweeper/public/icon.svg?url';
import iconMorris from '../games/morris/public/icon.svg?url';
import iconNonogram from '../games/nonogram/public/icon.svg?url';
import iconReversi from '../games/reversi/public/icon.svg?url';
import iconSnake from '../games/snake/public/icon.svg?url';
import iconSudoku from '../games/sudoku/public/icon.svg?url';
import iconUttt from '../games/uttt/public/icon.svg?url';
import iconWordplay from '../games/wordplay/public/icon.svg?url';
import type { GameId } from '../shared/stats';

export interface GameEntry {
  id: GameId;
  name: string;
  tagline: string;
  badge: string;
  group: 'puzzle' | 'arcade' | 'tabletop' | 'logic';
  icon: string;
  devPort: number;
  accent: string;
  highlights: string[];
}

export const HUB_GAMES: readonly GameEntry[] = [
  {
    id: '2048',
    name: '2048',
    tagline: 'Slide & merge matching tiles on a 4×4 or 5×5 grid to reach 2048 — or push far beyond.',
    badge: 'Slide Puzzle',
    group: 'puzzle',
    icon: icon2048,
    devPort: 5191,
    accent: '#f59e0b',
    highlights: ['4×4 & 5×5 grids · Custom target tile', 'Keyboard arrows, WASD & touch swipe', '1-step undo & endless mode'],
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
    highlights: ['9×9, 12×12 & 16×16 boards', 'First click is always safe', 'Tap-to-flag & chord-click support'],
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
    highlights: ['Easy, Medium & Hard generator', 'Auto-clear notes & conflict toggles', 'Keyboard & touch number pad'],
  },
  {
    id: 'nonogram',
    name: 'Nonogram',
    tagline: 'Use row and column number clues to shade the hidden pixel picture grid.',
    badge: 'Picross Grid',
    group: 'puzzle',
    icon: iconNonogram,
    devPort: 5201,
    accent: '#6366f1',
    highlights: ['5×5, 8×8 & 10×10 generated grids', 'Auto-cross completed lines', 'Fill / Mark × mode + mistake check'],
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
    highlights: ['Chill, Normal & Fast speeds', 'Walls or wrap-around · 3 grid sizes', 'Swipe, D-pad & keyboard controls'],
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
    highlights: ['Toggleable ghost preview & next queue', 'Custom starting level (1–8)', 'Hard drop, wall kicks & touch bar'],
  },
  {
    id: 'breakout',
    name: 'Breakout',
    tagline: 'Deflect the ball off your paddle, shatter multi-row brick walls, and level up.',
    badge: 'Brick Breaker',
    group: 'arcade',
    icon: iconBreakout,
    devPort: 5200,
    accent: '#06b6d4',
    highlights: ['Custom ball speed, paddle width & lives', 'Smooth 60fps canvas + armored bricks', 'Drag, mouse & keyboard controls'],
  },
  {
    id: 'connect4',
    name: 'Connect 4',
    tagline: 'Drop discs into 7 columns and link four in a row before your opponent does.',
    badge: 'Tabletop AI',
    group: 'tabletop',
    icon: iconConnect4,
    devPort: 5198,
    accent: '#3b82f6',
    highlights: ['Easy, Medium & Hard minimax AI', '2-Player pass & play + undo move', 'Click/tap columns or press 1–7'],
  },
  {
    id: 'reversi',
    name: 'Reversi',
    tagline: 'Outflank and flip your opponent’s discs to dominate the 8×8 board.',
    badge: 'Strategy AI',
    group: 'tabletop',
    icon: iconReversi,
    devPort: 5199,
    accent: '#10b981',
    highlights: ['Positional AI (Easy / Medium / Hard)', '2-Player local mode + move hints', 'Automatic pass & corner strategy'],
  },
  {
    id: 'checkers',
    name: 'Checkers',
    tagline: 'Jump, chain multi-captures, and crown kings across the classic 8×8 board.',
    badge: 'Classic Board',
    group: 'tabletop',
    icon: iconCheckers,
    devPort: 5202,
    accent: '#dc2626',
    highlights: ['Forced multi-jump chains & kinging', 'Easy, Medium & Hard alpha-beta AI', '2-Player local mode + undo move'],
  },
  {
    id: 'mancala',
    name: 'Mancala',
    tagline: 'Sow stones around the Kalah pits to earn free turns and capture opposite stones.',
    badge: 'Pit & Stone',
    group: 'tabletop',
    icon: iconMancala,
    devPort: 5203,
    accent: '#d97706',
    highlights: ['3, 4, or 5 stones per pit', 'Free turns & opposite-pit captures', 'Minimax AI + 2-Player pass & play'],
  },
  {
    id: 'dotsboxes',
    name: 'Dots & Boxes',
    tagline: 'Claim edges, close boxes for bonus turns, and outsmart your rival in chain endgames.',
    badge: 'Territory Grid',
    group: 'tabletop',
    icon: iconDotsBoxes,
    devPort: 5204,
    accent: '#8b5cf6',
    highlights: ['4×4, 5×5 & 6×6 box grids', 'Chain-aware AI + 2-Player mode', 'Crisp touch hitboxes & bonus turns'],
  },
  {
    id: 'gomoku',
    name: 'Gomoku',
    tagline: 'Place stones on the wood grid and race to connect five in a row.',
    badge: 'Five in a Row',
    group: 'tabletop',
    icon: iconGomoku,
    devPort: 5205,
    accent: '#0ea5e9',
    highlights: ['13×13 & 15×15 boards with star points', 'Threat-scoring AI + 2-Player mode', 'Winning line highlight & undo'],
  },
  {
    id: 'uttt',
    name: 'Ultimate Tic-Tac-Toe',
    tagline: 'Win local 3×3 boards to claim the meta-grid — every move steers your rival’s next board.',
    badge: 'Meta Strategy',
    group: 'tabletop',
    icon: iconUttt,
    devPort: 5206,
    accent: '#f43f5e',
    highlights: ['Active target board highlights', 'Alpha-beta AI + 2-Player mode', 'Fast 2-minute tactical duels'],
  },
  {
    id: 'chess',
    name: 'Chess',
    tagline: 'The timeless 8×8 strategy battle with full rules, castling, en passant, and promotion.',
    badge: 'Full Rules AI',
    group: 'tabletop',
    icon: iconChess,
    devPort: 5207,
    accent: '#4f46e5',
    highlights: ['Play White or Black vs. AI or 2P', 'Castling, en passant & promotion picker', 'Check alerts, captured pieces & undo'],
  },
  {
    id: 'hex',
    name: 'Hex',
    tagline: 'Connect your opposite colored borders across a hex grid — draws are impossible.',
    badge: 'Connection',
    group: 'tabletop',
    icon: iconHex,
    devPort: 5208,
    accent: '#f97316',
    highlights: ['7×7, 9×9 & 11×11 rhombic hex grids', 'Optional Pie Rule (turn-2 swap)', 'Shortest-path AI + winning path highlight'],
  },
  {
    id: 'go',
    name: 'Go',
    tagline: 'Surround territory and capture stones on 9×9, 13×13, or a full 19×19 desktop board.',
    badge: '9×9 – 19×19',
    group: 'tabletop',
    icon: iconGo,
    devPort: 5209,
    accent: '#84cc16',
    highlights: ['9×9, 13×13 & full 19×19 on desktop', 'Captures, Ko rule & Chinese area scoring', 'Hover ghost stone, pass & undo'],
  },
  {
    id: 'morris',
    name: 'Nine Men’s Morris',
    tagline: 'Form three-in-a-row mills to capture rival stones across placing, moving, and flying phases.',
    badge: 'Ancient Classic',
    group: 'tabletop',
    icon: iconMorris,
    devPort: 5210,
    accent: '#ca8a04',
    highlights: ['24-point concentric SVG board', 'Placing, sliding & optional flying phase', 'Mill capture rules + AI & 2-Player'],
  },
  {
    id: 'backgammon',
    name: 'Backgammon',
    tagline: 'Roll dice, hit exposed blots, build primes, and bear off all 15 checkers first.',
    badge: 'Dice & Race',
    group: 'tabletop',
    icon: iconBackgammon,
    devPort: 5211,
    accent: '#b45309',
    highlights: ['Full 24-point board, bar & bear-off', 'Live pip counts & highlighted targets', 'Multi-move heuristic AI + 2-Player'],
  },
  {
    id: 'hnefatafl',
    name: 'Hnefatafl',
    tagline: 'Asymmetric Viking Chess — escort the King to a corner refuge or surround and capture him.',
    badge: 'Viking Chess',
    group: 'tabletop',
    icon: iconHnefatafl,
    devPort: 5212,
    accent: '#64748b',
    highlights: ['7×7 Brandubh & 9×9 Tablut boards', 'Play Defenders or Attackers vs. AI', 'Custodial captures & corner escape'],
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
    highlights: ['Daily word + unlimited Free Play', 'Hard Mode & high-contrast colors', 'Tracks win streaks & solved count'],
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
    highlights: ['4×4 Relaxed & 6×4 Challenge boards', 'Customizable card peek timing', 'Streak combo scoring & timer'],
  },
];
