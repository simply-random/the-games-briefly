import { createSeededRng } from '../../shared/daily';
import { pick, range, shuffled, type Rng } from '../../shared/util';

export type Point = readonly [number, number];
export type Polygon = readonly Point[];
/** Placement of a piece: centre position, rotation in eighths of a turn, and mirroring. */
export interface Pose {
  x: number;
  y: number;
  rot: number;
  flip: boolean;
}

export const VIEW_W = 12;
export const VIEW_H = 15;
const AREA_H = 9;

const centred = (poly: Polygon): Polygon => {
  const cx = poly.reduce((a, p) => a + p[0], 0) / poly.length;
  const cy = poly.reduce((a, p) => a + p[1], 0) / poly.length;
  return poly.map(([x, y]) => [x - cx, y - cy]);
};

const BIG: Polygon = [[0, 0], [4, 0], [2, 2]];
const SMALL: Polygon = [[0, 0], [2, 0], [1, 1]];
export const PIECES: readonly Polygon[] = [
  BIG,
  BIG,
  [[0, 0], [2, 0], [0, 2]] as Polygon,
  [[0, 0], [2, 0], [3, 1], [1, 1]] as Polygon,
  [[1, 0], [2, 1], [1, 2], [0, 1]] as Polygon,
  SMALL,
  SMALL,
].map(centred);

export const TRAY: readonly Pose[] = [
  [2.2, 10.6],
  [6.3, 10.6],
  [9.9, 10.6],
  [9.6, 13.4],
  [6, 13.4],
  [1.4, 13.4],
  [3.8, 13.4],
].map(([x, y]) => ({ x, y, rot: 0, flip: false }));

export function polygonOf(piece: number, { x, y, rot, flip }: Pose): Polygon {
  const cos = Math.cos((rot * Math.PI) / 4);
  const sin = Math.sin((rot * Math.PI) / 4);
  return PIECES[piece].map(([px, py]) => {
    const qx = flip ? -px : px;
    return [x + qx * cos - py * sin, y + qx * sin + py * cos];
  });
}

/** Whether two convex polygons share more than their boundary. */
export function overlaps(a: Polygon, b: Polygon): boolean {
  for (const poly of [a, b]) {
    for (let i = 0; i < poly.length; i++) {
      const [x1, y1] = poly[i];
      const [x2, y2] = poly[(i + 1) % poly.length];
      const len = Math.hypot(x2 - x1, y2 - y1);
      const project = ([x, y]: Point) => ((x - x1) * (y2 - y1) - (y - y1) * (x2 - x1)) / len;
      const pa = a.map(project);
      const pb = b.map(project);
      if (Math.max(...pa) <= Math.min(...pb) + 1e-4 || Math.max(...pb) <= Math.min(...pa) + 1e-4) return false;
    }
  }
  return true;
}

/** Point-in-convex-polygon test that also accepts points up to `slack` outside. */
export function contains(poly: Polygon, [x, y]: Point, slack = 0): boolean {
  let side = 0;
  for (let i = 0; i < poly.length; i++) {
    const [x1, y1] = poly[i];
    const [x2, y2] = poly[(i + 1) % poly.length];
    const dist = ((x - x1) * (y2 - y1) - (y - y1) * (x2 - x1)) / Math.hypot(x2 - x1, y2 - y1);
    if (Math.abs(dist) <= slack) continue;
    if (side && Math.sign(dist) !== side) return false;
    side = Math.sign(dist);
  }
  return true;
}

/** Length of boundary that two touching polygons have in common. */
function sharedEdge(a: Polygon, b: Polygon): number {
  let total = 0;
  a.forEach(([x1, y1], i) => {
    const [x2, y2] = a[(i + 1) % a.length];
    const len = Math.hypot(x2 - x1, y2 - y1);
    const along = ([x, y]: Point) => ((x - x1) * (x2 - x1) + (y - y1) * (y2 - y1)) / len;
    const off = ([x, y]: Point) => Math.abs((x - x1) * (y2 - y1) - (y - y1) * (x2 - x1)) / len;
    b.forEach((p, j) => {
      const q = b[(j + 1) % b.length];
      if (off(p) > 1e-4 || off(q) > 1e-4) return;
      const [lo, hi] = [along(p), along(q)].sort((m, n) => m - n);
      total += Math.max(0, Math.min(len, hi) - Math.max(0, lo));
    });
  });
  return total;
}

const bounds = (polys: readonly Polygon[]) => {
  const xs = polys.flat().map((p) => p[0]);
  const ys = polys.flat().map((p) => p[1]);
  return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) };
};

/** The classic square, given as corner points in the order of PIECES. */
const SQUARE: readonly Polygon[] = [
  [[0, 0], [4, 0], [2, 2]],
  [[0, 0], [2, 2], [0, 4]],
  [[4, 4], [2, 4], [4, 2]],
  [[0, 4], [2, 4], [3, 3], [1, 3]],
  [[2, 2], [3, 1], [4, 2], [3, 3]],
  [[4, 0], [4, 2], [3, 1]],
  [[2, 2], [3, 3], [1, 3]],
];

