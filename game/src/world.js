"use strict";
(function (V) {
  const nearest = (s, p) => s.regions.reduce((a, b) => (V.dist(a, p) < V.dist(b, p) ? a : b));
  function site(s, id) {
    const l = V.landmarks[id],
      r = s.regions[l.region];
    return { ...l, x: r.x + l.x, y: r.y + l.y };
  }
  function coast(r, i) {
    const a = (i * Math.PI) / 12,
      k = 1 + 0.067 * Math.sin(i * 7 + r.id) + 0.05 * Math.cos(i * 3);
    return [600 * Math.cos(a) * k, 520 * Math.sin(a) * k];
  }
  function land(r, p) {
    const x = p.x - r.x,
      y = p.y - r.y;
    let inside = false;
    for (let i = 0; i < 24; i++) {
      const [a, b] = coast(r, i),
        [c, d] = coast(r, (i + 1) % 24);
      if (b > y !== d > y && x < a + ((c - a) * (y - b)) / (d - b)) inside = !inside;
    }
    return inside;
  }
  function surface(s, p) {
    const r = nearest(s, p),
      f = s.fold;
    if (f && Math.abs(p.x - f.x) < 270 && Math.abs(p.y - f.y) < 85)
      return f.kind === "river" && p.y > f.y + 20 ? "river" : "ridge";
    if (land(r, p)) return "land";
    for (const e of s.routes) {
      if (!e.open || e.kind !== "road") continue;
      const a = s.regions[e.a],
        b = s.regions[e.b],
        dx = b.x - a.x,
        dy = b.y - a.y;
      const t = ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy);
      if (t >= 0 && t <= 1 && Math.hypot(p.x - a.x - t * dx, p.y - a.y - t * dy) < 43) return "road";
    }
    return "sea";
  }
  Object.assign(V, { nearest, site, coast, land, surface });
})(typeof Vale === "undefined" ? require("./data.js") : Vale);
