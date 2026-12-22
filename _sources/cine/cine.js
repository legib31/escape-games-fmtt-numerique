/* Lecteur de cinématiques des escape games « 10 min » (window.CINE).
   Inspiré du lecteur des jeux aventure (aventures/engine.js), mais autonome : il marche dans le moteur
   des jeux classiques (engine.js) et dans « L'atelier en panne ». Chargé AVANT le fichier du jeu.

   Une scène : { svg:'<svg viewBox="0 0 960 540">…</svg>' (ou une fonction qui le renvoie), dur: ms,
                 title: ms où le titre apparaît, sfx:[[ms,'nom'],…] }
   Facultatif : video:{ src, dur, title, poster } = la même scène en vidéo 3D (voir cine3d/), le dessin reste en secours.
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
/* const VID = CINE.video('nom-du-jeu') ; VID(SC_X, 'x', 9.5) = la scène SC_X avec sa vidéo 3D (fabriquée dans _sources/cine3d) :
   ../cinematiques/video/nom-du-jeu-x.mp4 et .jpg, 9,5 s, titre affiché 2,5 s avant la fin. */
CINE.video = jeu => (sc, nom, s) => ({ ...sc, video: { src: `../cinematiques/video/${jeu}-${nom}.mp4`, poster: `../cinematiques/video/${jeu}-${nom}.jpg`, dur: s * 1000, title: s * 1000 - 2500 } });

let busy = null;
CINE.playing = () => !!busy;

/* Cinématique en vidéo 3D (facultative) : scène.video = { src, dur: ms, title: ms, poster }.
   Le dessin (svg) reste obligatoire : il prend le relais si la vidéo manque ou met trop de temps à arriver. */
const ATTENTE = 6000, films = {};
CINE.preload = sc => {
  const V = sc && sc.video;
  if (!V || reduced()) return null;
  if (films[V.src]) return films[V.src];
  const v = document.createElement('video');
  v.preload = 'auto'; v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('aria-hidden', 'true');
  v.addEventListener('error', () => { delete films[V.src]; }, { once: true });
  v.src = V.src; v.load();
  return films[V.src] = v;
};
const prete = v => new Promise(res => {
  if (!v || v.error) return res(false);
  if (v.readyState >= 4) return res(true);
  const fin = ok => { clearTimeout(t); v.removeEventListener('canplaythrough', oui); v.removeEventListener('error', non); res(ok); };
  const oui = () => fin(true), non = () => fin(false), t = setTimeout(non, ATTENTE);
  v.addEventListener('canplaythrough', oui); v.addEventListener('error', non);
});

