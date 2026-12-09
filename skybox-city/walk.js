// Grounded movement, independent of rendering and browser input.
export function createWalker(footprints, groundY, options = {}) {
  const heightAt = options.heightAt ?? groundY;
  const radius = 0.34;
  const state = { x: 0, z: 0, yaw: 0, pitch: 0, distance: 0 };
  const walls = new Map(), cellSize = 12;
  for (const footprint of [...footprints, ...(options.obstacles ?? []).map(o => o.footprint ?? o.rect)]) {
    let points = footprint;
    if (typeof points[0] === 'number') {
      const [x0, x1, z0, z1] = points;
      points = [[x0, z1], [x1, z1], [x1, z0], [x0, z0]];
    }
    const xs = points.map(p => p[0]), zs = points.map(p => p[1]);
    for (let x = Math.floor((Math.min(...xs) - radius) / cellSize); x <= Math.floor((Math.max(...xs) + radius) / cellSize); x++)
      for (let z = Math.floor((Math.min(...zs) - radius) / cellSize); z <= Math.floor((Math.max(...zs) + radius) / cellSize); z++) {
        const key = `${x},${z}`;
        if (!walls.has(key)) walls.set(key, []);
        walls.get(key).push(points);
      }
  }
  // Return the contacted edge so an oblique movement can slide along its bearing.
  // A boundary or a spawn inside a polygon has no sliding direction.
  function contact(x, z) {
    if (Math.abs(x) > 182 || z < -357 || z > 55) return true;
    for (const points of walls.get(`${Math.floor(x / cellSize)},${Math.floor(z / cellSize)}`) ?? []) {
      let inside = true;
      for (let i = 0; i < points.length; i++) {
        const [ax, az] = points[i], [bx, bz] = points[(i + 1) % points.length];
        const dx = bx - ax, dz = bz - az, px = x - ax, pz = z - az;
        if (dx * pz - dz * px > 0) inside = false;
        const t = Math.max(0, Math.min(1, (px * dx + pz * dz) / (dx * dx + dz * dz)));
        if ((px - t * dx) ** 2 + (pz - t * dz) ** 2 < radius * radius) return [dx, dz];
      }
      if (inside) return true;
    }
    return false;
  }
  const blocked = (x, z) => Boolean(contact(x, z));
  function place(x, z, yaw = 0, pitch = 0) {
    if (blocked(x, z)) return false;
    Object.assign(state, { x, z, yaw, pitch, distance: 0 });
    return true;
  }
  function look(dx, dy) {
    state.yaw -= dx;
    state.pitch = Math.max(-1.42, Math.min(1.42, state.pitch - dy));
  }
  function move(forward, right, dt, fast = false) {
    const length = Math.hypot(forward, right);
    if (!length || dt <= 0) return;
    const distance = Math.min(dt, 0.1) * (fast ? 6 : 3.2);
    const dx = (-Math.sin(state.yaw) * forward + Math.cos(state.yaw) * right) / length * distance;
    const dz = (-Math.cos(state.yaw) * forward - Math.sin(state.yaw) * right) / length * distance;
    const steps = Math.ceil(distance / 0.1);
    for (let i = 0; i < steps; i++) {
      const x = state.x, z = state.z;
      let sx = dx / steps, sz = dz / steps;
      const hit = contact(x + sx, z + sz);
      if (hit) {
        if (!Array.isArray(hit)) break;
        const [ex, ez] = hit;
        const along = (sx * ex + sz * ez) / (ex * ex + ez * ez);
        sx = ex * along;
        sz = ez * along;
        if (blocked(x + sx, z + sz)) break;
      }
      if (heightAt(x + sx, z + sz) - heightAt(x, z) >= 0.32) break;
      state.x += sx;
      state.z += sz;
      state.distance += Math.hypot(state.x - x, state.z - z);
    }
  }
  function pose() {
    const y = heightAt(state.x, state.z) + 1.65;
    return {
      position: [state.x, y, state.z],
      target: [state.x - Math.sin(state.yaw) * Math.cos(state.pitch),
        y + Math.sin(state.pitch), state.z - Math.cos(state.yaw) * Math.cos(state.pitch)],
    };
  }
  return { state, blocked, place, look, move, pose };
}
