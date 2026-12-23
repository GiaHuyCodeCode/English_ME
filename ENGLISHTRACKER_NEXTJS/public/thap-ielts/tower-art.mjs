const W = 420;
const H = 280;

function painter(context) {
  return (color, x, y, w = 1, h = 1) => {
    context.fillStyle = color;
    context.fillRect(Math.round(x), Math.round(y), w, h);
  };
}

function noise(x, y) {
  return ((Math.imul(x + 11, 92837111) ^ Math.imul(y + 19, 689287499)) >>> 0) % 101;
}

function pine(p, x, y, size, color) {
  p(color, x - 1, y - size, 3, size + 1);
  for (let i = 0; i < 3; i++) {
    const tip = y - size + i * Math.floor(size / 5);
    const steps = Math.floor(size / 6) + i;
    for (let j = 0; j < steps; j++) p(color, x - j - 1, tip + j * 2, j * 2 + 3, 2);
  }
}

function landscape(p) {
  p("#12172c", 0, 0, W, H);
  ["#151b32", "#181f38", "#1b243d", "#1f2940", "#222e45"].forEach((color, i) => p(color, 0, 39 + i * 38, W, 241 - i * 38));
  for (let i = 0; i < 174; i++) {
    const x = noise(i, 5) * 4 + i % 4;
    const y = noise(i, 26) * 2 + 5;
    p(i % 11 === 0 ? "#927d78" : i % 3 === 0 ? "#414764" : "#2d3552", x, y, 1, 1);
    if (i % 29 === 0) {
      p("#654f67", x - 1, y);
      p("#654f67", x, y - 1);
    }
  }
  p("#383951", 34, 37, 16, 18);
  p("#383951", 30, 42, 24, 8);
  p("#bba78a", 35, 39, 11, 15);
  p("#bba78a", 32, 42, 17, 9);
  p("#dcc6a0", 34, 43, 12, 7);
  p("#151b32", 39, 38, 11, 7);
  p("#151b32", 44, 44, 7, 5);

  for (let x = 0; x < W; x += 2) {
    const ridge = 206 + Math.round(Math.sin(x / 31) * 13 + Math.sin(x / 16) * 5);
    p("#242e49", x, ridge, 2, H - ridge);
    const bank = 235 + Math.round(Math.sin(x / 30) * 6 + Math.sin(x / 13) * 4);
    p("#1d283b", x, bank, 2, H - bank);
  }
  for (let x = -10; x < W; x += 10) {
    pine(p, x + noise(x, 2) % 8, 238 + noise(x, 13) % 13, 18 + noise(x, 7) % 25, "#263651");
    pine(p, x, 259 + noise(x, 10) % 16, 18 + noise(x, 34) % 27, "#141f35");
  }
  p("#172035", 0, 265, W, 15);
  for (let i = 0; i < 106; i++) p(i % 7 ? "#202b40" : "#323642", noise(i, 42) * 4, 259 + noise(i, 70) % 21, 2 + i % 5);
}

function stone(p, x, y, w, h, colors) {
  p(colors[0], x, y, w, h);
  for (let row = 0; row < h; row += 5) {
    for (let col = -5; col < w; col += 10) {
      const start = Math.max(0, col + (row % 2 ? 5 : 0));
      const end = Math.min(w, col + (row % 2 ? 5 : 0) + 9);
      if (end > start) {
        p(colors[1 + noise(x + col, y + row) % (colors.length - 1)], x + start, y + row, end - start, Math.min(4, h - row));
      }
    }
  }
}

