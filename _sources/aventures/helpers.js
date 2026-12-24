/* Aides de dessin partagées (chargées AVANT le fichier du jeu) : window.EG
   Elles renvoient du SVG (texte) utilisable dans fig, choix de QCM, cartes, etc.
   Couleurs : currentColor = encre du thème ; var(--acc) = couleur d'accent. */
(function(){
'use strict';
const EG = window.EG = {};
const f = n => +(+n).toFixed(2);
const fmt = v => (v < 0 ? '−' + Math.abs(v) : String(v)).replace('.', ',');
EG.fmt = fmt;

/* const VID = EG.video('nom-du-jeu') ; VID(SC_X, 'x', 9.5) = la scène SC_X avec sa vidéo 3D (fabriquée dans _sources/cine3d) :
   ../cinematiques/video/nom-du-jeu-x.mp4 et .jpg, 9,5 s, titre affiché 2,5 s avant la fin. */
EG.video = jeu => (sc, nom, s) => ({ ...sc, video: { src: `../cinematiques/video/${jeu}-${nom}.mp4`, poster: `../cinematiques/video/${jeu}-${nom}.jpg`, dur: s * 1000, title: s * 1000 - 2500 } });

/* Fraction en ligne (HTML) : EG.frac(3,4) */
EG.frac = (a, b) => `<span class="frac"><span>${a}</span><span>${b}</span></span>`;

/* Droite graduée.
   cfg = { min, max, step=1, labels:[valeurs à écrire] (défaut : toutes si ≤ 16 graduations, sinon min, 0 et max),
           points:[{n:'A', x:3, c:'couleur'}], w=860, arrows=true, hl:[valeurs mises en évidence] } */
EG.lineGeom = cfg => {
  const min = cfg.min, max = cfg.max, step = cfg.step || 1, W = cfg.w || 860, pad = 46;
  const X = v => pad + (v - min) / (max - min) * (W - 2 * pad);
  const ticks = [];
  for (let v = min, i = 0; v <= max + 1e-9 && i < 400; v = +(min + (++i) * step).toFixed(6)) ticks.push(+v.toFixed(6));
  if (!ticks.length || ticks[0] !== min) ticks.unshift(min);
  return { min, max, step, W, H: cfg.h || 120, pad, X, ticks, y: cfg.y || 70 };
};
EG.line = cfg => {
  const g = EG.lineGeom(cfg), y = g.y;
  const labels = cfg.labels || (g.ticks.length <= 17 ? g.ticks : [g.min, 0, g.max].filter(v => v >= g.min && v <= g.max));
  let s = `<svg class="eg-line" viewBox="0 0 ${g.W} ${g.H}" role="img" aria-label="Droite graduée">`;
  s += `<line x1="${g.pad - 30}" y1="${y}" x2="${g.W - g.pad + 30}" y2="${y}" stroke="currentColor" stroke-width="3" stroke-linecap="round"/>`;
  if (cfg.arrows !== false) s += `<path d="M${g.W - g.pad + 30} ${y} l-12 -7 v14z" fill="currentColor"/>`;
  for (const v of g.ticks) {
    const big = labels.some(l => Math.abs(l - v) < 1e-9);
    const hl = (cfg.hl || []).some(l => Math.abs(l - v) < 1e-9);
    s += `<line x1="${f(g.X(v))}" y1="${y - (big ? 12 : 8)}" x2="${f(g.X(v))}" y2="${y + (big ? 12 : 8)}" stroke="${hl ? 'var(--acc)' : 'currentColor'}" stroke-width="${big ? 2.6 : 1.6}"/>`;
    if (big) s += `<text x="${f(g.X(v))}" y="${y + 38}" text-anchor="middle" font-size="20" font-weight="800" fill="currentColor">${fmt(v)}</text>`;
  }
  for (const p of (cfg.points || [])) s += EG.linePoint(g, p);
  return s + '</svg>';
};
EG.linePoint = (g, p, cls = '') => {
  const x = f(g.X(p.x)), y = g.y, c = p.c || 'var(--acc)';
  return `<g class="eg-pt ${cls}" data-n="${p.n}"><circle cx="${x}" cy="${y}" r="9" fill="${c}" stroke="var(--bg1,#000)" stroke-width="3"/><text x="${x}" y="${y - 22}" text-anchor="middle" font-size="22" font-weight="900" fill="${c}">${p.n}</text></g>`;
};

/* Repère orthonormé.
   cfg = { xmin, xmax, ymin, ymax, u=44 (pixels par unité), points:[{n,x,y,c}], labels=true } */
EG.gridGeom = cfg => {
  const u = cfg.u || 44, pad = 34;
  const W = (cfg.xmax - cfg.xmin) * u + 2 * pad, H = (cfg.ymax - cfg.ymin) * u + 2 * pad;
  const X = x => pad + (x - cfg.xmin) * u, Y = y => pad + (cfg.ymax - y) * u;
  return { ...cfg, u, pad, W, H, X, Y };
};
EG.grid = cfg => {
  const g = EG.gridGeom(cfg);
  let s = `<svg class="eg-grid" viewBox="0 0 ${g.W} ${g.H}" role="img" aria-label="Repère orthonormé">`;
  for (let x = g.xmin; x <= g.xmax; x++) s += `<line x1="${g.X(x)}" y1="${g.Y(g.ymax)}" x2="${g.X(x)}" y2="${g.Y(g.ymin)}" stroke="currentColor" stroke-opacity=".16" stroke-width="1"/>`;
  for (let y = g.ymin; y <= g.ymax; y++) s += `<line x1="${g.X(g.xmin)}" y1="${g.Y(y)}" x2="${g.X(g.xmax)}" y2="${g.Y(y)}" stroke="currentColor" stroke-opacity=".16" stroke-width="1"/>`;
  if (g.ymin <= 0 && g.ymax >= 0) s += `<line x1="${g.X(g.xmin) - 6}" y1="${g.Y(0)}" x2="${g.X(g.xmax) + 14}" y2="${g.Y(0)}" stroke="currentColor" stroke-width="2.4"/><path d="M${g.X(g.xmax) + 18} ${g.Y(0)} l-11 -6 v12z" fill="currentColor"/><text x="${g.X(g.xmax) + 6}" y="${g.Y(0) - 10}" font-size="17" font-style="italic" font-weight="800" fill="currentColor">x</text>`;
  if (g.xmin <= 0 && g.xmax >= 0) s += `<line x1="${g.X(0)}" y1="${g.Y(g.ymin) + 6}" x2="${g.X(0)}" y2="${g.Y(g.ymax) - 14}" stroke="currentColor" stroke-width="2.4"/><path d="M${g.X(0)} ${g.Y(g.ymax) - 18} l-6 11 h12z" fill="currentColor"/><text x="${g.X(0) + 10}" y="${g.Y(g.ymax) - 6}" font-size="17" font-style="italic" font-weight="800" fill="currentColor">y</text>`;
  if (cfg.labels !== false) {
    for (let x = g.xmin; x <= g.xmax; x++) if (x !== 0) s += `<text x="${g.X(x)}" y="${g.Y(0) + 20}" text-anchor="middle" font-size="14" font-weight="700" fill="currentColor" opacity=".8">${fmt(x)}</text>`;
    for (let y = g.ymin; y <= g.ymax; y++) if (y !== 0) s += `<text x="${g.X(0) - 9}" y="${g.Y(y) + 5}" text-anchor="end" font-size="14" font-weight="700" fill="currentColor" opacity=".8">${fmt(y)}</text>`;
    s += `<text x="${g.X(0) - 8}" y="${g.Y(0) + 19}" text-anchor="end" font-size="14" font-weight="700" fill="currentColor" opacity=".8">0</text>`;
  }
  for (const p of (cfg.points || [])) s += EG.gridPoint(g, p);
  return s + '</svg>';
};
EG.gridPoint = (g, p, cls = '') => {
  const x = g.X(p.x), y = g.Y(p.y), c = p.c || 'var(--acc)';
  return `<g class="eg-pt ${cls}" data-n="${p.n}"><circle cx="${x}" cy="${y}" r="8" fill="${c}" stroke="var(--bg1,#000)" stroke-width="3"/><text x="${x + 11}" y="${y - 11}" font-size="20" font-weight="900" fill="${c}">${p.n}</text></g>`;
};

/* Angle : sommet au centre, premier côté vers la droite (tourné de rot°), ouverture deg° (sens anti-horaire).
   cfg = { deg, rot=0, r=150, size=340, names:['C','A','B'] (point du 1er côté, sommet, point du 2e côté),
           arc=true, label='45°' ou true, color } → SVG */
EG.angle = cfg => {
  const S = cfg.size || 340, cx = S / 2, cy = S / 2 + (cfg.dy || 0), r = cfg.r || 150, rot = cfg.rot || 0, d = cfg.deg;
  const P = a => [cx + r * Math.cos(a * Math.PI / 180), cy - r * Math.sin(a * Math.PI / 180)];
  const [x1, y1] = P(rot), [x2, y2] = P(rot + d);
  const ar = cfg.ar || 46, A = a => [cx + ar * Math.cos(a * Math.PI / 180), cy - ar * Math.sin(a * Math.PI / 180)];
  const [a1x, a1y] = A(rot), [a2x, a2y] = A(rot + d);
  const col = cfg.color || 'var(--acc)';
  let s = `<svg class="eg-angle" viewBox="0 0 ${S} ${S}" role="img" aria-label="Angle">`;
  if (cfg.arc !== false && d > 0) {
    if (Math.abs(d - 90) < 0.01 && cfg.square !== false) {
      const k = 22, u = [Math.cos(rot * Math.PI / 180), -Math.sin(rot * Math.PI / 180)], v = [Math.cos((rot + 90) * Math.PI / 180), -Math.sin((rot + 90) * Math.PI / 180)];
      s += `<path d="M${f(cx + k * u[0])} ${f(cy + k * u[1])} L${f(cx + k * (u[0] + v[0]))} ${f(cy + k * (u[1] + v[1]))} L${f(cx + k * v[0])} ${f(cy + k * v[1])}" fill="none" stroke="${col}" stroke-width="3"/>`;
    } else {
      s += `<path d="M${cx} ${cy} L${f(a1x)} ${f(a1y)} A${ar} ${ar} 0 ${d > 180 ? 1 : 0} 0 ${f(a2x)} ${f(a2y)} Z" fill="${col}" fill-opacity=".22" stroke="${col}" stroke-width="3"/>`;
    }
  }
  s += `<line x1="${cx}" y1="${cy}" x2="${f(x1)}" y2="${f(y1)}" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>`;
  s += `<line x1="${cx}" y1="${cy}" x2="${f(x2)}" y2="${f(y2)}" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>`;
  s += `<circle cx="${cx}" cy="${cy}" r="4.5" fill="currentColor"/>`;
  if (cfg.names) {
    const [n1, nv, n2] = cfg.names, o = 24;
    const L = (a, rr) => [cx + rr * Math.cos(a * Math.PI / 180), cy - rr * Math.sin(a * Math.PI / 180)];
    const [l1x, l1y] = L(rot, r + o), [l2x, l2y] = L(rot + d, r + o), [lvx, lvy] = L(rot + d / 2 + 180, 26);
    s += `<g font-size="22" font-weight="900" fill="currentColor" text-anchor="middle" dominant-baseline="middle"><text x="${f(l1x)}" y="${f(l1y)}">${n1}</text><text x="${f(l2x)}" y="${f(l2y)}">${n2}</text><text x="${f(lvx)}" y="${f(lvy)}">${nv}</text></g>`;
  }
  if (cfg.label) {
    const t = cfg.label === true ? d + '°' : cfg.label, lr = ar + 26;
    const [lx, ly] = [cx + lr * Math.cos((rot + d / 2) * Math.PI / 180), cy - lr * Math.sin((rot + d / 2) * Math.PI / 180)];
    s += `<text x="${f(lx)}" y="${f(ly)}" font-size="20" font-weight="900" fill="${col}" text-anchor="middle" dominant-baseline="middle">${t}</text>`;
  }
  return s + '</svg>';
};

/* Cinématiques (step.scene, cf. cinematic() dans engine.js) : outils pour dessiner une scène SVG 960×540.
   seg / arcQ ont pathLength=1 pour la classe .draw ; D(s) règle le délai --d d'une animation. */
const r1 = n => +(+n).toFixed(1);
const P2 = (cx, cy, r, a) => [r1(cx + r * Math.cos(a * Math.PI / 180)), r1(cy - r * Math.sin(a * Math.PI / 180))];
EG.cine = {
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
  nest: (svg, x, y, w, cls = '') => `<g class="${cls}">` + svg.replace(/^<svg viewBox="([^"]+)"[^>]*>/, (m, vb) => {
    const v = vb.split(' ').map(Number);
    return `<svg x="${x}" y="${y}" width="${w}" height="${r1(w * v[3] / v[2])}" viewBox="${vb}" overflow="visible">`;
  }) + '</g>',
  glow: (id, sd = 4) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${sd}" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>`,
  blur: (id, sd = 7) => `<filter id="${id}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="${sd}"/></filter>`,
};
})();
