export const WIDTH = 600;
export const HEIGHT = 380;
export const PADDLE_W = 12;
export const PADDLE_H = 76;
export const PADDLE_MARGIN = 22;
export const BALL_R = 7;
export const PADDLE_SPEED = 6.2;
export const MAX_BALL_SPEED = 11.5;

export type PongMode = 'ai' | '2p';
export type PongDifficulty = 'easy' | 'medium' | 'hard';
export type PongSpeed = 'slow' | 'normal' | 'fast';
export type PongWinningScore = 5 | 7 | 11;

export interface PongConfig {
  mode: PongMode;
  difficulty: PongDifficulty;
  winningScore: PongWinningScore;
  ballSpeed: PongSpeed;
}

export interface PongInput {
  leftDir: -1 | 0 | 1;
  rightDir: -1 | 0 | 1;
  leftTargetY?: number | null;
  rightTargetY?: number | null;
}

export type PongEvent = 'none' | 'wall' | 'paddle' | 'scoreLeft' | 'scoreRight' | 'winLeft' | 'winRight';

export interface PongState {
  leftY: number;
  rightY: number;
  ballX: number;
  ballY: number;
  vx: number;
  vy: number;
  ballSpeed: number;
  leftScore: number;
  rightScore: number;
  rally: number;
  bestRally: number;
  serveTimer: number;
  flashSide: 'left' | 'right' | null;
  flashTimer: number;
  status: 'ready' | 'playing' | 'paused' | 'over';
  winner: 'left' | 'right' | null;
}

export const DEFAULT_PONG_CONFIG: PongConfig = {
  mode: 'ai',
  difficulty: 'medium',
  winningScore: 7,
  ballSpeed: 'normal',
};

export function getBaseBallSpeed(speed: PongSpeed): number {
  return speed === 'slow' ? 4.4 : speed === 'fast' ? 6.8 : 5.6;
}

export function clampPaddleY(y: number): number {
  return Math.max(8, Math.min(HEIGHT - PADDLE_H - 8, y));
}

export function serveBall(
  state: PongState,
  toward: 1 | -1,
  baseSpeed: number,
  rng: () => number = Math.random,
): PongState {
  const angle = (rng() * 0.7 - 0.35); // radians around horizontal
  return {
    ...state,
    ballX: WIDTH / 2,
    ballY: HEIGHT / 2,
    vx: Math.cos(angle) * baseSpeed * toward,
    vy: Math.sin(angle) * baseSpeed,
    ballSpeed: baseSpeed,
    rally: 0,
    serveTimer: 26,
  };
}

export function createPongState(
  config: Partial<PongConfig> = {},
  rng: () => number = Math.random,
): PongState {
  const merged = { ...DEFAULT_PONG_CONFIG, ...config };
  const baseSpeed = getBaseBallSpeed(merged.ballSpeed);
  const toward: 1 | -1 = rng() < 0.5 ? 1 : -1;
  const angle = rng() * 0.6 - 0.3;
  return {
    leftY: (HEIGHT - PADDLE_H) / 2,
    rightY: (HEIGHT - PADDLE_H) / 2,
    ballX: WIDTH / 2,
    ballY: HEIGHT / 2,
    vx: Math.cos(angle) * baseSpeed * toward,
    vy: Math.sin(angle) * baseSpeed,
    ballSpeed: baseSpeed,
    leftScore: 0,
    rightScore: 0,
    rally: 0,
    bestRally: 0,
    serveTimer: 0,
    flashSide: null,
    flashTimer: 0,
    status: 'ready',
    winner: null,
  };
}

export function computeAiPaddleY(state: PongState, difficulty: PongDifficulty): number {
  const maxStep = difficulty === 'easy' ? 3.2 : difficulty === 'hard' ? 6.4 : 4.7;
  const deadZone = difficulty === 'easy' ? 20 : difficulty === 'hard' ? 4 : 11;

  // When ball moves away, drift gently toward center
  const targetCenterY = state.vx > 0 ? state.ballY : HEIGHT / 2;
  const paddleCenter = state.rightY + PADDLE_H / 2;
  const diff = targetCenterY - paddleCenter;

  if (Math.abs(diff) <= deadZone) {
    return state.rightY;
  }
  const delta = Math.sign(diff) * Math.min(Math.abs(diff), maxStep);
  return clampPaddleY(state.rightY + delta);
}

