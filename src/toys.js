// One small thing to play with per project.
const $ = (r, s) => r.querySelector(s);
const range = (id, label, min, max, val) => `<label for="${id}">${label}<b id="${id}v">${val}</b><input type="range" id="${id}" min="${min}" max="${max}" value="${val}"></label>`;
const hmac = async (secret, text) => {
  const t = new TextEncoder(), k = await crypto.subtle.importKey('raw', t.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return [...new Uint8Array(await crypto.subtle.sign('HMAC', k, t.encode(text)))].map((b) => b.toString(16).padStart(2, '0')).join('');
};
// The same rules as calcMomentum() in the BuildFeed repository.
export const momentum = ({ m1, m3, y1, days, total }) => [Math.min(m1 * 4, 30), Math.min(m3 * 2, 20), Math.min(y1, 15), Math.max(0, 20 - days), Math.min(total / 2, 15)];
// The same maths as analyze.ts in the Cycle repository: recent cycles count more, and little history leans on a 29-day average.
export const forecast = (lens) => {
  const med = (a) => { const s = [...a].sort((x, y) => x - y), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  const md = med(lens), tol = Math.max(3 * 1.4826 * med(lens.map((x) => Math.abs(x - md))), 10), u = lens.filter((x) => Math.abs(x - md) <= tol);
  const w = u.map((_, i) => 0.5 ** ((u.length - 1 - i) / 4)), W = w.reduce((a, b) => a + b, 0), W2 = w.reduce((a, b) => a + b * b, 0);
  const mean = u.reduce((a, x, i) => a + w[i] * x, 0) / W, V = u.reduce((a, x, i) => a + w[i] * (x - mean) ** 2, 0) / W, ne = (W * W) / W2;
  const sd = Math.max(1.5, Math.sqrt((ne * V + 24) / (Math.max(ne - 1, 0) + 1.5)));
  return { day: Math.round((ne * mean + 87) / (ne + 3)), half: Math.max(1, Math.round(1.28 * sd * Math.sqrt(1 + 1 / (ne + 3)))), skipped: lens.length - u.length };
};

export const toys = {
  buildfeed(el) {
    const names = ['updated this month', 'updated this quarter', 'updated this year', 'recent push', 'number of repositories'];
    el.innerHTML = `<div class="two"><div>${range('m1', 'Repositories updated this month', 0, 20, 4)}${range('m3', 'Updated in the last 3 months', 0, 30, 7)}${range('y1', 'Updated in the last year', 0, 40, 11)}${range('ds', 'Days since the last push', 0, 30, 2)}${range('tt', 'Repositories in total', 0, 60, 16)}</div><div><div class="big" id="ms" aria-live="polite"></div><div class="parts"></div><p id="mw"></p></div></div>`;
    const q = (i) => $(el, '#' + i), draw = (e) => {
      const ids = ['m1', 'm3', 'y1', 'tt'], v = ids.map((i) => +q(i).value), at = ids.indexOf(e?.target.id);
      // a repository updated this month was also updated this quarter, and so on
      if (at >= 0) { for (let i = at + 1; i < 4; i++) v[i] = Math.max(v[i], v[i - 1]); for (let i = at - 1; i >= 0; i--) v[i] = Math.min(v[i], v[i + 1]); }
      ids.forEach((i, k) => { q(i).value = v[k]; q(i + 'v').textContent = v[k]; }); q('dsv').textContent = q('ds').value;
      const p = momentum({ m1: v[0], m3: v[1], y1: v[2], days: +q('ds').value, total: v[3] }), s = Math.min(100, Math.round(p.reduce((a, b) => a + b, 0)));
      q('ms').textContent = s; $(el, '.parts').innerHTML = p.map((x, i) => `<i style="width:${x}%;opacity:${1 - i * 0.14}"></i>`).join('');
      const top = p.indexOf(Math.max(...p)); q('mw').textContent = s ? `Most of these points come from: ${names[top]}.` : 'No recent work, no momentum.';
    };
    el.addEventListener('input', draw); draw();
  },
  shop(el) {
    el.innerHTML = `<div class="two"><div><p>A shopper paid ₹499. The bank’s receipt is signed for that exact order. Change the order below and see if the server believes you.</p><p style="margin-top:22px"><label for="ord" style="display:block;margin:0">Order sent to the server</label><input type="text" id="ord" value="order_499" autocomplete="off" spellcheck="false"></p><div class="row"><button class="btn" type="button" id="hack">Swap in a ₹9,999 order</button><button class="btn" type="button" id="back">Put it back</button></div></div><div><p>Signature on the receipt</p><p class="sig" id="got"></p><p>Signature the server works out</p><p class="sig" id="own"></p><p class="verdict" id="ver" aria-live="polite"></p><p class="small">This runs the same kind of HMAC-SHA256 check in your browser, with a made-up key.</p></div></div>`;
    const i = $(el, '#ord'), run = async () => {
      const v = i.value, [a, b] = await Promise.all([hmac('demo-key', 'order_499|pay_77'), hmac('demo-key', v + '|pay_77')]); if (i.value !== v) return;
      const ok = a === b; $(el, '#got').textContent = a; $(el, '#own').textContent = b; $(el, '#ver').textContent = ok ? 'They match. Order accepted.' : 'No match. Order rejected.'; $(el, '#ver').classList.toggle('bad', !ok);
    };
    i.oninput = run; $(el, '#hack').onclick = () => { i.value = 'order_9999'; run(); }; $(el, '#back').onclick = () => { i.value = 'order_499'; run(); }; run();
  },
  hinglish(el) {
    // Real test texts with the model's own scores
    const rounds = [[['arey to block krdena mujhse dikkat lge to', 9], ['koi bhi main karta hoon lekin main khaas hoon', 100]], [['Yeh tweet dekh ke pata chala ki koi bhi game mein, consistency important hai. Don’t give up!', 100], ['Tatkal to hum kya book karte Website to GolGol ghumna hi band nahi kiya IRCTC Sir', 3]], [['Maine Nahi dekhi... but in raaz everything is superb... Song best the Sabhi Horror b Shandar tha', 1], ['Sab kuch theek karta hai lekin ek baat sach hai apke fans ka pyaar sach hai', 100]]];
    let n = 0, score = 0;
    const show = () => {
      if (n === rounds.length) { el.innerHTML = `<div class="big">${score}/3</div><p class="say">${score === 3 ? 'You matched the model on all three.' : 'The model got all three.'} It is not always right, though: on 589 test texts it was right 91% of the time.</p><button class="btn" type="button">Play again</button>`; $(el, 'button').onclick = () => { n = score = 0; show(); }; return; }
      el.innerHTML = `<div class="gs">${rounds[n].map(([t]) => `<button type="button">${t}<small></small></button>`).join('')}</div><p class="say" aria-live="polite">Round ${n + 1} of 3</p>`;
      const bs = [...el.querySelectorAll('.gs button')];
      bs.forEach((b, i) => { b.onclick = () => {
        if (bs[0].disabled) return; const right = rounds[n][i][1] > 50; score += right;
        bs.forEach((x, j) => { const p = rounds[n][j][1]; x.disabled = true; x.style.color = ''; x.classList.add(p > 50 ? 'ai' : 'hu'); $(x, 'small').textContent = p > 50 ? `AI wrote this. The model is ${p}% sure.` : `A person wrote this. The model gives it a ${p}% chance of being AI.`; });
        $(el, '.say').textContent = right ? 'Right.' : 'That one was a person.'; const nx = document.createElement('button'); nx.type = 'button'; nx.className = 'btn'; nx.textContent = n < 2 ? 'Next round' : 'See my score'; nx.onclick = () => { n++; show(); }; el.append(nx); nx.focus({ preventScroll: true });
      }; });
    };
    show();
  },
  orbs(el, { menu }) {
    el.innerHTML = `<div class="keys"><kbd>Ctrl</kbd><kbd>Space</kbd><button class="btn on" type="button"><span>Or tap</span> to open it</button></div><p style="margin-top:24px;max-width:54ch">It works anywhere on this page. Work is a folder, so it opens a second ring, just like in the app.</p>`;
    $(el, 'button').onclick = menu;
  },
  cycle(el) {
    const L = ['Oldest cycle', 'Next', 'Next', 'Latest cycle'], v = [28, 30, 27, 29];
    el.innerHTML = `<div class="two"><div>${L.map((l, i) => range('c' + i, l + ', days', 20, 45, v[i])).join('')}</div><div><p>Next period expected on day</p><div class="big" id="fd" aria-live="polite"></div><p id="fr" style="margin-top:26px"></p></div></div>`;
    const draw = () => { const a = v.map((_, i) => +$(el, '#c' + i).value); a.forEach((x, i) => { $(el, `#c${i}v`).textContent = x; }); const f = forecast(a); $(el, '#fd').textContent = f.day; $(el, '#fr').textContent = `Likely between day ${f.day - f.half} and day ${f.day + f.half}. ` + (f.skipped ? 'One cycle is so unusual that it is left out, because it often means a missed entry.' : 'Recent cycles count for more than old ones.'); };
    el.addEventListener('input', draw); draw();
  },
  parkinsons(el) {
    el.innerHTML = `<div class="two"><div><div class="ppl">${Array.from({ length: 8 }, (_, p) => `<div>${'<i></i>'.repeat(6)}P${p + 1}</div>`).join('')}</div><p class="key"><span>Used to train</span><span class="t">Used to test</span></p></div><div><div class="row"><button class="btn" type="button" id="byr">Split by recording</button><button class="btn" type="button" id="byp">Split by person</button></div><div class="big" id="au" style="margin-top:32px"></div><p style="margin-top:22px" id="aw" aria-live="polite"></p><p class="small">AUROC of the same random forest on the UCI voice data. 0.5 is guessing, 1 is perfect. The picture shows 8 of the 32 people.</p></div></div>`;
    const dots = [...el.querySelectorAll('i')], set = (person) => {
      dots.forEach((d, i) => d.classList.toggle('te', person ? [2, 5].includes(Math.floor(i / 6)) : [1, 8, 12, 19, 23, 26, 33, 37, 40, 46].includes(i)));
      $(el, '#au').textContent = person ? '0.76' : '0.95'; $(el, '#aw').textContent = person ? 'Every tested person is new to the model. This is the fair number.' : 'The model has already heard everyone it is tested on. It can recognise the person, not the disease.';
      for (const [id, on] of [['#byr', !person], ['#byp', person]]) { $(el, id).classList.toggle('on', on); $(el, id).setAttribute('aria-pressed', on); }
    };
    $(el, '#byr').onclick = () => set(false); $(el, '#byp').onclick = () => set(true); set(false);
  },
};
