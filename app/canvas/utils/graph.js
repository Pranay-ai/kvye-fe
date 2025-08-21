// Block cycles: adding source -> target is forbidden if a path already exists target -> source.
// Also block self-loops.
export function wouldCreateCycle(edges, source, target) {
  if (source === target) return true;

  const adj = new Map();
  for (const e of edges) {
    if (!adj.has(e.source)) adj.set(e.source, []);
    adj.get(e.source).push(e.target);
  }

  // DFS from target to see if we can reach source
  const seen = new Set([target]);
  const stack = [target];
  while (stack.length) {
    const v = stack.pop();
    if (v === source) return true;
    const outs = adj.get(v) || [];
    for (const w of outs) {
      if (!seen.has(w)) {
        seen.add(w);
        stack.push(w);
      }
    }
  }
  return false;
}