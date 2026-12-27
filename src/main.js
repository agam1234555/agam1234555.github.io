import '@fontsource-variable/gabarito'; import '@fontsource-variable/onest'; import './style.css';
import gsap from 'gsap'; import { ScrollTrigger } from 'gsap/ScrollTrigger'; import Lenis from 'lenis';
import { projects, skills } from './data.js'; import { toys } from './toys.js'; import { createRain } from './rain.js'; import { buzz, deck, slideOver, slidePick, swipe, tilt } from './touch.js';
gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s), root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
// The device setting decides, unless the visitor turned motion on here
let saved = null; try { saved = localStorage.getItem('motion'); } catch {}
const still = calm && saved !== 'on'; root.classList.toggle('still', still);
const [mOn, mOff] = document.querySelectorAll('.motion'); mOn.hidden = !still; mOff.hidden = !calm || still;
mOn.onclick = () => { try { localStorage.setItem('motion', 'on'); } catch {} location.reload(); }; mOff.onclick = () => { try { localStorage.removeItem('motion'); } catch {} location.reload(); };
// phones and tablets
const small = matchMedia('(max-width:900px),(hover:none)'); const finger = matchMedia('(hover:none)').matches; root.classList.toggle('finger', finger);
document.addEventListener('touchstart', () => {}, { passive: true }); // lets Safari show pressed states
const by = Object.fromEntries(projects.map((p) => [p.id, p]));
const paint = (el, p) => { el.style.setProperty('--c', p.color); el.style.setProperty('--on', p.on); };

// smooth scrolling for mice; touch keeps its own
let lenis; if (!still) { lenis = new Lenis({ lerp: 0.12 }); lenis.on('scroll', ScrollTrigger.update); gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }
const jump = (id) => { const el = $(id); if (lenis) { lenis.start(); lenis.scrollTo(el, { duration: 1.2, force: true }); } else el.scrollIntoView(); };
document.addEventListener('click', (e) => { const a = e.target.closest('a[href^="#"]'); if (!a) return; const id = a.getAttribute('href').slice(1); if (by[id]) { e.preventDefault(); openSheet(id); } else if ($('#' + id)) { e.preventDefault(); jump('#' + id); } });

// ring drawing shared by the menu, its button and the no-WebGL fallback
const at = (r, a) => `${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}`;
const slice = (i, n, r0, r1, from = 0, sweep = Math.PI * 2) => { const s = sweep / n, a = from + i * s - (sweep > 6.2 ? s / 2 : 0), b = a + s, big = s > Math.PI ? 1 : 0; return { d: `M${at(r1, a)}A${r1} ${r1} 0 ${big} 1 ${at(r1, b)}L${at(r0, b)}A${r0} ${r0} 0 ${big} 0 ${at(r0, a)}Z`, mid: (a + b) / 2 }; };
$('#orb svg').innerHTML = projects.map((p, i) => `<path fill="${p.color}" d="${slice(i, 6, 6.5, 15.5).d}"/>`).join('') + '<circle r="4.2" fill="#fff"/>';

// project cards
const pic = (f, alt = '') => `<img src="img/${f}.webp" alt="${alt}" decoding="async">`;
// the project's links, the one that opens at once first
const opens = (p) => {
  const links = [[p.demo, p.live ? 'Open the demo' : 'Open the live demo']]; if (p.live) links[p.live.first ? 'unshift' : 'push']([p.live.url, p.live.label]);
  return links.map(([url, label], i) => `<a class="btn${i ? '' : ' on'}" href="${url}">${label}</a>`).join('');
};
$('#track').insertAdjacentHTML('beforeend', '<div class="cards">' + projects.map((p, i) => `<article class="card${p.wide ? ' w' : ''}" id="card-${p.id}" style="--c:${p.color};--on:${p.on};--i:${i}"><div class="media">${p.wide ? `<div class="lap">${pic(p.wide)}</div>` : ''}${p.tall ? `<div class="tel">${pic(p.tall)}</div>` : ''}${p.tall2 ? `<div class="tel">${pic(p.tall2)}</div>` : ''}</div><div class="txt"><h3><a href="#${p.id}">${p.name}</a></h3><p class="proof"><b>${p.proof[0]}</b> ${p.proof[1]}</p><p>${p.stack.split(', ').slice(0, 3).join(', ')}</p><div class="more"><div><p>${p.line}</p><div class="row"><a class="btn on" href="#${p.id}">Play with it</a><a class="btn" href="${p.live?.first ? p.live.url : p.demo}">${p.live?.first ? 'Live shop' : 'Live demo'}</a></div></div></div></div></article>`).join('') + '</div><div class="wip"><h3>Still building:<br>TaxLaw-as-Code India</h3><p>My final-year project, in a team of two. We turn India’s income tax rules for salaried people into code, and use the Z3 solver to prove that the 1961 and 2025 Acts give the same answer.</p><p class="proof"><b>59 of 59</b> wrong AI tax answers caught in a blind test of 120, with 7 false alarms</p></div>');

