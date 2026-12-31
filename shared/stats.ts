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
  | 'reaction';

export interface GameStat {
  bestScore?: number;
  bestTimeSec?: number;
  wins: number;
  played: number;
  streak: number;
  maxStreak: number;
  lastPlayed?: number;
}

export type StatsStore = Partial<Record<GameId, GameStat>>;

const STATS_KEY = 'the-games-briefly-stats';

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
  return saveGameStat(gameId, (prev) => {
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
    };
  });
}

export function formatTime(sec: number): string {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const rem = s % 60;
  return `${m}:${rem.toString().padStart(2, '0')}`;
}
