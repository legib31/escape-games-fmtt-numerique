/* Escape game Numérique « Opération Néon » — style des escape games de maths 1re (moteur aventures).
   DA rétro-futuriste : ville néon, pixels, magenta et cyan. Guide : Kibi, le chat-hologramme. Méchant : le virus GL1TCH.
   Notions : matériel / logiciel, mots de passe et double authentification, hameçonnage, HTTP / HTTPS et fiabilité
   d'une source, codage binaire (bit, octet), vocabulaire du réseau.
   Code final : 2 9 4 0 7 1 */
(function(){
const { r1, SVG0, D, seg, path: pth, nest, glow, blur, rnd: RND } = window.EG.cine;
const MG = '#ff3dcb', CY = '#22e1ff', YL = '#ffe14d', VI = '#8b5cff', GN = '#3dffa2', RED = '#ff4d6d', INK = '#f3eaff', MUT = '#b7a6d9',
  DK = '#0b0420', SCR = '#120632';
const MF = `font-family="system-ui,'Segoe UI',sans-serif" font-weight="800"`;
const MONO = `font-family="Consolas,'Courier New',monospace" font-weight="700"`;
const rnd = RND(2049);

/* Pixel art : une lettre par case, pal = { lettre: couleur } */
const PIX = (rows, pal, c, ox = 0, oy = 0) => rows.map((r, y) => [...r].map((k, x) => pal[k] ? `<rect x="${r1(ox + x * c)}" y="${r1(oy + y * c)}" width="${r1(c + .4)}" height="${r1(c + .4)}" fill="${pal[k]}"/>` : '').join('')).join('');

/* ---------- Le guide : Kibi, le chat-hologramme ---------- */
const KIBI_ROWS = ['.O........O.', 'OLO......OLO', 'OLLOOOOOOLLO', 'OXHHXXXXXXXO', 'OXEEXXXXEEXO', 'OXEPXXXXEPXO', 'OXXXXNNXXXXO', 'OXXXMXXMXXXO', '.OXXXMMXXXO.', '..OOOOOOOO..'];
const KIBI = `<svg viewBox="0 0 120 120">
  <path d="M42 116 L78 116 L104 90 L16 90Z" fill="${CY}" opacity=".16"/><ellipse cx="60" cy="114" rx="20" ry="5" fill="${CY}" opacity=".85"/>
  <g><animate attributeName="opacity" values="1;.82;1;1;.7;1;1" dur="3.2s" repeatCount="indefinite"/>
    ${PIX(KIBI_ROWS, { O: MG, L: '#ffb3ec', X: '#7d4dff', H: '#a98bff', E: CY, P: '#06021a', N: MG, M: '#06021a' }, 8, 12, 10)}
    <g fill="#7d4dff" opacity="0"><rect x="28" y="42" width="16.4" height="16.4"/><rect x="76" y="42" width="16.4" height="16.4"/><animate attributeName="opacity" values="0;0;1;0;0" keyTimes="0;.46;.5;.54;1" dur="4s" repeatCount="indefinite"/></g>
    <path d="M14 60 L2 56 M14 66 L2 68 M106 60 L118 56 M106 66 L118 68" stroke="${MG}" stroke-width="2.5"/>
    <g stroke="#06021a" stroke-width="1.3" opacity=".22">${Array.from({ length: 20 }, (_, i) => `<path d="M12 ${12 + i * 4} H108"/>`).join('')}</g></g></svg>`;

/* ---------- Le méchant : GL1TCH ---------- */
const GL_ROWS = ['..RRRRRR..', '.RRRRRRRR.', 'RRWWRRWWRR', 'RRWKRRWKRR', 'RRRRRRRRRR', 'RRRKKKKRRR', '.RKWKWKWR.', '..RRRRRR..', '.R.R..R.R.'];
const GLITCH = (c = 10) => `<g opacity=".7" transform="translate(${-c * .4} 0)">${PIX(GL_ROWS, { R: CY, W: CY, K: CY }, c)}</g><g opacity=".7" transform="translate(${c * .4} 0)">${PIX(GL_ROWS, { R: MG, W: MG, K: MG }, c)}</g>${PIX(GL_ROWS, { R: RED, W: '#fff', K: '#1a0016' }, c)}`;

/* ---------- Écran titre ---------- */
const skyline = (y0, x0, x1, hmin, hmax, seed, blink) => { const r = RND(seed); let s = '', x = x0;
  while (x < x1) { const w = 24 + r() * 46, h = hmin + r() * (hmax - hmin), col = r() < .5 ? MG : CY;
    s += `<rect x="${r1(x)}" y="${r1(y0 - h)}" width="${r1(w)}" height="${r1(h)}" fill="#0d0426" stroke="${col}" stroke-opacity=".55" stroke-width="1.5"/>`;
    for (let wy = y0 - h + 8; wy < y0 - 8; wy += 12) for (let wx = x + 6; wx < x + w - 8; wx += 10) if (r() < .3) {
      const on = r() < .15 && blink; s += `<rect x="${r1(wx)}" y="${r1(wy)}" width="4" height="6" fill="${r() < .6 ? YL : CY}" opacity="${r1(.4 + r() * .6)}"${on ? ` class="${blink}" style="--d:${r1(r() * 2)}s;--dd:${r1(.6 + r())}s"` : ''}/>`; }
    x += w + 4 + r() * 10; }
  return s; };
const floorGrid = (y0, y1, vx, w, col, op) => { let s = '';
  for (let k = 1; k <= 9; k++) { const y = y0 + (y1 - y0) * Math.pow(k / 9, 1.9); s += `<path d="M0 ${r1(y)} H${w}"/>`; }
  for (let x = -w; x <= 2 * w; x += w / 12) s += `<path d="M${r1(vx + (x - vx) * .06)} ${y0} L${r1(x)} ${y1}"/>`;
  return `<g stroke="${col}" stroke-opacity="${op}" stroke-width="1.6" fill="none">${s}</g>`; };
const ART = `<svg viewBox="0 0 560 230" fill="none">
  <defs><linearGradient id="nt-sun" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${YL}"/><stop offset=".55" stop-color="#ff8a5c"/><stop offset="1" stop-color="${MG}"/></linearGradient>
  <clipPath id="nt-hz"><rect width="560" height="170"/></clipPath></defs>
  <g clip-path="url(#nt-hz)"><circle cx="280" cy="150" r="96" fill="url(#nt-sun)"/>
    <g fill="#12052e">${[[118, 3], [130, 5], [143, 7], [157, 9]].map(([y, h]) => `<rect x="160" y="${y}" width="240" height="${h}"/>`).join('')}</g>
    ${skyline(170, 0, 560, 20, 92, 7, '')}</g>
  <rect y="170" width="560" height="60" fill="#0a0220"/>${floorGrid(170, 230, 280, 560, MG, .6)}<path d="M0 170 H560" stroke="${CY}" stroke-width="2"/>
  ${nest(KIBI, 18, 70, 110)}
  <g transform="translate(470 74)"><path d="M-22 0 V-16 a22 22 0 0 1 44 0 V0" stroke="${CY}" stroke-width="9"/><rect x="-34" y="-2" width="68" height="56" rx="8" fill="#12052e" stroke="${CY}" stroke-width="4"/>
    <circle cy="20" r="7" fill="${CY}"/><rect x="-3" y="22" width="6" height="16" fill="${CY}"/><animate attributeName="opacity" values="1;1;.4;1;1;.7;1" dur="2.6s" repeatCount="indefinite"/></g>
</svg>`;
const DECOR = `<svg style="left:0;bottom:0;width:100%;height:30vh;opacity:.3" viewBox="0 0 1000 300" preserveAspectRatio="none">${floorGrid(0, 300, 500, 1000, MG, .8)}</svg>
<svg style="right:-70px;top:10%;width:260px;opacity:.16" viewBox="0 0 100 100"><defs><linearGradient id="nd-s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${YL}"/><stop offset="1" stop-color="${MG}"/></linearGradient></defs><circle cx="50" cy="50" r="46" fill="url(#nd-s)"/><g fill="#06021a"><rect y="58" width="100" height="3"/><rect y="68" width="100" height="5"/><rect y="80" width="100" height="7"/></g></svg>`;

/* ---------- Cinématiques (960 × 540) ---------- */
const T = (x, y, s, size = 36, col = INK, extra = '') => `<text x="${x}" y="${y}" class="tx" font-size="${size}" fill="${col}" text-anchor="middle" ${extra}>${s}</text>`;
const N = (x, y, s, size = 26, col = INK, extra = '') => `<text x="${x}" y="${y}" ${MF} font-size="${size}" fill="${col}" text-anchor="middle" ${extra}>${s}</text>`;
const NL = (x, y, s, size = 26, col = INK) => `<text x="${x}" y="${y}" ${MF} font-size="${size}" fill="${col}">${s}</text>`;
const pill = (x, y, s, d, col, w = 170, size = 22) => `<g class="pop" ${D(d)}><rect x="${x - w / 2}" y="${y - 22}" width="${w}" height="44" rx="10" fill="${SCR}" stroke="${col}" stroke-width="3" filter="url(#ngl)"/>${N(x, y + 8, s, size, INK)}</g>`;
/* Salle : mur sombre, bandes néon, sol quadrillé */
const ROOM = p => `<defs><linearGradient id="${p}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a0838"/><stop offset="1" stop-color="#07021a"/></linearGradient>
    ${glow('ngl', 3)}${glow(p + 'gl', 6)}${blur(p + 'bl')}</defs>
  <rect width="960" height="540" fill="url(#${p}w)"/>
  <g stroke-width="3">${[80, 300, 660, 880].map((x, i) => `<path d="M${x} 0 V400" stroke="${i % 2 ? CY : MG}" stroke-opacity=".35"/>`).join('')}</g>
  <path d="M0 96 H960" stroke="${MG}" stroke-opacity=".45" stroke-width="3" filter="url(#${p}gl)"/>
  <rect y="400" width="960" height="140" fill="#0a0220"/>${floorGrid(400, 540, 480, 960, MG, .55)}<path d="M0 400 H960" stroke="${CY}" stroke-width="3" filter="url(#${p}gl)"/>`;
const CITY = p => `<defs><linearGradient id="${p}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#06021a"/><stop offset="1" stop-color="#3a0b5c"/></linearGradient>
    ${glow('ngl', 3)}${glow(p + 'gl', 6)}${blur(p + 'bl')}</defs>
  <rect width="960" height="540" fill="url(#${p}s)"/>
  <g fill="#fff">${Array.from({ length: 40 }, () => `<circle cx="${r1(rnd() * 960)}" cy="${r1(rnd() * 220)}" r="${r1(.6 + rnd() * 1.3)}" opacity="${r1(.3 + rnd() * .6)}"/>`).join('')}</g>
  ${skyline(400, 0, 960, 60, 230, 11, 'n-blk')}
  <rect y="400" width="960" height="140" fill="#0a0220"/>${floorGrid(400, 540, 480, 960, MG, .55)}<path d="M0 400 H960" stroke="${CY}" stroke-width="3" filter="url(#${p}gl)"/>`;
const screen = (x, y, w, h, col = CY) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="${SCR}" stroke="${col}" stroke-width="3" filter="url(#ngl)"/>`;
const typed = (x, y, txt, d0, step, size, col) => [...txt].map((ch, i) => `<text x="${r1(x + i * size * .6)}" y="${y}" ${MONO} font-size="${size}" fill="${col}" class="fadein" style="--d:${r1(d0 + i * step)}s;--dd:.05s">${ch.replace('&', '&amp;').replace('<', '&lt;')}</text>`).join('');

/* Le hall — l'ordinateur d'accueil explose : le matériel d'un côté, les logiciels de l'autre */
const SC0 = (() => {
  const p = 'n0', TX = 480, TY = 260;
  const CPU = `<rect x="-30" y="-30" width="60" height="60" rx="6" fill="#2a2f45" stroke="${CY}" stroke-width="3"/><rect x="-16" y="-16" width="32" height="32" rx="3" fill="#4a5070"/>${[-20, -7, 7, 20].map(v => `<path d="M${v} -30 v-8 M${v} 30 v8 M-30 ${v} h-8 M30 ${v} h8" stroke="${CY}" stroke-width="3"/>`).join('')}`;
  const RAM = `<rect x="-60" y="-16" width="120" height="32" rx="3" fill="#1d6b4f" stroke="${CY}" stroke-width="2.5"/>${[-46, -26, -6, 14, 34].map(x => `<rect x="${x}" y="-10" width="14" height="16" fill="#111"/>`).join('')}<path d="M-56 16 v6 M-40 16 v6 M-24 16 v6 M-8 16 v6 M8 16 v6 M24 16 v6 M40 16 v6 M56 16 v6" stroke="${YL}" stroke-width="3"/>`;
  const HDD = `<rect x="-40" y="-28" width="80" height="56" rx="6" fill="#8a91a8" stroke="${CY}" stroke-width="2.5"/><circle cx="-6" r="20" fill="#c9cfe0"/><circle cx="-6" r="5" fill="#4a5070"/><path d="M26 18 L6 -2" stroke="#2a2f45" stroke-width="4"/>`;
  const WIN = (ic) => `<rect x="-58" y="-40" width="116" height="80" rx="8" fill="${MG}" fill-opacity=".14" stroke="${MG}" stroke-width="3"/><rect x="-58" y="-40" width="116" height="16" rx="8" fill="${MG}" fill-opacity=".5"/><g fill="#fff"><circle cx="-48" cy="-32" r="3"/><circle cx="-38" cy="-32" r="3"/></g>${ic}`;
  const GLOBE = `<g transform="translate(0 8)" fill="none" stroke="#fff" stroke-width="3"><circle r="20"/><ellipse rx="9" ry="20"/><path d="M-20 0 H20 M-17 -10 H17 M-17 10 H17"/></g>`;
  const DOC = `<g stroke="#fff" stroke-width="4" stroke-linecap="round"><path d="M-30 -8 H30 M-30 4 H24 M-30 16 H30 M-30 28 H12"/></g>`;
  const PAD = `<g transform="translate(0 8)"><rect x="-30" y="-14" width="60" height="30" rx="14" fill="none" stroke="#fff" stroke-width="3.5"/><path d="M-16 1 h10 M-11 -4 v10" stroke="#fff" stroke-width="3.5"/><circle cx="12" cy="-2" r="3.5" fill="#fff"/><circle cx="19" cy="5" r="3.5" fill="#fff"/></g>`;
  const fly = (x, y, sv, d, rot) => `<g class="mv" style="--d:${d}s;--dd:.8s;--fx:${TX - x}px;--fy:${TY - y}px;--fs:.2;--fr:${rot}deg"><g transform="translate(${x} ${y})">${sv}</g></g>`;
  return { dur: 5800, title: 4500, sfx: [[300, 'tick'], [900, 'bad'], [1200, 'rumble'], [1500, 'flap'], [1700, 'flap'], [1900, 'flap'], [2600, 'ping'], [2900, 'ping']], svg: `${SVG0}${ROOM(p)}
  <g class="n-shk" ${D(1.2)}><rect x="${TX - 70}" y="130" width="140" height="270" rx="12" fill="#1c1240" stroke="${VI}" stroke-width="4"/>
    <rect x="${TX - 50}" y="160" width="100" height="10" rx="4" fill="#2c1d5c"/><rect x="${TX - 50}" y="180" width="100" height="10" rx="4" fill="#2c1d5c"/>
    <circle cx="${TX}" cy="340" r="16" fill="none" stroke="${GN}" stroke-width="4" class="out" style="--o:1.2s"/><circle cx="${TX}" cy="340" r="16" fill="none" stroke="${RED}" stroke-width="4" class="fadein" ${D(1.2)}/>
    <g class="pop" ${D(.8)}><g transform="translate(${TX - 30} 222) "><g class="n-gl">${GLITCH(6)}</g></g></g></g>
  <rect width="960" height="540" fill="#fff" class="n-flash" ${D(1.2)}/>
  ${fly(170, 200, CPU, 1.4, -90)}${fly(190, 320, RAM, 1.55, 40)}${fly(320, 250, HDD, 1.7, -40)}
  ${fly(650, 200, WIN(GLOBE), 1.45, 30)}${fly(800, 270, WIN(DOC), 1.6, -30)}${fly(660, 330, WIN(PAD), 1.75, 20)}
  ${pill(230, 130, 'MATÉRIEL', 2.6, CY, 190)}${pill(740, 130, 'LOGICIEL', 2.9, MG, 190)}
  <g class="pop" ${D(3.3)}>${N(230, 390, 'on le touche', 20, CY)}</g><g class="pop" ${D(3.5)}>${N(740, 390, 'on l\'installe et on le lance', 20, MG)}</g>
</svg>` };
})();

/* Étage 12 — le robot de GL1TCH casse « 123456 » en un éclair… mais pas le long mot de passe */
const SC1 = (() => {
  const p = 'n1';
  return { dur: 6000, title: 4700, sfx: [[300, 'tick'], [700, 'click'], [820, 'click'], [940, 'click'], [1060, 'click'], [1180, 'click'], [1300, 'click'], [1600, 'bad'], [2000, 'tick'], [3300, 'good'], [3700, 'chime']], svg: `${SVG0}${ROOM(p)}
  <g transform="translate(110 200)"><g class="n-gl">${GLITCH(12)}</g></g>${N(170, 340, 'robot pirate', 20, RED)}
  <path d="M232 250 H320" stroke="${RED}" stroke-width="4" stroke-dasharray="8 8" class="n-dash"/>
  ${screen(330, 112, 420, 120, RED)}${NL(350, 146, 'mot de passe :', 18, MUT)}${typed(350, 196, '123456', .6, .12, 38, INK)}
  <g class="pop" ${D(1.6)}><rect x="560" y="160" width="176" height="50" rx="8" fill="${RED}"/>${N(648, 182, 'PIRATÉ !', 20, '#fff')}${N(648, 202, 'en 0,001 s', 15, '#fff')}</g>
  ${screen(330, 262, 420, 120, CY)}${NL(350, 296, 'mot de passe :', 18, MUT)}${typed(350, 340, 'Pizza-Volante-7-Lune!', 2.0, .05, 24, INK)}
  <rect x="350" y="356" width="380" height="12" rx="6" fill="#2a1450"/><rect x="350" y="356" width="380" height="12" rx="6" fill="${GN}" class="n-bar" style="--d:2.3s"/>
  <g class="pop" ${D(3.3)}><rect x="772" y="262" width="160" height="120" rx="12" fill="${SCR}" stroke="${GN}" stroke-width="3" filter="url(#ngl)"/>
    <path d="M852 280 l24 9 v18 c0 18 -12 28 -24 33 c-12 -5 -24 -15 -24 -33 v-18z" fill="${GN}" fill-opacity=".25" stroke="${GN}" stroke-width="3"/>${N(852, 362, 'des siècles !', 18, GN)}</g>
  <g class="pop" ${D(.4)}>${nest(KIBI, 800, 110, 120, 'n-hov')}</g>
  <rect width="960" height="540" fill="${RED}" class="n-red" style="--d:1.6s"/>
</svg>` };
})();

/* La messagerie — une enveloppe arrive, un hameçon descend dedans : URGENT !!! */
const SC2 = (() => {
  const p = 'n2', EX = 480, EY = 236;
  const ENV = `<rect x="-90" y="-56" width="180" height="112" rx="8" fill="#f3eaff" stroke="${MG}" stroke-width="4"/><path d="M-90 -50 L0 10 L90 -50" fill="none" stroke="${MG}" stroke-width="4"/>`;
  return { dur: 5800, title: 4500, sfx: [[400, 'flap'], [1100, 'ping'], [1600, 'tick'], [2200, 'bad'], [2800, 'bad'], [3300, 'chime']], svg: `${SVG0}${ROOM(p)}
  <rect x="300" y="110" width="360" height="240" rx="14" fill="#1c1240" stroke="${VI}" stroke-width="5"/><rect x="316" y="126" width="328" height="208" rx="6" fill="${SCR}"/>
  <path d="M260 350 H700 L740 384 H220Z" fill="#2c1d5c" stroke="${VI}" stroke-width="4"/>
  ${N(480, 152, 'BOÎTE DE RÉCEPTION', 16, CY, 'letter-spacing="2"')}
  <g class="mv" style="--d:.3s;--dd:.9s;--fx:520px;--fy:-160px;--fr:25deg;--fs:.5"><g transform="translate(${EX} ${EY + 10}) scale(.62)">${ENV}</g></g>
  ${seg(EX, 0, EX, EY - 6, `stroke="${INK}" stroke-width="3" class="draw" style="--d:1.5s;--dd:.6s"`)}
  <g class="pop" ${D(2)}><path d="M${EX} ${EY - 8} V${EY + 14} a12 12 0 0 1 -24 0 l-6 6 m6 -6 l6 4" fill="none" stroke="${YL}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></g>
  <g class="pop" ${D(2.2)}><g transform="rotate(-12 ${EX} 300)"><rect x="${EX - 110}" y="276" width="220" height="46" rx="6" fill="none" stroke="${RED}" stroke-width="4"/><g class="n-blk" style="--d:2.4s;--dd:.5s">${N(EX, 310, 'URGENT !!!', 30, RED)}</g></g></g>
  <g class="pop" ${D(2.8)}><path d="M800 150 L870 270 H730Z" fill="${YL}" stroke="#7a5a00" stroke-width="4" stroke-linejoin="round"/>${N(800, 254, '!', 56, '#1a0016')}</g>
  ${pill(800, 320, 'HAMEÇONNAGE', 3.3, YL, 220, 20)}
  <g class="pop" ${D(.5)}>${nest(KIBI, 50, 220, 120, 'n-hov')}</g>
</svg>` };
})();

/* Le pont des données — en HTTP, l'espion lit tout ; en HTTPS, les paquets sont chiffrés */
const SC3 = (() => {
  const p = 'n3', Y = 270;
  const PC = `<rect x="-60" y="-44" width="120" height="80" rx="8" fill="#1c1240" stroke="${CY}" stroke-width="4"/><rect x="-50" y="-34" width="100" height="60" rx="4" fill="${SCR}"/><path d="M-76 36 H76 L84 52 H-84Z" fill="#2c1d5c" stroke="${CY}" stroke-width="3"/>`;
  const SRV = `<rect x="-44" y="-90" width="88" height="180" rx="8" fill="#1c1240" stroke="${MG}" stroke-width="4"/>${[-62, -30, 2, 34].map(y => `<rect x="-32" y="${y}" width="64" height="22" rx="4" fill="#2c1d5c"/><circle cx="20" cy="${y + 11}" r="4" fill="${GN}" class="n-blk" style="--dd:${r1(.5 + rnd())}s"/>`).join('')}`;
  const pkt = (txt, col, d, enc) => `<g class="n-move" style="--d:${d}s;--dd:1.5s;--fx:-480px"><g transform="translate(700 ${Y})"><rect x="-74" y="-20" width="148" height="40" rx="8" fill="${SCR}" stroke="${col}" stroke-width="3"/><text x="0" y="7" text-anchor="middle" ${MONO} font-size="${enc ? 20 : 17}" fill="${col}">${txt}</text></g></g>`;
  const EYE = (x, y) => `<path d="M${x - 46} ${y} Q${x} ${y - 36} ${x + 46} ${y} Q${x} ${y + 36} ${x - 46} ${y}Z" fill="#f3eaff" stroke="${RED}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="14" fill="${RED}"/><circle cx="${x}" cy="${y}" r="6" fill="#1a0016"/>`;
  return { dur: 6200, title: 4900, sfx: [[300, 'tick'], [800, 'flap'], [1300, 'flap'], [1700, 'bad'], [2500, 'click'], [2700, 'unlock'], [3100, 'flap'], [3600, 'flap'], [4000, 'good']], svg: `${SVG0}${ROOM(p)}
  <g transform="translate(150 ${Y + 20})">${PC}</g><g transform="translate(830 ${Y - 20})">${SRV}</g>
  ${seg(230, Y, 770, Y, `stroke="${CY}" stroke-width="4" stroke-dasharray="10 10" class="draw" style="--d:.2s;--dd:.6s"`)}
  <g class="out" style="--o:2.45s">${N(480, 160, 'http://', 40, RED)}</g><g class="fadein" ${D(2.55)}>${N(480, 160, 'https://', 40, GN)}</g>
  ${pkt('mdp : soleil', YL, .7, 0)}${pkt('mdp : soleil', YL, 1.2, 0)}
  ${pkt('#%&amp;@!*?§', GN, 3.0, 1)}${pkt('§?*!@&amp;%#', GN, 3.5, 1)}
  <g class="pop" ${D(1)}>${EYE(480, 360)}</g>
  <g class="out" style="--o:2.45s"><g class="pop" ${D(1.7)}>${NL(560, 330, 'LU !', 26, RED)}</g></g>
  <g class="pop" ${D(3.8)}>${NL(560, 330, '???', 26, GN)}</g>
  <g class="pop" ${D(2.6)}><g transform="translate(400 156)"><path d="M-14 -8 V-18 a14 14 0 0 1 28 0 V-8" fill="none" stroke="${GN}" stroke-width="5"/><rect x="-20" y="-10" width="40" height="30" rx="5" fill="${GN}"/></g></g>
</svg>` };
})();

