export const WIDTH = 480;
export const HEIGHT = 560;
export const ALIEN_ROWS = 5;
export const ALIEN_COLS = 11;
export const ALIEN_W = 26;
export const ALIEN_H = 18;
export const PLAYER_W = 34;
export const PLAYER_H = 18;
export const PLAYER_Y = HEIGHT - 44;
export const PLAYER_SPEED = 4.6;
export const BUNKER_COUNT = 4;
export const BUNKER_CELL = 4;
export const BUNKER_Y = HEIGHT - 114;

export type AlienType = 'squid' | 'crab' | 'octopus';

export interface Alien {
  id: number;
  row: number;
  col: number;
  x: number;
  y: number;
  type: AlienType;
  points: number;
  alive: boolean;
}

export interface Bullet {
  x: number;
  y: number;
  vy: number;
  from: 'player' | 'alien';
}

export interface Bunker {
  x: number;
  y: number;
  cols: number;
  rows: number;
  cells: number[]; // 1 = intact, 0 = destroyed
}

export interface Ufo {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  points: number;
}

export interface InvadersInput {
  left: boolean;
  right: boolean;
  fire: boolean;
}

export type InvadersEvent =
  | 'shoot'
  | 'alienHit'
  | 'ufoHit'
  | 'ufoSpawn'
  | 'bunkerHit'
  | 'playerHit'
  | 'waveClear'
  | 'gameOver';

export interface InvadersState {
  playerX: number;
  playerCooldown: number;
  invulnTimer: number;
  aliens: Alien[];
  alienDir: 1 | -1;
  alienFrame: 0 | 1;
  marchTimer: number;
  alienFireTimer: number;
  bullets: Bullet[];
  bunkers: Bunker[];
  ufo: Ufo;
  ufoCooldown: number;
  score: number;
  lives: number;
  wave: number;
  status: 'ready' | 'playing' | 'paused' | 'over';
}

const BUNKER_TEMPLATE = [
  '00111111100',
  '01111111110',
  '11111111111',
  '11111111111',
  '11111111111',
  '11110001111',
  '11100000111',
  '11100000111',
];

const UFO_POINTS = [50, 100, 150, 300];

export function createAlienFormation(wave: number): Alien[] {
  const aliens: Alien[] = [];
  const spacingX = 36;
  const spacingY = 30;
  const totalW = (ALIEN_COLS - 1) * spacingX + ALIEN_W;
  const startX = (WIDTH - totalW) / 2;
  const startY = Math.min(130, 68 + (wave - 1) * 10);

  let id = 0;
  for (let row = 0; row < ALIEN_ROWS; row++) {
    const type: AlienType = row === 0 ? 'squid' : row <= 2 ? 'crab' : 'octopus';
    const points = type === 'squid' ? 30 : type === 'crab' ? 20 : 10;
    for (let col = 0; col < ALIEN_COLS; col++) {
      aliens.push({
        id: id++,
        row,
        col,
        x: startX + col * spacingX,
        y: startY + row * spacingY,
        type,
        points,
        alive: true,
      });
    }
  }
  return aliens;
}

export function createBunkers(): Bunker[] {
  const rows = BUNKER_TEMPLATE.length;
  const cols = BUNKER_TEMPLATE[0].length;
  const bunkerW = cols * BUNKER_CELL;
  const margin = 46;
  const span = WIDTH - margin * 2 - bunkerW;
  const step = BUNKER_COUNT > 1 ? span / (BUNKER_COUNT - 1) : 0;

  const bunkers: Bunker[] = [];
  for (let i = 0; i < BUNKER_COUNT; i++) {
    const cells: number[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        cells.push(BUNKER_TEMPLATE[r][c] === '1' ? 1 : 0);
      }
    }
    bunkers.push({
      x: Math.round(margin + i * step),
      y: BUNKER_Y,
      cols,
      rows,
      cells,
    });
  }
  return bunkers;
}

