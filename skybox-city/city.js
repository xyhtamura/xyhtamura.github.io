// Seeded layout for the tower city: winding lanes on a rising slope, blocks split
// into lots, one mud-brick tower per lot, a ridge behind, and the route the camera
// runs along. Everything is plain geometry; the facade detail is drawn by the shader.
import * as THREE from 'three';
import { layOutStreets } from './plan.js';

export const SLOPE = 0.2;       // ground rise per metre into the city (about 11 degrees)
export const DEPTH = 340;       // metres from the front edge (z = 0) to the back of the city
export const HALF_WIDTH = 170;
export const FLOOR_H = 3.1;

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Flat in front, rising through the city, then dropping behind the settlement.
export function groundY(x, z) {
  const d = Math.max(0, -z);
  let y = Math.min(d, DEPTH + 80) * SLOPE + 2.2 * Math.sin(x * 0.011 + 1.3) * Math.min(1, d / 80);
  const e = Math.max(0, d - (DEPTH + 20));
  y += 16 * (1 - Math.exp(-e / 35)) + 4 * Math.sin(x * 0.017 + 0.4) * Math.min(1, e / 30);
  const tail = Math.max(0, Math.min(1, (d - DEPTH - 140) / 160));
  return y * (1 - tail * tail * (3 - 2 * tail));
}

// The same ground in GLSL, so the shader can measure height above the street.
export const GROUND_GLSL = `
  float groundAt(vec2 xz){
    float d = max(0.0, -xz.y);
    float y = min(d, ${(DEPTH + 80).toFixed(1)}) * ${SLOPE.toFixed(4)} + 2.2 * sin(xz.x * 0.011 + 1.3) * min(1.0, d / 80.0);
    float e = max(0.0, d - ${(DEPTH + 20).toFixed(1)});
    y += 16.0 * (1.0 - exp(-e / 35.0)) + 4.0 * sin(xz.x * 0.017 + 0.4) * min(1.0, e / 30.0);
    return y * (1.0 - smoothstep(${(DEPTH + 140).toFixed(1)}, ${(DEPTH + 300).toFixed(1)}, d));
  }`;

// Shader kinds carried in aInfo.y.
export const KIND = { WALL: 0, PLAIN: 1, LATTICE: 2, DOOR: 3 };

