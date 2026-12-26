// EtchBot, zoomed through time. One camera move per press: whole portrait, planned points, one move, one control step.
(() => {
  const box = document.querySelector(".zoom"),
    open = document.querySelector("[data-zoom]");
  if (!box || !open) return;
  const { assets: A, line: LINE_JS } = document.querySelector(".eras").dataset; // set by the layout
  const $ = (s) => box.querySelector(s),
    cv = $("canvas"),
    g = cv.getContext("2d"),
    still = matchMedia("(prefers-reduced-motion:reduce)");
  const L = [
    { s: 60, name: "60 s", h: "One face, one line.", b: "", n: "Traced from a real EtchBot drawing." },
    { s: 10, name: "10 s", h: "AI on a GPU, then 20,000 points in order.", b: "", n: "Traced from a real EtchBot drawing." },
    { s: 3e-3, name: "3 ms", h: "One move. 150 W at peak.", b: "", n: "" },
    { s: 5e-5, name: "50 µs", h: "A new plan, 20,000 times a second.", b: "", n: "" },
  ];
  let BOX = [0, 0, 1, 1];
  let P = null,
    W = 0,
    H = 0,
    at = 0,
    z = 0,
    raf = 0,
    last = 0,
    clock = 0;
  const load = () =>
    P
      ? Promise.resolve()
      : new Promise((ok) => {
          const s = document.createElement("script");
          s.src = LINE_JS;
          s.onload = s.onerror = () => {
            const b = atob(window.LINE || ""),
              n = b.length / 4;
            P = [];
            for (let i = 0; i < n; i++)
              P.push([
                ((b.charCodeAt(i * 4) + 256 * b.charCodeAt(i * 4 + 1)) / 65535) * 1.1,
                ((b.charCodeAt(i * 4 + 2) + 256 * b.charCodeAt(i * 4 + 3)) / 65535) * 1.1,
                b.charCodeAt(i * 4) & 1,
              ]);
            BOX = window.LINEBOX;
            pick();
            ok();
          };
          document.head.append(s);
        });
  let I = 0,
    seg = 1;
  const STEPS = 60; // 3 ms / 50 us
  const pick = () => {
    // a clear, longish move near the glasses
    let best = -1;
    for (let i = 40; i < P.length - 40; i++) {
      const [x, y] = P[i],
        d = Math.hypot(P[i + 1][0] - x, P[i + 1][1] - y);
      if (!P[i + 1][2] && !P[i][2] && Math.hypot(x - 0.586, y - 0.33) < 0.16 && d > best) {
        best = d;
        I = i;
      }
    }
    seg = best;
  };
  const mix = (a, b, t) => a + (b - a) * t,
    wide = () => W > 820;
  // camera: pixels per unit at each level, and where the focus point sits on screen
  const view = () => {
    const bar = $(".zbar").offsetHeight,
      w = wide(),
      top = w ? 0 : $(".ztext").getBoundingClientRect().bottom + 8,
      h = H - bar - top,
      cw = w ? W * 0.55 : W;
    return { cx: w ? W * 0.7 : W / 2, cy: top + h / 2, h, fit: Math.min(h * 0.96, cw * 0.98), cw };
  };
  function draw() {
    if (!P || !P.length) return;
    const v = view(),
      k0 = Math.log(v.fit),
      ks = [k0, Math.log(v.fit * 4.5), Math.log((v.cw * 0.62) / seg), Math.log((((v.cw * 0.62) / seg) * STEPS) / 3.2)],
      a = Math.min(2, Math.floor(z)),
      f = z - a,
      S = Math.exp(mix(ks[a], ks[a + 1], f));
    const mid = [(P[I][0] + P[I + 1][0]) / 2, (P[I][1] + P[I + 1][1]) / 2],
      pull = Math.min(1, (S / v.fit - 1) / 1.5),
      fx = mix(BOX[3] / 2, mid[0], pull),
      fy = mix(0.5, mid[1], pull);
    const X = (p) => v.cx + (p[0] - fx) * S,
      Y = (p) => v.cy + (p[1] - fy) * S,
      d = Math.min(2, devicePixelRatio || 1);
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, W, H);
    g.save();
    g.beginPath();
    g.rect(wide() ? W * 0.43 : 0, wide() ? 0 : v.cy - v.h / 2, W, H);
    g.clip();
    g.strokeStyle = g.fillStyle = "#372b2d";
    g.lineJoin = g.lineCap = "round";
    const m = 30,
      inside = (p) => X(p) > -m && X(p) < W + m && Y(p) > -m && Y(p) < H + m;
    // the line, up to the moving pen on level 0
    const pen = z < 0.5 ? Math.max(2, Math.floor(P.length * Math.min(1, clock / 6))) : P.length;
    g.lineWidth = Math.max(0.7, Math.min(3, 1.7 + z));
    g.globalAlpha = mix(1, 0.55, Math.min(1, Math.max(0, z - 0.3)));
    g.beginPath();
    let up = true;
    for (let i = 0; i < pen; i++) {
      if (S < v.fit * 3 || inside(P[i]) || (i + 1 < P.length && inside(P[i + 1])) || i === I || i === I + 1) {
        up || P[i][2] ? g.moveTo(X(P[i]), Y(P[i])) : g.lineTo(X(P[i]), Y(P[i]));
        up = false;
      } else up = true;
    }
    g.stroke();
    g.globalAlpha = 1;
    const dot = (x, y, r, c) => {
      g.fillStyle = c || "#372b2d";
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
    };
    const pts = Math.min(1, Math.max(0, (z - 0.45) * 2.5));
    if (pts) {
      g.globalAlpha = pts;
      for (const p of P) if (inside(p)) dot(X(p), Y(p), mix(2.4, 7, Math.min(1, Math.max(0, z - 1))));
      g.globalAlpha = 1;
    }
    const A = P[I],
      B = P[I + 1],
      ang = Math.atan2(B[1] - A[1], B[0] - A[0]),
      nx = -Math.sin(ang),
      ny = Math.cos(ang),
      tick = Math.min(1, Math.max(0, (z - 1.5) * 2.5));
    if (tick) {
      g.globalAlpha = tick;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(X(A), Y(A));
      g.lineTo(X(B), Y(B));
      g.stroke();
      const len = mix(9, 30, Math.max(0, z - 2));
      g.lineWidth = mix(1.2, 2, Math.max(0, z - 2));
      g.beginPath();
      for (let i = 0; i <= STEPS; i++) {
        const p = [mix(A[0], B[0], i / STEPS), mix(A[1], B[1], i / STEPS)];
        if (!inside(p)) continue;
        g.moveTo(X(p) - nx * len, Y(p) - ny * len);
        g.lineTo(X(p) + nx * len, Y(p) + ny * len);
      }
      g.stroke();
      g.globalAlpha = 1;
    }
    const red = "#c4182c";
    if (z < 0.5) {
      const p = P[pen - 1];
      if (pen < P.length) dot(X(p), Y(p), 5, red);
    } else if (z >= 1.5) {
      const near = z > 2.5,
        n = near ? 4 : STEPS,
        s0 = near ? STEPS / 2 - 2 : 0,
        u = (clock % 5) / 5,
        st = near ? Math.floor(u * n) + Math.min(1, ((u * n) % 1) * 1.6) : u * n,
        q = (s0 + st) / STEPS;
      const p = [mix(A[0], B[0], q), mix(A[1], B[1], q)];
      if (near) {
        const e = s0 + Math.floor(u * n) + 1,
          a1 = [mix(A[0], B[0], (e - 1) / STEPS), mix(A[1], B[1], (e - 1) / STEPS)],
          b1 = [mix(A[0], B[0], e / STEPS), mix(A[1], B[1], e / STEPS)];
        g.strokeStyle = red;
        g.lineWidth = 7;
        g.beginPath();
        g.moveTo(X(a1), Y(a1));
        g.lineTo(X(b1), Y(b1));
        g.stroke();
      }
      dot(X(p), Y(p), near ? 13 : 9, red);
    }
    g.restore();
  }
  function frame(now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
    last = now;
    clock += dt;
    const go = at - z;
    z = still.matches || Math.abs(go) < 0.002 ? at : z + go * (1 - Math.exp(-dt * 4.2));
    if (still.matches) clock = 9.4;
    draw();
    if (box.open && !still.matches) raf = requestAnimationFrame(frame);
  }
  const size = () => {
    const r = box.getBoundingClientRect(),
      d = Math.min(2, devicePixelRatio || 1);
    W = r.width;
    H = r.height;
    cv.width = W * d;
    cv.height = H * d;
    draw();
  };
  const lo = Math.log10(5e-5),
    hi = Math.log10(60),
    marks = L.map((l, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = l.name;
      b.style.left = [0, 26, 68, 100][i] + "%";
      b.onclick = () => set(i);
      $(".zaxis").append(b);
      return b;
    });
  function set(i) {
    at = Math.max(0, Math.min(L.length - 1, i));
    const l = L[at];
    $(".zscale").textContent = l.name;
    $("h2").textContent = l.h;
    $(".zbody").textContent = l.b;
    $(".znote").textContent = l.n;
    marks.forEach((m, j) => (j === at ? m.setAttribute("aria-current", "step") : m.removeAttribute("aria-current")));
    $(".zout").disabled = at === 0;
    $(".zin").textContent = at === L.length - 1 ? "Done" : "Zoom in";
    clock = 0;
    if (still.matches) requestAnimationFrame(frame);
  }
  $(".zin").onclick = () => (at === L.length - 1 ? box.close() : set(at + 1));
  $(".zout").onclick = () => set(at - 1);
  $(".zclose").onclick = () => box.close();
  box.addEventListener("keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      set(at + 1);
    }
    if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      set(at - 1);
    }
  });
  box.addEventListener("close", () => {
    cancelAnimationFrame(raf);
    document.documentElement.style.overflow = "";
    open.focus({ preventScroll: true });
  });
  open.onclick = async () => {
    box.showModal();
    document.documentElement.style.overflow = "hidden";
    z = 0;
    last = 0;
    set(1);
    await load();
    size();
    $(".zin").focus({ preventScroll: true });
    raf = requestAnimationFrame(frame);
  };
  addEventListener("resize", () => box.open && size());

  // The portrait inside the Every Flavor chapter. Scrolling back in time un-draws it, down to a dot on launch day.
  const fc = open.querySelector("canvas"),
    fg = fc.getContext("2d");
  let fw = 0,
    fh = 0,
    fd = 1,
    shown = 0,
    goal = 1,
    anim = 0,
    intro = false;
  // two photos of the same screen, blank and drawn; the pen uncovers the drawn one along the real line
  const pic = (n) => {
    const m = new Image();
    m.src = A + "video/" + n + ".webp";
    m.onload = () => face();
    return m;
  };
  let blank = null,
    drawn = null;
  const ink = document.createElement("canvas");
  function face() {
    if (!P || !P.length || !fw) return;
    if (!blank) {
      blank = pic("blank");
      drawn = pic("drawn");
    }
    if (!blank.naturalWidth || !drawn.naturalWidth) return;
    const iw = blank.naturalWidth,
      ih = blank.naturalHeight,
      S = Math.max(fw / iw, fh / ih),
      ox = (fw - iw * S) * 0.53,
      oy = (fh - ih * S) * 0.5,
      U = BOX[2] * iw * S,
      px = (p) => ox + BOX[0] * iw * S + p[0] * U,
      py = (p) => oy + BOX[1] * iw * S + p[1] * U,
      n = Math.max(2, Math.round(P.length * shown));
    fg.setTransform(fd, 0, 0, fd, 0, 0);
    fg.drawImage(shown > 0.995 ? drawn : blank, ox, oy, iw * S, ih * S);
    if (shown <= 0.995) {
      ink.width = fc.width;
      ink.height = fc.height;
      const k = ink.getContext("2d");
      k.setTransform(fd, 0, 0, fd, 0, 0);
      k.lineCap = k.lineJoin = "round";
      k.lineWidth = Math.max(4, 11 * S);
      k.beginPath();
      for (let i = 0; i < n; i++) i && !P[i][2] ? k.lineTo(px(P[i]), py(P[i])) : k.moveTo(px(P[i]), py(P[i]));
      k.stroke();
      k.globalCompositeOperation = "source-in";
      k.drawImage(drawn, ox, oy, iw * S, ih * S);
      fg.setTransform(1, 0, 0, 1, 0, 0);
      fg.drawImage(ink, 0, 0);
      fg.setTransform(fd, 0, 0, fd, 0, 0);
      fg.fillStyle = "#c4182c";
      fg.beginPath();
      fg.arc(px(P[n - 1]), py(P[n - 1]), 6, 0, 7);
      fg.fill();
    }
    const lens = open.querySelector(".lens");
    lens.style.left = px(P[I]) + "px";
    lens.style.top = py(P[I]) + "px";
    open.classList.toggle("ready", shown > 0.97);
    open.disabled = shown < 0.5;
  }
  const tick = () => {
    const d = goal - shown;
    shown = still.matches || Math.abs(d) < 0.0015 ? goal : shown + d * (intro ? 0.035 : 0.2);
    if (shown === goal) intro = false;
    face();
    anim = shown === goal ? 0 : requestAnimationFrame(tick);
  };
  const want = (g) => {
    goal = g;
    if (!anim) anim = requestAnimationFrame(tick);
  };
  let seen = false;
  addEventListener("era", async (e) => {
    const { theme, f, flow, near } = e.detail;
    if (!near) return;
    await load();
    if (theme === "efr") {
      if (flow ? !seen : e.detail.beat === 1 && shown < 0.02) {
        seen = intro = true;
      }
      want(flow ? 1 : e.detail.beat === 1 ? Math.min(1, Math.max(0, 1 - (e.detail.bf - 0.72) / 0.26)) : e.detail.beat < 1 ? 0 : shown);
    }
  });
  new ResizeObserver(() => {
    const r = fc.getBoundingClientRect();
    fd = Math.min(2, devicePixelRatio || 1);
    fw = r.width;
    fh = r.height;
    fc.width = fw * fd;
    fc.height = fh * fd;
    load().then(face);
  }).observe(fc);
})();
