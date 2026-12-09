// Run with `node scripts/check-walk.mjs`. No installed packages are needed.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const root = new URL('../', import.meta.url);
const moduleURL = text => `data:text/javascript;base64,${Buffer.from(text).toString('base64')}`;
const { createWalker } = await import(moduleURL(await readFile(new URL('walk.js', root), 'utf8')));

// A wall across a sloping street: verify stop, slide, frame-stall handling, and height.
const ground = (x, z) => -z * 0.2;
const walker = createWalker([[-2, 2, -4, -3]], ground);
assert(walker.place(0, 0));
for (let i = 0; i < 240; i++) walker.move(1, 0, 1 / 60, true);
assert(walker.state.z > -2.67 && walker.state.z < -2.5, 'Stop at the wall with body clearance');
const stopped = walker.state.z;
walker.move(1, 0, 10, true);
assert.equal(walker.state.z, stopped, 'A stalled frame must not tunnel through a wall');
for (let i = 0; i < 20; i++) walker.move(1, 1, 1 / 60);
assert(walker.state.x > 0.6, 'Diagonal movement must slide along the wall');
assert.equal(walker.pose().position[1], ground(walker.state.x, walker.state.z) + 1.65);
assert(!walker.place(0, -3.5), 'Reject a spawn inside a building');
walker.look(0, -100);
assert(walker.state.pitch < Math.PI / 2, 'Keep the view upright');
assert(walker.blocked(183, 0) && walker.blocked(0, -358), 'Keep walking within the city');

// A walker moving due east meets a diagonal frontage and slides north along it.
const diagonal = createWalker([[[0, 0], [5, -5], [4, -6], [-1, -1]]], ground);
assert(diagonal.place(0, -3, -Math.PI / 2));
for (let i = 0; i < 90; i++) diagonal.move(1, 0, 1 / 60);
assert(diagonal.state.x > 2.5 && diagonal.state.z < -5, 'Slide along an angled wall');
assert(!diagonal.blocked(diagonal.state.x, diagonal.state.z));

// Check the actual seeded city, not just a rectangular fixture.
const three = moduleURL(await readFile(new URL('vendor/threejs/three.module.min.js', root), 'utf8'));
const planURL = moduleURL(await readFile(new URL('plan.js', root), 'utf8'));
const citySource = (await readFile(new URL('city.js', root), 'utf8')).replace("from 'three'", `from '${three}'`)
  .replace("from './plan.js'", `from '${planURL}'`);
const cityURL = moduleURL(citySource);
const { buildCity, createPath, groundY } = await import(cityURL);
const streetSource = (await readFile(new URL('streets.js', root), 'utf8'))
  .replace("from 'three'", `from '${three}'`).replace("from './city.js'", `from '${cityURL}'`);