CINE.play = function (sc, where, title) {
  if (!sc || reduced()) return Promise.resolve();
  if (busy) return busy;
  try { speechSynthesis.cancel(); } catch (e) {}
  const back = document.activeElement;
  const ov = document.createElement('div');
  ov.id = 'cinema'; ov.className = 'cine';
  ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', (where ? where + ' — ' : '') + (title || 'Cinématique'));
  const SKIP = `<button type="button" class="cn-skip">Passer ${ARROW}</button>`;
  const ecran = (html, cls = '', css = '') => {
    ov.innerHTML = `<div class="cn-stage ${cls}" style="${css}">${html}${SKIP}</div>`;
    try { ov.querySelector('.cn-skip').focus({ preventScroll: true }); } catch (e) {}
  };
  const scene = (art, dur, tt, cls) => ecran(`
      <div class="cn-art">${art}</div><div class="cn-vig"></div>
      <div class="cn-title">${where ? `<small>${escH(where)}</small>` : ''}<b>${escH(title || '')}</b></div>
      <div class="cn-bar" aria-hidden="true"><i></i></div>`, cls, `--dur:${dur}ms;--tt:${tt}ms`);
  document.body.append(ov);
  document.documentElement.classList.add('cine-on');
  let timers = [], film = null;
  const plusTard = (f, t) => timers.push(setTimeout(f, t));
  busy = new Promise(res => {
    let done = false;
    const end = () => {
      if (done) return; done = true; timers.forEach(clearTimeout);
      removeEventListener('keydown', key, true);
      ov.classList.add('out');
      const v = film, v0 = v && v.volume;
      if (v) [.6, .3, .1].forEach((k, i) => setTimeout(() => { v.volume = v0 * k; }, i * 120));
      setTimeout(() => {
        if (v) { v.pause(); v.volume = v0; v.onended = v.onwaiting = v.onplaying = null; }
        ov.remove(); document.documentElement.classList.remove('cine-on'); busy = null; try { back && back.focus && back.focus({ preventScroll: true }); } catch (e) {} res(); }, 420);
    };
    const key = e => { if (['Escape', 'Enter', ' ', 'ArrowRight'].includes(e.key)) { e.preventDefault(); e.stopPropagation(); end(); } };
    addEventListener('keydown', key, true);
    ov.addEventListener('click', end);
    const dessin = () => {
      const dur = sc.dur || 5500;
      scene(typeof sc.svg === 'function' ? sc.svg() : sc.svg, dur, sc.title || dur - 1600);
      (sc.sfx || []).forEach(([t, n]) => plusTard(() => sfx[n] && sfx[n](), t));
      plusTard(end, dur);
    };
    const video = async () => {
      const V = sc.video, v = CINE.preload(sc);
      if (v.readyState < 4) ecran('<p class="cn-load">La cinématique arrive…</p>');
      const ok = await prete(v);
      if (done) return;
      if (!ok) return dessin();
      scene('', V.dur, V.title || V.dur - 3500, 'vid');
      const st = ov.querySelector('.cn-stage');
      ov.querySelector('.cn-art').append(v);
      try { v.currentTime = 0; } catch (e) {}
      v.muted = !!CINE.muted();
      try { await v.play(); }
      catch (e) { v.muted = true; try { await v.play(); } catch (e2) { return done || dessin(); } }      /* son refusé par le navigateur : on joue sans */
      if (done) return v.pause();
      film = v;
      let bloque = 0;
      v.onwaiting = () => { st.classList.add('attend'); clearTimeout(bloque); plusTard(end, 5000); bloque = timers[timers.length - 1]; };      /* réseau trop lent : on passe au jeu */
      v.onplaying = () => { st.classList.remove('attend'); clearTimeout(bloque); };
      v.onended = () => plusTard(end, 900);      /* la dernière image reste un instant */
    };
    if (sc.video) video().catch(() => done || dessin()); else dessin();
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
      <div class="fm-thumb cine">${typeof x.sc.svg === 'function' ? x.sc.svg() : x.sc.svg}${x.sc.video && x.sc.video.poster ? `<img src="${x.sc.video.poster}" alt="" onerror="this.remove()">` : ''}<div class="fm-play"><span>▶</span></div></div>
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

/* ---------- Habillage « version soignée » des jeux du moteur classique (engine.js) ----------
   CINE.skin('cls', couleurs) renvoie le CSS du nouveau design, limité à body.cls :
   décor plein écran (#decor), barre du haut, batteries, guide sur son socle, cartes, plan, diplôme.
   Couleurs : bg (fond), top:[haut, bas], deep (très foncé), line (bordures), acc (accent vif), txt (texte clair),
   glow (halo rgba), icon (data:image/svg+xml… blanc), head:[centre, bord] (en-têtes des cartes),
   board:[haut, bas] (fond du plan), road (chemin), done (chemin parcouru), light (panneaux clairs), edge (bord clair). */
CINE.skin = (k, c) => {
  const b = 'body.' + k;
  return `
${b}{background:${c.bg};--hl:${c.hl || '#ffd400'}}
#decor{position:fixed;inset:0;z-index:-1;pointer-events:none}
#decor svg{width:100%;height:100%;display:block}
#decor::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 35%,${c.vig || 'rgba(0,0,0,.1)'},rgba(0,0,0,.5))}
${b} .top{background:linear-gradient(180deg,${c.top[0]},${c.top[1]});box-shadow:0 8px 24px rgba(0,0,0,.35),inset 0 -1px 0 rgba(255,255,255,.08)}
${b} .top h1::before{content:"";width:34px;height:34px;flex:none;border-radius:10px;background:${c.acc} url("${c.icon}") center/26px no-repeat;box-shadow:0 3px 0 ${c.deep}}
${b} .bat{background:${c.deep};box-shadow:inset 0 0 0 2px ${c.line},inset 0 3px 8px rgba(0,0,0,.6);padding:6px 8px;border-radius:14px}
${b} .cell{border:2px solid ${c.line};background:repeating-linear-gradient(0deg,rgba(255,255,255,.05) 0 3px,transparent 3px 6px),${c.deep};color:${c.txt};font-size:21px}
${b} .cell.on{background:linear-gradient(#fff3a3,#ffd400 60%,#f5b800);border-color:#fff;color:#141a33;box-shadow:0 3px 0 #b88a00,0 0 18px rgba(255,212,0,.75)}
${b} .clock{background:${c.deep};color:${c.txt};box-shadow:inset 0 0 0 2px ${c.line};text-shadow:0 0 8px ${c.glow}}
${b} .clock.pen{background:#c92a2a;color:#fff;text-shadow:none;box-shadow:none}
${b} .clock[hidden]{display:none}
${b} .snd{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.22)}
${b} .snd.home{background:#ffd400;color:#141a33;border-color:#ffd400}
${b} .gwrap{position:relative;padding-bottom:8px}
${b} .gwrap::before{content:"";position:absolute;left:50%;bottom:30px;width:190px;height:44px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(ellipse,${c.glow},transparent 70%);z-index:-1}
${b} .gwrap::after{content:"";position:absolute;left:50%;bottom:34px;width:170px;height:16px;transform:translateX(-50%);border-radius:50%;background:${c.deep};box-shadow:0 0 0 3px ${c.acc},0 6px 0 rgba(0,0,0,.35);z-index:-1}
${b} .gname{display:inline-block;margin-top:4px;background:${c.deep};color:${c.txt};border:2px solid ${c.acc};border-radius:99px;padding:2px 16px;font-size:16px;letter-spacing:.04em}
${b} .bubble{border-color:${c.deep};border-radius:20px;box-shadow:0 6px 0 rgba(0,0,0,.28),0 14px 28px rgba(0,0,0,.3)}
${b} .bubble::after{border-top-color:${c.deep}}
${b} .scene{box-shadow:0 8px 0 rgba(0,0,0,.25),0 22px 44px rgba(0,0,0,.35)}
${b} .scene.dev{border:4px solid ${c.deep};animation:${k}In .5s cubic-bezier(.2,.8,.2,1)}
@keyframes ${k}In{from{opacity:0;transform:translateX(26px) scale(.985)}}
${b} .devh,${b} .hubh,${b} .homeh{background:repeating-linear-gradient(135deg,rgba(255,255,255,.035) 0 14px,transparent 14px 28px),radial-gradient(circle at 12% 0,${c.head[0]},${c.head[1]} 72%)}
${b} .devi{background:radial-gradient(circle at 50% 30%,#fff,${c.light});box-shadow:inset 0 0 0 3px ${c.acc},0 0 0 4px ${c.glow}}
${b} .devt h2,${b} .hubh h2{text-shadow:0 2px 0 rgba(0,0,0,.25)}
${b} .mission{box-shadow:0 6px 0 ${c.deep},inset 0 1px 0 rgba(255,255,255,.18);position:relative;overflow:hidden}
${b} .mission::after{content:"";position:absolute;top:0;bottom:0;width:40%;left:-50%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.22),transparent);animation:${k}Shine 1.1s .4s ease-out both;pointer-events:none}
@keyframes ${k}Shine{to{left:120%}}
${b} .btn.go{background:linear-gradient(#1fc06f,#14a05a);box-shadow:0 5px 0 #0b6b3b,0 10px 18px rgba(20,160,90,.3)}
${b} .btn:not(:disabled):hover{transform:translateY(-2px)}
${b} .btn:not(:disabled):active{transform:translateY(3px)}
${b} .board{background:linear-gradient(180deg,${c.board[0]},${c.board[1]});overflow:visible}
${b} .road .rb{stroke:${c.road};stroke-width:40;filter:drop-shadow(0 6px 0 rgba(0,0,0,.18))}
${b} .road .rd{stroke:${c.dash || 'rgba(255,255,255,.55)'};stroke-width:6;stroke-dasharray:18 14;stroke-linecap:butt;animation:${k}Road 1.4s linear infinite}
@keyframes ${k}Road{to{stroke-dashoffset:-32}}
${b} .road .rp{stroke:${c.done};stroke-width:10;opacity:.9;filter:drop-shadow(0 0 6px ${c.done})}
${b} .nd{width:clamp(96px,10vw,150px)}
${b} .nd .md{border-color:#adb5bd;box-shadow:0 0 0 4px #fff,0 8px 0 rgba(0,0,0,.18),0 14px 24px rgba(0,0,0,.15)}
${b} .nd.ok .md{border-color:#40c057;box-shadow:0 0 0 4px #fff,0 0 0 9px rgba(64,192,87,.35),0 8px 0 rgba(0,0,0,.18)}
${b} .nd.av .md{border-color:#ffd400}
${b} .nd .nl{font-size:clamp(12px,1.25vw,15px);line-height:1.12;padding:5px 10px;box-shadow:0 3px 0 rgba(0,0,0,.12);border:2px solid ${c.edge};text-wrap:balance}
${b} .nd .nb{background:${c.acc2 || c.line}}
${b} .nd .flag{z-index:3}
${b} .gbar i{background:repeating-linear-gradient(45deg,#8ce99a 0 8px,#40c057 8px 16px);box-shadow:0 0 12px #40c057}
${b} .homeart{transform:rotate(-3deg);box-shadow:0 10px 0 rgba(0,0,0,.25),0 0 0 6px rgba(255,255,255,.12)}
${b} .homeh h2{text-shadow:0 3px 0 rgba(0,0,0,.25),0 0 30px ${c.glow}}
${b} .startbox{background:linear-gradient(light-dark(#fff,#1d2340),light-dark(${c.light},#161b33));border-color:${c.edge}}
${b} .startbox .btn.go{min-height:62px;font-size:23px;padding:10px 44px}
${b} .ws{border-color:${c.acc}}
${b} .dip{box-shadow:inset 0 0 0 8px #fff,inset 0 0 0 11px ${c.acc}}
@media(max-width:860px){${b} .gwrap::before,${b} .gwrap::after{display:none}}
@media (prefers-reduced-motion:reduce){${b} .road .rd,${b} .mission::after{animation:none}}
`;
};
})();
