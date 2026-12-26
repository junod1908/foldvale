"use strict";
(function (V) {
  function trade(s) {
    const l = V.nearby(s);
    if (!l || l.type !== "Market") return "Visit a market";
    const price = s.prices[l.region];
    if (!s.cargo) {
      if (s.coins < price) return "Earn gold with a survey first";
      s.coins -= price;
      s.cargo = { cost: price, from: l.region };
      return "Silk loaded";
    }
    if (s.cargo.from === l.region) return "Sell in another region";
    s.coins += price;
    s.sales++;
    s.cargo = null;
    return "Sold for " + price + " gold";
  }
  function passage(s, b) {
    const a = V.nearest(s, s.player).id;
    const route = s.routes.find(
      (e) => e.open && e.kind === "ferry" && ((a === e.a && b === e.b) || (a === e.b && b === e.a)),
    );
    if (!route || s.coins < 2) return false;
    const l = V.site(s, b * 8 + 7);
    s.coins -= 2;
    V.tick(s, 8);
    Object.assign(s.player, { x: l.x, y: l.y + 60, vx: 0, vy: 0, vehicle: 3 });
    return true;
  }
  Object.assign(V, { trade, passage });
})(typeof Vale === "undefined" ? require("./data.js") : Vale);
