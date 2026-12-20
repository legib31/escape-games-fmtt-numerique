/* Lecteur de cinématiques des escape games « 10 min » (window.CINE).
   Inspiré du lecteur des jeux aventure (aventures/engine.js), mais autonome : il marche dans le moteur
   des jeux classiques (engine.js) et dans « L'atelier en panne ». Chargé AVANT le fichier du jeu.

   Une scène : { svg:'<svg viewBox="0 0 960 540">…</svg>' (ou une fonction qui le renvoie), dur: ms,
                 title: ms où le titre apparaît, sfx:[[ms,'nom'],…] }
   CINE.play(scène, 'Lieu', 'Titre') → Promise (résolue à la fin, ou quand on clique « Passer »).
   Le jeu peut brancher : CINE.muted = () => true/false (bouton Son du jeu).
   Les animations des dessins sont dans cine.css (.pop, .draw, .fadein, .mv, .fall, .wob, .flash, .out…). */
(function () {
'use strict';
const CINE = window.CINE = {};
const r1 = n => +(+n).toFixed(1);
const P2 = (cx, cy, r, a) => [r1(cx + r * Math.cos(a * Math.PI / 180)), r1(cy - r * Math.sin(a * Math.PI / 180))];
const reduced = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { return false; } };

/* ---------- Aides de dessin (mêmes noms que dans les jeux aventure) ---------- */
CINE.h = {
  r1, P2,
  SVG0: '<svg viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" aria-hidden="true">',
  D: s => `style="--d:${s}s"`,
  rnd: seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647,
  seg: (x1, y1, x2, y2, extra = '') => `<path d="M${x1} ${y1} L${x2} ${y2}" pathLength="1" ${extra}/>`,
  path: (d, extra = '') => `<path d="${d}" pathLength="1" ${extra}/>`,
  arcQ: (cx, cy, r, a1, a2, extra = '') => {
    const [x1, y1] = P2(cx, cy, r, a1), [x2, y2] = P2(cx, cy, r, a2);
    return `<path d="M${x1} ${y1} A${r} ${r} 0 ${a2 - a1 > 180 ? 1 : 0} 0 ${x2} ${y2}" pathLength="1" fill="none" ${extra}/>`;
  },
  /* insère un SVG (ex. le guide) à la position x, y avec la largeur w */
  nest: (svg, x, y, w, cls = '') => `<g class="${cls}">` + svg.replace(/^\s*<svg[^>]*viewBox="([^"]+)"[^>]*>/, (m, vb) => {
    const v = vb.split(/[\s,]+/).map(Number);
    return `<svg x="${x}" y="${y}" width="${w}" height="${r1(w * v[3] / v[2])}" viewBox="${vb}" overflow="visible">`;
  }) + '</g>',
  glow: (id, sd = 4) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${sd}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
  blur: (id, sd = 7) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${sd}"/></filter>`,
  /* texte de scène (police d'affichage du jeu) */
  T: (x, y, s, size = 34, fill = '#fff', extra = '') => `<text x="${x}" y="${y}" class="tx" font-size="${size}" fill="${fill}" text-anchor="middle" ${extra}>${s}</text>`,
  /* étiquette arrondie qui apparaît (pop) au temps d */
  tag: (x, y, s, d, bg = '#ffd400', fg = '#141a33', size = 22, w = 0) => {
    const W = w || Math.round(s.replace(/<[^>]+>/g, '').length * size * .58 + 34);
    return `<g transform="translate(${x} ${y})"><g class="pop" style="--d:${d}s"><rect x="${-W / 2}" y="-23" width="${W}" height="46" rx="23" fill="${bg}" stroke="#141a33" stroke-width="3"/><text y="${r1(size * .36)}" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="${size}" fill="${fg}">${s}</text></g></g>`;
  },
  check: (x, y, d, r = 22) => `<g transform="translate(${x} ${y})"><g class="pop" style="--d:${d}s"><circle r="${r}" fill="#14a05a" stroke="#fff" stroke-width="4"/><path d="M${-r * .45} 0 L${-r * .1} ${r * .36} L${r * .5} ${-r * .38}" fill="none" stroke="#fff" stroke-width="${r * .26}" stroke-linecap="round" stroke-linejoin="round"/></g></g>`,
  cross: (x, y, d, r = 22) => `<g transform="translate(${x} ${y})"><g class="pop" style="--d:${d}s"><circle r="${r}" fill="#e03131" stroke="#fff" stroke-width="4"/><path d="M${-r * .38} ${-r * .38} L${r * .38} ${r * .38} M${r * .38} ${-r * .38} L${-r * .38} ${r * .38}" stroke="#fff" stroke-width="${r * .26}" stroke-linecap="round"/></g></g>`,
};

