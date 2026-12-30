export const WIDTH = 520;
export const HEIGHT = 520;
export const SHIP_RADIUS = 13;
export const ROTATE_SPEED = 0.075;
export const THRUST_ACCEL = 0.16;
export const SHIP_DRAG = 0.988;
export const MAX_SHIP_SPEED = 6.2;
export const MAX_BULLETS = 6;
export const BULLET_SPEED = 7.6;
export const BULLET_TTL = 52;
export const HYPERSPACE_COOLDOWN = 90;

export type AsteroidSize = 'large' | 'medium' | 'small';

export interface Asteroid {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  size: AsteroidSize;
  angle: number;
  spin: number;
  vertices: number[]; // radial multipliers for jagged vector silhouette
}

export interface LaserBullet {
  x: number;
  y: number;
  vx: number;
  vy: number;
  ttl: number;
}

export interface Ship {
  x: number;
  y: number;
  vx: number;
  vy: number;
  angle: number; // radians, -PI/2 = facing up
  thrusting: boolean;
  invulnTimer: number;
  fireCooldown: number;
  warpCooldown: number;
}

export interface AsteroidsInput {
  left: boolean;
  right: boolean;
  thrust: boolean;
  fire: boolean;
  hyperspace: boolean;
}

export type AsteroidsEvent =
  | 'shoot'
  | 'split'
  | 'hyperspace'
  | 'shipHit'
  | 'waveClear'
  | 'gameOver';

export interface AsteroidsState {
  ship: Ship;
  asteroids: Asteroid[];
  bullets: LaserBullet[];
  nextRockId: number;
  score: number;
  lives: number;
  wave: number;
  warpFlash: number;
  status: 'ready' | 'playing' | 'paused' | 'over';
}

export function wrapCoord(value: number, max: number): number {
  let v = value % max;
  if (v < 0) v += max;
  return v;
}

export function getAsteroidRadius(size: AsteroidSize): number {
  return size === 'large' ? 36 : size === 'medium' ? 21 : 12;
}

export function getAsteroidPoints(size: AsteroidSize): number {
  return size === 'large' ? 20 : size === 'medium' ? 50 : 100;
}

export function createAsteroid(
  id: number,
  size: AsteroidSize,
  x: number,
  y: number,
  wave = 1,
  rng: () => number = Math.random,
): Asteroid {
  const radius = getAsteroidRadius(size);
  const baseSpeed = size === 'large' ? 1.15 : size === 'medium' ? 1.75 : 2.35;
  const speed = (baseSpeed + rng() * 0.75) * (1 + (wave - 1) * 0.08);
  const dir = rng() * Math.PI * 2;
  const vertexCount = size === 'large' ? 11 : size === 'medium' ? 9 : 7;
  const vertices: number[] = [];
  for (let i = 0; i < vertexCount; i++) {
    vertices.push(0.74 + rng() * 0.42);
  }
  return {
    id,
    x: wrapCoord(x, WIDTH),
    y: wrapCoord(y, HEIGHT),
    vx: Math.cos(dir) * speed,
    vy: Math.sin(dir) * speed,
    radius,
    size,
    angle: rng() * Math.PI * 2,
    spin: (rng() - 0.5) * 0.04,
    vertices,
  };
}

export function spawnWaveAsteroids(
  wave: number,
  avoidX: number,
  avoidY: number,
  startId = 1,
  rng: () => number = Math.random,
): { asteroids: Asteroid[]; nextId: number } {
  const count = Math.min(10, 3 + wave);
  const asteroids: Asteroid[] = [];
  let id = startId;
  const safeDist = 115;

  for (let i = 0; i < count; i++) {
    let x = rng() * WIDTH;
    let y = rng() * HEIGHT;
    for (let attempt = 0; attempt < 25; attempt++) {
      const dx = x - avoidX;
      const dy = y - avoidY;
      if (Math.hypot(dx, dy) >= safeDist) break;
      x = rng() * WIDTH;
      y = rng() * HEIGHT;
    }
    asteroids.push(createAsteroid(id++, 'large', x, y, wave, rng));
  }
  return { asteroids, nextId: id };
}

