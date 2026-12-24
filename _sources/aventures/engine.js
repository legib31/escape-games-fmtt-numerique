/* Moteur des escape games « aventures » (copie du moteur des escape games de maths 1re, ISCN-DicoMath)
   Lit window.GAME (voir LISEZMOI.md). Tout tourne dans le navigateur, sans serveur.
   Score = verrous ouverts × 100 + bonus temps (1 pt par seconde restante) − erreurs × 20 − indices × 20. */
(function(){
'use strict';
const G = window.GAME, EG = window.EG || {};
const N = G.steps.length;
const DUR = (G.duration || 15) * 60, PTS = 100, ERR = 20, HINT = G.hintCost || 20;
const PROF_CODE = '2904';
const KEY = 'escmath1:' + G.id;

/* ---------- Outils ---------- */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const h = html => { const t = document.createElement('template'); t.innerHTML = String(html).trim(); return t.content.firstElementChild; };
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const norm = s => String(s ?? '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[−–—]/g, '-').replace(/[\s  ]+/g, '').replace(/,/g, '.').replace(/[×*]/g, '·');
const num = s => {
  let t = norm(s).replace(/·/g, '').replace(/°/g, '').replace(/[a-z]+$/, '').replace(/^\+/, '');
  if (/^\(?-?\d*\.?\d+\)?$/.test(t)) return parseFloat(t.replace(/[()]/g, ''));
  const m = t.match(/^(-?\d+)\/(-?\d+)$/); if (m && +m[2]) return m[1] / m[2];
  return NaN;
};
const mmss = s => { s = Math.max(0, Math.round(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
const sleep = ms => new Promise(r => setTimeout(r, ms));
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Icônes ---------- */
const ic = d => `<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
const I = {
  clock: ic('<circle cx="12" cy="13" r="8" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 9v4l2.5 2M9 2h6" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>'),
  lock: ic('<rect x="5" y="10" width="14" height="11" rx="3" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2.4"/>'),
  unlock: ic('<rect x="5" y="10" width="14" height="11" rx="3" fill="currentColor"/><path d="M8 10V7a4 4 0 0 1 7.6-1.8" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>'),
  trophy: ic('<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8 21h8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'),
  bulb: ic('<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>'),
  star: ic('<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z" fill="currentColor"/>'),
  check: ic('<path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'),
  cross: ic('<path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>'),
  sound: ic('<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9a4 4 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
  mute: ic('<path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
  gear: ic('<circle cx="12" cy="12" r="3.2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>'),
  arrow: ic('<path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'),
  up: ic('<path d="M6 15l6-6 6 6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'),
  down: ic('<path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'),
  target: ic('<circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="3.5" fill="currentColor"/>'),
  back: ic('<path d="M10 6l-6 6 6 6M4 12h15" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>'),
  prev: ic('<path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'),
  next: ic('<path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>'),
  eye: ic('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="2.2"/><circle cx="12" cy="12" r="3.2" fill="currentColor"/>'),
  user: ic('<circle cx="12" cy="8" r="4" fill="currentColor"/><path d="M4 21a8 8 0 0 1 16 0" fill="currentColor"/>'),
};
const PADLOCK = (open) => `<svg class="padlock ${open ? 'is-open' : ''}" viewBox="0 0 120 140" aria-hidden="true">
  <path class="shackle" d="M32 64V42a28 28 0 0 1 56 0v22" fill="none" stroke="currentColor" stroke-width="13" stroke-linecap="round"/>
  <rect x="14" y="60" width="92" height="74" rx="18" fill="var(--acc)"/>
  <rect x="14" y="60" width="92" height="74" rx="18" fill="url(#plg)" opacity=".5"/>
  <defs><linearGradient id="plg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".7"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient></defs>
  <circle cx="60" cy="92" r="10" fill="var(--acc-ink)"/><rect x="55" y="96" width="10" height="20" rx="4" fill="var(--acc-ink)"/></svg>`;

/* ---------- Son ---------- */
let AC = null, muted = false;
try { muted = localStorage.getItem('escmath1:mute') === '1'; } catch (e) {}
function tone(fq, d = .12, type = 'sine', v = .08, delay = 0) {
  if (muted) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(fq, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .03);
  } catch (e) {}
}
const sfx = {
  click: () => tone(620, .06, 'triangle', .05),
  good: () => { tone(784, .1, 'triangle', .07); tone(1175, .16, 'triangle', .07, .08); },
  bad: () => { tone(220, .16, 'square', .035); tone(165, .22, 'square', .035, .1); },
  unlock: () => [523, 659, 784, 1047].forEach((q, i) => tone(q, .2, 'triangle', .08, i * .085)),
  win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((q, i) => tone(q, .28, 'triangle', .08, i * .11)),
  tick: () => tone(1250, .04, 'square', .02),
  /* sons des cinématiques */
  rumble: () => { tone(55, .9, 'sawtooth', .05); tone(41, 1.1, 'sawtooth', .045, .08); tone(70, .6, 'square', .02, .15); },
  stone: () => { tone(90, .22, 'square', .05); tone(60, .3, 'sawtooth', .05, .03); },
  chime: () => { tone(1568, .5, 'sine', .05); tone(2093, .7, 'sine', .035, .06); },
  fire: () => { tone(300, .05, 'sawtooth', .025); tone(520, .07, 'triangle', .03, .04); },
  rise: () => [392, 494, 587, 784].forEach((q, i) => tone(q, .35, 'sine', .045, i * .12)),
  flap: () => { tone(900, .03, 'triangle', .02); tone(700, .03, 'triangle', .02, .07); },
  bubble: () => [480, 640, 560, 820].forEach((q, i) => tone(q, .07, 'sine', .035, i * .07)),
  ping: () => { tone(1480, .9, 'sine', .05); tone(1480, .7, 'sine', .015, .35); },
};

/* ---------- Classement ----------
   Dans le site, le jeu est affiché dans un cadre par la page « Escape games » : c'est elle qui lit
   et enregistre les scores dans Supabase (classement commun à tous les appareils), via postMessage.
   Ouvert seul (fichier HTML), le jeu garde un classement local à l'appareil (localStorage). */
const cmp = (a, b) => b.s - a.s || a.t - b.t;
/* un prénom ne compte qu'une fois : son meilleur score */
const bestPerName = list => { const seen = new Set(); return list.slice().sort(cmp).filter(r => { const k = norm(r.n); if (seen.has(k)) return false; seen.add(k); return true; }); };
const Local = {
  list() { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } },
  save(a) { try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) {} },
  all() { return bestPerName(this.list()); },
  add(r) {
    const prev = this.all().find(x => norm(x.n) === norm(r.n)) || null;
    const a = this.list(); a.push(r); this.save(bestPerName(a));
    return { list: this.all(), prev };
  },
  clear() { try { localStorage.removeItem(KEY); } catch (e) {} },
};
const Remote = (() => {
  const host = window.parent !== window ? window.parent : null;
  let seq = 0; const wait = {};
  if (host) addEventListener('message', e => {
    const d = e.data; if (e.source !== host || !d || d.esc !== 'reply') return;
    const w = wait[d.id]; if (w) { delete wait[d.id]; w(d); }
  });
  function ask(type, payload = {}, ms = 8000) {
    if (!host) return Promise.resolve(null);
    const id = ++seq;
    return new Promise(res => {
      wait[id] = res;
      try { host.postMessage({ esc: type, id, game: G.id, ...payload }, '*'); } catch (e) { delete wait[id]; res(null); return; }
      setTimeout(() => { if (wait[id]) { delete wait[id]; res(null); } }, ms);
    });
  }
  return { on: !!host, ask };
})();
const Board = {
  shared: false,
  /* liste triée (meilleur score par prénom) */
  async all() {
    const r = await Remote.ask('top');
    if (r) { this.shared = true; if (r.error) throw new Error(r.error); return r.list || []; }
    this.shared = false; return Local.all();
  },
  /* enregistre une partie ; renvoie { list, prev } (prev = meilleur score du prénom AVANT cette partie) */
  async add(rec) {
    const r = await Remote.ask('score', { rec });
    if (r) { this.shared = true; if (r.error) throw new Error(r.error); return { list: r.list || [], prev: r.prev || null }; }
    this.shared = false; return Local.add(rec);
  },
  async clear() {
    const r = await Remote.ask('clear');
    if (r && r.error) throw new Error(r.error);
    Local.clear();
  },
};
const medal = i => ['or', 'argent', 'bronze'][i] || '';
const boardHTML = (list, hl) => {
  const t = (list || []).slice(0, 5);
  if (!t.length) return `<p class="lb-empty">Personne n'a encore réussi l'évasion${Board.shared ? '' : ' sur cet appareil'}.<br><b>Sois le premier ou la première !</b></p>`;
  return `<ol class="lb">${t.map((r, i) => `<li class="${medal(i)} ${hl && norm(hl) === norm(r.n) ? 'me' : ''}"><span class="lb-rk">${i + 1}</span><span class="lb-n">${esc(r.n)}</span><span class="lb-t">${I.clock}${mmss(r.t)}</span><span class="lb-s">${r.s}<small> pts</small></span></li>`).join('')}</ol>`;
};
const boardNote = () => Board.shared ? 'Classement commun à tous les appareils.' : 'Classement enregistré sur cet appareil.';
/* remplit un panneau de classement (élément .board-panel) */
function fillBoard(panel, hl, list) {
  const box = $('.board', panel), note = $('.board-note', panel);
  const paint = l => { box.innerHTML = boardHTML(l, hl); if (note) note.textContent = boardNote(); };
  if (list) { paint(list); return; }
  box.innerHTML = '<p class="lb-empty">Chargement du classement…</p>';
  Board.all().then(paint).catch(() => { box.innerHTML = '<p class="lb-empty">Classement indisponible pour le moment.</p>'; });
}

/* ---------- État de la partie ---------- */
const S = { name: '', t0: 0, idx: 0, err: 0, hints: 0, solved: 0, codes: [], running: false, prof: false, hintSeen: {}, end: 0 };
const elapsed = () => S.running ? (Date.now() - S.t0) / 1000 : (S.end - S.t0) / 1000;
const liveScore = () => S.solved * PTS - S.err * ERR - S.hints * HINT;

/* ---------- Mise en place de la page ---------- */
document.title = G.title + ' — ' + (G.brand || 'Escape game');
const th = G.theme || {};
for (const [k, v] of Object.entries(th.vars || {})) document.documentElement.style.setProperty(k, v);
document.body.classList.add('t-' + (th.name || 'default'), 'amb-' + (th.ambient || 'none'));
document.body.innerHTML = `<canvas id="amb" aria-hidden="true"></canvas><div id="decor" aria-hidden="true">${th.decor || ''}</div>
<div id="app"><header class="hud" hidden></header><main id="screen"></main></div>
<div id="fx" aria-hidden="true"></div><div id="modal-root"></div>`;
const screen = $('#screen'), hud = $('.hud');

function mount(el) {
  screen.replaceChildren(el);
  window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  return el;
}
function modal(html, opts = {}) {
  const m = h(`<div class="modal ${opts.cls || ''}" role="dialog" aria-modal="true"><div class="modal-card">${html}</div></div>`);
  $('#modal-root').append(m);
  const close = () => { m.classList.add('out'); setTimeout(() => m.remove(), reduced ? 0 : 220); };
  if (opts.dismiss !== false) m.addEventListener('click', e => { if (e.target === m) close(); });
  setTimeout(() => { const f = m.querySelector('[autofocus], .btn'); f && f.focus(); }, 60);
  return { el: m, close };
}
const avatar = (cls = '') => G.guide ? `<div class="avatar ${cls}" title="${esc(G.guide.name)}">${G.guide.svg}</div>` : '';
function floatText(txt, anchor, cls) {
  const r = (anchor || screen).getBoundingClientRect();
  const el = h(`<div class="float ${cls}">${txt}</div>`);
  el.style.left = (r.left + r.width / 2) + 'px'; el.style.top = (r.top + 8) + 'px';
  $('#fx').append(el); setTimeout(() => el.remove(), 1400);
}

/* ---------- Ambiance animée ---------- */
(function ambient(kind) {
  const c = $('#amb'); if (!kind || kind === 'none' || kind === 'grid') return;
  const x = c.getContext('2d'); let W, H, dpr = Math.min(2, devicePixelRatio || 1), P = [], t = 0, shoot = null;
  const css = getComputedStyle(document.documentElement);
  const col1 = css.getPropertyValue('--amb').trim() || '#ffffff', col2 = css.getPropertyValue('--amb2').trim() || col1;
  function size() { W = c.width = innerWidth * dpr; H = c.height = innerHeight * dpr; }
  size(); addEventListener('resize', () => { size(); });
  const n = { stars: 160, bubbles: 46, dust: 80, fireflies: 32, sparks: 60, snow: 70 }[kind] || 60;
  const R = (a, b) => a + Math.random() * (b - a);
  function spawn(init) {
    const p = { x: R(0, W), y: init ? R(0, H) : H + 20 * dpr, a: R(.2, 1), ph: R(0, 6.3), c: Math.random() < .3 ? col2 : col1 };
    if (kind === 'stars') Object.assign(p, { r: R(.4, 1.7) * dpr, vx: R(-.03, .03) * dpr, vy: R(.01, .05) * dpr, sp: R(.6, 2.2) });
    if (kind === 'bubbles') Object.assign(p, { r: R(2, 9) * dpr, vx: 0, vy: -R(.25, .9) * dpr, sp: R(.5, 1.5) });
    if (kind === 'dust') Object.assign(p, { r: R(.6, 2.2) * dpr, vx: R(.05, .35) * dpr, vy: R(-.08, .08) * dpr, sp: R(.3, 1) });
    if (kind === 'fireflies') Object.assign(p, { r: R(1.2, 2.8) * dpr, vx: R(-.3, .3) * dpr, vy: R(-.3, .3) * dpr, sp: R(.5, 1.6) });
    if (kind === 'sparks') Object.assign(p, { r: R(1, 3) * dpr, vx: R(-.15, .15) * dpr, vy: -R(.3, 1.1) * dpr, sp: R(.5, 2) });
    if (kind === 'snow') Object.assign(p, { r: R(.8, 2.4) * dpr, vx: R(-.2, .2) * dpr, vy: R(.2, .6) * dpr, sp: R(.5, 1.5), y: init ? R(0, H) : -10 });
    return p;
  }
  for (let i = 0; i < n; i++) P.push(spawn(true));
  function frame() {
    t += 1 / 60; x.clearRect(0, 0, W, H);
    for (const p of P) {
      p.x += p.vx + (kind === 'bubbles' ? Math.sin(t * p.sp + p.ph) * .35 * dpr : 0); p.y += p.vy;
      if (kind === 'fireflies') { p.vx += R(-.02, .02) * dpr; p.vy += R(-.02, .02) * dpr; p.vx *= .99; p.vy *= .99; }
      if (p.y < -30 * dpr || p.y > H + 30 * dpr || p.x < -30 * dpr || p.x > W + 30 * dpr) Object.assign(p, spawn(false), kind === 'dust' ? { x: -10, y: R(0, H) } : kind === 'fireflies' || kind === 'stars' ? { x: R(0, W), y: R(0, H) } : {});
      const tw = .35 + .65 * Math.abs(Math.sin(t * p.sp + p.ph));
      x.globalAlpha = (kind === 'bubbles' ? .5 : kind === 'sparks' ? Math.max(0, Math.min(1, p.y / H)) : 1) * p.a * tw;
      if (kind === 'bubbles') { x.strokeStyle = p.c; x.lineWidth = 1.2 * dpr; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.stroke(); x.fillStyle = p.c; x.globalAlpha *= .6; x.beginPath(); x.arc(p.x - p.r * .35, p.y - p.r * .35, p.r * .22, 0, 7); x.fill(); continue; }
      if (kind === 'fireflies') { x.shadowBlur = 14 * dpr; x.shadowColor = p.c; }
      x.fillStyle = p.c; x.beginPath(); x.arc(p.x, p.y, p.r, 0, 7); x.fill(); x.shadowBlur = 0;
    }
    if (kind === 'stars') {
      if (!shoot && Math.random() < .004) shoot = { x: R(0, W * .7), y: R(0, H * .4), l: 0 };
      if (shoot) { shoot.l += 1; const L = shoot.l * 14 * dpr; x.globalAlpha = Math.max(0, 1 - shoot.l / 45); x.strokeStyle = col1; x.lineWidth = 2 * dpr; x.beginPath(); x.moveTo(shoot.x + L, shoot.y + L * .45); x.lineTo(shoot.x + L - 90 * dpr, shoot.y + L * .45 - 40 * dpr); x.stroke(); if (shoot.l > 45) shoot = null; }
    }
    x.globalAlpha = 1;
    if (!reduced && !document.hidden) requestAnimationFrame(frame); else if (!reduced) setTimeout(() => requestAnimationFrame(frame), 500);
  }
  frame();
})(th.ambient);

/* ---------- Écran titre ---------- */
function renderTitle() {
  S.running = false; hud.hidden = true; document.body.classList.remove('playing');
  const el = mount(h(`<div class="title-screen enter">
    <section class="hero">
      <div class="kicker"><span>${G.chapterLabel || 'Chapitre ' + G.chapter}</span><span>${G.level || '1re secondaire'}</span></div>
      <h1 class="game-title">${G.title}</h1>
      <p class="game-sub">${G.subtitle}</p>
      ${th.art ? `<div class="hero-art">${th.art}</div>` : ''}
    </section>
    <div class="title-cols">
      <section class="panel start-panel">
        <p class="pitch">${G.pitch}</p>
        <ul class="facts">
          <li>${I.clock}<b>${G.duration || 15} min</b><span>chrono</span></li>
          <li>${I.lock}<b>${N} verrous</b><span>à ouvrir</span></li>
          <li>${I.trophy}<b>Top 5</b><span>des scores</span></li>
        </ul>
        <form class="name-form" autocomplete="off">
          <label for="pseudo">Ton prénom ou le nom de ton équipe</label>
          <div class="name-row"><input id="pseudo" maxlength="20" placeholder="ex. Les Matheux" required>
          <button class="btn big" type="submit">Commencer ${I.arrow}</button></div>
        </form>
        <details class="rules"><summary>${I.star} Comment marquer des points ?</summary>
          <ul>
            <li><b>+${PTS}</b> par verrou ouvert</li>
            <li><b>+1</b> par seconde restante au chrono à la fin</li>
            <li><b>−${ERR}</b> par erreur</li>
            <li><b>−${HINT}</b> par indice demandé</li>
          </ul>
          <p>À égalité de points, le plus rapide passe devant. Réfléchis avant de cliquer !</p>
        </details>
      </section>
      <section class="panel board-panel">
        <h2>${I.trophy} Top 5</h2>
        <div class="board"></div>
        <p class="board-note"></p>
      </section>
    </div>
    <section class="prof-cta"><div><b>${I.gear} Enseignant ?</b><span>Le mode prof montre le correctif et permet d'avancer étape par étape, question par question.</span></div><button class="btn prof-btn">Mode prof ${I.arrow}</button></section>
    <footer class="foot"><button class="linkbtn mute-btn">${muted ? I.mute : I.sound} Son</button></footer>
  </div>`));
  fillBoard($('.board-panel', el));
  const inp = $('#pseudo', el);
  try { inp.value = sessionStorage.getItem('escmath1:name') || ''; } catch (e) {}
  $('.name-form', el).addEventListener('submit', e => {
    e.preventDefault(); const v = inp.value.trim().replace(/\s+/g, ' ');
    if (!v) { inp.focus(); return; }
    S.name = v; try { sessionStorage.setItem('escmath1:name', v); } catch (e) {}
    sfx.click(); renderIntro();
  });
  $('.prof-btn', el).onclick = profLogin;
  if (S.prof) profBar();
  $('.mute-btn', el).onclick = e => { toggleMute(); e.currentTarget.innerHTML = (muted ? I.mute : I.sound) + ' Son'; };
}
function toggleMute() { muted = !muted; try { localStorage.setItem('escmath1:mute', muted ? '1' : '0'); } catch (e) {} const b = $('.hud .mute'); if (b) b.innerHTML = muted ? I.mute : I.sound; }

/* ---------- Introduction (le guide raconte) ---------- */
function renderIntro() {
  const lines = G.intro.lines || [];
  let i = 0;
  const el = mount(h(`<div class="intro enter">
    <div class="intro-kicker">${G.intro.kicker || 'Message reçu'}</div>
    <h2 class="intro-title">${G.intro.title}</h2>
    <div class="intro-talk">${avatar('lg')}<div class="bubble"><b class="who">${G.guide ? esc(G.guide.name) : ''}</b><p class="line"></p><div class="dots">${lines.map(() => '<i></i>').join('')}</div></div></div>
    <div class="intro-actions"><button class="btn big next">Suivant ${I.arrow}</button></div>
  </div>`));
  const line = $('.line', el), dots = $$('.dots i', el), btn = $('.next', el);
  let typing = null;
  function show() {
    const txt = lines[i].replace(/\{nom\}/g, esc(S.name));
    dots.forEach((d, k) => d.classList.toggle('on', k <= i));
    clearInterval(typing);
    if (reduced) { line.innerHTML = txt; } else {
      // effet machine à écrire (le HTML éventuel est ajouté d'un coup à la fin)
      const plain = txt.replace(/<[^>]+>/g, ''); let k = 0; line.textContent = '';
      typing = setInterval(() => { k += 2; line.textContent = plain.slice(0, k); if (k >= plain.length) { clearInterval(typing); line.innerHTML = txt; } }, 18);
    }
    btn.innerHTML = i === lines.length - 1 ? `Lancer le chrono ${I.clock}` : `Suivant ${I.arrow}`;
    btn.classList.toggle('go', i === lines.length - 1);
  }
  btn.onclick = () => {
    sfx.click();
    if (i < lines.length - 1) { i++; show(); } else { clearInterval(typing); startGame(); }
  };
  show();
}

/* ---------- Barre du haut + chrono ---------- */
let timerId = null;
function startGame() {
  Object.assign(S, { t0: Date.now(), idx: 0, err: 0, hints: 0, solved: 0, codes: [], running: true, hintSeen: {} });
  document.body.classList.add('playing');
  hud.hidden = false;
  hud.innerHTML = `<div class="hud-title">${G.hudIcon || ''}<span>${G.title}</span></div>
    <ol class="locks">${G.steps.map((s, i) => `<li data-i="${i}" title="Verrou ${i + 1}">${I.lock}</li>`).join('')}</ol>
    <div class="hud-right"><div class="timer" title="Temps restant">${I.clock}<span>${mmss(DUR)}</span></div>
    <div class="score" title="Points (sans le bonus temps)">${I.star}<span>0</span></div>
    <button class="iconbtn mute" title="Son">${muted ? I.mute : I.sound}</button><button class="hud-prof" title="Mode prof (enseignants)">${I.gear}<span>Prof</span></button></div>`;
  $('.mute', hud).onclick = toggleMute;
  $('.hud-prof', hud).onclick = profLogin;
  clearInterval(timerId); timerId = setInterval(tick, 250); tick();
  travel(0).then(() => renderStep(0));
}
let lastSec = null;
function tick() {
  if (!S.running || $('#travel.cine')) return;      /* chrono en pause pendant une cinématique */
  const rem = DUR - elapsed(), span = $('.timer span', hud), box = $('.timer', hud);
  if (rem >= 0) span.textContent = mmss(rem); else span.textContent = '+' + mmss(-rem);
  box.classList.toggle('hurry', rem < 120 && rem >= 0);
  box.classList.toggle('over', rem < 0);
  const sec = Math.ceil(rem);
  if (rem < 30 && rem > 0 && sec !== lastSec) { lastSec = sec; sfx.tick(); }
  if (rem < 0 && !S.overShown) { S.overShown = true; toast('Le chrono est à zéro ! Tu peux finir, mais sans bonus temps.', 'warn'); }
}
function updateHud() {
  const sc = $('.score span', hud); if (sc) { const v = liveScore(); sc.textContent = v < 0 ? '−' + -v : v; sc.parentElement.classList.remove('bump'); void sc.offsetWidth; sc.parentElement.classList.add('bump'); }
  $$('.locks li', hud).forEach((li, i) => {
    li.classList.toggle('open', i < S.solved); li.classList.toggle('cur', i === S.idx && i >= S.solved);
    li.innerHTML = i < S.solved ? `<b>${S.codes[i] ?? ''}</b>` : I.lock;
  });
}
function toast(msg, type = '') {
  const t = h(`<div class="toast ${type}">${msg}</div>`); $('#fx').append(t);
  setTimeout(() => t.classList.add('out'), 3200); setTimeout(() => t.remove(), 3600);
}

/* ---------- Une énigme ---------- */
/* Met un élément en évidence (nouvelle question, nouvelle étape) et l'amène à l'écran. */
function flash(node, scroll = true) {
  if (!node) return;
  node.classList.remove('flash'); void node.offsetWidth; node.classList.add('flash');
  if (scroll) setTimeout(() => node.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' }), 60);
}
let curNav = null; // navigation « question par question » du verrou affiché (mode prof)
function renderStep(i) {
  curNav = null;
  S.idx = i; const st = G.steps[i]; S.hintSeen[i] = S.hintSeen[i] || 0;
  setTimeout(() => preloadVideo(sceneOf(i + 1)), 4000);      /* la vidéo suivante se charge pendant l'épreuve */
  const hints = [].concat(st.hint || []);
  const el = mount(h(`<section class="step panel enter" data-type="${st.type}">
    <div class="step-top"><span class="chip">Verrou ${i + 1} / ${N}</span>${st.place ? `<span class="place">${st.place}</span>` : ''}</div>
    <h2 class="step-title">${st.title}</h2>
    ${st.story ? `<div class="say story">${avatar('sm')}<p>${st.story.replace(/\{nom\}/g, esc(S.name))}</p></div>` : ''}
    <div class="mission"><span class="mission-label">${I.target}Question</span><p>${st.mission}</p></div>
    ${st.fig ? `<div class="fig">${st.fig}</div>` : ''}
    <div class="play"></div>
    <div class="hintbox" hidden></div>
    <div class="bar">
      <button class="btn ghost hint" ${hints.length ? '' : 'hidden'}>${I.bulb}<span>Indice</span><small>−${HINT}</small></button>
      <div class="fb" role="status" aria-live="polite"></div>
      <button class="btn validate">Valider ${I.check}</button>
    </div>
  </section>`));
  updateHud();
  const play = $('.play', el), fb = $('.fb', el), vbtn = $('.validate', el), hbtn = $('.hint', el), hbox = $('.hintbox', el);
  let done = false;
  const showHints = () => {
    const k = S.hintSeen[i];
    if (!k) { hbox.hidden = true; return; }
    hbox.hidden = false;
    hbox.innerHTML = hints.slice(0, k).map((t, j) => `<p>${I.bulb}<span>${hints.length > 1 ? `<b>Indice ${j + 1}.</b> ` : ''}${t}</span></p>`).join('');
    if (k >= hints.length) { hbtn.disabled = true; hbtn.querySelector('small').textContent = ''; }
    else hbtn.querySelector('span').textContent = 'Autre indice';
  };
  showHints();
  hbtn.onclick = () => {
    if (S.hintSeen[i] >= hints.length || done) return;
    S.hintSeen[i]++; if (!S.prof) S.hints++;
    sfx.click(); floatText('−' + HINT, hbtn, 'minus'); showHints(); updateHud();
  };
  const api = {
    box: play, step: st, h, esc, norm, num, shuffle, sfx, sleep, EG, I,
    fail(msg, penalty = true) {
      if (done) return;
      if (penalty) { if (!S.prof) S.err++; floatText('−' + ERR, vbtn.hidden ? fb : vbtn, 'minus'); updateHud(); }
      sfx.bad(); fb.className = 'fb bad'; fb.innerHTML = msg || 'Pas encore… Réessaie !';
      el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
    },
    note(msg) { fb.className = 'fb'; fb.innerHTML = msg || ''; },
    flash,
    setNav(nav) { curNav = nav; if (S.prof) profBar(); },
    good(msg) { sfx.good(); fb.className = 'fb ok'; fb.innerHTML = msg || 'Bien !'; },
    solved(msg) { if (done) return; done = true; vbtn.disabled = true; hbtn.disabled = true; fb.className = 'fb ok'; fb.innerHTML = msg || ''; setTimeout(() => unlock(i), reduced ? 100 : 650); },
    setCheck(fn) { check = fn; vbtn.hidden = !fn; },
    validateLabel(t) { vbtn.innerHTML = t + ' ' + I.check; },
  };
  let check = null;
  const r = (TYPES[st.type] || TYPES.custom)(st, api) || {};
  if (r.check) check = r.check;
  vbtn.hidden = !check;
  vbtn.onclick = () => {
    if (done || !check) return;
    const res = check();
    if (res === true) { api.solved(st.ok || ''); }
    else if (res && res.incomplete) { api.note(res.msg); sfx.click(); }
    else api.fail(res && res.msg);
  };
  el.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.matches('input') && !vbtn.hidden) { e.preventDefault(); vbtn.click(); } });
  flash($('.mission', el), false);
  if (S.prof) profBar();
}

/* ---------- Verrou ouvert ---------- */
function unlock(i) {
  const st = G.steps[i];
  S.solved = i + 1; S.codes[i] = st.code; sfx.unlock(); updateHud();
  const last = i === N - 1;
  const m = modal(`<div class="unlock">
      <div class="unlock-art">${PADLOCK(true)}</div>
      <h3>Verrou ${i + 1} ouvert !</h3>
      <p class="plus">+${PTS} pts</p>
      ${st.win ? `<div class="say">${avatar('sm')}<p>${st.win.replace(/\{nom\}/g, esc(S.name))}</p></div>` : ''}
      ${st.code != null ? `<div class="digit"><small>Tu récupères un chiffre du code final</small><b>${st.code}</b></div>` : ''}
      <button class="btn big" autofocus>${last ? 'Vers le dernier coffre' : 'Verrou suivant'} ${I.arrow}</button>
    </div>`, { dismiss: false, cls: 'm-unlock' });
  burst(30);
  $('.btn', m.el).onclick = () => { sfx.click(); m.close(); travel(i + 1).then(() => last ? renderFinal() : renderStep(i + 1)); };
}

/* ---------- Trajet animé vers la salle suivante (si le jeu fournit G.travel) ----------
   G.travel = { walker:'<svg> du personnage (jambes .leg1/.leg2, bras .arm1/.arm2)', flyer:'<svg> du compagnon (ailes .wing)',
                door:'<svg> de la porte d\'arrivée', ground:'couleur du sol' }. Un clic passe l'animation. */
function travel(k, force) {
  const T = G.travel;
  const st = G.steps[k], where = st ? (st.place || 'Verrou ' + (k + 1)) : 'Dernière porte';
  const title = st ? st.title : ((G.final && G.final.title) || 'Le coffre final');
  const sc = st ? st.scene : G.final && G.final.scene;
  if (!force && (reduced || S.prof)) return Promise.resolve();
  if (sc) { const t = Date.now(); return cinematic(sc, where, title).then(() => { if (S.running) S.t0 += Date.now() - t; }); }      /* le chrono ne compte pas la cinématique */
  if (!T || k === 0) return Promise.resolve();
  const ov = h(`<div id="travel" role="status" aria-live="polite"><div class="tr-stage" style="${T.ground ? `--ground:${T.ground}` : ''}">
    <div class="tr-label"><small>En route vers</small><b>${where}</b><span>${title}</span></div>
    ${T.door ? `<div class="tr-door">${T.door}</div>` : ''}<div class="tr-ground"></div>
    <div class="tr-walker">${T.walker || ''}</div>${T.flyer ? `<div class="tr-flyer">${T.flyer}</div>` : ''}
    <p class="tr-skip">Touche l'écran pour passer</p></div></div>`);
  document.body.append(ov);
  return new Promise(res => {
    let done = false;
    const end = () => { if (done) return; done = true; ov.classList.add('out'); setTimeout(() => ov.remove(), 250); res(); };
    ov.addEventListener('click', end); setTimeout(end, 3000);
  });
}

/* ---------- Cinématique d'arrivée dans une salle ----------
   scene = { svg:'<svg viewBox="0 0 960 540">…</svg>' (animé en CSS par le jeu), dur: ms, title: ms où le titre apparaît,
             cls:'classe du décor', sfx:[[ms, 'rumble'|'stone'|'chime'|'fire'|'rise'|'flap'|'bubble'|'ping'|'good'|'unlock'], …] }
   Bandes noires de cinéma, titre de la salle en bas, « Passer » ou un clic pour passer.
   Facultatif : video:{ src, dur, title, poster } = la même scène en vidéo 3D (voir cine3d/). Le dessin (svg) reste obligatoire :
   il prend le relais si la vidéo manque ou met trop de temps à arriver. */
const films = {};
function preloadVideo(sc) {
  const V = sc && sc.video;
  if (!V || reduced || S.prof) return null;
  if (films[V.src]) return films[V.src];
  const v = document.createElement('video');
  v.preload = 'auto'; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
  v.addEventListener('error', () => { delete films[V.src]; }, { once: true });
  v.src = V.src; v.load();
  return films[V.src] = v;
}
const sceneOf = k => G.steps[k] ? G.steps[k].scene : G.final && G.final.scene;
const videoReady = v => new Promise(res => {
  if (!v || v.error) return res(false);
  if (v.readyState >= 4) return res(true);
  const fin = ok => { clearTimeout(t); v.removeEventListener('canplaythrough', oui); v.removeEventListener('error', non); res(ok); };
  const oui = () => fin(true), non = () => fin(false), t = setTimeout(non, 6000);
  v.addEventListener('canplaythrough', oui); v.addEventListener('error', non);
});
function cinematic(sc, where, title) {
  if (sc.video) return cineVideo(sc, where, title).then(ok => ok ? undefined : cineDessin(sc, where, title));
  return cineDessin(sc, where, title);
}
/* Vidéo : rend « true » quand elle a été vue ou passée, « false » si elle n'a pas pu être lue (le dessin prend alors le relais). */
async function cineVideo(sc, where, title) {
  const V = sc.video, v = preloadVideo(sc) || (films[V.src] = Object.assign(document.createElement('video'), { src: V.src, preload: 'auto', playsInline: true }));
  const ov = h(`<div id="travel" class="cine ${sc.cls || ''}" role="status" aria-live="polite" aria-label="${where} — ${title}">
    <div class="cn-stage vid"><p class="cn-load">La cinématique arrive…</p><button type="button" class="cn-skip">Passer ${I.arrow}</button></div></div>`);
  document.body.append(ov);
  let done = false, bloque = 0, fini;
  const vue = new Promise(res => { fini = res; });
  const end = () => {
    if (done) return; done = true; clearTimeout(bloque);
    const v0 = v.volume; [.6, .3, .1].forEach((k, i) => setTimeout(() => { v.volume = v0 * k; }, i * 120));
    ov.classList.add('out');
    setTimeout(() => { v.pause(); v.volume = v0; v.onended = v.onwaiting = v.onplaying = null; ov.remove(); fini(true); }, 450);
  };
  const rate = () => { if (done) return; done = true; clearTimeout(bloque); v.pause(); ov.remove(); fini(false); };
  ov.addEventListener('click', end);
  videoReady(v).then(async ok => {
    if (done) return;
    if (!ok) return rate();
    const st = $('.cn-stage', ov);
    st.style.setProperty('--tt', (V.title || V.dur - 3500) + 'ms');
    $('.cn-load', ov).outerHTML = `<div class="cn-art"></div><div class="cn-title"><small>${where}</small><b>${title}</b></div>`;
    $('.cn-art', ov).append(v);
    try { v.currentTime = 0; } catch (e) {}
    v.muted = muted;
    v.onwaiting = () => { st.classList.add('attend'); clearTimeout(bloque); bloque = setTimeout(end, 5000); };
    v.onplaying = () => { st.classList.remove('attend'); clearTimeout(bloque); };
    v.onended = () => { bloque = setTimeout(end, 900); };
    try { await v.play(); }
    catch (e) { v.muted = true; try { await v.play(); } catch (e2) { return rate(); } }
    if (done) v.pause();
  }).catch(rate);
  return vue;
}
function cineDessin(sc, where, title) {
  const dur = sc.dur || 5000;
  const ov = h(`<div id="travel" class="cine ${sc.cls || ''}" role="status" aria-live="polite" aria-label="${where} — ${title}">
    <div class="cn-stage" style="--dur:${dur}ms;--tt:${sc.title || dur - 1500}ms">
      <div class="cn-art">${sc.svg}</div>
      <div class="cn-vig"></div>
      <div class="cn-title"><small>${where}</small><b>${title}</b></div>
      <button type="button" class="cn-skip">Passer ${I.arrow}</button>
    </div></div>`);
  document.body.append(ov);
  const timers = (sc.sfx || []).map(([t, n]) => setTimeout(() => sfx[n] && sfx[n](), t));
  return new Promise(res => {
    let done = false;
    const end = () => {
      if (done) return; done = true; timers.forEach(clearTimeout);
      ov.classList.add('out'); setTimeout(() => ov.remove(), 450); res();
    };
    ov.addEventListener('click', end); setTimeout(end, dur);
  });
}

/* ---------- Coffre final : taper le code ---------- */
function renderFinal() {
  const F = G.final || {};
  const code = String(F.code || G.steps.map(s => s.code).join(''));
  S.idx = N; updateHud();
  let typed = '';
  const el = mount(h(`<section class="final panel enter">
    <div class="step-top"><span class="chip">Dernière porte</span></div>
    <h2 class="step-title">${F.title || 'Le coffre final'}</h2>
    ${F.story ? `<div class="say">${avatar('sm')}<p>${F.story.replace(/\{nom\}/g, esc(S.name))}</p></div>` : ''}
    <div class="mission"><span class="mission-label">${I.target}Dernière étape</span><p>${F.mission || 'Tape le code formé par les chiffres récupérés, dans l\'ordre des verrous.'}</p></div>
    <ol class="inventory">${G.steps.map((s, k) => `<li><small>V${k + 1}</small><b>${S.codes[k]}</b></li>`).join('')}</ol>
    <div class="vault">
      <div class="slots">${[...code].map(() => '<span></span>').join('')}</div>
      <div class="keypad">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, 'OK'].map(k => `<button class="key ${k === 'OK' ? 'ok' : k === '⌫' ? 'del' : ''}" data-k="${k}">${k}</button>`).join('')}</div>
    </div>
    <div class="fb" role="status" aria-live="polite"></div>
  </section>`));
  const slots = $$('.slots span', el), fb = $('.fb', el);
  const paint = () => slots.forEach((s, k) => { s.textContent = typed[k] || ''; s.classList.toggle('on', k < typed.length); });
  const press = k => {
    if (!S.running) return;
    if (k === '⌫') { typed = typed.slice(0, -1); paint(); sfx.click(); return; }
    if (k === 'OK') {
      if (typed.length < code.length) { fb.className = 'fb'; fb.textContent = 'Il manque des chiffres.'; return; }
      if (typed === code) { finish(); return; }
      if (!S.prof) S.err++; updateHud(); sfx.bad(); floatText('−' + ERR, $('.vault', el), 'minus');
      fb.className = 'fb bad'; fb.textContent = 'Code refusé… Vérifie l\'ordre des chiffres.'; typed = ''; paint();
      el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake'); return;
    }
    if (typed.length < code.length) { typed += k; paint(); sfx.click(); }
  };
  $$('.key', el).forEach(b => b.onclick = () => press(b.dataset.k));
  const onKey = e => { if (!document.body.contains(el)) { removeEventListener('keydown', onKey); return; } if (/^\d$/.test(e.key)) press(e.key); else if (e.key === 'Backspace') press('⌫'); else if (e.key === 'Enter') press('OK'); };
  addEventListener('keydown', onKey);
  if (S.prof) profBar();
}

/* ---------- Fin : score + classement ---------- */
function finish() {
  S.running = false; S.end = Date.now(); clearInterval(timerId);
  const t = Math.round(elapsed()), bonus = Math.max(0, DUR - t);
  const total = Math.max(0, N * PTS + bonus - S.err * ERR - S.hints * HINT);
  sfx.win(); burst(120);
  const F = G.final || {};
  hud.hidden = true; document.body.classList.remove('playing');
  const el = mount(h(`<section class="end enter">
    <div class="end-head">
      <div class="end-badge">${I.trophy}</div>
      <p class="intro-kicker">Évasion réussie en ${mmss(t)}</p>
      <h2 class="end-title">${(F.success || 'Bravo {nom} !').replace(/\{nom\}/g, esc(S.name))}</h2>
      ${F.outro ? `<div class="say">${avatar('sm')}<p>${F.outro.replace(/\{nom\}/g, esc(S.name))}</p></div>` : ''}
    </div>
    <div class="end-cols">
      <section class="panel">
        <div class="score-big"><small>Score final</small><b data-to="${total}">0</b><span>points</span></div>
        <table class="breakdown"><tbody>
          <tr><td>${I.unlock} ${N} verrous ouverts</td><td class="pos">+${N * PTS}</td></tr>
          <tr><td>${I.clock} Bonus temps (${mmss(bonus)} restantes)</td><td class="pos">+${bonus}</td></tr>
          <tr><td>${I.cross} ${S.err} erreur${S.err > 1 ? 's' : ''}</td><td class="neg">${S.err ? '−' + S.err * ERR : '0'}</td></tr>
          <tr><td>${I.bulb} ${S.hints} indice${S.hints > 1 ? 's' : ''}</td><td class="neg">${S.hints ? '−' + S.hints * HINT : '0'}</td></tr>
        </tbody></table>
        <p class="rank-msg">${S.prof ? 'Mode prof : ce score n\'est pas enregistré.' : 'Enregistrement du score…'}</p>
      </section>
      <section class="panel board-panel"><h2>${I.trophy} Top 5</h2><div class="board"></div><p class="board-note"></p></section>
    </div>
    ${G.recap ? `<section class="panel recap"><h3>${I.check} Ce que tu as révisé</h3><ul>${G.recap.map(r => `<li>${r}</li>`).join('')}</ul></section>` : ''}
    <div class="end-actions"><button class="btn big again">Rejouer</button><button class="btn ghost big home">${I.back} Accueil</button></div>
  </section>`));
  const b = $('.score-big b', el); countUp(b, total);
  const panel = $('.board-panel', el), msg = $('.rank-msg', el);
  if (S.prof) fillBoard(panel, '');
  else {
    const rec = { n: S.name.slice(0, 20), s: total, t, e: S.err, h: S.hints };
    $('.board', panel).innerHTML = '<p class="lb-empty">Enregistrement…</p>';
    Board.add(rec).then(({ list, prev }) => {
      const k = norm(rec.n), i = list.findIndex(x => norm(x.n) === k), rank = i + 1;
      const better = !prev || cmp(rec, prev) < 0, best = i >= 0 ? list[i] : rec;
      const place = r => r === 1 ? '1re' : r + 'e';
      msg.innerHTML = rank >= 1 && rank <= 5
        ? (better ? `${I.trophy} Tu entres dans le Top 5 à la <b>${place(rank)} place</b> !` : `Ton meilleur score (${best.s} pts) reste à la ${place(rank)} place du Top 5.`)
        : (better ? (rank ? `Tu es ${place(rank)}. Encore un effort pour entrer dans le Top 5 !` : 'Score enregistré. Encore un effort pour entrer dans le Top 5 !') : `Ton meilleur score reste ${best.s} pts. Retente ta chance !`);
      fillBoard(panel, rec.n, list);
    }).catch(() => { msg.textContent = 'Le score n\'a pas pu être enregistré (problème de connexion ?).'; fillBoard(panel, rec.n); });
  }
  $('.again', el).onclick = () => { sfx.click(); renderIntro(); };
  $('.home', el).onclick = () => { sfx.click(); renderTitle(); };
  $('#prof-bar')?.remove(); document.body.classList.remove('has-prof');
  if (S.prof) profBar();
}
function countUp(el, to) {
  if (reduced) { el.textContent = to; return; }
  const t0 = performance.now(), d = 1400;
  const f = now => { const k = Math.min(1, (now - t0) / d), e = 1 - Math.pow(1 - k, 3); el.textContent = Math.round(to * e); if (k < 1) requestAnimationFrame(f); };
  requestAnimationFrame(f);
}

/* ---------- Confettis ---------- */
function burst(n) {
  if (reduced) return;
  const c = document.createElement('canvas'); c.className = 'confetti'; document.body.append(c);
  const dpr = Math.min(2, devicePixelRatio || 1), W = c.width = innerWidth * dpr, H = c.height = innerHeight * dpr, x = c.getContext('2d');
  const css = getComputedStyle(document.documentElement);
  const cols = [css.getPropertyValue('--acc'), css.getPropertyValue('--acc2'), css.getPropertyValue('--good'), '#ffffff'].map(s => s.trim() || '#fff');
  const P = Array.from({ length: n }, () => ({ x: W / 2 + (Math.random() - .5) * W * .3, y: H * .45, vx: (Math.random() - .5) * 26 * dpr, vy: (-Math.random() * 22 - 6) * dpr, r: (4 + Math.random() * 6) * dpr, a: Math.random() * 6, va: (Math.random() - .5) * .4, c: cols[Math.random() * cols.length | 0] }));
  let k = 0;
  (function f() {
    x.clearRect(0, 0, W, H); k++;
    for (const p of P) { p.vy += .7 * dpr; p.vx *= .985; p.x += p.vx; p.y += p.vy; p.a += p.va; x.save(); x.translate(p.x, p.y); x.rotate(p.a); x.fillStyle = p.c; x.globalAlpha = Math.max(0, 1 - k / 110); x.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); x.restore(); }
    if (k < 110) requestAnimationFrame(f); else c.remove();
  })();
}

/* =====================================================================
   TYPES D'ÉNIGMES
   ===================================================================== */
const TYPES = {};

/* QCM : plusieurs questions à la suite. qs:[{q, c:[choix], ok:index, why, bad:[explication par choix], fig, cols}]
   ok:[index, index…] = question à PLUSIEURS réponses : on coche toutes les bonnes cases puis on valide. */
TYPES.qcm = (st, api) => {
  let k = 0;
  const wrap = h(`<div class="qcm"><div class="q-dots">${st.qs.map(() => '<i></i>').join('')}</div><div class="q-body"></div></div>`);
  api.box.append(wrap);
  const body = $('.q-body', wrap), dots = $$('.q-dots i', wrap);
  if (st.qs.length < 2) $('.q-dots', wrap).hidden = true;
  const next = (msg) => {
    if (k < st.qs.length - 1) { api.good(msg); setTimeout(() => { k++; show(true); api.note(''); }, reduced ? 200 : 1100); }
    else { dots.forEach(d => d.classList.add('on')); api.solved(msg); }
  };
  function show(isNew) {
    const q = st.qs[k], multi = Array.isArray(q.ok);
    dots.forEach((d, j) => { d.classList.toggle('on', j < k); d.classList.toggle('cur', j === k); });
    const order = q.keep ? q.c.map((_, j) => j) : shuffle(q.c.map((_, j) => j));
    body.innerHTML = `${st.qs.length > 1 ? `<p class="q-num">Question ${k + 1} / ${st.qs.length}</p>` : ''}<div class="q-text">${q.q}${multi ? ' <span class="q-multi">Plusieurs réponses possibles</span>' : ''}</div>${q.fig ? `<div class="fig">${q.fig}</div>` : ''}
      <div class="choices ${multi ? 'multi' : ''}" style="${q.cols ? `--cols:${q.cols}` : ''}">${order.map(j => `<button class="choice" data-j="${j}" ${multi ? 'aria-pressed="false"' : ''}>${multi ? '<span class="tick" aria-hidden="true"></span>' : ''}${q.c[j]}</button>`).join('')}</div>`;
    if (isNew) flash(body); else { body.classList.remove('enter'); void body.offsetWidth; body.classList.add('enter'); }
    api.setNav({ k, n: st.qs.length, go: j => { k = Math.max(0, Math.min(st.qs.length - 1, j)); show(true); api.note(''); } });
    if (multi) {
      $$('.choice', body).forEach(b => b.onclick = () => { const on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on); b.classList.toggle('picked', on); b.classList.remove('bad'); sfx.click(); });
      api.validateLabel('Valider mes réponses');
      api.setCheck(() => {
        const picked = $$('.choice.picked', body).map(b => +b.dataset.j);
        if (!picked.length) return { incomplete: true, msg: 'Coche au moins une case.' };
        const wrong = picked.filter(j => !q.ok.includes(j)), missing = q.ok.filter(j => !picked.includes(j));
        if (!wrong.length && !missing.length) {
          $$('.choice', body).forEach(b => { b.disabled = true; if (b.classList.contains('picked')) b.classList.add('ok'); });
          if (k === st.qs.length - 1) return true;
          api.setCheck(null);
          setTimeout(() => next(q.w || 'Exact, toutes les bonnes réponses !'), 0);
          return { incomplete: true, msg: '' };
        }
        wrong.forEach(j => { const b = $(`.choice[data-j="${j}"]`, body); b.classList.add('bad'); b.classList.remove('picked'); b.setAttribute('aria-pressed', 'false'); });
        if (wrong.length) return { msg: (q.bad && q.bad[wrong[0]]) || q.why || 'Une des cases cochées est fausse.' };
        return { msg: `Ce que tu as coché est juste, mais il manque ${missing.length > 1 ? missing.length + ' bonnes réponses' : 'une bonne réponse'}.` };
      });
      return;
    }
    api.setCheck(null);
    $$('.choice', body).forEach(b => b.onclick = () => {
      const j = +b.dataset.j;
      const slot = $('[data-slot]', body);
      if (slot) { slot.innerHTML = q.c[j]; slot.classList.toggle('ok', j === q.ok); slot.classList.toggle('bad', j !== q.ok); }
      if (j === q.ok) { b.classList.add('ok'); $$('.choice', body).forEach(x => x.disabled = true); next(q.w || 'Exact !'); }
      else { b.classList.add('bad'); b.disabled = true; api.fail((q.bad && q.bad[j]) || q.why || 'Ce n\'est pas ça…'); }
    });
  }
  show(false);
  return {};
};

/* Champs à compléter. fields:[{label, ans:[...], num:true, tol:0, unit, w, ph, bad}] , layout:'grid'|'inline' */
TYPES.input = (st, api) => {
  const wrap = h(`<div class="inputs ${st.layout || (st.fields.length === 4 ? 'two' : '')}">${st.fields.map((f, j) => `<label class="field" data-j="${j}">
    ${f.label ? `<span class="f-label">${f.label}</span>` : ''}<span class="f-row"><input inputmode="${f.num ? 'decimal' : 'text'}" autocomplete="off" spellcheck="false" style="${f.w ? `width:${f.w}` : ''}" placeholder="${f.ph || ''}" aria-label="${esc((f.label || 'Réponse').replace(/<[^>]+>/g, ''))}">${f.unit ? `<span class="f-unit">${f.unit}</span>` : ''}</span></label>`).join('')}</div>`);
  api.box.append(wrap);
  const inputs = $$('input', wrap);
  setTimeout(() => inputs[0] && inputs[0].focus({ preventScroll: true }), 150);
  inputs.forEach(inp => inp.addEventListener('input', () => inp.closest('.field').classList.remove('bad')));
  return {
    check() {
      if (inputs.some(x => !x.value.trim() && !x.disabled)) return { incomplete: true, msg: 'Complète toutes les cases.' };
      let firstBad = null;
      st.fields.forEach((f, j) => {
        const inp = inputs[j], v = inp.value; if (inp.disabled) return;
        const ok = f.num ? f.ans.some(a => Math.abs(num(v) - a) <= (f.tol || 0) + 1e-9) : f.ans.some(a => norm(a) === norm(v));
        const fl = inp.closest('.field'); fl.classList.toggle('ok', ok); fl.classList.toggle('bad', !ok);
        if (ok) inp.disabled = true; else if (!firstBad) firstBad = f;
      });
      if (!firstBad) return true;
      const nb = $$('.field.bad', wrap).length;
      return { msg: firstBad.bad || (nb > 1 ? `${nb} réponses sont fausses (en rouge).` : 'Une réponse est fausse (en rouge).') };
    }
  };
};

/* Tri dans des bacs. bins:[{id,label,sub,color}], items:[{t, b:'id' ou ['id',…], why}], cap (capacité par bac) */
TYPES.sort = (st, api, opt = {}) => {
  const cap = opt.cap || st.cap || 0;
  const wrap = h(`<div class="sort ${opt.match ? 'is-match' : ''}"><div class="bins" style="${st.binCols ? `--bcols:${st.binCols}` : ''}"></div><div class="tray" data-bin=""><span class="tray-h">Cartes à placer</span></div></div>`);
  const binsEl = $('.bins', wrap), tray = $('.tray', wrap);
  for (const b of opt.bins || st.bins) binsEl.append(h(`<div class="bin" data-bin="${b.id}" style="${b.color ? `--bc:${b.color}` : ''}">
    <div class="bin-h">${b.label}${b.sub ? `<small>${b.sub}</small>` : ''}</div><div class="bin-body" data-bin="${b.id}"></div></div>`));
  const items = (opt.items || st.items).map((it, k) => ({ ...it, k }));
  for (const it of shuffle(items)) tray.append(h(`<button class="card" data-k="${it.k}">${it.t}</button>`));
  api.box.append(wrap);
  const pos = {}; let sel = null, dragged = false;
  const card = k => $(`.card[data-k="${k}"]`, wrap);
  const targetOf = bin => bin ? $(`.bin-body[data-bin="${bin}"]`, wrap) : tray;
  const place = (k, bin) => {
    const c = card(k); if (!c || c.classList.contains('locked')) return;
    const tg = targetOf(bin);
    if (cap && bin) { const occ = $$('.card', tg).filter(x => x !== c); if (occ.length >= cap) { const o = occ[0]; if (o.classList.contains('locked')) return; tray.append(o); pos[o.dataset.k] = ''; } }
    tg.append(c); pos[k] = bin; c.classList.remove('bad', 'sel'); sel = null; sfx.click();
    wrap.classList.toggle('all-placed', !$$('.card', tray).length);
  };
  wrap.addEventListener('click', e => {
    if (dragged) { dragged = false; return; }
    const c = e.target.closest('.card');
    if (c && !c.classList.contains('locked')) {
      const binHere = c.closest('[data-bin]').dataset.bin;
      if (sel && sel !== c && binHere) { place(sel.dataset.k, binHere); return; }
      if (sel === c) { c.classList.remove('sel'); sel = null; return; }
      sel && sel.classList.remove('sel'); sel = c; c.classList.add('sel'); sfx.click(); return;
    }
    const z = e.target.closest('[data-bin]');
    if (z && sel) place(sel.dataset.k, z.dataset.bin);
  });
  /* glisser-déposer : à la souris directement ; au doigt, après un court appui (sinon le doigt
     fait défiler la page, indispensable sur GSM). Toucher une carte puis une case marche toujours. */
  const grab = c => {
    const r = c.getBoundingClientRect(), ghost = c.cloneNode(true); ghost.classList.add('ghost'); ghost.style.width = r.width + 'px';
    ghost.style.left = (r.left + r.width / 2) + 'px'; ghost.style.top = (r.top + r.height / 2) + 'px';
    document.body.append(ghost); c.classList.add('dragging'); dragged = true;
    sel && sel.classList.remove('sel'); sel = null;
    return {
      move(x, y) {
        ghost.style.left = x + 'px'; ghost.style.top = y + 'px';
        $$('.drop-hover', wrap).forEach(z => z.classList.remove('drop-hover'));
        const z = document.elementFromPoint(x, y)?.closest('.bin, .tray'); z && wrap.contains(z) && z.classList.add('drop-hover');
      },
      end(x, y) {
        ghost.remove(); c.classList.remove('dragging'); $$('.drop-hover', wrap).forEach(z => z.classList.remove('drop-hover'));
        const z = x == null ? null : document.elementFromPoint(x, y)?.closest('[data-bin]');
        if (z && wrap.contains(z)) place(c.dataset.k, z.dataset.bin);
        setTimeout(() => { dragged = false; }, 350);
      },
    };
  };
  const cardAt = e => { const c = e.target.closest('.card'); return c && !c.classList.contains('locked') ? c : null; };
  wrap.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button > 0) return;
    const c = cardAt(e); if (!c) return;
    const sx = e.clientX, sy = e.clientY; let d = null;
    const move = ev => {
      if (!d && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 7) d = grab(c);
      if (d) { ev.preventDefault(); d.move(ev.clientX, ev.clientY); }
    };
    const up = ev => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); if (d) d.end(ev.clientX, ev.clientY); };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
  });
  let tch = null;
  wrap.addEventListener('touchstart', e => {
    const c = cardAt(e); if (!c || e.touches.length > 1) return;
    const t = e.touches[0];
    tch = { x: t.clientX, y: t.clientY, x0: t.clientX, y0: t.clientY, d: null,
      timer: setTimeout(() => { if (tch) { tch.d = grab(c); tch.d.move(tch.x, tch.y); if (navigator.vibrate) navigator.vibrate(15); } }, 220) };
  }, { passive: true });
  wrap.addEventListener('touchmove', e => {
    if (!tch) return; const t = e.touches[0]; tch.x = t.clientX; tch.y = t.clientY;
    if (tch.d) { e.preventDefault(); tch.d.move(t.clientX, t.clientY); }
    else if (Math.hypot(t.clientX - tch.x0, t.clientY - tch.y0) > 10) { clearTimeout(tch.timer); tch = null; }
  }, { passive: false });
  const tEnd = e => {
    if (!tch) return; clearTimeout(tch.timer);
    if (tch.d) { if (e.cancelable) e.preventDefault(); tch.d.end(e.type === 'touchend' ? tch.x : null, tch.y); }
    tch = null;
  };
  wrap.addEventListener('touchend', tEnd); wrap.addEventListener('touchcancel', tEnd);
  wrap.addEventListener('contextmenu', e => { if (e.target.closest('.card')) e.preventDefault(); });
  return {
    check() {
      if ($$('.card', tray).length) return { incomplete: true, msg: 'Place d\'abord toutes les cartes.' };
      const wrong = items.filter(it => ![].concat(it.b).includes(pos[it.k]));
      items.forEach(it => { const c = card(it.k); if (!wrong.includes(it)) { c.classList.add('locked', 'ok'); c.disabled = true; } });
      if (!wrong.length) return true;
      wrong.forEach(it => card(it.k).classList.add('bad'));
      setTimeout(() => wrong.forEach(it => { const c = card(it.k); if (c.classList.contains('bad')) { tray.append(c); pos[it.k] = ''; c.classList.remove('bad'); } wrap.classList.remove('all-placed'); }), reduced ? 300 : 1100);
      const w = wrong.find(x => x.why);
      return { msg: (wrong.length > 1 ? `${wrong.length} cartes sont mal placées. ` : 'Une carte est mal placée. ') + (w ? w.why : wrong.length > 1 ? 'Elles retournent dans la réserve.' : 'Elle retourne dans la réserve.') };
    }
  };
};

