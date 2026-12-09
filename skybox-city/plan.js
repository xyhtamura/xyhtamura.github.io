// The rectangular coordinates are a drafting space for masonry and street furniture.
// Each block has four seeded corners on the hill. A line along a block edge
// stays straight, but its continuation in the next block takes a new bearing.
export function layOutStreets(xs, zs, xw, zw, c, plazas, random) {
  const lastX = xs.length - 1, lastZ = zs.length - 1;
  const nodes = xs.map((x, i) => zs.map((z, j) => {
    const width = Math.min((xs[i + 1] ?? Infinity) - x, x - (xs[i - 1] ?? -Infinity));
    const depth = Math.min(z - (zs[j + 1] ?? -Infinity), (zs[j - 1] ?? Infinity) - z);
    const dx = (random() * 2 - 1) * width * 0.27;
    const dz = (random() * 2 - 1) * depth * 0.18;
    return [x + dx + 7 * Math.sin(z / 29 + x / 85), z + dz + 5 * Math.sin(x / 35 + z / 68)];
  }));
  function world(x, z) {
    let i = 0, j = 0;
    while (i < lastX - 1 && x > xs[i + 1]) i++;
    while (j < lastZ - 1 && z < zs[j + 1]) j++;
    const u = (x - xs[i]) / (xs[i + 1] - xs[i]), v = (z - zs[j]) / (zs[j + 1] - zs[j]);
    const a = nodes[i][j], b = nodes[i + 1][j], d = nodes[i][j + 1], e = nodes[i + 1][j + 1];
    return [(1 - v) * (a[0] + u * (b[0] - a[0])) + v * (d[0] + u * (e[0] - d[0])),
      (1 - v) * (a[1] + u * (b[1] - a[1])) + v * (d[1] + u * (e[1] - d[1]))];
  }
  const corners = ([x0, x1, z0, z1]) => [world(x0, z1), world(x1, z1), world(x1, z0), world(x0, z0)];
  const itinerary = [[c, 0], [c, 1], [c, 2], [c + 1, 2], [c + 1, 3], [c + 1, 4], [c, 4], [c, 5]];
  const route = itinerary.map(([i, j]) => nodes[i][j]);
  const filmStreets = new Set();
  for (let k = 1; k < itinerary.length; k++) {
    const [i, j] = itinerary[k - 1], [nextI, nextJ] = itinerary[k];
    filmStreets.add(`${i === nextI ? 'z' : 'x'},${Math.min(i, nextI)},${Math.min(j, nextJ)}`);
  }
  const plazaZ = (zs[5] + zs[6]) / 2;
  route.push(world(xs[c], plazaZ), world((xs[c - 1] + xs[c]) / 2, plazaZ));
  const [[x, z], [nx, nz]] = route;
  const entryScale = 28 / Math.hypot(nx - x, nz - z);
  route.unshift([x + (x - nx) * entryScale, z + (z - nz) * entryScale]);

  // Keep a connected street network. A surplus connection may become a blind
  // lane or a T. Reserve the film route and every open square before joining
  // the remaining junctions in random order.
  const parent = Array.from({ length: xs.length * zs.length }, (_, i) => i);
  function root(id) {
    while (id !== parent[id]) { parent[id] = parent[parent[id]]; id = parent[id]; }
    return id;
  }
  const edges = [], closures = new Map();
  function edge(i, j, uphill, reserved) {
    const a = i * zs.length + j, b = a + (uphill ? 1 : zs.length);
    const entranceBranch = !uphill && i === c - 1 && j === 1;
    const key = `${uphill ? 'z' : 'x'},${i},${j}`;
    edges.push({ i, j, uphill, a, b, key, reserved: reserved || filmStreets.has(key),
      order: entranceBranch ? 2 : random(), entranceBranch });
  }
  const square = (i, j) => plazas.has(`${i},${j}`);
  for (let i = 0; i <= lastX; i++) for (let j = 0; j <= lastZ; j++) {
    if (j < lastZ) edge(i, j, true, i === 0 || i === lastX || square(i - 1, j) || square(i, j));
    if (i < lastX) edge(i, j, false, j === 0 || j === lastZ || square(i, j - 1) || square(i, j));
  }
  edges.sort((a, b) => Number(b.reserved) - Number(a.reserved) || a.order - b.order);
  for (const { i, j, uphill, a, b, key, reserved, entranceBranch } of edges) {
    const ra = root(a), rb = root(b);
    if (ra !== rb) { parent[ra] = rb; continue; }
    if (reserved || (!entranceBranch && random() < 0.21)) continue;
    const lo = uphill ? zs[j + 1] + zw[j + 1] / 2 : xs[i] + xw[i] / 2;
    const hi = uphill ? zs[j] - zw[j] / 2 : xs[i + 1] - xw[i + 1] / 2;
    const span = hi - lo, length = Math.min(span * 0.52, 6 + random() * 6);
    const offset = entranceBranch ? 0.2 : random();
    const start = lo + (span - length) * (offset < 0.33 ? 0 : offset > 0.72 ? 1 : offset);
    // The infill shares party walls with the buildings on both sides.
    const rect = uphill ? [xs[i] - xw[i] / 2 - 1.3, xs[i] + xw[i] / 2 + 1.3, start, start + length]
      : [start, start + length, zs[j] - zw[j] / 2 - 1.3, zs[j] + zw[j] / 2 + 1.3];
    closures.set(key, rect);
  }
  return { world, corners, route, closures };
}
