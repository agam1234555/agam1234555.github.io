// The 3D project wheel on the first screen.
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const TAU = Math.PI * 2, UP = Math.PI / 2;
const mod = (a) => ((a + Math.PI) % TAU + TAU) % TAU - Math.PI;

function sector(r0, r1, half, gap) {
  // straight, even gaps between slices: the inset angle depends on the radius
  const a1 = half - gap / r1, a0 = half - gap / r0, s = new THREE.Shape();
  s.absarc(0, 0, r1, -a1, a1, false); s.absarc(0, 0, r0, a0, -a0, true); s.closePath();
  return s;
}
const extrude = (shape, depth, bevel = 0.05) => new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 5, curveSegments: 40 });

function icon(id, mat, dark) {
  const g = new THREE.Group(), add = (geo, x = 0, y = 0, z = 0, m = mat) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; g.add(o); return o; };
  const box = (w, h, d = 0.24, r = 0.07) => new RoundedBoxGeometry(w, h, d, 4, r);
  if (id === 'buildfeed') [[-0.36, 0.42], [0, 0.94], [0.36, 0.66]].forEach(([x, h]) => add(box(0.27, h), x, h / 2 - 0.46, 0.12));
  if (id === 'shop') {
    add(box(0.88, 0.72, 0.36, 0.1), 0, -0.14, 0.18);
    add(new THREE.TorusGeometry(0.22, 0.055, 12, 32, Math.PI), 0, 0.2, 0.18);
  }
  if (id === 'hinglish') {
    const s = new THREE.Shape(); s.moveTo(-0.32, -0.3); s.lineTo(-0.44, -0.58); s.lineTo(-0.02, -0.34); s.lineTo(0.3, -0.34); s.quadraticCurveTo(0.52, -0.34, 0.52, -0.12); s.lineTo(0.52, 0.2); s.quadraticCurveTo(0.52, 0.42, 0.3, 0.42); s.lineTo(-0.3, 0.42); s.quadraticCurveTo(-0.52, 0.42, -0.52, 0.2); s.lineTo(-0.52, -0.1); s.quadraticCurveTo(-0.52, -0.26, -0.32, -0.3);
    add(extrude(s, 0.16, 0.04), 0, 0, 0.04);
    [-0.24, 0, 0.24].forEach((x) => add(new THREE.SphereGeometry(0.075, 16, 12), x, 0.04, 0.25, dark));
  }
  if (id === 'orbs') {
    add(new THREE.TorusGeometry(0.42, 0.075, 14, 48), 0, 0, 0.16);
    add(new THREE.SphereGeometry(0.17, 24, 18), 0, 0, 0.2); add(new THREE.SphereGeometry(0.12, 20, 16), 0.3, 0.3, 0.24);
  }
  if (id === 'cycle') {
    const s = new THREE.Shape(); s.moveTo(0, 0.56); s.bezierCurveTo(0.1, 0.3, 0.42, 0.08, 0.42, -0.16); s.absarc(0, -0.16, 0.42, 0, Math.PI, true); s.bezierCurveTo(-0.42, 0.08, -0.1, 0.3, 0, 0.56);
    add(extrude(s, 0.18, 0.06), 0, 0, 0.06);
  }
  if (id === 'parkinsons') [0.3, 0.66, 1, 0.52, 0.8].forEach((h, i) => add(new THREE.CapsuleGeometry(0.065, h - 0.13, 6, 14), (i - 2) * 0.22, 0, 0.14));
  return g;
}

