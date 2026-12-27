// Matrix rain behind the projects. The letters are Hindi; near the pointer they are
// respelled in English letters, which is what Hinglish is.
const LETTERS = [['अ', 'a'], ['आ', 'aa'], ['इ', 'i'], ['क', 'ka'], ['ख', 'kha'], ['ग', 'ga'], ['च', 'cha'], ['ज', 'ja'], ['त', 'ta'], ['द', 'da'], ['न', 'na'], ['प', 'pa'], ['ब', 'ba'], ['म', 'ma'], ['य', 'ya'], ['र', 'ra'], ['ल', 'la'], ['व', 'va'], ['श', 'sha'], ['स', 'sa'], ['ह', 'ha']];
const HINDI = '"Noto Sans Devanagari","Nirmala UI","Kohinoor Devanagari","Devanagari Sangam MN",sans-serif', TRAIL = 13;

export function createRain(canvas, colors, still) {
  const g = canvas.getContext('2d'); if (!g) return;
  let w, h, cell, cols, rows, drops, glyph, raf = 0, seen = false, last = 0, px = -1, py = -1, lx = 0, ly = 0;
  const pick = () => Math.floor(Math.random() * LETTERS.length);
  const size = () => {
    const d = Math.min(devicePixelRatio, 1.5); w = canvas.clientWidth; h = canvas.clientHeight; if (!w || !h) return;
    canvas.width = w * d; canvas.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle';
    cell = w < 700 ? 32 : 37; cols = Math.ceil(w / cell); rows = Math.ceil(h / cell);
    drops = Array.from({ length: cols }, () => ({ y: Math.random() * (rows + TRAIL), v: 2.2 + Math.random() * 4.6 }));
    glyph = Array.from({ length: cols * rows }, pick); lx = w * 0.3; ly = h * 0.3; draw(0);
  };
  function draw(t) {
    const idle = px < 0, R = Math.min(190, w * 0.34);
    // with no pointer, the reading spot wanders by itself
    const gx = idle ? w * (0.5 + 0.42 * Math.sin(t / 3100)) : px, gy = idle ? h * (0.22 + 0.08 * Math.sin(t / 2300 + 1)) : py;
    lx += (gx - lx) * (still ? 1 : 0.14); ly += (gy - ly) * (still ? 1 : 0.14);
    g.clearRect(0, 0, w, h); const near = [];
    g.fillStyle = '#fff'; g.font = `500 ${cell * 0.58}px ${HINDI}`;
    for (let c = 0; c < cols; c++) for (let r = 2; r < rows; r++) { // the top two rows stay clear for the menu
      const x = (c + 0.5) * cell, y = (r + 0.5) * cell, q = Math.hypot(x - lx, y - ly) / R, i = c * rows + r;
      if (q < 1) { near.push([x, y, i, 1 - q * q, c]); continue; }
      const k = still ? TRAIL * 0.6 : drops[c].y - r; if (k < 0 || k > TRAIL) continue;
      g.globalAlpha = k < 1 ? 0.5 : 0.24 * (1 - k / TRAIL); g.fillText(LETTERS[glyph[i]][0], x, y);
    }
    g.font = `750 ${cell * 0.47}px "Onest Variable",sans-serif`;
    near.forEach(([x, y, i, a, c]) => { g.globalAlpha = Math.min(1, a * 1.5); g.fillStyle = colors[c % colors.length]; g.fillText(LETTERS[glyph[i]][1], x, y); }); g.globalAlpha = 1;
  }
  const tick = (t) => {
    raf = 0; if (!seen) return; raf = requestAnimationFrame(tick); if (t - last < 32) return; const dt = Math.min(0.08, (t - last) / 1000); last = t;
    drops.forEach((d, c) => { const was = Math.floor(d.y); d.y += d.v * dt; const now = Math.floor(d.y); if (now !== was && now < rows) glyph[c * rows + now] = pick(); if (d.y > rows + TRAIL) { d.y = -Math.random() * 8; d.v = 2.2 + Math.random() * 4.6; } });
    draw(t);
  };
  new ResizeObserver(size).observe(canvas);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && !still && !raf) raf = requestAnimationFrame(tick); }).observe(canvas);
  const at = (e) => { const b = canvas.getBoundingClientRect(); px = e.clientX - b.left; py = e.clientY - b.top; if (still) draw(0); };
  const box = canvas.parentElement; box.addEventListener('pointermove', at, { passive: true }); box.addEventListener('pointerdown', at, { passive: true });
  // a finger keeps turning letters while the page scrolls under it
  const touch = (e) => at(e.touches[0]); box.addEventListener('touchstart', touch, { passive: true }); box.addEventListener('touchmove', touch, { passive: true }); ['touchend', 'touchcancel'].forEach((n) => box.addEventListener(n, () => { px = -1; }, { passive: true }));
  box.addEventListener('pointerleave', () => { px = -1; }); box.addEventListener('pointercancel', () => { px = -1; });
}
