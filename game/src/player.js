"use strict";
(function (V) {
  const water = (g) => g === "sea" || g === "river";
  function move(s, dx, dy, dt) {
    const p = s.player,
      v = p.vehicle,
      len = Math.max(1, Math.hypot(dx, dy));
    const ground = V.surface(s, p);
    const speed =
      [230, 405, ground === "road" ? 660 : 340, water(ground) ? 560 : 95, 310][v] *
      (ground === "ridge" && v === 0 ? 0.74 : 1);
    const blend = 1 - Math.exp(-dt * [13, 4, 7, 5, 6][v]);
    p.vx += ((dx / len) * speed - p.vx) * blend;
    p.vy += ((dy / len) * speed - p.vy) * blend;
    const weather = s.weather[V.nearest(s, p).id];
    if (v === 4 && /wind|storm|rain/.test(weather)) {
      p.vx += (dx * 245 * blend) / len;
      p.vy += (dy * 245 * blend) / len;
    }
    const was = { ...p };
    for (const axis of ["x", "y"]) {
      const velocity = "v" + axis;
      p[axis] += p[velocity] * dt;
      if (
        p.x < -2400 ||
        p.x > 4100 ||
        Math.abs(p.y) > 2180 ||
        ([0, 2].includes(v) && water(V.surface(s, p)) && !water(ground))
      ) {
        p[axis] = was[axis];
        p[velocity] = 0;
      }
    }
    if (Math.abs(p.vx) > 18) p.face = Math.sign(p.vx);
    p.walk = (p.walk || 0) + V.dist(p, was) * 0.05;
  }
  function cycle(s) {
    const p = s.player;
    do {
      p.vehicle = (p.vehicle + 1) % 5;
    } while ([0, 2].includes(p.vehicle) && water(V.surface(s, p)));
    return V.vehicles[p.vehicle];
  }
  function nearby(s) {
    const r = V.nearest(s, s.player),
      sites = V.landmarks.slice(r.id * 8, r.id * 8 + 8).map((l) => V.site(s, l.id));
    const l = sites.sort((a, b) => V.dist(a, s.player) - V.dist(b, s.player))[0];
    return V.dist(l, s.player) < 130 ? l : null;
  }
  Object.assign(V, { move, cycle, nearby });
})(typeof Vale === "undefined" ? require("./data.js") : Vale);