// skills: scrolling lights them one by one; pointing or tapping takes over
const mouse = matchMedia('(hover:hover) and (pointer:fine)').matches;
$('#cloud').innerHTML = skills.map(([s]) => `<button type="button">${s}</button>`).join('');
const words2 = [...$('#cloud').children], fan = $('#fan'); let lit = -1, mine = false, peek = null;
if (finger) { const lens = document.createElement('div'); lens.className = 'lens'; $('#used').before(lens); peek = document.createElement('div'); peek.className = 'peek'; lens.append($('#used'), peek); slideOver($('#cloud'), 'button', (b) => { mine = true; const i = words2.indexOf(b); if (i !== lit) buzz(); light(i); }); }
function light(i) {
  if (i === lit) return; lit = i; const ids = skills[i].slice(1);
  words2.forEach((b, k) => { b.classList.toggle('lit', k === i); b.setAttribute('aria-pressed', k === i); });
  $('#used').innerHTML = ids.map((id) => `<a href="#${id}" style="--c:${by[id].color};--on:${by[id].on}">${by[id].name}</a>`).join('');
  if (peek) peek.innerHTML = ids.slice(0, 3).map((id, k, a) => `<a href="#${id}" tabindex="-1" aria-hidden="true" style="--c:${by[id].color};--r:${(k - (a.length - 1) / 2) * 7}deg;--d:${k * 45}ms">${pic(by[id].wide || by[id].tall)}</a>`).join('');
  if (mouse) fan.innerHTML = ids.slice(0, 3).map((id, k, a) => `<div style="--c:${by[id].color};--r:${(k - (a.length - 1) / 2) * 11}deg;--x:${(k - (a.length - 1) / 2) * 62}%;--d:${k * 45}ms">${pic(by[id].wide || by[id].tall)}</div>`).join('');
}
words2.forEach((b, i) => { b.onpointerenter = (e) => { if (e.pointerType === 'mouse') { mine = true; light(i); } }; b.onfocus = b.onclick = () => { mine = true; light(i); }; }); light(1);

// ten-part dial for the CGPA, and the wheel standing in for the "o" in "something"
document.querySelectorAll('#dial svg').forEach((s) => { s.innerHTML = Array.from({ length: 10 }, (_, i) => `<path d="${slice(i, 10, 118, 156, Math.PI / 10).d}"/>`).join(''); });
$('#oh').innerHTML = projects.map((p, i) => `<path fill="${p.color}" d="${slice(i, 6, 6.6, 15.3).d}"/>`).join('');

