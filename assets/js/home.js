// Builds the timeline strip from the .era and .events markup, then ties it to scroll position.
(() => {
  const $ = (s, r = document) => r.querySelector(s),
    $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const strip = $(".strip"),
    track = $(".track"),
    eras = $(".eras"),
    stage = $(".stage"),
    dateEl = $(".date");
  if (!strip || !eras) return;
  const root = document.documentElement;
  root.classList.add("js");
  strip.hidden = false;
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  // "2024-06" or "2024-06-20" -> 2024.47. With end=true a bare month means its last day.
  const year = (s, end) => {
    const [y, m, d] = s.split("-").map(Number);
    return y + (m - 1) / 12 + (d ? (d - 1) / 365 : end ? 1 / 12 : 0);
  };
  const today = new Date(),
    NOW = today.getFullYear() + today.getMonth() / 12 + (today.getDate() - 1) / 365;
  const label = (t) => MONTHS[clamp(Math.floor((t % 1) * 12 + 1e-6), 0, 11)] + " " + Math.floor(t);

  const E = $$(".era").map((el) => ({ el, a: year(el.dataset.from), b: el.dataset.to ? year(el.dataset.to, true) : NOW, ...el.dataset }));
  const N = $$(".events li").map((el) => ({ el, t: year(el.dataset.date) }));
  const START = Math.min(...E.map((e) => e.a)),
    pct = (t) => ((t - START) / (NOW - START)) * 100 + "%";

  // Chapters: one short stop per scroll. Smaller roles stay on the strip and are mentioned in the text.
  const C = E.filter((e) => e.chapter);
  C.forEach((c, i) => {
    c.hi = i ? C[i - 1].lo : NOW;
    c.lo = i === C.length - 1 ? START : year(c.since || c.from);
  });
  // each chapter has a scroll weight, and may name dates to pass at even intervals
  let sum = 0;
  C.forEach((c) => {
    c.w = +c.weight || 1;
    c.at = sum;
    sum += c.w;
    const s = c.stops ? c.stops.split(",").map((d) => year(d)) : [];
    c.keys = s.length ? [c.hi, ...s.slice(1, -1), c.lo] : [c.hi, c.lo];
  });
  const timeAt = (c, f) => {
    const n = c.keys.length - 1,
      k = Math.min(n - 1, Math.floor(f * n));
    return c.keys[k] + (c.keys[k + 1] - c.keys[k]) * (f * n - k);
  };
  const fracAt = (c, t) => {
    const n = c.keys.length - 1;
    let k = c.keys.findIndex((x, i) => i < n && t <= x + 1e-9 && t >= c.keys[i + 1] - 1e-9);
    k = k < 0 ? 0 : k;
    return (k + (c.keys[k] - t) / (c.keys[k] - c.keys[k + 1])) / n;
  };
  const next = $(".next");
  const add = (tag, cls, css = {}) => {
    const n = document.createElement(tag);
    n.className = cls;
    Object.assign(n.style, css);
    track.append(n);
    return n;
  };
  for (const e of E) {
    const n = add("div", `bar r${e.row}${e.theme === "atdev" ? " on-dark" : ""}`, {
      left: pct(e.a),
      width: ((e.b - e.a) / (NOW - START)) * 100 + "%",
      top: e.row === "1" ? "26px" : "76px",
    });
    n.dataset.theme = e.theme;
    n.append(document.createElement("i"));
    const b = document.createElement("b");
    b.textContent = e.label;
    n.append(b);
  }
  add("div", "axis");
  for (let q = Math.ceil(START * 4) / 4; q < NOW; q += 0.25) {
    const y = q % 1 === 0;
    add("span", "tick" + (y ? " y" : ""), { left: pct(q) });
    if (y) add("span", "year" + (q % 2 ? " odd" : ""), { left: pct(q) }).textContent = q;
  }
  const readout = add("div", "readout", { right: `calc(${100 - parseFloat(pct(Math.min(...N.map((n) => n.t))))}% + 20px)` });
  const head = add("div", "head"),
    flag = document.createElement("span");
  head.append(flag);
  const hint = add("div", "hint");
  hint.textContent = "Scroll, or click any year";
  const scrub = add("input", "scrub");
  Object.assign(scrub, { type: "range", min: START, max: NOW, step: 0.01, value: NOW });
  scrub.setAttribute("aria-label", "Move through the timeline");

  const unit = () => (eras.offsetHeight - stage.offsetHeight - 1) / sum,
    still = matchMedia("(prefers-reduced-motion:reduce)");
  const flow = matchMedia("(max-width:820px), (max-height:600px)"); // small windows: a normal page, nothing pinned
  const to = (u, smooth) =>
    scrollTo({
      top: flow.matches
        ? C[Math.floor(u)].el.getBoundingClientRect().top + scrollY
        : eras.offsetTop + (C[Math.floor(u)].at + (u % 1) * C[Math.floor(u)].w) * unit(),
      behavior: smooth && !still.matches ? "smooth" : "instant",
    });
  const go = (t) => {
    const i = Math.max(
      0,
      C.findIndex((c) => t >= c.lo - 1e-9)
    );
    to(i + clamp(fracAt(C[i], t), 0, 0.999));
  };
  scrub.oninput = () => go(+scrub.value);
  // Every Flavor has beats inside its chapter; each gets a tab, so none has to be scrolled through
  const beats = $$(".beats > li"),
    tabs = $(".tabs"),
    efrAt = C.findIndex((c) => c.theme === "efr");
  beats.forEach((b, i) => {
    const t = document.createElement("button");
    t.type = "button";
    t.textContent = b.dataset.tab;
    t.onclick = () => to(efrAt + (i + 0.3) / beats.length, true);
    tabs.append(t);
  });

  const say = (n) => {
    readout.textContent = "";
    const s = document.createElement("span");
    s.textContent = n.el.children[0].textContent;
    readout.append(s, n.el.children[1].textContent);
    N.forEach((m) => m.dot.classList.toggle("now", m === n));
  };
  for (const n of N) {
    n.dot = add("button", "dot", { left: pct(n.t) });
    n.dot.type = "button";
    n.dot.setAttribute("aria-label", n.el.textContent.trim());
    n.dot.onmouseenter = n.dot.onfocus = () => say(n);
    n.dot.onmouseleave = n.dot.onblur = () => update();
    n.dot.onclick = () => go(n.t);
  }

  function update() {
    const top = eras.offsetTop,
      y = scrollY;
    const k = clamp((y - top * 0.25) / (top * 0.6), 0, 1); // lines grow into bars as the first page leaves
    const q = clamp((y - top) / unit(), 0, sum - 1e-6),
      qi = C.findLastIndex((c) => q >= c.at);
    let u = qi + clamp((q - C[qi].at) / C[qi].w, 0, 0.9999);
    if (flow.matches) {
      const line = innerHeight * 0.4,
        i = Math.max(
          0,
          C.findLastIndex((c) => c.el.getBoundingClientRect().top <= line)
        ),
        r = C[i].el.getBoundingClientRect();
      u = i + clamp((line - r.top) / r.height, 0, 0.999);
      if (y < top * 0.5) u = 0;
    }
    const at = Math.floor(u),
      on = C[at],
      f = u - at,
      t = timeAt(on, f);
    let beat = -1;
    if (on.theme === "efr") {
      beat = Math.min(beats.length - 1, Math.floor(f * beats.length));
      beats.forEach((x, i) => x.classList.toggle("on", i === beat));
    }
    if (stage.dataset.beat !== String(beat)) {
      stage.dataset.beat = beat;
      [...tabs.children].forEach((x, i) => (i === beat ? x.setAttribute("aria-current", "step") : x.removeAttribute("aria-current")));
    }
    stage.classList.toggle("xray", !flow.matches && beat === 0 && f * beats.length > 0.62);
    dispatchEvent(
      new CustomEvent("era", {
        detail: { theme: on.theme, f, beat, bf: f * beats.length - beat, flow: flow.matches, near: y > 8 && y > top - innerHeight },
      })
    );
    root.style.setProperty("--k", k.toFixed(3));
    strip.classList.toggle("full", k > 0.55);
    head.style.left = pct(t);
    head.classList.toggle("flip", t > NOW - 1);
    flag.textContent = NOW - t < 0.03 ? "Now" : label(t);
    scrub.value = t;
    scrub.setAttribute("aria-valuetext", label(t));
    dateEl.textContent = label(t);
    const nx = C[at + 1];
    next.textContent = nx ? "Keep going: " + nx.chapter + " ↓" : "Back to top ↑";
    next.onclick = () => (nx ? to(at + 1.02, true) : scrollTo({ top: 0, behavior: still.matches ? "instant" : "smooth" }));
    C.forEach((e) => (e.el.hidden = !flow.matches && e !== on));
    stage.dataset.theme = on.theme;
    const near = [...N].sort((p, q) => Math.abs(p.t - t) - Math.abs(q.t - t)),
      close = near.slice(0, 3).filter((n) => n.t >= on.lo && n.t <= on.hi);
    N.forEach((n) => {
      n.el.hidden = !close.includes(n);
      n.el.classList.toggle("now", n === near[0] && close.includes(n));
    });
    say(near[0]);
  }
  let queued = false;
  const queue = () => {
    if (!queued) {
      queued = true;
      requestAnimationFrame(() => {
        queued = false;
        update();
      });
    }
  };
  addEventListener("scroll", queue, { passive: true });
  addEventListener("resize", queue);
  addEventListener("load", queue);
  update();
})();
