"use strict";
const Vale = {};
(function (V) {
  const rows = [
    ["Rimefell", "ice", "snow", "#b9e7ec", "#749fc4", "Aurora"],
    ["Bellwood", "forest", "mist", "#94c984", "#42887b", "Finch"],
    ["Saffron", "desert", "heat", "#ffcc72", "#d98655", "Amber"],
    ["Roseport", "coast", "rain", "#f7ac89", "#bb6473", "Conch"],
    ["Highmere", "moor", "wind", "#b9b4df", "#65679a", "Heather"],
    ["Sunvale", "grass", "sun", "#cedf75", "#699f62", "Dawn"],
    ["Jade Keys", "reef", "rain", "#83dfb4", "#219e94", "Pearl"],
    ["Ashspire", "volcano", "ash", "#e68869", "#914864", "Ember"],
    ["Blueglass", "glacier", "snow", "#90cfe7", "#577fae", "Mirror"],
    ["Ochre Bay", "savanna", "sun", "#edb951", "#c37840", "Honey"],
    ["Lotus Fen", "swamp", "fog", "#a4ce9c", "#498991", "Heron"],
    ["Starfall", "night", "storm", "#b592c9", "#685394", "Comet"],
  ];
  const regions = rows.map(([name, biome, weather, light, dark, stem], id) => ({
    id,
    name,
    biome,
    weather,
    light,
    dark,
    stem,
    x: ((id % 4) - 1) * 1580 + (Math.floor(id / 4) - 1) * 180,
    y: (Math.floor(id / 4) - 1) * 1320 + (((id % 4) + 1) % 2) * 128,
  }));
  const sites = ["Sanctum", "Market", "Beacon", "Mill", "Citadel", "Grove", "Observatory", "Harbor"];
  const offsets = [
    [0, -70],
    [-315, 40],
    [350, -202],
    [-324, -254],
    [45, -366],
    [358, 115],
    [-162, 315],
    [180, 330],
  ];
  const landmarks = regions.flatMap((r) =>
    sites.map((type, i) => ({
      id: r.id * 8 + i,
      region: r.id,
      type,
      name: r.stem + " " + type,
      x: offsets[i][0] * (r.id % 3 === 0 ? -1 : 1),
      y: offsets[i][1],
    })),
  );
  const vehicles = ["Foot", "Crease Glider", "Fold-Cart", "Paper Ship", "Storm Kite"];
  const types = ["Survey", "Supply", "Resonate", "Relay", "Courier", "Watch"];
  const tasks = landmarks.flatMap((l) =>
    [0, 1, 2].map((k) => {
      const t = k * 2 + (l.id % 2);
      return {
        id: l.id * 3 + k,
        site: l.id,
        type: types[t],
        vehicle: 1 + ((l.id >> 1) % 4),
        origin: l.region * 8 + (((l.id % 8) + 1) % 8),
      };
    }),
  );
  const names =
    "Kio Nara Pip Una Bee Miro Nye Sia Aru Tess Finn Pru Clay Moss May Io Jun Osa Lei Kai Ren Sol Liv Asa Kit Mel Tor Baz Pia Fox Taro Elm Ivo Rye Ada Lin".split(
      " ",
    );
  const npcs = names.map((name, id) => ({
    name,
    id,
    region: Math.floor(id / 3),
    routine: [5, 1, 3, 7, 6, 0].map((i) => (i + (id % 3)) % 8),
  }));
  // A land passage for every pair, plus scheduled water passages.
  const routes = [];
  for (let a = 0; a < 12; a++)
    for (let b = a + 1; b < 12; b++) {
      routes.push({ a, b, kind: "road" });
      if (b - a !== 5 && b - a !== 7) routes.push({ a, b, kind: "ferry" });
    }
  const seals = regions.map((r) => r.stem + " Seal");
  const counts = Object.fromEntries(
    Object.entries({ regions, landmarks, tasks, routes, npcs, vehicles, seals }).map(([k, v]) => [
      k,
      v.length,
    ]),
  );
  Object.assign(V, {
    regions,
    landmarks,
    tasks,
    routes,
    npcs,
    vehicles,
    seals,
    counts,
    dist: (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
  });
})(Vale);
if (typeof module !== "undefined") module.exports = Vale;
