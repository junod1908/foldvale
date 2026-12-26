"use strict";
const assert = require("node:assert/strict");
const V = require("../game/src/data.js");
for (const file of ["world", "fold", "player", "weather", "npc", "tasks", "trade"])
  require("../game/src/" + file + ".js");
assert.deepEqual(V.counts, {
  regions: 12,
  landmarks: 96,
  tasks: 288,
  routes: 120,
  npcs: 36,
  vehicles: 5,
  seals: 12,
});
assert.equal(new Set(V.landmarks.map((l) => l.name)).size, 96);
assert.equal(new Set(V.routes.map((e) => [e.a, e.b, e.kind].join())).size, 120);
for (const type of new Set(V.tasks.map((t) => t.type)))
  assert.equal(V.tasks.filter((t) => t.type === type).length, 48);
assert.equal(new Set(V.tasks.map((t) => t.type)).size, 6);
const s = V.create(),
  baseline = structuredClone(s);
assert.equal(s.adjacency[0].includes(2), false);
const f = V.fold(s, 0, 2);
assert.equal(f.kind, "river");
assert.equal(s.weather[0], "thaw");
assert.equal(s.weather[2], "thaw");
assert.ok(s.adjacency[0].includes(2));
assert.ok(s.routes.some((r, i) => !r.open && baseline.routes[i].open));
assert.ok(s.routes.some((r, i) => r.open && !baseline.routes[i].open));
for (const key of ["adjacency", "regions", "prices", "routes", "weather"])
  assert.notDeepEqual(s[key], baseline[key]);
assert.equal(V.surface(s, { x: f.x, y: f.y + 48 }), "river");
V.unfold(s);
assert.deepEqual(s, baseline);
const reached = new Set([0]);
for (const i of reached) for (const j of s.adjacency[i]) reached.add(j);
assert.equal(reached.size, 12);
for (const a of V.regions)
  for (const b of V.regions) {
    if (a === b) continue;
    const trial = V.create();
    Object.assign(trial.player, { x: a.x, y: a.y });
    const crease = V.fold(trial, a.id, b.id);
    const direction = Math.sign(crease.x - a.x);
    assert.equal(V.surface(trial, crease), "ridge");
    for (let i = 0; i < 400; i++) V.move(trial, direction, 0, 1 / 60);
    assert.equal(V.nearest(trial, trial.player).id, b.id);
  }
assert.equal(V.fold(s, 5, 7).kind, "cave");
V.unfold(s);
assert.ok(V.passage(s, 1));
assert.equal(s.coins, 14);
const n = V.npc(s, V.npcs[0]);
V.tick(s, 32);
assert.ok(V.dist(n, V.npc(s, V.npcs[0])) > 0);
function arrive(l) {
  const site = V.site(s, l);
  Object.assign(s.player, { x: site.x, y: site.y, vx: 0, vy: 0 });
  V.visit(s, site);
  return site;
}
for (let r = 0; r < 12; r++) {
  const partner = r === 0 ? 2 : r === 2 ? 0 : r === 5 ? 1 : 5;
  V.fold(s, r, partner);
  const id = V.sealHint(s, r).id;
  arrive(id);
  assert.equal(V.complete(s, id * 3), true);
  assert.equal(V.complete(s, id * 3), false);
  arrive(8 * r);
  assert.ok(s.seals.includes(r));
}
assert.equal(V.finish(structuredClone(s)), "Gentle Continent");
V.unfold(s);
assert.equal(V.finish(structuredClone(s)), "Wild Sheet");
for (let i = 0; i < 3; i++) {
  arrive(1);
  V.trade(s);
  arrive(89);
  V.trade(s);
}
V.fold(s, 5, 1);
assert.equal(V.finish(s), "Crease Empire");
assert.equal(V.unfold(s), false);
const lost = V.create();
V.tick(lost, 1800);
assert.equal(lost.ending, "Storm Fold");
console.log(
  "PASS · counts, routes, all 132 fold crossings, thaw, restoration, NPCs, ferry, seals, trade and endings",
);
const all = V.create();
V.tick(all, 80);
assert.ok(V.night(all));
for (const r of V.regions) {
  V.fold(all, r.id, (r.id + 1) % 12);
  for (const l of V.landmarks.filter((l) => l.region === r.id)) V.visit(all, l);
  for (const t of V.tasks.filter((t) => Math.floor(t.site / 8) === r.id)) {
    const site = V.site(all, t.site);
    Object.assign(all.player, { x: site.x, y: site.y, vehicle: t.vehicle });
    assert.ok(V.complete(all, t.id), t.type + " at " + site.name);
  }
}
assert.equal(all.done.length, 288);
console.log("PASS · all 288 task predicates and rewards");
