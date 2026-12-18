(() => {
  "use strict";
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");

  /* Seattle clock */
  const clock = document.getElementById("clock");
  const fmt = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", hour: "2-digit", minute: "2-digit", hour12: false, timeZoneName: "short" });
  const tick = () => { if (clock) clock.textContent = fmt.format(new Date()); };
  tick();
  setInterval(tick, 15000);

  document.getElementById("year").textContent = new Date().getFullYear();

  /* Fig. 1: a sphere on a plane, shaded and ordered-dithered to 1 bit */
  const canvas = document.getElementById("subject");
  const ctx = canvas.getContext("2d");
  const W = canvas.width, H = canvas.height;
  const img = ctx.createImageData(W, H);
  const bayer = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map(v => (v + 0.5) / 64);
  const paper = [239, 238, 233], ink = [18, 18, 17];
  const cx = W * 0.5, cy = H * 0.47, r = W * 0.34, floorY = cy + r;

  function render(t) {
    const a = t * 0.00012;
    let lx = Math.cos(a) * 0.75, ly = -0.55 + Math.sin(a * 0.7) * 0.15, lz = 0.6;
    const ln = Math.hypot(lx, ly, lz); lx /= ln; ly /= ln; lz /= ln;
    // Shadow falls opposite the light, along the floor
    const sx = cx - lx * r * 1.4, sy = floorY + 4;
    const d = img.data;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        let v;
        const dx = (x - cx) / r, dy = (y - cy) / r, dd = dx * dx + dy * dy;
        if (dd <= 1) {
          const dz = Math.sqrt(1 - dd);
          const lam = Math.max(0, dx * lx + dy * ly + dz * lz);
          const rim = Math.pow(1 - dz, 3) * 0.25;
          v = 0.06 + lam * 0.9 + rim * (dy > 0 ? 1 : 0);
        } else if (y > floorY - r * 0.5) {
          // Floor: falls off toward the back, plus a soft elliptical shadow
          const depth = Math.min(1, (y - (floorY - r * 0.5)) / (H - floorY + r * 0.5));
          v = 0.9 + depth * 0.09;
          const ex = (x - sx) / (r * 1.25), ey = (y - sy) / (r * 0.28);
          const sd = ex * ex + ey * ey;
          if (sd < 1) v -= (1 - sd) * 0.72;
        } else {
          v = 0.94 + (y / floorY) * 0.05;
        }
        const on = v < bayer[(y & 7) * 8 + (x & 7)];
        const c = on ? ink : paper, i = (y * W + x) * 4;
        d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
      }
    }
    ctx.putImageData(img, 0, 0);
  }

  let raf = 0, visible = true;
  const loop = t => { render(t); raf = requestAnimationFrame(loop); };
  const start = () => { cancelAnimationFrame(raf); if (reduce.matches || !visible) render(4000); else raf = requestAnimationFrame(loop); };
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; start(); }).observe(canvas);
  }
  reduce.addEventListener?.("change", start);
  start();

  /* Copy email address */
  const mail = document.getElementById("mail");
  const copy = document.getElementById("copy");
  const status = document.getElementById("copy-status");
  copy.addEventListener("click", async () => {
    const addr = mail.textContent.trim();
    try {
      await navigator.clipboard.writeText(addr);
      status.textContent = "Copied";
    } catch {
      const range = document.createRange();
      range.selectNodeContents(mail);
      const sel = getSelection(); sel.removeAllRanges(); sel.addRange(range);
      status.textContent = "Selected. Press Copy";
    }
    setTimeout(() => { status.textContent = ""; }, 2400);
  });

  /* Colophon: actual transferred page weight */
  addEventListener("load", () => {
    setTimeout(() => {
      const entries = [...performance.getEntriesByType("navigation"), ...performance.getEntriesByType("resource")];
      const bytes = entries.reduce((s, e) => s + (e.transferSize || e.encodedBodySize || 0), 0);
      if (bytes > 0) document.getElementById("weight").textContent = Math.round(bytes / 1024);
    }, 300);
  });
})();
