/**
 * A* on a grid (GDD §4.7: the avatar walks around towers). Eight directions, never cutting a
 * blocked corner. Pure and deterministic: ties go to the cell found first.
 */
export type Cell = readonly [column: number, row: number];

export type Walkable = (cell: Cell) => boolean;

const DIAGONAL_COST = Math.SQRT2;
const STEPS: readonly Cell[] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
  [1, 1],
  [1, -1],
  [-1, 1],
  [-1, -1],
];

const keyOf = (cell: Cell): string => `${String(cell[0])},${String(cell[1])}`;

/** Octile distance: the exact cost of the shortest path on an empty grid. */
function estimate(from: Cell, to: Cell): number {
  const dx = Math.abs(from[0] - to[0]);
  const dy = Math.abs(from[1] - to[1]);
  return Math.max(dx, dy) + (DIAGONAL_COST - 1) * Math.min(dx, dy);
}

function neighbours(cell: Cell, walkable: Walkable): { cell: Cell; cost: number }[] {
  const found: { cell: Cell; cost: number }[] = [];
  for (const [dx, dy] of STEPS) {
    const next: Cell = [cell[0] + dx, cell[1] + dy];
    const diagonal = dx !== 0 && dy !== 0;
    const clear =
      !diagonal || (walkable([cell[0] + dx, cell[1]]) && walkable([cell[0], cell[1] + dy]));
    if (clear && walkable(next)) found.push({ cell: next, cost: diagonal ? DIAGONAL_COST : 1 });
  }
  return found;
}

interface Search {
  readonly goal: Cell;
  readonly open: Cell[];
  readonly cost: Map<string, number>;
  readonly cameFrom: Map<string, Cell>;
}

/** Removes and returns the open cell with the lowest estimated total cost. */
function takeBest(search: Search): Cell | undefined {
  let bestIndex = 0;
  let bestScore = Infinity;
  search.open.forEach((cell, index) => {
    const score = (search.cost.get(keyOf(cell)) ?? Infinity) + estimate(cell, search.goal);
    if (score < bestScore) {
      bestScore = score;
      bestIndex = index;
    }
  });
  return search.open.splice(bestIndex, 1)[0];
}

function rebuild(search: Search, end: Cell): Cell[] {
  const path: Cell[] = [end];
  for (let cell = search.cameFrom.get(keyOf(end)); cell; cell = search.cameFrom.get(keyOf(cell))) {
    path.unshift(cell);
  }
  return path;
}

function relax(search: Search, from: Cell, step: { cell: Cell; cost: number }): void {
  const key = keyOf(step.cell);
  const cost = (search.cost.get(keyOf(from)) ?? Infinity) + step.cost;
  if (cost >= (search.cost.get(key) ?? Infinity)) return;
  if (!search.cost.has(key)) search.open.push(step.cell);
  search.cost.set(key, cost);
  search.cameFrom.set(key, from);
}

/** Cells from `from` to `to`, both included, or undefined when `to` cannot be reached. */
export function findPath(from: Cell, to: Cell, walkable: Walkable): Cell[] | undefined {
  if (!walkable(to)) return undefined;
  const search: Search = {
    goal: to,
    open: [from],
    cost: new Map([[keyOf(from), 0]]),
    cameFrom: new Map(),
  };
  const closed = new Set<string>();
  for (let cell = takeBest(search); cell; cell = takeBest(search)) {
    if (keyOf(cell) === keyOf(to)) return rebuild(search, cell);
    closed.add(keyOf(cell));
    for (const step of neighbours(cell, walkable)) {
      if (!closed.has(keyOf(step.cell))) relax(search, cell, step);
    }
  }
  return undefined;
}
