/* Escape game FMTT « La Manufacture des automates » — style des escape games de maths 1re (moteur aventures).
   DA steampunk : laiton, cuivre, vapeur et étincelles. Guide : Bielle, l'oiselle mécanique.
   Notions : sécurité à la perceuse (EPI), noms et propriétés des métaux, outils (mesurer, assembler, transformer),
   engrenages / poulies / levier, symboles électriques, diagnostic d'un circuit.
   Code final : 3 8 5 1 7 6 */
(function(){
const { r1, SVG0, D, seg, path: pth, nest, glow, blur, rnd: RND } = window.EG.cine;
const BR = '#e8a33d', CU = '#d9653b', VG = '#3fb8a0', INK = '#f6ecd9', MUT = '#c4b69a', IRON = '#6b7178', DK = '#14100b',
  RED = '#e5484d', GN = '#57d38c', BRD = '#7a4a12';
const MF = `font-family="system-ui,'Segoe UI',sans-serif" font-weight="800"`;
const rnd = RND(1887);
const D2R = Math.PI / 180;
const pt = (r, a) => r1(r * Math.cos(a)) + ' ' + r1(r * Math.sin(a));

/* ---------- Dessins réutilisables ---------- */
/* Roue dentée de z dents, rayon primitif R, centrée en 0,0 ; une dent pointe vers l'angle 0 (à droite). */
function gearD(z, R) {
  const m = 2 * R / z, ra = R + m * .9, rf = R - m * 1.1, p = 2 * Math.PI / z; let d = '';
  for (let i = 0; i < z; i++) { const c = i * p; d += (i ? 'L' : 'M') + pt(rf, c - .3 * p) + 'L' + pt(ra, c - .14 * p) + 'L' + pt(ra, c + .14 * p) + 'L' + pt(rf, c + .3 * p) + 'A' + r1(rf) + ' ' + r1(rf) + ' 0 0 1 ' + pt(rf, c + .7 * p); }
  return d + 'Z';
}
const GEAR = (z, R, col, mark = true) => `<path d="${gearD(z, R)}" fill="${col}" stroke="#3a2614" stroke-width="${R > 40 ? 3 : 2}" stroke-linejoin="round"/>`
  + (R > 34 ? `<circle r="${r1(R * .62)}" fill="none" stroke="#3a2614" stroke-opacity=".35" stroke-width="3"/>` + [0, 1, 2, 3, 4].map(k => `<path d="M0 0L${pt(R * .62, (k * 72 + 36) * D2R)}" stroke="#3a2614" stroke-opacity=".35" stroke-width="${R > 60 ? 7 : 4}"/>`).join('') : '')
  + `<circle r="${r1(Math.max(5, R * .18))}" fill="#3a2614"/><circle r="${r1(Math.max(2, R * .08))}" fill="${INK}"/>`
  + (mark ? `<circle cx="${r1(R * .78)}" r="${r1(Math.max(3, R * .07))}" fill="${RED}" stroke="#3a2614" stroke-width="1.5"/>` : '');
/* Flèche courbe autour d'un centre : arc de a1 à a2 (degrés, sens horaire positif), pointe à a2 si dir = 1, à a1 si dir = −1 */
function arcArrow(R, a1, a2, dir, col, w = 5) {
  const A1 = a1 * D2R, A2 = a2 * D2R, big = (a2 - a1) > 180 ? 1 : 0;
  const a = dir > 0 ? A2 : A1, n = [Math.cos(a), Math.sin(a)], t = dir > 0 ? [-n[1], n[0]] : [n[1], -n[0]], P = [R * n[0], R * n[1]], h = w * 2.3;
  const q = (u, v) => r1(P[0] + n[0] * u + t[0] * v) + ' ' + r1(P[1] + n[1] * u + t[1] * v);
  return `<path d="M${pt(R, A1)}A${R} ${R} 0 ${big} 1 ${pt(R, A2)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="M${q(0, h)}L${q(h * .75, -h * .2)}L${q(-h * .75, -h * .2)}Z" fill="${col}"/>`;
}
function pulley(r) {
  let s = `<circle r="${r}" fill="#a9b1b8" stroke="#495057" stroke-width="3"/><circle r="${r1(r * .66)}" fill="#dde2e6" stroke="#495057" stroke-width="2"/>`;
  for (let k = 0; k < 3; k++) s += `<path d="M0 0L${pt(r * .66, k * 120 * D2R)}" stroke="#495057" stroke-width="3"/>`;
  return s + `<circle r="${r1(Math.max(3, r * .18))}" fill="#495057"/>`;
}
/* Courroie croisée entre deux poulies */
function beltCrossed(c1, c2) {
  const dx = c2.x - c1.x, dy = c2.y - c1.y, d = Math.hypot(dx, dy), b = Math.atan2(dy, dx), g = Math.acos((c1.r + c2.r) / d);
  const P = (c, a) => r1(c.x + c.r * Math.cos(a)) + ' ' + r1(c.y + c.r * Math.sin(a));
  return `M${P(c1, b - g)}L${P(c2, b - g + Math.PI)}A${c2.r} ${c2.r} 0 1 0 ${P(c2, b + g + Math.PI)}L${P(c1, b + g)}A${c1.r} ${c1.r} 0 1 1 ${P(c1, b - g)}Z`;
}

/* ---------- Le guide : Bielle, l'oiselle mécanique ---------- */
const BIELLE = `<svg viewBox="0 0 120 120">
  <defs><radialGradient id="bl-b" cx="40%" cy="32%" r="72%"><stop offset="0" stop-color="#ffe6a8"/><stop offset=".6" stop-color="#e8a33d"/><stop offset="1" stop-color="#9a5f17"/></radialGradient>
  <radialGradient id="bl-e" cx="40%" cy="35%" r="65%"><stop offset="0" stop-color="#e2fff8"/><stop offset="1" stop-color="#3fb8a0"/></radialGradient></defs>
  <g transform="translate(94 74)"><rect x="0" y="-3" width="10" height="6" fill="#9a5f17"/><path d="M10 -9 a6 6 0 1 1 0 9 a6 6 0 1 1 0 9" fill="none" stroke="#c98a2e" stroke-width="4" stroke-linecap="round"/></g>
  <path d="M48 104 v9 M43 113 h11 M72 104 v9 M67 113 h11" stroke="#9a5f17" stroke-width="4" stroke-linecap="round"/>
  <path d="M28 68 q-16 12 -8 32 q11 -4 15 -17z" fill="#d9653b" stroke="#7a3a1a" stroke-width="2"/>
  <path d="M92 68 q16 12 8 32 q-11 -4 -15 -17z" fill="#d9653b" stroke="#7a3a1a" stroke-width="2"/>
  <ellipse cx="60" cy="80" rx="33" ry="28" fill="url(#bl-b)" stroke="#7a4a12" stroke-width="2.5"/>
  <path d="M40 76 q20 13 40 0 M45 88 q15 9 30 0" fill="none" stroke="#7a4a12" stroke-opacity=".45" stroke-width="2.5"/>
  <path d="M39 22 l7 12 M81 22 l-7 12" stroke="#7a4a12" stroke-width="5" stroke-linecap="round"/>
  <circle cx="60" cy="42" r="27" fill="url(#bl-b)" stroke="#7a4a12" stroke-width="2.5"/>
  <path d="M47 41 H73" stroke="#5a3510" stroke-width="5"/>
  <circle cx="46" cy="41" r="12" fill="#2a1a0a" stroke="#d9653b" stroke-width="4"/><circle cx="74" cy="41" r="12" fill="#2a1a0a" stroke="#d9653b" stroke-width="4"/>
  <ellipse cx="46" cy="41" rx="7" ry="7" fill="url(#bl-e)"><animate attributeName="ry" values="7;7;1;7;7" keyTimes="0;.45;.5;.55;1" dur="4.4s" repeatCount="indefinite"/></ellipse>
  <ellipse cx="74" cy="41" rx="7" ry="7" fill="url(#bl-e)"><animate attributeName="ry" values="7;7;1;7;7" keyTimes="0;.45;.5;.55;1" dur="4.4s" repeatCount="indefinite"/></ellipse>
  <circle cx="43" cy="38" r="2" fill="#fff"/><circle cx="71" cy="38" r="2" fill="#fff"/>
  <path d="M55 54 L65 54 L60 63Z" fill="#d9653b" stroke="#7a3a1a" stroke-width="1.5" stroke-linejoin="round"/>
  <g fill="#7a4a12"><circle cx="60" cy="18" r="2"/><circle cx="37" cy="57" r="1.8"/><circle cx="83" cy="57" r="1.8"/><circle cx="60" cy="100" r="1.8"/></g></svg>`;

/* ---------- Écran titre ---------- */
const ART = `<svg viewBox="0 0 560 230" fill="none">
  <defs><linearGradient id="mt-cu" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8a3a1a"/><stop offset=".45" stop-color="#e08a5c"/><stop offset="1" stop-color="#8a3a1a"/></linearGradient>
  <radialGradient id="mt-st" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
  <g transform="translate(120 120)"><g><animateTransform attributeName="transform" type="rotate" from="2.5" to="362.5" dur="16s" repeatCount="indefinite"/>${GEAR(16, 70, BR)}</g></g>
  <g transform="translate(223 168)"><g><animateTransform attributeName="transform" type="rotate" from="7" to="-353" dur="10s" repeatCount="indefinite"/>${GEAR(10, 44, CU)}</g></g>
  <g transform="translate(46 40)"><g><animateTransform attributeName="transform" type="rotate" from="0" to="-360" dur="9s" repeatCount="indefinite"/>${GEAR(8, 26, VG, false)}</g></g>
  <rect x="300" y="70" width="150" height="140" rx="40" fill="url(#mt-cu)" stroke="#5a2410" stroke-width="4"/>
  <path d="M300 104 H450 M300 176 H450" stroke="#5a2410" stroke-width="5"/>
  <g fill="#ffd18a">${[316, 340, 364, 388, 412, 436].map(x => `<circle cx="${x}" cy="104" r="3"/><circle cx="${x}" cy="176" r="3"/>`).join('')}</g>
  <rect x="352" y="24" width="26" height="48" fill="#5b6168" stroke="#2a2d30" stroke-width="3"/><rect x="346" y="18" width="38" height="10" rx="3" fill="#3a3f44"/>
  <circle cx="365" cy="12" r="16" fill="url(#mt-st)"><animate attributeName="cy" values="12;-20" dur="2.4s" repeatCount="indefinite"/><animate attributeName="r" values="12;28" dur="2.4s" repeatCount="indefinite"/><animate attributeName="opacity" values="1;0" dur="2.4s" repeatCount="indefinite"/></circle>
  <circle cx="375" cy="140" r="26" fill="#f6ecd9" stroke="#3a2614" stroke-width="5"/>
  <path d="M375 140 L392 128" stroke="${RED}" stroke-width="4" stroke-linecap="round"><animateTransform attributeName="transform" type="rotate" values="-40 375 140;20 375 140;-10 375 140;30 375 140" dur="3s" repeatCount="indefinite"/></path>
  <circle cx="375" cy="140" r="4" fill="#3a2614"/>
  <path d="M450 150 H500 V214" stroke="${CU}" stroke-width="14"/><circle cx="500" cy="150" r="14" fill="${BR}" stroke="#3a2614" stroke-width="3"/>
  ${nest(BIELLE, 452, 20, 96)}
</svg>`;
const DECOR = `<svg style="right:-170px;bottom:-170px;width:520px;opacity:.13" viewBox="-110 -110 220 220"><g>${GEAR(20, 92, BR, false)}<animateTransform attributeName="transform" type="rotate" from="0" to="360" dur="60s" repeatCount="indefinite"/></g></svg>
<svg style="left:-90px;top:14%;width:240px;opacity:.11" viewBox="-60 -60 120 120"><g>${GEAR(12, 48, CU, false)}<animateTransform attributeName="transform" type="rotate" from="0" to="-360" dur="40s" repeatCount="indefinite"/></g></svg>`;

/* ---------- Cinématiques (960 × 540) ---------- */
const T = (x, y, s, size = 40, col = INK, extra = '') => `<text x="${x}" y="${y}" class="tx" font-size="${size}" fill="${col}" text-anchor="middle" ${extra}>${s}</text>`;
const N = (x, y, s, size = 28, col = INK, extra = '') => `<text x="${x}" y="${y}" ${MF} font-size="${size}" fill="${col}" text-anchor="middle" ${extra}>${s}</text>`;
const pill = (x, y, s, d, col, w = 150, size = 22) => `<g class="pop" ${D(d)}><rect x="${x - w / 2}" y="${y - 22}" width="${w}" height="44" rx="22" fill="${DK}" stroke="${col}" stroke-width="3"/>${N(x, y + 8, s, size, INK)}</g>`;
const steam = (p, x, y, r, d, sx = 0) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#efe9dd" filter="url(#${p}bl)" class="m-steam" style="--d:${d}s;--sx:${sx}px"/>`;
const WALL = p => `<defs><linearGradient id="${p}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f3330"/><stop offset="1" stop-color="#0c1312"/></linearGradient>
    <pattern id="${p}pl" width="160" height="110" patternUnits="userSpaceOnUse"><rect x="1.5" y="1.5" width="157" height="107" fill="none" stroke="${BR}" stroke-opacity=".09" stroke-width="3"/><g fill="${BR}" fill-opacity=".2"><circle cx="10" cy="10" r="3"/><circle cx="150" cy="10" r="3"/><circle cx="10" cy="100" r="3"/><circle cx="150" cy="100" r="3"/></g></pattern>
    ${glow(p + 'gl')}${blur(p + 'bl')}</defs>
  <rect width="960" height="540" fill="url(#${p}w)"/><rect width="960" height="440" fill="url(#${p}pl)"/>
  <rect y="440" width="960" height="100" fill="#0a0d0c"/><path d="M0 441 H960" stroke="${BR}" stroke-opacity=".35" stroke-width="3"/>
  <rect y="30" width="960" height="18" fill="#a4532c"/><rect y="32" width="960" height="5" fill="#e08a5c" opacity=".55"/>
  <g fill="${BR}" stroke="#3a2614" stroke-width="2">${[90, 330, 600, 870].map(x => `<rect x="${x - 9}" y="24" width="18" height="30" rx="3"/>`).join('')}</g>`;
const sparks = (x, y, n, d0, col = '#ffd27a') => Array.from({ length: n }, (_, i) => {
  const a = (-160 + rnd() * 140) * D2R, L = 40 + rnd() * 70;
  return `<circle cx="${x}" cy="${y}" r="${r1(1.6 + rnd() * 2)}" fill="${col}" class="m-spk" style="--d:${r1(d0 + rnd() * .5)}s;--sx:${r1(Math.cos(a) * L)}px;--sy:${r1(Math.sin(a) * L)}px"/>`;
}).join('');
const check = (x, y, d) => `<g class="pop" ${D(d)}><circle cx="${x}" cy="${y}" r="17" fill="${GN}"/><path d="M${x - 8} ${y} l5 6 l11 -12" fill="none" stroke="${DK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></g>`;
const cross = (x, y, d) => `<g class="pop" ${D(d)}><circle cx="${x}" cy="${y}" r="17" fill="${RED}"/><path d="M${x - 7} ${y - 7} l14 14 M${x + 7} ${y - 7} l-14 14" stroke="#fff" stroke-width="4" stroke-linecap="round"/></g>`;

/* Atelier 1 — la perceuse à colonne démarre seule : on s'équipe… mais pas de gants près d'une machine qui tourne */
const SC0 = (() => {
  const p = 'm0', X = 290;
  const GOG = `<path d="M-36 -6 Q-36 -20 -20 -20 H-6 Q0 -20 0 -12 Q0 -20 6 -20 H20 Q36 -20 36 -6 V2 Q36 16 20 16 H10 Q2 16 0 6 Q-2 16 -10 16 H-20 Q-36 16 -36 2Z" fill="${VG}" fill-opacity=".45" stroke="${BR}" stroke-width="4" stroke-linejoin="round"/><path d="M-36 -4 H-48 M36 -4 H48" stroke="${BR}" stroke-width="4" stroke-linecap="round"/><path d="M-27 -11 h9 M9 -11 h9" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".7"/>`;
  const HAIR = `<path d="M14 -16 Q36 -12 32 18 Q28 32 20 38 Q24 16 12 -2Z" fill="#6b3d1e"/><circle cx="-4" cy="-2" r="23" fill="#f1c9a0"/><path d="M-27 -6 Q-26 -32 -2 -30 Q20 -30 22 -8 Q8 -20 -10 -18 Q-21 -16 -27 -6Z" fill="#6b3d1e"/><rect x="13" y="-13" width="12" height="8" rx="2" fill="${RED}" transform="rotate(35 19 -9)"/><circle cx="-12" cy="0" r="2.6" fill="${DK}"/><circle cx="3" cy="0" r="2.6" fill="${DK}"/><path d="M-10 9 q5 4 10 0" stroke="${DK}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`;
  const COAT = `<path d="M-14 -34 L-34 -26 L-44 8 L-32 12 L-26 -6 L-26 36 H26 V-6 L32 12 L44 8 L34 -26 L14 -34 Q0 -22 -14 -34Z" fill="#dfe6ea" stroke="#8a9199" stroke-width="3" stroke-linejoin="round"/><path d="M0 -26 V36" stroke="#8a9199" stroke-width="2"/><g fill="#8a9199"><circle cx="5" cy="-10" r="2.6"/><circle cx="5" cy="5" r="2.6"/><circle cx="5" cy="20" r="2.6"/></g>`;
  const GLOVE = `<path d="M-16 36 V2 L-27 -8 Q-31 -15 -24 -19 L-14 -11 V-30 Q-14 -36 -8 -36 Q-2 -36 -2 -30 V-18 V-38 Q-2 -44 4 -44 Q10 -44 10 -38 V-18 V-34 Q10 -40 16 -40 Q22 -40 22 -34 V-14 V-26 Q22 -32 27 -32 Q32 -32 32 -26 V10 Q32 26 22 36Z" fill="#e0b25c" stroke="#8a5a1a" stroke-width="3" stroke-linejoin="round"/>`;
  const items = [[530, GOG, 'lunettes|', 2.0, 1], [650, HAIR, 'cheveux|attachés', 2.35, 1], [770, COAT, 'blouse|fermée', 2.7, 1], [890, GLOVE, 'gants|', 3.1, 0]];
  return { dur: 5800, title: 4400, sfx: [[250, 'tick'], [800, 'rumble'], [1100, 'fire'], [1500, 'bad'], [2050, 'ping'], [2400, 'ping'], [2750, 'ping'], [3150, 'tick'], [3450, 'bad']], svg: `${SVG0}${WALL(p)}
  ${steam(p, 90, 52, 16, .4, -20)}${steam(p, 600, 52, 14, 1.3, 25)}
  <g class="m-shk" ${D(.8)}>
    <rect x="${X - 140}" y="410" width="230" height="30" rx="6" fill="${IRON}" stroke="#3a3f44" stroke-width="3"/>
    <rect x="${X - 112}" y="150" width="26" height="262" fill="#4c5258" stroke="#3a3f44" stroke-width="3"/>
    <rect x="${X - 112}" y="318" width="170" height="16" rx="4" fill="#4c5258" stroke="#3a3f44" stroke-width="3"/>
    <rect x="${X - 42}" y="296" width="78" height="22" rx="3" fill="${CU}" stroke="#5a2410" stroke-width="3"/><rect x="${X - 30}" y="289" width="56" height="7" fill="#c9d1d6"/>
    <rect x="${X - 130}" y="110" width="180" height="84" rx="16" fill="${IRON}" stroke="#3a3f44" stroke-width="3"/>
    <rect x="${X - 120}" y="78" width="60" height="44" rx="10" fill="#4c5258" stroke="#3a3f44" stroke-width="3"/>
    <g stroke="#3a3f44" stroke-width="6" stroke-linecap="round"><path d="M${X + 40} 150 l34 -26 M${X + 40} 150 l40 14 M${X + 40} 150 l6 38"/></g><g fill="${RED}"><circle cx="${X + 74}" cy="124" r="6"/><circle cx="${X + 80}" cy="164" r="6"/><circle cx="${X + 46}" cy="188" r="6"/></g>
    <g class="m-buzz" ${D(.8)}><rect x="${X - 14}" y="194" width="28" height="34" rx="4" fill="#8a9199" stroke="#3a3f44" stroke-width="3"/><rect x="${X - 4}" y="228" width="8" height="58" fill="#c9d1d6"/>
      <path d="M${X - 4} 238 l8 8 M${X - 4} 254 l8 8 M${X - 4} 270 l8 8" stroke="#6b7178" stroke-width="2"/></g>
    <g class="fadein" ${D(.8)}><g fill="none" stroke="${BR}" stroke-width="3" stroke-linecap="round" opacity=".8"><path d="M${X - 26} 204 q-8 8 0 16 M${X + 26} 204 q8 8 0 16"/></g></g>
    ${sparks(X, 288, 14, 1.0)}
  </g>
  <g class="pop" ${D(1.45)}><rect x="465" y="78" width="440" height="78" rx="10" fill="#ffd43b" stroke="${DK}" stroke-width="4"/>
    <rect x="477" y="90" width="416" height="54" rx="6" fill="${DK}"/><g class="m-blk" style="--d:1.6s;--dd:.7s">${T(685, 128, 'MACHINE EN ROTATION', 27, '#ffd43b')}</g></g>
  <rect x="470" y="222" width="440" height="10" rx="5" fill="#5a3a1e"/>
  ${items.map(([x, ic, lab, d]) => `<g class="pop" ${D(d)}><path d="M${x} 232 v14" stroke="#5a3a1e" stroke-width="4"/><g transform="translate(${x} 292)">${ic}</g>${lab.split('|').map((l, j) => N(x, 366 + j * 22, l, 18, MUT)).join('')}</g>`).join('')}
  ${items.map(([x, , , d, ok]) => ok ? check(x + 34, 252, r1(d + .25)) : cross(x + 34, 252, r1(d + .3))).join('')}
  <g stroke="${RED}" stroke-width="7" stroke-linecap="round">${seg(855, 255, 925, 330, `class="draw" style="--d:3.4s;--dd:.25s"`)}${seg(925, 255, 855, 330, `class="draw" style="--d:3.55s;--dd:.25s"`)}</g>
  <g class="pop" ${D(.4)}>${nest(BIELLE, 26, 300, 96, 'm-hov')}</g>
  <rect width="960" height="540" fill="${RED}" class="m-red" ${D(1.5)}/>
</svg>` };
})();

/* Atelier 2 — la réserve : un aimant descend… et n'attrape que le fer et l'acier. Les étiquettes sont tombées */
const SC1 = (() => {
  const p = 'm1';
  const ING = (col, hi) => `<path d="M-30 12 L-22 -12 H22 L30 12Z" fill="${col}" stroke="#00000066" stroke-width="2.5" stroke-linejoin="round"/><path d="M-19 -6 H14" stroke="${hi}" stroke-opacity=".7" stroke-width="3" stroke-linecap="round"/>`;
  /* [couleur, reflet, x, y, aimanté] */
  const L = [[CU, '#ffb28a', 180, 238, 0], ['#c9d1d6', '#ffffff', 300, 238, 0], ['#7b8188', '#b9c0c6', 420, 238, 1], ['#e3bf4a', '#fff0b0', 540, 238, 0], ['#a3b6bf', '#e4f0f5', 240, 378, 0], ['#8d949b', '#cfd5da', 400, 378, 1]];
  const MX = 760, MY = 140, MAG = `<g transform="translate(${MX} ${MY})"><path d="M-46 -36 V8 a46 46 0 0 0 92 0 V-36 H22 V8 a22 22 0 0 1 -44 0 V-36Z" fill="${RED}" stroke="#7a1d20" stroke-width="3" transform="rotate(180)"/>
    <rect x="-46" y="26" width="24" height="16" fill="#c9d1d6" stroke="#495057" stroke-width="2"/><rect x="22" y="26" width="24" height="16" fill="#c9d1d6" stroke="#495057" stroke-width="2"/><path d="M0 -54 V-200" stroke="#3a3f44" stroke-width="6"/></g>`;
  let k = 0;
  return { dur: 5600, title: 4300, sfx: [[300, 'tick'], [900, 'rise'], [1700, 'chime'], [2050, 'ping'], [2300, 'ping'], [3000, 'tick'], [3200, 'tick'], [3400, 'tick'], [3600, 'tick']], svg: `${SVG0}${WALL(p)}
  <g fill="#5a3a1e" stroke="#3a2614" stroke-width="3"><rect x="110" y="120" width="16" height="320"/><rect x="594" y="120" width="16" height="320"/><rect x="104" y="250" width="512" height="16" rx="3"/><rect x="104" y="390" width="512" height="16" rx="3"/></g>
  ${T(360, 170, 'RÉSERVE DES MÉTAUX', 26, BR, 'letter-spacing="2" opacity=".85"')}
  ${L.map(([c, hi, x, y, mag]) => mag
    ? `<g class="m-fly" style="--d:${r1(2 + (k++) * .25)}s;--dd:.45s;--fx:${x - (MX + (k === 1 ? -34 : 34))}px;--fy:${y - (MY + 62)}px"><g transform="translate(${MX + (k === 1 ? -34 : 34)} ${MY + 62}) scale(.8)">${ING(c, hi)}</g></g>`
    : `<g transform="translate(${x} ${y})"><g class="wob" ${D(r1(2 + rnd() * .3))}>${ING(c, hi)}</g></g>`).join('')}
  <g class="mv" style="--d:.9s;--dd:.9s;--fy:-260px">${MAG}
    <g fill="none" stroke="${VG}" stroke-width="3" stroke-dasharray="6 7" opacity=".9">${pth(`M${MX - 34} ${MY + 44} q34 40 68 0`, `class="draw" style="--d:1.7s;--dd:.4s"`)}${pth(`M${MX - 34} ${MY + 44} q34 70 68 0`, `class="draw" style="--d:1.8s;--dd:.4s"`)}</g></g>
  ${L.filter(l => !l[4]).map(([, , x, y], i) => `<g class="pop" ${D(r1(3 + i * .2))}><circle cx="${x}" cy="${y - 44}" r="17" fill="${DK}" stroke="${BR}" stroke-width="3"/>${N(x, y - 36, '?', 22, BR)}</g>`).join('')}
  <g class="pop" ${D(.4)}>${nest(BIELLE, 832, 318, 96, 'm-hov')}</g>
</svg>` };
})();

/* Atelier 3 — le panneau à outils se décroche : les outils tombent, leurs silhouettes restent, et les 3 zones s'allument */
const SC2 = (() => {
  const p = 'm2';
  const RULER = `<rect x="-62" y="-9" width="124" height="18" rx="3" fill="#c9d1d6" stroke="#495057" stroke-width="2.5"/>${Array.from({ length: 12 }, (_, i) => `<path d="M${-56 + i * 10} -9 v${i % 5 ? 6 : 10}" stroke="#495057" stroke-width="1.8"/>`).join('')}`;
  const SQUARE = `<path d="M-40 -40 H-24 V24 H40 V40 H-40Z" fill="#c9d1d6" stroke="#495057" stroke-width="2.5" stroke-linejoin="round"/><path d="M-40 -40 H-24 V-10 H-40Z" fill="#5a3a1e"/>`;
  const SCREW = `<rect x="-58" y="-11" width="46" height="22" rx="9" fill="${RED}" stroke="#7a1d20" stroke-width="2.5"/><rect x="-12" y="-4" width="58" height="8" fill="#c9d1d6" stroke="#495057" stroke-width="2"/><path d="M46 -4 L56 0 L46 4Z" fill="#495057"/>`;
  const WRENCH = `<path d="M-50 -7 H24 A18 18 0 1 1 30 9 H-50 A8 8 0 0 1 -50 -7Z" fill="#a9b1b8" stroke="#495057" stroke-width="2.5" stroke-linejoin="round"/><path d="M38 -10 L50 -2 L44 8 L34 2Z" fill="#1f3330"/>`;
  const SAW = `<path d="M-60 12 V-22 H50 V12" fill="none" stroke="${BR}" stroke-width="7" stroke-linejoin="round"/><path d="M-60 10 H50" stroke="#c9d1d6" stroke-width="5"/><path d="M-56 13 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5 l4 5 l4 -5" fill="none" stroke="#c9d1d6" stroke-width="2"/><rect x="50" y="-26" width="18" height="44" rx="7" fill="${CU}" stroke="#5a2410" stroke-width="2.5"/>`;
  const FILE = `<path d="M-44 -8 H36 L44 0 L36 8 H-44Z" fill="#8a9199" stroke="#495057" stroke-width="2.5" stroke-linejoin="round"/>${Array.from({ length: 9 }, (_, i) => `<path d="M${-38 + i * 8} -6 l5 12" stroke="#495057" stroke-width="1.6"/>`).join('')}<rect x="-74" y="-7" width="30" height="14" rx="6" fill="#5a3a1e"/>`;
  const Z = [[170, 380, VG, 'MESURER', 2.6], [390, 590, BR, 'ASSEMBLER', 2.85], [610, 790, CU, 'TRANSFORMER', 3.1]];
  /* [dessin, x, y, déplacement x, rotation à l'arrivée] */
  const TOOLS = [[RULER, 275, 160, -60, -14], [SQUARE, 275, 285, 30, 22], [SCREW, 490, 160, -20, 40], [WRENCH, 490, 285, 50, -30], [SAW, 700, 160, 40, 12], [FILE, 700, 285, -30, -40]];
  return { dur: 5600, title: 4300, sfx: [[300, 'tick'], [1100, 'rumble'], [1500, 'stone'], [1650, 'stone'], [1800, 'stone'], [2650, 'ping'], [2900, 'ping'], [3150, 'ping']], svg: `${SVG0}${WALL(p)}
  <defs><pattern id="${p}h" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="2.6" fill="#1c130b"/></pattern></defs>
  <g class="m-shk" ${D(1.1)}><rect x="150" y="78" width="660" height="300" rx="10" fill="#6b4524" stroke="#3a2614" stroke-width="5"/><rect x="150" y="78" width="660" height="300" rx="10" fill="url(#${p}h)"/>
    ${Z.map(([x1, x2, c, , d]) => `<rect x="${x1}" y="92" width="${x2 - x1}" height="272" rx="12" pathLength="1" fill="none" stroke="${c}" stroke-width="5" class="draw" style="--d:${r1(d - .3)}s;--dd:.5s"/>`).join('')}
    ${TOOLS.map(([sv, x, y]) => `<g transform="translate(${x} ${y})" fill="none" opacity=".55" class="fadein" ${D(1.6)}>${sv.replace(/fill="[^"]*"/g, 'fill="#3a2614"').replace(/stroke="[^"]*"/g, 'stroke="#3a2614"')}</g>`).join('')}
  </g>
  ${TOOLS.map(([sv, x, y, tx, tr], i) => `<g class="m-drop" style="--d:${r1(1.35 + i * .09)}s;--dd:.55s;--tx:${tx}px;--ty:${r1(418 - y + (i % 2) * 12)}px;--tr:${tr}deg"><g transform="translate(${x} ${y})">${sv}</g></g>`).join('')}
  ${Z.map(([x1, x2, c, lab, d]) => `<g class="pop" ${D(d)}><rect x="${(x1 + x2) / 2 - 96}" y="100" width="192" height="40" rx="20" fill="${DK}" stroke="${c}" stroke-width="3"/>${T((x1 + x2) / 2, 128, lab, 20, c, 'letter-spacing="1"')}</g>`).join('')}
  <g class="pop" ${D(.4)}>${nest(BIELLE, 840, 150, 96, 'm-hov')}</g>
</svg>` };
})();

/* Salle des machines — deux roues dentées : sens contraire, et la petite (12 dents) tourne 2 fois plus vite que la grande (24 dents) */
const SC3 = (() => {
  const p = 'm3', AX = 300, AY = 272, RA = 112, RB = 56, BX = AX + RA + RB;
  return { dur: 6000, title: 4700, sfx: [[300, 'rumble'], [700, 'tick'], [1100, 'tick'], [1500, 'tick'], [1800, 'chime'], [2900, 'ping'], [3500, 'good']], svg: `${SVG0}${WALL(p)}
  <g opacity=".25"><g transform="translate(860 150)"><g class="m-rot" style="--sp:14s">${GEAR(14, 70, '#3a5a54', false)}</g></g><g transform="translate(90 120)"><g class="m-rot ccw" style="--sp:10s">${GEAR(10, 50, '#3a5a54', false)}</g></g></g>
  <g class="fadein" ${D(.2)}><rect x="${AX - 8}" y="${AY}" width="16" height="170" fill="#3a3f44"/><rect x="${BX - 8}" y="${AY}" width="16" height="170" fill="#3a3f44"/></g>
  <g transform="translate(${AX} ${AY})"><g class="m-rot" style="--sp:8s">${GEAR(24, RA, BR)}</g></g>
  <g transform="translate(${BX} ${AY}) rotate(15)"><g class="m-rot ccw" style="--sp:4s">${GEAR(12, RB, CU)}</g></g>
  <g transform="translate(${AX} ${AY})"><g class="pop" ${D(1.6)}>${arcArrow(RA + 26, -150, -40, 1, GN, 7)}</g></g>
  <g transform="translate(${BX} ${AY})"><g class="pop" ${D(1.9)}>${arcArrow(RB + 24, -150, -40, -1, '#ff9f5a', 7)}</g></g>
  <g class="pop" ${D(2.3)}><circle cx="${AX}" cy="${AY}" r="40" fill="${DK}" opacity=".85"/>${N(AX, AY - 4, '24', 26, BR)}${N(AX, AY + 18, 'dents', 15, BR)}</g>
  <g class="pop" ${D(2.5)}><circle cx="${BX}" cy="${AY}" r="30" fill="${DK}" opacity=".85"/>${N(BX, AY - 2, '12', 22, '#ff9f5a')}${N(BX, AY + 16, 'dents', 12, '#ff9f5a')}</g>
  <g class="pop" ${D(2.9)}><rect x="630" y="236" width="300" height="104" rx="16" fill="${DK}" stroke="${BR}" stroke-width="3"/>
    ${N(780, 278, 'grande : 1 tour', 24, BR)}${N(780, 318, 'petite : 2 tours', 24, '#ff9f5a')}</g>
  <g class="pop" ${D(3.4)}>${N(780, 380, 'sens contraire !', 24, GN)}</g>
  ${steam(p, 600, 52, 16, .6, 20)}${steam(p, 330, 52, 12, 1.6, -15)}
  <g class="pop" ${D(.5)}>${nest(BIELLE, 690, 90, 92, 'm-hov')}</g>
</svg>` };
})();

/* Poste électrique — le schéma se dessine, l'interrupteur se ferme, la lampe brille… puis tout s'éteint : les étiquettes ont fondu */
const SC4 = (() => {
  const p = 'm4', L = 320, R = 640, TOP = 150, BOT = 350, MY = 250, CX = 480, BG = '#101a18';
  return { dur: 5800, title: 4500, sfx: [[300, 'tick'], [1000, 'click'], [1200, 'click'], [1400, 'click'], [1600, 'click'], [2050, 'click'], [2150, 'rise'], [3250, 'bad'], [3500, 'tick'], [3700, 'tick']], svg: `${SVG0}${WALL(p)}
  <rect x="236" y="84" width="488" height="332" rx="18" fill="${BR}" stroke="#3a2614" stroke-width="4"/><rect x="250" y="98" width="460" height="304" rx="10" fill="${BG}"/>
  <g fill="#3a2614">${[[244, 92], [716, 92], [244, 408], [716, 408]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5"/>`).join('')}</g>
  <g stroke="${INK}" stroke-width="5" fill="none" stroke-linejoin="round">${pth(`M${L} ${MY} V${TOP} H${R} V${BOT} H${L}Z`, `class="draw" style="--d:.3s;--dd:.9s"`)}</g>
  <g class="m-cur" ${D(2.1)}><path d="M${L} ${MY} V${TOP} H${R} V${BOT} H${L}Z" fill="none" stroke="#ffd43b" stroke-width="5" stroke-dasharray="8 22"/></g>
  <g class="pop" ${D(1)}><rect x="${L - 26}" y="${MY - 10}" width="52" height="22" fill="${BG}"/><path d="M${L - 26} ${MY - 8} H${L + 26}" stroke="${INK}" stroke-width="4"/><path d="M${L - 13} ${MY + 9} H${L + 13}" stroke="${INK}" stroke-width="9"/></g>
  <g class="pop" ${D(1.2)}><circle cx="${CX}" cy="${TOP}" r="26" fill="${BG}" stroke="${INK}" stroke-width="5"/><path d="M${CX - 18} ${TOP - 18} l36 36 M${CX + 18} ${TOP - 18} l-36 36" stroke="${INK}" stroke-width="4"/></g>
  <circle cx="${CX}" cy="${TOP}" r="40" fill="#ffd43b" filter="url(#${p}gl)" class="m-lamp" ${D(2.1)}/>
  <g class="pop" ${D(1.4)}><rect x="${R - 14}" y="${MY - 24}" width="28" height="48" fill="${BG}"/><circle cx="${R}" cy="${MY - 22}" r="5" fill="${INK}"/><circle cx="${R}" cy="${MY + 22}" r="5" fill="${INK}"/>
    <g class="out" style="--o:2.05s"><path d="M${R} ${MY + 22} L${R + 26} ${MY - 18}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></g>
    <g class="fadein" style="--d:2.05s;--dd:.1s"><path d="M${R} ${MY + 22} L${R} ${MY - 22}" stroke="${INK}" stroke-width="5" stroke-linecap="round"/></g></g>
  <g class="pop" ${D(1.6)}><circle cx="${CX}" cy="${BOT}" r="26" fill="${BG}" stroke="${INK}" stroke-width="5"/>${N(CX, BOT + 10, 'M', 28, INK)}</g>
  <rect width="960" height="540" fill="#fff" class="m-flash" ${D(3.25)}/>
  ${sparks(R, MY, 10, 3.25, '#ffe066')}
  <g class="pop" ${D(3.45)}><rect x="${CX - 100}" y="${MY - 26}" width="200" height="52" rx="10" fill="#2a0a0c" stroke="${RED}" stroke-width="3"/><g class="m-blk" style="--d:3.5s;--dd:.6s">${T(CX, MY + 10, 'ÉTIQUETTES ?', 24, '#ff8a8e')}</g></g>
  <g class="pop" ${D(.4)}>${nest(BIELLE, 770, 300, 92, 'm-hov')}</g>
</svg>` };
})();

/* Banc d'essai — le courant part de la pile… et s'arrête : la lampe reste éteinte. La loupe cherche les pannes */
const SC5 = (() => {
  const p = 'm5';
  const WIRE = 'M330 250 H280 V140 H440 M520 140 H690 V230 M690 290 V380 H280 V300 H330';
  return { dur: 5800, title: 4500, sfx: [[300, 'tick'], [900, 'click'], [1500, 'tick'], [1800, 'tick'], [2100, 'tick'], [2700, 'bad'], [3100, 'rise'], [3700, 'ping']], svg: `${SVG0}${WALL(p)}
  <defs><pattern id="${p}wd" width="200" height="30" patternUnits="userSpaceOnUse"><path d="M0 12 q50 -8 100 0 t100 0 M0 26 q60 6 120 0 t80 0" fill="none" stroke="#4a2c14" stroke-width="2" opacity=".6"/></pattern></defs>
  <rect x="200" y="96" width="580" height="330" rx="14" fill="#7a4e28" stroke="#3a2614" stroke-width="5"/><rect x="200" y="96" width="580" height="330" rx="14" fill="url(#${p}wd)"/>
  <g stroke="${CU}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round">${pth(WIRE, `class="draw" style="--d:.5s;--dd:1s"`)}</g>
  <g class="m-cur" ${D(1.4)}><g class="out" style="--o:2.6s"><path d="M330 250 H280 V140 H440" fill="none" stroke="#ffd43b" stroke-width="5" stroke-dasharray="8 22"/></g></g>
  <g class="pop" ${D(.3)}><rect x="300" y="230" width="110" height="90" rx="8" fill="#2f3a40" stroke="#14191c" stroke-width="4"/><rect x="300" y="230" width="110" height="26" rx="8" fill="${GN}"/>${N(355, 300, '4,5 V', 24, INK)}
    <rect x="322" y="220" width="16" height="12" fill="#c9d1d6"/><rect x="372" y="220" width="16" height="12" fill="#c9d1d6"/></g>
  <g class="pop" ${D(.5)}><rect x="440" y="126" width="80" height="28" rx="6" fill="#3a3f44"/><circle cx="480" cy="114" r="24" fill="#f6ecd9" fill-opacity=".25" stroke="${INK}" stroke-width="3"/><path d="M470 122 q10 -18 20 0" fill="none" stroke="${INK}" stroke-width="2.5"/></g>
  <circle cx="480" cy="114" r="34" fill="#ffd43b" filter="url(#${p}gl)" class="m-lamp" style="--d:2.4s;animation-duration:.5s"/>
  <g class="pop" ${D(.7)}><rect x="666" y="230" width="48" height="60" rx="6" fill="#3a3f44"/><circle cx="690" cy="242" r="5" fill="#c9d1d6"/><circle cx="690" cy="280" r="5" fill="#c9d1d6"/><path d="M690 280 L712 246" stroke="#c9d1d6" stroke-width="5" stroke-linecap="round"/></g>
  <g class="m-scan" ${D(2.2)}><g transform="translate(360 330)"><circle r="40" fill="${VG}" fill-opacity=".18" stroke="${BR}" stroke-width="8"/><path d="M28 28 L62 62" stroke="${BR}" stroke-width="12" stroke-linecap="round"/></g></g>
  <g class="pop" ${D(3.2)}><rect x="372" y="184" width="300" height="40" rx="10" fill="${DK}" opacity=".85"/>${N(522, 212, 'La lampe reste éteinte…', 24, '#ff8a8e')}</g>
  ${pill(522, 352, '2 pannes à trouver', 3.7, RED, 260, 24)}
  <g class="pop" ${D(.4)}>${nest(BIELLE, 40, 120, 96, 'm-hov')}</g>
</svg>` };
})();

/* La vanne maîtresse — la chaudière tremble, l'aiguille entre dans le rouge : il ne manque que le code */
const SC6 = (() => {
  const p = 'm6', GX = 330, GY = 250, GR = 64;
  const P = (r, a) => [r1(GX + r * Math.sin(a * D2R)), r1(GY - r * Math.cos(a * D2R))];
  const arc = (a1, a2, col) => { const [x1, y1] = P(GR - 10, a1), [x2, y2] = P(GR - 10, a2); return `<path d="M${x1} ${y1} A${GR - 10} ${GR - 10} 0 0 1 ${x2} ${y2}" fill="none" stroke="${col}" stroke-width="12"/>`; };
  return { dur: 6000, title: 4700, sfx: [[300, 'rumble'], [900, 'fire'], [1400, 'tick'], [1700, 'tick'], [2000, 'tick'], [2400, 'bad'], [2900, 'rumble'], [3300, 'tick'], [3500, 'tick'], [3700, 'tick'], [3900, 'tick'], [4100, 'tick'], [4300, 'tick']], svg: `${SVG0}${WALL(p)}
  <defs><linearGradient id="${p}cu" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#7a3214"/><stop offset=".45" stop-color="#e08a5c"/><stop offset="1" stop-color="#7a3214"/></linearGradient></defs>
  <g class="m-shkl" ${D(2.4)}>
    <rect x="300" y="44" width="60" height="90" fill="#4c5258" stroke="#2a2d30" stroke-width="4"/>
    <rect x="170" y="120" width="320" height="310" rx="70" fill="url(#${p}cu)" stroke="#4a1c0a" stroke-width="5"/>
    <path d="M170 190 H490 M170 370 H490" stroke="#4a1c0a" stroke-width="6"/>
    <g fill="#ffd18a">${[195, 235, 275, 315, 355, 395, 435, 470].map(x => `<circle cx="${x}" cy="190" r="4"/><circle cx="${x}" cy="370" r="4"/>`).join('')}</g>
    <circle cx="${GX}" cy="${GY}" r="${GR + 10}" fill="${BR}" stroke="#3a2614" stroke-width="5"/><circle cx="${GX}" cy="${GY}" r="${GR}" fill="#f6ecd9"/>
    ${arc(-120, 20, GN)}${arc(20, 75, '#ffb020')}${arc(75, 120, RED)}
    <g class="m-needle" style="--d:.8s;--ox:${GX}px;--oy:${GY}px"><path d="M${GX} ${GY + 10} L${GX - 5} ${GY} L${GX} ${GY - GR + 14} L${GX + 5} ${GY}Z" fill="#3a2614"/></g><circle cx="${GX}" cy="${GY}" r="8" fill="#3a2614"/>
    ${N(GX, GY + 40, 'PRESSION', 14, '#3a2614')}
  </g>
  ${steam(p, 330, 40, 22, .3, -10)}${steam(p, 330, 40, 18, 1.1, 18)}${steam(p, 180, 190, 14, 2.6, -40)}${steam(p, 486, 370, 14, 2.9, 40)}${steam(p, 480, 190, 12, 3.2, 30)}
  <g transform="translate(720 190)"><g class="m-rot" style="--sp:9s"><circle r="88" fill="none" stroke="${BR}" stroke-width="16"/>${[0, 60, 120].map(a => `<path d="M${pt(80, a * D2R)}L${pt(80, (a + 180) * D2R)}" stroke="${BR}" stroke-width="10"/>`).join('')}<circle r="20" fill="${CU}" stroke="#3a2614" stroke-width="4"/>${[0, 1, 2, 3, 4, 5].map(k => `<circle cx="${pt(88, k * 60 * D2R).split(' ')[0]}" cy="${pt(88, k * 60 * D2R).split(' ')[1]}" r="9" fill="${CU}"/>`).join('')}</g></g>
  <path d="M490 300 H600 V250" stroke="${CU}" stroke-width="20" fill="none"/>
  <g class="pop" ${D(3.1)}><rect x="590" y="320" width="260" height="110" rx="14" fill="${DK}" stroke="${BR}" stroke-width="3"/>${T(720, 350, 'CODE DE LA VANNE', 16, BR, 'letter-spacing="1"')}</g>
  ${[0, 1, 2, 3, 4, 5].map(k => `<g class="pop" ${D(r1(3.3 + k * .2))}><rect x="${612 + k * 38}" y="366" width="30" height="44" rx="5" fill="#0c1312" stroke="${BR}" stroke-width="2"/>${N(627 + k * 38, 397, '?', 24, BR)}</g>`).join('')}
  <g class="m-blk" style="--d:2.4s;--dd:.5s"><circle cx="890" cy="130" r="16" fill="${RED}" filter="url(#${p}gl)"/></g>
  <rect width="960" height="540" fill="${RED}" class="m-red" ${D(2.5)}/>
  <g class="pop" ${D(.5)}>${nest(BIELLE, 40, 300, 96, 'm-hov')}</g>
</svg>` };
})();

const CINE_CSS = `
  .cine .m-rot{animation:mRot var(--sp,8s) linear infinite}.cine .m-rot.ccw{animation-direction:reverse}@keyframes mRot{to{transform:rotate(360deg)}}
  .cine .m-steam{transform-box:fill-box;transform-origin:50% 50%;opacity:0;animation:mSteam 2.4s ease-out var(--d,0s) infinite}
  @keyframes mSteam{0%{opacity:0;transform:none}20%{opacity:.65}100%{opacity:0;transform:translate(var(--sx,0px),-90px) scale(2.6)}}
  .cine .m-shk{animation:mShk .5s linear var(--d,0s) both}.cine .m-shkl{animation:mShk .4s linear var(--d,0s) infinite}
  @keyframes mShk{10%{transform:translate(-7px,4px)}25%{transform:translate(6px,-5px)}40%{transform:translate(-5px,-3px)}55%{transform:translate(4px,3px)}75%{transform:translate(-2px,2px)}100%{transform:none}}
  .cine .m-buzz{animation:mBuzz .08s linear var(--d,0s) infinite}@keyframes mBuzz{50%{transform:translateX(1.6px)}}
  .cine .m-blk{animation:mBlk var(--dd,1s) steps(2) var(--d,0s) infinite}@keyframes mBlk{to{opacity:.2}}
  .cine .m-hov{animation:mHov 1.6s ease-in-out infinite alternate}@keyframes mHov{to{transform:translateY(-9px)}}
  .cine .m-fly{animation:mFly var(--dd,.7s) cubic-bezier(.5,0,.3,1) var(--d,0s) both}@keyframes mFly{from{transform:translate(var(--fx),var(--fy))}}
  .cine .m-drop{transform-box:fill-box;transform-origin:50% 50%;animation:mDrop var(--dd,.6s) cubic-bezier(.55,0,1,.5) var(--d,0s) both}
  @keyframes mDrop{to{transform:translate(var(--tx,0px),var(--ty,0px)) rotate(var(--tr,0deg))}}
  .cine .m-spk{transform-box:fill-box;transform-origin:50% 50%;opacity:0;animation:mSpk .55s ease-out var(--d,0s) infinite}
  @keyframes mSpk{0%{opacity:1;transform:none}100%{opacity:0;transform:translate(var(--sx),var(--sy)) scale(.3)}}
  .cine .m-red{opacity:0;animation:mRed 1s ease-in-out var(--d,0s) infinite}@keyframes mRed{50%{opacity:.17}}
  .cine .m-flash{opacity:0;animation:mFlash .6s ease-out var(--d,0s) both}@keyframes mFlash{12%{opacity:.8}100%{opacity:0}}
  .cine .m-lamp{opacity:0;animation:mLamp 1.2s linear var(--d,0s) both}
  @keyframes mLamp{0%{opacity:0}8%{opacity:.95}55%{opacity:.95}62%{opacity:.15}68%{opacity:.9}76%{opacity:.05}82%{opacity:.6}90%,100%{opacity:0}}
  .cine .m-cur{opacity:0;animation:cnFade .2s ease var(--d,0s) both}.cine .m-cur path{animation:mCur .5s linear infinite}@keyframes mCur{from{stroke-dashoffset:30}to{stroke-dashoffset:0}}
  .cine .m-needle{transform-origin:var(--ox) var(--oy);animation:mNeedle 2.6s cubic-bezier(.4,0,.2,1) var(--d,0s) both}
  @keyframes mNeedle{0%{transform:rotate(-115deg)}70%{transform:rotate(92deg)}80%{transform:rotate(84deg)}90%{transform:rotate(98deg)}100%{transform:rotate(95deg)}}
  .cine .m-scan{opacity:0;animation:mScan 2.4s ease-in-out var(--d,0s) both}@keyframes mScan{0%{opacity:0;transform:none}10%{opacity:1}50%{transform:translate(180px,-150px)}100%{opacity:1;transform:translate(300px,-20px)}}`;

/* ---------- Figures des épreuves ---------- */
const FIG_GEARS3 = `<svg viewBox="0 0 280 154" style="max-width:420px" role="img" aria-label="Trois roues dentées A, B et C en ligne ; A tourne dans le sens des aiguilles d'une montre">
  <g transform="translate(66 82)">${GEAR(16, 40, BR)}</g>
  <g transform="translate(131 82) rotate(18)">${GEAR(10, 25, CU, false)}</g>
  <g transform="translate(196 82)">${GEAR(16, 40, VG)}</g>${[[66, 'A'], [131, 'B'], [196, 'C']].map(([x, l]) => `<text x="${x}" y="${x === 131 ? 132 : 148}" text-anchor="middle" ${MF} font-size="18" fill="${INK}">${l}</text>`).join('')}
  <g transform="translate(66 82)">${arcArrow(58, -150, -40, 1, GN, 5)}</g>
  <g transform="translate(196 82)"><circle cx="0" cy="-60" r="13" fill="${DK}" stroke="${INK}" stroke-width="2.5"/><text y="-54" text-anchor="middle" ${MF} font-size="17" fill="${INK}">?</text></g></svg>`;
const FIG_SPEED = `<svg viewBox="0 0 260 160" style="max-width:400px" role="img" aria-label="Roue menante de 36 dents qui entraîne une roue menée de 12 dents">
  <g transform="translate(86 82)">${GEAR(36, 58, BR)}</g><g transform="translate(163 82) rotate(15)">${GEAR(12, 19, CU, false)}</g>
  <text x="86" y="156" text-anchor="middle" ${MF} font-size="15" fill="${INK}">menante : 36 dents</text><text x="200" y="34" text-anchor="middle" ${MF} font-size="15" fill="${INK}">menée : 12 dents</text>
  <path d="M190 40 L170 62" stroke="${INK}" stroke-width="2.5"/></svg>`;
const FIG_BELT = (() => { const a = { x: 70, y: 76, r: 40 }, b = { x: 210, y: 76, r: 30 };
  return `<svg viewBox="0 0 280 150" style="max-width:420px" role="img" aria-label="Deux poulies reliées par une courroie croisée ; la poulie de gauche tourne dans le sens des aiguilles d'une montre">
  <path d="${beltCrossed(a, b)}" fill="none" stroke="#3a2614" stroke-width="6"/><path d="${beltCrossed(a, b)}" fill="none" stroke="${BR}" stroke-width="3"/>
  <g transform="translate(70 76)">${pulley(40)}${arcArrow(56, -150, -40, 1, GN, 5)}</g><g transform="translate(210 76)">${pulley(30)}<circle cy="-48" r="13" fill="${DK}" stroke="${INK}" stroke-width="2.5"/><text y="-42" text-anchor="middle" ${MF} font-size="17" fill="${INK}">?</text></g></svg>`; })();
const FIG_LEVER = `<svg viewBox="0 0 320 160" style="max-width:480px" role="img" aria-label="Un levier : une lourde caisse à gauche, la main pousse à droite ; trois positions possibles pour le point d'appui : A près de la caisse, B au milieu, C près de la main">
  <path d="M10 134 H310" stroke="${MUT}" stroke-width="4"/>
  ${[[100, 'A'], [160, 'B'], [236, 'C']].map(([x, l]) => `<path d="M${x - 15} 134 L${x} 98 L${x + 15} 134Z" fill="${BR}" fill-opacity=".25" stroke="${BR}" stroke-width="2.5" stroke-dasharray="5 4"/><text x="${x}" y="156" text-anchor="middle" ${MF} font-size="17" fill="${BR}">${l}</text>`).join('')}
  <rect x="20" y="88" width="280" height="10" rx="3" fill="#a06a35" stroke="#5a3a1e" stroke-width="2"/>
  <rect x="26" y="40" width="58" height="48" rx="4" fill="#7a4e28" stroke="#3a2614" stroke-width="3"/><path d="M26 64 H84 M55 40 V88" stroke="#3a2614" stroke-width="2"/>
  <text x="55" y="30" text-anchor="middle" ${MF} font-size="14" fill="${INK}">lourde caisse</text>
  <path d="M290 26 V74" stroke="${RED}" stroke-width="6"/><path d="M280 70 L290 86 L300 70Z" fill="${RED}"/><text x="262" y="22" text-anchor="middle" ${MF} font-size="14" fill="${INK}">effort</text></svg>`;

/* Symboles électriques (cartes à associer) */
const SYM = (inner, label) => `<svg viewBox="0 0 120 60" width="120" height="60" role="img" aria-label="${label}" style="color:${INK}"><g stroke="currentColor" stroke-width="3" fill="none" stroke-linecap="round">${inner}</g></svg>`;
const S_PILE = SYM('<path d="M0 30 H54 M66 30 H120"/><path d="M54 12 V48"/><path d="M66 21 V39" stroke-width="7"/>', 'symbole : un grand trait fin et un petit trait épais');
const S_LAMP = SYM('<path d="M0 30 H40 M80 30 H120"/><circle cx="60" cy="30" r="20"/><path d="M46 16 L74 44 M74 16 L46 44"/>', 'symbole : un cercle barré d\'une croix');
const S_OPEN = SYM('<path d="M0 30 H40 M80 30 H120"/><path d="M42 30 L76 10"/><circle cx="40" cy="30" r="3" fill="currentColor"/><circle cx="80" cy="30" r="3" fill="currentColor"/>', 'symbole : un trait levé entre deux points');
const S_CLOSED = SYM('<path d="M0 30 H120"/><circle cx="40" cy="30" r="3" fill="currentColor"/><circle cx="80" cy="30" r="3" fill="currentColor"/>', 'symbole : un trait continu entre deux points');
const S_MOTOR = `<svg viewBox="0 0 120 60" width="120" height="60" role="img" aria-label="symbole : un cercle avec la lettre M" style="color:${INK}"><g stroke="currentColor" stroke-width="3" fill="none"><path d="M0 30 H40 M80 30 H120"/><circle cx="60" cy="30" r="20"/></g><text x="60" y="38" text-anchor="middle" ${MF} font-size="22" fill="currentColor">M</text></svg>`;
const S_LED = SYM('<path d="M0 34 H44 M74 34 H120"/><path d="M44 20 L74 34 L44 48Z"/><path d="M74 20 V48"/><path d="M64 16 L76 5 M73 22 L85 11" stroke-width="2.5"/><path d="M70 5 H76 V11 M79 11 H85 V17" stroke-width="2.5"/>','symbole : un triangle contre un trait, avec deux petites flèches qui sortent');

/* Circuit en panne (hotspot) */
const CIRCUIT = `<svg viewBox="0 0 640 360" style="max-width:640px;width:100%;color:${INK}" role="img" aria-label="Schéma d'un circuit : une pile, une lampe, un interrupteur et des fils">
  <g stroke="currentColor" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round">
    <path d="M110 168 V70 H296 M344 70 H530 V158 M530 202 V290 H352 M300 290 H110 V186"/>
  </g>
  <g data-h="pile"><rect x="64" y="146" width="92" height="58" fill="transparent"/><g stroke="currentColor" fill="none" stroke-linecap="round"><path d="M86 168 H134" stroke-width="3.5"/><path d="M98 186 H122" stroke-width="8"/></g>
    <text x="72" y="160" ${MF} font-size="18" fill="currentColor">+</text><text x="72" y="200" ${MF} font-size="20" fill="currentColor">−</text></g>
  <g data-h="lampe"><rect x="286" y="36" width="68" height="68" fill="transparent"/><circle cx="320" cy="70" r="24" fill="none" stroke="currentColor" stroke-width="4"/><path d="M303 53 L337 87 M337 53 L303 87" stroke="currentColor" stroke-width="3.5"/></g>
  <g data-h="inter"><rect x="500" y="136" width="80" height="88" fill="transparent"/><circle cx="530" cy="158" r="5" fill="currentColor"/><circle cx="530" cy="202" r="5" fill="currentColor"/><path d="M530 202 L560 166" stroke="currentColor" stroke-width="4" stroke-linecap="round"/></g>
  <g data-h="fil"><rect x="282" y="262" width="92" height="56" fill="transparent"/><path d="M352 290 q-12 0 -16 -14 M300 290 q12 0 14 14" stroke="${CU}" stroke-width="4" fill="none" stroke-linecap="round"/></g>
  <g data-h="coin"><rect x="498" y="40" width="64" height="60" fill="transparent"/><path d="M510 70 H530 V90" stroke="currentColor" stroke-width="4" fill="none"/></g>
  <g font-family="system-ui,'Segoe UI',sans-serif" font-weight="800" font-size="15"><rect x="150" y="196" width="126" height="28" rx="14" fill="${GN}" fill-opacity=".18" stroke="${GN}" stroke-width="2"/><text x="213" y="215" text-anchor="middle" fill="${GN}">pile chargée ✓</text>
    <rect x="257" y="112" width="126" height="28" rx="14" fill="${GN}" fill-opacity=".18" stroke="${GN}" stroke-width="2"/><text x="320" y="131" text-anchor="middle" fill="${GN}">lampe testée ✓</text></g></svg>`;

const VID = window.EG.video('fmtt-manufacture');
window.GAME = {
  id: 'fmtt-manufacture',
  chapter: 1, chapterLabel: 'FMTT', level: '1re secondaire', brand: 'Escape game FMTT',
  title: 'La Manufacture des automates',
  subtitle: 'Sécurité, métaux, outils, mécanismes et électricité',
  duration: 15,
  portal: { tab: 'fmtt', order: 3, plus: 'Version soignée', film: 'cinematiques/fmtt-manufacture.html', topics: 'Sécurité · métaux · outils · mécanismes · électricité',
    blurb: 'Nouveau style « aventure » : cinématiques, chrono et Top 5. La chaudière de la Manufacture s\'emballe : 6 verrous à ouvrir avec Bielle, l\'oiselle mécanique.',
    thumb: `<rect x="-60" y="-45" width="120" height="90" fill="#16241f"/><g transform="translate(-18 6)">${GEAR(14, 30, BR)}</g><g transform="translate(27 -16) rotate(12)">${GEAR(9, 19, CU, false)}</g><circle cx="38" cy="-36" r="9" fill="#efe9dd" opacity=".5"/><circle cx="46" cy="-42" r="6" fill="#efe9dd" opacity=".35"/>` },
  pitch: 'La chaudière de la Manufacture s\'emballe et la pression monte ! Avec Bielle, l\'oiselle mécanique, traverse les ateliers, ouvre les 6 verrous et atteins la vanne maîtresse avant que tout explose.',
  theme: {
    name: 'steam', ambient: 'sparks', fonts: 'family=Rye', display: "'Rye', Georgia, serif",
    vars: { '--bg1': '#090e0d', '--bg2': '#1f3330', '--panel': 'rgba(22,28,26,.84)', '--ink': '#f6ecd9', '--muted': '#c4b69a', '--line': 'rgba(232,163,61,.2)',
      '--acc': '#e8a33d', '--acc-ink': '#1f1405', '--acc2': '#d9653b', '--amb': '#ffb347', '--amb2': '#ffe0a0', '--display': "'Rye', Georgia, serif" },
    art: ART, decor: DECOR,
  },
  css: `.t-steam .game-title{font-size:clamp(34px,6.4vw,76px);letter-spacing:.01em;color:#ffd99a;text-shadow:0 3px 0 #7a3a1a,0 8px 24px rgba(0,0,0,.5)}
    .t-steam .step-title{font-size:clamp(22px,3.1vw,32px)}
    .t-steam .intro-title,.t-steam .end-title{font-size:clamp(26px,4.2vw,46px)}
    .t-steam .panel{border:2px solid rgba(232,163,61,.32);box-shadow:var(--shadow),inset 0 0 0 5px rgba(232,163,61,.06)}
    .t-steam .chip{background:linear-gradient(180deg,#ffd27a,#c98a2e);color:#1f1405;border:1px solid #7a4a12}${CINE_CSS}`,
  hudIcon: `<svg viewBox="0 0 24 24"><path d="${gearD(10, 8.2)}" transform="translate(12 12)" fill="#e8a33d" stroke="#3a2614" stroke-width=".8"/><circle cx="12" cy="12" r="2.6" fill="#3a2614"/></svg>`,
  guide: { name: 'Bielle', svg: BIELLE },
  intro: {
    kicker: 'Alerte pression · Manufacture Engrenage',
    title: 'La chaudière s\'emballe !',
    lines: [
      'Bonjour {nom} ! Moi, c\'est Bielle, l\'oiselle mécanique de la Manufacture. Tic, tic… pardon, je suis un peu remontée !',
      'La grande chaudière s\'est emballée : la pression monte et toutes les portes des ateliers se sont verrouillées.',
      'Pour atteindre la vanne maîtresse, il faut ouvrir 6 verrous. Chacun te demande un savoir-faire d\'atelier, et chacun te donne un chiffre du code de la vanne.',
      'Tu as 15 minutes avant que l\'aiguille n\'atteigne le rouge. Chaque erreur et chaque indice coûtent des points. En avant, à toute vapeur !',
    ],
  },
  steps: [
    {
      title: 'Le vestiaire de sécurité', place: 'Atelier 1 · La perceuse à colonne', type: 'sort', code: 3, scene: VID(SC0, 'perceuse', 9.5),
      story: 'Tu as vu ? La perceuse s\'est mise en route toute seule ! Avant de toucher à une machine, on se protège : lunettes, cheveux attachés, blouse fermée… mais pas de gants près d\'une pièce qui tourne, car ils peuvent être happés. Le chef d\'atelier a laissé ses consignes en vrac.',
      mission: 'Tu dois percer une plaque de métal à la <b>perceuse à colonne</b>. Classe chaque action : <b>je le fais</b> ou <b>je ne le fais pas</b>.',
      bins: [
        { id: 'oui', label: 'Je le fais', sub: 'pour travailler en sécurité', color: '#57d38c' },
        { id: 'non', label: 'Je ne le fais pas', sub: 'c\'est dangereux', color: '#e5484d' },
      ],
      items: [
        { t: 'Je mets des lunettes de protection', b: 'oui', why: 'Les lunettes protègent tes yeux des copeaux de métal projetés par le foret.' },
        { t: 'J\'attache mes cheveux longs', b: 'oui', why: 'Des cheveux détachés peuvent s\'enrouler autour du foret qui tourne.' },
        { t: 'Je serre la plaque dans un étau', b: 'oui', why: 'L\'étau tient la pièce : si le foret accroche, elle ne tourne pas avec lui.' },
        { t: 'J\'enlève la clé du mandrin avant de démarrer', b: 'oui', why: 'Une clé oubliée dans le mandrin est projetée dès que la machine démarre.' },
        { t: 'Je mets des gants', b: 'non', why: 'Près d\'une pièce qui tourne, un gant peut être happé et entraîner la main. Pas de gants à la perceuse !' },
        { t: 'Je tiens la plaque à la main', b: 'non', why: 'Si le foret accroche, la plaque se met à tourner et peut te blesser. On la serre dans un étau.' },
        { t: 'Je garde mon écharpe', b: 'non', why: 'Écharpe, bracelets, manches larges : tout ce qui pend peut être happé par la machine.' },
        { t: 'J\'enlève les copeaux avec la main', b: 'non', why: 'Les copeaux de métal sont coupants et chauds : on les enlève avec une brosse, machine arrêtée.' },
      ],
      hint: ['Une machine qui <b>tourne</b> peut <b>happer</b> tout ce qui pend ou flotte : cheveux, écharpe, gants…',
        'La pièce ne se tient jamais à la main : elle est serrée dans un étau. Et les copeaux s\'enlèvent avec une brosse, machine à l\'arrêt.'],
      win: 'Poste sécurisé ! Lunettes, cheveux attachés, pièce dans l\'étau… et jamais de gants près d\'une machine qui tourne.',
    },
    {
      title: 'Le magasin des métaux', place: 'Atelier 2 · La réserve', type: 'match', code: 8, scene: VID(SC1, 'metaux', 9.5),
      story: 'Tu as vu ? L\'aimant n\'a attrapé que deux lingots : le fer et l\'acier. Les autres métaux ne sont pas attirés. Dans la secousse, toutes les étiquettes sont tombées : il faut retrouver le nom de chaque métal grâce à sa fiche.',
      mission: 'Associe chaque <b>métal</b> à sa <b>fiche</b> : couleur, propriétés et utilisation.',
      pairs: [
        { a: 'Le fer', b: 'Gris, attiré par l\'aimant, il rouille à l\'air humide. On en fait des clous et des grilles.' },
        { a: 'L\'acier', b: 'Fait de fer et d\'un peu de carbone : très solide et attiré par l\'aimant. On en fait les outils et les poutres.', why: 'L\'acier est fait surtout de fer : comme lui, il est attiré par l\'aimant, mais il est bien plus solide.' },
        { a: 'Le cuivre', b: 'Rouge-orangé, excellent conducteur d\'électricité : on en fait les fils électriques.' },
        { a: 'L\'aluminium', b: 'Gris clair et très léger, il ne rouille pas : on en fait les canettes et le papier d\'emballage.' },
        { a: 'Le laiton', b: 'Jaune doré, mélange de cuivre et de zinc : on en fait les clés, les robinets et les trompettes.', why: 'Le laiton est un alliage (un mélange de métaux) de cuivre et de zinc : il a une belle couleur dorée.' },
        { a: 'Le zinc', b: 'Gris bleuté, il résiste à la pluie : on en fait les gouttières, et il protège l\'acier de la rouille.' },
      ],
      hint: ['Deux métaux sont attirés par l\'aimant : le <b>fer</b> et l\'<b>acier</b> (qui est fait surtout de fer).',
        'Le <b>cuivre</b> est le seul métal rouge-orangé ; le <b>laiton</b>, doré, est un mélange de cuivre et de zinc. L\'<b>aluminium</b> est le plus léger.'],
      win: 'Toutes les étiquettes sont recollées ! Attirés par l\'aimant : le fer et l\'acier. Le cuivre conduit l\'électricité, l\'aluminium est léger.',
    },
    {
      title: 'Le panneau à outils', place: 'Atelier 3 · Le grand établi', type: 'sort', code: 5, scene: VID(SC2, 'outils', 9.5), binCols: 3,
      story: 'Tu as vu ? Tout le panneau à outils s\'est décroché ! Sur ce panneau, chaque outil a sa zone : les outils pour mesurer et tracer, ceux pour assembler, et ceux pour transformer la matière.',
      mission: 'Range chaque outil dans la bonne zone : <b>mesurer et tracer</b>, <b>assembler</b> ou <b>transformer</b> la matière (couper, percer, limer…).',
      bins: [
        { id: 'm', label: 'Mesurer et tracer', sub: 'longueurs, angles, repères', color: '#3fb8a0' },
        { id: 'a', label: 'Assembler', sub: 'réunir deux pièces', color: '#e8a33d' },
        { id: 't', label: 'Transformer', sub: 'couper, percer, limer', color: '#d9653b' },
      ],
      items: [
        { t: 'Mètre ruban', b: 'm' }, { t: 'Réglet', b: 'm', why: 'Le réglet est une règle en métal : il sert à mesurer.' },
        { t: 'Équerre', b: 'm', why: 'L\'équerre sert à vérifier et à tracer des angles droits : c\'est un outil de mesure et de traçage.' },
        { t: 'Pointe à tracer', b: 'm', why: 'La pointe à tracer raye le métal pour y dessiner un repère : c\'est un outil de traçage.' },
        { t: 'Tournevis', b: 'a', why: 'Le tournevis visse une vis qui réunit deux pièces : il sert à assembler.' },
        { t: 'Clé plate', b: 'a', why: 'La clé plate serre ou desserre un écrou : elle sert à assembler deux pièces.' },
        { t: 'Pince à riveter', b: 'a', why: 'La pince à riveter pose des rivets qui réunissent deux plaques : elle sert à assembler.' },
        { t: 'Pistolet à colle', b: 'a' },
        { t: 'Scie à métaux', b: 't' },
        { t: 'Lime', b: 't', why: 'La lime enlève un peu de matière pour ajuster ou adoucir un bord : elle transforme la pièce.' },
        { t: 'Perceuse', b: 't', why: 'La perceuse fait un trou dans la matière : elle la transforme.' },
        { t: 'Cisaille', b: 't', why: 'La cisaille coupe une tôle : elle transforme la matière.' },
      ],
      hint: ['Pose-toi la question : cet outil sert-il à <b>mesurer</b>, à <b>réunir deux pièces</b>, ou à <b>changer la forme</b> de la matière ?',
        'Une clé plate serre un écrou : elle assemble. Une lime enlève de la matière : elle transforme. Une équerre vérifie un angle droit : elle mesure.'],
      win: 'Panneau rangé ! Mesurer et tracer, assembler, transformer : chaque outil a son rôle.',
    },
    {
      title: 'La salle des rouages', place: 'Salle des machines · Les rouages', type: 'qcm', code: 1, scene: VID(SC3, 'rouages', 9.5),
      story: 'Tu as vu ? Deux roues dentées qui s\'engrènent tournent en sens contraire, et la petite roue de 12 dents tourne deux fois plus vite que la grande de 24 dents. Les rouages de l\'horloge géante sont bloqués : à toi de prévoir leurs mouvements.',
      mission: 'Réponds aux <b>4 questions</b> sur les mécanismes : observe bien chaque schéma.',
      qs: [
        { q: 'La roue A tourne dans le sens des aiguilles d\'une montre. Dans quel sens tourne la roue C ?', fig: FIG_GEARS3,
          c: ['Dans le sens des aiguilles d\'une montre', 'Dans le sens inverse des aiguilles d\'une montre', 'Elle ne tourne pas'], ok: 0, keep: true,
          bad: [, 'A et B tournent en sens contraire, puis B et C aussi : C tourne donc dans le même sens que A.', 'Les trois roues s\'engrènent : quand A tourne, toutes tournent.'],
          w: 'Exact ! A et B en sens contraire, B et C en sens contraire : C tourne comme A.' },
        { q: 'La roue menante a <b>36 dents</b> et la roue menée <b>12 dents</b>. Quand la menante fait 1 tour, combien de tours fait la menée ?', fig: FIG_SPEED,
          c: ['3 tours', '1 tour', '12 tours', '1/3 de tour'], ok: 0,
          bad: [, 'Compte les dents : 36 dents passent, et la petite roue n\'en a que 12.', '12, c\'est le nombre de dents de la petite roue, pas son nombre de tours.', 'C\'est l\'inverse : la petite roue tourne plus vite que la grande.'],
          w: '36 : 12 = 3. La petite roue tourne 3 fois plus vite !' },
        { q: 'La poulie de gauche tourne dans le sens des aiguilles d\'une montre. La courroie est <b>croisée</b>. Comment tourne la poulie de droite ?', fig: FIG_BELT,
          c: ['Dans le sens inverse des aiguilles d\'une montre', 'Dans le même sens que celle de gauche', 'Elle ne tourne pas'], ok: 0, keep: true,
          bad: [, 'Avec une courroie droite, oui. Mais une courroie croisée inverse le sens de rotation.', 'La courroie entraîne bien la deuxième poulie.'],
          w: 'Oui ! Une courroie croisée inverse le sens ; une courroie droite le garde.' },
        { q: 'Pour soulever la lourde caisse avec le <b>moins d\'effort</b> possible, où places-tu le point d\'appui ?', fig: FIG_LEVER,
          c: ['En A, près de la caisse', 'En B, au milieu', 'En C, près de la main'], ok: 0, keep: true,
          bad: [, 'Au milieu, il faut pousser aussi fort que le poids de la caisse.', 'Près de la main, l\'effort est encore plus grand que le poids de la caisse !'],
          w: 'Plus le point d\'appui est près de la charge, moins il faut forcer.' },
      ],
      hint: ['Deux roues dentées qui s\'engrènent tournent en <b>sens contraire</b>. Une courroie droite garde le sens, une courroie <b>croisée</b> l\'inverse.',
        'Vitesse : divise le nombre de dents de la roue menante par celui de la roue menée. Levier : plus le point d\'appui est proche de la charge, moins on force.'],
      win: 'Les rouages repartent ! Deux roues dentées tournent en sens contraire, et la petite tourne plus vite que la grande.',
    },
    {
      title: 'Le tableau électrique', place: 'Salle des machines · Le poste électrique', type: 'match', code: 7, scene: VID(SC4, 'tableau', 9.5),
      story: 'Tu as vu ? Sur le tableau, chaque composant est dessiné par un symbole : c\'est le langage des électriciens, le même partout dans le monde. Mais avec l\'étincelle, les étiquettes ont fondu…',
      mission: 'Associe chaque <b>composant</b> à son <b>symbole</b>.',
      pairs: [
        { a: 'Pile', b: S_PILE, bt: 'un grand trait fin (+) et un petit trait épais (−)' },
        { a: 'Lampe', b: S_LAMP, bt: 'un cercle barré d\'une croix' },
        { a: 'Interrupteur ouvert', b: S_OPEN, bt: 'un trait levé : le courant ne passe pas', why: 'Le trait est levé : le circuit est coupé, l\'interrupteur est ouvert.' },
        { a: 'Interrupteur fermé', b: S_CLOSED, bt: 'un trait continu : le courant passe', why: 'Le trait est baissé : le courant passe, l\'interrupteur est fermé.' },
        { a: 'Moteur', b: S_MOTOR, bt: 'un cercle avec la lettre M' },
        { a: 'DEL (diode lumineuse)', b: S_LED, bt: 'un triangle contre un trait, avec deux flèches qui sortent', why: 'La DEL est une diode (triangle contre un trait) qui émet de la lumière : les deux petites flèches sortent.' },
      ],
      hint: ['Une <b>lampe</b> : un cercle avec une croix. Un <b>moteur</b> : un cercle avec la lettre M.',
        '<b>Pile</b> : un grand trait fin (+) et un petit trait épais (−). <b>Interrupteur ouvert</b> : le trait est levé, le courant ne passe pas.'],
      win: 'Tableau réétiqueté ! Avec les symboles, tout le monde peut lire un schéma électrique.',
    },
    {
      title: 'Le circuit en panne', place: 'Salle des machines · Le banc d\'essai', type: 'hotspot', code: 6, scene: VID(SC5, 'panne', 9.5), need: 2,
      story: 'Tu as vu ? Le courant part de la pile… et s\'arrête : la lampe de contrôle reste éteinte. Il y a <b>deux pannes</b> dans ce circuit. Un bon technicien vérifie chaque élément, un par un.',
      mission: 'Observe le schéma et clique sur les <b>2 endroits</b> qui empêchent la lampe de s\'allumer.',
      svg: CIRCUIT,
      spots: {
        inter: { ok: true, msg: 'L\'interrupteur est <b>ouvert</b> : le circuit est coupé, il faut le fermer.' },
        fil: { ok: true, msg: 'Le fil est <b>débranché</b> : la boucle n\'est pas complète.' },
        pile: { ok: false, msg: 'La pile est chargée et bien branchée : ce n\'est pas elle.' },
        lampe: { ok: false, msg: 'La lampe a été testée : elle fonctionne. Cherche ailleurs !' },
        coin: { ok: false, msg: 'Ce coin de fil est bien relié des deux côtés.' },
      },
      below: 'La pile et la lampe ont déjà été vérifiées par Bielle (étiquettes vertes).',
      sol: 'Les 2 pannes : l\'<b>interrupteur est ouvert</b> (à droite) et le <b>fil est débranché</b> (en bas). Un circuit ne fonctionne que s\'il est fermé.',
      hint: ['Pour que le courant passe, le circuit doit être <b>fermé</b> : une boucle complète, sans aucune coupure, d\'une borne de la pile à l\'autre.',
        'Suis le fil avec ton doigt depuis la pile… Un interrupteur ouvert coupe le circuit, un fil débranché aussi.'],
      win: 'La lampe s\'allume ! Un circuit ne fonctionne que s\'il est fermé : une boucle complète, sans aucune coupure.',
    },
  ],
  final: {
    title: 'La vanne maîtresse', scene: VID(SC6, 'vanne', 9.5),
    story: 'Tu y es, {nom} ! La chaudière siffle et l\'aiguille est dans le rouge. Vite, tape le code de la vanne maîtresse !',
    mission: 'Tape le code de la vanne : les <b>6 chiffres</b> récupérés, dans l\'ordre des verrous (du verrou 1 au verrou 6).',
    success: 'Pression maîtrisée, {nom} !',
    outro: 'Pssssshhh… La vanne s\'ouvre, la vapeur s\'échappe doucement et l\'aiguille redescend. Les automates se remettent à danser. Merci, {nom} : grâce à toi, la Manufacture est sauvée !',
  },
  recap: [
    'La sécurité à la perceuse : lunettes, cheveux attachés, pièce serrée dans un étau… et pas de gants près d\'une machine qui tourne.',
    'Les métaux : le fer et l\'acier sont attirés par l\'aimant ; le cuivre conduit l\'électricité ; l\'aluminium est léger ; le laiton mélange cuivre et zinc.',
    'Les outils : mesurer et tracer (réglet, équerre), assembler (tournevis, clé plate), transformer (scie, lime, perceuse).',
    'Les mécanismes : deux roues dentées tournent en sens contraire ; la petite tourne plus vite ; une courroie croisée inverse le sens ; le levier.',
    'Les symboles électriques : pile, lampe, interrupteur ouvert ou fermé, moteur, DEL.',
    'Un circuit ne fonctionne que s\'il est fermé : une boucle sans aucune coupure.',
  ],
};
})();
