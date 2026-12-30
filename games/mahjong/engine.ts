export type MahjongLayout = 'turtle' | 'pyramid' | 'arena';

export type TileSuit =
  | 'dots'
  | 'bamboo'
  | 'chars'
  | 'wind'
  | 'dragon'
  | 'flower'
  | 'season';

export interface TilePos {
  x: number;
  y: number;
  z: number;
}

export interface TileFace {
  suit: TileSuit;
  rank: number;
  matchKey: string;
  symbol: string;
  label: string;
  sublabel: string;
}

export interface MahjongTile extends TilePos {
  id: number;
  face: TileFace;
  removed: boolean;
}

export interface MahjongState {
  layout: MahjongLayout;
  tiles: MahjongTile[];
  history: [number, number][];
  moves: number;
  shuffles: number;
  won: boolean;
  deadlocked: boolean;
}

function shuffleInPlace<T>(arr: T[], rng: () => number): T[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function getLayoutPositions(layout: MahjongLayout): TilePos[] {
  const pos: TilePos[] = [];

  if (layout === 'turtle') {
    // Layer 0 (87 tiles)
    const addRow = (y: number, xs: number[]) => {
      for (const x of xs) pos.push({ x, y, z: 0 });
    };
    const row12 = [2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 22, 24];
    const row10 = [4, 6, 8, 10, 12, 14, 16, 18, 20, 22];
    const row8 = [6, 8, 10, 12, 14, 16, 18, 20];

    addRow(0, row12);
    addRow(2, row8);
    addRow(4, row10);
    addRow(6, row12);
    addRow(8, row12);
    addRow(10, row10);
    addRow(12, row8);
    addRow(14, row12);
    // Left and right wings
    pos.push({ x: 0, y: 7, z: 0 });
    pos.push({ x: 26, y: 7, z: 0 });
    pos.push({ x: 28, y: 7, z: 0 });

    // Layer 1: 6x6 (36 tiles)
    for (let y = 2; y <= 12; y += 2) {
      for (let x = 8; x <= 18; x += 2) {
        pos.push({ x, y, z: 1 });
      }
    }
    // Layer 2: 4x4 (16 tiles)
    for (let y = 4; y <= 10; y += 2) {
      for (let x = 10; x <= 16; x += 2) {
        pos.push({ x, y, z: 2 });
      }
    }
    // Layer 3: 2x2 (4 tiles)
    for (let y = 6; y <= 8; y += 2) {
      for (let x = 12; x <= 14; x += 2) {
        pos.push({ x, y, z: 3 });
      }
    }
    // Layer 4: cap (1 tile) -> Total 144 tiles
    pos.push({ x: 13, y: 7, z: 4 });
    return pos;
  }

  if (layout === 'pyramid') {
    // Layer 0: 8x6 (48 tiles)
    for (let y = 0; y <= 10; y += 2) {
      for (let x = 0; x <= 14; x += 2) {
        pos.push({ x, y, z: 0 });
      }
    }
    // Layer 1: 6x4 (24 tiles)
    for (let y = 2; y <= 8; y += 2) {
      for (let x = 2; x <= 12; x += 2) {
        pos.push({ x, y, z: 1 });
      }
    }
    // Layer 2: 4x3 (12 tiles)
    for (let y = 3; y <= 7; y += 2) {
      for (let x = 4; x <= 10; x += 2) {
        pos.push({ x, y, z: 2 });
      }
    }
    // Layer 3: 3x2 (6 tiles)
    for (let y = 4; y <= 6; y += 2) {
      for (let x = 5; x <= 9; x += 2) {
        pos.push({ x, y, z: 3 });
      }
    }
    // Layer 4: 2x1 (2 tiles) -> Total 92 tiles
    pos.push({ x: 6, y: 5, z: 4 });
    pos.push({ x: 8, y: 5, z: 4 });
    return pos;
  }

  // Arena: open courtyard with terraced walls (96 tiles)
  // Layer 0: 10x6 minus inner 4x2 court (52 tiles)
  for (let y = 0; y <= 10; y += 2) {
    for (let x = 0; x <= 18; x += 2) {
      const inCourt = x >= 6 && x <= 12 && y >= 4 && y <= 6;
      if (!inCourt) {
        pos.push({ x, y, z: 0 });
      }
    }
  }
  // Layer 1: perimeter ring of 10x6 (28 tiles)
  for (let y = 0; y <= 10; y += 2) {
    for (let x = 0; x <= 18; x += 2) {
      const isEdge = x === 0 || x === 18 || y === 0 || y === 10;
      if (isEdge) {
        pos.push({ x, y, z: 1 });
      }
    }
  }
  // Layer 2: corner & mid-wall battlements (16 tiles) -> Total 96 tiles
  for (const x of [0, 2, 8, 10, 16, 18]) {
    pos.push({ x, y: 0, z: 2 });
    pos.push({ x, y: 10, z: 2 });
  }
  for (const y of [4, 6]) {
    pos.push({ x: 0, y, z: 2 });
    pos.push({ x: 18, y, z: 2 });
  }
  return pos;
}

const CHAR_NUMS = ['一', '二', '三', '四', '五', '六', '七', '八', '九'];
const DOT_SYMS = ['🀙', '🀚', '🀛', '🀜', '🀝', '🀞', '🀟', '🀠', '🀡'];
const BAM_SYMS = ['🀐', '🀑', '🀒', '🀓', '🀔', '🀕', '🀖', '🀗', '🀘'];
const CHR_SYMS = ['🀇', '🀈', '🀉', '🀊', '🀋', '🀌', '🀍', '🀎', '🀏'];

function buildFullPairPool(): [TileFace, TileFace][] {
  const pairs: [TileFace, TileFace][] = [];

  for (let r = 1; r <= 9; r++) {
    const dotFace: TileFace = {
      suit: 'dots',
      rank: r,
      matchKey: `dots-${r}`,
      symbol: DOT_SYMS[r - 1],
      label: `${r} Dots`,
      sublabel: String(r),
    };
    pairs.push([dotFace, dotFace], [dotFace, dotFace]);

    const bamFace: TileFace = {
      suit: 'bamboo',
      rank: r,
      matchKey: `bamboo-${r}`,
      symbol: BAM_SYMS[r - 1],
      label: `${r} Bamboo`,
      sublabel: String(r),
    };
    pairs.push([bamFace, bamFace], [bamFace, bamFace]);

    const charFace: TileFace = {
      suit: 'chars',
      rank: r,
      matchKey: `chars-${r}`,
      symbol: CHR_SYMS[r - 1],
      label: `${r} Characters`,
      sublabel: CHAR_NUMS[r - 1],
    };
    pairs.push([charFace, charFace], [charFace, charFace]);
  }

  const winds: Array<{ rank: number; key: string; sym: string; name: string; sub: string }> = [
    { rank: 1, key: 'wind-e', sym: '東', name: 'East Wind', sub: 'E' },
    { rank: 2, key: 'wind-s', sym: '南', name: 'South Wind', sub: 'S' },
    { rank: 3, key: 'wind-w', sym: '西', name: 'West Wind', sub: 'W' },
    { rank: 4, key: 'wind-n', sym: '北', name: 'North Wind', sub: 'N' },
  ];
  for (const w of winds) {
    const face: TileFace = {
      suit: 'wind',
      rank: w.rank,
      matchKey: w.key,
      symbol: w.sym,
      label: w.name,
      sublabel: w.sub,
    };
    pairs.push([face, face], [face, face]);
  }

  const dragons: Array<{ rank: number; key: string; sym: string; name: string; sub: string }> = [
    { rank: 1, key: 'dragon-r', sym: '中', name: 'Red Dragon', sub: 'R' },
    { rank: 2, key: 'dragon-g', sym: '發', name: 'Green Dragon', sub: 'G' },
    { rank: 3, key: 'dragon-w', sym: '白', name: 'White Dragon', sub: 'W' },
  ];
  for (const d of dragons) {
    const face: TileFace = {
      suit: 'dragon',
      rank: d.rank,
      matchKey: d.key,
      symbol: d.sym,
      label: d.name,
      sublabel: d.sub,
    };
    pairs.push([face, face], [face, face]);
  }

  // Flowers (any flower matches any flower)
  const flowers: TileFace[] = [
    { suit: 'flower', rank: 1, matchKey: 'flower', symbol: '梅', label: 'Plum Blossom', sublabel: 'F1' },
    { suit: 'flower', rank: 2, matchKey: 'flower', symbol: '蘭', label: 'Orchid', sublabel: 'F2' },
    { suit: 'flower', rank: 3, matchKey: 'flower', symbol: '菊', label: 'Chrysanthemum', sublabel: 'F3' },
    { suit: 'flower', rank: 4, matchKey: 'flower', symbol: '竹', label: 'Bamboo Flower', sublabel: 'F4' },
  ];
  pairs.push([flowers[0], flowers[1]], [flowers[2], flowers[3]]);

  // Seasons (any season matches any season)
  const seasons: TileFace[] = [
    { suit: 'season', rank: 1, matchKey: 'season', symbol: '春', label: 'Spring', sublabel: 'S1' },
    { suit: 'season', rank: 2, matchKey: 'season', symbol: '夏', label: 'Summer', sublabel: 'S2' },
    { suit: 'season', rank: 3, matchKey: 'season', symbol: '秋', label: 'Autumn', sublabel: 'S3' },
    { suit: 'season', rank: 4, matchKey: 'season', symbol: '冬', label: 'Winter', sublabel: 'S4' },
  ];
  pairs.push([seasons[0], seasons[1]], [seasons[2], seasons[3]]);

  return pairs;
}

function isPosFree(positions: readonly TilePos[], active: readonly boolean[], idx: number): boolean {
  if (!active[idx]) return false;
  const p = positions[idx];
  let blockedLeft = false;
  let blockedRight = false;

  for (let i = 0; i < positions.length; i++) {
    if (i === idx || !active[i]) continue;
    const o = positions[i];
    if (o.z > p.z && Math.abs(o.x - p.x) < 2 && Math.abs(o.y - p.y) < 2) {
      return false;
    }
    if (o.z === p.z && Math.abs(o.y - p.y) < 2) {
      if (o.x === p.x - 2) blockedLeft = true;
      else if (o.x === p.x + 2) blockedRight = true;
    }
  }
  return !blockedLeft || !blockedRight;
}

function assignSolvablePairs(
  positions: readonly TilePos[],
  pairs: readonly [TileFace, TileFace][],
  rng: () => number,
): TileFace[] {
  const n = positions.length;

  for (let attempt = 0; attempt < 30; attempt++) {
    const active = new Array<boolean>(n).fill(true);
    const assigned = new Array<TileFace | null>(n).fill(null);
    const shuffledPairs = shuffleInPlace([...pairs], rng);
    let ok = true;

    for (let p = 0; p < shuffledPairs.length; p++) {
      const freeIndices: number[] = [];
      for (let i = 0; i < n; i++) {
        if (isPosFree(positions, active, i)) {
          freeIndices.push(i);
        }
      }
      if (freeIndices.length < 2) {
        ok = false;
        break;
      }
      shuffleInPlace(freeIndices, rng);
      const a = freeIndices[0];
      const b = freeIndices[1];
      const [faceA, faceB] = shuffledPairs[p];
      assigned[a] = faceA;
      assigned[b] = faceB;
      active[a] = false;
      active[b] = false;
    }

    if (ok && assigned.every((f) => f !== null)) {
      return assigned as TileFace[];
    }
  }

  // Fallback: flat random shuffle
  const flat: TileFace[] = [];
  for (const [a, b] of pairs) {
    flat.push(a, b);
  }
  return shuffleInPlace(flat, rng);
}

export function isTileFree(tiles: readonly MahjongTile[], tileId: number): boolean {
  const tile = tiles.find((t) => t.id === tileId);
  if (!tile || tile.removed) return false;

  let blockedLeft = false;
  let blockedRight = false;

  for (const other of tiles) {
    if (other.id === tile.id || other.removed) continue;
    if (other.z > tile.z && Math.abs(other.x - tile.x) < 2 && Math.abs(other.y - tile.y) < 2) {
      return false;
    }
    if (other.z === tile.z && Math.abs(other.y - tile.y) < 2) {
      if (other.x === tile.x - 2) blockedLeft = true;
      else if (other.x === tile.x + 2) blockedRight = true;
    }
  }
  return !blockedLeft || !blockedRight;
}

export function getFreeTileIds(tiles: readonly MahjongTile[]): number[] {
  const free: number[] = [];
  for (const t of tiles) {
    if (!t.removed && isTileFree(tiles, t.id)) {
      free.push(t.id);
    }
  }
  return free;
}

export function tilesMatch(a: MahjongTile, b: MahjongTile): boolean {
  return a.id !== b.id && !a.removed && !b.removed && a.face.matchKey === b.face.matchKey;
}

export function getAvailableMoves(tiles: readonly MahjongTile[]): [number, number][] {
  const freeTiles = tiles.filter((t) => !t.removed && isTileFree(tiles, t.id));
  const moves: [number, number][] = [];
  for (let i = 0; i < freeTiles.length; i++) {
    for (let j = i + 1; j < freeTiles.length; j++) {
      if (tilesMatch(freeTiles[i], freeTiles[j])) {
        moves.push([freeTiles[i].id, freeTiles[j].id]);
      }
    }
  }
  return moves;
}

export function createMahjongState(
  layout: MahjongLayout = 'turtle',
  rng: () => number = Math.random,
): MahjongState {
  const positions = getLayoutPositions(layout);
  const pairCount = Math.floor(positions.length / 2);
  const pool = shuffleInPlace(buildFullPairPool(), rng).slice(0, pairCount);
  const faces = assignSolvablePairs(positions, pool, rng);

  const tiles: MahjongTile[] = positions.map((p, idx) => ({
    id: idx,
    x: p.x,
    y: p.y,
    z: p.z,
    face: faces[idx],
    removed: false,
  }));

  const available = getAvailableMoves(tiles);
  return {
    layout,
    tiles,
    history: [],
    moves: 0,
    shuffles: 0,
    won: false,
    deadlocked: tiles.length > 0 && available.length === 0,
  };
}

export function removePair(state: MahjongState, idA: number, idB: number): MahjongState {
  if (state.won || idA === idB) return state;
  const tileA = state.tiles.find((t) => t.id === idA);
  const tileB = state.tiles.find((t) => t.id === idB);
  if (!tileA || !tileB || !tilesMatch(tileA, tileB)) return state;
  if (!isTileFree(state.tiles, idA) || !isTileFree(state.tiles, idB)) return state;

  const nextTiles = state.tiles.map((t) =>
    t.id === idA || t.id === idB ? { ...t, removed: true } : t,
  );
  const remaining = nextTiles.some((t) => !t.removed);
  const won = !remaining;
  const deadlocked = !won && getAvailableMoves(nextTiles).length === 0;

  return {
    ...state,
    tiles: nextTiles,
    history: [...state.history, [idA, idB]],
    moves: state.moves + 1,
    won,
    deadlocked,
  };
}

export function undoMahjongMove(state: MahjongState): MahjongState {
  if (state.history.length === 0) return state;
  const [idA, idB] = state.history[state.history.length - 1];
  const nextTiles = state.tiles.map((t) =>
    t.id === idA || t.id === idB ? { ...t, removed: false } : t,
  );
  return {
    ...state,
    tiles: nextTiles,
    history: state.history.slice(0, -1),
    won: false,
    deadlocked: getAvailableMoves(nextTiles).length === 0,
  };
}

export function shuffleRemaining(
  state: MahjongState,
  rng: () => number = Math.random,
): MahjongState {
  if (state.won) return state;
  const activeTiles = state.tiles.filter((t) => !t.removed);
  if (activeTiles.length < 2) return state;

  // Group active faces into matching pairs
  const byKey = new Map<string, TileFace[]>();
  for (const t of activeTiles) {
    const list = byKey.get(t.face.matchKey) ?? [];
    list.push(t.face);
    byKey.set(t.face.matchKey, list);
  }
  const pairs: [TileFace, TileFace][] = [];
  for (const list of byKey.values()) {
    for (let i = 0; i + 1 < list.length; i += 2) {
      pairs.push([list[i], list[i + 1]]);
    }
  }

  const positions: TilePos[] = activeTiles.map((t) => ({ x: t.x, y: t.y, z: t.z }));
  const faces = assignSolvablePairs(positions, pairs, rng);

  const faceById = new Map<number, TileFace>();
  activeTiles.forEach((t, i) => faceById.set(t.id, faces[i]));

  const nextTiles = state.tiles.map((t) => {
    const nextFace = faceById.get(t.id);
    return nextFace ? { ...t, face: nextFace } : t;
  });

  return {
    ...state,
    tiles: nextTiles,
    shuffles: state.shuffles + 1,
    deadlocked: getAvailableMoves(nextTiles).length === 0,
  };
}

export function getHintPair(state: MahjongState): [number, number] | null {
  const moves = getAvailableMoves(state.tiles);
  return moves.length > 0 ? moves[0] : null;
}
