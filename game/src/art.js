"use strict";
const canvas = document.querySelector("canvas"),
  c = canvas.getContext("2d");
const ink = "#112e40",
  cream = "#fff3cf",
  gold = "#ffbb43",
  red = "#ed4025",
  teal = "#12606a";
const { sin, cos, PI } = Math;
let W, H;
function at(x, y, s, action, rotation = 0) {
  c.save();
  c.translate(x, y);
  c.rotate(rotation);
  c.scale(s, s);
  action();
  c.restore();
}
function path(points) {
  c.beginPath();
  c.moveTo(points[0], points[1]);
  for (let i = 2; i < points.length; i += 2) c.lineTo(points[i], points[i + 1]);
}
function poly(fill, ...p) {
  path(p);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}
function line(stroke, w, ...p) {
  path(p);
  c.lineWidth = w;
  c.strokeStyle = stroke;
  c.stroke();
}
function box(fill, x, y, w, h) {
  c.fillStyle = fill;
  c.fillRect(x, y, w, h);
}
function oval(fill, x, y, w, h = w) {
  c.beginPath();
  c.ellipse(x, y, w, h, 0, 0, PI * 2);
  c.fillStyle = fill;
  c.fill();
}
function ring(stroke, x, y, r, w) {
  c.beginPath();
  c.arc(x, y, r, 0, PI * 2);
  c.lineWidth = w;
  c.strokeStyle = stroke;
  c.stroke();
}
function grad(y, end, ...colors) {
  const g = c.createLinearGradient(0, y, 0, end);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}