function shelf(p, x, y, width, warm, seed) {
  const wood = warm ? "#714933" : "#39384c";
  const trim = warm ? "#b38250" : "#625568";
  const books = warm ? ["#be7355", "#7d9a81", "#dba560", "#627f9c", "#ac695f"] : ["#655969", "#4f697a", "#776956", "#516879", "#685467"];
  p(warm ? "#342828" : "#252639", x - 1, y, width + 2, 24);
  for (let row = 0; row < 2; row++) {
    p(wood, x, y + 2 + row * 10, width, 9);
    for (let col = 2; col < width - 2; col += 3) {
      const h = 4 + noise(col + seed, row) % 4;
      const top = y + 10 + row * 10 - h;
      p(books[noise(col + seed, row + 2) % books.length], x + col, top, 2, h);
      p(trim, x + col, top + 1, 1, 1);
    }
    p(trim, x, y + 10 + row * 10, width);
  }
  p(trim, x - 1, y, width + 2, 2);
  p(wood, x, y + 20, 2, 5);
  p(wood, x + width - 2, y + 20, 2, 5);
}

function arch(p, x, y, warm) {
  const frame = warm ? "#99704e" : "#545a7b";
  p(frame, x, y + 6, 18, 23);
  p(frame, x + 2, y + 2, 14, 7);
  p(frame, x + 5, y, 8, 5);
  p("#222b45", x + 2, y + 7, 14, 20);
  p("#334261", x + 4, y + 4, 10, 22);
  p(warm ? "#7b6856" : "#475170", x + 5, y + 7, 8, 14);
  p("#a8a4a1", x + 11, y + 9);
  p("#29344d", x + 8, y + 4, 2, 23);
  p("#29344d", x + 2, y + 17, 14, 2);
  p(frame, x - 1, y + 28, 20, 2);
}

function lantern(p, x, y, lit) {
  p(lit ? "#a57345" : "#554858", x + 3, y - 5, 2, 6);
  p(lit ? "#8e633c" : "#514757", x, y, 8, 10);
  p(lit ? "#f4b85f" : "#514d62", x + 1, y + 2, 6, 7);
  p(lit ? "#ffe5a1" : "#625b70", x + 3, y + 2, 2, 5);
  p(lit ? "#b17a43" : "#474356", x - 1, y + 9, 10, 2);
}

function desk(p, x, y, warm) {
  p(warm ? "#30252c" : "#252639", x - 4, y + 12, 35, 5);
  p(warm ? "#593c34" : "#3b374a", x, y + 6, 29, 10);
  p(warm ? "#a76c43" : "#675568", x, y, 29, 10);
  p(warm ? "#c28d58" : "#77677a", x + 1, y, 27, 2);
  p(warm ? "#764338" : "#493e52", x, y + 10, 29, 3);
  p(warm ? "#dbc899" : "#938798", x + 11, y + 3, 10, 5);
  p(warm ? "#8f6d5b" : "#686078", x + 15, y + 3, 1, 5);
  p(warm ? "#fff0b0" : "#91858d", x + 4, y - 3, 2, 3);
}

function telescope(p, x, y) {
  p("#292738", x - 4, y + 22, 36, 3);
  p("#85747c", x + 10, y + 12, 3, 11);
  p("#67576c", x + 6, y + 18, 3, 5);
  p("#67576c", x + 15, y + 18, 3, 5);
  p("#775d56", x + 4, y + 9, 6, 5);
  p("#987960", x + 8, y + 7, 6, 6);
  p("#ad936e", x + 13, y + 4, 6, 6);
  p("#bd9f75", x + 17, y + 2, 5, 6);
  p("#576a83", x + 21, y + 1, 3, 5);
}

function listeningStand(p, x, y, lit) {
  desk(p, x, y, lit);
  p(lit ? "#503831" : "#3a3549", x + 15, y + 5, 12, 3);
  p(lit ? "#8f5c37" : "#665466", x + 17, y + 2, 4, 4);
  p(lit ? "#af7c4d" : "#827087", x + 18, y - 2, 5, 6);
  p(lit ? "#d2a36b" : "#a18b9b", x + 21, y - 5, 7, 6);
  p(lit ? "#f3c78a" : "#af9da7", x + 26, y - 6, 3, 7);
}