export function getMarchInterval(aliveCount: number, wave: number): number {
  const ratio = Math.max(0, Math.min(1, aliveCount / (ALIEN_ROWS * ALIEN_COLS)));
  const waveSpeedup = Math.max(0.55, 1 - (wave - 1) * 0.08);
  const frames = Math.round((4 + ratio * 34) * waveSpeedup);
  return Math.max(3, frames);
}

export function createInvadersState(opts?: {
  wave?: number;
  score?: number;
  lives?: number;
  status?: InvadersState['status'];
}): InvadersState {
  const wave = opts?.wave ?? 1;
  const aliens = createAlienFormation(wave);
  return {
    playerX: (WIDTH - PLAYER_W) / 2,
    playerCooldown: 0,
    invulnTimer: 0,
    aliens,
    alienDir: 1,
    alienFrame: 0,
    marchTimer: getMarchInterval(aliens.length, wave),
    alienFireTimer: 48,
    bullets: [],
    bunkers: createBunkers(),
    ufo: { active: false, x: -48, y: 34, vx: 2.2, points: 100 },
    ufoCooldown: 520,
    score: opts?.score ?? 0,
    lives: opts?.lives ?? 3,
    wave,
    status: opts?.status ?? 'ready',
  };
}

function erodeBunkerAt(bunker: Bunker, bx: number, by: number): { bunker: Bunker; hit: boolean } {
  const bw = bunker.cols * BUNKER_CELL;
  const bh = bunker.rows * BUNKER_CELL;
  if (bx < bunker.x || bx >= bunker.x + bw || by < bunker.y || by >= bunker.y + bh) {
    return { bunker, hit: false };
  }
  const col = Math.floor((bx - bunker.x) / BUNKER_CELL);
  const row = Math.floor((by - bunker.y) / BUNKER_CELL);
  const idx = row * bunker.cols + col;
  if (bunker.cells[idx] !== 1) {
    return { bunker, hit: false };
  }
  const nextCells = bunker.cells.slice();
  // Carve a small blast radius around the impact cell
  for (let dr = -1; dr <= 1; dr++) {
    for (let dc = -1; dc <= 1; dc++) {
      const nr = row + dr;
      const nc = col + dc;
      if (nr >= 0 && nr < bunker.rows && nc >= 0 && nc < bunker.cols) {
        if (Math.abs(dr) + Math.abs(dc) <= 1) {
          nextCells[nr * bunker.cols + nc] = 0;
        }
      }
    }
  }
  return { bunker: { ...bunker, cells: nextCells }, hit: true };
}