// project sheet. The card you press grows into it.
const sheet = $('#sheet'); let from = null; const chev = (d) => `<svg viewBox="0 0 24 24"><path d="${d < 0 ? 'M15 5l-7 7 7 7' : 'M9 5l7 7-7 7'}"/></svg>`;
function openSheet(id, push = true) {
  const card = $('#card-' + id), r = card.getBoundingClientRect(), grow = !still && document.startViewTransition && !sheet.open && r.right > 0 && r.left < innerWidth && r.bottom > 0 && r.top < innerHeight;
  if (!grow) return fillSheet(id, push);
  card.style.viewTransitionName = 'proj'; root.classList.add('vt');
  const vt = document.startViewTransition(() => { card.style.viewTransitionName = ''; sheet.style.viewTransitionName = 'proj'; fillSheet(id, push); }); vt.ready.catch(() => {}); vt.finished.catch(() => {}).finally(() => { sheet.style.viewTransitionName = ''; root.classList.remove('vt'); });
}
function fillSheet(id, push) {
  const p = by[id], k = projects.indexOf(p), nx = projects[(k + 1) % 6], pv = projects[(k + 5) % 6]; paint(sheet, p);
  const shots = [...new Set([p.wide, p.tall, ...p.shots].filter(Boolean))], tall = shots.every((s) => /^(cy|shop)/.test(s));
  sheet.innerHTML = `<div class="top"><button type="button" class="bk">Back to work</button><button type="button" class="btn x">Close</button></div><div class="car"><div class="reel${tall ? ' p' : ''}" tabindex="0" aria-label="Screenshots">${shots.map((s, i) => `<figure>${pic(s, `${p.name}, screenshot ${i + 1}`)}</figure>`).join('')}</div>${shots.length > 1 ? `<button type="button" aria-label="Previous screenshot">${chev(-1)}</button><button type="button" aria-label="Next screenshot">${chev(1)}</button><div class="dots">${'<i></i>'.repeat(shots.length)}</div>` : ''}</div><div class="sh"><h2 id="st">${p.name}</h2><div class="lede"><div><p>${p.story}</p><p class="small">${p.role}<br>${p.stack}</p><div class="row">${opens(p)}${p.code ? `<a class="btn" href="${p.code}">View the code</a>` : ''}</div>${p.live?.note ? `<p class="small wake">${p.live.note}</p>` : ''}</div><ul>${p.facts.map((f) => `<li>${f}</li>`).join('')}</ul></div><section class="toy"><h3>${p.toyTitle}</h3><div class="play"></div></section><div class="pn"><button type="button" class="pv">Back: ${pv.name}</button><button type="button" class="nx">Next:<br>${nx.name}</button></div></div>`;
  const reel = $('.reel', sheet), figs = [...reel.children], dots = [...sheet.querySelectorAll('.dots i')]; let at = 0;
  const mark = () => { const c = reel.scrollLeft + reel.clientWidth / 2; at = figs.reduce((b, f, i) => (Math.abs(f.offsetLeft + f.offsetWidth / 2 - c) < Math.abs(figs[b].offsetLeft + figs[b].offsetWidth / 2 - c) ? i : b), 0); dots.forEach((d, i) => d.classList.toggle('on', i === at)); };
  const slide = (d) => { const f = figs[(at + d + figs.length) % figs.length]; reel.scrollTo({ left: f.offsetLeft + f.offsetWidth / 2 - reel.clientWidth / 2, behavior: still ? 'auto' : 'smooth' }); };
  reel.onscroll = mark;
  // drag the screenshots with a mouse; let go and the nearest one settles
  let grab = null; reel.onpointerdown = (e) => { if (e.pointerType !== 'mouse' || e.button) return; e.preventDefault(); grab = { x: e.clientX, l: reel.scrollLeft, t: performance.now() }; reel.setPointerCapture(e.pointerId); reel.classList.add('grab'); };
  reel.onpointermove = (e) => { if (grab) reel.scrollLeft = grab.l - (e.clientX - grab.x); };
  reel.onpointerup = reel.onpointercancel = (e) => { if (!grab) return; const dx = e.clientX - grab.x, fast = Math.abs(dx) / (performance.now() - grab.t) > 0.5; grab = null; const was = at; mark(); const to = fast && at === was ? Math.max(0, Math.min(figs.length - 1, at - Math.sign(dx))) : at; const f = figs[to]; reel.scrollTo({ left: f.offsetLeft + f.offsetWidth / 2 - reel.clientWidth / 2, behavior: still ? 'auto' : 'smooth' }); setTimeout(() => reel.classList.remove('grab'), still ? 0 : 450); }; sheet.querySelectorAll('.car>button').forEach((b, i) => { b.onclick = () => slide(i ? 1 : -1); });
  toys[id]($('.play', sheet), { menu: openMenu });
  $('.x', sheet).onclick = $('.bk', sheet).onclick = () => sheet.close(); $('.nx', sheet).onclick = () => openSheet(nx.id); $('.pv', sheet).onclick = () => openSheet(pv.id);
  if (!sheet.open) { from = document.activeElement; sheet.showModal(); $('#st').tabIndex = -1; $('#st').focus({ preventScroll: true }); lenis?.stop(); } sheet.scrollTop = 0; mark();
  if (push) try { history.replaceState(null, '', '#' + id); } catch {}
}
sheet.addEventListener('close', () => { lenis?.start(); try { history.replaceState(null, '', location.pathname + location.search); } catch {} from?.focus({ preventScroll: true }); });
sheet.setAttribute('data-lenis-prevent', '');

