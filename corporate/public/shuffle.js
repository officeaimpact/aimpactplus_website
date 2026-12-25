// Moving pieces reserve both ends of a slide. A neighbour can follow into the
// vacated cell as soon as the first piece lands.
class CoverShuffle {
  constructor(pose, columns, rows, fixedTile) {
    this.columns = columns;
    this.rows = rows;
    this.fixedTile = fixedTile;
    this.home = pose.map(({x, y}) => Math.floor(y / 100) * columns + Math.floor(x / 100));
    this.cells = this.home.slice();
    this.moves = new Map();
    this.changed = new Set();
    this.lastMove = pose.map(() => -Infinity);
    this.nextStart = .12;
    this.vacancy = -1;
  }

  distance(a, b) {
    return Math.abs(a % this.columns - b % this.columns) +
      Math.abs(Math.floor(a / this.columns) - Math.floor(b / this.columns));
  }

  chooseMove(seconds) {
    const blocked = new Set(this.cells);
    for (const move of this.moves.values()) blocked.add(move.from);
    const core = this.cells[this.fixedTile];
    const restingNeighbours = this.cells.filter((cell, tile) =>
      !this.moves.has(tile) && this.distance(cell, core) === 1).length;
    let winner, best = -1;
    this.cells.forEach((from, tile) => {
      if (tile === this.fixedTile || this.moves.has(tile) || seconds - this.lastMove[tile] < .78) return;
      if (restingNeighbours <= 2 && this.distance(from, core) === 1) return;
      for (const delta of [-this.columns, this.columns, -1, 1]) {
        const to = from + delta;
        if (to < 0 || to >= this.columns * this.rows || this.distance(from, to) !== 1 || blocked.has(to)) continue;
        const distanceHome = this.distance(this.home[tile], to);
        if (distanceHome > 2) continue;
        let weight = distanceHome < this.distance(this.home[tile], from) ? 2 : 1;
        if (to === this.vacancy) weight *= 2.8;
        if (Math.abs(delta) === this.columns) weight *= 1.4;
        const score = Math.random() ** (1 / weight);
        if (score > best) { best = score; winner = {tile, from, to}; }
      }
    });
    return winner;
  }

  advance(seconds, allowNew) {
    this.changed.clear();
    for (const [tile, move] of this.moves) {
      this.changed.add(tile);
      if (seconds < move.end) continue;
      this.moves.delete(tile);
      this.vacancy = move.from;
    }
    if (!allowNew || seconds < this.nextStart) return;
    this.nextStart = seconds + .12 + Math.random() * .12;
    const move = this.chooseMove(seconds);
    if (!move) return;
    move.start = seconds;
    move.end = seconds + .48 + Math.random() * .18;
    this.cells[move.tile] = move.to;
    this.lastMove[move.tile] = seconds;
    this.moves.set(move.tile, move);
    this.changed.add(move.tile);
  }

  offset(tile, seconds, scale) {
    const to = this.cells[tile], home = this.home[tile];
    const move = this.moves.get(tile);
    const from = move ? move.from : to;
    // A quicker pickup and a longer, quiet landing; the position and velocity
    // both meet the stationary grid at either end.
    const phase = move ? clamp((seconds - move.start) / (move.end - move.start)) : 1;
    const t = ease(1 - (1 - phase) ** 1.35);
    const x = mix(from % this.columns, to % this.columns, t) - home % this.columns;
    const y = mix(Math.floor(from / this.columns), Math.floor(to / this.columns), t) - Math.floor(home / this.columns);
    return [x * scale, y * scale];
  }
}
