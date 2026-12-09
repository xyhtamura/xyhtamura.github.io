// Street geometry and the height surfaces used by grounded movement.
import * as THREE from 'three';
import { Builder, KIND, groundY, rng } from './city.js';

export function buildStreets(city, seed) {
  const b = new Builder(), R = rng(seed ^ 0x71a5b903);
  const surfaces = [], obstacles = [];
  const { world, corners, closures } = city.plan;
  const land = (x, z) => groundY(...world(x, z));
  const counts = { gutterSegments: 0, stairFlights: 0, treads: 0, benches: 0, jars: 0, awnings: 0, laundryLines: 0, lanterns: 0, signs: 0, plants: 0, piles: 0, cables: 0 };
  const stone = [0.43, 0.43, 0.39], dark = [0.17, 0.22, 0.22], wood = [0.34, 0.23, 0.15];
  const plain = [0, KIND.PLAIN, 999], uv = [0, 0, 0, 0];
  const solid = (rect, top) => obstacles.push({ footprint: corners(rect), top });
  function box(x0, x1, y0, y1, z0, z1, color = wood) {
    b.box(x0, x1, y0, y1, z0, z1, y0, plain, color, { bottom: true });
  }
  // A top surface with four explicit heights; rendering and walking share it.
  function slab(x0, x1, z0, z1, heights, color) {
    const [a, c, d, e] = heights;
    b.quad([x0, d, z1], [x1, e, z1], [x1, c, z0], [x0, a, z0], [0, 1, 0], uv, uv, uv, uv, plain, color);
    const low = Math.min(land(x0, z0), land(x1, z1)) - 0.12;
    b.quad([x0, low, z1], [x1, low, z1], [x1, e, z1], [x0, d, z1], [0, 0, 1], uv, uv, uv, uv, plain, color.map(v => v * 0.74));
    b.quad([x1, low, z0], [x0, low, z0], [x0, a, z0], [x1, c, z0], [0, 0, -1], uv, uv, uv, uv, plain, color);
    b.quad([x0, low, z0], [x0, low, z1], [x0, d, z1], [x0, a, z0], [-1, 0, 0], uv, uv, uv, uv, plain, color);
    b.quad([x1, low, z1], [x1, low, z0], [x1, c, z0], [x1, e, z1], [1, 0, 0], uv, uv, uv, uv, plain, color);
    surfaces.push({ points: corners([x0, x1, z0, z1]), heights: [d, e, c, a] });
  }
  function strip(x0, x1, z0, z1, lift, color) {
    slab(x0, x1, z0, z1, [land(x0, z0) + lift, land(x1, z0) + lift,
      land(x0, z1) + lift, land(x1, z1) + lift], color);
  }
  function rod(a, c, radius, color) {
    const p = new THREE.Vector3(...a), q = new THREE.Vector3(...c), d = q.clone().sub(p);
    const g = new THREE.CylinderGeometry(radius, radius, d.length(), 5);
    g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()));
    g.translate(...p.add(q).multiplyScalar(0.5).toArray()); b.geometry(g, plain, color); g.dispose();
  }
  const { xs, xw, zs, zw } = city.streets;
  for (let i = 1; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) {
    if (closures.has(`z,${i},${j}`)) continue;
    const front = zs[j] - zw[j] / 2 - 0.5, back = zs[j + 1] + zw[j + 1] / 2 + 0.5;
    // Paired stone edges enclose a dark, shallow drainage channel.
    for (const side of [-1, 1]) {
      const edge = xs[i] + side * (xw[i] / 2 - 0.42);
      for (let z = front; z > back; z -= 2) {
        const lo = Math.max(back, z - 1.96);
        strip(edge - 0.22, edge + 0.22, lo, z, 0.018, dark);
        for (const dx of [-0.25, 0.25]) strip(edge + dx - 0.06, edge + dx + 0.06, lo, z, 0.105, stone);
        counts.gutterSegments++;
      }
    }
    if (front - back > 12 && (j % 2 === 0 || i % 3 === 0)) {
      const zStart = j === 0 ? Math.max(back + 5.6, front - 14) : front - 5.5;
      for (let k = 0; k < 6; k++) {
        const z1 = zStart - k * 0.85, z0 = z1 - 0.85;
        const x0 = xs[i] - xw[i] / 2 + 0.83, x1 = xs[i] + xw[i] / 2 - 0.83;
        // Each tread is level uphill, with the small cross-slope retained.
        const a = land(x0, z0) + 0.025, c = land(x1, z0) + 0.025;
        slab(x0, x1, z0, z1, [a, c, a, c], stone.map(v => v * (0.92 + R() * 0.12)));
        counts.treads++;
      }
      counts.stairFlights++;
    }
    if (R() < 0.2) {
      const z = (front + back) / 2, y = land(xs[i], z) + 4.4;
      const left = xs[i] - xw[i] / 2 - 0.15, right = xs[i] + xw[i] / 2 + 0.15;
      for (let k = 0; k < 6; k++) {
        const x0 = left + (right - left) * k / 6, x1 = left + (right - left) * (k + 1) / 6;
        const sag = x => y - 0.25 * Math.sin((x - left) / (right - left) * Math.PI);
        rod([x0, sag(x0), z], [x1, sag(x1), z], 0.013, wood);
        if (k > 0 && k < 5) {
          const xa = x0 + 0.08, xb = x1 - 0.08, h = 0.7 + R() * 0.3;
          const a = [xa, sag(xa), z], c = [xb, sag(xb), z], d = [xb + 0.06, sag(xb) - h, z + 0.07], e = [xa - 0.04, sag(xa) - h, z + 0.1];
          const color = [[0.38, 0.55, 0.54], [0.69, 0.51, 0.38], [0.77, 0.75, 0.64]][k % 3];
          b.quad(a, c, d, e, [0, 0, -1], uv, uv, uv, uv, plain, color);
          b.quad(e, d, c, a, [0, 0, 1], uv, uv, uv, uv, plain, color);
        }
      }
      counts.laundryLines++;
    }
  }
  for (const f of city.frontages) {
    if (R() > 0.34) continue;
    const u = R() < 0.5 ? 0.95 : f.len - 0.95;
    if (Math.abs(u - (f.doorU ?? -100)) < 1.4) continue;
    const p = f.at(u, 0, 0.55), y = land(p[0], p[2]);
    if (R() < 0.48) {
      const a = f.at(u - 0.68, 0, 0.1), c = f.at(u + 0.68, 0, 0.78);
      const rect = [Math.min(a[0], c[0]), Math.max(a[0], c[0]), Math.min(a[2], c[2]), Math.max(a[2], c[2])];
      box(rect[0], rect[1], y + 0.38, y + 0.51, rect[2], rect[3]);
      for (const t of [-0.5, 0.5]) {
        const leg = f.at(u + t, 0, 0.42); box(leg[0] - 0.07, leg[0] + 0.07, y - 0.15, y + 0.4, leg[2] - 0.07, leg[2] + 0.07);
      }
      solid(rect, y + 0.55); counts.benches++;
    } else {
      const h = 0.55 + R() * 0.35, radius = 0.23;
      const g = new THREE.LatheGeometry([[0.12, 0], [0.24, 0.16], [0.27, h * 0.5], [0.15, h * 0.85], [0.14, h]].map(p => new THREE.Vector2(...p)), 9);
      g.translate(p[0], y, p[2]); b.geometry(g, plain, [0.57, 0.32, 0.21]); g.dispose();
      const mouth = new THREE.CircleGeometry(0.13, 9); mouth.rotateX(-Math.PI / 2); mouth.translate(p[0], y + h - 0.035, p[2]);
      b.geometry(mouth, plain, [0.09, 0.065, 0.04]); mouth.dispose();
      solid([p[0] - radius, p[0] + radius, p[2] - radius, p[2] + radius], y + h); counts.jars++;
    }
    if (R() < 0.2 && f.len > 5) {
      const a = f.at(u - 0.85, y + 2.8, 0.04), c = f.at(u + 0.85, y + 2.8, 0.04);
      const d = f.at(u + 0.9, y + 2.45, 1.05), e = f.at(u - 0.9, y + 2.45, 1.05);
      b.quad(a, e, d, c, [0, 1, 0], uv, uv, uv, uv, plain, [0.48, 0.51, 0.37]);
      b.quad(c, d, e, a, [0, -1, 0], uv, uv, uv, uv, plain, [0.38, 0.4, 0.29]);
      for (const end of [d, e]) {
        rod([end[0], land(end[0], end[2]), end[2]], end, 0.035, wood);
        solid([end[0] - 0.04, end[0] + 0.04, end[2] - 0.04, end[2] + 0.04], end[1]);
      }
      counts.awnings++;
    }
    if (R() < 0.45) {
      const light = f.at(u, y + 2.35, 0.18);
      box(light[0] - 0.09, light[0] + 0.09, light[1], light[1] + 0.26, light[2] - 0.09, light[2] + 0.09, [0.78, 0.57, 0.26]);
      counts.lanterns++;
    }
  }
  // Later details draw from their own stream, so the props above keep their places.
  const P = rng(seed ^ 0x3c6ef372);
  const leaf = [[0.22, 0.36, 0.17], [0.30, 0.42, 0.20], [0.18, 0.30, 0.16]];
  for (const f of city.frontages) {
    // A signboard over the door: a painted plank on two brackets.
    if (f.doorU !== undefined && P() < 0.3) {
      const foot = f.at(f.doorU, 0), g = land(foot[0], foot[2]), y = g + 3.0 + P() * 0.25, w = 0.55 + P() * 0.25;
      const a = f.at(f.doorU - w, y, 0.04), c = f.at(f.doorU + w, y + 0.42, 0.1);
      const paint = [[0.20, 0.38, 0.55], [0.55, 0.20, 0.16], [0.22, 0.45, 0.33], [0.72, 0.56, 0.24]][Math.floor(P() * 4)];
      b.span(a, c, y, y + 0.42, y, plain, paint, { bottom: true });
      counts.signs++;
    }
    // Potted plants and small piles of sacks and crates against the wall.
    for (let n = 0; n < 2; n++) {
      if (P() > 0.2 || f.len < 3) continue;
      const u = 0.6 + P() * (f.len - 1.2);
      if (Math.abs(u - (f.doorU ?? -100)) < 1.3) continue;
      const p = f.at(u, 0, 0.45), y = land(p[0], p[2]);
      if (P() < 0.6) {
        const h = 0.38 + P() * 0.2;
        const pot = new THREE.LatheGeometry([[0.0, 0], [0.17, 0], [0.22, h * 0.9], [0.25, h]].map(q => new THREE.Vector2(...q)), 8);
        pot.translate(p[0], y, p[2]); b.geometry(pot, plain, [0.62, 0.34, 0.22]); pot.dispose();
        const bush = new THREE.IcosahedronGeometry(0.34 + P() * 0.22, 0);
        bush.scale(1, 0.8 + P() * 0.6, 1); bush.translate(p[0], y + h + 0.22, p[2]);
        b.geometry(bush, plain, leaf[Math.floor(P() * 3)]); bush.dispose();
        solid([p[0] - 0.27, p[0] + 0.27, p[2] - 0.27, p[2] + 0.27], y + h + 0.6); counts.plants++;
      } else {
        const lo = f.at(u - 0.5, 0, 0.08), hi = f.at(u + 0.5, 0, 0.78);
        const rect = [Math.min(lo[0], hi[0]), Math.max(lo[0], hi[0]), Math.min(lo[2], hi[2]), Math.max(lo[2], hi[2])];
        let top = y;
        for (let k = 0, n2 = 2 + Math.floor(P() * 3); k < n2; k++) {
          const cx = rect[0] + 0.25 + P() * (rect[1] - rect[0] - 0.5), cz = rect[2] + 0.25 + P() * (rect[3] - rect[2] - 0.5);
          const s = 0.2 + P() * 0.08, h = 0.3 + P() * 0.15, base = k > 1 ? y + 0.32 : y;
          if (P() < 0.5) box(cx - s, cx + s, base, base + h, cz - s, cz + s, wood.map(v => v * (1.1 + P() * 0.3)));
          else {
            const sack = new THREE.SphereGeometry(s * 1.1, 7, 5); sack.scale(1, 0.75, 0.9); sack.translate(cx, base + s * 0.8, cz);
            b.geometry(sack, plain, [0.66, 0.58, 0.44]); sack.dispose();
          }
          top = Math.max(top, base + h);
        }
        solid(rect, top); counts.piles++;
      }
    }
  }
  // Cables across the streets, above head height.
  for (let i = 1; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) {
    if (closures.has(`z,${i},${j}`) || P() > 0.4) continue;
    const front = zs[j] - zw[j] / 2 - 0.5, back = zs[j + 1] + zw[j + 1] / 2 + 0.5;
    const z = back + (front - back) * (0.2 + P() * 0.6), skew = (P() - 0.5) * 3;
    const left = xs[i] - xw[i] / 2 - 0.1, right = xs[i] + xw[i] / 2 + 0.1;
    const y = land(xs[i], z) + 5.4 + P() * 1.2;
    for (let k = 0; k < 6; k++) {
      const t0 = k / 6, t1 = (k + 1) / 6, sag = t => y - 0.35 * Math.sin(t * Math.PI);
      rod([left + (right - left) * t0, sag(t0), z + skew * t0], [left + (right - left) * t1, sag(t1), z + skew * t1], 0.012, [0.08, 0.07, 0.06]);
    }
    counts.cables++;
  }
  for (const [x0, x1, z0, z1, y] of city.doorsteps) {
    surfaces.push({ points: corners([x0, x1, z0, z1]), heights: [y, y, y, y] });
  }
  b.warp(0, (x, y, z) => {
    const [wx, wz] = world(x, z);
    return [wx, y, wz];
  });

  // Index the two actual top triangles of each stone in world coordinates.
  // Their shared diagonal is the one emitted by Builder.quad.
  const grid = new Map(), cellSize = 8;
  for (const { points, heights } of surfaces) {
    for (const [a, b, c] of [[0, 1, 2], [0, 2, 3]]) {
      const [ax, az] = points[a], [bx, bz] = points[b], [cx, cz] = points[c];
      const ux = bx - ax, uz = bz - az, vx = cx - ax, vz = cz - az;
      const det = ux * vz - uz * vx;
      const sample = (x, z) => {
        const dx = x - ax, dz = z - az;
        const u = (dx * vz - dz * vx) / det, v = (ux * dz - uz * dx) / det;
        if (u < 0 || v < 0 || u + v > 1) return -Infinity;
        return heights[a] + u * (heights[b] - heights[a]) + v * (heights[c] - heights[a]);
      };
      for (let x = Math.floor(Math.min(ax, bx, cx) / cellSize); x <= Math.floor(Math.max(ax, bx, cx) / cellSize); x++)
        for (let z = Math.floor(Math.min(az, bz, cz) / cellSize); z <= Math.floor(Math.max(az, bz, cz) / cellSize); z++) {
          const key = `${x},${z}`;
          if (!grid.has(key)) grid.set(key, []);
          grid.get(key).push(sample);
        }
    }
  }
  function heightAt(x, z) {
    let y = groundY(x, z);
    for (const sample of grid.get(`${Math.floor(x / cellSize)},${Math.floor(z / cellSize)}`) ?? []) {
      y = Math.max(y, sample(x, z));
    }
    return y;
  }
  return { geometry: b.build(), surfaces, obstacles, heightAt, counts };
}
