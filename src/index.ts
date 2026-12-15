type Edge = { to: number; reverse: number; capacity: number; price: number };
type Shard = { id: string; current: string; eligible: string[] };
export type Input = { capacities: Record<string, number>; shards: Shard[] };

function network(size: number) {
  const graph: Edge[][] = Array.from({ length: size }, () => []);
  function link(u: number, v: number, capacity: number, price: number) {
    const e = { to: v, reverse: graph[v].length, capacity, price };
    graph[v].push({
      to: u,
      reverse: graph[u].length,
      capacity: 0,
      price: -price,
    });
    graph[u].push(e);
    return e;
  }
  // A reverse arc can refund an earlier move. Bellman-Ford handles negative refunds.
  function augment(s: number, t: number) {
    const distance = Array<number>(size).fill(Infinity);
    const prev = Array<number>(size).fill(-1);
    const via = Array<number>(size).fill(-1);
    distance[s] = 0;
    for (let pass = 1; pass < size; pass++) {
      let changed = false;
      for (let u = 0; u < size; u++) {
        if (distance[u] === Infinity) continue;
        for (const [i, e] of graph[u].entries()) {
          const cost = distance[u] + e.price;
          if (!e.capacity || cost >= distance[e.to]) continue;
          prev[e.to] = u;
          via[e.to] = i;
          distance[e.to] = cost;
          changed = true;
        }
      }
      if (!changed) break;
    }
    if (prev[t] === -1) return false;
    for (let v = t; v !== s; v = prev[v]) {
      const e = graph[prev[v]][via[v]];
      e.capacity--;
      graph[v][e.reverse].capacity++;
    }
    return true;
  }
  return { link, augment };
}

export function solve({ capacities, shards }: Input) {
  if (
    !capacities ||
    typeof capacities !== "object" ||
    Array.isArray(capacities) ||
    !Array.isArray(shards) ||
    shards.length > 256
  )
    throw Error("Invalid problem size");
  const hosts = Object.keys(capacities).sort();
  if (!hosts.length || hosts.length > 64) throw Error("Expected 1 to 64 hosts");
  const sink = shards.length + hosts.length + 1;
  const { link, augment } = network(sink + 1);
  const nodes = new Map<string, number>();
  for (const [i, name] of hosts.entries()) {
    const capacity = capacities[name];
    if (!name.trim() || !Number.isSafeInteger(capacity) || capacity < 0)
      throw Error("Invalid host capacity");
    const node = shards.length + i + 1;
    nodes.set(name, node);
    link(node, sink, capacity, 0);
  }
  const seen = new Set<string>();
  const choices = shards.map(({ id, current, eligible }, i) => {
    if (
      typeof id !== "string" ||
      !id.trim() ||
      seen.has(id) ||
      typeof current !== "string" ||
      !Array.isArray(eligible) ||
      new Set(eligible).size !== eligible.length
    )
      throw Error("Invalid shard");
    seen.add(id);
    link(0, i + 1, 1, 0);
    return [...eligible].sort().map((name) => {
      const node = nodes.get(name);
      if (node === undefined) throw Error("Unknown destination");
      return { name, edge: link(i + 1, node, 1, Number(current !== name)) };
    });
  });
  for (let i = 0; i < shards.length; i++) {
    if (!augment(0, sink)) return { feasible: false as const, maxPlaced: i };
  }
  const assignments = shards.map(({ id, current }, i) => {
    const assigned = choices[i].find((c) => c.edge.capacity === 0);
    if (!assigned) throw Error("Broken flow invariant");
    return { id, from: current, to: assigned.name };
  });
  return {
    feasible: true as const,
    moves: assignments.filter((a) => a.from !== a.to).length,
    assignments,
  };
}