/* Salle des serveurs — 4 ampoules (8, 4, 2, 1) s'allument : 1011 = 8 + 2 + 1 = 11 */
const SC4 = (() => {
  const p = 'n4', XS = [270, 410, 550, 690], V = [8, 4, 2, 1], B = [1, 0, 1, 1], DL = [1.2, 0, 1.6, 2.0];
  const bulb = (x, on, d) => `<g transform="translate(${x} 220)"><path d="M0 -60 a42 42 0 0 1 26 75 c-7 7 -9 14 -9 22 h-34 c0 -8 -2 -15 -9 -22 a42 42 0 0 1 26 -75z" fill="#1c1240" stroke="${VI}" stroke-width="4"/>
    ${on ? `<path d="M0 -60 a42 42 0 0 1 26 75 c-7 7 -9 14 -9 22 h-34 c0 -8 -2 -15 -9 -22 a42 42 0 0 1 26 -75z" fill="${YL}" filter="url(#${p}gl)" class="fadein" style="--d:${d}s;--dd:.15s"/>` : ''}
    <rect x="-18" y="40" width="36" height="22" rx="4" fill="#4a5070"/><path d="M-18 48 H18 M-18 55 H18" stroke="#2a2f45" stroke-width="2"/></g>`;
  return { dur: 5800, title: 4500, sfx: [[300, 'tick'], [1200, 'ping'], [1600, 'ping'], [2000, 'ping'], [2700, 'chime'], [3300, 'tick']], svg: `${SVG0}${ROOM(p)}
  ${XS.map((x, i) => `<g class="pop" ${D(r1(.3 + i * .12))}>${N(x, 132, V[i], 34, CY)}</g>${bulb(x, B[i], DL[i])}`).join('')}
  ${XS.map((x, i) => B[i] ? `<g class="out" style="--o:${DL[i]}s">${N(x, 330, '0', 34, MUT)}</g><g class="pop" ${D(DL[i])}>${N(x, 330, '1', 34, YL)}</g>` : `<g class="fadein" ${D(.6)}>${N(x, 330, '0', 34, MUT)}</g>`).join('')}
  ${pill(480, 372, '1011 → 8 + 2 + 1 = 11', 2.6, YL, 330, 24)}
  <g class="pop" ${D(3.3)}><rect x="770" y="108" width="170" height="64" rx="10" fill="${SCR}" stroke="${MG}" stroke-width="3"/>${N(855, 136, '1 chiffre = 1 bit', 16, INK)}${N(855, 160, '8 bits = 1 octet', 16, MG)}</g>
  <g class="pop" ${D(.5)}>${nest(KIBI, 40, 250, 110, 'n-hov')}</g>
</svg>` };
})();