export function createWheel(canvas, projects, { onSelect, onOpen, still, small, onTouch, onLost, buzz }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  // phones drop 3D graphics when memory is short. If it does not come back, the drawn wheel takes over.
  let back = 0; canvas.addEventListener('webglcontextlost', (e) => { e.preventDefault(); back = setTimeout(() => { seen = false; onLost?.(); }, 1500); }); canvas.addEventListener('webglcontextrestored', () => { clearTimeout(back); wake(); });
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 60);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.42;
  const sun = new THREE.DirectionalLight('#fff', 2.1); sun.position.set(-4, 6, 9); sun.castShadow = true; sun.shadow.mapSize.set(small ? 1024 : 1536, small ? 1024 : 1536); sun.shadow.radius = 5;
  Object.assign(sun.shadow.camera, { left: -5, right: 5, top: 5, bottom: -5, near: 1, far: 24 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03;
  scene.add(sun, new THREE.HemisphereLight('#fff', '#ffc21f', 0.75));

  const tilt = new THREE.Group(), spin = new THREE.Group(); tilt.add(spin); scene.add(tilt);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.ShadowMaterial({ color: '#7a4a00', opacity: 0.3 })); floor.position.z = -0.45; floor.receiveShadow = true; tilt.add(floor);
  const n = projects.length, half = Math.PI / n;
  const white = new THREE.MeshStandardMaterial({ color: '#fffaf0', roughness: 0.38 }), ink = new THREE.MeshStandardMaterial({ color: '#1c1503', roughness: 0.4 });
  const geo = extrude(sector(1.08, 3, half, 0.075), 0.42, 0.07);
  const slices = projects.map((p, i) => {
    const g = new THREE.Group(), m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: p.color, roughness: 0.34 }));
    m.castShadow = m.receiveShadow = true; m.userData.i = i; g.rotation.z = -i * half * 2; g.add(m);
    const ic = icon(p.id, white, ink); ic.position.set(2.12, 0, 0.5); g.add(ic); spin.add(g);
    return { g, m, ic, lift: 0 };
  });
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.82, 0.9, 0.62, 72), ink); hub.rotation.x = UP; hub.position.z = 0.2; hub.castShadow = true; tilt.add(hub);
  const needle = new THREE.Shape(); needle.moveTo(-0.3, 0.62); needle.quadraticCurveTo(0, 1.2, 0, 1.2); needle.quadraticCurveTo(0, 1.2, 0.3, 0.62); needle.closePath();
  const arrow = new THREE.Mesh(extrude(needle, 0.1, 0.03), white); arrow.position.z = 0.55; arrow.castShadow = true; tilt.add(arrow);
  const cap = new THREE.Mesh(new THREE.SphereGeometry(0.52, 48, 24, 0, TAU, 0, UP), white); cap.rotation.x = UP; cap.scale.y = 0.42; cap.position.z = 0.5; cap.castShadow = true; tilt.add(cap);

  let ang = still ? UP : UP - TAU * 1.25, vel = 0, target = UP, sel = -1, hover = -1, drag = null, px = 0, py = 0, sx = 0, sy = 0, prog = 0, raf = 0, free = !still, seen = true, last = 0, thumb = false, touch = null, intro = still ? 1 : 0;
  const at = (a) => ((Math.round((a - UP) / (half * 2)) % n) + n) % n, nearest = () => at(ang);
  const choose = (i, user) => { if (i === sel) return; sel = i; onSelect(i, user); if (thumb) buzz?.(); };
  const goTo = (i) => { vel = 0; free = false; const want = UP + i * half * 2; target = ang + mod(want - ang); choose(i, true); wake(); };
  const wake = () => { if (!raf && seen) { last = performance.now(); raf = requestAnimationFrame(tick); } };

  function tick(now) {
    raf = 0; const dt = Math.max(0, Math.min(0.04, (now - last) / 1000)) /* a frame's timestamp can be older than wake() */; last = now; let busy = false;
    if (!drag) {
      if (free && Math.abs(vel) > 0.7) { ang += vel * dt; vel *= Math.exp(-1.5 * dt); target = UP + Math.round((ang + vel * 0.12 - UP) / (half * 2)) * half * 2; busy = true; }
      else { free = false; const d = target - ang; vel += (d * 60 - vel * 11) * dt; vel = Math.max(-9, Math.min(9, vel)); ang += vel * dt; if (Math.abs(d) > 0.0008 || Math.abs(vel) > 0.004) busy = true; else { ang = target; vel = 0; } }
      choose(free ? nearest() : at(target), false);
    } else { busy = true; choose(nearest(), true); }
    intro += (1 - intro) * (1 - Math.exp(-3.4 * dt)); if (intro < 0.998) busy = true;
    sx += (px - sx) * (1 - Math.exp(-6 * dt)); sy += (py - sy) * (1 - Math.exp(-6 * dt)); if (Math.abs(px - sx) + Math.abs(py - sy) > 0.002) busy = true;
    spin.rotation.z = ang + prog * Math.PI * 2;
    tilt.rotation.set((-0.5 + sy * 0.16) * (1 - prog), (-0.24 + sx * 0.22) * (1 - prog), 0); tilt.scale.setScalar(0.5 + 0.5 * intro);
    slices.forEach((s, i) => {
      const want = i === sel ? 1 : i === hover ? 0.45 : 0, k = 1 - Math.exp(-12 * dt); s.lift += (want - s.lift) * k; if (Math.abs(want - s.lift) > 0.004) busy = true;
      s.m.position.set(s.lift * 0.2, 0, s.lift * 0.34); s.ic.position.set(2.12 + s.lift * 0.2, 0, 0.5 + s.lift * 0.36); s.ic.rotation.z = -spin.rotation.z - s.g.rotation.z; s.ic.scale.setScalar(1 + s.lift * 0.2);
    });
    renderer.render(scene, cam); if (busy) wake();
  }

  const ray = new THREE.Raycaster(), v = new THREE.Vector2(), c = new THREE.Vector3();
  const local = (e) => { const b = canvas.getBoundingClientRect(); v.set(((e.clientX - b.left) / b.width) * 2 - 1, -((e.clientY - b.top) / b.height) * 2 + 1); return b; };
  const hit = (e) => { local(e); ray.setFromCamera(v, cam); const h = ray.intersectObjects(slices.map((s) => s.m))[0]; return h ? h.object.userData.i : -1; };
  const angleAt = (e) => { const b = local(e); c.set(0, 0, 0).applyMatrix4(tilt.matrixWorld).project(cam); return Math.atan2((v.y - c.y) * b.height, (v.x - c.x) * b.width); };
  const grab = (e, i) => { drag = { a: angleAt(e), t: performance.now(), x: e.clientX, y: e.clientY, moved: 0, i }; vel = 0; free = false; canvas.classList.add('grab'); wake(); };
  const turn = (e) => { const a = angleAt(e), d = mod(a - drag.a), t = performance.now(), dt = Math.max(1, t - drag.t) / 1000; ang += d; vel = vel * 0.6 + (d / dt) * 0.4; drag.a = a; drag.t = t; drag.moved = Math.max(drag.moved, Math.hypot(e.clientX - drag.x, e.clientY - drag.y)); wake(); };
  canvas.addEventListener('pointerdown', (e) => { if (e.pointerType === 'touch' || e.button || hit(e) < 0) return; thumb = false; grab(e, hit(e)); canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return; if (drag) return turn(e);
    if (e.pointerType === 'mouse') { const h = hit(e); if (h !== hover) { hover = h; canvas.style.cursor = h < 0 ? '' : 'grab'; wake(); } }
  });
  const drop = (e) => { if (!drag) return; const d = drag; drag = null; canvas.classList.remove('grab'); if (performance.now() - d.t > 80) vel = 0; vel = Math.max(-16, Math.min(16, vel)); target = UP + Math.round((ang - UP) / (half * 2)) * half * 2; free = true; if (e.type === 'pointerup' && d.moved < 6) { vel = 0; d.i === sel ? onOpen(d.i) : goTo(d.i); } wake(); };
  const mice = (e) => { if (e.pointerType !== 'touch') drop(e); }; canvas.addEventListener('pointerup', mice); canvas.addEventListener('pointercancel', mice);
  // Fingers. The first move decides: along the rim turns the wheel, towards or away from the middle scrolls the page.
  // Safari only lets a page keep the gesture if that very first move is claimed.
  const along = (t) => {
    const b = canvas.getBoundingClientRect(); c.set(0, 0, 0).applyMatrix4(tilt.matrixWorld).project(cam); const rx = touch.x - (b.left + (c.x + 1) * b.width / 2), ry = touch.y - (b.top + (1 - c.y) * b.height / 2), dx = t.clientX - touch.x, dy = t.clientY - touch.y;
    return Math.abs(dx) > Math.abs(dy) || Math.abs(rx * dy - ry * dx) > 0.7 * Math.hypot(rx, ry) * Math.hypot(dx, dy);
  };
  const let_go = (type) => { touch = null; drop({ type }); };
  canvas.addEventListener('touchstart', (e) => { if (e.touches.length > 1) { if (touch) let_go('cancel'); return; } const t = e.touches[0], i = hit(t); if (i < 0) return; touch = { x: t.clientX, y: t.clientY, spin: false }; thumb = true; grab(t, i); }, { passive: true });
  canvas.addEventListener('touchmove', (e) => {
    if (!touch) return; const t = e.touches[0];
    if (!touch.spin) { if (t.clientX === touch.x && t.clientY === touch.y) return; if (!e.cancelable || !along(t)) return let_go('cancel'); touch.spin = true; }
    if (e.cancelable) e.preventDefault(); turn(t); if (drag.moved > 20) onTouch?.();
  }, { passive: false });
  canvas.addEventListener('touchend', (e) => { if (!touch) return; if (e.cancelable) e.preventDefault(); let_go('pointerup'); });
  canvas.addEventListener('touchcancel', () => { if (touch) let_go('cancel'); });
  canvas.addEventListener('pointerleave', () => { hover = -1; wake(); });
  if (!still) addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; px = (e.clientX / innerWidth) * 2 - 1; py = (e.clientY / innerHeight) * 2 - 1; wake(); }, { passive: true });
  const size = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return; renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, h, false); cam.aspect = w / h; cam.position.set(0, 0, (small ? 12.5 : 13.4) * Math.max(1, 1.04 / cam.aspect)); cam.updateProjectionMatrix(); wake(); };
  new ResizeObserver(size).observe(canvas); size();
  new IntersectionObserver(([x]) => { seen = x.isIntersecting; if (seen) wake(); }).observe(canvas);
  return { goTo, step: (d) => goTo((sel + d + n) % n), spin: () => { free = true; vel = (Math.random() < 0.5 ? -1 : 1) * (9 + Math.random() * 6); wake(); }, scroll: (p) => { prog = p; wake(); }, tilt: (x, y) => { px = x; py = y; if (prog < 0.98) wake(); } };
}
