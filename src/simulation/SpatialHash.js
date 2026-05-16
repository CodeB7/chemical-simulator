export class SpatialHash {
  constructor(cellSize) {
    this.cellSize = cellSize;
    this.grid = new Map();
  }

  _getKey(x, y) {
    const col = Math.floor(x / this.cellSize);
    const row = Math.floor(y / this.cellSize);
    return `${col},${row}`;
  }

  clear() {
    this.grid.clear();
  }

  insert(atom) {
    const key = this._getKey(atom.x, atom.y);
    if (!this.grid.has(key)) {
      this.grid.set(key, []);
    }
    this.grid.get(key).push(atom);
  }

  getNearby(atom, radius) {
    const minCol = Math.floor((atom.x - radius) / this.cellSize);
    const maxCol = Math.floor((atom.x + radius) / this.cellSize);
    const minRow = Math.floor((atom.y - radius) / this.cellSize);
    const maxRow = Math.floor((atom.y + radius) / this.cellSize);

    const nearby = [];

    for (let c = minCol; c <= maxCol; c++) {
      for (let r = minRow; r <= maxRow; r++) {
        const key = `${c},${r}`;
        const cell = this.grid.get(key);
        if (cell) {
          for (let i = 0; i < cell.length; i++) {
            if (cell[i] !== atom) {
              nearby.push(cell[i]);
            }
          }
        }
      }
    }
    return nearby;
  }
}