/* Le toit — un paquet voyage : ordinateur → Wi-Fi → box → Internet → serveur */
const SC5 = (() => {
  const p = 'n5', A = [150, 330], B = [340, 330], C = [560, 180], S = [810, 300];
  const hop = (from, to, d) => `<g class="n-move" style="--d:${d}s;--dd:.7s;--fx:${from[0] - to[0]}px;--fy:${from[1] - to[1]}px"><rect x="${to[0] - 11}" y="${to[1] - 11}" width="22" height="22" rx="4" fill="${YL}" filter="url(#${p}gl)"/></g>`;
  return { dur: 6000, title: 4700, sfx: [[300, 'tick'], [1200, 'flap'], [1800, 'flap'], [2400, 'flap'], [3000, 'chime'], [3500, 'ping']], svg: `${SVG0}${CITY(p)}
  <rect width="960" height="540" fill="#06021a" opacity=".45"/>
  ${seg(B[0], B[1], C[0], C[1], `stroke="${CY}" stroke-width="4" class="draw" style="--d:.6s;--dd:.5s"`)}${seg(C[0], C[1], S[0], S[1], `stroke="${CY}" stroke-width="4" class="draw" style="--d:.8s;--dd:.5s"`)}
  <g class="pop" ${D(.3)}><g transform="translate(${A[0]} ${A[1]})"><rect x="-44" y="-30" width="88" height="58" rx="6" fill="#1c1240" stroke="${MG}" stroke-width="4"/><path d="M-56 28 H56 L62 40 H-62Z" fill="#2c1d5c" stroke="${MG}" stroke-width="3"/></g></g>
  <g fill="none" stroke="${MG}" stroke-width="4" stroke-linecap="round">${[18, 32, 46].map((r, i) => `<path d="M${A[0] + 64} ${A[1] - r} a${r} ${r} 0 0 1 0 ${2 * r}" class="fadein n-blk" style="--d:${r1(.8 + i * .15)}s;--dd:1s"/>`).join('')}</g>
  <g class="pop" ${D(.5)}><g transform="translate(${B[0]} ${B[1]})"><rect x="-50" y="-20" width="100" height="44" rx="10" fill="#1c1240" stroke="${CY}" stroke-width="4"/><path d="M-30 -20 V-46 M30 -20 V-46" stroke="${CY}" stroke-width="4"/>${[-24, -8, 8, 24].map(x => `<circle cx="${x}" cy="2" r="4" fill="${GN}"/>`).join('')}</g></g>
  <g class="pop" ${D(.7)}><g transform="translate(${C[0]} ${C[1]})"><path d="M-80 30 a34 34 0 0 1 6 -66 a46 46 0 0 1 84 -14 a38 38 0 0 1 64 40 a30 30 0 0 1 -4 60Z" fill="${SCR}" stroke="${CY}" stroke-width="4" filter="url(#ngl)"/>${N(6, 10, 'INTERNET', 20, CY)}</g></g>
  <g class="pop" ${D(.9)}><g transform="translate(${S[0]} ${S[1]})"><rect x="-40" y="-80" width="80" height="160" rx="8" fill="#1c1240" stroke="${MG}" stroke-width="4"/>${[-60, -30, 0, 30].map(y => `<rect x="-28" y="${y}" width="56" height="20" rx="4" fill="#2c1d5c"/><circle cx="16" cy="${y + 10}" r="4" fill="${GN}"/>`).join('')}</g></g>
  ${hop(A, B, 1.2)}${hop(B, C, 1.8)}${hop(C, S, 2.4)}
  ${pill(A[0], 404, 'Wi-Fi', 1.4, MG, 120, 20)}${pill(B[0], 404, 'box (routeur)', 1.9, CY, 190, 20)}${pill(S[0], 404, 'serveur', 2.9, MG, 150, 20)}
  <g class="pop" ${D(3.4)}><rect x="${A[0] - 86}" y="${A[1] - 104}" width="172" height="40" rx="8" fill="${SCR}" stroke="${YL}" stroke-width="2.5"/><text x="${A[0]}" y="${A[1] - 78}" ${MONO} font-size="17" fill="${YL}" text-anchor="middle">IP 192.168.1.12</text></g>
</svg>` };
})();