/* Associer : pairs:[{a, b, why}] → chaque a reçoit une carte b */
TYPES.match = (st, api) => TYPES.sort(st, api, {
  match: true, cap: 1,
  bins: st.pairs.map((p, j) => ({ id: 'p' + j, label: p.a })),
  items: st.pairs.map((p, j) => ({ t: p.b, b: 'p' + j, why: p.why })),
});

/* Remettre dans l'ordre : items:[…] (bon ordre), top / bottom : légendes */
TYPES.order = (st, api) => {
  let cur = st.items.map((_, k) => k);
  do cur = shuffle(cur); while (cur.every((v, k) => v === k) && cur.length > 1);
  const wrap = h(`<div class="order">${st.top ? `<p class="o-cap">${st.top}</p>` : ''}<ol class="o-list"></ol>${st.bottom ? `<p class="o-cap">${st.bottom}</p>` : ''}</div>`);
  api.box.append(wrap);
  const list = $('.o-list', wrap); let sel = null;
  function draw(hl) {
    list.innerHTML = cur.map((v, p) => `<li class="o-item ${hl && hl[p] ? hl[p] : ''}" data-p="${p}"><span class="o-n">${st.labels ? st.labels[p] : p + 1}</span><button class="o-txt" data-p="${p}">${st.items[v]}</button>
      <span class="o-btns"><button class="iconbtn" data-mv="-1" data-p="${p}" ${p === 0 ? 'disabled' : ''} aria-label="Monter">${I.up}</button><button class="iconbtn" data-mv="1" data-p="${p}" ${p === cur.length - 1 ? 'disabled' : ''} aria-label="Descendre">${I.down}</button></span></li>`).join('');
  }
  let justDragged = false;
  /* glisser une ligne pour la déplacer : à la souris directement ; au doigt, après un court appui
     (sinon le doigt fait défiler la page, indispensable sur GSM) */
  const begin = (li, sy) => {
    const items = [...list.children], p0 = items.indexOf(li), rects = items.map(x => x.getBoundingClientRect());
    const H = rects.length > 1 ? rects[1].top - rects[0].top : rects[0].height;
    let tgt = p0, moved = false;
    li.classList.add('dragging'); sel = null; items.forEach(x => x.classList.remove('sel'));
    return {
      move(y) {
        const dy = y - sy; if (Math.abs(dy) > 3) moved = true;
        li.style.transform = `translateY(${dy}px)`;
        const c = rects[p0].top + rects[p0].height / 2 + dy;
        tgt = rects.filter((r, i) => i !== p0 && r.top + r.height / 2 < c).length;
        items.forEach((x, i) => { if (i === p0) return; const s = p0 < tgt && i > p0 && i <= tgt ? -H : p0 > tgt && i >= tgt && i < p0 ? H : 0; x.style.transform = s ? `translateY(${s}px)` : ''; });
      },
      end() {
        justDragged = true; setTimeout(() => { justDragged = false; }, 350);
        if (moved && tgt !== p0) { const v = cur.splice(p0, 1)[0]; cur.splice(tgt, 0, v); sfx.click(); }
        draw();
      },
    };
  };
  const grabbed = e => { const li = e.target.closest('.o-item'); return li && !e.target.closest('.o-btns') ? li : null; };
  list.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || e.button > 0) return;
    const li = grabbed(e); if (!li) return;
    const sy = e.clientY; let d = null;
    const move = ev => { if (!d && Math.abs(ev.clientY - sy) > 6) d = begin(li, sy); if (d) { ev.preventDefault(); d.move(ev.clientY); } };
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up); if (d) d.end(); };
    addEventListener('pointermove', move); addEventListener('pointerup', up);
  });
  let touch = null;
  list.addEventListener('touchstart', e => {
    const li = grabbed(e); if (!li || e.touches.length > 1) return;
    const t = e.touches[0];
    touch = { y0: t.clientY, x0: t.clientX, d: null, timer: setTimeout(() => { if (touch) { touch.d = begin(li, touch.y0); if (navigator.vibrate) navigator.vibrate(15); } }, 220) };
  }, { passive: true });
  list.addEventListener('touchmove', e => {
    if (!touch) return; const t = e.touches[0];
    if (touch.d) { e.preventDefault(); touch.d.move(t.clientY); }
    else if (Math.abs(t.clientY - touch.y0) > 10 || Math.abs(t.clientX - touch.x0) > 10) { clearTimeout(touch.timer); touch = null; }
  }, { passive: false });
  const touchEnd = () => { if (!touch) return; clearTimeout(touch.timer); if (touch.d) touch.d.end(); touch = null; };
  list.addEventListener('touchend', touchEnd); list.addEventListener('touchcancel', touchEnd);
  list.addEventListener('contextmenu', e => { if (e.target.closest('.o-item')) e.preventDefault(); });
  list.addEventListener('click', e => {
    if (justDragged) return;
    const b = e.target.closest('button'); if (!b) return; const p = +b.dataset.p;
    if (b.dataset.mv) { const q = p + +b.dataset.mv; [cur[p], cur[q]] = [cur[q], cur[p]]; sel = null; sfx.click(); draw(); return; }
    if (sel === null) { sel = p; b.closest('li').classList.add('sel'); sfx.click(); }
    else { [cur[p], cur[sel]] = [cur[sel], cur[p]]; sel = null; sfx.click(); draw(); }
  });
  draw();
  return {
    check() {
      const hl = cur.map((v, p) => v === p ? 'ok' : 'bad');
      draw(hl);
      if (hl.every(x => x === 'ok')) return true;
      const n = hl.filter(x => x === 'bad').length;
      return { msg: st.bad || `${n} éléments ne sont pas à leur place (en rouge).` };
    }
  };
};

