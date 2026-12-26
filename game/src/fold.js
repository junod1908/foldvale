"use strict";
(function (V) {
  function create() {
    const s = {
      player: { x: 0, y: 40, vx: 0, vy: 0, vehicle: 0 },
      elapsed: 0,
      coins: 16,
      cargo: null,
      done: [],
      seen: [],
      seals: [],
      bonds: [],
      sales: 0,
      fold: null,
      ending: null,
    };
    rebuild(s);
    return s;
  }
  function rebuild(s) {
    const f = s.fold;
    s.regions = V.regions.map((r) => ({ ...r }));
    if (f) {
      const a = s.regions[f.a],
        b = s.regions[f.b];
      const dir = a.id % 4 < 2 ? 1 : -1;
      const slot = s.regions[a.id + dir];
      if (slot !== b) Object.assign(slot, { x: b.x, y: b.y });
      b.x = a.x + dir * 1240;
      b.y = a.y;
      const melt = [a, b].some((r) => r.biome === "desert") && [a, b].some((r) => r.weather === "snow");
      f.kind = melt ? "river" : (a.id + b.id) % 3 === 0 ? "cave" : "ridge";
      a.weather = b.weather = melt ? "thaw" : a.weather + " + " + b.weather;
      f.x = (a.x + b.x) / 2;
      f.y = a.y;
    }
    // Binding pulls the page edges into a single landmass. Wild Sheet keeps the straits.
    const united = ["Gentle Continent", "Crease Empire"].includes(s.ending);
    if (united) {
      const hub = s.ending === "Crease Empire" ? f.a : 5;
      for (const r of s.regions) {
        const slot = r.id === hub ? 5 : r.id === 5 ? hub : r.id;
        r.x = ((slot % 4) - 1.5) * 1050 + 795;
        r.y = (Math.floor(slot / 4) - 1) * 890;
      }
    }
    s.adjacency = s.regions.map(() => []);
    s.routes = V.routes.map((edge) => {
      const { a, b, kind } = edge,
        d = V.dist(s.regions[a], s.regions[b]);
      const joined = !united && f && [a, b].includes(f.a) && [a, b].includes(f.b);
      const open = united
        ? kind === "road" && d < 1100
        : kind === "road"
          ? d < 1660 && (!f || joined || (a !== f.b && b !== f.b))
          : d < 2450 && !joined;
      if (open && kind === "road") {
        s.adjacency[a].push(b);
        s.adjacency[b].push(a);
      }
      return { ...edge, open, kind: joined && kind === "road" ? f.kind : kind };
    });
    V.tick(s, 0);
    if (s.ending) s.weather = s.regions.map((r) => r.weather);
    s.prices = s.adjacency.map(
      (adj, i) => 12 + i * 2 - adj.length + (f && [f.a, f.b].includes(i) ? -5 : 0),
    );
  }
  function fold(s, a, b) {
    if (s.ending || a === b || !V.regions[a] || !V.regions[b]) return false;
    // Carry the traveler with the selected sheet, including displaced neighbors.
    const p = s.player,
      old = V.nearest(s, p),
      id = old.id;
    s.fold = { a, b };
    rebuild(s);
    p.x += s.regions[id].x - old.x;
    p.y += s.regions[id].y - old.y;
    return s.fold;
  }
  function unfold(s) {
    if (!s.fold || s.ending) return false;
    const p = s.player,
      r = V.nearest(s, p);
    s.fold = null;
    rebuild(s);
    p.x += s.regions[r.id].x - r.x;
    p.y += s.regions[r.id].y - r.y;
    return true;
  }
  function finish(s) {
    if (s.seals.length !== 12 || s.ending) return false;
    const hub = s.fold && s.bonds.filter((pair) => pair.includes(s.fold.a)).length >= 3 && s.sales >= 3;
    s.ending = !s.fold ? "Wild Sheet" : hub ? "Crease Empire" : "Gentle Continent";
    rebuild(s);
    return s.ending;
  }
  Object.assign(V, { create, rebuild, fold, unfold, finish });
})(typeof Vale === "undefined" ? require("./data.js") : Vale);