export function splitAsteroid(
  rock: Asteroid,
  startId: number,
  wave = 1,
  rng: () => number = Math.random,
): { pieces: Asteroid[]; nextId: number } {
  if (rock.size === 'small') {
    return { pieces: [], nextId: startId };
  }
  const nextSize: AsteroidSize = rock.size === 'large' ? 'medium' : 'small';
  const p1 = createAsteroid(startId, nextSize, rock.x + 6, rock.y - 6, wave, rng);
  const p2 = createAsteroid(startId + 1, nextSize, rock.x - 6, rock.y + 6, wave, rng);
  return { pieces: [p1, p2], nextId: startId + 2 };
}

function createInitialShip(invulnTimer = 90): Ship {
  return {
    x: WIDTH / 2,
    y: HEIGHT / 2,
    vx: 0,
    vy: 0,
    angle: -Math.PI / 2,
    thrusting: false,
    invulnTimer,
    fireCooldown: 0,
    warpCooldown: 0,
  };
}

export function createAsteroidsState(
  opts?: {
    wave?: number;
    score?: number;
    lives?: number;
    status?: AsteroidsState['status'];
  },
  rng: () => number = Math.random,
): AsteroidsState {
  const wave = opts?.wave ?? 1;
  const ship = createInitialShip(90);
  const spawned = spawnWaveAsteroids(wave, ship.x, ship.y, 1, rng);
  return {
    ship,
    asteroids: spawned.asteroids,
    bullets: [],
    nextRockId: spawned.nextId,
    score: opts?.score ?? 0,
    lives: opts?.lives ?? 3,
    wave,
    warpFlash: 0,
    status: opts?.status ?? 'ready',
  };
}

export function hyperspaceShip(
  state: AsteroidsState,
  rng: () => number = Math.random,
): AsteroidsState {
  if (state.ship.warpCooldown > 0 || state.status !== 'playing') {
    return state;
  }
  const margin = 36;
  const nx = margin + rng() * (WIDTH - margin * 2);
  const ny = margin + rng() * (HEIGHT - margin * 2);
  return {
    ...state,
    ship: {
      ...state.ship,
      x: nx,
      y: ny,
      vx: 0,
      vy: 0,
      warpCooldown: HYPERSPACE_COOLDOWN,
      invulnTimer: Math.max(state.ship.invulnTimer, 22),
    },
    warpFlash: 14,
  };
}