/* Cliquer sur la figure : svg contenant des éléments data-h="clé", spots:{clé:{ok:true|false, msg}}, need (défaut : tous les ok) */
TYPES.hotspot = (st, api) => {
  const wrap = h(`<div class="hotspot">${st.svg}${st.below ? `<div class="hs-below">${st.below}</div>` : ''}</div>`);
  api.box.append(wrap);
  const need = st.need || Object.values(st.spots).filter(s => s.ok).length; let found = 0;
  $$('[data-h]', wrap).forEach(z => {
    z.classList.add('hs'); z.setAttribute('tabindex', '0'); z.setAttribute('role', 'button');
    const act = () => {
      const sp = st.spots[z.dataset.h]; if (!sp || z.classList.contains('found')) return;
      if (sp.ok) { z.classList.add('found'); found++; if (found >= need) api.solved(sp.msg || 'Trouvé !'); else api.good((sp.msg || 'Trouvé !') + ` <b>(${found}/${need})</b>`); }
      else { z.classList.add('miss'); setTimeout(() => z.classList.remove('miss'), 700); api.fail(sp.msg); }
    };
    z.addEventListener('click', act); z.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); act(); } });
  });
  return {};
};

/* Placer des points sur une droite graduée. min,max,step,labels, points:[{n,x}] à placer, given:[{n,x}] déjà placés */
TYPES.line = (st, api) => {
  const g = EG.lineGeom(st);
  const wrap = h(`<div class="placer"><div class="pickers">${st.points.map((p, j) => `<button class="picker" data-j="${j}" style="--pc:${p.c || 'var(--acc)'}">${p.n}${p.label ? `<small>${p.label}</small>` : ''}</button>`).join('')}</div>
    <div class="board-svg line-board">${EG.line({ ...st, points: st.given || [] }).replace('<svg ', '<svg data-board ')}</div><p class="placer-help">Choisis un point, puis touche la droite à l'endroit voulu.</p></div>`);
  api.box.append(wrap);
  const svg = $('svg', wrap), pos = {}; let cur = 0;
  const pick = j => { cur = j; $$('.picker', wrap).forEach((b, k) => b.classList.toggle('sel', k === j)); };
  pick(0);
  $$('.picker', wrap).forEach(b => b.onclick = () => { pick(+b.dataset.j); sfx.click(); });
  // zone cliquable large
  svg.insertAdjacentHTML('afterbegin', `<rect x="0" y="0" width="${g.W}" height="${g.H}" fill="transparent"/>`);
  svg.addEventListener('click', e => {
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    let best = g.ticks[0]; for (const v of g.ticks) if (Math.abs(g.X(v) - p.x) < Math.abs(g.X(best) - p.x)) best = v;
    const P = st.points[cur]; pos[cur] = best;
    $(`.eg-pt.mv[data-n="${P.n}"]`, svg)?.remove();
    svg.insertAdjacentHTML('beforeend', EG.linePoint(g, { ...P, x: best }, 'mv'));
    $$('.picker', wrap)[cur].classList.add('placed'); sfx.click();
    const nx = st.points.findIndex((_, j) => pos[j] === undefined); if (nx >= 0) pick(nx);
  });
  return {
    check() {
      if (st.points.some((_, j) => pos[j] === undefined)) return { incomplete: true, msg: 'Place d\'abord tous les points.' };
      const bad = st.points.filter((p, j) => Math.abs(pos[j] - p.x) > 1e-9);
      st.points.forEach((p, j) => $(`.eg-pt.mv[data-n="${p.n}"]`, svg)?.classList.toggle('bad', bad.includes(p)));
      if (!bad.length) return true;
      return { msg: `${bad.map(p => p.n).join(', ')} : mal placé${bad.length > 1 ? 's' : ''}. ${st.bad || 'Compte bien les graduations.'}` };
    }
  };
};

