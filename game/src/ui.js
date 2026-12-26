"use strict";
const ui = document.querySelector("#ui"),
  out = document.querySelector("output");
let timeout,
  selected = 2,
  screen = "title",
  local,
  goal = 40;
function notify(text) {
  out.textContent = text;
  clearTimeout(timeout);
  timeout = setTimeout(() => (out.textContent = ""), 3200);
}
const button = (id, name, key = "", cls = "") =>
  '<button class="' +
  cls +
  '" data-id="' +
  id +
  '">' +
  (key ? "<kbd>" + key + "</kbd>" : "") +
  name +
  "</button>";
const tag = (msg) => '<div class="tag">' + msg + "</div>";
const pad =
  '<div class="pad">' + ["↑", "←", "→", "↓"].map((v, i) => button("dir" + i, v)).join("") + "</div>";
const current = () => V.nearest(s, s.player);
const linked = (id) => s.fold && [s.fold.a, s.fold.b].includes(id);
function show(next) {
  screen = next;
  held.clear();
  target = null;
  out.textContent = "";
  ui.className = screen;
  let html = "";
  const back = button("play", "Back", "Esc");
  const modal = (name, body) =>
    '<section class="panel" role="dialog" aria-label="' +
    name +
    '"><h2>' +
    name +
    "</h2>" +
    body +
    "</section>";
  if (screen === "title") {
    html =
      '<div class="begin">' +
      button("play", saved ? "Resume Journey  ›" : "Begin Journey  ›", "", "primary") +
      "</div>";
  }
  if (screen === "play") {
    html =
      '<div class="top">' +
      tag('<strong id="place"></strong><small id="status"></small>') +
      '<div class="row">' +
      button("map", "Fold Engine", "M") +
      button("pause", "Ⅱ", "Esc") +
      "</div></div>" +
      '<span id="pointer"></span><div class="guide tag" id="guide"></div><div class="bottom">' +
      pad +
      '<div class="tag objective"><span id="quest"></span><small id="hint"></small></div><div class="row actions">' +
      button("ride", "Ride", "V") +
      button("use", "Explore", "E", "primary") +
      "</div></div>";
  }
  if (screen === "map") {
    ui.className = "atlas";
    render(s, true);
    const r = current(),
      b = s.regions[selected],
      can = selected !== r.id,
      price = s.prices[selected];
    const water = s.routes.find(
      (e) =>
        e.open &&
        e.kind === "ferry" &&
        [e.a, e.b].includes(r.id) &&
        [e.a, e.b].includes(selected) &&
        can,
    );
    const kind = can ? preview(r.id, selected) : "You are here";
    html =
      '<div class="top">' +
      tag("<strong>Fold Engine</strong><small>" + r.name + "  →  Select a region</small>") +
      '<div class="row">' +
      (s.seals.length === 12 ? button("finish", "Bind Seals", "", "primary") : "") +
      button("help", "Guide") +
      back +
      "</div></div>";
    for (const region of s.regions) {
      const [x, y] = project(region.x, region.y + 110);
      html +=
        '<button style="left:' +
        x +
        "px;top:" +
        y +
        'px" data-id="pin' +
        region.id +
        '" class="pin ' +
        (region.id === selected ? "active " : "") +
        (region === r ? "home" : "") +
        '">' +
        (region === r ? "● " : "") +
        region.name +
        (s.seals.includes(region.id) ? " ✓" : "") +
        "</button>";
    }
    html +=
      '<div class="bar">' +
      tag(
        "<b>" +
          b.name +
          " · " +
          s.weather[selected] +
          " · " +
          price +
          " gold</b><small>" +
          kind +
          " · " +
          V.sealHint(s, selected).text +
          "</small>",
      ) +
      (can ? button("fold", "Fold", "F", "primary") : "") +
      button("track", "Track") +
      (water ? button("ferry", "Ferry · 2") : "") +
      (s.fold ? button("unfold", "Unfold", "U") : "") +
      "</div>";
  }
  if (screen === "pause" || screen === "help") {
    html = modal(
      "Keeper’s Guide",
      "<p>Bind all 12 seals before the Storm Fold in 30 minutes. Menus pause time. Resting and ferries spend time.</p><p>Move with WASD, arrows or a tap. Follow the gold arrow to a sanctum. Press E there to survey. In the Fold Engine, select another island and fold it here. Return to E for your seal.</p><p>Some regions ask for a specific site or fold. Track a region to find its task. Rimefell and Saffron need each other or another source of ice and sand. Cross the gold ridge on foot or fly with V. Dotted lines mark ferries. Trade silk at markets.</p><small>" +
        s.done.length +
        " / 288 tasks · " +
        s.seen.length +
        " / 96 sites · " +
        s.sales +
        " exports · " +
        s.bonds.filter((pair) => pair.includes(current().id)).length +
        " local seal links</small>" +
        button(screen === "help" ? "map" : "play", "Return", "Esc", "primary") +
        button("mute", sound.muted ? "Sound Off" : "Sound On", "Q") +
        button("motion", "Reduced Motion · " + (reduced ? "On" : "Off")) +
        button("reset", "Restart Journey"),
    );
  }
  if (screen === "reset")
    html = modal(
      "Restart Journey?",
      "Your current seals, gold and tasks will be lost." + button("restart", "Restart") + back,
    );
  if (screen === "site") {
    const l = local,
      r = l.region,
      seal = l.id % 8 === 0;
    const tasks = V.tasks.slice(l.id * 3, l.id * 3 + 3);
    html = modal(
      l.name,
      "<p>" +
        s.regions[r].name +
        " · " +
        s.coins +
        " gold · " +
        V.vehicles[s.player.vehicle] +
        "</p>" +
        (seal ? "<small>" + V.sealHint(s, r).text + "</small>" : "") +
        tasks
          .map((t) =>
            s.done.includes(t.id)
              ? "<p>✓ " + t.type + "</p>"
              : button("task" + t.id, t.type + " · " + V.objective(t)),
          )
          .join("") +
        (l.type === "Market"
          ? button(
              "trade",
              (s.cargo ? "Sell" : "Buy") + " Silk · " + s.prices[r] + " gold",
              "",
              "primary",
            )
          : "") +
        (tasks.some((t) => t.type === "Watch") ? button("wait", "Rest Until Night") : "") +
        button("map", "Fold Engine", "M") +
        back,
    );
  }
  if (screen === "finish") {
    const end = V.finish({ ...s, fold: s.fold && { ...s.fold } });
    html = modal(
      end,
      "<p>Bind these seals to settle the world permanently.</p><p>Unfold for Wild Sheet. For Crease Empire, anchor the last fold at a region with three seal links and sell three cargoes. Other folds form a Gentle Continent.</p>" +
        button("bind", "Bind the World", "", "primary") +
        button("map", "Return to Map"),
    );
  }
  if (screen === "end") {
    html = modal(
      s.ending,
      "<p>" +
        {
          "Wild Sheet":
            "You released the last crease. Twelve island lights drift freely across the tide, joined by the seals.",
          "Gentle Continent":
            "The gold ridges soften into hills. Twelve shores meet, and the first footpath runs from ice to saffron.",
          "Crease Empire":
            "Your markets hold the sheet together. Every caravan crosses your capital before the sun goes down.",
          "Storm Fold": "The storm sealed the atlas. The remaining islands vanished between its pages.",
        }[s.ending] +
        "</p><small>" +
        s.seals.length +
        " seals · " +
        s.done.length +
        " tasks · " +
        s.sales +
        " exports · " +
        s.bonds.filter((pair) => pair.includes(current().id)).length +
        " local seal links</small>" +
        button("restart", "Play Again", "", "primary"),
    );
  }
  if (screen === "end" && s.ending !== "Storm Fold") ui.className = "victory";
  ui.innerHTML = html;
  if (screen === "play") hud();
  else
    (ui.querySelector(".active") || ui.querySelector(".primary") || ui.querySelector("button"))?.focus({
      preventScroll: true,
    });
}
function preview(a, b) {
  const temp = V.create();
  return (
    { river: "Thaw · River & ridge", ridge: "Walkable ridge", cave: "Under-crease cave" }[
      V.fold(temp, a, b).kind
    ] + " · Reroutes roads"
  );
}
function put(id, value) {
  const el = document.getElementById(id);
  if (el.textContent !== value) el.textContent = value;
}
function hud() {
  const r = current(),
    p = s.player,
    l = V.nearby(s),
    site = V.site(s, goal),
    left = Math.ceil(1800 - s.elapsed);
  const f = s.fold,
    near = f && V.dist(f, p) < 130;
  put("place", r.name + "  ·  " + s.weather[r.id] + (V.night(s) ? "  ☾" : ""));
  put(
    "status",
    "◆ " +
      s.seals.length +
      "/12   ·   " +
      s.coins +
      " gold   ·   " +
      Math.floor(left / 60) +
      "m " +
      String(left % 60).padStart(2, "0") +
      "s",
  );
  put("quest", V.vehicles[p.vehicle] + "  /  " + (s.seals.length === 12 ? "Bind in Map" : site.name));
  put("hint", s.seals.length === 12 ? "M · Bind the world" : V.sealHint(s, site.region).text);
  put(
    "guide",
    near
      ? "E  ·  Explore " + f.kind
      : l
        ? "E  ·  " + l.name
        : s.seals.length === 12
          ? "M  ·  Bind your seals"
          : V.surface(s, p) === "sea"
            ? "V  ·  Change craft over water"
            : "WASD  ·  Move     /     M  ·  Fold     /     V  ·  Ride",
  );
  const arrow = document.getElementById("pointer"),
    angle = Math.atan2((site.y - p.y) * 0.67, site.x - p.x);
  arrow.style.display = V.dist(p, site) < 140 || s.seals.length === 12 ? "none" : "block";
  arrow.style.left = W * 0.5 + cos(angle) * Math.min(W * 0.3, 180) - 17 + "px";
  arrow.style.top = H * 0.58 + sin(angle) * H * 0.21 - 17 + "px";
  arrow.style.transform = "rotate(" + angle + "rad)";
}
