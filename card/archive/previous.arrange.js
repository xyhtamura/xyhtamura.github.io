// Applies the picks to one section's works: the saved order first, then anything
// new in the manifest's order. A work the picks have not seen follows its own "off".
export function arrange(works, picks = {}) {
  const rank = new Map((picks.order || []).map((id, i) => [id, i]));
  const off = new Set(picks.off || []);
  const at = work => rank.get(work.id) ?? Number.MAX_SAFE_INTEGER;
  return [...works]
    .sort((a, b) => at(a) - at(b))
    .map(work => ({ ...work, on: rank.has(work.id) ? !off.has(work.id) : !work.off }));
}
