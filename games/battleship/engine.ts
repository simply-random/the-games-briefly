export const BOARD_SIZE = 10;

export type ShipId = 'carrier' | 'battleship' | 'cruiser' | 'submarine' | 'destroyer';
export type Orientation = 'H' | 'V';
export type BattleshipDifficulty = 'easy' | 'medium' | 'hard';
export type ShotCell = 'unknown' | 'miss' | 'hit' | 'sunk';
export type BattleshipPhase = 'setup' | 'battle' | 'over';
export type ShotResult = 'invalid' | 'miss' | 'hit' | 'sunk';

export interface ShipSpec {
  id: ShipId;
  name: string;
  length: number;
}

export const FLEET_SPECS: readonly ShipSpec[] = [
  { id: 'carrier', name: 'Carrier', length: 5 },
  { id: 'battleship', name: 'Battleship', length: 4 },
  { id: 'cruiser', name: 'Cruiser', length: 3 },
  { id: 'submarine', name: 'Submarine', length: 3 },
  { id: 'destroyer', name: 'Destroyer', length: 2 },
];

export interface PlacedShip {
  id: ShipId;
  name: string;
  length: number;
  row: number;
  col: number;
  orientation: Orientation;
  hits: number;
}

export interface FleetBoard {
  grid: (ShipId | null)[][];
  shots: ShotCell[][];
  ships: PlacedShip[];
}

export interface BattleshipState {
  phase: BattleshipPhase;
  difficulty: BattleshipDifficulty;
  player: FleetBoard;
  enemy: FleetBoard;
  turn: 'player' | 'enemy';
  winner: 'player' | 'enemy' | null;
  playerShots: number;
  playerHits: number;
  enemyShots: number;
  lastMessage: string;
}

export function createEmptyBoard(): FleetBoard {
  const grid: (ShipId | null)[][] = Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => null),
  );
  const shots: ShotCell[][] = Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => 'unknown'),
  );
  return { grid, shots, ships: [] };
}

export function getShipCells(
  row: number,
  col: number,
  length: number,
  orientation: Orientation,
): [number, number][] {
  const cells: [number, number][] = [];
  for (let i = 0; i < length; i++) {
    const r = orientation === 'V' ? row + i : row;
    const c = orientation === 'H' ? col + i : col;
    cells.push([r, c]);
  }
  return cells;
}

export function inBounds(row: number, col: number): boolean {
  return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
}

export function canPlaceShip(
  board: FleetBoard,
  shipId: ShipId,
  row: number,
  col: number,
  length: number,
  orientation: Orientation,
): boolean {
  const cells = getShipCells(row, col, length, orientation);
  for (const [r, c] of cells) {
    if (!inBounds(r, c)) return false;
    const existing = board.grid[r][c];
    if (existing !== null && existing !== shipId) return false;
  }
  return true;
}

export function removeShip(board: FleetBoard, shipId: ShipId): FleetBoard {
  const grid = board.grid.map((r) => r.map((cell) => (cell === shipId ? null : cell)));
  const ships = board.ships.filter((s) => s.id !== shipId);
  return {
    grid,
    shots: board.shots.map((r) => [...r]),
    ships,
  };
}

export function placeShip(
  board: FleetBoard,
  spec: ShipSpec,
  row: number,
  col: number,
  orientation: Orientation,
): FleetBoard | null {
  if (!canPlaceShip(board, spec.id, row, col, spec.length, orientation)) {
    return null;
  }
  const cleaned = removeShip(board, spec.id);
  const cells = getShipCells(row, col, spec.length, orientation);
  for (const [r, c] of cells) {
    cleaned.grid[r][c] = spec.id;
  }
  const placed: PlacedShip = {
    id: spec.id,
    name: spec.name,
    length: spec.length,
    row,
    col,
    orientation,
    hits: 0,
  };
  return {
    grid: cleaned.grid,
    shots: cleaned.shots,
    ships: [...cleaned.ships, placed],
  };
}

export function randomizeFleet(rng: () => number = Math.random): FleetBoard {
  let board = createEmptyBoard();
  for (const spec of FLEET_SPECS) {
    let placed: FleetBoard | null = null;
    for (let attempt = 0; attempt < 250 && !placed; attempt++) {
      const orientation: Orientation = rng() < 0.5 ? 'H' : 'V';
      const maxRow = orientation === 'V' ? BOARD_SIZE - spec.length : BOARD_SIZE - 1;
      const maxCol = orientation === 'H' ? BOARD_SIZE - spec.length : BOARD_SIZE - 1;
      const row = Math.floor(rng() * (maxRow + 1));
      const col = Math.floor(rng() * (maxCol + 1));
      placed = placeShip(board, spec, row, col, orientation);
    }
    if (!placed) {
      // Deterministic fallback scan
      outer: for (let r = 0; r < BOARD_SIZE; r++) {
        for (let c = 0; c < BOARD_SIZE; c++) {
          for (const orientation of ['H', 'V'] as const) {
            placed = placeShip(board, spec, r, c, orientation);
            if (placed) break outer;
          }
        }
      }
    }
    if (placed) board = placed;
  }
  return board;
}

