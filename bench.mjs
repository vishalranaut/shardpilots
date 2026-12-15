import { solve } from "./src/index.ts";
import { platform, arch, cpus } from "node:os";

const input = {
  capacities: { a: 12, b: 12, c: 12 },
  shards: Array.from({ length: 36 }, (_, i) => ({
    id: String(i),
    current: "a",
    eligible: ["a", "b", "c"],
  })),
};
for (let i = 0; i < 8; i++) solve(input);
const samples = [];
for (let i = 0; i < 30; i++) {
  const start = performance.now();
  solve(input);
  samples.push(performance.now() - start);
}
samples.sort((a, b) => a - b);
const quantile = (q) =>
  Number(samples[Math.ceil(samples.length * q) - 1].toFixed(5));
console.log(
  JSON.stringify(
    {
      workload: "36 shards rebalanced across three hosts",
      node: process.version,
      os: platform(),
      arch: arch(),
      cpu: cpus()[0]?.model,
      iterations: samples.length,
      warmup: 8,
      medianMs: quantile(0.5),
      p95Ms: quantile(0.95),
    },
    null,
    2,
  ),
);
