# Decision 1 · shortest augmenting paths

Accepted for the local engine.

## Problem

A shard with only one eligible destination can force an earlier, flexible assignment to move. Compute a feasible placement with the fewest relocations and detect requests that capacity alone cannot satisfy.

## Decision

Connect a unit source to each shard, link eligible hosts at cost zero for staying and one for moving, then cap host-to-sink capacity. Augment along cheapest residual paths. Reverse edges can cancel earlier decisions and carry negative cost, so Bellman-Ford is used. With integral capacities each path adds exactly one placement.

## Consequences

Worst-case runtime is O(FVE) for F placements, V vertices and E edges. Storage is O(V + E). This exact planner accepts at most 256 shards and 64 hosts. It does not schedule live transfers or model unequal shard sizes.

## Validation

220 small fixtures enumerate all feasible assignments and verify feasibility, eligibility, capacities and the minimum move count.
