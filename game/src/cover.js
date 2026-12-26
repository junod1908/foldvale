"use strict";
function cover(t) {
  const small = W / H < 1.18,
    scale = small ? Math.min(W / 970, H / 1320) : Math.min(W / 1440, H / 810);
  const w = W / scale,
    h = H / scale;
  box(grad(0, H, "#55bdbd", "#ffedc0", "#16435a", ink), 0, 0, W, H);
  at(W / 2 - scale * (small ? 775 : 720), H / 2 - scale * (small ? 330 : 405), scale, () => {
    const rng = rand(72);
    box(grad(-80, 510, "#49b9c5", "#a9e2da", "#ffedbd", "#ffba70"), -w, -h, w * 3, h + 540);
    oval("#fff2bb", 1030, 226, 203);
    for (let i = 0; i < 60; i++) {
      const x = rng() * w * 1.5 - w * 0.25,
        y = 260 + rng() * 205;
      poly(
        "#fff6d178",
        x - 140,
        y,
        x - 16,
        y - 6,
        x + 35,
        y - 17,
        x + 74,
        y - 10,
        x + 87,
        y - 4,
        x + 170,
        y,
      );
    }
    for (let j = 0; j < 3; j++) {
      const col = ["#7ab9b7", "#408a96", "#15576c"][j];
      for (let i = -10; i < 25; i++) {
        const x = i * 114,
          y = 450 + 58 * j,
          l = x < 760 ? rng() * 67 + 41 : rng() * 144 + 65;
        poly(col, x - 190, y, x - 33, y - l * 0.7, x, y - l, x + 48, y - l * 0.36, x + 148, y);
        poly("#ffdf991f", x, y - l, x + 48, y - l * 0.36, x + 148, y, x + 20, y);
      }
    }
    box(grad(510, 830, "#3e929c", "#113e55", ink), -w, 510, w * 3, h);
    for (let i = 0; i < 200; i++) box("#ffe9aa44", rng() * 1800, 520 + rng() * 250, rng() * 84, 2);
    engine(1030, 146, 0.96, t);
    // Accordion cross section. The page runs through the jaws of the machine.
    const book = [-50, 542, 488, 513, 1030, 357, 1580, 544, 1490, 794, 835, 529, 455, 765, -50, 694];
    for (let j = 6; j >= 0; j--)
      at(0, j * 10, 1, () =>
        poly([cream, "#af522c", "#ffdb87", ink, cream, "#c88343", ink][j], ...book),
      );
    poly("#80ad59", -50, 542, 488, 513, 1030, 357, 835, 529, 455, 765, -50, 694);
    poly("#c4ce5d", 488, 513, 1030, 357, 835, 529, 455, 765);
    poly("#f3da7d", 488, 513, 1030, 357, 603, 508, 455, 765);
    for (let i = 0; i < 55; i++) {
      const x = rng() * 640,
        y = 540 + rng() * 93;
      poly("#377f5470", x, y, x + 140, y - 62, x + 44, y + 10);
    }
    poly("#13899c", 1030, 357, 1580, 544, 1490, 794, 835, 529);
    poly("#4dd4c2", 1030, 357, 1580, 544, 1462, 682, 902, 474);
    poly("#b2ebcd", 1030, 357, 1330, 460, 1070, 395, 835, 529);
    poly("#0b607c", 835, 529, 1490, 794, 1131, 594);
    for (let i = 0; i < 95; i++) {
      const a = 0.08 + rng() * 0.77,
        b = rng() * 0.96,
        x = 1030 + 530 * a - 185 * b,
        y = 366 + 190 * a + 160 * b + 65 * a * b;
      line(i % 3 ? cream : "#0d7484", 1 + rng() * 3, x, y, x + 20, y + 7, x + 28, y + 6, x + 53, y + 16);
    }
    for (const [x, y, s] of [
      [1180, 503, 0.86],
      [1364, 610, 0.54],
      [1035, 501, 0.32],
    ])
      at(
        x,
        y,
        s,
        () => {
          poly(ink, -47, -8, 50, -6, 27, 12, -22, 14);
          poly(cream, -53, -13, 0, -107, -5, -13);
          poly("#ff8c3f", 1, -107, 37, -14, 3, -18);
          line(cream, 4, -67, 19, 27, 22, 67, 31);
        },
        0.2,
      );
    line(cream, 9, 455, 766, 835, 529, 1030, 357, 1580, 544);
    poly(
      "#ffefba",
      369,
      661,
      576,
      571,
      630,
      554,
      744,
      524,
      1012,
      368,
      756,
      538,
      640,
      575,
      598,
      580,
      397,
      696,
    );
    for (let i = 0; i < 26; i++) pine(560 + i * 15, 529 - i * 4.9 + rng() * 40, 0.24 + rng() * 0.6);
    for (let i = 0; i < 15; i++)
      tower(502 + i * 15, 488 + sin(i) * 18, 0.38 + rng() * 0.57, i % 2 ? red : teal);
    tower(612, 496, 1.11);
    tower(557, 490, 0.99, teal);
    tower(674, 502, 1.04);
    for (let i = 0; i < 11; i++) tower(456 + i * 24, 539 + rng() * 22, 0.44 + rng() * 0.32);
    for (let i = 0; i < 18; i++) pine(389 + i * 10, 565 + rng() * 40, 0.55 + rng() * 0.75);
    for (let i = 0; i < 11; i++) pine(704 + i * 12, 571 - i * 5, 0.31 + rng() * 0.49);
    for (let i = 0; i < 9; i++) {
      const x = 760 + rng() * 153,
        y = 225 + rng() * 99;
      at(x, y, 0.4 + rng() * 0.6, () => poly(ink, -18, -7, -5, -6, 0, 0, 7, -9, 20, -13, 7, -5, 0, 5));
    }
    for (let i = 0; i < 20; i++) sparkle(860 + rng() * 435, 50 + rng() * 390, 3 + rng() * 9);
    // Foreground headland and the engine keeper.
    poly(
      ink,
      -w,
      500,
      170,
      621,
      422,
      676,
      535,
      706,
      481,
      736,
      646,
      804,
      1780,
      875,
      1800,
      h + 900,
      -w,
      h + 900,
    );
    poly("#33766a", -80, 540, 220, 618, 422, 676, 535, 706, 320, 738, -80, 690);
    poly("#faca62", 152, 628, 422, 676, 535, 706, 390, 692);
    poly("#1b5260", 535, 706, 320, 738, 423, 827, 448, 749);
    for (let i = 0; i < 18; i++)
      pine(-65 + i * 13, 647 + rng() * 60, 0.55 + rng() * 2.8, ink, "#15485a");
    hero(small ? 552 : 349, small ? 700 : 689, small ? 1.53 : 1.68, t);
    for (let i = 0; i < 42; i++) {
      const x = rng() * 300,
        y = 656 + rng() * 117;
      poly(ink, x, y, x - 15, y - rng() * 38, x + 6, y);
      if (i % 3 === 0) oval(gold, x - 10, y - 24, 4);
    }
    if (small) box(grad(12, -160, "#93d9d900", "#8bd1cf"), -w, -h, w * 3, h + 12);
    at(small ? 775 : 436, small ? -354 : 0, small ? 1.06 : 1, () => {
      label("FOLDVALE", 0, 157, 146, cream, "bold Georgia,serif", "center", 793);
      label("FOLDVALE", 0, 150, 146, ink, "bold Georgia,serif", "center", 793);
      label("Fold the planet, walk across the crease", 0, 205, 40, ink, "italic Georgia,serif");
      line(ink, 1.6, -330, 230, 330, 230);
      for (const [i, n, str] of [
        [-1, "12", "REGIONS"],
        [0, "96", "LANDMARKS"],
        [1, "288", "TASKS"],
      ]) {
        const x = i * 233;
        label(n, x, 291, 66, ink, "bold Georgia,serif");
        label(str, x, 319, 23, ink);
        if (i !== 1) sparkle(x + 116, 277, 12, ink);
      }
    });
  });
}