export function stepInvaders(
  state: InvadersState,
  input: InvadersInput,
  rng: () => number = Math.random,
): { state: InvadersState; events: InvadersEvent[] } {
  if (state.status !== 'playing') {
    return { state, events: [] };
  }

  const events: InvadersEvent[] = [];
  let {
    playerX,
    playerCooldown,
    invulnTimer,
    alienDir,
    alienFrame,
    marchTimer,
    alienFireTimer,
    ufo,
    ufoCooldown,
    score,
    lives,
    wave,
  } = state;

  let aliens = state.aliens;
  let bunkers = state.bunkers;
  let bullets = state.bullets.slice();

  // Player movement
  if (input.left && !input.right) playerX -= PLAYER_SPEED;
  else if (input.right && !input.left) playerX += PLAYER_SPEED;
  playerX = Math.max(12, Math.min(WIDTH - PLAYER_W - 12, playerX));

  if (playerCooldown > 0) playerCooldown -= 1;
  if (invulnTimer > 0) invulnTimer -= 1;

  // Player firing (max 2 active player bullets for crisp arcade feel)
  const activePlayerBullets = bullets.filter((b) => b.from === 'player').length;
  if (input.fire && playerCooldown === 0 && activePlayerBullets < 2) {
    bullets.push({
      x: playerX + PLAYER_W / 2,
      y: PLAYER_Y - 4,
      vy: -8.2,
      from: 'player',
    });
    playerCooldown = 14;
    events.push('shoot');
  }

  // UFO update & periodic spawn
  if (ufo.active) {
    const nextX = ufo.x + ufo.vx;
    if (nextX < -54 || nextX > WIDTH + 54) {
      ufo = { ...ufo, active: false };
      ufoCooldown = 600 + Math.floor(rng() * 360);
    } else {
      ufo = { ...ufo, x: nextX };
    }
  } else {
    ufoCooldown -= 1;
    if (ufoCooldown <= 0) {
      const fromLeft = rng() < 0.5;
      const pts = UFO_POINTS[Math.floor(rng() * UFO_POINTS.length)];
      ufo = {
        active: true,
        x: fromLeft ? -44 : WIDTH + 44,
        y: 34,
        vx: fromLeft ? 2.1 : -2.1,
        points: pts,
      };
      events.push('ufoSpawn');
    }
  }

  // Alien march
  const aliveAliens = aliens.filter((a) => a.alive);
  marchTimer -= 1;
  if (marchTimer <= 0 && aliveAliens.length > 0) {
    const stepX = 7 + Math.min(5, Math.floor((wave - 1) * 0.8));
    let hitEdge = false;
    for (const a of aliveAliens) {
      const nx = a.x + alienDir * stepX;
      if (nx < 12 || nx + ALIEN_W > WIDTH - 12) {
        hitEdge = true;
        break;
      }
    }

    if (hitEdge) {
      alienDir = alienDir === 1 ? -1 : 1;
      aliens = aliens.map((a) => (a.alive ? { ...a, y: a.y + 16 } : a));
    } else {
      aliens = aliens.map((a) => (a.alive ? { ...a, x: a.x + alienDir * stepX } : a));
    }

    alienFrame = alienFrame === 0 ? 1 : 0;
    marchTimer = getMarchInterval(aliveAliens.length, wave);

    // Erode bunkers if aliens descend into them
    let bunkerChanged = false;
    const nextBunkers = bunkers.map((b) => {
      let cur = b;
      for (const a of aliens) {
        if (!a.alive) continue;
        if (
          a.x + ALIEN_W > cur.x &&
          a.x < cur.x + cur.cols * BUNKER_CELL &&
          a.y + ALIEN_H > cur.y &&
          a.y < cur.y + cur.rows * BUNKER_CELL
        ) {
          const cells = cur.cells.slice();
          for (let r = 0; r < cur.rows; r++) {
            const cy = cur.y + r * BUNKER_CELL;
            if (cy >= a.y && cy <= a.y + ALIEN_H) {
              for (let c = 0; c < cur.cols; c++) {
                const cx = cur.x + c * BUNKER_CELL;
                if (cx >= a.x && cx <= a.x + ALIEN_W) {
                  cells[r * cur.cols + c] = 0;
                }
              }
            }
          }
          cur = { ...cur, cells };
          bunkerChanged = true;
        }
      }
      return cur;
    });
    if (bunkerChanged) bunkers = nextBunkers;
  }

  // Alien shooting from bottom-most alien in random column
  alienFireTimer -= 1;
  if (alienFireTimer <= 0 && aliveAliens.length > 0) {
    const bottomByCol = new Map<number, Alien>();
    for (const a of aliens) {
      if (!a.alive) continue;
      const prev = bottomByCol.get(a.col);
      if (!prev || a.row > prev.row) bottomByCol.set(a.col, a);
    }
    const shooters = Array.from(bottomByCol.values());
    if (shooters.length > 0) {
      const shooter = shooters[Math.floor(rng() * shooters.length)];
      bullets.push({
        x: shooter.x + ALIEN_W / 2,
        y: shooter.y + ALIEN_H + 2,
        vy: Math.min(6.4, 3.6 + wave * 0.28),
        from: 'alien',
      });
    }
    const minCadence = Math.max(16, 44 - wave * 4);
    alienFireTimer = minCadence + Math.floor(rng() * 34);
  }

  // Move bullets and resolve collisions
  const survivingBullets: Bullet[] = [];
  for (const b of bullets) {
    const nb: Bullet = { ...b, y: b.y + b.vy };
    if (nb.y < 8 || nb.y > HEIGHT - 8) continue;

    // Check bunker collision
    let hitBunker = false;
    for (let i = 0; i < bunkers.length; i++) {
      const res = erodeBunkerAt(bunkers[i], nb.x, nb.y);
      if (res.hit) {
        bunkers = bunkers.map((bk, idx) => (idx === i ? res.bunker : bk));
        hitBunker = true;
        events.push('bunkerHit');
        break;
      }
    }
    if (hitBunker) continue;

    if (nb.from === 'player') {
      // Check UFO hit
      if (
        ufo.active &&
        nb.x >= ufo.x - 2 &&
        nb.x <= ufo.x + 42 &&
        nb.y >= ufo.y &&
        nb.y <= ufo.y + 18
      ) {
        score += ufo.points;
        ufo = { ...ufo, active: false };
        ufoCooldown = 640 + Math.floor(rng() * 300);
        events.push('ufoHit');
        continue;
      }

      // Check alien hit
      let hitAlienId = -1;
      for (const a of aliens) {
        if (!a.alive) continue;
        if (nb.x >= a.x - 2 && nb.x <= a.x + ALIEN_W + 2 && nb.y >= a.y && nb.y <= a.y + ALIEN_H) {
          hitAlienId = a.id;
          score += a.points;
          break;
        }
      }
      if (hitAlienId !== -1) {
        aliens = aliens.map((a) => (a.id === hitAlienId ? { ...a, alive: false } : a));
        events.push('alienHit');
        continue;
      }
    } else {
      // Alien bullet hitting player
      if (
        invulnTimer === 0 &&
        nb.x >= playerX &&
        nb.x <= playerX + PLAYER_W &&
        nb.y >= PLAYER_Y &&
        nb.y <= PLAYER_Y + PLAYER_H
      ) {
        lives -= 1;
        invulnTimer = 85;
        if (lives <= 0) {
          events.push('gameOver');
          return {
            state: {
              ...state,
              playerX,
              lives: 0,
              aliens,
              bunkers,
              bullets: [],
              ufo,
              score,
              status: 'over',
            },
            events,
          };
        }
        events.push('playerHit');
        continue;
      }
    }

    survivingBullets.push(nb);
  }
  bullets = survivingBullets;

  // Check if any alive alien reached player row
  const remainingAliens = aliens.filter((a) => a.alive);
  if (remainingAliens.some((a) => a.y + ALIEN_H >= PLAYER_Y)) {
    events.push('gameOver');
    return {
      state: {
        ...state,
        playerX,
        aliens,
        bunkers,
        bullets,
        ufo,
        score,
        lives: 0,
        status: 'over',
      },
      events,
    };
  }

  // Wave cleared!
  if (remainingAliens.length === 0) {
    const nextWave = wave + 1;
    const nextAliens = createAlienFormation(nextWave);
    events.push('waveClear');
    return {
      state: {
        playerX: (WIDTH - PLAYER_W) / 2,
        playerCooldown: 0,
        invulnTimer: 45,
        aliens: nextAliens,
        alienDir: 1,
        alienFrame: 0,
        marchTimer: getMarchInterval(nextAliens.length, nextWave),
        alienFireTimer: 42,
        bullets: [],
        bunkers: createBunkers(),
        ufo: { active: false, x: -48, y: 34, vx: 2.2, points: 100 },
        ufoCooldown: 520,
        score: score + 100 * wave,
        lives: Math.min(5, lives + (nextWave % 3 === 0 ? 1 : 0)),
        wave: nextWave,
        status: 'playing',
      },
      events,
    };
  }

  return {
    state: {
      ...state,
      playerX,
      playerCooldown,
      invulnTimer,
      aliens,
      alienDir,
      alienFrame,
      marchTimer,
      alienFireTimer,
      bullets,
      bunkers,
      ufo,
      ufoCooldown,
      score,
      lives,
      wave,
    },
    events,
  };
}