/* Le serveur central — GL1TCH s'y est enfermé : il ne manque que le code d'arrêt */
const SC6 = (() => {
  const p = 'n6';
  return { dur: 6000, title: 4700, sfx: [[300, 'rumble'], [900, 'bad'], [1500, 'tick'], [1900, 'bad'], [2600, 'tick'], [2800, 'tick'], [3000, 'tick'], [3200, 'tick'], [3400, 'tick'], [3600, 'tick'], [3900, 'ping']], svg: `${SVG0}${ROOM(p)}
  <rect x="330" y="100" width="300" height="300" rx="14" fill="#140b30" stroke="${MG}" stroke-width="5" filter="url(#${p}gl)"/>
  ${Array.from({ length: 6 }, (_, i) => `<rect x="350" y="${270 + i * 20}" width="260" height="14" rx="3" fill="#2c1d5c"/>${[0, 1, 2, 3, 4].map(k => `<circle cx="${560 + k * 9}" cy="${277 + i * 20}" r="3" fill="${rnd() < .5 ? GN : RED}" class="n-blk" style="--d:${r1(rnd())}s;--dd:${r1(.3 + rnd() * .6)}s"/>`).join('')}`).join('')}
  <rect x="354" y="118" width="252" height="140" rx="8" fill="${SCR}" stroke="${CY}" stroke-width="3"/>
  <g class="pop" ${D(.8)}><g transform="translate(430 140)"><g class="n-gl">${GLITCH(10)}</g></g></g>
  <g class="pop" ${D(1.4)}><text x="480" y="246" ${MONO} font-size="18" fill="${RED}" text-anchor="middle">GL1TCH.exe</text></g>
  <g class="pop" ${D(2.4)}><rect x="660" y="292" width="270" height="108" rx="12" fill="${SCR}" stroke="${CY}" stroke-width="3" filter="url(#ngl)"/>${T(795, 322, 'CODE D\'ARRÊT', 18, CY)}</g>
  ${[0, 1, 2, 3, 4, 5].map(k => `<g class="pop" ${D(r1(2.6 + k * .2))}><rect x="${682 + k * 38}" y="338" width="30" height="44" rx="5" fill="#07021a" stroke="${CY}" stroke-width="2"/>${N(697 + k * 38, 369, '?', 24, CY)}</g>`).join('')}
  <g class="pop" ${D(.4)}>${nest(KIBI, 60, 230, 130, 'n-hov')}</g>
  <rect width="960" height="540" fill="${RED}" class="n-red" style="--d:1.9s"/>
</svg>` };
})();