export function stepPong(
  state: PongState,
  input: PongInput,
  config: PongConfig,
  rng: () => number = Math.random,
): { state: PongState; event: PongEvent } {
  if (state.status !== 'playing') {
    return { state, event: 'none' };
  }

  let {
    leftY,
    rightY,
    ballX,
    ballY,
    vx,
    vy,
    ballSpeed,
    leftScore,
    rightScore,
    rally,
    bestRally,
    serveTimer,
    flashSide,
    flashTimer,
  } = state;

  // Left paddle control
  if (input.leftTargetY !== undefined && input.leftTargetY !== null) {
    leftY = clampPaddleY(input.leftTargetY - PADDLE_H / 2);
  } else if (input.leftDir !== 0) {
    leftY = clampPaddleY(leftY + input.leftDir * PADDLE_SPEED);
  }

  // Right paddle control (AI or Player 2)
  if (config.mode === 'ai') {
    rightY = computeAiPaddleY(state, config.difficulty);
  } else if (input.rightTargetY !== undefined && input.rightTargetY !== null) {
    rightY = clampPaddleY(input.rightTargetY - PADDLE_H / 2);
  } else if (input.rightDir !== 0) {
    rightY = clampPaddleY(rightY + input.rightDir * PADDLE_SPEED);
  }

  if (flashTimer > 0) {
    flashTimer -= 1;
    if (flashTimer === 0) flashSide = null;
  }

  // Brief serve delay after a point
  if (serveTimer > 0) {
    return {
      state: {
        ...state,
        leftY,
        rightY,
        serveTimer: serveTimer - 1,
        flashSide,
        flashTimer,
      },
      event: 'none',
    };
  }

  ballX += vx;
  ballY += vy;

  let event: PongEvent = 'none';

  // Top / bottom wall bounce
  if (ballY - BALL_R <= 0) {
    ballY = BALL_R;
    vy = Math.abs(vy);
    event = 'wall';
  } else if (ballY + BALL_R >= HEIGHT) {
    ballY = HEIGHT - BALL_R;
    vy = -Math.abs(vy);
    event = 'wall';
  }

  // Left paddle collision
  const leftEdge = PADDLE_MARGIN + PADDLE_W;
  if (
    vx < 0 &&
    ballX - BALL_R <= leftEdge &&
    ballX + BALL_R >= PADDLE_MARGIN &&
    ballY + BALL_R >= leftY &&
    ballY - BALL_R <= leftY + PADDLE_H
  ) {
    const rel = (ballY - (leftY + PADDLE_H / 2)) / (PADDLE_H / 2);
    const clampedRel = Math.max(-1, Math.min(1, rel));
    const bounceAngle = clampedRel * 1.08; // up to ~62 deg spin deflection
    ballSpeed = Math.min(MAX_BALL_SPEED, ballSpeed + 0.25);
    vx = Math.cos(bounceAngle) * ballSpeed;
    vy = Math.sin(bounceAngle) * ballSpeed;
    ballX = leftEdge + BALL_R;
    rally += 1;
    if (rally > bestRally) bestRally = rally;
    event = 'paddle';
  }

  // Right paddle collision
  const rightEdge = WIDTH - PADDLE_MARGIN - PADDLE_W;
  if (
    vx > 0 &&
    ballX + BALL_R >= rightEdge &&
    ballX - BALL_R <= WIDTH - PADDLE_MARGIN &&
    ballY + BALL_R >= rightY &&
    ballY - BALL_R <= rightY + PADDLE_H
  ) {
    const rel = (ballY - (rightY + PADDLE_H / 2)) / (PADDLE_H / 2);
    const clampedRel = Math.max(-1, Math.min(1, rel));
    const bounceAngle = clampedRel * 1.08;
    ballSpeed = Math.min(MAX_BALL_SPEED, ballSpeed + 0.25);
    vx = -Math.cos(bounceAngle) * ballSpeed;
    vy = Math.sin(bounceAngle) * ballSpeed;
    ballX = rightEdge - BALL_R;
    rally += 1;
    if (rally > bestRally) bestRally = rally;
    event = 'paddle';
  }

  const baseSpeed = getBaseBallSpeed(config.ballSpeed);

  // Scoring
  if (ballX + BALL_R < 0) {
    rightScore += 1;
    if (rightScore >= config.winningScore) {
      return {
        state: {
          ...state,
          leftY,
          rightY,
          ballX: WIDTH / 2,
          ballY: HEIGHT / 2,
          leftScore,
          rightScore,
          rally: 0,
          bestRally,
          flashSide: 'right',
          flashTimer: 22,
          status: 'over',
          winner: 'right',
        },
        event: 'winRight',
      };
    }
    const served = serveBall(
      {
        ...state,
        leftY,
        rightY,
        leftScore,
        rightScore,
        bestRally,
        flashSide: 'right',
        flashTimer: 18,
      },
      -1,
      baseSpeed,
      rng,
    );
    return { state: served, event: 'scoreRight' };
  }

  if (ballX - BALL_R > WIDTH) {
    leftScore += 1;
    if (leftScore >= config.winningScore) {
      return {
        state: {
          ...state,
          leftY,
          rightY,
          ballX: WIDTH / 2,
          ballY: HEIGHT / 2,
          leftScore,
          rightScore,
          rally: 0,
          bestRally,
          flashSide: 'left',
          flashTimer: 22,
          status: 'over',
          winner: 'left',
        },
        event: 'winLeft',
      };
    }
    const served = serveBall(
      {
        ...state,
        leftY,
        rightY,
        leftScore,
        rightScore,
        bestRally,
        flashSide: 'left',
        flashTimer: 18,
      },
      1,
      baseSpeed,
      rng,
    );
    return { state: served, event: 'scoreLeft' };
  }

  return {
    state: {
      ...state,
      leftY,
      rightY,
      ballX,
      ballY,
      vx,
      vy,
      ballSpeed,
      leftScore,
      rightScore,
      rally,
      bestRally,
      flashSide,
      flashTimer,
    },
    event,
  };
}
