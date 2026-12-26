"use strict";
const params = new URLSearchParams(location.search),
  shot = params.get("shot"),
  sandbox = !!shot || params.has("test");
let s = V.create(),
  saved = false,
  reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
try {
  if (!sandbox && localStorage.foldvale) {
    Object.assign(s, JSON.parse(localStorage.foldvale));
    V.rebuild(s);
    goal = s.destination ?? 40;
    saved = true;
  }
} catch {}
const cam = { x: s.player.x, y: s.player.y };
let time = 0,
  effect = 0,
  target = null,
  frozen = !!shot,
  last = 0,
  step = 0,
  saveTime = 0,
  animation = null;
const held = new Set();
function save() {
  if (sandbox) return;
  const { regions, routes, adjacency, prices, weather, ...data } = s;
  data.destination = goal;
  try {
    localStorage.foldvale = JSON.stringify(data);
  } catch {}
}
function resize() {
  W = innerWidth;
  H = innerHeight;
  const ratio = Math.min(2, devicePixelRatio);
  canvas.width = W * ratio;
  canvas.height = H * ratio;
  c.scale(ratio, ratio);
  if (screen === "map") show("map");
}
function snap() {
  cam.x = s.player.x;
  cam.y = s.player.y;
}
function feedback(event) {
  sound.play(event);
  if (!reduced) effect = 1;
}
function sealCheck() {
  const count = s.seals.length;
  const message = V.visit(s, local);
  if (s.seals.length > count) {
    feedback("reward");
    const other = s.fold.a === local.region ? s.fold.b : s.fold.a;
    goal = V.sealHint(
      s,
      !s.seals.includes(other) ? other : (s.regions.find((r) => !s.seals.includes(r.id))?.id ?? 0),
    ).id;
    show("play");
    notify(message);
    save();
    return true;
  }
  return false;
}
function interact() {
  const f = s.fold,
    p = s.player;
  if (f && V.dist(p, f) < 130) {
    if (f.kind === "cave") {
      const id = [f.a, f.b].sort().join("-");
      s.caves ??= [];
      if (!s.caves.includes(id)) {
        s.caves.push(id);
        s.coins += 20;
        feedback("reward");
        notify("Under-crease vault  ·  +20 gold");
      } else notify("Empty vault · emerging on the far slope");
      p.x = f.x + (p.x > f.x ? -310 : 310);
      p.y = f.y;
    } else
      notify(
        f.kind === "river"
          ? "Snowmelt! Sail the blue channel by Paper Ship."
          : "Follow the gold ridge across.",
      );
    return;
  }
  local = V.nearby(s);
  const n = V.npcs
    .map((n) => V.npc(s, n))
    .filter((n) => V.dist(n, p) < 100)
    .sort((a, b) => V.dist(a, p) - V.dist(b, p))[0];
  if (local && sealCheck()) return;
  if (local) {
    if (!s.seals.includes(local.region)) goal = V.sealHint(s, local.region).id;
    show("site");
  }
  if (n) {
    const line = linked(n.region)
      ? f.kind === "river"
        ? "The ice is running! Bring your ship."
        : "Our road moved! Silk is " + s.prices[n.region] + " gold."
      : "Trade silk at our market. The seal rests at the sanctum.";
    notify(n.name + "  ·  " + line);
  } else if (!local) notify("Approach a landmark, a traveler or the center of a crease.");
}
function changeFold(a, b, undo = false) {
  const old = s.regions,
    turn = undo ? s.fold?.b : b;
  const result = undo ? V.unfold(s) : V.fold(s, a, b);
  if (!result) return false;
  if (!undo) goal = V.sealHint(s, s.seals.includes(a) ? b : a).id;
  if (!reduced) animation = { old, turn, left: 0.96 };
  if (V.surface(s, s.player) === "sea" && [0, 2].includes(s.player.vehicle)) s.player.vehicle = 3;
  feedback("fold");
  snap();
  save();
  return result;
}
function act(id) {
  frozen = false;
  sound.start();
  sound.play("ui");
  if (id.startsWith("pin")) {
    selected = Number(id.slice(3));
    show("map");
    return;
  }
  if (id.startsWith("task")) {
    const task = Number(id.slice(4));
    if (V.complete(s, task)) {
      if (!sealCheck()) {
        goal = V.sealHint(s, local.region).id;
        show("site");
        feedback("reward");
        notify("Task complete · Gold earned");
      }
    } else notify("Required · " + V.objective(V.tasks[task]));
    return;
  }
  switch (id) {
    case "restart":
      s = V.create();
      step = 0;
      animation = null;
      goal = 40;
      selected = 2;
      snap();
      show("play");
      break;
    case "mute":
      sound.toggle();
      if (["pause", "help"].includes(screen)) show(screen);
      break;
    case "motion":
      reduced = !reduced;
      show(screen);
      break;
    case "ride":
      V.cycle(s);
      sound.play("ride");
      break;
    case "use":
      interact();
      break;
    case "trade": {
      const msg = V.trade(s);
      show("site");
      notify(msg);
      break;
    }
    case "wait":
      if (!V.night(s)) V.tick(s, 139 - ((s.elapsed + 60) % 180));
      if (s.ending) show("end");
      else notify("Night falls");
      break;
    case "map":
      if (screen !== "map" && selected === current().id) selected = (selected + 1) % 12;
      show("map");
      break;
    case "track":
      goal = V.sealHint(s, selected).id;
      show("play");
      break;
    case "ferry":
      if (V.passage(s, selected)) {
        goal = V.sealHint(s, selected).id;
        snap();
        show(s.ending ? "end" : "play");
      } else notify("You need 2 gold and an open ferry.");
      break;
    case "fold":
    case "unfold": {
      const a = current().id;
      if (!changeFold(a, selected, id === "unfold")) {
        notify("Choose a different island.");
        break;
      }
      show("play");
      notify(
        s.fold
          ? s.regions[a].name + " × " + s.regions[selected].name + "  ·  " + s.fold.kind + " opened"
          : "The sheet lies flat",
      );
      break;
    }
    case "bind":
      V.finish(s);
      show("end");
      break;
    default:
      show(id);
  }
  save();
}
function wake() {
  frozen = false;
  sound.start();
}
addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const key = e.key.toLowerCase();
  wake();
  if (key === "tab") return;
  if ((key === "enter" || key === " ") && document.activeElement.tagName === "BUTTON") return;
  e.preventDefault();
  held.add(key);
  if (e.repeat) return;
  if (key === "q") {
    act("mute");
    notify(sound.muted ? "Sound off" : "Sound on");
    return;
  }
  if (screen === "title") {
    act("play");
    return;
  }
  if (screen === "end") return;
  if (key === "escape") {
    act(screen === "play" ? "pause" : screen === "help" ? "map" : "play");
    return;
  }
  if (screen === "map") {
    const d = { arrowleft: -1, arrowright: 1, arrowup: -4, arrowdown: 4 }[key];
    if (d) {
      selected = (selected + d + 12) % 12;
      show("map");
      return;
    }
    const id = { m: "play", f: "fold", u: "unfold" }[key];
    if (id) act(id);
  } else if (screen === "play" || (screen === "site" && key === "m")) {
    const id = { m: "map", f: "map", v: "ride", e: "use", " ": "use" }[key];
    if (id) act(id);
  }
});
addEventListener("keyup", (e) => held.delete(e.key.toLowerCase()));
addEventListener("blur", () => {
  held.clear();
  save();
  if (!sandbox && screen === "play") show("pause");
});
addEventListener("pagehide", save);
ui.addEventListener("click", (e) => {
  const id = e.target.closest("button")?.dataset.id;
  if (id && !id.startsWith("dir")) act(id);
});
ui.addEventListener("pointerdown", (e) => {
  const id = e.target.dataset.id;
  if (id?.startsWith("dir")) {
    wake();
    held.add(id);
    e.target.setPointerCapture(e.pointerId);
  }
});
for (const ev of ["pointerup", "pointercancel", "lostpointercapture"])
  ui.addEventListener(ev, (e) => held.delete(e.target.dataset.id));