// the wheel menu: Ctrl + Space, like Orbs itself
const menu = $('#menu'), msvg = $('svg', menu);
const items = [['Home', 'H', '#ffc21f', '#1c1503', 'top'], ['About', 'A', '#fff', '#1c1503', 'about'], ['Work', 'W', '#ff5a3c', '#230702'], ['Skills', 'S', '#fff', '#1c1503', 'skills'], ['Education', 'E', '#ffc21f', '#1c1503', 'education'], ['Contact', 'C', '#fff', '#1c1503', 'contact']];
let folder = false;
function drawMenu() {
  const ring = (list, n, r0, r1, f, sw, cls) => list.map((t, i) => { const s = slice(i, n, r0, r1, f, sw), [x, y] = at((r0 + r1) / 2, s.mid).split(' '); return `<g tabindex="0" role="button" class="${cls}" data-i="${i}" aria-label="${t[0]}, key ${t[1]}"><path d="${s.d}" fill="${t[2]}"/><text x="${x}" y="${+y - 2}" fill="${t[3]}"${t[0].length > 10 ? ' style="font-size:15px"' : ''}>${t[0]}</text><text class="kc" x="${x}" y="${+y + 19}" fill="${t[3]}" style="font-size:15px;opacity:.8">${t[1]}</text></g>`; }).join('');
  const outer = projects.map((p) => [p.id === 'parkinsons' ? 'Parkinson’s' : p.name, p.key, p.color, p.on]);
  // a phone has no room for a second ring, so the projects take the place of the first
  const tight = innerWidth < 700 || innerHeight < 500; msvg.setAttribute('viewBox', tight ? '-208 -208 416 416' : '-330 -330 660 660');
  if (tight) { msvg.innerHTML = (folder ? ring(outer, 6, 74, 200, 0, Math.PI * 2, 'out') : ring(items, 6, 74, 200, 0, Math.PI * 2, 'in')) + `<g tabindex="0" role="button" class="hub" aria-label="${folder ? 'Back' : 'Close'}"><circle r="66" fill="#1c1503" stroke="#fff" stroke-width="3"/><text y="6" fill="#fff">${folder ? 'Back' : 'Close'}</text></g>`; return; }
  msvg.innerHTML = ring(items, 6, 74, 200, 0, Math.PI * 2, 'in') + (folder ? ring(outer, 6, 206, 326, Math.PI * 2 / 3 - 1.62, 3.24, 'out') : '') + `<g tabindex="0" role="button" class="hub" aria-label="Close"><circle r="66" fill="#1c1503" stroke="#fff" stroke-width="3"/><text y="6" fill="#fff">${folder ? 'Projects' : 'Close'}</text></g>`;
}
const pickItem = (g) => { if (!g) return; const i = +g.dataset.i; if (g.classList.contains('hub')) return folder ? (folder = false, drawMenu()) : menu.close(); if (g.classList.contains('out')) { menu.close(); return openSheet(projects[i].id); } if (!items[i][4]) { folder = !folder; drawMenu(); $('.out', msvg)?.focus(); return; } menu.close(); if (sheet.open) sheet.close(); jump('#' + items[i][4]); };
function openMenu() { if (menu.open) return menu.close(); folder = false; drawMenu(); menu.showModal(); lenis?.stop(); }
menu.addEventListener('close', () => { if (!sheet.open) lenis?.start(); });
menu.addEventListener('click', (e) => { const g = e.target.closest('g'); if (g) pickItem(g); else if (!e.target.closest('p')) menu.close(); });
menu.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickItem(document.activeElement.closest?.('g')); return; } if (e.ctrlKey || e.metaKey || e.altKey) return; const k = e.key.toUpperCase(), o = folder ? projects.findIndex((p) => p.key === k) : -1, i = items.findIndex((t) => t[1] === k); if (o >= 0) pickItem($(`.out[data-i="${o}"]`, msvg)); else if (i >= 0) pickItem($(`.in[data-i="${i}"]`, msvg)); });
if (finger) { $('p', menu).textContent = 'Tap a slice, or slide your finger round and let go.'; $('#copied').textContent = 'Tap to copy'; slidePick(msvg, pickItem); }
$('#orb').onclick = openMenu; addEventListener('keydown', (e) => { if (e.ctrlKey && e.code === 'Space') { e.preventDefault(); openMenu(); } });

