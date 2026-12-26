// Every Flavor chapter: the board turns with scroll, 53,900 dots, and twelve robots drawn with one line.
(() => {
  const $ = (s) => document.querySelector(s),
    still = matchMedia("(prefers-reduced-motion:reduce)"),
    INK = "#372b2d",
    RED = "#c4182c",
    clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const board = $(".board canvas"),
    dots = $(".dots canvas"),
    bots = $(".bots"),
    bc = $(".bots canvas"),
    count = $(".count");
  if (!board) return;
  const A = $(".eras").dataset.assets; // media folder, set by the layout
  // ---- board
  const F = [];
  let frame = -1,
    loaded = false;
  const loadBoard = () => {
    if (loaded) return;
    loaded = true;
    for (let i = 0; i < 24; i++) {
      const im = (F[i] = new Image());
      im.onload = () => {
        if (Math.round(want) === i || frame < 0) paint();
      };
      im.src = A + "board/" + String(i).padStart(2, "0") + ".webp";
    }
  };
  let want = 0,
    under = false;
  const paint = () => {
    let i = Math.round(want);
    if (!(F[i] && F[i].complete && F[i].naturalWidth)) i = F.findIndex((m) => m.complete && m.naturalWidth);
    if (i < 0 || i === frame) return;
    frame = i;
    const g = board.getContext("2d");
    g.clearRect(0, 0, 1100, 781);
    g.drawImage(F[i], 0, 0);
  };
  // ---- canvas helpers
  const fit = (c) => {
    const r = c.getBoundingClientRect(),
      d = Math.min(2, devicePixelRatio || 1);
    if (!r.width) return null;
    if (c.width !== Math.round(r.width * d) || c.height !== Math.round(r.height * d)) {
      c.width = Math.round(r.width * d);
      c.height = Math.round(r.height * d);
    }
    const g = c.getContext("2d");
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, r.width, r.height);
    return [g, r.width, r.height, d];
  };
  const run = (ms, fn) => {
    let raf = 0;
    return {
      play() {
        cancelAnimationFrame(raf);
        if (still.matches) return fn(1);
        const t0 = performance.now(),
          f = (t) => {
            const p = clamp((t - t0) / ms, 0, 1);
            fn(p);
            if (p < 1) raf = requestAnimationFrame(f);
          };
        raf = requestAnimationFrame(f);
      },
      stop() {
        cancelAnimationFrame(raf);
      },
    };
  };
  // ---- one dot per subscriber, packed like a sunflower
  const N = 53900;
  let dp = 0;
  const drawDots = (p) => {
    dp = p;
    const v = fit(dots);
    if (!v) return;
    const [g, w, h, d] = v,
      R = Math.min(w, h) * 0.49,
      cx = far ? w / 2 : w - R - 24,
      n = Math.floor(N * (1 - (1 - p) ** 3)),
      s = R / 235,
      C = [INK, "#e8344e", "#2f6fd0", "#fff8e6"];
    for (let k = 0; k < 4; k++) {
      g.fillStyle = C[k];
      for (let i = 0; i < n; i++) {
        const c = (i * 7919) % 10;
        if ((c < 5 ? 0 : c < 7 ? 1 : c < 8 ? 2 : 3) !== k) continue;
        const r = R * ((i + 0.5) / N) ** 1.15,
          a = i * 2.39996323;
        g.fillRect(cx + r * Math.cos(a) - s / 2, h / 2 + r * Math.sin(a) - s / 2, s, s);
      }
    }
    count.textContent = (p < 1 ? n : N).toLocaleString("en-US");
  };
  const dotRun = run(2200, drawDots);
  // ---- robots: every one starts and ends on the ground line, so it is all one line
  const arc = (x, y, r, a, b, ry = r) => {
    const n = Math.max(8, Math.ceil(Math.abs(b - a) / 9));
    return Array.from({ length: n + 1 }, (_, i) => {
      const t = ((a + ((b - a) * i) / n) * Math.PI) / 180;
      return [x + r * Math.cos(t), y + ry * Math.sin(t)];
    });
  };
  const on = (x, y, r, a) => [x + r * Math.cos((a * Math.PI) / 180), y + r * Math.sin((a * Math.PI) / 180)];
  const eye = (x, y, r, a) => {
    const [ex, ey] = on(x, y, r + 11, a);
    return [...arc(ex, ey, 13, a + 180, a + 540), [ex, ey], ...arc(ex, ey, 4, a, a + 360), on(x, y, r, a)];
  };
  // name, video id, video title, poster, line
  const V = [
      [
        "Scout",
        "qxLeIetkflc",
        "Scout, the balancing robot",
        "scout",
        [
          [0, 0],
          [88, 0],
          ...arc(88, 40, 40, -90, 270),
          [88, 27],
          ...arc(88, 40, 13, -90, 270),
          [88, 27],
          ...[30, 90, 150, 210, 270, 330].flatMap((a) => [on(88, 40, 13, a), on(88, 40, 33, a), on(88, 40, 13, a)]),
          on(88, 40, 13, -50),
          on(88, 40, 40, -50),
          ...arc(100, 88, 74, -70, 2),
          [148, 90],
          ...arc(140, 97, 11, -40, -150),
          [148, 90],
          ...arc(100, 88, 74, 4, 28),
          ...eye(100, 88, 74, 28),
          ...arc(100, 88, 74, 30, 66),
          ...eye(100, 88, 74, 66),
          ...arc(100, 88, 74, 68, 262),
          [112, 12],
          [130, 0],
          [200, 0],
        ],
      ],
      [
        "EtchBot",
        "GoBqf2Dr3V8",
        "A robot to Etch-a-Sketch what I never could",
        "etchbot",
        [
          [0, 0],
          [18, 0],
          [18, 14],
          [182, 14],
          [182, 0],
          [182, 14],
          [160, 14],
          [168, 148],
          [32, 148],
          [40, 14],
          [34, 62],
          ...arc(42, 74, 20, 180, 0),
          [70, 34],
          ...arc(50, 34, 20, 0, -180),
          [30, 74],
          [42, 80],
          ...arc(42, 74, 8, 90, 450),
          [50, 34],
          ...arc(50, 34, 6, 0, 360),
          [70, 40],
          [54, 62],
          [50, 134],
          [150, 134],
          [146, 62],
          [70, 62],
          [72, 78],
          [92, 120],
          [96, 96],
          [112, 118],
          [120, 88],
          [108, 74],
          [128, 84],
          [136, 72],
          [146, 62],
          [130, 74],
          ...arc(158, 74, 20, 180, 0),
          [170, 34],
          ...arc(150, 34, 20, 0, -180),
          [138, 74],
          [150, 74],
          ...arc(158, 74, 8, 180, 540),
          [150, 40],
          ...arc(150, 34, 6, 90, 450),
          [170, 30],
          [182, 14],
          [182, 0],
          [200, 0],
        ],
      ],
      [
        "Light painter",
        "_TpS7tXPe_4",
        "You should build a light painting robot!",
        "light",
        [
          [0, 0],
          [22, 0],
          [22, 22],
          [14, 22],
          [14, 34],
          [166, 34],
          [166, 40],
          [190, 40],
          [190, 18],
          [166, 18],
          [166, 22],
          [22, 22],
          [108, 22],
          [108, 34],
          [108, 132],
          [14, 132],
          [14, 144],
          [166, 144],
          [166, 150],
          [190, 150],
          [190, 128],
          [166, 128],
          [166, 132],
          [118, 132],
          [118, 92],
          [126, 92],
          [126, 74],
          [118, 74],
          [118, 83],
          ...Array.from({ length: 121 }, (_, i) => {
            const t = (i / 120) * Math.PI,
              r = 36 * Math.sin(5 * t);
            return [62 + r * Math.cos(t), 84 + r * Math.sin(t)];
          }),
          [100, 74],
          [100, 92],
          [118, 92],
          [118, 34],
          [118, 22],
          [178, 18],
          [178, 0],
          [200, 0],
        ],
      ],
      [
        "Reaction cube",
        "OeoIK913tRk",
        "Reaction Cube Situation Is Crazy",
        "",
        [
          [0, 0],
          [100, 0],
          [38, 62],
          [38, 62],
          [100, 124],
          [162, 62],
          [100, 0],
          [100, 14],
          [52, 62],
          [100, 110],
          [148, 62],
          [100, 14],
          [100, 26],
          ...arc(100, 62, 36, -90, 270),
          ...arc(100, 62, 28, -90, 270),
          [100, 54],
          ...arc(100, 62, 8, -90, 270),
          ...[30, 150, 270].flatMap((a) => [on(100, 62, 8, a), on(100, 62, 28, a), on(100, 62, 8, a)]),
          [100, 26],
          [100, 14],
          [100, 0],
          [162, 62],
          [174, 74],
          [112, 136],
          [100, 124],
          [112, 136],
          [174, 74],
          [162, 62],
          [100, 0],
          [200, 0],
        ],
      ],
      [
        "Skateboard",
        "PmvN4CGXOQw",
        "Hacking an electric skateboard until it works again",
        "",
        [
          [0, 0],
          [44, 0],
          ...arc(44, 14, 14, -90, 270),
          [44, 9],
          ...arc(44, 14, 5, -90, 270),
          [44, 14],
          [58, 24],
          [54, 34],
          [70, 34],
          [66, 26],
          [70, 34],
          [80, 34],
          [80, 24],
          [122, 24],
          [122, 34],
          [80, 34],
          [122, 34],
          [132, 34],
          [146, 24],
          [146, 34],
          [180, 40],
          [196, 52],
          [194, 57],
          [178, 46],
          [150, 41],
          [50, 41],
          [22, 46],
          [6, 57],
          [4, 52],
          [20, 40],
          [54, 34],
          [146, 34],
          [146, 24],
          [156, 14],
          ...arc(156, 14, 5, 180, 540),
          [156, 0],
          ...arc(156, 14, 14, -90, 270),
          [200, 0],
        ],
      ],
      [
        "Romu",
        "etCkHrlF4sI",
        "My custom motor controller for a home rover",
        "romu",
        [
          [0, 0],
          [46, 0],
          ...arc(46, 34, 34, -90, 270),
          ...[-90, -18, 54, 126, 198].flatMap((a) => [on(46, 34, 34, a), on(46, 34, 27, a), on(46, 34, 34, a)]),
          [46, 0],
          [46, 24],
          ...arc(46, 34, 10, -90, 270),
          [46, 34],
          [30, 58],
          [24, 58],
          [24, 68],
          [34, 68],
          ...arc(38, 84, 22, -110, -340),
          [66, 68],
          ...arc(52, 80, 15, -60, -300),
          [70, 68],
          [82, 68],
          [82, 82],
          [118, 82],
          [118, 68],
          [130, 68],
          [130, 90],
          [120, 90],
          [120, 116],
          [144, 116],
          [144, 90],
          [130, 90],
          [144, 103],
          ...arc(150, 103, 6, 180, 540),
          [144, 96],
          [136, 90],
          [136, 68],
          [178, 68],
          [178, 58],
          [24, 58],
          [146, 58],
          [154, 34],
          ...arc(154, 34, 10, 180, 540),
          [154, 24],
          [154, 0],
          ...arc(154, 34, 34, -90, 270),
          ...[-90, -18, 54, 126, 198].flatMap((a) => [on(154, 34, 34, a), on(154, 34, 27, a), on(154, 34, 34, a)]),
          [154, 0],
          [200, 0],
        ],
      ],
      [
        "Ansel",
        "",
        "",
        "",
        [
          [0, 0],
          [56, 0],
          [56, 10],
          [144, 10],
          [144, 0],
          [144, 10],
          [138, 10],
          [138, 66],
          [126, 78],
          [74, 78],
          [62, 66],
          [62, 10],
          [62, 66],
          [138, 66],
          [126, 78],
          [112, 78],
          [112, 88],
          [104, 88],
          [104, 98],
          [128, 98],
          [128, 134],
          [122, 134],
          [122, 139],
          [110, 139],
          [110, 134],
          [72, 134],
          [72, 98],
          [104, 98],
          [72, 98],
          [78, 104],
          [78, 128],
          [104, 128],
          [104, 104],
          [78, 104],
          [104, 104],
          [104, 116],
          ...arc(114, 116, 7, 180, 540),
          [104, 116],
          [104, 98],
          [96, 98],
          [96, 88],
          [88, 88],
          [88, 78],
          [74, 78],
          [62, 66],
          [62, 10],
          [56, 10],
          [56, 0],
          [200, 0],
        ],
      ],
      [
        "Pendulum",
        "",
        "",
        "",
        [
          [0, 0],
          [34, 0],
          [34, 14],
          [48, 14],
          [48, 26],
          [92, 26],
          [90, 30],
          ...arc(100, 34, 11, 200, 330),
          [111, 40],
          [111, 96],
          [116, 96],
          [116, 122],
          ...arc(100, 114, 8, 30, 390),
          ...[30, 90, 150, 210, 270, 330].flatMap((a) => [on(100, 114, 8, a), on(100, 114, 32, a), on(100, 114, 8, a)]),
          on(100, 114, 32, 30),
          ...arc(100, 114, 32, 30, 390),
          ...arc(100, 114, 38, 30, 390),
          [116, 96],
          [84, 96],
          [89, 96],
          [89, 40],
          [111, 40],
          [92, 26],
          [152, 26],
          [152, 14],
          [48, 14],
          [166, 14],
          [166, 0],
          [200, 0],
        ],
      ],
      [
        "Tele-op arm",
        "",
        "",
        "",
        [
          [0, 0],
          [26, 0],
          [34, 28],
          [52, 28],
          [44, 0],
          [52, 28],
          [148, 28],
          [156, 0],
          [174, 0],
          [166, 28],
          [148, 28],
          [166, 28],
          [166, 38],
          [130, 38],
          [130, 48],
          [70, 48],
          [70, 38],
          [34, 38],
          [34, 28],
          [34, 38],
          [70, 38],
          [70, 48],
          [82, 48],
          [82, 92],
          [118, 92],
          [118, 48],
          [82, 48],
          [92, 48],
          [88, 70],
          [90, 110],
          ...arc(100, 128, 21, 242, 602),
          [92, 118],
          ...[90, 234, 18, 162, 306, 90].map((a) => on(100, 128, 13, a)),
          [92, 118],
          [90, 110],
          [88, 70],
          ...arc(100, 70, 12, 180, 360),
          [110, 110],
          [112, 70],
          ...arc(100, 70, 5, 0, 360),
          [118, 48],
          [130, 48],
          [130, 38],
          [166, 38],
          [166, 28],
          [174, 0],
          [200, 0],
        ],
      ],
      [
        "BenchyGo",
        "",
        "",
        "",
        [
          [0, 0],
          [30, 0],
          ...arc(44, 12, 13, -90, -270),
          [150, 25],
          ...arc(152, 12, 13, 90, -90),
          [44, -1],
          [60, 0],
          [60, 25],
          [60, 58],
          [128, 58],
          [128, 50],
          [152, 50],
          [152, 32],
          [128, 32],
          [128, 25],
          [128, 58],
          [96, 58],
          [96, 68],
          [70, 68],
          [52, 98],
          [92, 90],
          [96, 90],
          [96, 126],
          [90, 126],
          [94, 134],
          [104, 134],
          [104, 150],
          [114, 150],
          [114, 134],
          [130, 134],
          [134, 126],
          [96, 126],
          [102, 120],
          [102, 102],
          [116, 102],
          [116, 120],
          [102, 120],
          [122, 120],
          [128, 126],
          [128, 90],
          [146, 92],
          [136, 68],
          [96, 68],
          [104, 68],
          [104, 58],
          [128, 58],
          [128, 25],
          [150, 0],
          [200, 0],
        ],
      ],
      [
        "Chimera",
        "",
        "",
        "",
        [
          [0, 0],
          [52, 0],
          ...arc(52, 26, 26, -90, 270),
          [52, 17],
          ...arc(52, 26, 9, -90, 270),
          [52, 26],
          [52, 50],
          [28, 50],
          [28, 60],
          [44, 60],
          [44, 136],
          [36, 136],
          [36, 146],
          [164, 146],
          [164, 136],
          [44, 136],
          [92, 136],
          [92, 122],
          [112, 122],
          [102, 122],
          [102, 96],
          [94, 84],
          [110, 84],
          [102, 96],
          [102, 122],
          [112, 122],
          [112, 136],
          [156, 136],
          [156, 60],
          [172, 60],
          [172, 50],
          [28, 50],
          [150, 50],
          [150, 26],
          ...arc(150, 26, 9, 90, 450),
          [150, 17],
          [150, 0],
          ...arc(150, 26, 26, -90, 270),
          [200, 0],
        ],
      ],
      [
        "Turning bed",
        "",
        "",
        "",
        [
          [0, 0],
          [26, 0],
          ...arc(26, 9, 9, -90, 270),
          [26, 18],
          [26, 96],
          [26, 40],
          [174, 40],
          [174, 84],
          [174, 40],
          [100, 40],
          [100, 54],
          [32, 54],
          [32, 70],
          [100, 70],
          [168, 70],
          [168, 54],
          [100, 54],
          [100, 70],
          [128, 70],
          ...arc(146, 74, 17, 195, -15, 10),
          [128, 70],
          [100, 70],
          [100, 40],
          [174, 40],
          [174, 18],
          ...arc(174, 9, 9, 90, -270),
          [174, 18],
          [183, 9],
          [178, 0],
          [200, 0],
        ],
      ],
    ],
    // how each one moves: a point, how far into the motion (-1 to 1), and a running angle
    turn = (q, x, y, a) => {
      const c = Math.cos(a),
        s = Math.sin(a),
        u = q[0] - x,
        v = q[1] - y;
      return [x + u * c - v * s, y + u * s + v * c];
    },
    near = (q, x, y, r) => Math.hypot(q[0] - x, q[1] - y) < r,
    M12 = [
      (q, s) => turn(q, 88, 0, s * 0.2),
      (q, s, w, e) =>
        near(q, 100, 98, 40) && q[1] > 70 && q[0] > 70 ? [q[0] + e * 9 * Math.sin(q[1] * 0.3 + w), q[1] + e * 8 * Math.cos(q[0] * 0.2 + w * 1.3)] : q,
      (q, s) => (q[0] > 99 && q[0] < 127 ? [q[0] + s * 34, q[1]] : q),
      (q, s, w, e) => turn(near(q, 100, 62, 36.5) ? turn(q, 100, 62, e * w) : q, 100, 0, s * 0.16),
      (q, s) => [q[0] + s * 22, q[1]],
      (q, s, w, e) =>
        turn(near(q, 46, 34, 34.5) ? turn(q, 46, 34, e * w) : near(q, 154, 34, 34.5) ? turn(q, 154, 34, e * w) : q, 46, 0, Math.max(0, s) * 0.3),
      (q, s) => (q[1] > 84 ? [100 + (q[0] - 100) * Math.cos(s * 1.35), q[1]] : q),
      (q, s, w, e) => (q[1] > 28 ? turn(near(q, 100, 114, 38.5) && q[1] !== 96 ? turn(q, 100, 114, e * w) : q, 100, 34, s * 0.42) : q),
      (q, s) => (q[1] > 60 && !(q[1] === 92 || q[1] === 48) ? turn(q, 100, 70, s * 0.75) : q),
      (q, s) => (q[1] > 60 ? [100 + (q[0] - 100) * Math.cos(s * 2.2), q[1]] : q),
      (q, s) => (q[0] > 90 && q[0] < 114 && q[1] > 80 ? [q[0] + s * 36, q[1]] : q),
      (q, s) => (q[1] > 52 ? turn(q, 100, 54, s * 0.24) : q),
    ],
    B = V.map((v) => [v[0], v[4]]),
    n6 = V.length;
  // one robot moves at a time, and the motion travels along the line; the one you point at always moves
  let clock = 0;
  const TURN = 1.15,
    amp = (i) => {
      const u = (clock / TURN - i) % n6,
        d = (u + n6) % n6;
      return Math.max(hot === i ? 1 : 0, d < 2.6 ? Math.sin((d / 2.6) * Math.PI) : 0);
    };
  const pose = (i) => {
    const e = bp > 0.98 ? amp(i) : 0,
      b = B[i][1];
    if (!e) return b;
    const w = clock * 4.4,
      s = e * Math.sin(w * 0.8),
      f = M12[i],
      z = b.length - 1;
    return b.map((q, k) => (k && k < z ? f(q, s, w % (Math.PI * 2), e) : q));
  };
  const names = V.map((v, i) => {
    const b = document.createElement(v[1] ? "button" : "div");
    if (v[1]) {
      b.type = "button";
      b.setAttribute("aria-label", "Watch the " + v[0] + " video");
    }
    b.className = "bot";
    const s = document.createElement("span");
    s.textContent = v[0];
    b.append(s);
    if (v[1]) b.onclick = () => show(i);
    b.onmouseenter = b.onfocus = () => {
      hot = i;
      if (!openV) drawBots(bp);
    };
    b.onmouseleave = b.onblur = () => {
      hot = -1;
      if (!openV) drawBots(bp);
    };
    bots.append(b);
    return b;
  });
  // real footage: one clip at a time takes the place of its drawing, then turns back into the line
  const CLIP = ["scout", "etchbot", "light", "", "", "romu", "ansel", "pendulum", "teleop", "benchy", "", ""],
    FILM = CLIP.map((c) => {
      if (!c) return null;
      const box = document.createElement("div"),
        f = document.createElement("video"),
        tag = document.createElement("span");
      box.className = "film";
      tag.textContent = V[CLIP.indexOf(c)][0];
      box.append(f, tag);
      box.film = f;
      f.muted = f.loop = f.playsInline = true;
      f.setAttribute("muted", "");
      f.setAttribute("aria-hidden", "true");
      f.preload = "none";
      for (const t of ["mp4", "webm"]) {
        const s = document.createElement("source");
        s.src = `${A}clip/${c}.${t}`;
        s.type = "video/" + t;
        f.append(s);
      }
      bots.append(box);
      return box;
    });
  const ORDER = [0, 7, 5, 6, 1, 9, 8, 2],
    SHOW = 3.3,
    GAP = 0.5;
  let film = -1,
    fk = 0,
    ft = 0.8;
  const roll = (i) => {
    if (i === film) return;
    if (film >= 0) {
      const o = FILM[film];
      o.classList.remove("on");
      setTimeout(() => o.classList.contains("on") || o.film.pause(), 450);
    }
    film = i;
    if (i >= 0) {
      const f = FILM[i];
      f.film.currentTime = 0;
      f.film
        .play()
        .then(() => film === i && f.classList.add("on"))
        .catch(() => {});
    }
  };
  const reel = (dt) => {
    if (hot >= 0) {
      roll(FILM[hot] ? hot : -1);
      ft = GAP;
      return;
    }
    ft -= dt;
    if (ft > 0) return;
    if (film >= 0) {
      roll(-1);
      ft = GAP;
    } else {
      roll(ORDER[fk++ % ORDER.length]);
      const n = FILM[ORDER[fk % ORDER.length]].film;
      if (n.preload === "none") {
        n.preload = "auto";
        n.load();
      }
      ft = SHOW;
    }
  };
  const player = $(".player"),
    vid = $(".vid"),
    li = bots.parentElement;
  let bp = 0,
    hot = -1,
    openV = null,
    raf = 0;
  const layout = () => {
    const w = bots.clientWidth,
      small = matchMedia("(max-width:820px), (max-height:600px)").matches,
      cols = small ? 3 : 6,
      rows = Math.ceil(n6 / cols),
      cell = w / cols,
      rowH0 = small ? cell * 0.96 + 30 : 0;
    bots.style.height = small ? rows * rowH0 + "px" : "";
    const h = bots.clientHeight,
      rowH = small ? rowH0 : Math.min(cell * 0.98, (h - 322) / 2);
    return {
      w,
      h,
      small,
      cols,
      rows,
      cell,
      rowH,
      k: small ? cell / 204 : Math.min(cell / 200, (rowH - 34) / 160),
      y: (r) => (small ? (r + 1) * rowH - 30 : h - 150 - (rows - 1 - r) * rowH),
    };
  };
  // the whole line, as points; null marks where it leaves one row and enters the next
  const points = (L, place) => {
    const pts = [],
      own = [];
    const put = (p, i) => {
      pts.push(p);
      own.push(i);
    };
    B.forEach((b, i) => {
      const c = i % L.cols,
        r = Math.floor(i / L.cols),
        x0 = c * L.cell + (L.cell - 200 * L.k) / 2,
        y0 = L.y(r);
      if (!c && r) put(null, i);
      if (!c) put([-5, y0], i);
      for (const q of pose(i)) put([x0 + q[0] * L.k, y0 - q[1] * L.k], i);
      if (c === L.cols - 1 || i === n6 - 1) put([L.w + 5, y0], i);
      if (!place) return;
      const s = names[i].style,
        H = L.rowH - 2;
      s.left = c * L.cell + "px";
      s.width = L.cell + "px";
      s.top = y0 - H + 28 + "px";
      s.height = H + "px";
      const f = FILM[i];
      if (f) {
        const fw = L.small ? L.w * 0.62 : Math.min(L.cell * 1.75, L.rowH * 2.1),
          fh = fw * 0.75,
          up = 178 * L.k;
        Object.assign(f.style, {
          width: fw + "px",
          height: fh + "px",
          left: clamp((c + 0.5) * L.cell - fw / 2, L.small ? 0 : 24, L.w - fw - (L.small ? 0 : 24)) + "px",
          top: (r < L.rows / 2 ? y0 - up : y0 + 4 - fh) + "px",
        });
      }
    });
    return [pts, own];
  };
  const pen = (g, L) => {
    g.lineJoin = g.lineCap = "round";
    g.strokeStyle = INK;
    g.lineWidth = Math.max(1.8, L.k * 2.1);
  };
  let box = null;
  const drawBots = (p, keep) => {
    bp = p;
    if (openV) return;
    const L = keep && box ? box : (box = layout()),
      v = fit(bc);
    if (!v) return;
    const [g] = v,
      [pts, own] = points(L, !keep);
    bots.classList.toggle("live", p > 0.98);
    let total = 0;
    const len = pts.map((q, i) => {
      const a = pts[i - 1];
      if (q && a) total += Math.hypot(q[0] - a[0], q[1] - a[1]);
      return total;
    });
    const stop = total * p;
    pen(g, L);
    g.beginPath();
    let end = null;
    for (let i = 0; i < pts.length; i++) {
      const q = pts[i],
        a = pts[i - 1];
      if (!q) continue;
      if (!a) {
        g.moveTo(...q);
        continue;
      }
      if (len[i] > stop) {
        const t = (stop - len[i - 1]) / (len[i] - len[i - 1] || 1);
        end = [a[0] + (q[0] - a[0]) * t, a[1] + (q[1] - a[1]) * t];
        g.lineTo(...end);
        break;
      }
      g.lineTo(...q);
    }
    g.stroke();
    if (end) {
      g.fillStyle = RED;
      g.beginPath();
      g.arc(...end, 6, 0, 7);
      g.fill();
    }
    if (hot >= 0 && V[hot][1] && p > 0.98) {
      g.strokeStyle = RED;
      g.beginPath();
      pose(hot).forEach((q, i) => {
        const c = hot % L.cols,
          x = c * L.cell + (L.cell - 200 * L.k) / 2 + q[0] * L.k,
          y = L.y(Math.floor(hot / L.cols)) - q[1] * L.k;
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      });
      g.stroke();
    }
  };
  const botRun = run(5600, (p) => drawBots(p < 0.5 ? 2 * p * p : 1 - (2 - 2 * p) ** 2 / 2));
  // ---- the string lets go of the robots and winds three times around a video
  const M = 1500;
  const resample = (pts, own) => {
    let total = 0;
    const len = pts.map((q, i) => {
        const a = pts[i - 1];
        if (q && a) total += Math.hypot(q[0] - a[0], q[1] - a[1]);
        return total;
      }),
      out = [];
    let i = 1;
    for (let m = 0; m < M; m++) {
      const s = (total * m) / (M - 1);
      while (i < pts.length - 1 && (len[i] < s || !pts[i] || !pts[i - 1])) i++;
      const a = pts[i - 1],
        b = pts[i],
        t = clamp((s - len[i - 1]) / (len[i] - len[i - 1] || 1), 0, 1);
      out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, own && own[i]]);
    }
    return out;
  };
  const rect = (L, i) => {
    if (L.small) {
      const w = L.w - 44,
        h = (w * 9) / 16;
      return [22, clamp(L.y(Math.floor(i / L.cols)) - h * 0.8, 14, L.h - h - 210), w, h];
    }
    const h = Math.min(L.h - 84, (L.w * 0.54 * 9) / 16),
      w = (h * 16) / 9;
    return [L.w - w - Math.max(40, L.w * 0.045), (L.h - h) / 2, w, h];
  };
  const wound = (L, i) => {
    const [x, y, w, h] = rect(L, i),
      p = [[-5, L.y(L.small ? Math.floor(i / L.cols) : 1)]],
      c = 9;
    if (!L.small) p.push([x * 0.8, L.y(1)]);
    for (let k = 0; k < 3; k++) {
      const o = 5 + k * 5,
        j = [2, -2, 1][k],
        a = x - o + j,
        b = x + w + o - j,
        t = y - o - j,
        e = y + h + o + j;
      p.push([a + c, e], [a, e - c], [a, t + c], [a + c, t], [b - c, t - j], [b, t + c], [b + j, e - c], [b - c, e], [a + 40, e + 2]);
    }
    p.push([x + w, y + h + 20], [L.w + 5, y + h + 20 + (L.small ? 6 : 24)]);
    return resample(p);
  };
  const morph = (from, to, i, ms, done) => {
    cancelAnimationFrame(raf);
    const L = layout(),
      rob = resample(...points(L)),
      fr = wound(L, i),
      cx = ((i % L.cols) + 0.5) / L.cols;
    const f = (p) => {
      const v = fit(bc);
      if (!v) return;
      const [g] = v;
      pen(g, L);
      g.beginPath();
      let prev;
      for (let m = 0; m < M; m++) {
        const d = Math.abs(m / M - (i + 0.5) / n6),
          t = clamp(p * 1.55 - (d * 0.55) / Math.max((i + 0.5) / n6, 1 - (i + 0.5) / n6), 0, 1),
          e = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2,
          sl = Math.sin(e * Math.PI),
          a = rob[m],
          b = fr[m],
          x = a[0] + (b[0] - a[0]) * e + sl * 26 * Math.sin(m * 0.045 + p * 5),
          y = a[1] + (b[1] - a[1]) * e + sl * (34 + 20 * Math.sin(m * 0.031));
        if (prev && Math.abs(x - prev[0]) > L.w * 0.8) g.moveTo(x, y);
        else m ? g.lineTo(x, y) : g.moveTo(x, y);
        prev = [x, y];
      }
      g.stroke();
    };
    if (still.matches || !ms) {
      f(to);
      done && done();
      return;
    }
    const t0 = performance.now();
    const tick = (t) => {
      const q = clamp((t - t0) / ms, 0, 1);
      f(from + (to - from) * q);
      if (q < 1) raf = requestAnimationFrame(tick);
      else done && done();
    };
    raf = requestAnimationFrame(tick);
  };
  const site = /(^|\.)swapnilpande\.me$|^localhost$|^127\.0\.0\.1$/.test(location.hostname);
  const fill = (v, i) => {
    const L = layout(),
      [x, y, w, h] = rect(L, i);
    Object.assign(player.style, { left: x + "px", top: y + "px", width: w + "px", height: h + "px" });
    vid.style.top = L.small ? y + h + 44 + "px" : "";
    player.textContent = "";
    const url = "https://www.youtube.com/watch?v=" + v[1];
    // on the real site the video plays here; elsewhere the picture links to it
    let el;
    if (site) {
      el = document.createElement("iframe");
      el.src = "https://www.youtube-nocookie.com/embed/" + v[1] + "?autoplay=1&rel=0";
      el.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
      el.allowFullscreen = true;
      el.title = v[2];
    } else {
      el = document.createElement("a");
      el.href = url;
      el.target = "_blank";
      el.rel = "noopener";
      el.setAttribute("aria-label", "Watch on YouTube: " + v[2]);
      if (v[3]) {
        const im = new Image();
        im.src = A + "video/" + v[3] + ".webp";
        im.alt = "";
        el.append(im);
      }
      const b = document.createElement("i");
      el.append(b);
    }
    player.append(el);
    vid.querySelector(".vt").textContent = v[2];
    vid.querySelector("a").href = url;
  };
  const show = (i) => {
    if (openV) return;
    roll(-1);
    botRun.stop();
    bp = 1;
    openV = { i };
    hot = -1;
    li.classList.add("open");
    bots.classList.remove("live");
    fill(V[i], i);
    morph(0, 1, i, 1500, () => {
      player.classList.add("on");
      vid.classList.add("on");
      vid.querySelector("button").focus({ preventScroll: true });
    });
    if (far) {
      const y = player.getBoundingClientRect().top;
      scrollBy({ top: y - 90, behavior: still.matches ? "instant" : "smooth" });
    }
  };
  const shut = (quick) => {
    if (!openV) return;
    const i = openV.i;
    player.classList.remove("on");
    vid.classList.remove("on");
    player.textContent = "";
    const end = () => {
      openV = null;
      li.classList.remove("open");
      drawBots(1);
      if (!quick) names[i].focus({ preventScroll: true });
    };
    if (quick) {
      cancelAnimationFrame(raf);
      end();
    } else morph(1, 0, i, 1200, end);
  };
  vid.querySelector("button").onclick = () => shut();
  addEventListener("keydown", (e) => {
    if (e.key === "Escape" && openV && !document.querySelector("dialog[open]")) shut();
  });
  let lp = 0,
    was = 0,
    onScreen = false;
  const live = (t) => {
    lp = 0;
    if (!onScreen || openV || still.matches || bp < 0.98 || under) {
      was = 0;
      roll(-1);
      ft = 0.8;
      return;
    }
    reel(was ? Math.min(0.05, (t - was) / 1000) : 0);
    clock += was ? Math.min(0.05, (t - was) / 1000) : 0;
    was = t;
    drawBots(1, true);
    lp = requestAnimationFrame(live);
  };
  const wake = () => {
    if (!lp) lp = requestAnimationFrame(live);
  };
  new IntersectionObserver((es) => {
    onScreen = es[0].isIntersecting;
    if (onScreen) wake();
  }).observe(bc);
  setInterval(() => onScreen && wake(), 400);
  // ---- tie to scroll
  let last = -9,
    far = false;
  const seen = new Set();
  const phone = new IntersectionObserver(
    (es) =>
      es.forEach((e) => {
        if (!e.isIntersecting || !far || seen.has(e.target)) return;
        seen.add(e.target);
        e.target === dots ? dotRun.play() : botRun.play();
      }),
    { threshold: 0.25 }
  );
  phone.observe(dots);
  phone.observe(bc);
  addEventListener("era", (e) => {
    const { theme, beat, bf, flow, near } = e.detail;
    if (near) loadBoard();
    far = flow;
    if (flow) {
      const r = board.getBoundingClientRect();
      want = clamp((innerHeight - r.top) / (innerHeight + r.height * 0.2), 0, 1) * 23;
      paint();
      return;
    }
    if (theme === "efr" && beat === 0) {
      want = clamp(bf / 0.55, 0, 1) * 23;
      paint();
    }
    const b = theme === "efr" ? beat : -1;
    if (b !== last) {
      if (last === 3) shut(true);
      if (last === 2) dotRun.stop();
      if (last === 3) botRun.stop();
      if (b === 2) {
        drawDots(0);
        dotRun.play();
      }
      if (b === 3) {
        drawBots(0);
        botRun.play();
      }
      last = b;
    }
    // scrolling on un-draws the robots, back to the dot they all started from
    if (b === 3 && bf > 0.7) {
      shut(true);
      botRun.stop();
      drawBots(clamp(1 - (bf - 0.7) / 0.29, 0.001, 1));
    } else if (b === 3 && bp < 1 && under) {
      drawBots(1);
    }
    under = b === 3 && bf > 0.7;
  });
  addEventListener("resize", () => {
    drawDots(dp || 1);
    if (openV) {
      const i = openV.i,
        L = layout(),
        [x, y, w, h] = rect(L, i);
      Object.assign(player.style, { left: x + "px", top: y + "px", width: w + "px", height: h + "px" });
      vid.style.top = L.small ? y + h + 44 + "px" : "";
      morph(1, 1, i, 0);
    } else drawBots(bp || 1);
  });
})();
