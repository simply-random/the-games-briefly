export type SnakeDir = 'up' | 'down' | 'left' | 'right';

export interface Point {
  x: number;
  y: number;
}

export interface SnakeState {
  size: number;
  snake: Point[];
  dir: SnakeDir;
  food: Point;
  score: number;
  wrapWalls: boolean;
  status: 'ready' | 'playing' | 'paused' | 'over';
}

export const BOARD_SIZE = 20;

const OPPOSITE: Record<SnakeDir, SnakeDir> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

export function isOpposite(a: SnakeDir, b: SnakeDir): boolean {
  return OPPOSITE[a] === b;
}

export function spawnFood(size: number, snake: Point[], rng: () => number = Math.random): Point {
  const occupied = new Set(snake.map((p) => `${p.x},${p.y}`));
  const free: Point[] = [];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (!occupied.has(`${x},${y}`)) free.push({ x, y });
    }
  }
  if (free.length === 0) return { x: 0, y: 0 };
  return free[Math.floor(rng() * free.length)];
}

export function createSnakeState(
  wrapWalls = false,
  rng: () => number = Math.random,
  size = BOARD_SIZE,
): SnakeState {
  const mid = Math.floor(size / 2);
  const snake: Point[] = [
    { x: mid, y: mid },
    { x: mid - 1, y: mid },
    { x: mid - 2, y: mid },
  ];
  return {
    size,
    snake,
    dir: 'right',
    food: spawnFood(size, snake, rng),
    score: 0,
    wrapWalls,
    status: 'ready',
  };
}

export function stepSnake(
  state: SnakeState,
  requestedDir?: SnakeDir,
  rng: () => number = Math.random,
): { state: SnakeState; ate: boolean; died: boolean } {
  if (state.status !== 'playing') return { state, ate: false, died: false };

  const dir =
    requestedDir && !isOpposite(state.dir, requestedDir) ? requestedDir : state.dir;

  const head = state.snake[0];
  let nx = head.x + (dir === 'right' ? 1 : dir === 'left' ? -1 : 0);
  let ny = head.y + (dir === 'down' ? 1 : dir === 'up' ? -1 : 0);

  if (state.wrapWalls) {
    nx = (nx + state.size) % state.size;
    ny = (ny + state.size) % state.size;
  } else if (nx < 0 || nx >= state.size || ny < 0 || ny >= state.size) {
    return { state: { ...state, dir, status: 'over' }, ate: false, died: true };
  }

  const ate = nx === state.food.x && ny === state.food.y;
  const bodyToCheck = ate ? state.snake : state.snake.slice(0, -1);
  if (bodyToCheck.some((p) => p.x === nx && p.y === ny)) {
    return { state: { ...state, dir, status: 'over' }, ate: false, died: true };
  }

  const nextSnake = [{ x: nx, y: ny }, ...(ate ? state.snake : state.snake.slice(0, -1))];
  const nextFood = ate ? spawnFood(state.size, nextSnake, rng) : state.food;

  return {
    state: {
      ...state,
      snake: nextSnake,
      dir,
      food: nextFood,
      score: state.score + (ate ? 10 : 0),
    },
    ate,
    died: false,
  };
}

export type SnakeSpeed = 'chill' | 'normal' | 'fast';

export function getTickMs(score: number, speed: SnakeSpeed = 'normal'): number {
  const base = speed === 'chill' ? 175 : speed === 'fast' ? 105 : 140;
  const floor = speed === 'chill' ? 92 : speed === 'fast' ? 54 : 68;
  return Math.max(floor, base - Math.floor(score / 30) * 6);
}
