"use strict";
(function (V) {
  function tick(s, dt) {
    if (s.ending) return;
    s.elapsed += dt;
    if (s.elapsed >= 1800) s.ending = "Storm Fold";
    const phase = Math.floor(s.elapsed / 45);
    s.weather = s.regions.map((r) =>
      phase && (phase + r.id) % 4 === 0 && !r.weather.includes("+") && r.weather !== "thaw"
        ? "rain"
        : r.weather,
    );
  }
  const night = (s) => (s.elapsed + 60) % 180 > 137 || (s.elapsed + 60) % 180 < 38;
  Object.assign(V, { tick, night });
})(typeof Vale === "undefined" ? require("./data.js") : Vale);