const { buildStreets } = await import(moduleURL(streetSource));
const distTo = (a,b) => Math.hypot(a[0]-b[0], a[1]-b[1]);
for (const seed of [7, 19, 42]) {
  const city = buildCity(seed), path = createPath(city.route);
  const streets = buildStreets(city, seed);
  const w = createWalker(city.footprints, groundY, streets);
  let clear = 0;
  for (let distance = 0; distance <= path.length; distance += 0.25) {
    const point = path.at(distance);
    assert(!w.blocked(point.x, point.y), `Seed ${seed}: route obstructed at ${distance} m`);
    clear++;
  }
  const start = path.at(40), ahead = path.at(42);
  assert(w.place(start.x, start.y, Math.atan2(start.x - ahead.x, start.y - ahead.y)));
  for (let i = 0; i < 180; i++) w.move(1, 0, 1 / 60);
  assert(Math.abs(w.state.distance - 9.6) < 0.001, 'Walk at 3.2 m/s through the entrance');
  assert(!w.blocked(w.state.x, w.state.z));
  assert.equal(w.pose().position[1], streets.heightAt(w.state.x, w.state.z) + 1.65);
  assert(streets.counts.treads > 0 && streets.counts.gutterSegments > 0);
  // In a skewed street the front and back of each tread still have the same
  // two heights. Approach the closest flight to the spawn along its own bearing.
  const middle = ([x,z], [u,v]) => [(x+u)/2, (z+v)/2];
  const dist = ([x,z]) => Math.hypot(x-start.x, z-start.y);
  const treads = streets.surfaces.filter(({ heights: [a,b,c,d] }) => a === d && b === c && a !== b);
  treads.sort((a,b) => dist(a.points[0]) - dist(b.points[0]));
  const { points, heights } = treads[0];
  const front = middle(points[0], points[1]), back = middle(points[2], points[3]);
  const [x,z] = middle(points[0], points[2]);
  assert(Math.abs(streets.heightAt(x,z) - (heights[0]+heights[2])/2) < 1e-6, 'Height follows the rendered diagonal');
  const yaw = Math.atan2(front[0]-back[0], front[1]-back[1]);
  assert(w.place(front[0]+0.12*Math.sin(yaw), front[1]+0.12*Math.cos(yaw), yaw));
  for (let i = 0; i < 32; i++) w.move(1, 0, 1 / 60);
  assert(w.state.distance > Math.hypot(front[0]-back[0], front[1]-back[1])+0.12, 'Cross the stair riser');
  for (let i = 0; i < 32; i++) w.move(-1, 0, 1 / 60);
  assert(Math.hypot(w.state.x-front[0], w.state.z-front[1]) < 0.13, 'Descend the same stair');
  for (const { footprint } of streets.obstacles) {
    assert(w.blocked(...middle(footprint[0], footprint[2])), 'Street props have solid collision');
  }

  // Turn off at the first junction, walk until the house stops the walker,
  // then backtrack out of the blind alley.
  const { xs, zs, zw } = city.streets;
  const entry = city.route[2];
  const c = xs.findIndex(x => distTo(city.plan.world(x,zs[1]), entry) < 1e-6);
  const closure = city.plan.closures.get(`x,${c-1},1`);
  assert(closure, 'First side alley has a closed end');
  const point = x => city.plan.world(x, zs[1]);
  const end = point(closure[1]), exit = point(xs[c]);
  const length = distTo(end, exit);
  assert(length > 4);
  for (const side of [-0.4, 0, 0.4]) {
    assert(w.blocked(...city.plan.world((closure[0]+closure[1])/2, zs[1]+zw[1]*side)), 'Infill spans the lane');
  }
  assert(w.place(...exit, Math.atan2(exit[0]-end[0], exit[1]-end[1])));
  for (let i = 0; i < (length+0.5)/0.16; i++) w.move(1, 0, 0.05);
  assert(distTo([w.state.x,w.state.z], end) < 2, `Reach facing wall in seed ${seed}: ${end}, reached ${w.state.x},${w.state.z}, length ${length}`);
  w.state.yaw = Math.atan2(exit[0] - w.state.x, exit[1] - w.state.z);
  for (let i = 0; i < length/0.16; i++) w.move(-1, 0, 0.05);
  assert(distTo([w.state.x,w.state.z], exit) < 3, `Retrace alley in seed ${seed}: goal ${exit}, reached ${w.state.x},${w.state.z}, length ${length}`);
  city.geometry.dispose();
  streets.geometry.dispose();
  console.log(`Seed ${seed}: ${city.towers} towers, ${city.plan.closures.size} infills, ${path.length.toFixed(1)} m route, ${clear} positions clear; blind alley, stairs, height, and ${streets.obstacles.length} prop colliders pass.`);
}
console.log('Wall collision, sliding, frame stalls, spawn, pitch, and boundary checks pass.');

const { createGlide } = await import(moduleURL(await readFile(new URL('glide.js', root), 'utf8')));
const glide = createGlide([60, 30, 260], [0, 26, 150], [0, 9, 58], [0, 4, -12]);
assert.deepEqual(glide.pose().position, [60, 30, 260]);
glide.state.target = 1;
let previous = 0;
for (let i = 0; i < 900; i++) {
  glide.update(1 / 60);
  assert(glide.state.progress >= previous && glide.state.progress <= 1);
  previous = glide.state.progress;
}
assert.deepEqual(glide.pose().position, [0, 4, -12]);
glide.state.target = 0;
for (let i = 0; i < 900; i++) glide.update(1 / 60);
assert.deepEqual(glide.pose().position, [60, 30, 260]);
console.log('Glide reaches both endpoints without overshooting.');