/* Placer des points dans un repère. xmin,xmax,ymin,ymax, points:[{n,x,y}], given */
TYPES.grid = (st, api) => {
  const g = EG.gridGeom(st);
  const wrap = h(`<div class="placer"><div class="pickers">${st.points.map((p, j) => `<button class="picker" data-j="${j}" style="--pc:${p.c || 'var(--acc)'}">${p.n}${p.label ? `<small>${p.label}</small>` : ''}</button>`).join('')}</div>
    <div class="board-svg grid-board">${EG.grid({ ...st, points: st.given || [] })}</div><p class="placer-help">Choisis un point, puis touche le croisement voulu.</p></div>`);
  api.box.append(wrap);
  const svg = $('svg', wrap), pos = {}; let cur = 0;
  const pick = j => { cur = j; $$('.picker', wrap).forEach((b, k) => b.classList.toggle('sel', k === j)); };
  pick(0);
  $$('.picker', wrap).forEach(b => b.onclick = () => { pick(+b.dataset.j); sfx.click(); });
  svg.insertAdjacentHTML('afterbegin', `<rect x="0" y="0" width="${g.W}" height="${g.H}" fill="transparent"/>`);
  svg.addEventListener('click', e => {
    const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    const x = Math.max(g.xmin, Math.min(g.xmax, Math.round((p.x - g.pad) / g.u + g.xmin)));
    const y = Math.max(g.ymin, Math.min(g.ymax, Math.round(g.ymax - (p.y - g.pad) / g.u)));
    const P = st.points[cur]; pos[cur] = [x, y];
    $(`.eg-pt.mv[data-n="${P.n}"]`, svg)?.remove();
    svg.insertAdjacentHTML('beforeend', EG.gridPoint(g, { ...P, x, y }, 'mv'));
    $$('.picker', wrap)[cur].classList.add('placed'); sfx.click();
    const nx = st.points.findIndex((_, j) => pos[j] === undefined); if (nx >= 0) pick(nx);
  });
  return {
    check() {
      if (st.points.some((_, j) => pos[j] === undefined)) return { incomplete: true, msg: 'Place d\'abord tous les points.' };
      const bad = st.points.filter((p, j) => pos[j][0] !== p.x || pos[j][1] !== p.y);
      st.points.forEach(p => $(`.eg-pt.mv[data-n="${p.n}"]`, svg)?.classList.toggle('bad', bad.includes(p)));
      if (!bad.length) return true;
      return { msg: `${bad.map(p => p.n).join(', ')} : mal placé${bad.length > 1 ? 's' : ''}. ${st.bad || 'Rappel : d\'abord l\'abscisse (x, horizontal), puis l\'ordonnée (y, vertical).'}` };
    }
  };
};