function label(str, x, y, size, color = ink, face = "bold Arial", align = "center", max = 10000) {
  c.font = face.replace(" ", " " + size + "px ");
  c.textAlign = align;
  c.fillStyle = color;
  c.fillText(str, x, y, max);
}
function rand(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
function sparkle(x, y, r, color = cream) {
  poly(
    color,
    x,
    y - r,
    x + r * 0.21,
    y - r * 0.21,
    x + r * 0.68,
    y,
    x + r * 0.2,
    y + r * 0.18,
    x,
    y + r,
    x - r * 0.2,
    y + r * 0.18,
    x - r * 0.68,
    y,
    x - r * 0.21,
    y - r * 0.2,
  );
}
function pine(x, y, s, color = teal, light = "#38977b") {
  at(x, y, s, () => {
    box(ink, -2, -20, 4, 21);
    poly(
      color,
      -20,
      -9,
      -11,
      -30,
      -16,
      -28,
      -7,
      -46,
      -11,
      -44,
      0,
      -74,
      12,
      -42,
      8,
      -44,
      17,
      -22,
      12,
      -25,
      21,
      -8,
    );
    poly(light, 0, -74, 0, -15, -20, -9, -11, -30, -16, -28, -7, -46, -11, -44);
  });
}
function tower(x, y, s, roof = red) {
  at(x, y, s, () => {
    poly("#bf8253", -19, 0, -17, -76, 17, -76, 19, 0);
    box(cream, -17, -75, 21, 74);
    box(ink, -22, -78, 44, 6);
    poly(roof, -26, -78, 0, -133, 26, -78);
    poly("#993536", 0, -133, 26, -78, 5, -78);
    line(ink, 2, 0, -128, 0, -150);
    poly(red, 0, -150, 29, -144, 0, -138);
    for (let i = -62; i < -8; i += 19) {
      box(ink, -10, i, 5, 10);
      box(ink, 8, i, 4, 10);
    }
    box("#86553b", -20, -12, 40, 4);
  });
}
function hero(x, y, s, t = 0, walk = 0, face = 1) {
  at(x, y, s, () => {
    c.scale(face, 1);
    for (const d of [-1, 1]) {
      const f = 14 * d + walk * 11 * d;
      line(ink, 14, 9 * d, -56, f, -6);
      poly(ink, f - 9, 0, f - 7, -15, f + 5, -16, f + 17, -3, f + 17, 0);
      line("#ab5734", 4, f - 7, -22, f + 6, -23);
    }
    const b = sin(t * 4) * 3;
    c.translate(0, b + Math.abs(walk) * 3);
    // Split silk tails, with the underside caught by sunlight.
    poly(
      "#a62529",
      -10,
      -124,
      -62,
      -125,
      -110,
      -151 - b,
      -158,
      -134,
      -198,
      -140,
      -155,
      -115,
      -108,
      -129,
      -67,
      -103,
      -12,
      -94,
    );
    poly(
      red,
      -9,
      -120,
      -69,
      -109,
      -133,
      -126 + b,
      -179,
      -108,
      -220,
      -116,
      -188,
      -96,
      -210,
      -90,
      -159,
      -88,
      -119,
      -101 + b,
      -66,
      -84,
      -6,
      -101,
    );
    poly("#ff7540", -22, -115, -69, -109, -133, -126 + b, -179, -108, -126, -119 + b, -66, -102);
    poly(ink, -25, -111, 19, -112, 47, -35, 7, -45, -62, -33);
    poly("#224657", -17, -110, 22, -106, 40, -47, 6, -63, -17, -38);
    poly("#c72b23", -26, -120, 17, -113, 6, -78, -17, -44, -74, -48, -50, -71);
    poly("#ff5029", -26, -120, -11, -104, -26, -66, -74, -48, -50, -71);
    line(gold, 3, -63, -60, -30, -70, -15, -96);
    line("#68372d", 6, 53, -4, 59, -142);
    line(gold, 2, 55, -6, 61, -141);
    oval(ink, 59, -143, 16);
    ring(gold, 59, -143, 13, 4);
    sparkle(59, -143, 10);
    line(ink, 16, 18, -95, 33, -73, 55, -87);
    oval("#f3a04b", 57, -87, 8);
    oval(ink, 0, -139, 35, 36);
    oval(cream, 13, -137, 3.6, 8);
    oval(cream, 28, -139, 2.7, 7);
    poly(red, -35, -126, 6, -114, 32, -122, 26, -105, -2, -96, -34, -105);
    poly("#ff8b32", -35, -126, 8, -115, 32, -122, 12, -110);
    poly("#81422f", -64, -143, -5, -196, 65, -155, 24, -145, -30, -137);
    poly(cream, -69, -146, -5, -200, 68, -155, 10, -149);
    poly("#ffc34c", -69, -146, -5, -200, -20, -153, 10, -149);
    poly("#ed8731", -5, -200, 10, -149, -20, -153);
    line(ink, 3, -19, -184, -26, -203, -20, -219);
    poly(red, -20, -219, -32, -200, -51, -192, -43, -213);
    oval("#63352b", -26, -91, 18);
    ring(gold, -26, -91, 15, 3);
    sparkle(-26, -91, 10, gold);
  });
}
function engine(x, y, s, t) {
  at(x, y, s, () => {
    for (let i = 0; i < 12; i++)
      at(
        0,
        0,
        1,
        () => {
          poly(ink, -16, -105, -13, -135, 13, -135, 16, -105);
          box("#dd8032", -10, -131, 20, 24);
          box(gold, -10, -131, 20, 6);
        },
        (i * PI) / 6,
      );
    for (const [r, w, col] of [
      [119, 12, ink],
      [111, 13, gold],
      [102, 8, "#a44b29"],
      [94, 11, ink],
      [86, 3, cream],
      [68, 3, ink],
    ])
      ring(col, 0, 0, r, w);
    for (let i = 0; i < 32; i++)
      at(0, 0, 1, () => box(cream, -2, -99, 4, i % 4 ? 5 : 11), (PI * i) / 16);
    for (let i = 0; i < 8; i++)
      at(
        0,
        0,
        1,
        () => {
          poly(ink, -14, -20, 0, -105, 14, -20);
          poly(gold, 0, -24, 0, -105, 10, -20);
          oval(ink, 0, -110, 7);
          oval(cream, 0, -110, 3);
        },
        (PI * i) / 4 + t * 0.15,
      );
    oval(ink, 0, 0, 48);
    ring(gold, 0, 0, 41, 4);
    oval("#19afb3", 0, 0, 32);
    sparkle(0, 0, 35);
    for (const d of [-1, 1])
      at(0, 0, 1, () => {
        c.scale(d, 1);
        poly(ink, 65, 63, 100, 67, 137, 186, 50, 254, 17, 244, 86, 166);
        poly("#c46631", 74, 70, 97, 77, 127, 182, 93, 170);
        poly(gold, 74, 70, 95, 79, 102, 150);
        poly(gold, 127, 182, 48, 245, 29, 242, 91, 175);
        poly("#a84929", 127, 182, 48, 245, 29, 242, 77, 213);
        oval(ink, 107, 176, 28);
        ring(gold, 107, 176, 20, 6);
        oval(gold, 107, 176, 8);
      });
  });
}
