# shardpilots

A shard with only one eligible destination can force an earlier, flexible assignment to move. Compute a feasible placement with the fewest relocations and detect requests that capacity alone cannot satisfy.

## Try the example

Use Node.js 24.12 or newer. There are no runtime dependencies. Run these commands from this directory.

```sh
node src/cli.mjs example.json
node --test
node bench.mjs
```

The command also accepts JSON on stdin using `node src/cli.mjs -`. Invalid input produces a diagnostic on stderr and exit code 1.

## Development checks

Run `npm ci --ignore-scripts` and then `npm run check` to verify source formatting, strict TypeScript and all tests. Development tool versions are locked in package-lock.json.

## Input

Map host names to nonnegative integer capacities. Give every unit-size shard a unique id, a current host and a list of eligible destination hosts. A retiring source may be missing from the capacity map.

[Sample input](example.json) · [Typed API](src/index.ts)

```ts
import { solve } from "./src/index.ts"
import sample from "./example.json" with { type: "json" }
console.log(solve(sample))
```

## Reading the result

The sample moves s1 from a to b. This frees a for s2 and leaves s3 on c. An impossible request returns feasible=false and the maximum number of placeable shards. It never exposes an incomplete migration plan.

```json
{
  "feasible": true,
  "moves": 1,
  "assignments": [
    {
      "id": "s1",
      "from": "a",
      "to": "b"
    },
    {
      "id": "s2",
      "from": "a",
      "to": "a"
    },
    {
      "id": "s3",
      "from": "c",
      "to": "c"
    }
  ]
}
```

## Design

Connect a unit source to each shard, link eligible hosts at cost zero for staying and one for moving, then cap host-to-sink capacity. Augment along cheapest residual paths. Reverse edges can cancel earlier decisions and carry negative cost, so Bellman-Ford is used. With integral capacities each path adds exactly one placement.

[Architecture](docs/architecture.md) · [Decision record](docs/adr/001-engine.md)

## Test and benchmark

220 small fixtures enumerate all feasible assignments and verify feasibility, eligibility, capacities and the minimum move count. See [tests](test/core.test.mjs). The benchmark times 36 shards rebalanced across three hosts after eight warm-up calls. The [local run](validation.json) records the machine, runtime, iteration count, median and p95. Parsing and file I/O are excluded. This is one local measurement.

## Limits and next step

Worst-case runtime is O(FVE) for F placements, V vertices and E edges. Storage is O(V + E). This exact planner accepts at most 256 shards and 64 hosts. It does not schedule live transfers or model unequal shard sizes.

Next step — Add cross-zone prices.

[Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) · [Apache 2.0](LICENSE)