/* Libre : render(api) ; appeler api.solved() / api.fail() ou api.setCheck(() => true | {msg}) */
TYPES.custom = (st, api) => { const r = st.render ? st.render(api) : null; return r || {}; };

/* ---------- Solutions (mode prof) ---------- */
function solution(st) {
  if (st.sol) return st.sol;
  const strip = s => String(s);
  switch (st.type) {
    case 'qcm': return '<ol>' + st.qs.map(q => `<li>${strip(q.q)} → <b>${[].concat(q.ok).map(j => strip(q.c[j])).join(' ; ')}</b></li>`).join('') + '</ol>';
    case 'input': return '<ul>' + st.fields.map(f => `<li>${f.label || 'Réponse'} : <b>${f.ans[0]}${f.unit ? ' ' + f.unit : ''}</b></li>`).join('') + '</ul>';
    case 'sort': return '<ul>' + st.bins.map(b => `<li><b>${b.label}</b> : ${st.items.filter(it => [].concat(it.b).includes(b.id)).map(it => it.t).join(' · ') || '—'}</li>`).join('') + '</ul>';
    case 'match': return '<ul>' + st.pairs.map(p => `<li>${p.a} ↔ <b>${p.b}</b></li>`).join('') + '</ul>';
    case 'order': return '<ol>' + st.items.map(t => `<li>${t}</li>`).join('') + '</ol>';
    case 'hotspot': return '<ul>' + Object.entries(st.spots).filter(([, s]) => s.ok).map(([k, s]) => `<li><b>${s.name || k}</b>${s.msg ? ' — ' + s.msg : ''}</li>`).join('') + '</ul>';
    case 'line': return '<ul>' + st.points.map(p => `<li>${p.n} : <b>${EG.fmt(p.x)}</b></li>`).join('') + '</ul>';
    case 'grid': return '<ul>' + st.points.map(p => `<li>${p.n} : <b>(${EG.fmt(p.x)} ; ${EG.fmt(p.y)})</b></li>`).join('') + '</ul>';
    default: return '<p>(pas de solution rédigée)</p>';
  }
}