// copy email
$('#copy').onclick = async () => { try { await navigator.clipboard.writeText('agambhatia030@gmail.com'); $('#copied').textContent = 'Copied. Talk soon.'; } catch { $('#copied').textContent = 'Your browser blocked copying. Use “Write an email” below.'; } };

// first screen
let cur = 0, wheel; const pickEl = $('#pick');
const select = (i) => { cur = i; paint(pickEl, projects[i]); $('#pname').textContent = projects[i].name; $('#pline').textContent = projects[i].line; };
select(0); $('#open').onclick = () => openSheet(projects[cur].id);
const step = (d) => (wheel ? wheel.step(d) : select((cur + d + 6) % 6)); $('#prev').onclick = () => step(-1); $('#next').onclick = () => step(1);
$('#spin').onclick = () => (wheel && !still ? wheel.spin() : step(1 + Math.floor(Math.random() * 5)));
import('./wheel.js').then(({ createWheel }) => { wheel = createWheel($('#wheel'), projects, { onSelect: select, onOpen: (i) => openSheet(projects[i].id), still, small: small.matches, buzz, onTouch: () => root.classList.add('flicked') }); }).catch(() => { $('.stage').innerHTML = `<svg viewBox="-160 -160 320 320" aria-hidden="true">${projects.map((p, i) => `<path fill="${p.color}" stroke="#ffc21f" stroke-width="5" d="${slice(i, 6, 58, 155).d}"/>`).join('')}<circle r="48" fill="#1c1503"/></svg>`; });

