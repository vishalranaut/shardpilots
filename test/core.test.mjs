import { test } from "node:test";
import assert from "node:assert/strict";
import { solve } from "../src/index.ts";
import example from "../example.json" with { type: "json" };

test("residual edges route around an earlier choice", () => {
  const r = solve(example);
  assert.equal(r.moves, 1);
  assert.deepEqual(
    r.assignments.map((a) => a.to),
    ["b", "a", "c"],
  );
});
test("infeasibility can arise even with spare capacity", () => {
  assert.deepEqual(solve({ ...example, capacities: { a: 1, b: 0, c: 6 } }), {
    feasible: false,
    maxPlaced: 2,
  });
  assert.deepEqual(solve({ ...example, shards: [] }), {
    feasible: true,
    moves: 0,
    assignments: [],
  });
});
test("invalid capacities and ambiguous shard data fail", () => {
  assert.throws(() => solve({ ...example, capacities: { a: -1 } }));
  assert.throws(() =>
    solve({ ...example, shards: [...example.shards, example.shards[0]] }),
  );
  assert.throws(() => solve({ ...example, capacities: { a: 2 } }));
});
test("220 small placements agree with exhaustive feasible assignments", () => {
  let seed = 871;
  const rand = (n) => (seed = (seed * 16807) % 2147483647) % n;
  for (let i = 0; i < 220; i++) {
    const hosts = ["a", "b", "c"];
    const capacities = Object.fromEntries(hosts.map((h) => [h, rand(4)]));
    const shards = Array.from({ length: 1 + rand(6) }, (_, k) => ({
      id: String(k),
      current: hosts[rand(3)],
      eligible: hosts.filter(() => rand(3) > 0),
    }));
    const state = { capacities, shards };
    const saved = JSON.stringify(state);
    const actual = solve(state);
    assert.equal(JSON.stringify(state), saved);
    function cost(i) {
      if (i === shards.length) return 0;
      let best = Infinity;
      for (const h of shards[i].eligible) {
        if (!capacities[h]) continue;
        capacities[h]--;
        best = Math.min(best, cost(i + 1) + Number(h !== shards[i].current));
        capacities[h]++;
      }
      return best;
    }
    const expected = cost(0);
    assert.equal(actual.feasible, Number.isFinite(expected));
    if (actual.feasible) {
      assert.equal(actual.moves, expected);
      assert.equal(actual.assignments.length, shards.length);
      for (const a of actual.assignments) {
        assert.ok(shards[+a.id].eligible.includes(a.to));
        assert.ok(--capacities[a.to] >= 0);
      }
    }
  }
});
