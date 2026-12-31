import { pick, randInt, range, type Rng } from '../../shared/util';

/** A place where 0–2 bridges can join two islands. */
export interface Link {
  a: number;
  b: number;
  crosses: number[];
}
export interface Hashi {
  n: number;
  /** Cell index of each island. */
  islands: number[];
  need: number[];
  links: Link[];
  solution: number[];
}

/** Straight lines between neighbouring islands, with the lines they would cross. */
export function findLinks(n: number, islands: readonly number[]): Link[] {
  const at = new Map(islands.map((cell, i) => [cell, i]));
  const raw = islands.flatMap((cell, a) =>
    [1, n].flatMap((step) => {
      const cells: number[] = [];
      for (let c = cell + step; c < n * n && (step === n || c % n !== 0); c += step) {
        const b = at.get(c);
        if (b !== undefined) return [{ a, b, cells }];
        cells.push(c);
      }
      return [];
    }),
  );
  return raw.map(({ a, b, cells }, i) => ({
    a,
    b,
    crosses: range(raw.length).filter((j) => j !== i && raw[j].cells.some((c) => cells.includes(c))),
  }));
}

function connected(count: number, links: readonly Link[], used: (i: number) => boolean): boolean {
  const seen = new Set([0]);
  for (const cur of seen) {
    links.forEach((l, i) => {
      if (!used(i)) return;
      if (l.a === cur) seen.add(l.b);
      if (l.b === cur) seen.add(l.a);
    });
  }
  return seen.size === count;
}

/** Number of solutions, capped at 2; also 2 when the search exceeds its node budget. */
export function countHashi(need: readonly number[], links: readonly Link[]): number {
  const ofIsland = need.map((_, i) => range(links.length).filter((k) => links[k].a === i || links[k].b === i));
  let found = 0;
  let nodes = 0;
  const visit = (lo: number[], hi: number[]): void => {
    if (++nodes > 800) {
      found = 2;
      return;
    }
    for (let changed = true; changed; ) {
      changed = false;
      for (let i = 0; i < need.length; i++) {
        let min = 0;
        let max = 0;
        for (const k of ofIsland[i]) {
          min += lo[k];
          max += hi[k];
        }
        if (min > need[i] || max < need[i]) return;
        for (const k of ofIsland[i]) {
          const newLo = Math.max(lo[k], need[i] - (max - hi[k]));
          const newHi = Math.min(hi[k], need[i] - (min - lo[k]));
          if (newLo > newHi) return;
          if (newLo !== lo[k] || newHi !== hi[k]) {
            min += newLo - lo[k];
            max += newHi - hi[k];
            lo[k] = newLo;
            hi[k] = newHi;
            changed = true;
          }
        }
      }
      for (let k = 0; k < links.length; k++) {
        if (!lo[k]) continue;
        for (const x of links[k].crosses) {
          if (lo[x]) return;
          if (hi[x]) {
            hi[x] = 0;
            changed = true;
          }
        }
      }
    }
    if (!connected(need.length, links, (k) => hi[k] > 0)) return;
    const k = range(links.length).find((i) => lo[i] < hi[i]);
    if (k === undefined) {
      found++;
      return;
    }
    for (let d = hi[k]; d >= lo[k]; d--) {
      visit(lo.map((x, i) => (i === k ? d : x)), hi.map((x, i) => (i === k ? d : x)));
      if (found > 1) return;
    }
  };
  visit(links.map(() => 0), links.map(() => 2));
  return Math.min(found, 2);
}

function attempt(n: number, target: number, rng: Rng): Hashi | null {
  const islands = [randInt(n * n, rng)];
  const taken = new Set(islands);
  const bridges: { from: number; to: number; count: number }[] = [];
  for (let tries = 0; tries < 600 && islands.length < target; tries++) {
    const from = pick(islands, rng);
    const step = pick([1, -1, n, -n], rng);
    const length = 2 + randInt(Math.max(2, n - 5), rng);
    const path: number[] = [];
    let c = from;
    for (let k = 0; k < length; k++) {
      const next = c + step;
      const wraps = Math.abs(step) === 1 && Math.floor(next / n) !== Math.floor(c / n);
      if (next < 0 || next >= n * n || wraps || taken.has(next)) break;
      c = next;
      path.push(c);
    }
    if (path.length < length) continue;
    const touching = [1, -1, n, -n].some((d) => {
      const wraps = Math.abs(d) === 1 && Math.floor((c + d) / n) !== Math.floor(c / n);
      return !wraps && islands.includes(c + d);
    });
    if (touching) continue;
    path.forEach((p) => taken.add(p));
    islands.push(c);
    bridges.push({ from, to: c, count: 1 + randInt(2, rng) });
  }
  if (islands.length < target) return null;
  islands.sort((a, b) => a - b);
  const links = findLinks(n, islands);
  const solution = links.map((l) => {
    const [x, y] = [islands[l.a], islands[l.b]];
    return bridges.find((b) => (b.from === x && b.to === y) || (b.from === y && b.to === x))?.count ?? 0;
  });
  // Extra bridges turn the tree into a network with cycles.
  links.forEach((l, k) => {
    if (!solution[k] && l.crosses.every((x) => !solution[x]) && rng() < 0.45) solution[k] = 1 + randInt(2, rng);
  });
  const need = islands.map((_, i) => links.reduce((a, l, k) => a + (l.a === i || l.b === i ? solution[k] : 0), 0));
  return { n, islands, need, links, solution };
}

export function generateHashi(n: number, rng: Rng = Math.random): Hashi {
  const target = Math.round(n * n * 0.21);
  let puzzle: Hashi | null = null;
  for (let k = 0; k < 400 || !puzzle; k++) {
    const next = attempt(n, target, rng);
    if (!next) continue;
    puzzle = next;
    if (countHashi(puzzle.need, puzzle.links) === 1) break;
  }
  return puzzle;
}

export const bridgesAt = (p: Hashi, v: readonly number[], i: number): number =>
  p.links.reduce((a, l, k) => a + (l.a === i || l.b === i ? v[k] : 0), 0);

export const hashiSolved = (p: Hashi, v: readonly number[]): boolean =>
  p.need.every((d, i) => bridgesAt(p, v, i) === d) &&
  p.links.every((l, k) => !v[k] || l.crosses.every((x) => !v[x])) &&
  connected(p.islands.length, p.links, (k) => v[k] > 0);
