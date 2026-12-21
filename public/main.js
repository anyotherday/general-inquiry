(() => {
  "use strict";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  /* Shared: Seattle clock, year, page weight */
  const fmt = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", hour: "2-digit", minute: "2-digit", hour12: false });
  const tick = () => $$(".js-clock").forEach(el => { el.textContent = fmt.format(new Date()); });
  tick(); setInterval(tick, 15000);
  $$(".js-year").forEach(el => { el.textContent = new Date().getFullYear(); });
  addEventListener("load", () => setTimeout(() => {
    const all = [...performance.getEntriesByType("navigation"), ...performance.getEntriesByType("resource")];
    const kb = Math.round(all.reduce((s, e) => s + (e.transferSize || e.encodedBodySize || 0), 0) / 1024);
    if (kb > 0) $$(".js-weight").forEach(el => { el.textContent = kb + " KB"; });
  }, 300));

  /* Figures. Every figure on the site is a density function drawn in the same
     ink grain. x and y are centred, in units of the canvas's shorter side.
     Each returns ink density from 0 to 1. `s` is per-figure state. */
  const gauss = (d, w) => Math.exp(-(d * d) / (w * w));
  const RING_R = [0, 0.13, 0.2, 0.27, 0.34, 0.41];
  const FIGURES = {
    // Two soft masses that nearly meet
    hourglass(x, y) {
      const ay = Math.abs(y);
      const width = 0.012 + ay * 0.85;
      const reach = Math.exp(-Math.pow(ay / 0.34, 2.2));
      const pinch = 1 - gauss(ay, 0.018);
      return gauss(x, width * 0.8) * reach * pinch * 0.62;
    },
    // A core and five layers; the selected one is heavier
    rings(x, y, s) {
      const r = Math.hypot(x, y);
      const sel = s.selected || 0;
      if (r < 0.06) return sel === 0 ? 0.97 : 0.55;
      let v = 0;
      for (let i = 1; i < RING_R.length; i++) {
        v = Math.max(v, i === sel ? gauss(r - RING_R[i], 0.02) * 0.95 : gauss(r - RING_R[i], 0.007) * 0.4);
      }
      return v;
    },
    // The same circle twice: soft, then solid
    pair(x, y) {
      const soft = gauss(Math.hypot(x + 0.17, y), 0.17) * 0.6;
      const d = Math.hypot(x - 0.17, y);
      const hard = d < 0.2 ? 0.9 : gauss(d - 0.2, 0.006) * 0.9;
      return Math.max(soft, hard);
    },
    // A disc whose lower half has slipped sideways
    slip(x, y) {
      const dx = y > 0.02 ? x - 0.06 : x;
      const d = Math.hypot(dx, y);
      if (Math.abs(y - 0.02) < 0.004) return 0;
      const body = d < 0.3 ? 0.42 + 0.4 * Math.max(0, -y + dx * 0.3 + 0.3) : gauss(d - 0.3, 0.008) * 0.5;
      return body;
    },
    // A lit sphere and its shadow
    orb(x, y) {
      const r = 0.28, cy = -0.04;
      const dx = x / r, dy = (y - cy) / r, dd = dx * dx + dy * dy;
      if (dd <= 1) {
        const dz = Math.sqrt(1 - dd);
        const lam = Math.max(0, dx * 0.55 + dy * -0.5 + dz * 0.67);
        return 0.9 - lam * 0.84;
      }
      const ex = (x + 0.1) / 0.36, ey = (y - (cy + r + 0.012)) / 0.035;
      return gauss(Math.hypot(ex, ey), 0.8) * 0.6;
    },
    // One point, and how far it carries
    point(x, y) {
      const r = Math.hypot(x, y);
      if (r < 0.035) return 0.97;
      return (gauss(r, 0.22) * 0.22) + gauss(r - 0.3, 0.004) * 0.3;
    },
  };

  const INK = [20, 20, 18];
  const grains = new Map();

  function makeGrain(canvas) {
    const fn = FIGURES[canvas.dataset.fig];
    if (!fn) return;
    const ctx = canvas.getContext("2d");
    const follow = canvas.hasAttribute("data-follow");
    const state = { selected: 0 };
    const SCALE = 1.5;
    let W = 0, H = 0, img, noise, raf = 0;
    // Figure centre as a fraction of the canvas; the cover's sits right of centre
    let tx = follow ? 0.66 : 0.5, ty = 0.5, px = tx, py = ty;

    const draw = () => {
      const d = img.data, unit = Math.min(W, H), cx = px * W, cy = py * H;
      for (let y = 0; y < H; y++) {
        const v = (y - cy) / unit;
        for (let x = 0; x < W; x++) {
          const i = y * W + x, o = i * 4;
          const on = fn((x - cx) / unit, v, state) > noise[i];
          d[o] = INK[0]; d[o + 1] = INK[1]; d[o + 2] = INK[2]; d[o + 3] = on ? 255 : 0;
        }
      }
      ctx.putImageData(img, 0, 0);
    };
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const w = Math.max(1, Math.round(r.width / SCALE)), h = Math.max(1, Math.round(r.height / SCALE));
      if (w === W && h === H) return;
      W = w; H = h; canvas.width = W; canvas.height = H;
      img = ctx.createImageData(W, H);
      noise = new Float32Array(W * H);
      for (let i = 0; i < noise.length; i++) noise[i] = Math.random();
      if (follow && innerWidth <= 720) { tx = px = 0.74; ty = py = 0.4; }
      draw();
    };
    if (follow) {
      const loop = () => {
        px += (tx - px) * 0.08; py += (ty - py) * 0.08;
        draw();
        raf = Math.abs(tx - px) + Math.abs(ty - py) > 0.0008 ? requestAnimationFrame(loop) : 0;
      };
      addEventListener("pointermove", e => {
        if (reduce.matches || e.pointerType === "touch") return;
        const r = canvas.getBoundingClientRect();
        tx = 0.66 + ((e.clientX - r.left) / r.width - 0.5) * 0.3;
        ty = 0.5 + ((e.clientY - r.top) / r.height - 0.5) * 0.3;
        if (!raf) raf = requestAnimationFrame(loop);
      }, { passive: true });
    }
    let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 120); });
    resize();
    grains.set(canvas, { state, draw });
  }
  $$(".js-grain").forEach(makeGrain);

  /* Practice: select a layer of Fig. 1 */
  const rings = $(".js-rings");
  if (rings) {
    const say = [
      "One decision, stated plainly, with a date attached.",
      "Every real option, including doing nothing.",
      "The beliefs each option depends on, written down.",
      "Terms read, customers called, claims checked.",
      "What to do, in writing, with the tradeoffs.",
      "The facts that would make us change our minds.",
    ];
    const keys = $$("button", rings), out = $(".rings__say", rings), g = grains.get($("canvas", rings));
    const set = i => {
      keys.forEach(k => k.setAttribute("aria-pressed", String(+k.dataset.i === i)));
      out.textContent = say[i];
      if (g) { g.state.selected = i; g.draw(); }
    };
    keys.forEach(k => k.addEventListener("click", () => set(+k.dataset.i)));
    set(0);
  }

  /* Well, Then.: the card turns over */
  $$(".js-bench button").forEach(b => b.addEventListener("click", () => {
    b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true"));
  }));

  /* Field notes: unfold */
  $$(".js-fold").forEach(p => {
    const t = $(".paper__toggle", p);
    const label = t.textContent;
    t.addEventListener("click", () => {
      const open = p.dataset.open !== "true";
      p.dataset.open = String(open);
      t.setAttribute("aria-expanded", String(open));
      t.textContent = open ? "Fold it back" : label;
    });
  });

  /* Contact: copy */
  const copy = $(".js-copy");
  if (copy) copy.addEventListener("click", async () => {
    const mail = $(".js-mail"), status = $(".js-copy-status");
    try { await navigator.clipboard.writeText(mail.textContent.trim()); status.textContent = "Copied"; }
    catch { const r = document.createRange(); r.selectNodeContents(mail); const s = getSelection(); s.removeAllRanges(); s.addRange(r); status.textContent = "Selected"; }
    setTimeout(() => { status.textContent = ""; }, 2400);
  });
})();