// Accumulates non-indexed triangles with the attributes the tower shader reads:
// aFace = (u, v, face width, box top) in metres, aInfo = (seed, kind, whitewash height),
// aColor = base colour.
export class Builder {
  constructor() { this.pos = []; this.nrm = []; this.face = []; this.info = []; this.col = []; }
  vert(p, n, f, info, col) {
    this.pos.push(...p); this.nrm.push(...n); this.face.push(...f); this.info.push(...info); this.col.push(...col);
  }
  quad(a, b, c, d, n, fa, fb, fc, fd, info, col) {
    for (const [p, f] of [[a, fa], [b, fb], [c, fc], [a, fa], [c, fc], [d, fd]]) this.vert(p, n, f, info, col);
  }
  // opt.taper: metres the walls lean in per metre above floorZero.
  // opt.top: the box top the shader sees, when it should differ from y1.
  // opt.bottom: also close the underside, for anything that hangs in the air.
  box(x0, x1, y0, y1, z0, z1, floorZero, info, col, opt = {}) {
    if (opt.segmented && y1 - y0 > FLOOR_H) {
      const count = Math.ceil((y1 - y0) / FLOOR_H);
      for (let i = 0; i < count; i++) this.box(x0, x1,
        y0 + (y1 - y0) * i / count, y0 + (y1 - y0) * (i + 1) / count,
        z0, z1, floorZero, info, col, { ...opt, segmented: false, top: y1 - floorZero });
      return;
    }
    const k = opt.taper ?? 0;
    const top = opt.top ?? (y1 - floorZero), v0 = y0 - floorZero, v1 = y1 - floorZero;
    const ib = k * Math.max(0, y0 - floorZero), it = k * Math.max(0, y1 - floorZero);
    const [bx0, bx1, bz0, bz1] = [x0 + ib, x1 - ib, z0 + ib, z1 - ib];
    const [tx0, tx1, tz0, tz1] = [x0 + it, x1 - it, z0 + it, z1 - it];
    const dx = x1 - x0, dz = z1 - z0, s = 1 / Math.hypot(1, k), h = k * s;
    // +x, -x, +z, -z walls, each with u running 0..width left to right seen from outside.
    this.quad([bx1, y0, bz1], [bx1, y0, bz0], [tx1, y1, tz0], [tx1, y1, tz1], [s, h, 0],
      [0, v0, dz, top], [dz, v0, dz, top], [dz, v1, dz, top], [0, v1, dz, top], info, col);
    this.quad([bx0, y0, bz0], [bx0, y0, bz1], [tx0, y1, tz1], [tx0, y1, tz0], [-s, h, 0],
      [0, v0, dz, top], [dz, v0, dz, top], [dz, v1, dz, top], [0, v1, dz, top], info, col);
    this.quad([bx0, y0, bz1], [bx1, y0, bz1], [tx1, y1, tz1], [tx0, y1, tz1], [0, h, s],
      [0, v0, dx, top], [dx, v0, dx, top], [dx, v1, dx, top], [0, v1, dx, top], info, col);
    this.quad([bx1, y0, bz0], [bx0, y0, bz0], [tx0, y1, tz0], [tx1, y1, tz0], [0, h, -s],
      [0, v0, dx, top], [dx, v0, dx, top], [dx, v1, dx, top], [0, v1, dx, top], info, col);
    const r = [0, 0, 0, 0];
    this.quad([tx0, y1, tz1], [tx1, y1, tz1], [tx1, y1, tz0], [tx0, y1, tz0], [0, 1, 0], r, r, r, r, info, col);
    if (opt.bottom) this.quad([bx0, y0, bz0], [bx1, y0, bz0], [bx1, y0, bz1], [bx0, y0, bz1], [0, -1, 0], r, r, r, r, info, col);
  }
  // A box from two opposite corners given in any order.
  span(a, b, y0, y1, floorZero, info, col, opt) {
    this.box(Math.min(a[0], b[0]), Math.max(a[0], b[0]), y0, y1, Math.min(a[2], b[2]), Math.max(a[2], b[2]), floorZero, info, col, opt);
  }
  // Adds a three.js geometry (already positioned) as plain, windowless surface.
  geometry(g, info, col) {
    const src = g.index ? g.toNonIndexed() : g;
    src.computeVertexNormals();
    const p = src.attributes.position.array, n = src.attributes.normal.array;
    for (let i = 0; i < p.length; i += 3) this.vert([p[i], p[i + 1], p[i + 2]], [n[i], n[i + 1], n[i + 2]], [0, 0, 0, 0], info, col);
  }
  warp(start, transform) {
    for (let i = start; i < this.pos.length; i += 3) {
      const p = transform(this.pos[i], this.pos[i + 1], this.pos[i + 2]);
      this.pos[i] = p[0]; this.pos[i + 1] = p[1]; this.pos[i + 2] = p[2];
    }
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = start; i < this.pos.length; i += 9) {
      a.fromArray(this.pos, i); b.fromArray(this.pos, i + 3); c.fromArray(this.pos, i + 6);
      b.sub(a).cross(c.sub(a)).normalize();
      for (let j = 0; j < 9; j += 3) {
        this.nrm[i + j] = b.x; this.nrm[i + j + 1] = b.y; this.nrm[i + j + 2] = b.z;
      }
    }
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nrm, 3));
    g.setAttribute('aFace', new THREE.Float32BufferAttribute(this.face, 4));
    g.setAttribute('aInfo', new THREE.Float32BufferAttribute(this.info, 3));
    g.setAttribute('aColor', new THREE.Float32BufferAttribute(this.col, 3));
    g.computeBoundingSphere();
    return g;
  }
}

const lerp3 = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const MUD = [0.70, 0.56, 0.42], PALE = [0.90, 0.84, 0.74], CLAY_RED = [0.78, 0.30, 0.27];