canvas.onpointerdown = (e) => {
  wake();
  if (screen === "title") {
    act("play");
    return;
  }
  if (screen === "map") {
    const r = V.nearest(s, {
      x: (e.clientX - W / 2) / zoom + 795,
      y: (e.clientY - (H - 28) / 2) / zoom + 70,
    });
    selected = r.id;
    show("map");
    return;
  }
  if (screen !== "play") return;
  const h = (e.clientY - H * 0.66) / zoom,
    dy = h / Math.max(0.24, 0.61 + h / 820);
  target = { x: cam.x + ((e.clientX - W / 2) * (1 - dy / 820)) / zoom, y: cam.y + dy };
};
function update(dt) {
  const p = s.player;
  const down = (...keys) => Number(keys.some((k) => held.has(k)));
  let dx = down("arrowright", "d", "dir2") - down("arrowleft", "a", "dir1"),
    dy = down("arrowdown", "s", "dir3") - down("arrowup", "w", "dir0");
  if (dx || dy) target = null;
  if (target) {
    dx = target.x - p.x;
    dy = target.y - p.y;
    if (Math.hypot(dx, dy) < 15) {
      target = null;
      dx = dy = 0;
    } else {
      dx /= 70;
      dy /= 70;
    }
  }
  V.move(s, dx, dy, dt);
  V.tick(s, dt);
  if (s.ending) {
    show("end");
    save();
    return;
  }
  if (!p.vehicle && p.walk - step > 4) {
    step = p.walk;
    sound.play("step");
  }
  for (const axis of ["x", "y"]) {
    const lead = reduced ? 0 : p["v" + axis] * 0.26;
    cam[axis] += (p[axis] + lead - cam[axis]) * (1 - Math.exp(-dt * 6));
  }
  if (sound.wind)
    sound.wind.frequency.setTargetAtTime(
      V.night(s) ? 290 : 540 + p.vehicle * 90,
      sound.ctx.currentTime,
      0.2,
    );
  if ((saveTime += dt) > 3) {
    saveTime = 0;
    save();
  }
}
function animateFold(dt) {
  animation.left -= dt;
  const phase = Math.max(0, animation.left / 0.96),
    k = phase * phase * (3 - 2 * phase);
  const final = s.regions;
  const regions = final.map((r, i) => ({
    ...r,
    x: r.x + (animation.old[i].x - r.x) * k,
    y: r.y + (animation.old[i].y - r.y) * k,
  }));
  // Rotate the selected page around the perpendicular bisector of its trip.
  const moving = regions[animation.turn],
    start = animation.old[animation.turn],
    end = final[animation.turn];
  const arc = PI * k,
    span = V.dist(start, end);
  moving.x = (end.x + start.x + (end.x - start.x) * cos(arc)) / 2;
  moving.y = (end.y + start.y + (end.y - start.y) * cos(arc)) / 2;
  const turn = {
    id: moving.id,
    angle: Math.atan2(end.y - start.y, end.x - start.x),
    scale: Math.abs(cos(arc)),
    height: sin(arc) * Math.min(920, span / 2),
  };
  render({ ...s, regions, turn }, true);
  const f = s.fold;
  if (f) {
    const a = regions[f.a],
      b = regions[f.b];
    const [x, y] = project((a.x + b.x) / 2, (a.y + b.y) / 2);
    const h = sin(phase * PI) * H * 0.28;
    poly("#fff2bcdd", x - 100, y, x, y - h, x + 93, y + 27);
    poly("#e79732", x - 100, y, x, y - h, x - 9, y + 19);
    engine(x, y - h - 65, 0.32, time);
  }
  if (!phase) animation = null;
}
function frame(now) {
  const dt = frozen ? 0 : Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!reduced) time += dt;
  effect = Math.max(0, effect - dt * 1.5);
  if (screen === "title") cover(time);
  else if (screen === "map" || (screen === "end" && s.ending !== "Storm Fold")) render(s, true);
  else if (screen === "play" && animation) animateFold(dt);
  else {
    if (screen === "play" && dt) update(dt);
    render(s, false);
    if (screen === "play") hud();
  }
  requestAnimationFrame(frame);
}
addEventListener("resize", resize);
resize();
if (shot === "vehicle") {
  Object.assign(s.player, { x: 95, y: 406, vehicle: 1, vx: 230 });
  snap();
}
if (shot === "fold") {
  V.fold(s, 0, 2);
  Object.assign(s.player, { x: s.fold.x - 123, y: s.fold.y - 8 });
  goal = 16;
  snap();
}
if (shot === "map") {
  V.fold(s, 5, 0);
  selected = 0;
}
window.__FOLDVALE__ = {
  counts: V.counts,
  get state() {
    return s;
  },
  data: V,
  fold: (a, b) => changeFold(a, b),
  unfold: () => changeFold(0, 0, true),
};
show(
  s.ending
    ? "end"
    : shot === "map"
      ? "map"
      : shot === "vehicle" || shot === "fold" || params.has("test")
        ? "play"
        : "title",
);
frame(0);
