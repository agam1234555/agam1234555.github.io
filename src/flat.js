// A drawn wheel for when 3D graphics are not available. It turns, flicks and opens projects just the same.
export function createFlat(stage, projects, slice, { onSelect, onOpen, onTouch, still, buzz }) {
  const n = projects.length, part = 360 / n, short = (p) => p.name.replace(' screening', '').split(' ');
  stage.innerHTML = `<svg id="flat" viewBox="-160 -160 320 320" role="presentation"><g class="turn">${projects.map((p, i) => { const s = slice(i, n, 52, 155), x = 108 * Math.sin(s.mid), y = -108 * Math.cos(s.mid), w = short(p); return `<g data-i="${i}"><path fill="${p.color}" stroke="#ffc21f" stroke-width="5" d="${s.d}"/><g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><text fill="${p.on}">${w.map((t, k) => `<tspan x="0" y="${(k - (w.length - 1) / 2) * 17 + 5}">${t}</tspan>`).join('')}</text></g></g>`; }).join('')}</g><circle r="44" fill="#1c1503"/><path d="M-14 -36L0 -64L14 -36Z" fill="#fffaf0"/><circle r="22" fill="#fffaf0"/></svg>`;
  const svg = stage.firstChild, turn = svg.querySelector('.turn'); let a = 0, sel = -1, g = null;
  const at = (v) => ((Math.round(-v / part) % n) + n) % n;
  const set = (v, ms = 0) => { a = v; svg.style.setProperty('--ms', still ? '0ms' : ms + 'ms'); svg.style.setProperty('--a', v + 'deg'); const i = at(v); if (i !== sel) { sel = i; onSelect(i); if (g) buzz?.(); } };
  const goTo = (i, ms = 600) => { let d = (-i * part - a) % 360; d = ((d + 540) % 360) - 180; set(Math.round((a + d) / part) * part, ms); };
  const mid = () => { const b = svg.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2]; }, ang = (t) => { const [x, y] = mid(); return Math.atan2(t.clientY - y, t.clientX - x) * 180 / Math.PI; };
  const start = (t, target) => { const s = target.closest?.('[data-i]'); if (!s) return false; g = { x: t.clientX, y: t.clientY, i: +s.dataset.i, last: ang(t), v: 0, t: performance.now(), far: 0, spin: false }; return true; };
  const move = (t) => { const now = ang(t), d = ((now - g.last + 540) % 360) - 180, ms = performance.now(); g.v = g.v * 0.6 + (d / Math.max(1, ms - g.t)) * 0.4; g.last = now; g.t = ms; g.far = Math.max(g.far, Math.hypot(t.clientX - g.x, t.clientY - g.y)); set(a + d); if (g.far > 20) onTouch?.(); };
  const end = (tap) => { if (!g) return; const s = g; g = null; if (tap && s.far < 6) return s.i === sel ? onOpen(s.i) : goTo(s.i); const v = performance.now() - s.t > 80 ? 0 : Math.max(-2, Math.min(2, s.v)); set(Math.round((a + v * 420) / part) * part, 500 + Math.abs(v) * 500); };
  const along = (t) => { const [x, y] = mid(), rx = g.x - x, ry = g.y - y, dx = t.clientX - g.x, dy = t.clientY - g.y; return Math.abs(dx) > Math.abs(dy) || Math.abs(rx * dy - ry * dx) > 0.7 * Math.hypot(rx, ry) * Math.hypot(dx, dy); };
  svg.addEventListener('touchstart', (e) => { if (e.touches.length > 1) return end(false); start(e.touches[0], e.target); }, { passive: true });
  svg.addEventListener('touchmove', (e) => { if (!g) return; const t = e.touches[0]; if (!g.spin) { if (!e.cancelable || !along(t)) return end(false); g.spin = true; } if (e.cancelable) e.preventDefault(); move(t); }, { passive: false });
  svg.addEventListener('touchend', (e) => { if (!g) return; if (e.cancelable) e.preventDefault(); end(true); }); svg.addEventListener('touchcancel', () => end(false));
  svg.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch' && !e.button && start(e, e.target)) svg.setPointerCapture(e.pointerId); });
  svg.addEventListener('pointermove', (e) => { if (g && e.pointerType !== 'touch') move(e); }); svg.addEventListener('pointerup', (e) => { if (e.pointerType !== 'touch') end(true); }); svg.addEventListener('pointercancel', (e) => { if (e.pointerType !== 'touch') end(false); });
  set(0);
  return { goTo, step: (d) => goTo((sel + d + n) % n), spin: () => set(Math.round(a / part) * part + (Math.random() < 0.5 ? -1 : 1) * part * (n * 2 + 1 + Math.floor(Math.random() * (n - 1))), 2200), scroll() {}, tilt() {} };
}