function poseFor(piece: number, target: Polygon): Pose {
  const x = target.reduce((a, p) => a + p[0], 0) / target.length;
  const y = target.reduce((a, p) => a + p[1], 0) / target.length;
  for (const flip of [false, true]) {
    for (const rot of range(8)) {
      const pose = { x, y, rot, flip };
      const poly = polygonOf(piece, pose);
      if (target.every(([tx, ty]) => poly.some(([px, py]) => Math.hypot(px - tx, py - ty) < 1e-6))) return pose;
    }
  }
  throw new Error(`Tangram piece ${piece} does not match its target`);
}

/** Joins the seven pieces edge to edge into one compact figure. */
function assemble(rng: Rng): Pose[] {
  const poses: Pose[] = [];
  for (const piece of shuffled(range(PIECES.length), rng)) {
    const placed = Object.entries(poses).map(([k, pose]) => polygonOf(+k, pose));
    if (!placed.length) {
      poses[piece] = { x: 0, y: 0, rot: pick(range(8), rng), flip: false };
      continue;
    }
    const options: { pose: Pose; score: number }[] = [];
    for (const flip of piece === 3 ? [false, true] : [false]) {
      for (const rot of range(8)) {
        const shape = polygonOf(piece, { x: 0, y: 0, rot, flip });
        for (const [ax, ay] of placed.flat()) {
          for (const [vx, vy] of shape) {
            const pose = { x: ax - vx, y: ay - vy, rot, flip };
            const poly = shape.map(([px, py]): Point => [px + pose.x, py + pose.y]);
            const joined = placed.reduce((a, q) => a + sharedEdge(q, poly), 0);
            if (joined < 0.9 || placed.some((q) => overlaps(q, poly))) continue;
            options.push({ pose, score: joined + rng() * 2.5 });
          }
        }
      }
    }
    options.sort((a, b) => b.score - a.score);
    poses[piece] = options[0].pose;
  }
  return poses;
}

export interface Tangram {
  level: number;
  solution: Pose[];
  target: Polygon[];
  /** Corners on the outline that dragged pieces snap to. */
  corners: Point[];
  samples: Point[];
}

/** Level 1 is the classic square; later levels are generated from their number. */
export function createTangram(level: number): Tangram {
  const rng = createSeededRng(`the-games-briefly:tangram:${level}`);
  let solution = SQUARE.map((poly, k) => poseFor(k, poly));
  const polys = () => solution.map((pose, k) => polygonOf(k, pose));
  if (level > 1) {
    do solution = assemble(rng);
    while (bounds(polys()).w > VIEW_W - 1 || bounds(polys()).h > AREA_H - 0.6);
  }
  const box = bounds(polys());
  const dx = (VIEW_W - box.w) / 2 - box.x;
  const dy = (AREA_H - box.h) / 2 - box.y;
  solution = solution.map((pose) => ({ ...pose, x: pose.x + dx, y: pose.y + dy }));
  const target = polys();
  const inside = (p: Point) => target.some((poly) => contains(poly, p, 1e-4));
  const corners = target
    .flat()
    .filter(([x, y]) => range(24).some((k) => !inside([x + 0.05 * Math.cos((k * Math.PI) / 12), y + 0.05 * Math.sin((k * Math.PI) / 12)])));
  const samples: Point[] = [];
  for (let x = 0.1; x < VIEW_W; x += 0.11) for (let y = 0.1; y < AREA_H; y += 0.11) if (inside([x, y])) samples.push([x, y]);
  return { level, solution, target, corners, samples };
}

/** The pieces have exactly the figure's area, so covering it means they fit without overlap. */
export function tangramSolved(t: Tangram, poses: readonly Pose[]): boolean {
  const polys = poses.map((pose, k) => polygonOf(k, pose));
  return t.samples.every((p) => polys.some((poly) => contains(poly, p, 0.03)));
}

/** Moves a dropped piece so that one of its corners meets the nearest outline or piece corner. */
export function snapPose(t: Tangram, poses: readonly Pose[], piece: number, reach = 0.45): Pose {
  const pose = poses[piece];
  const anchors = [...t.corners, ...poses.flatMap((q, k) => (k === piece || q.y > AREA_H ? [] : polygonOf(k, q)))];
  let best = reach;
  let snapped = pose;
  for (const [vx, vy] of polygonOf(piece, pose)) {
    for (const [ax, ay] of anchors) {
      const d = Math.hypot(ax - vx, ay - vy);
      if (d < best) {
        best = d;
        snapped = { ...pose, x: pose.x + ax - vx, y: pose.y + ay - vy };
      }
    }
  }
  return snapped;
}
