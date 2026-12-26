"use strict";
(function (V) {
  function npc(s, n) {
    const k = (s.elapsed / 30 + 2) % 6,
      i = Math.floor(k),
      t = Math.min(1, (k - i) * 3);
    const at = (j) => V.site(s, n.region * 8 + n.routine[j % 6]),
      a = at(i),
      b = at(i + 1);
    return { ...n, x: a.x + (b.x - a.x) * t + 54, y: a.y + (b.y - a.y) * t + 38 };
  }
  Object.assign(V, { npc });
})(typeof Vale === "undefined" ? require("./data.js") : Vale);