export function buildCity(seed) {
  const R = rng(seed);
  // Parcel widths and depths in the drafting plane, before placing the junctions.
  const xs = [], xw = [];
  for (let x = -HALF_WIDTH; x <= HALF_WIDTH;) { xs.push(x); xw.push(3.0 + R() * 1.6); x += 24 + R() * 18; }
  const zs = [0], zw = [0];   // the front edge is open ground, not a street
  for (let z = 0; z > -DEPTH;) { z -= 22 + R() * 14; zs.push(z); zw.push(3.2 + R() * 1.8); }

  // The route enters on the street nearest the middle, turns four times, and
  // ends in an open square.
  let c = 0;
  xs.forEach((x, i) => { if (Math.abs(x) < Math.abs(xs[c])) c = i; });
  c = Math.max(1, Math.min(xs.length - 3, c));
  // The route's own streets are wider than the rest, so the run has room.
  for (const i of [c, c + 1]) xw[i] = 5.4 + R() * 0.8;
  for (const j of [2, 4]) zw[j] = 5.2 + R() * 0.8;
  const plazaKey = `${c - 1},5`;
  const plazas = new Set([plazaKey]);
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) if (R() < 0.03) plazas.add(`${i},${j}`);

  plazas.delete(`${c - 1},0`);
  plazas.delete(`${c - 1},1`);
  const plan = layOutStreets(xs, zs, xw, zw, c, plazas, rng(seed ^ 0x1fe94d27));
  const land = (x, z) => groundY(...plan.world(x, z));
  const project = (x, y, z) => {
    const [wx, wz] = plan.world(x, z);
    return [wx, y, wz];
  };

  const b = new Builder();
  // Street-level details draw from their own stream, so adding or removing one
  // does not move a single tower.
  const D = rng(seed ^ 0x9E3779B9);
  const footprints = [], frontages = [], doorsteps = [];
  const counts = { towers: 0, doors: 0, windowBoxes: 0, spouts: 0, bridges: 0, prisms: 0 };
  let towers = 0;
  for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) {
    if (plazas.has(`${i},${j}`)) continue;
    const bx0 = xs[i] + xw[i] / 2, bx1 = xs[i + 1] - xw[i + 1] / 2;
    const bz1 = zs[j] - zw[j] / 2, bz0 = zs[j + 1] + zw[j + 1] / 2;
    const lots = [];
    const split = (x0, x1, z0, z1) => {
      const w = x1 - x0, d = z1 - z0;
      if (w < 14 && d < 14) { lots.push([x0, x1, z0, z1]); return; }
      if (w >= d) { const s = x0 + w * (0.35 + 0.3 * R()); split(x0, s, z0, z1); split(s, x1, z0, z1); }
      else { const s = z0 + d * (0.35 + 0.3 * R()); split(x0, x1, z0, s); split(x0, x1, s, z1); }
    };
    split(bx0, bx1, bz0, bz1);
    for (const [lx0, lx1, lz0, lz1] of lots) {
      const firstVertex = b.pos.length;
      // Street-facing sides step back a little at random; shared walls nearly touch.
      const inset = edge => edge ? (R() < 0.5 ? 0 : R() * 1.0) : R() * 0.25;
      const x0 = lx0 + inset(lx0 === bx0), x1 = lx1 - inset(lx1 === bx1);
      const z0 = lz0 + inset(lz0 === bz0), z1 = lz1 - inset(lz1 === bz1);
      const corners = [land(x0, z0), land(x1, z0), land(x0, z1), land(x1, z1)];
      const floorZero = Math.max(...corners), base = Math.min(...corners) - 1.5;
      const floors = 3 + Math.floor(R() * 4) + (R() < 0.15 ? 2 : 0);
      const V = rng(seed ^ Math.round(lx0 * 179 + lz0 * 437));
      const height = floors * FLOOR_H + 0.9 + (V() - 0.5) * 1.6;
      const tone = Math.pow(R(), 0.7);
      const col = lerp3(MUD, PALE, tone).map(v => v * (0.94 + R() * 0.1));
      const white = R() < 0.55 ? (floors - 1 - Math.floor(R() * 3)) * FLOOR_H + 0.4 : 999;
      // Half-integers stay away from the fragment shader's seed boundaries.
      const s = Math.floor(R() * 1000) + 0.5;
      const info = [s, 0, white];
      // Mud-brick walls lean inward as they rise.
      const taper = 0.012 + D() * 0.01;
      const opt = { taper, segmented: true };
      let roofY = floorZero + height, lowerTop = roofY;
      let rx0 = x0, rx1 = x1, rz0 = z0, rz1 = z1;
      if (floors >= 5 && R() < 0.35) {
        // Upper storeys set back from one or two sides, leaving a terrace.
        lowerTop = floorZero + (floors - 1 - Math.floor(R() * 2)) * FLOOR_H + 0.9;
        b.box(x0, x1, base, lowerTop, z0, z1, floorZero, info, col, opt);
        const cut = () => 1.2 + R();
        if (R() < 0.5) rx0 += cut(); else rx1 -= cut();
        if (R() < 0.5) { if (R() < 0.5) rz0 += cut(); else rz1 -= cut(); }
        if (rx1 - rx0 < 4 || rz1 - rz0 < 4) { rx0 = x0; rx1 = x1; rz0 = z0; rz1 = z1; }
        b.box(rx0, rx1, lowerTop - 0.01, roofY, rz0, rz1, floorZero, info, col, opt);
      } else {
        b.box(x0, x1, base, roofY, z0, z1, floorZero, info, col, opt);
      }
      const roofLean = taper * (roofY - floorZero);
      // Interrupted parapets give neighbouring roofs different silhouettes.
      for (let edge = 0; edge < 4; edge++) if (V() < 0.7) {
        const xa = rx0 + roofLean + 0.08, xb = rx1 - roofLean - 0.08;
        const za = rz0 + roofLean + 0.08, zb = rz1 - roofLean - 0.08;
        const h = 0.3 + V() * 0.65, cut = V() * 0.8;
        if (edge < 2) b.box(xa + cut, xb, roofY - 0.02, roofY + h,
          edge === 0 ? za : zb - 0.25, edge === 0 ? za + 0.25 : zb,
          roofY, [s, KIND.PLAIN, 999], col);
        else b.box(edge === 2 ? xa : xb - 0.25, edge === 2 ? xa + 0.25 : xb,
          roofY - 0.02, roofY + h, za + cut, zb, roofY, [s, KIND.PLAIN, 999], col);
      }
      if (R() < 0.3 && rx1 - rx0 > 5 && rz1 - rz0 > 5) {
        // Stair head on the roof.
        const hx = R() < 0.5 ? rx0 + 0.4 + roofLean : rx1 - 2.8 - roofLean, hz = R() < 0.5 ? rz0 + 0.4 + roofLean : rz1 - 2.8 - roofLean;
        b.box(hx, hx + 2.4, roofY - 0.01, roofY + 2.6, hz, hz + 2.4, floorZero, [s, KIND.PLAIN, 999], col.map(v => v * 1.03));
      }
      // Massing and roof trim from their own stream, so every lot, tower height,
      // and street detail drawn above keeps its place.
      const W = rng((seed ^ 0x2545f491 ^ Math.round(lx0 * 311 + lz0 * 733)) >>> 0);
      // Whitewashed horns at roof corners, of uneven height.
      const horns = (ax0, ax1, az0, az1, y, lean) => {
        for (const [hx, hz] of [[ax0 + lean, az0 + lean], [ax1 - lean - 0.5, az0 + lean], [ax0 + lean, az1 - lean - 0.5], [ax1 - lean - 0.5, az1 - lean - 0.5]]) {
          if (W() < 0.45) continue;
          b.box(hx, hx + 0.5, y - 0.02, y + 0.6 + W() * 0.9, hz, hz + 0.5, y, [s, KIND.PLAIN, 999], [0.93, 0.91, 0.86]);
        }
      };
      if (W() < 0.4) horns(rx0, rx1, rz0, rz1, roofY, roofLean);
      // Fused prisms: a taller block over part of the roof, flush with two or
      // three outer walls and leaning with them, sometimes with a second step on
      // top. The ground floor still fills the lot, so the footprint is unchanged.
      if (lowerTop === roofY && W() < 0.62) {
        let px0 = x0, px1 = x1, pz0 = z0, pz1 = z1, from = roofY, shade = col;
        for (let step = 0; step < 2; step++) {
          if (step === 1 && W() < 0.6) break;
          const alongX = (px1 - px0 >= pz1 - pz0) !== (W() < 0.3);
          const frac = 0.38 + W() * 0.3;
          if (alongX) { if (W() < 0.5) px1 = px0 + (px1 - px0) * frac; else px0 = px1 - (px1 - px0) * frac; }
          else { if (W() < 0.5) pz1 = pz0 + (pz1 - pz0) * frac; else pz0 = pz1 - (pz1 - pz0) * frac; }
          if (Math.min(px1 - px0, pz1 - pz0) < 3.2) break;
          const top = from + FLOOR_H * (1 + Math.floor(W() * (step ? 1.6 : 2.6))) + (W() - 0.5) * 0.7;
          shade = shade.map(v => v * (0.95 + W() * 0.09));
          b.box(px0, px1, from - 0.01, top, pz0, pz1, floorZero, info, shade, opt);
          const lean = taper * (top - floorZero);
          for (let edge = 0; edge < 4; edge++) if (W() < 0.6) {
            const xa = px0 + lean + 0.06, xb = px1 - lean - 0.06, za = pz0 + lean + 0.06, zb = pz1 - lean - 0.06;
            const h = 0.25 + W() * 0.6;
            if (edge < 2) b.box(xa, xb, top - 0.02, top + h, edge === 0 ? za : zb - 0.22, edge === 0 ? za + 0.22 : zb, top, [s, KIND.PLAIN, 999], shade);
            else b.box(edge === 2 ? xa : xb - 0.22, edge === 2 ? xa + 0.22 : xb, top - 0.02, top + h, za, zb, top, [s, KIND.PLAIN, 999], shade);
          }
          if (W() < 0.5) horns(px0, px1, pz0, pz1, top, lean);
          counts.prisms++;
          from = top;
        }
      }
      footprints.push(plan.corners([x0, x1, z0, z1]));

      // Faces on a street, each with a point-on-wall function: u runs left to
      // right seen from the street, y is world height, out is metres in front.
      const faces = [];
      const inAt = y => taper * Math.max(0, y - floorZero);
      if (lx1 === bx1) faces.push({ len: z1 - z0, n: [1, 0, 0], at: (u, y, out = 0) => [x1 - inAt(y) + out, y, z1 - u] });
      if (lx0 === bx0) faces.push({ len: z1 - z0, n: [-1, 0, 0], at: (u, y, out = 0) => [x0 + inAt(y) - out, y, z0 + u] });
      if (lz1 === bz1) faces.push({ len: x1 - x0, n: [0, 0, 1], at: (u, y, out = 0) => [x0 + u, y, z1 - inAt(y) + out] });
      if (lz0 === bz0) faces.push({ len: x1 - x0, n: [0, 0, -1], at: (u, y, out = 0) => [x1 - u, y, z0 + inAt(y) - out] });
      faces.forEach((f, k) => {
        if (f.len < 3) return;
        const cols = Math.max(1, Math.floor(f.len / 2.6)), cellW = f.len / cols;
        // A door on the first street face, and on others now and then, with a stone step.
        if (k === 0 || D() < 0.3) {
          const w = 1.05 + D() * 0.3, h = 2.1 + D() * 0.35, frame = 0.24, lintel = 0.32;
          const u0 = Math.min(f.len - w / 2 - frame - 0.4, Math.max(w / 2 + frame + 0.4, (Math.floor(D() * cols) + 0.5) * cellW));
          const foot = f.at(u0, 0), g = land(foot[0], foot[2]);
          const W = w + 2 * frame, H = h + lintel, ua = u0 - W / 2, ub = u0 + W / 2;
          f.doorU = u0;
          const doorTone = D();
          const doorCol = doorTone < 0.7 ? [0.36 + D() * 0.1, 0.22 + D() * 0.06, 0.12] : doorTone < 0.88 ? [0.20, 0.38, 0.40] : [0.22, 0.26, 0.46];
          b.quad(f.at(ua, g, 0.03), f.at(ub, g, 0.03), f.at(ub, g + H, 0.03), f.at(ua, g + H, 0.03), f.n,
            [0, 0, W, H], [W, 0, W, H], [W, H, W, H], [0, H, W, H], [D() * 1000, KIND.DOOR, frame], doorCol);
          b.span(f.at(u0 - W / 2 - 0.1, g, -0.1), f.at(u0 + W / 2 + 0.1, g, 0.42), g - 0.6, g + 0.2, g, [0, KIND.PLAIN, 999], [0.50, 0.46, 0.40]);
          const sa = f.at(u0 - W / 2 - 0.1, g, -0.1), sb = f.at(u0 + W / 2 + 0.1, g, 0.42);
          doorsteps.push([Math.min(sa[0], sb[0]), Math.max(sa[0], sb[0]), Math.min(sa[2], sb[2]), Math.max(sa[2], sb[2]), g + 0.2]);
          counts.doors++;
        }
        // A projecting wooden window box on an upper floor.
        const boxFloors = Math.floor((lowerTop - floorZero - 0.9) / FLOOR_H) - 1;
        if (boxFloors >= 1 && D() < 0.4) {
          const fl = 1 + Math.floor(D() * boxFloors), u0 = (Math.floor(D() * cols) + 0.5) * cellW;
          const y0 = floorZero + fl * FLOOR_H + 0.75, y1 = y0 + 1.55;
          if (u0 > 0.8 && u0 < f.len - 0.8) {
            b.span(f.at(u0 - 0.62, y0, -0.05), f.at(u0 + 0.62, y0, 0.55), y0, y1, y0, [D() * 1000, KIND.LATTICE, 999], [0.40, 0.25, 0.14], { bottom: true, top: 1.55 });
            counts.windowBoxes++;
          }
        }
        // Wooden spouts that drain the roof over the street.
        for (let n = D() < 0.5 ? 1 : 2; n > 0; n--) {
          const u0 = 0.8 + D() * (f.len - 1.6), y = lowerTop - 0.5;
          b.span(f.at(u0 - 0.08, y, -0.1), f.at(u0 + 0.08, y, 0.85), y - 0.16, y, y, [0, KIND.PLAIN, 999], [0.30, 0.20, 0.12], { bottom: true });
          counts.spouts++;
        }
      });
      frontages.push(...faces);
      // Warp the tower and its attachments together. The bottom two metres stay
      // fixed so footprint collision and door thresholds retain their positions.
      const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, phase = V() * Math.PI * 2;
      b.warp(firstVertex, (x, y, z) => {
        const h = Math.max(0, Math.min(1.2, (y - floorZero - 2) / height));
        return project(x + h * (0.7 * Math.sin(phase) + (z - cz) * 0.075 + 0.25 * Math.sin(h * 8 + phase)),
          y + h * (0.35 * Math.sin(x * 0.6 + phase) + 0.22 * Math.cos(z * 0.7)),
          z + h * (0.55 * Math.cos(phase) + (x - cx) * 0.065 + 0.2 * Math.sin(h * 7)));
      });
      towers++;
    }
  }

  const firstStreetVertex = b.pos.length;
  for (const rect of plan.closures.values()) {
    const [x0, x1, z0, z1] = rect;
    const levels = plan.corners(rect).map(([x, z]) => groundY(x, z));
    const floor = Math.max(...levels);
    const roof = floor + FLOOR_H * (2 + Math.floor(D() * 4));
    const col = lerp3(MUD, PALE, D()), info = [Math.floor(D() * 1000) + 0.5, KIND.WALL, 999];
    b.box(x0, x1, Math.min(...levels) - 1, roof, z0, z1, floor, info, col);
    footprints.push(plan.corners(rect));
    towers++;
  }

  // Bridges between towers over the streets, more often over the route.
  const open = (i, j) => plazas.has(`${i},${j}`) || i < 0 || j < 0 || i >= xs.length - 1 || j >= zs.length - 1;
  const bridge = (xa, xb, za, zb, g) => {
    const y0 = g + 6.3, y1 = y0 + 2.7, tone = D();
    b.box(xa, xb, y0, y1, za, zb, y0 - FLOOR_H, [D() * 1000, KIND.WALL, 999], lerp3(MUD, PALE, tone), { bottom: true, top: 99 });
    counts.bridges++;
  };
  for (let i = 1; i < xs.length - 1; i++) for (let j = 0; j < zs.length - 1; j++) {
    if (plan.closures.has(`z,${i},${j}`) || open(i - 1, j) || open(i, j)) continue;
    if (D() > (i === c || i === c + 1 ? 0.3 : 0.08)) continue;
    const zLo = zs[j + 1] + zw[j + 1] / 2 + 3, zHi = zs[j] - zw[j] / 2 - 3;
    if (zHi - zLo < 3) continue;
    const zc = zLo + D() * (zHi - zLo - 2.2);
    bridge(xs[i] - xw[i] / 2 - 1.4, xs[i] + xw[i] / 2 + 1.4, zc, zc + 2.2, land(xs[i], zc + 2.2));
  }
  for (let j = 1; j < zs.length - 1; j++) for (let i = 0; i < xs.length - 1; i++) {
    if (plan.closures.has(`x,${i},${j}`) || open(i, j - 1) || open(i, j)) continue;
    if (D() > ((j === 2 || j === 4) && i >= c - 1 && i <= c + 1 ? 0.3 : 0.08)) continue;
    const xLo = xs[i] + xw[i] / 2 + 3, xHi = xs[i + 1] - xw[i + 1] / 2 - 3;
    if (xHi - xLo < 3) continue;
    const xc = xLo + D() * (xHi - xLo - 2.2);
    bridge(xc, xc + 2.2, zs[j] - zw[j] / 2 - 1.4, zs[j] + zw[j] / 2 + 1.4, land(xc, zs[j] - zw[j] / 2));
  }
  b.warp(firstStreetVertex, project);
  counts.towers = towers;
  counts.infill = plan.closures.size;

  // The reference's broad red landmark: stepped wings, low domes, and an
  // asymmetric cluster of short turrets rather than two needle-like minarets.
  const mz = -(DEPTH + 70), mx = 5, my = groundY(mx, mz) - 4, k = 0.72;
  const parts = [];
  const add = (g, x, y, z, color = CLAY_RED) => {
    g.scale(k, k, k); g.translate(mx + x * k, my + y * k, mz + z * k); parts.push({ g, color });
  };
  add(new THREE.BoxGeometry(84, 12, 50), -1, -6, 1);
  for (const [x, w, h] of [[-23, 36, 25], [10, 30, 21], [33, 16, 19]]) {
    add(new THREE.BoxGeometry(w, h, 19), x, h / 2, 12);
    add(new THREE.BoxGeometry(w + 0.8, 0.8, 19.8), x, h + 0.4, 12, CLAY_RED.map(v => v * 1.06));
  }
  add(new THREE.BoxGeometry(42, 32, 27), -4, 16, -5);
  add(new THREE.BoxGeometry(23, 21, 27), -30, 10.5, 0);
  add(new THREE.BoxGeometry(22, 27, 23), 30, 13.5, 4);
  add(new THREE.BoxGeometry(40, 7, 17), -2, 31.5, 0);
  add(new THREE.CylinderGeometry(8.5, 9, 3, 24), 4, 35.5, -2);
  const dome = new THREE.SphereGeometry(9.5, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2);
  dome.scale(1, 0.7, 1); add(dome, 4, 37, -2);
  for (const [x, y, z, radius] of [[-14, 33, 7, 4.5], [22, 27, 8, 4], [-31, 21, 2, 3]]) {
    const g = new THREE.SphereGeometry(radius, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2);
    g.scale(1, 0.65, 1); add(g, x, y, z);
  }
  for (const [x, base, z, h] of [[-15, 32, -8, 17], [-34, 21, 3, 10], [28, 27, 9, 10], [37, 27, -4, 8], [9, 32, -13, 11], [-4, 35, 7, 7]]) {
    add(new THREE.CylinderGeometry(1.15, 1.8, h, 8), x, base + h / 2, z);
    add(new THREE.CylinderGeometry(1.9, 1.9, 0.9, 8), x, base + h - 2.2, z);
    add(new THREE.SphereGeometry(1.45, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), x, base + h, z);
    add(new THREE.CylinderGeometry(0.15, 0.15, 1.6, 5), x, base + h + 1.4, z);
  }
  for (const [x, y, z] of [[-39, 25, 17], [-26, 25, 17], [-10, 25, 17], [12, 21.8, 17], [34, 27, 13]]) {
    add(new THREE.BoxGeometry(1.5, 2, 1.7), x, y + 1, z);
  }
  // Dark arched recesses on the long facade remain legible in the distant view.
  for (const x of [3, 13, 24, 33]) {
    const arch = new THREE.Shape();
    arch.moveTo(-2.1, 0); arch.lineTo(2.1, 0); arch.lineTo(2.1, 6);
    arch.absarc(0, 6, 2.1, 0, Math.PI, false); arch.lineTo(-2.1, 0);
    // A visible depth separation keeps the recess planes stable at skybox range.
    add(new THREE.ShapeGeometry(arch), x, 5, 22.2, [0.24, 0.15, 0.18]);
  }
  for (const { g, color } of parts) { b.geometry(g, [0, KIND.PLAIN, 999], color); g.dispose(); }

  const [x, z] = plan.route.at(-1);
  return { geometry: b.build(), route: plan.route, plaza: { x, z }, plan, towers, counts, footprints, frontages, doorsteps, streets: { xs, xw, zs, zw }, mosque: { x: mx, y: my, z: mz } };
}

