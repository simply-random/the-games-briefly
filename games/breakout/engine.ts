export const WIDTH = 420;
export const HEIGHT = 500;
export const PADDLE_Y = HEIGHT - 34;
export const PADDLE_H = 12;
export const BALL_R = 7;

export type BreakoutSpeed = 'chill' | 'normal' | 'fast';
export type PaddleSize = 'wide' | 'normal' | 'narrow';

export interface Brick {
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  color: string;
}

export interface BreakoutState {
  paddleX: number;
  paddleW: number;
  ballX: number;
  ballY: number;
  vx: number;
  vy: number;
  bricks: Brick[];
  score: number;
  lives: number;
  level: number;
  speed: number;
  status: 'ready' | 'playing' | 'paused' | 'over';
}

const ROW_COLORS = ['#ef4444', '#f97316', '#facc15', '#22c55e', '#38bdf8', '#a855f7'];

export function getPaddleWidth(size: PaddleSize): number {
  return size === 'wide' ? 112 : size === 'narrow' ? 68 : 88;
}

export function getBaseSpeed(speed: BreakoutSpeed, level: number): number {
  const base = speed === 'chill' ? 4.0 : speed === 'fast' ? 6.2 : 5.0;
  return base + (level - 1) * 0.4;
}

export function createBricks(level: number): Brick[] {
  const rows = Math.min(6, 4 + Math.floor((level - 1) / 2));
  const cols = 8;
  const padX = 14;
  const gap = 6;
  const w = (WIDTH - padX * 2 - gap * (cols - 1)) / cols;
  const h = 18;
  const bricks: Brick[] = [];

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      bricks.push({
        x: padX + c * (w + gap),
        y: 44 + r * (h + gap),
        w,
        h,
        hp: level >= 2 && r === 0 ? 2 : 1,
        color: ROW_COLORS[r % ROW_COLORS.length],
      });
    }
  }
  return bricks;
}

export function createBreakoutState(opts?: {
  speed?: BreakoutSpeed;
  paddleSize?: PaddleSize;
  lives?: number;
  level?: number;
  score?: number;
}): BreakoutState {
  const paddleW = getPaddleWidth(opts?.paddleSize ?? 'normal');
  const level = opts?.level ?? 1;
  const speed = getBaseSpeed(opts?.speed ?? 'normal', level);
  return {
    paddleX: (WIDTH - paddleW) / 2,
    paddleW,
    ballX: WIDTH / 2,
    ballY: PADDLE_Y - BALL_R - 2,
    vx: speed * 0.62,
    vy: -speed * 0.78,
    bricks: createBricks(level),
    score: opts?.score ?? 0,
    lives: opts?.lives ?? 3,
    level,
    speed,
    status: 'ready',
  };
}

export function stepBreakout(
  state: BreakoutState,
  speedPref: BreakoutSpeed,
  paddlePref: PaddleSize,
): { state: BreakoutState; event: 'none' | 'paddle' | 'brick' | 'level' | 'life' | 'over' } {
  if (state.status !== 'playing') return { state, event: 'none' };

  let { ballX, ballY, vx, vy, score, lives, level, speed } = state;
  const { paddleX, paddleW } = state;
  let bricks = state.bricks;
  let event: 'none' | 'paddle' | 'brick' | 'level' | 'life' | 'over' = 'none';

  ballX += vx;
  ballY += vy;

  // Wall bounce
  if (ballX - BALL_R <= 0) {
    ballX = BALL_R;
    vx = Math.abs(vx);
  } else if (ballX + BALL_R >= WIDTH) {
    ballX = WIDTH - BALL_R;
    vx = -Math.abs(vx);
  }
  if (ballY - BALL_R <= 0) {
    ballY = BALL_R;
    vy = Math.abs(vy);
  }

  // Paddle bounce
  if (
    vy > 0 &&
    ballY + BALL_R >= PADDLE_Y &&
    ballY - BALL_R <= PADDLE_Y + PADDLE_H &&
    ballX >= paddleX - BALL_R &&
    ballX <= paddleX + paddleW + BALL_R
  ) {
    const hitOffset = (ballX - (paddleX + paddleW / 2)) / (paddleW / 2);
    const angle = Math.max(-1.15, Math.min(1.15, hitOffset * 1.1));
    vx = Math.sin(angle) * speed;
    vy = -Math.cos(angle) * speed;
    ballY = PADDLE_Y - BALL_R;
    event = 'paddle';
  }

  // Brick collision
  for (let i = 0; i < bricks.length; i++) {
    const b = bricks[i];
    if (
      ballX + BALL_R >= b.x &&
      ballX - BALL_R <= b.x + b.w &&
      ballY + BALL_R >= b.y &&
      ballY - BALL_R <= b.y + b.h
    ) {
      const overlapX = Math.min(ballX + BALL_R - b.x, b.x + b.w - (ballX - BALL_R));
      const overlapY = Math.min(ballY + BALL_R - b.y, b.y + b.h - (ballY - BALL_R));
      if (overlapX < overlapY) vx = -vx;
      else vy = -vy;

      bricks = bricks
        .map((br, idx) => (idx === i ? { ...br, hp: br.hp - 1 } : br))
        .filter((br) => br.hp > 0);
      score += 10 * level;
      event = 'brick';
      break;
    }
  }

  // Level cleared
  if (bricks.length === 0) {
    const nextLevel = level + 1;
    const nextSpeed = getBaseSpeed(speedPref, nextLevel);
    const nextPaddleW = getPaddleWidth(paddlePref);
    return {
      state: {
        paddleX: (WIDTH - nextPaddleW) / 2,
        paddleW: nextPaddleW,
        ballX: WIDTH / 2,
        ballY: PADDLE_Y - BALL_R - 2,
        vx: nextSpeed * 0.62,
        vy: -nextSpeed * 0.78,
        bricks: createBricks(nextLevel),
        score: score + 100 * level,
        lives,
        level: nextLevel,
        speed: nextSpeed,
        status: 'playing',
      },
      event: 'level',
    };
  }

  // Missed ball
  if (ballY - BALL_R > HEIGHT) {
    lives -= 1;
    if (lives <= 0) {
      return { state: { ...state, lives: 0, status: 'over' }, event: 'over' };
    }
    return {
      state: {
        ...state,
        ballX: paddleX + paddleW / 2,
        ballY: PADDLE_Y - BALL_R - 2,
        vx: speed * 0.58,
        vy: -speed * 0.81,
        lives,
        status: 'ready',
      },
      event: 'life',
    };
  }

  return {
    state: { ...state, ballX, ballY, vx, vy, bricks, score, lives },
    event,
  };
}
