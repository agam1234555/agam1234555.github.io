// Everything that only a finger does: the card deck, sliding over words, swiping pages, tilting the phone.
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const under = (t, sel) => document.elementFromPoint(t.clientX, t.clientY)?.closest?.(sel);
export const buzz = (ms = 6) => { try { if (navigator.userActivation?.hasBeenActive) navigator.vibrate?.(ms); } catch {} };

// Cards stick one after another. The next one rises over the last, which shrinks and tips back.
export function deck(track) {
  const box = track.querySelector('.cards'), cards = [...box.children]; let start = 0, pitch = 1, tall = 1, tops = [], raf = 0;
  track.classList.add('deck');
  const draw = () => {
    raf = 0; const y = scrollY;
    cards.forEach((c, i) => {
      const stop = start + i * pitch - tops[i], next = stop + pitch - 10;
      const k = i < cards.length - 1 ? clamp((y - next + tall) / tall) : 0, e = clamp((stop - y) / tall);
      if (c._k !== k) { c.style.setProperty('--k', k.toFixed(3)); c._k = k; } if (c._e !== e) { c.style.setProperty('--e', e.toFixed(3)); c._e = e; }
    });
  };
  const size = () => { const s = getComputedStyle(cards[0]); tall = cards[0].offsetHeight; pitch = tall + parseFloat(s.marginBottom); tops = cards.map((c) => parseFloat(getComputedStyle(c).top)); start = box.getBoundingClientRect().top + scrollY; draw(); };
  const on = () => { if (!raf) raf = requestAnimationFrame(draw); }, ro = new ResizeObserver(size); ro.observe(document.body); size();
  addEventListener('scroll', on, { passive: true });
  return () => { track.classList.remove('deck'); ro.disconnect(); cancelAnimationFrame(raf); removeEventListener('scroll', on); cards.forEach((c) => { c.style.removeProperty('--k'); c.style.removeProperty('--e'); c._k = c._e = undefined; }); };
}

// Slide a finger over a group and each thing it crosses reacts.
export function slideOver(el, sel, fn) {
  let was = null; const go = (e) => { const x = under(e.touches[0], sel); if (x && x !== was && el.contains(x)) fn(x); was = x; };
  el.addEventListener('touchstart', go, { passive: true }); el.addEventListener('touchmove', go, { passive: true }); el.addEventListener('touchend', () => { was = null; }, { passive: true });
}

export function swipe(el, fn) {
  let s = null; el.addEventListener('touchstart', (e) => { s = e.touches.length === 1 ? e.touches[0] : null; }, { passive: true });
  el.addEventListener('touchend', (e) => { if (!s) return; const t = e.changedTouches[0], dx = t.clientX - s.clientX, dy = t.clientY - s.clientY; s = null; if (Math.abs(dx) > 36 && Math.abs(dx) > Math.abs(dy) * 1.4) fn(Math.sign(dx)); }, { passive: true });
}

// In the wheel menu, press, slide round and let go.
export function slidePick(svg, pick) {
  let hot = null, moved = false, s; const set = (g) => { if (g === hot) return; hot?.classList.remove('hot'); hot = g; if (g) { g.classList.add('hot'); if (moved) buzz(); } };
  svg.addEventListener('touchstart', (e) => { s = e.touches[0]; moved = false; set(under(s, 'g')); }, { passive: true });
  svg.addEventListener('touchmove', (e) => { const t = e.touches[0]; if (e.cancelable) e.preventDefault(); if (Math.hypot(t.clientX - s.clientX, t.clientY - s.clientY) > 12) moved = true; set(under(t, 'g')); }, { passive: false });
  svg.addEventListener('touchend', (e) => { const g = hot; set(null); if (!moved) return; if (e.cancelable) e.preventDefault(); if (g && svg.contains(g)) pick(g); });
  svg.addEventListener('touchcancel', () => set(null));
}

// Phone tilt. Android gives it freely. An iPhone asks, so it is only requested from a tap on the button.
export function tilt(button, fn) {
  const D = window.DeviceOrientationEvent; if (!D || !isSecureContext) return; let x = 0, y = 0, rest = null;
  const read = (e) => {
    if (e.beta == null || e.gamma == null) return; const a = (screen.orientation?.angle ?? window.orientation ?? 0 + 360) % 360, land = a === 90 || a === 270 || a === -90, f = a === 270 || a === -90 ? -1 : 1;
    const h = land ? e.beta * f : e.gamma, v = land ? -e.gamma * f : e.beta; rest = rest === null ? v : rest + (v - rest) * 0.01; // however the phone is held becomes "level"
    const nx = clamp(h / 28, -1, 1), ny = clamp((v - rest) / 28, -1, 1); if (Math.abs(nx - x) + Math.abs(ny - y) < 0.025) return; x += (nx - x) * 0.35; y += (ny - y) * 0.35; fn(x, y);
  };
  const start = () => addEventListener('deviceorientation', read, { passive: true });
  if (typeof D.requestPermission !== 'function') return start();
  button.dataset.ok = '1'; button.onclick = async () => { try { if ((await D.requestPermission()) === 'granted') start(); } catch {} button.remove(); };
}