export function stepAsteroids(
  state: AsteroidsState,
  input: AsteroidsInput,
  rng: () => number = Math.random,
): { state: AsteroidsState; events: AsteroidsEvent[] } {
  if (state.status !== 'playing') {
    return { state, events: [] };
  }

  const events: AsteroidsEvent[] = [];
  let cur = state;

  if (input.hyperspace && cur.ship.warpCooldown === 0) {
    cur = hyperspaceShip(cur, rng);
    events.push('hyperspace');
  }

  let { ship, asteroids, bullets, nextRockId, score, lives, wave, warpFlash } = cur;
  ship = { ...ship };

  if (warpFlash > 0) warpFlash -= 1;
  if (ship.invulnTimer > 0) ship.invulnTimer -= 1;
  if (ship.fireCooldown > 0) ship.fireCooldown -= 1;
  if (ship.warpCooldown > 0) ship.warpCooldown -= 1;

  // Ship rotation & thrust
  if (input.left) ship.angle -= ROTATE_SPEED;
  if (input.right) ship.angle += ROTATE_SPEED;

  ship.thrusting = input.thrust;
  if (input.thrust) {
    ship.vx += Math.cos(ship.angle) * THRUST_ACCEL;
    ship.vy += Math.sin(ship.angle) * THRUST_ACCEL;
    const mag = Math.hypot(ship.vx, ship.vy);
    if (mag > MAX_SHIP_SPEED) {
      ship.vx = (ship.vx / mag) * MAX_SHIP_SPEED;
      ship.vy = (ship.vy / mag) * MAX_SHIP_SPEED;
    }
  } else {
    ship.vx *= SHIP_DRAG;
    ship.vy *= SHIP_DRAG;
  }

  ship.x = wrapCoord(ship.x + ship.vx, WIDTH);
  ship.y = wrapCoord(ship.y + ship.vy, HEIGHT);

  // Laser firing
  bullets = bullets.slice();
  if (input.fire && ship.fireCooldown === 0 && bullets.length < MAX_BULLETS) {
    bullets.push({
      x: wrapCoord(ship.x + Math.cos(ship.angle) * (SHIP_RADIUS + 3), WIDTH),
      y: wrapCoord(ship.y + Math.sin(ship.angle) * (SHIP_RADIUS + 3), HEIGHT),
      vx: Math.cos(ship.angle) * BULLET_SPEED + ship.vx * 0.35,
      vy: Math.sin(ship.angle) * BULLET_SPEED + ship.vy * 0.35,
      ttl: BULLET_TTL,
    });
    ship.fireCooldown = 11;
    events.push('shoot');
  }

  // Advance bullets
  bullets = bullets
    .map((b) => ({
      ...b,
      x: wrapCoord(b.x + b.vx, WIDTH),
      y: wrapCoord(b.y + b.vy, HEIGHT),
      ttl: b.ttl - 1,
    }))
    .filter((b) => b.ttl > 0);

  // Advance asteroids
  asteroids = asteroids.map((a) => ({
    ...a,
    x: wrapCoord(a.x + a.vx, WIDTH),
    y: wrapCoord(a.y + a.vy, HEIGHT),
    angle: a.angle + a.spin,
  }));

  // Bullet vs asteroid collisions
  const hitRockIds = new Set<number>();
  const spawnedPieces: Asteroid[] = [];
  const remainingBullets: LaserBullet[] = [];

  for (const b of bullets) {
    let hit = false;
    for (const a of asteroids) {
      if (hitRockIds.has(a.id)) continue;
      if (Math.hypot(b.x - a.x, b.y - a.y) <= a.radius + 3) {
        hitRockIds.add(a.id);
        score += getAsteroidPoints(a.size);
        const split = splitAsteroid(a, nextRockId, wave, rng);
        nextRockId = split.nextId;
        spawnedPieces.push(...split.pieces);
        events.push('split');
        hit = true;
        break;
      }
    }
    if (!hit) remainingBullets.push(b);
  }

  bullets = remainingBullets;
  if (hitRockIds.size > 0) {
    asteroids = asteroids.filter((a) => !hitRockIds.has(a.id)).concat(spawnedPieces);
  }

  // Ship vs asteroid collisions
  if (ship.invulnTimer === 0) {
    const collided = asteroids.some(
      (a) => Math.hypot(ship.x - a.x, ship.y - a.y) < a.radius + SHIP_RADIUS - 3,
    );
    if (collided) {
      lives -= 1;
      if (lives <= 0) {
        events.push('gameOver');
        return {
          state: {
            ...cur,
            ship,
            asteroids,
            bullets,
            nextRockId,
            score,
            lives: 0,
            warpFlash,
            status: 'over',
          },
          events,
        };
      }
      ship = createInitialShip(120);
      events.push('shipHit');
    }
  }

  // Wave cleared
  if (asteroids.length === 0) {
    const nextWave = wave + 1;
    const spawned = spawnWaveAsteroids(nextWave, ship.x, ship.y, nextRockId, rng);
    nextRockId = spawned.nextId;
    asteroids = spawned.asteroids;
    ship.invulnTimer = Math.max(ship.invulnTimer, 75);
    score += 150 * wave;
    wave = nextWave;
    events.push('waveClear');
  }

  return {
    state: {
      ...cur,
      ship,
      asteroids,
      bullets,
      nextRockId,
      score,
      lives,
      wave,
      warpFlash,
    },
    events,
  };
}