export function isFleetComplete(board: FleetBoard): boolean {
  return FLEET_SPECS.every((spec) => board.ships.some((s) => s.id === spec.id));
}

export function isFleetSunk(board: FleetBoard): boolean {
  return board.ships.length > 0 && board.ships.every((s) => s.hits >= s.length);
}

export function fireShot(
  board: FleetBoard,
  row: number,
  col: number,
): { board: FleetBoard; result: ShotResult; sunkShip?: PlacedShip } {
  if (!inBounds(row, col) || board.shots[row][col] !== 'unknown') {
    return { board, result: 'invalid' };
  }

  const nextShots = board.shots.map((r) => [...r]);
  const hitShipId = board.grid[row][col];

  if (!hitShipId) {
    nextShots[row][col] = 'miss';
    return {
      board: { grid: board.grid, shots: nextShots, ships: board.ships },
      result: 'miss',
    };
  }

  let sunkShip: PlacedShip | undefined;
  const nextShips = board.ships.map((ship) => {
    if (ship.id !== hitShipId) return ship;
    const updated = { ...ship, hits: ship.hits + 1 };
    if (updated.hits >= updated.length) {
      sunkShip = updated;
    }
    return updated;
  });

  if (sunkShip) {
    for (const [r, c] of getShipCells(
      sunkShip.row,
      sunkShip.col,
      sunkShip.length,
      sunkShip.orientation,
    )) {
      nextShots[r][c] = 'sunk';
    }
    return {
      board: { grid: board.grid, shots: nextShots, ships: nextShips },
      result: 'sunk',
      sunkShip,
    };
  }

  nextShots[row][col] = 'hit';
  return {
    board: { grid: board.grid, shots: nextShots, ships: nextShips },
    result: 'hit',
  };
}

export function createBattleshipState(
  difficulty: BattleshipDifficulty = 'medium',
  rng: () => number = Math.random,
): BattleshipState {
  return {
    phase: 'setup',
    difficulty,
    player: createEmptyBoard(),
    enemy: randomizeFleet(rng),
    turn: 'player',
    winner: null,
    playerShots: 0,
    playerHits: 0,
    enemyShots: 0,
    lastMessage: 'Place your 5 ships or tap Auto-Place to deploy.',
  };
}

export function startBattle(state: BattleshipState): BattleshipState {
  if (state.phase !== 'setup' || !isFleetComplete(state.player)) {
    return state;
  }
  return {
    ...state,
    phase: 'battle',
    turn: 'player',
    lastMessage: 'Battle stations! Tap a coordinate in Enemy Waters to fire.',
  };
}

function coordLabel(row: number, col: number): string {
  return `${String.fromCharCode(65 + row)}${col + 1}`;
}

export function applyPlayerShot(
  state: BattleshipState,
  row: number,
  col: number,
): { state: BattleshipState; result: ShotResult; sunkShip?: PlacedShip } {
  if (state.phase !== 'battle' || state.turn !== 'player') {
    return { state, result: 'invalid' };
  }

  const fired = fireShot(state.enemy, row, col);
  if (fired.result === 'invalid') {
    return { state, result: 'invalid' };
  }

  const won = isFleetSunk(fired.board);
  const pos = coordLabel(row, col);
  const lastMessage = won
    ? `Direct hit at ${pos}! You sank their ${fired.sunkShip?.name} — Victory!`
    : fired.result === 'sunk'
      ? `Direct hit at ${pos}! Enemy ${fired.sunkShip?.name} sunk!`
      : fired.result === 'hit'
        ? `Hit at ${pos}!`
        : `Splash at ${pos} — miss.`;

  return {
    state: {
      ...state,
      enemy: fired.board,
      phase: won ? 'over' : 'battle',
      turn: won ? 'player' : 'enemy',
      winner: won ? 'player' : null,
      playerShots: state.playerShots + 1,
      playerHits: state.playerHits + (fired.result === 'miss' ? 0 : 1),
      lastMessage,
    },
    result: fired.result,
    sunkShip: fired.sunkShip,
  };
}

function getUnknownCells(board: FleetBoard): [number, number][] {
  const cells: [number, number][] = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board.shots[r][c] === 'unknown') {
        cells.push([r, c]);
      }
    }
  }
  return cells;
}

function getUnsunkHits(board: FleetBoard): [number, number][] {
  const hits: [number, number][] = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      if (board.shots[r][c] === 'hit') {
        hits.push([r, c]);
      }
    }
  }
  return hits;
}

const ORTHO_DIRS: readonly [number, number][] = [
  [-1, 0],
  [1, 0],
  [0, -1],
  [0, 1],
];

