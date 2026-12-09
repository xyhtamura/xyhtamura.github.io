// Reversible camera approach. Progress is separate from the sequence timeline.
export function createGlide(far, control, near, street) {
  const state = { progress: 0, target: 0, yaw: 0, pitch: 0 };
  const smooth = t => t * t * (3 - 2 * t);
  function update(dt) {
    const delta = state.target - state.progress;
    const step = Math.min(Math.abs(delta) * (1 - Math.exp(-5 * dt)), dt * 0.16);
    state.progress += Math.sign(delta) * step;
    if (Math.abs(delta) < 0.00001) state.progress = state.target;
  }
  function aim(dx, dy) {
    state.yaw = Math.max(-1.2, Math.min(1.2, state.yaw - dx));
    state.pitch = Math.max(-0.65, Math.min(0.8, state.pitch - dy));
  }
  function pose() {
    const p = state.progress;
    if (p <= 0.72) {
      const t = smooth(p / 0.72), u = 1 - t;
      return { position: far.map((v, i) => u * u * v + 2 * u * t * control[i] + t * t * near[i]),
        fov: 16 + 29 * t };
    }
    const t = smooth((p - 0.72) / 0.28);
    return { position: near.map((v, i) => v + (street[i] - v) * t), fov: 45 + 27 * t };
  }
  return { state, update, aim, pose };
}
