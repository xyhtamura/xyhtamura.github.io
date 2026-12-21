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

export function build(groups, picks) {
  const result = groups.map(g => ({ ...g, works: [] }));
  const byId = new Map(result.map(g => [g.id, g]));
  for (const group of groups) {
    for (const work of group.works) {
      (byId.get(picks.sections?.[work.id]) || byId.get(group.id)).works.push(work);
    }
  }
  for (const work of picks.added || []) byId.get(work.section)?.works.push(work);
  return result.map(g => ({ ...g, works: arrange(g.works, picks) }));
}