const CINE_CSS = `
  .cine .n-shk{animation:nShk .5s linear var(--d,0s) both}
  @keyframes nShk{10%{transform:translate(-8px,4px)}25%{transform:translate(7px,-5px)}40%{transform:translate(-5px,-3px)}55%{transform:translate(4px,3px)}75%{transform:translate(-2px,2px)}100%{transform:none}}
  .cine .n-gl{animation:nGl 1.3s steps(1) infinite}@keyframes nGl{0%{transform:none}8%{transform:translate(4px,-2px)}12%{transform:translate(-5px,1px)}16%{transform:none}60%{transform:none}63%{transform:translate(3px,2px) skewX(-8deg)}67%{transform:none}}
  .cine .n-blk{animation:nBlk var(--dd,1s) steps(2) var(--d,0s) infinite}@keyframes nBlk{to{opacity:.2}}
  .cine .fadein.n-blk{animation:cnFade .3s ease var(--d,0s) both,nBlk var(--dd,1s) steps(2) calc(var(--d,0s) + .3s) infinite}
  .cine .n-hov{animation:nHov 1.7s ease-in-out infinite alternate}@keyframes nHov{to{transform:translateY(-10px)}}
  .cine .n-red{opacity:0;animation:nRed 1s ease-in-out var(--d,0s) infinite}@keyframes nRed{50%{opacity:.16}}
  .cine .n-flash{opacity:0;animation:nFlash .6s ease-out var(--d,0s) both}@keyframes nFlash{12%{opacity:.85}100%{opacity:0}}
  .cine .n-bar{transform-box:fill-box;transform-origin:0 50%;animation:nBar 2.4s cubic-bezier(.2,.9,.3,1) var(--d,0s) both}@keyframes nBar{from{transform:scaleX(0)}to{transform:scaleX(.06)}}
  .cine .n-dash{animation:nDash .6s linear infinite}@keyframes nDash{to{stroke-dashoffset:-16}}
  .cine .n-move{opacity:0;animation:nMove var(--dd,1s) linear var(--d,0s) both}
  @keyframes nMove{0%{opacity:0;transform:translate(var(--fx,0px),var(--fy,0px))}10%{opacity:1}88%{opacity:1;transform:none}100%{opacity:0;transform:none}}`;

/* ---------- Épreuve 3 : le courriel piégé (hotspot) ---------- */
const MAIL = (() => {
  const t = (x, y, s, size = 17, col = '#1b1030', w = 700) => `<text x="${x}" y="${y}" font-family="system-ui,'Segoe UI',sans-serif" font-size="${size}" font-weight="${w}" fill="${col}">${s}</text>`;
  const hit = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="6" fill="transparent"/>`;
  return `<svg viewBox="0 0 640 400" style="max-width:660px;width:100%" role="img" aria-label="Un courriel reçu dans la boîte de réception">
  <rect x="3" y="3" width="634" height="394" rx="14" fill="#f7f4ff" stroke="${VI}" stroke-width="3"/>
  <path d="M3 44 V17 a14 14 0 0 1 14 -14 H623 a14 14 0 0 1 14 14 V44Z" fill="#2a0b52"/>
  <g fill="#fff" opacity=".7"><circle cx="24" cy="24" r="5"/><circle cx="42" cy="24" r="5"/><circle cx="60" cy="24" r="5"/></g>
  ${t(84, 30, 'Boîte de réception', 16, '#fff')}
  <g data-h="exp">${hit(14, 56, 480, 30)}${t(22, 77, 'De : Service clients StreamBox', 16, '#1b1030', 700)}${t(22 + 248, 77, '&lt;securite@streambox-support.xyz&gt;', 15, '#5b4a85', 600)}</g>
  <g data-h="date">${hit(14, 88, 300, 28)}${t(22, 108, 'Date : lundi 9 décembre, 08:14', 15, '#5b4a85', 600)}</g>
  <g data-h="logo">${hit(510, 54, 116, 62)}<rect x="516" y="60" width="104" height="50" rx="10" fill="#2a0b52"/><path d="M534 72 l14 13 l-14 13z" fill="${MG}"/>${t(554, 91, 'Stream', 14, '#fff', 800)}${t(554, 106, 'Box', 13, CY, 800)}</g>
  <g data-h="objet">${hit(14, 124, 612, 34)}${t(22, 147, 'Objet : URGENT !!! Votre compte sera supprimé dans 24 h', 17, '#b0102e', 800)}</g>
  <path d="M14 166 H626" stroke="#d8cff0" stroke-width="2"/>
  ${t(22, 198, 'Bonjour cher client,', 16, '#1b1030', 600)}
  <g data-h="faute">${hit(14, 208, 560, 30)}${t(22, 229, 'Votre compte a été bloquer suite a une activitée suspecte.', 16, '#1b1030', 600)}</g>
  ${t(22, 260, 'Pour le garder, confirmez votre mot de passe immédiatement :', 16, '#1b1030', 600)}
  <g data-h="lien"><rect x="22" y="276" width="470" height="44" rx="10" fill="${MG}"/>${t(40, 304, 'Cliquez ici → http://streambox-verif.xyz/login', 16, '#fff', 800)}</g>
  <g data-h="sign">${hit(14, 340, 260, 34)}${t(22, 362, 'L\'équipe StreamBox', 16, '#1b1030', 700)}</g></svg>`;
})();

/* ---------- Épreuve 5 : le terminal binaire (custom) ---------- */
function binaryRender(api) {
  const V = [8, 4, 2, 1], TARGETS = [6, 13], on = [0, 0, 0, 0]; let t = 0;
  const BULB = '<svg viewBox="0 0 60 80" aria-hidden="true"><path class="nb-glass" d="M30 6 a22 22 0 0 1 14 39 c-4 4 -5 8 -5 12 h-18 c0 -4 -1 -8 -5 -12 a22 22 0 0 1 14 -39z"/><rect class="nb-base" x="20" y="60" width="20" height="13" rx="3"/></svg>';
  api.box.innerHTML = `<div class="nb"><p class="nb-goal"></p>
    <div class="nb-bulbs">${V.map((v, i) => `<button type="button" class="nb-bulb" data-i="${i}" aria-pressed="false" aria-label="Ampoule de valeur ${v}"><span class="nb-val">${v}</span>${BULB}<span class="nb-bit">0</span></button>`).join('')}</div>
    <p class="nb-sum"></p></div>`;
  const goal = api.box.querySelector('.nb-goal'), sumEl = api.box.querySelector('.nb-sum'), btns = [...api.box.querySelectorAll('.nb-bulb')];
  const total = () => V.reduce((s, v, i) => s + v * on[i], 0);
  const paint = () => {
    btns.forEach((b, i) => { b.classList.toggle('on', !!on[i]); b.setAttribute('aria-pressed', on[i] ? 'true' : 'false'); b.querySelector('.nb-bit').textContent = on[i]; });
    const parts = V.filter((v, i) => on[i]);
    goal.innerHTML = `Nombre ${t + 1} / ${TARGETS.length} : écris <b>${TARGETS[t]}</b> en binaire`;
    sumEl.innerHTML = `Code binaire : <b class="nb-code">${on.join('')}</b> → ${parts.length ? parts.join(' + ') : '0'} = <b>${total()}</b>`;
  };
  btns.forEach(b => b.onclick = () => { on[+b.dataset.i] ^= 1; api.sfx.click(); paint(); });
  api.setCheck(() => {
    const s = total();
    if (s !== TARGETS[t]) return { msg: `Tes ampoules allumées valent <b>${s}</b>, pas ${TARGETS[t]}. Additionne les valeurs des ampoules allumées.` };
    if (t < TARGETS.length - 1) { const done = on.join(''); t++; on.fill(0); paint(); api.sfx.good(); return { incomplete: true, msg: `Bravo ! ${TARGETS[t - 1]} s'écrit <b>${done}</b> en binaire. Deuxième nombre…` }; }
    return true;
  });
  api.validateLabel('Envoyer le code');
  paint();
}
const BIN_CSS = `.t-neon .nb{display:grid;gap:14px;justify-items:center}
  .t-neon .nb-goal{margin:0;font-size:20px;font-weight:800}.t-neon .nb-goal b{color:var(--acc2);font-size:26px}
  .t-neon .nb-bulbs{display:grid;grid-template-columns:repeat(4,minmax(0,120px));gap:12px;width:100%;justify-content:center}
  .t-neon .nb-bulb{display:grid;justify-items:center;gap:4px;padding:10px 6px 12px;border-radius:16px;border:2px solid var(--line);background:rgba(18,6,50,.7);color:var(--ink);cursor:pointer;font:inherit;transition:transform .15s,border-color .15s,box-shadow .15s}
  .t-neon .nb-bulb:hover,.t-neon .nb-bulb:focus-visible{border-color:var(--acc2);outline:none;transform:translateY(-2px)}
  .t-neon .nb-bulb svg{width:58px;height:78px}.t-neon .nb-glass{fill:#1c1240;stroke:#8b5cff;stroke-width:3;transition:fill .15s}.t-neon .nb-base{fill:#4a5070}
  .t-neon .nb-bulb.on{border-color:#ffe14d;box-shadow:0 0 24px -4px rgba(255,225,77,.6)}.t-neon .nb-bulb.on .nb-glass{fill:#ffe14d;stroke:#fff6b0}
  .t-neon .nb-val{font-family:var(--display);font-size:26px;color:var(--acc2)}
  .t-neon .nb-bit{font:800 30px/1 Consolas,'Courier New',monospace;color:var(--muted)}.t-neon .nb-bulb.on .nb-bit{color:#ffe14d}
  .t-neon .nb-sum{margin:0;font-size:19px;font-weight:700;text-align:center}.t-neon .nb-code{font-family:Consolas,'Courier New',monospace;color:#ffe14d;letter-spacing:.12em}
  @media (max-width:520px){.t-neon .nb-bulbs{gap:6px}.t-neon .nb-bulb svg{width:42px;height:56px}}`;