/* ---------- Sons (synthèse, rien à télécharger) ---------- */
CINE.muted = () => false;
let AC = null;
function tone(fq, d = .12, type = 'sine', v = .08, delay = 0, f2) {
  if (CINE.muted()) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    if (AC.state === 'suspended') AC.resume();
    const t = AC.currentTime + delay, o = AC.createOscillator(), g = AC.createGain();
    o.type = type; o.frequency.setValueAtTime(fq, t);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + d);
    o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .03);
  } catch (e) {}
}
const sfx = CINE.sfx = {
  click: () => tone(620, .06, 'triangle', .05),
  good: () => { tone(784, .1, 'triangle', .07); tone(1175, .16, 'triangle', .07, .08); },
  bad: () => { tone(220, .16, 'square', .035); tone(165, .22, 'square', .035, .1); },
  unlock: () => [523, 659, 784, 1047].forEach((q, i) => tone(q, .2, 'triangle', .08, i * .085)),
  win: () => [523, 659, 784, 1047, 784, 1047, 1319].forEach((q, i) => tone(q, .28, 'triangle', .08, i * .11)),
  tick: () => tone(1250, .04, 'square', .02),
  rumble: () => { tone(55, .9, 'sawtooth', .05); tone(41, 1.1, 'sawtooth', .045, .08); tone(70, .6, 'square', .02, .15); },
  chime: () => { tone(1568, .5, 'sine', .05); tone(2093, .7, 'sine', .035, .06); },
  rise: () => [392, 494, 587, 784].forEach((q, i) => tone(q, .35, 'sine', .045, i * .12)),
  flap: () => { tone(900, .03, 'triangle', .02); tone(700, .03, 'triangle', .02, .07); },
  bubble: () => [480, 640, 560, 820].forEach((q, i) => tone(q, .07, 'sine', .035, i * .07)),
  ping: () => { tone(1480, .9, 'sine', .05); tone(1480, .7, 'sine', .015, .35); },
  /* sons ajoutés pour les ateliers et le centre de tri */
  zap: () => { tone(1800, .08, 'sawtooth', .03, 0, 300); tone(2400, .06, 'square', .02, .07, 500); tone(900, .1, 'sawtooth', .025, .14, 200); },
  alarm: () => [0, .36, .72].forEach(t => { tone(880, .17, 'square', .03, t); tone(660, .17, 'square', .03, t + .18); }),
  clank: () => { tone(320, .09, 'square', .045); tone(1900, .14, 'triangle', .03, .01); tone(130, .18, 'triangle', .04, .02); },
  whoosh: () => { tone(220, .35, 'sawtooth', .018, 0, 900); tone(660, .3, 'triangle', .015, .05, 240); },
  powerup: () => { tone(110, .9, 'sawtooth', .035, 0, 880); tone(220, .9, 'triangle', .03, .05, 1320); },
  powerdown: () => { tone(880, 1, 'sawtooth', .03, 0, 70); tone(660, 1.1, 'triangle', .025, .05, 50); },
  motor: () => { tone(90, 1.2, 'sawtooth', .025, 0, 140); tone(180, 1.2, 'square', .012, .02, 280); },
  beep: () => tone(1046, .09, 'square', .03),
  magnet: () => { tone(140, .5, 'sine', .06, 0, 220); tone(2600, .06, 'triangle', .03, .45); },
  pop: () => tone(520, .08, 'sine', .06, 0, 900),
  fanfare: () => [523, 523, 659, 784, 659, 784, 1047].forEach((q, i) => tone(q, i === 6 ? .6 : .18, 'triangle', .07, [0, .14, .28, .42, .62, .76, .94][i])),
};