function room(p, y, lit, variant, look) {
  const wall = look ? look.wall : lit ? ["#493b42", "#5a464a", "#614b4b", "#51424b"] : ["#262c43", "#323950", "#363e55", "#30364f"];
  const floor = lit ? ["#523f3f", "#675044", "#6e5142", "#5e4941"] : ["#27283c", "#34364c", "#393b51", "#30344b"];
  stone(p, 78, y + 2, 174, 43, wall);
  stone(p, 77, y + 44, 176, 26, floor);
  p(lit ? "#765447" : "#444b67", 78, y + 44, 172, 2);
  p(lit ? "#6d4d41" : "#3d425b", 79, y + 46, 171);
  p(lit ? "#2d2736" : "#23283c", 226, y + 6, 25, 61);
  const frame = lit ? "#866048" : "#535575";
  p(frame, 230, y + 8, 19, 31);
  p(frame, 233, y + 5, 13, 8);
  p(lit ? "#372c32" : "#23273a", 232, y + 9, 15, 30);
  if (lit || variant === 1) {
    p(lit ? "#8b6851" : "#3d4058", 233, y + 13, 4, 25);
    p(lit ? "#655043" : "#393950", 244, y + 13, 2, 25);
  } else {
    p("#43465f", 233, y + 12, 13, 26);
    p("#676076", 242, y + 25, 1, 2);
    p("#393d55", 237, y + 13, 1, 23);
  }
  for (let step = 0; step < 10; step++) {
    p(lit ? "#6e594d" : "#484b65", 229 - step, y + 39 + step * 3, 20, 2);
    p(lit ? "#473c3d" : "#30334e", 229 - step, y + 41 + step * 3, 20);
  }
  arch(p, 103, y + 7, lit);
  arch(p, 185, y + 7, lit);
  shelf(p, 83, y + 22, 17, lit, variant + 1);
  if (look) look.feature(p, y);
  else shelf(p, 129, y + 13, 46, lit, variant + 9);
  shelf(p, 205, y + 19, 19, lit, variant + 22);

  const carpet = look ? look.carpet : lit ? "#9a5945" : "#554158";
  p(lit ? "#4f3538" : "#2b293d", 115, y + 49, 88, 16);
  p(carpet, 117, y + 50, 84, 13);
  const stitching = lit ? "#c28a58" : "#72576d";
  p(stitching, 119, y + 51, 80);
  p(stitching, 119, y + 61, 80);
  for (let x = 121; x <= 193; x += 6) p(stitching, x, y + 56, 2);
  if (variant === 3) telescope(p, 142, y + 37);
  else if (variant === 2) listeningStand(p, 143, y + 36, lit);
  else desk(p, 143, y + 36, lit);
  p(lit ? "#714b38" : "#4b3e53", 209, y + 53, 8, 8);
  p(lit ? "#a7794d" : "#67556a", 208, y + 52, 10, 2);
  p(lit ? "#7c8b60" : "#4b6261", 211, y + 46, 4, 7);
  p(lit ? "#a7a568" : "#57716f", 209, y + 47, 7, 2);
  p(lit ? "#81563c" : "#48445d", 82, y + 54, 10, 7);
  p(lit ? "#c28b53" : "#6a5a71", 83, y + 54, 8, 2);
  lantern(p, 120, y + 16, lit);
  lantern(p, 175, y + 16, lit);

  if (lit) {
    p("#e6a24e", 78, y + 4, 2, 62);
    p("#bf8049", 79, y + 67, 171, 2);
    p("#ecab59", 250, y + 5, 2, 62);
  }
}