// scroll: the intro scene
function bar(on) { root.style.setProperty('--bar', on ? '#fff' : ''); root.style.setProperty('--bar2', on ? '#1c1503' : ''); }
const words = $('#say'); words.innerHTML = words.textContent.split(' ').map((w) => `<span>${w}</span>`).join(' ');
if (!still) {
  const ws = [...words.children], stage = $('.stage'), flood = $('#flood'), orb = $('#orb svg'), cl = gsap.utils.clamp(0, 1), part = (p, a, b) => cl((p - a) / (b - a)), io = gsap.parseEase('power2.inOut'), out = gsap.parseEase('power2.out');
  let box; const measure = () => { stage.style.transform = ''; const s = stage.getBoundingClientRect(), o = orb.getBoundingClientRect(), base = $('.scene').getBoundingClientRect(); box = { cx: s.left - base.left + s.width / 2, cy: s.top - base.top + s.height / 2, ox: o.left + o.width / 2, oy: o.top + o.height / 2, k: 36 / Math.min(s.width, s.height) * 1.16, far: Math.hypot(innerWidth, innerHeight) }; };
  const frame = (p) => {
    const leave = io(part(p, 0.04, 0.34)), fly = io(part(p, 0.2, 0.56)), fl = io(part(p, 0.16, 0.54)), come = out(part(p, 0.36, 0.64));
    document.querySelectorAll('h1 span').forEach((s, i) => { s.style.transform = `translateX(${-leave * (75 + i * 14)}vw)`; });
    $('.words p').style.opacity = 1 - part(p, 0.03, 0.12); pickEl.style.opacity = 1 - part(p, 0.03, 0.12); pickEl.style.visibility = p > 0.12 ? 'hidden' : '';
    const k = 1 + (box.k - 1) * fly, x = (box.ox - box.cx) * fly, y = (box.oy - box.cy) * fly - Math.sin(fly * Math.PI) * -innerHeight * 0.06;
    stage.style.transform = `translate(${x}px,${y}px) scale(${k})`; stage.style.opacity = 1 - part(p, 0.55, 0.57); stage.style.visibility = p > 0.57 ? 'hidden' : '';
    orb.style.scale = part(p, 0.53, 0.57); flood.style.clipPath = fl >= 1 ? 'none' : `circle(${fl * box.far}px at ${box.cx}px ${box.cy}px)`; flood.style.visibility = fl ? '' : 'hidden';
    words.style.transform = `translateX(${(1 - come) * 90}vw)`; $('.figure').style.transform = `translateY(${(1 - out(part(p, 0.48, 0.74))) * 82}%)`; $('.sun').style.transform = `scale(${out(part(p, 0.4, 0.6))})`;
    const n = part(p, 0.6, 0.94) * (ws.length + 6); ws.forEach((w, i) => w.style.setProperty('--o', Math.max(0.32, Math.min(1, 0.32 + (n - i) * 0.2))));
    bar(p > 0.42 && p < 1); root.classList.toggle('away', p > 0.3); wheel?.scroll(fly);
  };
  measure(); const st = ScrollTrigger.create({ trigger: '.intro', start: 'top top', end: 'bottom bottom', onUpdate: (s) => frame(s.progress), onRefresh: (s) => { measure(); frame(s.progress); } }); frame(st.progress);
}
const track = $('#track'), mm = gsap.matchMedia();
mm.add('(min-width:901px) and (hover:hover)', () => { if (still) return;
  const dist = () => track.scrollWidth - innerWidth, lean = gsap.quickTo('.card', 'skewX', { duration: 0.5, ease: 'power3' });
  const tw = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.work', pin: true, start: 'top top', end: () => '+=' + dist(), scrub: 0.6, invalidateOnRefresh: true, onUpdate: (s) => lean(gsap.utils.clamp(-3, 3, s.getVelocity() / -900)), onScrubComplete: () => lean(0), onLeave: () => lean(0), onLeaveBack: () => lean(0) } });
  gsap.utils.toArray('.card').forEach((c) => gsap.fromTo(c.querySelectorAll('.lap,.tel'), { xPercent: 14 }, { xPercent: -4, ease: 'none', scrollTrigger: { trigger: c, containerAnimation: tw, start: 'left right', end: 'right left', scrub: true } }));
  // keyboard: bring a focused card into view
  const f = (e) => { const c = e.target.closest('.card'); if (!c || !e.target.matches(':focus-visible')) return; const st = tw.scrollTrigger, y = st.start + Math.min(dist(), Math.max(0, c.offsetLeft - innerWidth * 0.1)); lenis ? lenis.scrollTo(y) : scrollTo(0, y); }; track.addEventListener('focusin', f);
  return () => track.removeEventListener('focusin', f);
});
mm.add('(max-width:900px), (hover:none)', () => { if (!still) return deck(track); });
if (still) track.classList.add('free');
// the bar is white over the dark and blue sections
const dark = $('#work'); let over = null;
const tint = () => { const on = [dark, $('#resume'), ...(still ? [$('#flood')] : [])].some((s) => { const r = s.getBoundingClientRect(); return r.top <= 40 && r.bottom > 40; }); if (on === over) return; over = on; bar(on); };
addEventListener('scroll', tint, { passive: true }); tint();

// two resumes: the one you pick comes to the front
const cvs = [['full-stack', 'Leads with BuildFeed and the clothing shop.'], ['machine learning', 'Leads with HinglishGuard and the tax law project.']], tabs = [...document.querySelectorAll('.tabs button')], pages = [...$('#sheets').children].reverse();
tabs.forEach((t, i) => { t.onclick = () => { tabs.forEach((x, k) => x.setAttribute('aria-pressed', k === i)); pages.forEach((a, k) => { a.classList.toggle('front', k === i); a.tabIndex = k === i ? 0 : -1; }); $('#cvline').textContent = cvs[i][1]; $('#cvopen').textContent = `Open the ${cvs[i][0]} PDF`; $('#cvopen').href = pages[i].href; }; });