/* ---------- Lecteur ---------- */
const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const escH = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
let busy = null;
CINE.playing = () => !!busy;
CINE.play = function (sc, where, title) {
  if (!sc || reduced()) return Promise.resolve();
  if (busy) return busy;
  const dur = sc.dur || 5500;
  const svg = typeof sc.svg === 'function' ? sc.svg() : sc.svg;
  try { speechSynthesis.cancel(); } catch (e) {}
  const back = document.activeElement;
  const ov = document.createElement('div');
  ov.id = 'cinema'; ov.className = 'cine';
  ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', (where ? where + ' — ' : '') + (title || 'Cinématique'));
  ov.innerHTML = `<div class="cn-stage" style="--dur:${dur}ms;--tt:${sc.title || dur - 1600}ms">
      <div class="cn-art">${svg}</div><div class="cn-vig"></div>
      <div class="cn-title">${where ? `<small>${escH(where)}</small>` : ''}<b>${escH(title || '')}</b></div>
      <div class="cn-bar" aria-hidden="true"><i></i></div>
      <button type="button" class="cn-skip">Passer ${ARROW}</button>
    </div>`;
  document.body.append(ov);
  document.documentElement.classList.add('cine-on');
  const timers = (sc.sfx || []).map(([t, n]) => setTimeout(() => sfx[n] && sfx[n](), t));
  const skip = ov.querySelector('.cn-skip');
  try { skip.focus({ preventScroll: true }); } catch (e) {}
  busy = new Promise(res => {
    let done = false;
    const end = () => {
      if (done) return; done = true; timers.forEach(clearTimeout);
      removeEventListener('keydown', key, true);
      ov.classList.add('out');
      setTimeout(() => { ov.remove(); document.documentElement.classList.remove('cine-on'); busy = null; try { back && back.focus && back.focus({ preventScroll: true }); } catch (e) {} res(); }, 420);
    };
    const key = e => { if (['Escape', 'Enter', ' ', 'ArrowRight'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); end(); } };
    addEventListener('keydown', key, true);
    ov.addEventListener('click', end);
    setTimeout(end, dur);
  });
  return busy;
};

/* Chrono en pause pendant la cinématique : le jeu donne une fonction qui décale son départ. */
CINE.timed = async function (shift, sc, where, title) {
  const t = Date.now();
  await CINE.play(sc, where, title);
  try { shift(Date.now() - t); } catch (e) {}
};

/* Page « cinématiques » : un menu pour regarder toutes les scènes d'un jeu, une par une ou à la suite.
   list = [{ sc, where, title, label }], o = { kicker, title, back:'lien du jeu' } */
CINE.film = function (list, o = {}) {
  list = list.filter(x => x && x.sc);
  const m = document.createElement('div');
  m.id = 'film';
  m.innerHTML = `<div class="fm">
    <p class="fm-kick">${escH(o.kicker || 'Escape game')} · Les cinématiques</p>
    <h1>${escH(o.title || document.title)}</h1>
    <p class="fm-sub">${list.length} cinématiques, dans l'ordre du jeu. Monte le son !</p>
    <button type="button" class="fm-all">▶ Tout regarder à la suite</button>
    <div class="fm-grid">${list.map((x, i) => `<button type="button" class="fm-card" data-i="${i}">
      <div class="fm-thumb cine">${typeof x.sc.svg === 'function' ? x.sc.svg() : x.sc.svg}<div class="fm-play"><span>▶</span></div></div>
      <small>${escH(x.label || '')}${x.where ? ' · ' + escH(x.where) : ''}</small><b>${escH(x.title || '')}</b></button>`).join('')}</div>
    <p class="fm-note">Un clic sur la cinématique passe à la suivante. Touche Échap : retour à ce menu.</p>
    ${o.back ? `<p class="fm-links"><a href="${o.back}">Jouer au jeu →</a> · <a href="../index.html">Tous les escape games</a></p>` : ''}</div>`;
  document.body.append(m);
  /* vignettes figées à l'instant où la scène est complète (juste avant le titre) */
  requestAnimationFrame(() => m.querySelectorAll('.fm-thumb').forEach((th, i) => {
    const sc = list[i].sc, t = sc.title || (sc.dur || 5500) - 1600;
    th.getAnimations({ subtree: true }).forEach(a => { try { a.pause(); a.currentTime = t; } catch (e) {} });
  }));
  let stop = false, on = false;
  async function run(from, all) {
    if (on) return; on = true; stop = false; m.style.visibility = 'hidden';
    for (let i = from; i < list.length && !stop; i++) {
      await CINE.play(list[i].sc, list[i].where, list[i].title);
      if (!all) break;
      await new Promise(r => setTimeout(r, 300));
    }
    m.style.visibility = ''; on = false;
  }
  m.querySelector('.fm-all').onclick = () => run(0, true);
  m.querySelectorAll('.fm-card').forEach(b => b.onclick = () => run(+b.dataset.i, false));
  addEventListener('keydown', e => { if (e.key === 'Escape' && on) stop = true; }, true);
};
})();
