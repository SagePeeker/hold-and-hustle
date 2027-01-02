'use strict';
// Flood the arena from the vault with a 10-unit grid. Inflate every wall by
// the hero radius plus margin, so paths can't slip through on a diagonal.
function routes(level) {
  const grid = new Map();
  const free = (x, y) => x >= 40 && x <= 380 && y >= 40 && y <= level.height - 40 &&
    level.obstacles.every(o => x < o.x-21 || x > o.x+o.w+21 || y < o.y-21 || y > o.y+o.h+21);
  const queue = [{ x:210, y:80 }];
  const key = (x,y) => x + y * 420;
  grid.set(key(210,80), queue[0]);
  for (const node of queue) {
    for (const [dx,dy] of [[0,10],[-10,0],[10,0],[0,-10]]) {
      const x = node.x + dx, y = node.y + dy;
      if (!grid.has(key(x,y)) && free(x,y)) {
        const cell = { x, y, next:node };
        grid.set(key(x,y), cell);
        queue.push(cell);
      }
    }
  }
  return (x, y) => {
    let best, d = Infinity;
    for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) {
      const point = grid.get(key((Math.round(x/10)+i)*10, (Math.round(y/10)+j)*10));
      if (point) {
        const distance = Math.hypot(x-point.x,y-point.y);
        if (distance < d) { best = point; d = distance; }
      }
    }
    return best;
  };
}

module.exports = routes;
