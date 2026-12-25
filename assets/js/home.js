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
  hint.textContent = "Scroll to go back in time";
  const scrub = add("input", "scrub");
  Object.assign(scrub, { type: "range", min: START, max: NOW, step: 0.01, value: NOW });
  scrub.setAttribute("aria-label", "Move through the timeline");

  const span = () => eras.offsetHeight - stage.offsetHeight - 1;
  const go = (t) => scrollTo({ top: eras.offsetTop + clamp((NOW - t) / (NOW - START), 0, 1) * span(), behavior: "instant" });
  scrub.oninput = () => go(+scrub.value);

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
    const t = NOW - clamp((y - top) / span(), 0, 1) * (NOW - START);
    root.style.setProperty("--k", k.toFixed(3));
    strip.classList.toggle("full", k > 0.55);
    head.style.left = pct(t);
    head.classList.toggle("flip", t > NOW - 1);
    flag.textContent = NOW - t < 0.03 ? "Now" : label(t);
    scrub.value = t;
    scrub.setAttribute("aria-valuetext", label(t));
    dateEl.textContent = label(t);
    // the most recently started era covering t; in a gap, the last one before it
    const on =
      E.filter((e) => e.a <= t + 0.002 && e.b >= t - 0.002).sort((p, q) => q.a - p.a)[0] ||
      E.filter((e) => e.a <= t).sort((p, q) => q.a - p.a)[0] ||
      E[E.length - 1];
    E.forEach((e) => (e.el.hidden = e !== on));
    stage.dataset.theme = on.theme;
    const near = [...N].sort((p, q) => Math.abs(p.t - t) - Math.abs(q.t - t)),
      close = near.slice(0, 3).filter((n) => Math.abs(n.t - t) < 1.3);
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
