# Execution model

```mermaid
flowchart TD
  A["JSON file or stdin"] --> B["Parse input"]
  B --> C["Validate flow graph input"]
  C --> D["shortest augmenting paths"]
  D --> E["residual rerouting"]
  E --> F["infeasibility detection"]
  C -->|invalid| G["Exit with status 1"]
  F --> H["JSON result"]
```

Connect a unit source to each shard, link eligible hosts at cost zero for staying and one for moving, then cap host-to-sink capacity. Augment along cheapest residual paths. Reverse edges can cancel earlier decisions and carry negative cost, so Bellman-Ford is used. With integral capacities each path adds exactly one placement.

## Operating limits

Worst-case runtime is O(FVE) for F placements, V vertices and E edges. Storage is O(V + E). This exact planner accepts at most 256 shards and 64 hosts. It does not schedule live transfers or model unequal shard sizes.
