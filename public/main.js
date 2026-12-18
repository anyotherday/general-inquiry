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

  const css = name => getComputedStyle(document.body).getPropertyValue(name).trim();
  const rgb = hex => { const n = parseInt(hex.replace("#", ""), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };

  /* Cover: Fig. 0, two soft masses that nearly touch, in stochastic grain */
  const field = $(".js-hourglass");
  if (field) {
    const ctx = field.getContext("2d");
    const SCALE = 1.5; // CSS px per grain
    let W = 0, H = 0, img, noise;
    let tx = 0.6, ty = 0.5, px = tx, py = ty, raf = 0;
    const ink = rgb(css("--ink") || "#141412"), paper = rgb(css("--field") || "#e8e6de");

    const draw = () => {
      const d = img.data;
      const cx = px * W, cy = py * H;
      const unit = Math.min(W, H);
      const lobe = unit * 0.36;
      const waist = unit * 0.012;
      for (let y = 0; y < H; y++) {
        const dy = y - cy, ady = Math.abs(dy);
        const width = waist + ady * 0.85;
        const reach = Math.exp(-Math.pow(ady / lobe, 2.2));
        const pinch = 1 - Math.exp(-Math.pow(ady / (unit * 0.018), 2));
        for (let x = 0; x < W; x++) {
          const dx = (x - cx) / width;
          const v = Math.exp(-dx * dx * 1.6) * reach * pinch * 0.97 + 0.004;
          const i = y * W + x, o = i * 4;
          const c = v > noise[i] ? ink : paper;
          d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255;
        }
      }
      ctx.putImageData(img, 0, 0);
    };

    const resize = () => {
      const r = field.getBoundingClientRect();
      W = Math.max(1, Math.round(r.width / SCALE)); H = Math.max(1, Math.round(r.height / SCALE));
      field.width = W; field.height = H;
      img = ctx.createImageData(W, H);
      noise = new Float32Array(W * H);
      for (let i = 0; i < noise.length; i++) noise[i] = Math.random();
      if (innerWidth <= 720) { tx = px = 0.62; ty = py = 0.3; }
      draw();
    };

    const loop = () => {
      px += (tx - px) * 0.08; py += (ty - py) * 0.08;
      draw();
      raf = Math.abs(tx - px) + Math.abs(ty - py) > 0.0008 ? requestAnimationFrame(loop) : 0;
    };
    const aim = (x, y) => {
      if (reduce.matches) return;
      const r = field.getBoundingClientRect();
      tx = 0.58 + ((x - r.left) / r.width - 0.5) * 0.5;
      ty = 0.5 + ((y - r.top) / r.height - 0.5) * 0.35;
      if (!raf) raf = requestAnimationFrame(loop);
    };
    addEventListener("pointermove", e => aim(e.clientX, e.clientY), { passive: true });
    let rt; addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(resize, 120); });
    resize();
  }

  /* Practice: Fig. 1 rings */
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
    const keys = $$("button", rings), circles = $$(".ring", rings), out = $(".rings__say", rings);
    const set = i => {
      keys.forEach(k => k.setAttribute("aria-pressed", String(+k.dataset.i === i)));
      circles.forEach(c => c.classList.toggle("is-on", +c.dataset.i === i));
      out.textContent = say[i];
    };
    keys.forEach(k => k.addEventListener("click", () => set(+k.dataset.i)));
    set(0);
  }

  /* Well, Then.: cards turn over */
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
