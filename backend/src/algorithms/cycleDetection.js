/**
 * Iterative DFS over a directed graph (an explicit stack, so very deep
 * networks cannot overflow the call stack). Every edge that points back to a
 * hub on the current DFS path closes a cycle. Returns up to `limit` cycles,
 * each with its first hub repeated at the end: ["A", "B", "C", "A"].
 */
function findCycles(graph, limit = 50) {
  const visited = new Set();
  const position = new Map(); // hub -> index on the current DFS path
  const path = [];
  const cycles = [];

  for (const start of graph.keys()) {
    if (visited.has(start)) continue;
    const stack = [{ node: start, next: 0 }];
    visited.add(start);
    position.set(start, 0);
    path.push(start);

    while (stack.length) {
      const frame = stack[stack.length - 1];
      const edges = graph.get(frame.node) || [];
      if (frame.next === edges.length) {
        stack.pop();
        path.pop();
        position.delete(frame.node);
        continue;
      }
      const { node } = edges[frame.next++];
      if (position.has(node)) {
        cycles.push([...path.slice(position.get(node)), node]);
        if (cycles.length === limit) return cycles;
      } else if (!visited.has(node)) {
        visited.add(node);
        position.set(node, path.length);
        path.push(node);
        stack.push({ node, next: 0 });
      }
    }
  }
  return cycles;
}

/** First cycle found, or an empty array. */
function detectCycle(graph) {
  return findCycles(graph, 1)[0] || [];
}

/**
 * Every hub that sits on at least one cycle. Uses Tarjan's DFS: a hub is on a
 * cycle exactly when its strongly connected component has more than one hub
 * (or it links to itself). O(V + E), and complete even if findCycles is capped.
 */
function findHubsInCycles(graph) {
  const index = new Map();
  const low = new Map();
  const onStack = new Set();
  const component = [];
  const affected = [];
  let counter = 0;

  const open = (node) => {
    index.set(node, counter);
    low.set(node, counter);
    counter += 1;
    component.push(node);
    onStack.add(node);
    return { node, next: 0 };
  };

  for (const start of graph.keys()) {
    if (index.has(start)) continue;
    const stack = [open(start)];
    while (stack.length) {
      const frame = stack[stack.length - 1];
      const edges = graph.get(frame.node) || [];
      if (frame.next < edges.length) {
        const { node } = edges[frame.next++];
        if (!index.has(node)) stack.push(open(node));
        else if (onStack.has(node)) low.set(frame.node, Math.min(low.get(frame.node), index.get(node)));
        continue;
      }
      stack.pop();
      const parent = stack[stack.length - 1];
      if (parent) low.set(parent.node, Math.min(low.get(parent.node), low.get(frame.node)));
      if (low.get(frame.node) === index.get(frame.node)) {
        const members = [];
        let member;
        do {
          member = component.pop();
          onStack.delete(member);
          members.push(member);
        } while (member !== frame.node);
        const linksToItself = edges.some((edge) => edge.node === frame.node);
        if (members.length > 1 || linksToItself) for (const hub of members) affected.push(hub);
      }
    }
  }
  return affected;
}

module.exports = { detectCycle, findCycles, findHubsInCycles };