export function chooseAIShot(
  playerBoard: FleetBoard,
  difficulty: BattleshipDifficulty,
  rng: () => number = Math.random,
): [number, number] | null {
  const unknowns = getUnknownCells(playerBoard);
  if (unknowns.length === 0) return null;

  if (difficulty === 'easy') {
    return unknowns[Math.floor(rng() * unknowns.length)];
  }

  const hits = getUnsunkHits(playerBoard);

  if (difficulty === 'medium') {
    if (hits.length > 0) {
      // Prioritize collinear continuations when 2+ hits share a row or column
      const prioritized: [number, number][] = [];
      const fallback: [number, number][] = [];
      const hitSet = new Set(hits.map(([r, c]) => `${r},${c}`));

      for (const [hr, hc] of hits) {
        const horizAligned = hitSet.has(`${hr},${hc - 1}`) || hitSet.has(`${hr},${hc + 1}`);
        const vertAligned = hitSet.has(`${hr - 1},${hc}`) || hitSet.has(`${hr + 1},${hc}`);

        for (const [dr, dc] of ORTHO_DIRS) {
          const nr = hr + dr;
          const nc = hc + dc;
          if (!inBounds(nr, nc) || playerBoard.shots[nr][nc] !== 'unknown') continue;
          const isAligned = (dr === 0 && horizAligned) || (dc === 0 && vertAligned);
          if (isAligned) prioritized.push([nr, nc]);
          else fallback.push([nr, nc]);
        }
      }

      const pool = prioritized.length > 0 ? prioritized : fallback;
      if (pool.length > 0) {
        return pool[Math.floor(rng() * pool.length)];
      }
    }

    // Hunt with checkerboard parity
    const parity = unknowns.filter(([r, c]) => (r + c) % 2 === 0);
    const huntPool = parity.length > 0 ? parity : unknowns;
    return huntPool[Math.floor(rng() * huntPool.length)];
  }

  // Hard: probability density map over remaining unsunk ship lengths
  const remainingLengths = playerBoard.ships
    .filter((s) => s.hits < s.length)
    .map((s) => s.length);
  const lengths = remainingLengths.length > 0 ? remainingLengths : [2];

  const scores: number[][] = Array.from({ length: BOARD_SIZE }, () =>
    Array.from({ length: BOARD_SIZE }, () => 0),
  );

  for (const len of lengths) {
    for (const orientation of ['H', 'V'] as const) {
      const maxR = orientation === 'V' ? BOARD_SIZE - len : BOARD_SIZE - 1;
      const maxC = orientation === 'H' ? BOARD_SIZE - len : BOARD_SIZE - 1;
      for (let r = 0; r <= maxR; r++) {
        for (let c = 0; c <= maxC; c++) {
          const cells = getShipCells(r, c, len, orientation);
          let valid = true;
          let hitOverlap = 0;
          for (const [cr, cc] of cells) {
            const cellShot = playerBoard.shots[cr][cc];
            if (cellShot === 'miss' || cellShot === 'sunk') {
              valid = false;
              break;
            }
            if (cellShot === 'hit') hitOverlap++;
          }
          if (!valid) continue;
          // In target mode, weight placements passing through existing hits heavily
          const weight = hits.length > 0 ? (hitOverlap > 0 ? 1 + hitOverlap * 24 : 0) : 1;
          if (weight === 0) continue;
          for (const [cr, cc] of cells) {
            if (playerBoard.shots[cr][cc] === 'unknown') {
              scores[cr][cc] += weight;
            }
          }
        }
      }
    }
  }

  let bestScore = -1;
  let bestCells: [number, number][] = [];
  for (const [r, c] of unknowns) {
    const sc = scores[r][c] + (hits.length === 0 && (r + c) % 2 === 0 ? 0.25 : 0);
    if (sc > bestScore) {
      bestScore = sc;
      bestCells = [[r, c]];
    } else if (sc === bestScore) {
      bestCells.push([r, c]);
    }
  }

  return bestCells[Math.floor(rng() * bestCells.length)];
}

export function applyEnemyShot(
  state: BattleshipState,
  rng: () => number = Math.random,
): {
  state: BattleshipState;
  coord: [number, number] | null;
  result: ShotResult;
  sunkShip?: PlacedShip;
} {
  if (state.phase !== 'battle' || state.turn !== 'enemy') {
    return { state, coord: null, result: 'invalid' };
  }

  const coord = chooseAIShot(state.player, state.difficulty, rng);
  if (!coord) {
    return { state, coord: null, result: 'invalid' };
  }

  const [row, col] = coord;
  const fired = fireShot(state.player, row, col);
  const lost = isFleetSunk(fired.board);
  const pos = coordLabel(row, col);
  const lastMessage = lost
    ? `Enemy sank your ${fired.sunkShip?.name} at ${pos}. Fleet lost!`
    : fired.result === 'sunk'
      ? `Enemy fired at ${pos} and sank your ${fired.sunkShip?.name}!`
      : fired.result === 'hit'
        ? `Enemy hit your fleet at ${pos}!`
        : `Enemy fired at ${pos} — miss! Your turn.`;

  return {
    state: {
      ...state,
      player: fired.board,
      phase: lost ? 'over' : 'battle',
      turn: lost ? 'enemy' : 'player',
      winner: lost ? 'enemy' : null,
      enemyShots: state.enemyShots + 1,
      lastMessage,
    },
    coord,
    result: fired.result,
    sunkShip: fired.sunkShip,
  };
}
