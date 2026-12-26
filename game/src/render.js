"use strict";
let project, zoom, mapMode;
const V = Vale;
function field(color, pts) {
  poly(color, ...pts.flatMap(([x, y]) => project(x, y).slice(0, 2)));
}
function trail(color, width, pts) {
  const p = pts.map(([x, y]) => project(x, y));
  line(color, width * p[Math.floor(p.length / 2)][2], ...p.flatMap((a) => a.slice(0, 2)));
}
function sea(t) {
  box(grad(0, H, "#69ccd1", "#ffe5a4", "#85e3cb", "#149eac", "#075b7b"), 0, 0, W, H);
  const rng = rand(231);
  if (!mapMode) {
    oval("#fff4b8", W * 0.73, H * 0.16, H * 0.09);
    for (let j = 0; j < 2; j++)
      for (let i = -1; i < 16; i++) {
        const x = (i * W) / 12 - ((cam.x * (j + 1) * 0.03) % (W / 12)),
          y = H * (0.23 + j * 0.04),
          z = H * (rng() * 0.14 + 0.02);
        poly(
          j ? "#3a8995" : "#75afae",
          x - W * 0.15,
          y,
          x - 22,
          y - z * 0.68,
          x,
          y - z,
          x + W * 0.09,
          y,
        );
        poly("#ffeec03c", x, y - z, x + W * 0.09, y, x + 16, y);
      }
  }
  const top = mapMode ? 0 : H * 0.26;
  box(
    grad(top, H, ...(mapMode ? ["#12465d", "#197980", "#113c51"] : ["#bee6cc", "#30b9b9", "#096389"])),
    0,
    top,
    W,
    H,
  );
  for (let i = 0; i < 450; i++) {
    const x = (rng() * W - cam.x * 0.1 + W * 3) % W,
      y = top + rng() * (H - top);
    box(i % 3 ? "#e1ffd744" : "#ffffff66", x + sin(t + i) * 8, y, rng() * 64, 1 + rng() * 2);
  }
}
function island(r, s, objects) {
  const x = r.x,
    y = r.y,
    rng = rand(489 + r.id),
    pts = Array.from({ length: 24 }, (_, i) => V.coast(r, i));
  const point = (i, k = 1, d = 0) => [x + pts[i % 24][0] * k, y + pts[i % 24][1] * k + d];
  const shape = (k, d = 0) => pts.map((_, i) => point(i, k, d));
  field("#94f1d98c", shape(1.093, 38));
  field("#fff6cc", shape(1.035, 36));
  field("#645254", shape(1, 42));
  for (let i = 0; i < 12; i++)
    field(i % 2 ? "#975b45" : "#b9734a", [point(i), point(i + 1), point(i + 1, 1, 38), point(i, 1, 38)]);
  field(cream, shape(1.01));
  field(r.light, shape(1));
  for (let i = 0; i < 24; i++) {
    field(i % 2 ? r.dark + "35" : "#fff5bc34", [point(i), point(i + 1), point(i + 2, 0.47), [x, y]]);
    field(r.dark + "55", [point(i), point(i + 1), point(i + 2, 0.84)]);
  }
  const sites = V.landmarks.slice(r.id * 8, r.id * 8 + 8).map((l) => V.site(s, l.id));
  const links = [
    [0, 1],
    [0, 2],
    [0, 4],
    [1, 3],
    [3, 4],
    [2, 5],
    [5, 7],
    [7, 6],
    [6, 1],
    [0, 7],
  ];
  for (const [a, b] of links) {
    const l = sites[a],
      m = sites[b],
      road = [
        [l.x, l.y],
        [(l.x + m.x) / 2 + 28, (l.y + m.y) / 2 + 20],
        [m.x, m.y],
      ];
    trail("#aa764855", mapMode ? 13 : 35, road);
    trail("#ffedb1", mapMode ? 8 : 26, road);
  }
  if (mapMode) {
    for (let i = 0; i < 14; i++) {
      const a = rng() * PI * 2;
      const [u, v, z] = project(x + cos(a) * 464, y + sin(a) * 405);
      pine(u, v, z * 1.65, ink, r.dark);
    }
  }
  if (!mapMode) {
    for (let i = 0; i < 125; i++) {
      const a = rng() * PI * 2,
        k = i < 65 ? 0.72 + rng() * 0.23 : rng() * 0.88;
      const xx = x + cos(a) * 560 * k,
        yy = y + sin(a) * 486 * k;
      if (s.fold && Math.abs(xx - s.fold.x) < 311 && Math.abs(yy - s.fold.y) < 148) continue;
      if (sites.some((l) => Math.hypot(l.x - xx, l.y - yy) < 90)) continue;
      const size = 0.35 + rng() * 0.86;
      objects.push([
        xx,
        yy,
        () => {
          if (i > 61) {
            for (let j = 0; j < 4; j++)
              poly(i % 2 ? r.dark : "#fff4a5", j * 7, 0, j * 7 + 4, -7 - (j % 3) * 3, j * 7 + 4, 0);
          } else if ([0, 2, 7, 8, 11].includes(r.id)) {
            poly(r.dark, -28, 0, 0, -88, 32, -6);
            poly(r.light, 0, -88, 9, -12, 32, -6);
            poly(cream, -12, -49, 0, -88, 16, -47, 1, -56);
          } else pine(0, 0, 1, teal, r.dark);
        },
        size,
      ]);
    }
    for (const n of V.npcs.slice(r.id * 3, r.id * 3 + 3)) {
      const p = V.npc(s, n);
      objects.push([
        p.x,
        p.y,
        () => {
          oval("#12384844", 0, 0, 20, 7);
          poly(ink, -14, 0, 0, -50, 15, 0);
          oval(ink, 0, -40, 13);
          oval(cream, 4, -40, 3, 4);
          poly(["#fd9533", "#63376c", "#287eb2"][n.id % 3], -21, -44, -5, -67, 20, -44);
          line(cream, 4, -12, -27, 10, -24);
        },
      ]);
    }
  }
  for (const l of sites) objects.push([l.x, l.y, () => landmark(l, s, r)]);
}
function landmark(l, s, r) {
  const i = l.id % 8,
    claimed = s.seals.includes(r.id);
  oval("#14384545", 12, 1, 64, 19);
  if (mapMode && i !== 0) {
    oval(ink, 0, 0, 19);
    oval(s.seen.includes(l.id) ? gold : cream, 0, 0, 10);
    return;
  }
  switch (i) {
    case 0:
      at(0, 0, mapMode ? 2 : 1, () => {
        poly(ink, -64, 0, -46, -32, 45, -32, 66, 0);
        line(gold, 6, -52, -12, 55, -12);
        for (const d of [-1, 1]) {
          poly(ink, d * 54, -22, d * 73, -108, d * 50, -139, d * 31, -22);
          line(gold, 5, d * 52, -34, d * 57, -105);
        }
        ring(ink, 0, -113, 55, 18);
        ring(gold, 0, -113, 56, 7);
        ring(cream, 0, -113, 44, 3);
        oval(ink, 0, -113, 30);
        sparkle(0, -113, 33, claimed ? "#4ae3ba" : gold);
      });
      break;
    case 1:
      box("#ac623e", -55, -72, 110, 70);
      box(ink, -43, -47, 86, 37);
      for (let j = -3; j < 4; j++)
        poly(
          j % 2 ? red : cream,
          j * 19 - 10,
          -52,
          j * 12 - 8,
          -92,
          j * 12 + 7,
          -92,
          j * 19 + 10,
          -52,
          j * 19,
          -42,
        );
      box(gold, -56, -18, 112, 14);
      break;
    case 2:
      tower(0, 0, 1.25);
      break;
    case 3:
      tower(0, 0, 0.91, teal);
      for (let j = 0; j < 4; j++)
        at(
          0,
          -68,
          1,
          () => {
            box(ink, 0, 0, 76, 4);
            box(cream, 28, 4, 48, 14);
          },
          (j * PI) / 2 + time * 0.55,
        );
      break;
    case 4:
      for (let j = -2; j <= 2; j++)
        tower(j * 35, Math.abs(j) * 14, 1.63 - Math.abs(j) * 0.33, j % 2 ? teal : red);
      break;
    case 5:
      pine(-36, 0, 1.6);
      pine(23, 0, 2.2, "#934533", "#ee663d");
      break;
    case 6:
      oval(ink, 0, -38, 52);
      box(cream, -50, -36, 100, 36);
      ring(gold, 0, -41, 56, 6);
      sparkle(0, -50, 36);
      break;
    case 7:
      line(ink, 6, 0, 0, 0, -141);
      poly(cream, -72, -28, -6, -129, -6, -28);
      poly(red, 6, -115, 59, -29, 6, -29);
      poly(ink, -81, -26, 78, -26, 50, 0, -42, 0);
  }
  if (!mapMode) {
    if (
      (s.player.vehicle === 1 && V.dist(s.player, l) < 315) ||
      V.dist(r, s.player) > 945 ||
      (V.dist(l, s.player) > 490 && l.id !== goal) ||
      (i !== 0 && l.y > s.player.y + 140)
    )
      return;
    const top = [-192, -119, -210, -164, -267, -185, -126, -162][i];
    box(ink, -84, top - 20, 168, 30);
    label(l.name, 0, top + 2, 18, cream, "bold Arial", "center", 155);
    if (!i && !claimed) sparkle(0, top - 46, 23 + sin(time * 4) * 3, gold);
  }
}
function ridge(f) {
  const { x, y } = f;
  for (const d of [-1, 1]) {
    field(d === 1 ? "#995434" : "#fff2bb", [
      [x - 270, y],
      [x, y - 215],
      [x + 270, y],
      [x + 270, y + d * 82],
      [x, y + d * 82],
      [x - 270, y + d * 82],
    ]);
    field(d === 1 ? "#ef943e" : cream, [
      [x - 270, y],
      [x, y - 215],
      [x + 270, y],
      [x, y - 84],
    ]);
  }
  trail(gold, 14, [
    [x - 270, y],
    [x, y - 215],
    [x + 270, y],
  ]);
  for (let i = 0; i < 4; i++) {
    const offset = i * 17;
    trail(i % 2 ? cream : ink, 11, [
      [x - 266, y + offset],
      [x, y - 190 + offset],
      [x + 266, y + offset],
    ]);
  }
  if (!mapMode) {
    const [u, v, z] = project(x, y - 215);
    if (z > 0.22 && u > -200 && u < W + 200) {
      at(u, v, z, () => {
        const h = -177 + sin(time * 2) * 6;
        for (const d of [-1, 1]) {
          line("#fff2bbaf", 3, d * 27, h + 80, d * 96, -8, 0, 8);
          line("#ffcb4e9c", 6, d * 29, h + 83, d * 13, -3);
        }
        const glow = c.createRadialGradient(0, h, 1, 0, h, 158);
        glow.addColorStop(0, "#fff6b7cc");
        glow.addColorStop(1, "#ffdda200");
        oval(glow, 0, h, 158);
        engine(0, h, 0.68, time);
        for (let i = 0; i < 19; i++)
          sparkle(cos(i * 35) * 116, -(time * 44 + i * 31) % 224, 3 + (i % 6));
      });
    }
  }
  if (f.kind === "river") {
    trail("#007b9f", 79, [
      [x - 275, y + 46],
      [x, y + 52],
      [x + 275, y + 46],
    ]);
    trail("#aefaff", 6, [
      [x - 270, y + 40],
      [x, y + 50],
      [x + 270, y + 40],
    ]);
    for (let i = 0; i < 24; i++) {
      const u = x - 252 + ((i * 53 + time * 82) % 475),
        v = y + 30 + ((i * 43) % 45);
      trail(cream, 2, [
        [u, v],
        [u + 12 + (i % 19), v - 1],
      ]);
    }
  }
  if (f.kind === "cave")
    field(ink, [
      [x - 72, y + 81],
      [x, y - 25],
      [x + 72, y + 81],
    ]);
}
function traveler(p, s) {
  const v = p.vehicle,
    a = sin(time * 3),
    walk = Math.min(1, Math.hypot(p.vx, p.vy) / 170) * sin(p.walk || 0);
  oval("#07253755", 0, 0, v ? 69 : 35, v ? 15 : 10);
  const f = s.fold,
    lift = f && V.surface(s, p) === "ridge" ? Math.max(0, 121 - Math.abs(p.x - f.x) * 0.45) : 0;
  at(0, -lift, 1, () => {
    if (v === 1 || v === 4) {
      const col = v === 1 ? cream : "#ffc439";
      for (const d of [-1, 1]) {
        line(ink, 3, 0, -95, d * 111, -135);
        poly(ink, 0, -161, d * 221, -96, d * 151, -153, 0, -229);
        poly(col, 0, -170, d * 212, -102, d * 136, -157, 0, -225);
        poly(v === 1 ? "#ed512c" : teal, 0, -225, d * 136, -157, d * 82, -163, 0, -184);
        poly("#ff993b", 0, -170, d * 212, -102, d * 88, -152);
        line(red, 5, d * 210, -103, d * 243, -76 + a * 10, d * 266, -84);
      }
      sparkle(0, -192, 25, ink);
    }
    if (v === 3) {
      poly(cream, -65, -44, -58, -193, 40, -55);
      poly(red, -72, -191, -131, -58, -76, -57);
    }
    hero(0, v === 1 || v === 4 ? -46 + a * 6 : v ? -30 : 0, 0.65, time, v ? 0 : walk, p.face || 1);
    if (v === 3) {
      poly(cream, -149, -71, 4, -19, 144, -72, 81, 0, -77, 0);
      poly("#f2aa55", 4, -19, 144, -72, 81, 0, -77, 0);
    }
    if (v === 2) {
      box(red, -70, -49, 140, 37);
      for (let x of [-47, 47]) {
        oval(ink, x, -10, 24);
        ring(gold, x, -10, 17, 5);
      }
    }
  });
}
function render(s, map) {
  mapMode = map;
  const p = s.player;
  zoom = map ? Math.min(W / 6510, (H - 150) / 4510) : Math.min(W / 920, H / 800);
  if (!map) zoom = Math.max(zoom, Math.min(W / 590, H / 755));
  project = map
    ? (x, y) => [W / 2 + (x - 795) * zoom, (H - 28) / 2 + (y - 70) * zoom, zoom]
    : (x, y) => {
        const dy = y - cam.y,
          k = zoom / Math.max(0.36, 1 - dy / 820);
        return [W * 0.5 + (x - cam.x) * k, H * 0.66 + dy * 0.61 * k, k];
      };
  sea(time);
  const objects = [];
  for (const e of s.routes) {
    if (!e.open) continue;
    const a = s.regions[e.a],
      b = s.regions[e.b],
      points = [
        [a.x, a.y],
        [b.x, b.y],
      ];
    if (e.kind === "ferry") {
      if (map) {
        c.setLineDash([4, 6]);
        trail("#aae7d4aa", 9, points);
        c.setLineDash([]);
      }
    } else if (e.kind === "road") {
      for (let i = 0; i < 40; i++) {
        const sample = (k) => [a.x + ((b.x - a.x) * k) / 40, a.y + ((b.y - a.y) * k) / 40];
        const [x, y] = sample(i);
        if (!map && (y > cam.y + 650 || y < cam.y - 1950)) continue;
        const seg = [sample(i), sample(i + 1.05)];
        const width = map || Math.abs(b.x - a.x) < 300 ? 1 : 0.49;
        trail("#774332", 92 * width, seg);
        trail(i % 2 ? "#ffdd95" : "#ebb468", 73 * width, seg);
      }
    }
  }
  for (const r of s.regions) {
    if (!map && (Math.abs(r.x - cam.x) > 3000 || r.y > cam.y + 1060 || r.y < cam.y - 2450)) continue;
    if (s.turn?.id === r.id) {
      const [u, v] = project(r.x, r.y),
        turn = s.turn;
      c.save();
      c.translate(u, v - zoom * turn.height);
      c.rotate(turn.angle);
      c.scale(Math.max(0.03, turn.scale), 1);
      c.rotate(-turn.angle);
      c.translate(-u, -v);
      const carried = [];
      island(r, s, carried);
      for (const [x, y, draw] of carried) at(...project(x, y), draw);
      c.restore();
    } else island(r, s, objects);
  }
  if (!s.ending && s.fold && (map || s.fold.y - cam.y < 575)) ridge(s.fold);

  objects.sort((a, b) => a[1] - b[1]);
  for (const [x, y, draw, k = 1] of objects) {
    const [u, v, z] = project(x, y);
    if (u < -300 * z || u > W + 300 * z || v < 0 || v > H + 290 * z) continue;
    at(u, v, z * k, draw);
  }
  if (map) {
    if (s.ending === "Crease Empire") {
      for (const r of s.regions)
        trail(gold, 18, [
          [r.x, r.y],
          [s.regions[s.fold.a].x, 0],
        ]);
      const hub = s.regions[s.fold.a];
      at(...project(hub.x, hub.y), () => engine(0, -170, 1.8, time));
    }
    return;
  }
  const [px, py, k] = project(p.x, p.y);
  if (p.vehicle && Math.hypot(p.vx, p.vy) > 100) {
    for (let i = 0; i < 15; i++) {
      const q = (time * 1.7 + i * 0.13) % 1;
      const d = i % 2 ? 1 : -1;
      const x = px - p.vx * q * 0.48 + k * d * (p.vehicle === 1 ? 184 : 47);
      const y = py - p.vy * q * 0.25 - k * (p.vehicle === 1 ? 95 : 6) + d * q * 22;
      line("#fff6c8a8", k * 3 * (1 - q), x, y, x - p.vx * 0.1, y - p.vy * 0.06);
    }
  }
  at(px, py, k, () => traveler(p, s));
  box(grad(H * 0.22, H * 0.45, "#ffe5ba77", "#ffefbb00"), 0, H * 0.22, W, H * 0.23);
  if (V.night(s)) box("#12204d77", 0, 0, W, H);
  const w = s.weather[V.nearest(s, p).id];
  const rng = rand(378);
  for (let i = 0; i < 80; i++) {
    const x = (rng() * W + time * 35) % W,
      y = (rng() * H + time * (w.includes("rain") ? 450 : 54)) % H;
    if (w.includes("rain")) line("#fff7", 1.6, x, y, x - 6, y + 19);
    else if (i < 25 || /snow|ash/.test(w)) oval("#fff8d9bc", x, y, rng() * 3);
  }
  if (effect > 0)
    for (let i = 0; i < 26; i++) {
      const a = (PI * i) / 13,
        r = (1 - effect) * H * 0.36;
      sparkle(W / 2 + r * cos(a), H * 0.56 + r * sin(a), effect * 18, gold);
    }
}