function building(p, unlocked) {
  p("#10192b", 57, 254, 220, 7);
  stone(p, 62, 245, 207, 11, ["#1b2539", "#303951", "#343b54", "#262f45"]);
  p("#57607c", 63, 245, 205, 2);
  p("#111627", 65, 25, 201, 221);
  for (const x of [64, 253]) {
    stone(p, x, 22, 14, 225, ["#262a40", "#424b68", "#535b78", "#383f5c"]);
    p("#68708b", x + 1, 23, 2, 219);
    p("#272c44", x + 12, 23, 2, 219);
  }
  room(p, 27, false, 3);
  room(p, 101, unlocked, 2);
  room(p, 175, true, 1);
  for (const y of [24, 97, 171, 245]) {
    stone(p, 61, y, 209, 5, ["#2b2e46", "#434965", "#505673", "#343951"]);
    p("#69718b", 61, y, 209);
    p("#171c31", 62, y + 5, 207);
  }
  p("#38425e", 65, 16, 201, 7);
  p("#535b76", 65, 16, 201);
  for (let x = 65; x < 260; x += 22) {
    p("#10182c", x - 1, 8, 16, 9);
    p("#414b69", x, 9, 14, 8);
    p("#68718b", x, 9, 14);
    p("#515a7a", x, 10, 3, 5);
  }
  p("#a08666", 163, 11, 1, 10);
  p("#ab7a53", 164, 12, 12, 5);
  p("#d2a668", 164, 12, 10);
  p("#c59862", 166, 14, 2, 2);
  p("#202237", 71, 36, 4, 7);
  p("#202237", 257, 111, 4, 7);
  p("#837064", 64, 174, 6, 2);
}

export function drawSprite(context, left, top, step = 0, away = false) {
  const pixel = painter(context);
  const p = (color, x, y, w, h) => pixel(color, left + x, top + y, w, h);
  p("#272239", 3, 24, 15, 2);
  p("#201d32", 5, 19, 10, 5);
  p("#342442", 5, 22 + (step === 1 ? -1 : 0), 4, 3);
  p("#342442", 11, 22 + (step === 3 ? -1 : 0), 4, 3);
  p("#231d33", 4, 14, 12, 7);
  p("#537c78", 5, 14, 10, 7);
  p("#79a195", 6, 14, 8, 2);
  p("#375c61", 5, 19, 10, 2);
  p("#c18a55", 6, 15, 2, 4);
  p("#d5a16c", 12, 15, 2, 4);
  p("#e4aa7f", 4, 17 + (step === 1 ? -1 : 0), 2, 3);
  p("#e4aa7f", 14, 17 + (step === 3 ? -1 : 0), 2, 3);
  p("#261e32", 2, 5, 16, 8);
  p("#261e32", 4, 2, 12, 13);
  p("#503743", 3, 5, 14, 6);
  p("#704851", 5, 3, 9, 2);
  p("#8e5b55", 6, 4, 6, 1);
  if (away) {
    p("#684651", 4, 7, 12, 7);
    p("#815654", 5, 12, 9, 1);
    p("#966850", 7, 15, 6, 5);
    p("#cd985e", 8, 16, 4, 3);
  } else {
    p("#efbd93", 5, 8, 10, 6);
    p("#d99577", 4, 10, 2, 2);
    p("#503743", 5, 7, 3, 2);
    p("#372a3f", 7, 10, 2, 2);
    p("#372a3f", 12, 10, 2, 2);
    p("#b47269", 9, 13, 3, 1);
    p("#e3ad72", 14, 6, 3, 2);
  }
}

