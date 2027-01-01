import { loadGamePrefs } from './prefs';

export type GameId =
  | '2048'
  | 'minesweeper'
  | 'sudoku'
  | 'snake'
  | 'blocks'
  | 'wordplay'
  | 'memory'
  | 'connect4'
  | 'reversi'
  | 'breakout'
  | 'nonogram'
  | 'checkers'
  | 'mancala'
  | 'dotsboxes'
  | 'gomoku'
  | 'uttt'
  | 'chess'
  | 'hex'
  | 'go'
  | 'morris'
  | 'backgammon'
  | 'hnefatafl'
  | 'klondike'
  | 'freecell'
  | 'spider'
  | 'blackjack'
  | 'mahjong'
  | 'mastermind'
  | 'fifteen'
  | 'lightsout'
  | 'kenken'
  | 'floodit'
  | 'pegsolitaire'
  | 'pipes'
  | 'hanoi'
  | 'pong'
  | 'invaders'
  | 'asteroids'
  | 'simon'
  | 'yahtzee'
  | 'battleship'
  | 'quoridor'
  | 'xiangqi'
  | 'shogi'
  | 'sokoban'
  | 'slitherlink'
  | 'kakuro'
  | 'hashi'
  | 'futoshiki'
  | 'nurikabe'
  | 'hitori'
  | 'starbattle'
  | 'binairo'
  | 'killersudoku'
  | 'watersort'
  | 'blockfit'
  | 'tangram'
  | 'hearts'
  | 'spades'
  | 'ginrummy'
  | 'crazyeights'
  | 'cribbage'
  | 'pyramid'
  | 'tripeaks'
  | 'golf'
  | 'videopoker'
  | 'match3'
  | 'bubbles'
  | 'mazechase'
  | 'roadhop'
  | 'missiles'
  | 'moles'
  | 'dominoes'
  | 'chinesecheckers'
  | 'pentago'
  | 'foxgeese'
  | 'ludo'
  | 'pig'
  | 'liarsdice'
  | 'wordsearch'
  | 'hangman'
  | 'anagrams'
  | 'lettergrid'
  | 'reaction'
  | 'numberlink'
  | 'akari'
  | 'skyscrapers'
  | 'tents'
  | 'masyu'
  | 'yukon'
  | 'euchre'
  | 'durak'
  | 'holdem'
  | 'ur'
  | 'loa'
  | 'lunar'
  | 'shikaku'
  | 'gofish'
  | 'konane'
  | 'stack'
  | 'junqi'
  | 'jungle'
  | 'banqi'
  | 'ataxx'
  | 'trafficjam'
  | 'fillomino'
  | 'heyawake'
  | 'ohhell'
  | 'bigtwo'
  | 'doudizhu'
  | 'tilerummy'
  | 'mahjong4'
  | 'bridge'
  | 'cryptogram'
  | 'koikoi'
  | 'tractor'
  | 'amazons'
  | 'galaxies'
  | 'canasta'
  | 'scopa'
  | 'president'
  | 'yutnori'
  | 'yajilin'
  | 'jigsawsudoku'
  | 'fortythieves';

export interface GameStat {
  bestScore?: number;
  bestTimeSec?: number;
  wins: number;
  played: number;
  streak: number;
  maxStreak: number;
  lastPlayed?: number;
  /** Wins against the AI on its highest level. */
  hardWins?: number;
}

export type StatsStore = Partial<Record<GameId, GameStat>>;

const STATS_KEY = 'the-games-briefly-stats';

/** Sent to the window after a result was stored. */
export const PROGRESS_EVENT = 'the-games-briefly-progress';
export const announceProgress = (): void => {
  if (typeof window !== 'undefined') window.dispatchEvent(new Event(PROGRESS_EVENT));
};

/** Games whose AI has selectable levels. */
const AI_GAMES: readonly GameId[] = [
  'amazons', 'ataxx', 'backgammon', 'banqi', 'battleship', 'checkers', 'chess', 'chinesecheckers', 'connect4', 'dotsboxes', 'foxgeese', 'go', 'gofish', 'gomoku', 'hex',
  'hnefatafl', 'holdem', 'jungle', 'junqi', 'koikoi', 'konane', 'loa', 'mahjong4', 'mancala', 'morris', 'pentago', 'pig', 'quoridor', 'reversi', 'scopa', 'shogi', 'tilerummy', 'ur', 'uttt',
  'xiangqi', 'yutnori',
];
function onHard(id: GameId): boolean {
  if (!AI_GAMES.includes(id)) return false;
  const prefs = loadGamePrefs<{ mode?: string; difficulty?: string; level?: number }>(id, {});
  return (prefs.mode ?? 'ai') === 'ai' && (prefs.difficulty === 'hard' || prefs.level === 3);
}

const EMPTY_STAT: GameStat = {
  wins: 0,
  played: 0,
  streak: 0,
  maxStreak: 0,
};

export function loadAllStats(): StatsStore {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as StatsStore;
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function loadGameStat(gameId: GameId): GameStat {
  const all = loadAllStats();
  return { ...EMPTY_STAT, ...(all[gameId] ?? {}) };
}

export function saveGameStat(gameId: GameId, updater: (prev: GameStat) => GameStat): GameStat {
  const all = loadAllStats();
  const prev = { ...EMPTY_STAT, ...(all[gameId] ?? {}) };
  const next = { ...updater(prev), lastPlayed: Date.now() };
  all[gameId] = next;
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(all));
  } catch {
    // ignore quota errors
  }
  return next;
}

export function recordHighScore(gameId: GameId, score: number): GameStat {
  return saveGameStat(gameId, (prev) => ({
    ...prev,
    bestScore: Math.max(prev.bestScore ?? 0, score),
  }));
}

export function recordGameResult(
  gameId: GameId,
  result: { won: boolean; score?: number; timeSec?: number },
): GameStat {
  const hard = result.won && onHard(gameId);
  const saved = saveGameStat(gameId, (prev) => {
    const nextStreak = result.won ? prev.streak + 1 : 0;
    const bestScore =
      result.score !== undefined ? Math.max(prev.bestScore ?? 0, result.score) : prev.bestScore;
    const bestTimeSec =
      result.won && result.timeSec !== undefined
        ? prev.bestTimeSec === undefined
          ? result.timeSec
          : Math.min(prev.bestTimeSec, result.timeSec)
        : prev.bestTimeSec;
    return {
      ...prev,
      played: prev.played + 1,
      wins: prev.wins + (result.won ? 1 : 0),
      streak: nextStreak,
      maxStreak: Math.max(prev.maxStreak, nextStreak),
      bestScore,
      bestTimeSec,
      ...(hard && { hardWins: (prev.hardWins ?? 0) + 1 }),
    };
  });
  announceProgress();
  return saved;
}

export function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}