// Route through street centrelines with rounded corners, measured by arc length.
// Past either end it continues in a straight line, so a look-ahead never runs out.
export function createPath(points, radius = 3) {
  const pts = points.map(([x, z]) => new THREE.Vector2(x, z));
  const samples = [pts[0].clone()];
  for (let i = 1; i < pts.length - 1; i++) {
    const a = pts[i - 1], c = pts[i], n = pts[i + 1];
    const din = c.clone().sub(a).normalize(), dout = n.clone().sub(c).normalize();
    const p0 = c.clone().addScaledVector(din, -radius), p2 = c.clone().addScaledVector(dout, radius);
    for (let k = 0; k <= 12; k++) {
      const t = k / 12, u = 1 - t;
      samples.push(new THREE.Vector2(u * u * p0.x + 2 * u * t * c.x + t * t * p2.x, u * u * p0.y + 2 * u * t * c.y + t * t * p2.y));
    }
  }
  samples.push(pts[pts.length - 1].clone());
  const lengths = [0];
  for (let i = 1; i < samples.length; i++) lengths.push(lengths[i - 1] + samples[i].distanceTo(samples[i - 1]));
  const length = lengths[lengths.length - 1];
  const startDir = samples[1].clone().sub(samples[0]).normalize();
  const endDir = samples[samples.length - 1].clone().sub(samples[samples.length - 2]).normalize();
  function at(s) {
    if (s <= 0) return samples[0].clone().addScaledVector(startDir, s);
    if (s >= length) return samples[samples.length - 1].clone().addScaledVector(endDir, s - length);
    let lo = 0, hi = lengths.length - 1;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (lengths[mid] <= s) lo = mid; else hi = mid; }
    const t = (s - lengths[lo]) / (lengths[hi] - lengths[lo]);
    return samples[lo].clone().lerp(samples[hi], t);
  }
  return { at, length, endDir };
}