function learningProp(p, type) {
  const brass = "#e9b575";
  const shadow = "#554052";
  const parchment = "#e8d1a6";
  const teal = "#8db1a4";

  switch (type) {
    case "multiple_choice":
      for (const [x, color] of [[145, brass], [154, teal], [163, "#d79a98"]]) {
        p(shadow, x - 1, 36, 6, 8);
        p(color, x, 37, 4, 3);
        p(color, x + 1, 39, 1, 4);
        p(color, x + 2, 41, 2, 1);
      }
      break;
    case "vocab_context":
      p(shadow, 145, 35, 22, 9);
      p(parchment, 146, 34, 20, 8);
      p("#a17761", 155, 34, 1, 9);
      p("#a17761", 148, 37, 5);
      p("#a17761", 158, 39, 6);
      break;
    case "rewrite_vocab":
      p(parchment, 150, 34, 16, 9);
      p("#af8369", 152, 36, 7);
      p("#af8369", 152, 39, 9);
      p(teal, 164, 34, 2, 6);
      p("#5b8682", 166, 31, 2, 5);
      p("#5b8682", 168, 29, 2, 3);
      break;
    case "vocabulary":
      p(shadow, 145, 35, 24, 9);
      p("#c2907d", 146, 35, 7, 7);
      p(brass, 154, 34, 7, 7);
      p(teal, 162, 36, 6, 6);
      break;
    case "repetition":
      p(shadow, 151, 31, 11, 12);
      p(brass, 150, 31, 13, 2);
      p(parchment, 153, 33, 7, 3);
      p(parchment, 155, 36, 3, 3);
      p(parchment, 153, 39, 7, 3);
      p(brass, 150, 42, 13, 2);
      break;
    case "grammar":
      p("#607e80", 145, 35, 14, 7);
      p(teal, 146, 35, 11, 2);
      p(parchment, 147, 41, 12, 2);
      p(brass, 161, 34, 7, 6);
      p(shadow, 162, 35, 5, 4);
      p(brass, 167, 39, 4, 2);
      break;
    case "shadowing":
      p(shadow, 148, 41, 13, 3);
      p(brass, 154, 32, 2, 10);
      p(teal, 151, 28, 8, 6);
      p("#517673", 152, 29, 6, 2);
      for (let i = 0; i < 5; i++) {
        const height = 2 + (i + 1) % 3 * 2;
        p(brass, 163 + i * 2, 34 - height, 1, height);
      }
      break;
  }
}