window.GAME = {
  id: 'num-neon',
  chapter: 1, chapterLabel: 'Numérique', level: '1re secondaire', brand: 'Escape game numérique',
  title: 'Opération Néon',
  subtitle: 'Sécurité, données et réseau',
  duration: 15,
  portal: { tab: 'num', order: 3, plus: 'Version soignée', film: 'cinematiques/num-neon.html', topics: 'Matériel · mots de passe · arnaques · HTTPS · binaire · réseau',
    blurb: 'Nouveau style « aventure » : cinématiques, chrono et Top 5. Le virus GL1TCH a éteint la ville de Néo-Byte : 6 pare-feux à rallumer avec Kibi, le chat-hologramme.',
    thumb: `<rect x="-60" y="-45" width="120" height="90" fill="#12052e"/><circle cx="0" cy="18" r="34" fill="${MG}" opacity=".8"/><circle cx="0" cy="12" r="30" fill="${YL}" opacity=".55"/><rect x="-60" y="18" width="120" height="27" fill="#0a0220"/><g stroke="${MG}" stroke-width="1.2" opacity=".8"><path d="M-60 24 H60 M-60 32 H60 M-60 43 H60 M0 18 V45 M-14 18 L-40 45 M14 18 L40 45"/></g><g transform="translate(-24 -38) scale(.42)">${PIX(KIBI_ROWS, { O: MG, L: '#ffb3ec', X: '#7d4dff', H: '#a98bff', E: CY, P: '#06021a', N: MG, M: '#06021a' }, 8)}</g>` },
  pitch: 'Le virus GL1TCH a pris le contrôle de Néo-Byte : les néons s\'éteignent un à un ! Avec Kibi, le chat-hologramme, monte jusqu\'au serveur central, ouvre les 6 pare-feux et tape le code d\'arrêt avant la panne totale.',
  theme: {
    name: 'neon', ambient: 'stars', fonts: 'family=Silkscreen:wght@400;700', display: "'Silkscreen', 'Courier New', monospace",
    vars: { '--bg1': '#06021a', '--bg2': '#2a0a4f', '--panel': 'rgba(20,8,48,.84)', '--ink': '#f3eaff', '--muted': '#b7a6d9', '--line': 'rgba(255,61,203,.24)',
      '--acc': '#ff3dcb', '--acc-ink': '#1a0016', '--acc2': '#22e1ff', '--amb': '#ff8af0', '--amb2': '#22e1ff', '--display': "'Silkscreen', 'Courier New', monospace" },
    art: ART, decor: DECOR,
  },
  css: `.t-neon .game-title{font-size:clamp(34px,7vw,80px);color:#fff;letter-spacing:.02em;text-shadow:0 0 6px #ff3dcb,0 0 20px #ff3dcb,0 0 44px #8b5cff}
    .t-neon .step-title{font-size:clamp(20px,2.8vw,30px);color:#fff;text-shadow:0 0 12px rgba(255,61,203,.75)}
    .t-neon .intro-title,.t-neon .end-title{font-size:clamp(24px,3.8vw,42px);text-shadow:0 0 16px rgba(255,61,203,.75)}
    .t-neon .panel{border:1.5px solid rgba(34,225,255,.35);box-shadow:var(--shadow),0 0 30px -10px rgba(255,61,203,.6)}
    .t-neon .chip{background:linear-gradient(90deg,#ff3dcb,#8b5cff);color:#fff}
    .t-neon .choice code,.t-neon .url{font-family:Consolas,'Courier New',monospace;font-weight:700}
    ${BIN_CSS}${CINE_CSS}`,
  hudIcon: `<svg viewBox="0 0 24 24"><path d="M7 11V8a5 5 0 0 1 10 0v3" fill="none" stroke="#22e1ff" stroke-width="2.6"/><rect x="4" y="10" width="16" height="12" rx="2" fill="#ff3dcb"/><rect x="11" y="14" width="2" height="4" fill="#1a0016"/></svg>`,
  guide: { name: 'Kibi', svg: KIBI },
  intro: {
    kicker: 'Alerte virus · Ville de Néo-Byte',
    title: 'Les néons s\'éteignent !',
    lines: [
      'Bonjour {nom} ! Moi, c\'est Kibi, le chat-hologramme de Néo-Byte. Bzzt… pardon, mon signal grésille un peu.',
      'Le virus GL1TCH a pris le contrôle de la ville : les néons s\'éteignent un à un et les pare-feux sont tombés.',
      'Pour l\'arrêter, il faut monter jusqu\'au serveur central en rallumant 6 pare-feux. Chacun te donne un chiffre du code d\'arrêt.',
      'Tu as 15 minutes avant la panne totale. Chaque erreur et chaque indice coûtent des points. Connexion… établie. C\'est parti !',
    ],
  },
  steps: [
    {
      title: 'Le hall des composants', place: 'Tour Néo-Byte · Le hall d\'accueil', type: 'sort', code: 2, scene: SC0,
      story: 'Tu as vu ? GL1TCH a fait exploser l\'ordinateur d\'accueil : les pièces d\'un côté, les programmes de l\'autre ! Pour le redémarrer, il faut séparer le matériel, qu\'on peut toucher, des logiciels, qu\'on installe et qu\'on lance.',
      mission: 'Classe chaque élément : <b>matériel</b> (hardware) ou <b>logiciel</b> (software) ?',
      bins: [
        { id: 'hw', label: 'Matériel', sub: 'hardware : on peut le toucher', color: '#22e1ff' },
        { id: 'sw', label: 'Logiciel', sub: 'software : un programme', color: '#ff3dcb' },
      ],
      items: [
        { t: 'Clavier', b: 'hw' }, { t: 'Écran', b: 'hw' },
        { t: 'Processeur', b: 'hw', why: 'Le processeur est une puce, une pièce qu\'on peut toucher : c\'est du matériel.' },
        { t: 'Clé USB', b: 'hw', why: 'La clé USB est un objet : c\'est du matériel… même si elle contient des fichiers.' },
        { t: 'Imprimante', b: 'hw' },
        { t: 'Navigateur web', b: 'sw', why: 'Le navigateur (Chrome, Firefox, Edge…) est un programme : c\'est un logiciel.' },
        { t: 'Traitement de texte', b: 'sw' },
        { t: 'Système d\'exploitation (Windows, Android…)', b: 'sw', why: 'Le système d\'exploitation est le programme qui fait fonctionner l\'appareil : c\'est un logiciel.' },
        { t: 'Antivirus', b: 'sw', why: 'Un antivirus est un programme qui protège l\'ordinateur : c\'est un logiciel.' },
        { t: 'Jeu vidéo', b: 'sw', why: 'Un jeu vidéo est un programme : c\'est un logiciel (la console, elle, est du matériel).' },
      ],
      hint: ['Le <b>matériel</b>, on peut le toucher avec les mains. Un <b>logiciel</b> est un programme : on l\'installe et on le lance sur l\'appareil.'],
      win: 'L\'ordinateur redémarre ! Le matériel, on le touche ; le logiciel, on l\'installe et on le lance.',
    },
    {
      title: 'La porte des mots de passe', place: 'Tour Néo-Byte · Étage 12', type: 'qcm', code: 9, scene: SC1,
      story: 'Tu as vu ? Le robot de GL1TCH a cassé « 123456 » en un éclair, mais il n\'arrive pas à deviner le long mot de passe. Pour verrouiller cette porte, il faut un mot de passe solide… et les bons réflexes.',
      mission: 'Réponds aux <b>4 questions</b> pour protéger ton identité numérique.',
      qs: [
        { q: 'Quel mot de passe est le plus <b>solide</b> ?', c: ['123456789', 'lucas2012', 'Pizza-Volante-7-Lune!', 'motdepasse'], ok: 2,
          bad: ['C\'est le mot de passe le plus utilisé au monde : un robot le trouve tout de suite.', 'Un prénom et une année de naissance se devinent facilement.', , 'C\'est l\'un des premiers que les pirates essaient !'],
          w: 'Long, avec des majuscules, des chiffres et des symboles : solide et facile à retenir.' },
        { q: 'Tu utilises le <b>même mot de passe</b> pour tous tes comptes. Un site se fait pirater. Que se passe-t-il ?',
          c: ['Le pirate peut essayer d\'ouvrir tous mes comptes', 'Rien : seul ce site est touché', 'Mon mot de passe change tout seul'], ok: 0, keep: true,
          bad: [, 'Les pirates essaient le mot de passe volé sur d\'autres sites : s\'il est partout le même, tout tombe.', 'Non : il faut le changer soi-même, et vite.'],
          w: 'Exact : un mot de passe différent pour chaque compte !' },
        { q: 'Ton meilleur ami te demande ton mot de passe pour t\'aider dans un jeu. Que fais-tu ?',
          c: ['Je le garde pour moi', 'Je le lui donne : c\'est mon meilleur ami', 'Je l\'écris sur un post-it collé à l\'écran'], ok: 0, keep: true,
          bad: [, 'Même à un ami, on ne donne pas son mot de passe : il est personnel, comme une brosse à dents.', 'Un post-it sur l\'écran, tout le monde peut le lire !'],
          w: 'Bien vu : un mot de passe, ça ne se prête pas.' },
        { q: 'Après ton mot de passe, le site t\'envoie un <b>code par SMS</b> à taper. Comment s\'appelle cette protection ?',
          c: ['La double authentification', 'Un cookie', 'Un pare-feu', 'Un spam'], ok: 0,
          bad: [, 'Un cookie est un petit fichier qu\'un site enregistre sur ton appareil.', 'Le pare-feu filtre ce qui entre dans un réseau et ce qui en sort.', 'Le spam, ce sont les messages indésirables.'],
          w: 'Double authentification : même avec ton mot de passe, le pirate n\'a pas le code reçu sur ton téléphone.' },
      ],
      hint: ['Un bon mot de passe est <b>long</b> (au moins 12 caractères), mélange majuscules, minuscules, chiffres et symboles, et ne contient ni prénom ni date de naissance.',
        'Un mot de passe est <b>personnel</b> et <b>différent</b> pour chaque compte.'],
      win: 'Porte verrouillée ! Un mot de passe long, varié, différent pour chaque compte et jamais partagé.',
    },
    {
      title: 'Le courriel piégé', place: 'Tour Néo-Byte · La messagerie', type: 'hotspot', code: 4, scene: SC2, need: 3,
      story: 'Tu as vu ? Ce message a l\'air officiel, mais c\'est un hameçon : on appelle ça l\'<b>hameçonnage</b> (en anglais, le <i>phishing</i>). GL1TCH veut voler les mots de passe des habitants. Repère les indices qui le trahissent !',
      mission: 'Clique sur <b>3 indices</b> qui montrent que ce courriel est une arnaque.',
      svg: MAIL,
      spots: {
        exp: { ok: true, msg: 'L\'adresse de l\'expéditeur est louche : « streambox-support.xyz » n\'est pas le site officiel.' },
        objet: { ok: true, msg: 'L\'urgence et la menace sont des pièges : on veut te faire agir vite, sans réfléchir.' },
        faute: { ok: true, msg: 'Des fautes d\'orthographe (« bloquer », « a », « activitée ») : une vraie entreprise relit ses messages.' },
        lien: { ok: true, msg: 'Le lien mène vers un faux site, sans HTTPS. Et une vraie entreprise ne demande jamais ton mot de passe par courriel.' },
        logo: { ok: false, msg: 'Le logo a l\'air vrai… mais un logo se copie très facilement : il ne prouve rien. Cherche ce qui cloche.' },
        date: { ok: false, msg: 'La date est normale : ce n\'est pas un indice.' },
        sign: { ok: false, msg: 'Une signature, c\'est normal dans un courriel : ce n\'est pas un indice à lui seul.' },
      },
      below: 'Il y a 4 indices en tout : 3 suffisent pour ouvrir le pare-feu.',
      sol: 'Les 4 indices : l\'<b>adresse de l\'expéditeur</b> (streambox-support.xyz), l\'<b>objet</b> urgent et menaçant, les <b>fautes d\'orthographe</b>, le <b>lien</b> vers un faux site qui demande le mot de passe. Le logo, la date et la signature ne sont pas des indices.',
      hint: ['Regarde bien <b>l\'adresse de l\'expéditeur</b>, le <b>ton</b> du message (urgence, menace), l\'<b>orthographe</b> et <b>où mène le lien</b>.',
        'Une vraie entreprise ne te demande jamais ton mot de passe par courriel.'],
      win: 'Arnaque démasquée ! Expéditeur louche, urgence, fautes, lien douteux : on ne clique pas, on supprime… et on prévient un adulte.',
    },
    {
      title: 'Le pont HTTPS', place: 'Tour Néo-Byte · Le pont des données', type: 'qcm', code: 0, scene: SC3,
      story: 'Tu as vu ? En HTTP, les données voyagent en clair : un espion peut les lire. Avec le S de HTTPS et le cadenas, elles sont chiffrées, illisibles. Mais attention : le cadenas ne dit pas si ce qui est écrit sur le site est vrai !',
      mission: 'Réponds aux <b>3 questions</b> sur la sécurité des sites et la fiabilité des informations.',
      qs: [
        { q: 'Sur quelle adresse peux-tu taper ton mot de passe <b>sans qu\'il voyage en clair</b> ?',
          c: ['<code>https://www.mon-ecole.be/connexion</code>', '<code>http://www.mon-ecole.be/connexion</code>', '<code>http://mon-ecole.be.connexion-rapide.xyz</code>'], ok: 0,
          bad: [, 'Il manque le « s » : en HTTP, les données voyagent en clair, sans chiffrement.', 'Pas de « s » après http, et le vrai nom du site est « connexion-rapide.xyz » : c\'est un piège !'],
          w: 'https:// et le cadenas : tes données sont chiffrées pendant le voyage.' },
        { q: 'Que veut dire le <b>S</b> de HTTPS ?',
          c: ['Sécurisé : les données sont chiffrées', 'Super : le site va plus vite', 'Site officiel : c\'est forcément le vrai site', 'Sûr : tout ce qui est écrit est vrai'], ok: 0,
          bad: [, 'Le S ne change pas la vitesse : il protège les données pendant le voyage.', 'N\'importe qui peut avoir un site en HTTPS, même un faux site.', 'Non ! HTTPS protège le transport des données, mais ne dit rien sur la vérité de ce qui est écrit.'],
          w: 'Le S veut dire « sécurisé » : les données sont chiffrées entre ton appareil et le site.' },
        { q: 'Pour un exposé sur les volcans, quelle source est la plus <b>fiable</b> ?',
          c: ['Le site d\'un musée des sciences, avec l\'auteur et la date', 'Une vidéo sans auteur : « Les volcans, ce qu\'on vous cache »', 'Un commentaire sous une publication', 'Le premier résultat, sans regarder qui l\'a écrit'], ok: 0,
          bad: [, 'Pas d\'auteur et un titre qui fait peur : prudence !', 'N\'importe qui peut écrire un commentaire : ce n\'est pas une source fiable.', 'Le premier résultat n\'est pas forcément le plus fiable : vérifie l\'auteur, la date, et compare plusieurs sources.'],
          w: 'Un auteur connu, une date, un site sérieux… et on compare avec d\'autres sources.' },
      ],
      hint: ['Regarde le début de l\'adresse : <b>https://</b> et le petit cadenas. Le S veut dire que les données sont <b>chiffrées</b> pendant le voyage.',
        'Une source fiable a un <b>auteur</b> connu, une <b>date</b>, et ce qu\'elle dit se retrouve dans d\'autres sources sérieuses.'],
      win: 'Pont sécurisé ! HTTPS protège tes données en route ; pour savoir si une info est vraie, on vérifie la source.',
    },
    {
      title: 'Le terminal binaire', place: 'Tour Néo-Byte · Salle des serveurs', type: 'custom', code: 7, scene: SC4,
      story: 'Tu as vu ? Un ordinateur ne connaît que 0 et 1 : éteint ou allumé. Chaque ampoule a une valeur : 8, 4, 2 et 1. On additionne les valeurs des ampoules allumées : 1011, c\'est 8 + 2 + 1 = 11. Le terminal te demande deux codes pour se rallumer.',
      mission: 'Clique sur les ampoules pour écrire le nombre demandé en <b>binaire</b>, puis envoie le code. Deux nombres à coder !',
      render: binaryRender,
      sol: '<b>6</b> = 4 + 2 → <b>0110</b> (ampoules 4 et 2 allumées). <b>13</b> = 8 + 4 + 1 → <b>1101</b> (ampoules 8, 4 et 1 allumées).',
      hint: ['Chaque ampoule allumée (1) ajoute sa valeur ; une ampoule éteinte (0) ne compte pas. Exemple : 1010 = 8 + 2 = 10.',
        'Commence par la plus grande valeur possible. Pour 13 : allume 8, il reste 5 ; allume 4, il reste 1 ; allume 1.'],
      win: 'Terminal rallumé ! En binaire, 1101 = 8 + 4 + 1 = 13. Un chiffre binaire s\'appelle un bit, et 8 bits forment un octet.',
    },
    {
      title: 'La carte du réseau', place: 'Tour Néo-Byte · Le toit', type: 'match', code: 1, scene: SC5,
      story: 'Tu as vu ? Pour aller de ta chambre jusqu\'à un serveur, les données passent par le Wi-Fi, la box, puis Internet. GL1TCH a effacé toutes les définitions de la carte du réseau de la ville.',
      mission: 'Associe chaque mot du <b>réseau</b> à sa définition.',
      pairs: [
        { a: 'Internet', b: 'Le réseau mondial qui relie entre eux des millions de réseaux et d\'appareils.' },
        { a: 'Serveur', b: 'Un ordinateur qui stocke des sites ou des fichiers et les envoie à ceux qui les demandent.' },
        { a: 'Box (routeur)', b: 'L\'appareil qui relie le réseau de la maison à Internet et envoie les données au bon appareil.' },
        { a: 'Adresse IP', b: 'Le numéro qui identifie un appareil sur un réseau, comme une adresse postale.', why: 'L\'adresse IP est un numéro, par exemple 192.168.1.12 : elle permet de savoir à quel appareil envoyer les données.' },
        { a: 'Wi-Fi', b: 'Une connexion sans fil, par ondes radio, entre un appareil et la box.' },
        { a: 'Cloud (nuage)', b: 'Des fichiers rangés sur des serveurs à distance, qu\'on retrouve depuis n\'importe quel appareil connecté.', why: 'Le cloud n\'est pas dans le ciel : ce sont des serveurs, ailleurs, qui gardent tes fichiers.' },
      ],
      hint: ['Suis le trajet des données : ton appareil → (sans fil : le <b>Wi-Fi</b>) → la <b>box</b> → <b>Internet</b> → le <b>serveur</b>.',
        'L\'<b>adresse IP</b> est un numéro, comme 192.168.1.12. Le <b>cloud</b>, ce sont en réalité… des serveurs, ailleurs.'],
      win: 'Carte du réseau restaurée ! Appareil, Wi-Fi, box, Internet, serveur : les données ont retrouvé leur chemin.',
    },
  ],
  final: {
    title: 'Le serveur central', scene: SC6,
    story: 'Tu y es, {nom} ! GL1TCH s\'est enfermé dans le serveur central. Tape le code d\'arrêt et la ville retrouve sa lumière !',
    mission: 'Tape le code d\'arrêt : les <b>6 chiffres</b> récupérés, dans l\'ordre des verrous (du verrou 1 au verrou 6).',
    success: 'Virus neutralisé, {nom} !',
    outro: 'Le serveur redémarre, GL1TCH s\'efface en mille pixels et les néons de Néo-Byte se rallument un à un. Merci, {nom} : tu es un vrai pro de la sécurité numérique !',
  },
  recap: [
    'Le matériel (hardware) se touche ; le logiciel (software) est un programme qu\'on installe et qu\'on lance.',
    'Un bon mot de passe est long, varié, différent pour chaque compte et jamais partagé. La double authentification ajoute un code.',
    'L\'hameçonnage : expéditeur louche, urgence, fautes, lien douteux. On ne clique pas, on supprime et on prévient un adulte.',
    'HTTPS (et le cadenas) chiffre les données en route, mais ne garantit pas que l\'information est vraie : on vérifie la source.',
    'Le binaire : un bit vaut 0 ou 1, 8 bits forment un octet ; avec 8, 4, 2, 1, on écrit les nombres (1101 = 13).',
    'Le réseau : appareil, Wi-Fi, box (routeur), Internet, serveur, adresse IP et cloud.',
  ],
};
})();