/* ---------- Mode prof ---------- */
function profLogin() {
  if (S.prof) { profBar(); return; }
  const m = modal(`<h3>${I.gear} Mode prof</h3><p>Entre le code pour voir le correctif, passer d'un verrou à l'autre et d'une question à l'autre, et gérer le classement.</p>
    <form class="prof-form"><input type="password" inputmode="numeric" autocomplete="off" autofocus placeholder="Code"><button class="btn">Entrer</button></form><p class="fb"></p>`);
  $('form', m.el).onsubmit = e => {
    e.preventDefault();
    if ($('input', m.el).value.trim() === PROF_CODE) { S.prof = true; m.close(); profBar(); toast('Mode prof activé : les scores ne sont pas enregistrés.'); }
    else { $('.fb', m.el).className = 'fb bad'; $('.fb', m.el).textContent = 'Code incorrect.'; }
  };
}
/* Aller directement à un verrou (mode prof) : les verrous précédents comptent comme ouverts. */
function goTo(k) {
  k = Math.max(0, Math.min(N, k));
  if (!S.running) { S.name = S.name || 'Prof'; startGame(); }
  $$('.modal').forEach(m => m.remove());
  for (let j = 0; j < k; j++) S.codes[j] = G.steps[j].code;
  S.solved = k;
  k < N ? renderStep(k) : renderFinal();
  updateHud();
}
function showSolution() {
  const m = modal(`<h3>${I.eye} Correctif — verrou ${S.idx + 1} : ${G.steps[S.idx].title}</h3><div class="sol">${solution(G.steps[S.idx])}</div><button class="btn">Fermer</button>`);
  m.el.querySelector('.btn').onclick = () => m.close();
}
function profBar() {
  $('#prof-bar')?.remove();
  const inGame = S.running && S.idx < N, atFinal = S.running && S.idx >= N;
  const nav = inGame && curNav && curNav.n > 1 ? curNav : null;
  const bar = h(`<div id="prof-bar" role="toolbar" aria-label="Mode prof">
    <span class="pb-tag">${I.gear} Mode prof</span>
    ${S.running ? `<span class="pb-grp"><button data-a="prevlock" ${S.idx <= 0 ? 'disabled' : ''} title="Verrou précédent">${I.prev}</button>
      <span class="pb-lbl">${inGame ? `Verrou ${S.idx + 1} / ${N}` : 'Coffre final'}</span>
      <button data-a="nextlock" ${atFinal ? 'disabled' : ''} title="Verrou suivant">${I.next}</button></span>` : ''}
    ${nav ? `<span class="pb-grp"><button data-a="prevq" ${nav.k <= 0 ? 'disabled' : ''} title="Question précédente">${I.prev}</button>
      <span class="pb-lbl">Question ${nav.k + 1} / ${nav.n}</span>
      <button data-a="nextq" ${nav.k >= nav.n - 1 ? 'disabled' : ''} title="Question suivante">${I.next}</button></span>` : ''}
    ${inGame ? `<button class="pb-main" data-a="sol">${I.eye} Voir le correctif</button>` : ''}
    ${!S.running ? `<button class="pb-main" data-a="jump">${I.arrow} Choisir un verrou</button>` : `<button data-a="jump">Liste des verrous</button>`}
    <button data-a="clear">Vider le Top 5</button><button data-a="quit">Quitter le mode prof</button></div>`);
  document.body.append(bar);
  document.body.classList.add('has-prof');
  bar.onclick = e => {
    const a = e.target.closest('button')?.dataset.a; if (!a) return;
    sfx.click();
    if (a === 'sol') showSolution();
    if (a === 'prevlock') goTo(S.idx - 1);
    if (a === 'nextlock') goTo(S.idx + 1);
    if (a === 'prevq' && curNav) curNav.go(curNav.k - 1);
    if (a === 'nextq' && curNav) curNav.go(curNav.k + 1);
    if (a === 'jump') {
      const m = modal(`<h3>Aller à un verrou</h3><div class="jump">${G.steps.map((s, i) => `<button class="btn ghost" data-i="${i}">${i + 1}. ${s.title}</button>`).join('')}<button class="btn ghost" data-i="${N}">Coffre final</button></div>`);
      m.el.onclick = ev => { const b = ev.target.closest('[data-i]'); if (!b) return; m.close(); goTo(+b.dataset.i); };
    }
    if (a === 'clear') {
      if (!confirm(Remote.on ? 'Effacer tout le classement partagé de ce jeu (tous les appareils) ?' : 'Effacer tout le classement de ce jeu sur cet appareil ?')) return;
      Board.clear().then(() => { toast('Classement vidé.'); const p = $('.board-panel'); if (p) fillBoard(p, ''); }).catch(() => toast('Impossible de vider le classement.', 'warn'));
    }
    if (a === 'quit') { S.prof = false; bar.remove(); document.body.classList.remove('has-prof'); toast('Mode prof désactivé.'); }
  };
}

/* ---------- Démarrage ---------- */
if (/[?&]prof\b/.test(location.search)) S.prof = false; // le code reste demandé
renderTitle();
window.__ESC = { travel, cinematic, S, G, Board, TYPES, renderStep, renderFinal, finish, unlock }; // pour les tests
})();