if (finger) { // swipe the pages, or tap the one behind
  swipe($('#sheets'), () => { tabs[pages[0].classList.contains('front') ? 1 : 0].click(); buzz(); });
  pages.forEach((a, k) => a.addEventListener('click', (e) => { if (!a.classList.contains('front')) { e.preventDefault(); tabs[k].click(); } }));
}
if (finger && !still) { let mx = 0, my = 0; tilt($('#tilt'), (x, y) => { wheel?.tilt(x, y); if (root.classList.contains('away') && Math.abs(x - mx) + Math.abs(y - my) > 0.03) { mx = x; my = y; track.style.setProperty('--mx', x.toFixed(2)); track.style.setProperty('--my', y.toFixed(2)); } }); }

createRain($('#rain'), projects.map((p) => p.color), still);

// menu highlight: glides to the section you are in, or the link you point at
const links = [...document.querySelectorAll('#bar nav a')], glide = $('#glide'), marks = links.map((a) => $(a.getAttribute('href'))); let here = -1, over2 = -1;
function glideTo() { const a = links[over2 >= 0 ? over2 : here]; glide.style.opacity = a ? 1 : 0; if (a && a.offsetWidth) { glide.style.width = a.offsetWidth + 24 + 'px'; glide.style.transform = `translateX(${a.offsetLeft - 12}px)`; } }
const place = () => {
  let n = -1; marks.forEach((m, i) => { if (m.getBoundingClientRect().top <= innerHeight * 0.45) n = i; }); const end = document.documentElement.scrollHeight - innerHeight; if (scrollY > end - 4) n = links.length - 1;
  if (!still) $('#orb svg').style.rotate = `${((scrollY / end) * 720).toFixed(1)}deg`;
  if (n === here) return; here = n; links.forEach((a, i) => (i === n ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'))); glideTo();
};
links.forEach((a, i) => { a.onpointerenter = () => { over2 = i; glideTo(); }; a.onpointerleave = () => { over2 = -1; glideTo(); }; });
addEventListener('scroll', place, { passive: true }); addEventListener('resize', glideTo); document.fonts.ready.then(() => { place(); glideTo(); });

// cards have depth: the picture and the text shift by different amounts
if (mouse && !still) document.querySelectorAll('.card').forEach((c) => {
  c.addEventListener('pointermove', (e) => { const b = c.getBoundingClientRect(); c.style.setProperty('--mx', ((e.clientX - b.left) / b.width) * 2 - 1); c.style.setProperty('--my', ((e.clientY - b.top) / b.height) * 2 - 1); });
  c.addEventListener('pointerleave', () => { c.style.setProperty('--mx', 0); c.style.setProperty('--my', 0); });
});

// name: each letter hops when the pointer brushes it
const name = $('h1'); name.setAttribute('aria-label', 'Agam Singh Bhatia');
name.querySelectorAll('span').forEach((s) => { s.innerHTML = [...s.textContent].map((c) => `<b aria-hidden="true">${c}</b>`).join(''); });
if (!still) {
  const hop = (b, dx = 0) => { if (gsap.isTweening(b)) return; gsap.timeline().to(b, { yPercent: -16, rotation: gsap.utils.clamp(-14, 14, dx * 1.2), scaleY: 1.08, duration: 0.16, ease: 'power2.out' }).to(b, { yPercent: 0, rotation: 0, scaleY: 1, duration: 0.95, ease: 'elastic.out(1.1,.38)' }); };
  name.querySelectorAll('b').forEach((b) => { b.onpointerenter = (e) => hop(b, e.movementX); }); if (finger) slideOver(name, 'b', (b) => hop(b, 6));
}

if (!still && mouse) {
  // things that follow the pointer
  const follow = (el, d) => { const x = gsap.quickTo(el, 'x', { duration: d, ease: 'power3' }), y = gsap.quickTo(el, 'y', { duration: d, ease: 'power3' }); return (e, jump) => (jump ? (x(e.clientX, e.clientX), y(e.clientY, e.clientY)) : (x(e.clientX), y(e.clientY))); };
  const curEl = $('#cur'), mc = follow(curEl, 0.22), mf = follow(fan, 0.55); let last = null, onCard = false, onSkill = false;
  const look = (t, e) => {
    const card = t?.closest?.('.card'), c = !!card && !t.closest('.btn'), s = !!t?.closest?.('.cloud button');
    if (c && !onCard) mc(e, true); if (s && !onSkill) mf(e, true);
    if (card) { curEl.style.setProperty('--c', card.style.getPropertyValue('--c')); curEl.style.setProperty('--on', card.style.getPropertyValue('--on')); }
    onCard = c; onSkill = s; curEl.classList.toggle('on', c); fan.classList.toggle('on', s);
  };
  addEventListener('pointermove', (e) => { if (e.pointerType !== 'mouse') return; last = e; look(e.target, e); mc(e); mf(e); }, { passive: true });
  addEventListener('scroll', () => { if (last) look(document.elementFromPoint(last.clientX, last.clientY), last); }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { last = null; onCard = onSkill = false; curEl.classList.remove('on'); fan.classList.remove('on'); });
}

ScrollTrigger.create({ trigger: '#cloud', start: 'top 72%', end: 'bottom 45%', onUpdate: (s) => { if (!mine) light(Math.min(skills.length - 1, Math.floor(s.progress * skills.length))); }, onLeave: () => { mine = false; }, onLeaveBack: () => { mine = false; } });
if (!still) {
  // each section arrives as a curve that flattens out
  ['.skills', '.edu', '.cv', '.contact'].forEach((s) => gsap.fromTo(s, { '--curve': 1 }, { '--curve': 0, ease: 'none', scrollTrigger: { trigger: s, start: 'top bottom', end: 'top 12%', scrub: true } }));
  gsap.fromTo('#dial', { '--p': 0 }, { '--p': 0.946, ease: 'power1.out', scrollTrigger: { trigger: '#dial', start: 'top 88%', end: 'top 22%', scrub: 0.5 } });
  gsap.fromTo('#sheets', { yPercent: 34, rotation: 9 }, { yPercent: 0, rotation: 0, ease: 'none', scrollTrigger: { trigger: '.cv', start: 'top 85%', end: 'top 5%', scrub: 0.5 } });
  // the wheel leaves the menu button and rolls into the last headline
  const oh = $('#oh'), orb = $('#orb svg'); let g;
  const size = () => { gsap.set(oh, { clearProps: 'transform' }); const o = oh.getBoundingClientRect(), b = $('#orb').getBoundingClientRect(); g = { x: o.left + o.width / 2, y: o.top + scrollY + o.height / 2, bx: b.left + 25, by: b.top + b.height / 2, k: 36 / o.width }; };
  const e1 = gsap.parseEase('power1.inOut'), e2 = gsap.parseEase('power2.in');
  const roll = (p) => { const q = 1 - p; orb.style.scale = p > 0 ? 0 : 1; oh.style.visibility = p > 0 ? '' : 'hidden'; gsap.set(oh, { x: (g.bx - g.x) * (1 - e1(p)), y: (g.by - (g.y - scrollY)) * (1 - e2(p)), scale: g.k + (1 - g.k) * e1(p), rotation: q * 540 }); };
  size(); const tr = ScrollTrigger.create({ trigger: '#contact', start: 'top 70%', end: 'max', onUpdate: (s) => roll(s.progress), onRefresh: (s) => { size(); if (s.progress > 0) roll(s.progress); else oh.style.visibility = 'hidden'; }, onLeaveBack: () => roll(0) });
  if (tr.progress > 0) roll(tr.progress); else oh.style.visibility = 'hidden';
  oh.addEventListener('click', () => gsap.to(oh, { rotation: '+=720', duration: 1.6, ease: 'power3.out' }));
}
document.fonts.ready.then(() => ScrollTrigger.refresh());
const h = location.hash.slice(1); if (by[h]) openSheet(h, false);