/** What hangs on the middle wall (46 wide, from y + 11), so each kind of lesson has its own room. */
const LOOKS = {
  multiple_choice: {
    wall: ["#3a3550", "#474061", "#4f476a", "#403a58"],
    carpet: "#5a4f8c",
    feature(p, y) {
      p("#2a1d22", 128, y + 9, 48, 25);
      p("#8a5a3a", 129, y + 10, 46, 23);
      p("#5c3a2a", 131, y + 12, 42, 19);
      p("#8a5a3a", 131, y + 21, 42);
      for (let row = 0; row < 2; row++) {
        for (let i = 0; i < 6; i++) {
          const x = 133 + i * 7;
          const top = y + 13 + row * 10;
          const color = ["#f1c583", "#8db1a4", "#d79a98"][(i + row) % 3];
          p(color, x, top, 4, 3);
          p("#5c3a2a", x + 1, top + 1, 2);
          p(color, x + 1, top + 3, 1, 4);
          p(color, x + 2, top + 5, 2);
        }
      }
    },
  },
  vocab_context: {
    wall: ["#493b42", "#5a464a", "#614b4b", "#51424b"],
    carpet: "#9a5945",
    feature(p, y) { shelf(p, 129, y + 13, 46, true, 10); },
  },
  rewrite_vocab: {
    wall: ["#2f4348", "#3a5156", "#41595d", "#354a50"],
    carpet: "#37706c",
    feature(p, y) {
      p("#6b4a35", 128, y + 9, 48, 25);
      p("#b98a5c", 130, y + 11, 44, 21);
      for (const [x, top, w, h] of [[132, 13, 11, 14], [146, 12, 12, 9], [147, 23, 10, 7], [161, 14, 11, 15]]) {
        p("#8c6643", x + 1, y + top + 1, w, h);
        p("#f3e6c8", x, y + top, w, h);
        for (let line = 3; line < h - 1; line += 3) p("#a58a6b", x + 2, y + top + line, w - 4 - (line % 2) * 2);
        p("#d9534f", x + Math.floor(w / 2), y + top, 2, 2);
      }
    },
  },
  dictation: {
    wall: ["#2c3b58", "#36486a", "#3d5075", "#314261"],
    carpet: "#2f5a96",
    feature(p, y) {
      p("#151a2e", 128, y + 9, 48, 25);
      p("#4b526c", 129, y + 10, 46, 23);
      p("#1b2238", 130, y + 11, 44, 21);
      [4, 8, 14, 9, 17, 12, 6, 15, 10, 5, 8].forEach((h, i) => {
        p(i % 2 ? "#8fc1ea" : "#f1c583", 132 + i * 4, y + 22 - Math.floor(h / 2), 2, h);
      });
    },
  },
  shadowing: {
    wall: ["#40304a", "#4e3a58", "#564061", "#463450"],
    carpet: "#8c3f5c",
    feature(p, y) {
      p("#2a1a2c", 127, y + 8, 50, 28);
      p("#e9b575", 126, y + 7, 52, 3);
      for (let i = 0; i < 12; i++) {
        const side = i < 6 ? 128 + i * 2 : 153 + i * 2;
        p(i % 2 ? "#b8415a" : "#8a2b43", side, y + 10, 2, 26);
      }
      p("#f6d9a0", 143, y + 12, 18, 2);
      p("#5b4163", 141, y + 14, 22, 21);
    },
  },
  grammar: {
    wall: ["#4b4236", "#5b5040", "#645845", "#52483b"],
    carpet: "#6d7b45",
    feature(p, y) {
      p("#8a5a3a", 128, y + 9, 48, 25);
      p("#24483f", 130, y + 11, 44, 20);
      for (const [x, top, w] of [[133, 14, 12], [148, 14, 7], [133, 18, 20], [133, 22, 9], [145, 22, 16], [133, 26, 14]]) p("#dfe9dd", x, y + top, w);
      p("#f1c583", 160, y + 14, 9);
      p("#f1c583", 163, y + 18, 1, 5);
      p("#e8d1a6", 134, y + 31, 6);
    },
  },
};

export function drawLearningRoom(canvas, type, passed = false, customDrawSprite = null) {
  const context = canvas.getContext("2d");
  if (!context) return;
  context.save();
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.translate(-68, 0);
  const p = painter(context);
  p("#22253a", 68, 0, 196, 76);
  room(p, 2, true, type === "dictation" ? 2 : 1, LOOKS[type]);
  learningProp(p, type);
  if (typeof customDrawSprite === "function") {
    customDrawSprite(context, passed ? 194 : 170, 37);
  } else {
    drawSprite(context, passed ? 194 : 170, 37);
  }
  context.restore();
}

export function drawTower(canvas, unlocked, animate, onArrival) {
  const context = canvas.getContext("2d");
  const background = document.createElement("canvas");
  [background.width, background.height] = [W, H];
  landscape(painter(background.getContext("2d")));
  building(painter(background.getContext("2d")), unlocked);
  function draw(x, y, step, away) {
    context.drawImage(background, 0, 0);
    drawSprite(context, x - 10, y - 24, step, away);
  }

  if (!animate) {
    draw(171, unlocked ? 160 : 233, 0, false);
    return;
  }

  const start = performance.now();
  function frame(now) {
    if (!canvas.isConnected) return;
    const t = (now - start) / 2150;
    if (t >= 1) {
      draw(171, 160, 0, false);
      onArrival();
      return;
    }
    const step = Math.floor((now - start) / 125) % 4;
    if (t < 0.28) draw(171 + (t / 0.28) * 60, 233, step, false);
    else if (t < 0.7) draw(231, 233 - ((t - 0.28) / 0.42) * 73, step, true);
    else draw(231 - ((t - 0.7) / 0.3) * 60, 160, step, false);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
