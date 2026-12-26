"use strict";
(function (V) {
  // Each coast keeps a different part of its seal at a working landmark.
  const keys = [0, 5, 0, 7, 3, 0, 0, 0, 2, 1, 6, 4];
  function sealHint(s, r) {
    const key = keys[r];
    const complete = s.done.some((id) =>
      key ? Math.floor(id / 3) === r * 8 + key : Math.floor(id / 24) === r,
    );
    const kind = [0, 2].includes(r) ? "river" : r === 7 ? "cave" : null;
    const active = s.fold && [s.fold.a, s.fold.b].includes(r) && (!kind || kind === s.fold.kind);
    const action =
      kind === "river"
        ? "Fold ice & desert"
        : kind === "cave"
          ? "Open a cave fold"
          : "Link in Fold Engine";
    return {
      id: r * 8 + (complete ? 0 : key),
      ready: complete && active,
      text: s.seals.includes(r)
        ? "Seal recovered"
        : !complete
          ? key
            ? "Task at " + V.landmarks[r * 8 + key].name
            : "Finish a local task"
          : !active
            ? action
            : "Claim at sanctum",
    };
  }
  function visit(s, l) {
    if (!s.seen.includes(l.id)) s.seen.push(l.id);
    if (l.id % 8 === 0 && !s.seals.includes(l.region)) {
      const hint = sealHint(s, l.region);
      if (!hint.ready) return hint.text;
      s.seals.push(l.region);
      const pair = [s.fold.a, s.fold.b];
      if (!s.bonds.some((b) => b.includes(pair[0]) && b.includes(pair[1]))) s.bonds.push(pair);
      s.coins += 15;
      return V.seals[l.region] + " recovered  ·  +15 gold";
    }
    return l.name;
  }
  function objective(t) {
    return [
      "Record this site",
      "Donate 4 gold",
      "Tune the active local fold",
      "Arrive by " + V.vehicles[t.vehicle],
      "Visit " + V.landmarks[t.origin].name + " first",
      "Watch at night",
    ][(t.id % 3) * 2 + (t.site % 2)];
  }
  function complete(s, id) {
    const t = V.tasks[id],
      l = V.nearby(s);
    if (!l || l.id !== t.site || s.done.includes(id)) return false;
    const ok = {
      Survey: true,
      Supply: s.coins >= 4,
      Resonate: s.fold && [s.fold.a, s.fold.b].includes(l.region),
      Relay: s.player.vehicle === t.vehicle,
      Courier: s.seen.includes(t.origin),
      Watch: V.night(s),
    };
    if (!ok[t.type]) return false;
    s.done.push(id);
    s.coins += [5, 8, 10][id % 3] - (t.type === "Supply" ? 4 : 0);
    return true;
  }

  Object.assign(V, { sealHint, visit, objective, complete });
})(typeof Vale === "undefined" ? require("./data.js") : Vale);
