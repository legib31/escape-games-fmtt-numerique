/* « L'atelier en panne » : cinématiques et nouveau décor des deux versions (10 min et 25-30 min).
   Chargé APRÈS cine/cine.js (window.CINE) et AVANT le jeu : atelier.py l'ajoute aux deux versions.
   Le jeu lit window.ATELIER10 (version courte) ou window.ATELIER30 (version complète) :
     look  : classes ajoutées au <body> (le style est dans atelier10/look.css)
     decor : dessin SVG plein écran derrière le jeu
     intro, final : { scene, place, title } ; final a aussi winScene, winPlace, winTitle
     steps : { n° de l'épreuve dans ALL : { scene, place, title } } ; order : ordre des épreuves (page des cinématiques)
   Scène 960 × 540, contenu important entre y = 80 et y = 460 (bandes noires du cinéma).
   Règle : une animation CSS remplace l'attribut transform du même élément,
   donc toujours <g transform="…"><g class="pop">…</g></g>. */
(function () {
'use strict';
const {r1,SVG0,nest,glow,blur,tag,check,cross}=window.CINE.h;
const FT='font-family="Nunito,sans-serif" font-weight="900"';
const TXT=(x,y,s,size=16,fill='#fff',extra='')=>`<text x="${x}" y="${y}" ${FT} font-size="${size}" fill="${fill}" text-anchor="middle" ${extra}>${s}</text>`;

/* ---------- Boulon (même dessin que dans le jeu, viewBox 0 0 200 250) ---------- */
const MOUTH={sad:'M84 94 Q100 84 116 94',ok:'M86 90 H114',happy:'M82 86 Q100 102 118 86',wow:'M92 90 a8 7 0 1 0 16 0 a8 7 0 1 0 -16 0'};
const mouth=(m,cls='',st='')=>`<path d="${MOUTH[m]}" fill="none" stroke="#7ff0ff" stroke-width="4" stroke-linecap="round" class="${cls}" style="${st}"/>`;
const eyes=(c,cls='',st='')=>`<g fill="${c}" class="${cls}" style="${st}"><circle cx="82" cy="72" r="9"/><circle cx="118" cy="72" r="9"/></g>`;
/* hélices du ventilateur (le cercle invisible garde le centre de rotation au milieu) */
const BLADES=`<circle r="34" fill="none"/>${[0,120,240].map(a=>`<ellipse cy="-17" rx="8" ry="15" fill="#ffd400" transform="rotate(${a})"/>`).join('')}<circle r="6" fill="#c9d4ff"/>`;
const fan=(spin,dd=.45,cls='',st='')=>`<g transform="translate(100 172)"><g class="${cls}" style="${st}"><g class="${spin?'spin':''}" style="--dd:${dd}s">${BLADES}</g></g></g>`;
const BOULON=(o={})=>`<svg viewBox="0 0 200 250">
 <line x1="100" y1="34" x2="100" y2="10" stroke="#2346d6" stroke-width="5"/><circle cx="100" cy="9" r="8" fill="${o.ant||'#ffd400'}"/>
 <rect x="42" y="34" width="116" height="84" rx="22" fill="#c9d4ff" stroke="#2346d6" stroke-width="5"/>
 <rect x="28" y="62" width="14" height="28" rx="5" fill="#2346d6"/><rect x="158" y="62" width="14" height="28" rx="5" fill="#2346d6"/>
 <rect x="58" y="50" width="84" height="52" rx="14" fill="#141a33"/>
 ${o.eyes||eyes('#7ff0ff')}${o.mouth||mouth(o.m||'ok')}
 <rect x="88" y="118" width="24" height="12" fill="#2346d6"/>
 <rect x="48" y="128" width="104" height="92" rx="18" fill="#c9d4ff" stroke="#2346d6" stroke-width="5"/>
 <rect x="20" y="138" width="26" height="60" rx="13" fill="#2346d6"/><rect x="154" y="138" width="26" height="60" rx="13" fill="#2346d6"/>
 <circle cx="100" cy="172" r="32" fill="#141a33" stroke="#2346d6" stroke-width="5"/>
 ${o.fan!=null?o.fan:fan(o.spin)}
 <rect x="62" y="220" width="26" height="22" rx="6" fill="#2346d6"/><rect x="112" y="220" width="26" height="22" rx="6" fill="#2346d6"/>
 ${o.extra||''}</svg>`;

/* ---------- L'atelier : panneau perforé, outils, lampes, sol avec ruban de sécurité ---------- */
const TOOLS=`<g stroke="#3d2a12" stroke-width="2.5" stroke-linejoin="round">
 <g transform="translate(140 124) rotate(-8)"><rect x="-5" y="0" width="11" height="96" rx="4" fill="#c0843f"/><rect x="-27" y="-14" width="54" height="21" rx="4" fill="#868e96"/></g>
 <g transform="translate(250 126)"><path d="M0 2 H122 V30 L0 58Z" fill="#ced4da"/><path d="M4 56 l8 -4 l0 4 l8 -4 l0 4 l8 -4 l0 4 l8 -4 l0 4 l8 -4 l0 4 l8 -4 l0 4 l8 -4 l0 4 l8 -4 l0 4 l8 -4 l0 4 l8 -4 l0 4 l8 -4 l0 4 l8 -4 l0 4 l8 -4" fill="none" stroke-width="1.6"/><rect x="-38" y="-6" width="44" height="58" rx="15" fill="#e8590c"/><rect x="-27" y="9" width="21" height="27" rx="9" fill="#b88a52"/></g>
 <g transform="translate(470 118) rotate(10)"><rect x="-6" y="16" width="13" height="104" rx="5" fill="#adb5bd"/><path d="M-19 0 a19 19 0 1 0 38 0 l-9 0 l0 12 l-20 0 l0 -12z" fill="#adb5bd"/></g>
 <g transform="translate(570 116)"><rect x="-10" y="0" width="20" height="52" rx="8" fill="#e03131"/><rect x="-3.5" y="52" width="7" height="68" fill="#ced4da"/></g>
 <g transform="translate(660 120)" fill="none" stroke-linecap="round"><path d="M-5 0 L-14 64 M5 0 L14 64" stroke="#495057" stroke-width="9"/><path d="M-14 64 L-22 130 M14 64 L22 130" stroke="#1971c2" stroke-width="13"/></g>
 <g transform="translate(790 190)"><rect x="-34" y="-34" width="68" height="68" rx="16" fill="#ffd400"/><circle r="13" fill="#141a33"/><rect x="33" y="18" width="62" height="11" fill="#ffe066"/></g>
</g>`;
const WS=(p,o={})=>{const lit=o.lit!==false,lc=o.lampCls||'';
 return `<defs>
 <linearGradient id="${p}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#121a3d"/><stop offset=".75" stop-color="#22306b"/><stop offset="1" stop-color="#2a3a80"/></linearGradient>
 <linearGradient id="${p}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6b5538"/><stop offset="1" stop-color="#3a2d1d"/></linearGradient>
 <linearGradient id="${p}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3bf" stop-opacity=".4"/><stop offset="1" stop-color="#fff3bf" stop-opacity="0"/></linearGradient>
 <pattern id="${p}h" width="24" height="24" patternUnits="userSpaceOnUse"><circle cx="12" cy="12" r="2.8" fill="#6e4b22"/></pattern>
 <pattern id="${p}t" width="34" height="34" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="17" height="34" fill="#ffd400"/><rect x="17" width="17" height="34" fill="#141a33"/></pattern>
 ${glow(p+'g',6)}${blur(p+'b',8)}</defs>
 <rect width="960" height="540" fill="url(#${p}w)"/>
 <rect x="60" y="96" width="840" height="204" rx="8" fill="#b88a52"/><rect x="60" y="96" width="840" height="204" rx="8" fill="url(#${p}h)"/>
 <rect x="60" y="96" width="840" height="204" rx="8" fill="none" stroke="#7a5426" stroke-width="5"/>
 ${o.tools===false?'':TOOLS}
 <rect y="40" width="960" height="26" fill="#0b1030"/>
 ${[240,720].map(x=>`<path d="M${x} 66 V98" stroke="#0b1030" stroke-width="4"/><path d="M${x-30} 118 L${x-14} 98 H${x+14} L${x+30} 118Z" fill="#2b3036"/><ellipse cx="${x}" cy="118" rx="30" ry="6" fill="#4a5070"/>${lit?`<g ${lc}><ellipse cx="${x}" cy="118" rx="30" ry="6" fill="#fff6c8"/><path d="M${x-30} 118 L${x-210} 404 H${x+210} L${x+30} 118Z" fill="url(#${p}c)"/></g>`:''}`).join('')}
 <rect y="404" width="960" height="136" fill="url(#${p}f)"/>
 <rect y="397" width="960" height="14" fill="url(#${p}t)"/><path d="M0 397 H960 M0 411 H960" stroke="#0b1030" stroke-width="2"/>
 ${lit?'':`<rect width="960" height="540" fill="#050a24" opacity="${o.dim==null?.42:o.dim}"/>`}`};

/* ---------- Petits dessins ---------- */
const BEACON=(x,y,c,d,p)=>`<g transform="translate(${x} ${y})"><rect x="-14" y="6" width="28" height="12" rx="3" fill="#343a40"/><path d="M-12 8 a12 14 0 0 1 24 0z" fill="${c}"/><g class="blink" style="--d:${d}s;--dd:.5s"><circle cy="-2" r="22" fill="${c}" opacity=".55" filter="url(#${p}b)"/></g></g>`;
/* batterie de Boulon ; fill : classe et style de la charge jaune */
const BATT=(x,y,cls='',st='',s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="-27" y="-44" width="54" height="88" rx="10" fill="#0a1030" stroke="#c5d3ff" stroke-width="4"/><rect x="-10" y="-54" width="20" height="10" rx="3" fill="#c5d3ff"/><g class="${cls}" style="${st}"><rect x="-19" y="-36" width="38" height="72" rx="6" fill="#ffd400"/><path d="M5 -24 L-9 3 H1 L-4 25 L11 -4 H1Z" fill="#141a33"/></g></g>`;
const LOUPE=`<circle r="44" fill="#a5d8ff" fill-opacity=".22" stroke="#141a33" stroke-width="10"/><circle r="44" fill="none" stroke="#ffd400" stroke-width="5"/><path d="M32 32 L70 70" stroke="#141a33" stroke-width="18" stroke-linecap="round"/><path d="M35 35 L68 68" stroke="#c0843f" stroke-width="10" stroke-linecap="round"/>`;
/* un élève de l'atelier, debout sur le sol (y = 404), bras droit tendu ; o.tool : outil dans la main (0,0 = la main) */
const KID=(x,o={})=>{const sk=o.sk||'#f1c27d',c=o.c||'#4dabf7',pc=o.pc||'#34406b',hc=o.hc||'#5c3a1a';
 const gl=o.gl?`<g fill="#a5d8ff" fill-opacity=".6" stroke="#141a33" stroke-width="2.5"><rect x="-17" y="-157" width="15" height="12" rx="4"/><rect x="3" y="-157" width="15" height="12" rx="4"/></g><path d="M-2 -151 H3" stroke="#141a33" stroke-width="2.5"/>`:'';
 return `<g transform="translate(${x} 404)">
 <ellipse cy="2" rx="36" ry="7" fill="#000" opacity=".25"/>
 <rect x="-15" y="-62" width="12" height="60" rx="5" fill="${pc}"/><rect x="3" y="-62" width="12" height="60" rx="5" fill="${pc}"/>
 <rect x="-20" y="-8" width="19" height="9" rx="4" fill="#212529"/><rect x="2" y="-8" width="19" height="9" rx="4" fill="#212529"/>
 ${o.hair==='long'?`<path d="M-23 -154 C-32 -128 -28 -104 -14 -96 L-10 -124Z" fill="${hc}"/>`:''}
 <rect x="-22" y="-126" width="44" height="70" rx="15" fill="${c}"/>${o.apron?`<path d="M-14 -114 H14 V-58 H-14Z" fill="#495057"/>`:''}
 <path d="M-16 -112 L-24 -80" stroke="${c}" stroke-width="12" stroke-linecap="round"/><circle cx="-25" cy="-76" r="6" fill="${sk}"/>
 <path d="M14 -114 L34 -98 L52 -98" stroke="${c}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round" fill="none"/><circle cx="56" cy="-98" r="6.5" fill="${sk}"/>
 <rect x="-5" y="-136" width="10" height="12" fill="${sk}"/><circle cy="-150" r="22" fill="${sk}"/>
 <path d="M-22 -150 C-25 -178 24 -180 22 -152 C14 -164 -6 -168 -22 -150Z" fill="${hc}"/>
 <circle cx="-7" cy="-150" r="2.6" fill="#141a33"/><circle cx="9" cy="-150" r="2.6" fill="#141a33"/>
 <path d="M-4 -139 q5 4 10 0" stroke="#141a33" stroke-width="2" fill="none" stroke-linecap="round"/>
 ${gl}<g transform="translate(56 -98)">${o.tool||''}</g></g>`};
const DRILL=`<rect x="-10" y="-12" width="42" height="19" rx="6" fill="#f08c00" stroke="#141a33" stroke-width="2"/><rect x="-6" y="4" width="13" height="22" rx="4" fill="#495057"/><rect x="32" y="-6" width="10" height="8" fill="#495057"/><rect x="42" y="-4" width="20" height="4" fill="#ced4da"/>`;
const SAW=`<rect x="-9" y="-10" width="17" height="24" rx="7" fill="#e8590c" stroke="#141a33" stroke-width="2"/><path d="M8 -6 H74 V8 L8 15Z" fill="#ced4da" stroke="#495057" stroke-width="2"/>`;
const BENCH=(x,w=160)=>`<g transform="translate(${x} 404)"><rect x="${-w/2+12}" y="-86" width="12" height="86" fill="#8b5a2b"/><rect x="${w/2-24}" y="-86" width="12" height="86" fill="#8b5a2b"/><rect x="${-w/2}" y="-100" width="${w}" height="15" rx="3" fill="#c8955f" stroke="#7a5426" stroke-width="3"/><rect x="${-w/2+20}" y="-112" width="${w-40}" height="12" rx="2" fill="#e9c38a" stroke="#b08a4f" stroke-width="2"/></g>`;
const SIGN={
 gl:`<circle r="30" fill="#1971c2" stroke="#fff" stroke-width="4"/><g fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round"><rect x="-21" y="-8" width="17" height="14" rx="5"/><rect x="4" y="-8" width="17" height="14" rx="5"/><path d="M-4 -3 H4 M-21 -4 L-26 -9 M21 -4 L26 -9"/></g>`,
 gv:`<circle r="30" fill="#1971c2" stroke="#fff" stroke-width="4"/><g fill="#fff"><rect x="-12" y="-6" width="25" height="26" rx="7"/>${[-11,-4,3,10].map(x=>`<rect x="${x-3}" y="-21" width="7" height="20" rx="3.5"/>`).join('')}<rect x="-22" y="-4" width="8" height="17" rx="4" transform="rotate(-32 -18 4)"/></g>`,
 el:`<path d="M0 -32 L34 27 H-34Z" fill="#ffd400" stroke="#141a33" stroke-width="4" stroke-linejoin="round"/><path d="M4 -13 L-8 8 H0 L-4 21 L10 0 H2Z" fill="#141a33"/>`
};
/* composants électriques (épreuve du circuit) */
const COMP={
 pile:`<rect x="-27" y="-13" width="48" height="26" rx="5" fill="#212529"/><rect x="-27" y="-13" width="20" height="26" rx="5" fill="#f08c00"/><rect x="-14" y="-13" width="7" height="26" fill="#f08c00"/><rect x="21" y="-6" width="7" height="12" rx="2" fill="#adb5bd"/><text x="7" y="6" ${FT} font-size="16" fill="#fff" text-anchor="middle">+</text>`,
 inter:`<rect x="-30" y="4" width="60" height="12" rx="4" fill="#495057"/><circle cx="-19" cy="4" r="5.5" fill="#141a33"/><circle cx="19" cy="4" r="5.5" fill="#141a33"/><path d="M-19 4 L14 -18" stroke="#e03131" stroke-width="6" stroke-linecap="round"/>`,
 moteur:`<circle r="19" fill="#e9ecef" stroke="#495057" stroke-width="4"/><text y="7" ${FT} font-size="20" fill="#495057" text-anchor="middle">M</text><rect x="19" y="-3" width="12" height="6" fill="#adb5bd"/>`,
 gomme:`<g transform="rotate(-12)"><rect x="-26" y="-13" width="52" height="26" rx="6" fill="#f783ac"/><rect x="-2" y="-13" width="28" height="26" rx="6" fill="#4dabf7"/><rect x="-2" y="-13" width="8" height="26" fill="#4dabf7"/></g>`,
 bouchon:`<path d="M-15 -17 H15 L12 17 H-12Z" fill="#c0843f" stroke="#7a5426" stroke-width="2.5"/><g fill="#7a5426"><circle cx="-5" cy="-6" r="2"/><circle cx="6" cy="2" r="2"/><circle cx="-3" cy="9" r="2"/></g>`
};
const CCARD=(k,lab)=>`<rect x="-48" y="-42" width="96" height="84" rx="14" fill="#fff" stroke="#c5d3ff" stroke-width="3"/><g transform="translate(0 -8)">${COMP[k]}</g>${TXT(0,31,lab,13,'#141a33')}`;
/* la boîte à outils rouge de Boulon (origine : milieu du haut de la caisse) */
const TBOX=lid=>`<rect x="-180" y="0" width="360" height="110" rx="12" fill="#e03131" stroke="#8a1c1c" stroke-width="5"/><rect x="-180" y="34" width="360" height="9" fill="#8a1c1c"/>${[-140,140].map(x=>`<rect x="${x-12}" y="22" width="24" height="26" rx="4" fill="#adb5bd" stroke="#495057" stroke-width="2"/>`).join('')}${lid?'':`<path d="M-62 0 V-26 H62 V0" fill="none" stroke="#495057" stroke-width="12" stroke-linejoin="round"/>`}`;
const LOCK=`<path d="M-14 -8 V-22 a14 14 0 0 1 28 0 V-8" stroke="#868e96" stroke-width="7" fill="none"/><rect x="-25" y="-10" width="50" height="42" rx="9" fill="#ffd400" stroke="#c9a600" stroke-width="3"/><circle cy="7" r="6" fill="#141a33"/><rect x="-3" y="9" width="6" height="13" rx="2" fill="#141a33"/>`;
const TILE=(s,bg='#ffd400')=>`<rect x="-23" y="-28" width="46" height="56" rx="9" fill="${bg}" stroke="#fff" stroke-width="4"/><text y="14" text-anchor="middle" font-family="'Baloo 2',Nunito,sans-serif" font-weight="800" font-size="38" fill="#141a33">${s}</text>`;
const confetti=(n,d0)=>{const cols=['#ffd400','#2346d6','#14a05a','#e64980','#4dabf7'];return Array.from({length:n},(_,i)=>`<rect x="${r1(20+i*(920/n))}" y="40" width="${8+i%3*3}" height="${12+i%2*6}" rx="2" fill="${cols[i%5]}" class="conf" style="--d:${r1(d0+(i*37%100)/60)}s;--dd:${r1(2.4+(i%4)*.3)}s;--cy:${380+(i*53%120)}px;--cr:${(i%2?1:-1)*(360+i*20)}deg"/>`).join('')};

/* =====================================================================
   0. Introduction — Boulon surchauffe, le courant saute, les batteries se vident
   ===================================================================== */
const SC_INTRO=(()=>{const p='ai',BX=230,BY=150,BW=200,s=BW/200;
 const puff=(x,y,r,d)=>`<circle cx="${r1(BX+x*s)}" cy="${r1(BY+y*s)}" r="${r}" fill="#ced4da" class="puff" style="--d:${d}s;--dd:2s"/>`;
 const spark=(x,y,sx,sy,d)=>`<path d="M${x} ${y} l6 -10 l4 8 l8 -12" stroke="#ffe066" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round" class="spark" style="--d:${d}s;--sx:${sx}px;--sy:${sy}px" filter="url(#${p}g)"/>`;
 const boulon=BOULON({
  eyes:eyes('#7ff0ff','out','--o:2.7s')+eyes('#5a7f8a','fadein','--d:2.7s;--dd:.2s'),
  mouth:mouth('happy','out','--o:1.4s')+mouth('sad','fadein','--d:1.4s;--dd:.3s'),
  fan:fan(true,.3,'out','--o:2.7s')+fan(false,0,'fadein','--d:2.7s;--dd:.2s'),
  ant:'#ffd400'});
 return {dur:7600,title:5900,sfx:[[200,'motor'],[1400,'rumble'],[1800,'bad'],[2250,'zap'],[2700,'powerdown'],[3050,'alarm'],[3200,'beep'],[3500,'beep'],[3800,'beep'],[4100,'beep'],[4500,'pop']],svg:`${SVG0}${WS(p,{lampCls:'class="light" style="--d:2.7s;--dd:.25s"'})}
 <g transform="translate(560 404)"><rect x="-120" y="-100" width="240" height="15" rx="3" fill="#c8955f" stroke="#7a5426" stroke-width="3"/><rect x="-108" y="-86" width="12" height="86" fill="#8b5a2b"/><rect x="96" y="-86" width="12" height="86" fill="#8b5a2b"/></g>
 <g transform="translate(520 132)"><rect x="-16" y="0" width="32" height="160" rx="16" fill="#fff" stroke="#141a33" stroke-width="4"/>
  ${[30,60,90,120].map(y=>`<path d="M16 ${y} h-10" stroke="#141a33" stroke-width="3"/>`).join('')}
  <circle cy="168" r="25" fill="#e03131" stroke="#141a33" stroke-width="4"/>
  <g transform="translate(0 160)"><g class="grow" style="--d:.5s;--dd:1.7s"><rect x="-8" y="-150" width="16" height="152" rx="8" fill="#e03131"/></g></g></g>
 <g class="out" style="--o:4.2s">${tag(650,146,'Trop chaud !',1.9,'#e03131','#fff',22)}</g>
 <g class="shk" style="--d:1.5s">${nest(boulon,BX,BY,BW,'')}</g>
 ${puff(150,24,12,1.4)}${puff(162,18,9,1.9)}${puff(140,14,8,2.4)}
 ${spark(BX+92,BY+6,-26,-24,2.25)}${spark(BX+104,BY+4,28,-20,2.3)}${spark(BX+60,BY+60,-34,6,2.35)}
 <rect width="960" height="540" fill="#050a24" class="dark" style="--d:2.7s;--dd:.25s;--to:.56"/>
 <g class="fadein" style="--d:2.9s;--dd:.2s">${BEACON(880,112,'#ff3b30',2.9,p)}</g>
 <g transform="translate(760 232)"><g class="fadein" style="--d:2.9s;--dd:.3s"><rect x="-160" y="-44" width="320" height="168" rx="18" fill="#0b1030" stroke="#3d55c4" stroke-width="4"/>${TXT(0,-16,'BATTERIES DE BOULON',15,'#c5d3ff','letter-spacing="2"')}</g></g>
 <g class="fadein" style="--d:2.9s;--dd:.3s">${[0,1,2,3].map(i=>BATT(655+i*70,290,'out',`--o:${r1(3.15+i*.3)}s`,.9)).join('')}</g>
 <g transform="translate(760 372)"><g class="pop" style="--d:4.3s">${TXT(0,0,'0 %',30,'#ff6b6b')}</g></g>
 <rect width="960" height="540" fill="#ff2a2a" class="alarm" style="--d:3s;--ao:.13"/>
 ${tag(480,96,'Boulon est en panne : ses batteries sont vides !',4.5,'#ffd400','#141a33',23)}
 </svg>`};
})();

/* =====================================================================
   1. Sécurité — la loupe de l'inspecteur passe sur les postes de l'atelier
   ===================================================================== */
const SC_SECU=(()=>{const p='a1';
 /* trajet de la loupe en trois arrêts */
 const A=[300,268],B=[492,404],C=[716,268];
 const loupe=`<g transform="translate(${A[0]} ${A[1]})"><g class="pop" style="--d:1s"><g class="go" style="--d:1.75s;--dd:.5s;--tx:${B[0]-A[0]}px;--ty:${B[1]-A[1]}px"><g class="go" style="--d:2.55s;--dd:.5s;--tx:${C[0]-B[0]}px;--ty:${C[1]-B[1]}px">${LOUPE}</g></g></g></g>`;
 return {dur:6800,title:5200,sfx:[[300,'pop'],[450,'pop'],[600,'pop'],[1000,'whoosh'],[1450,'bad'],[1800,'whoosh'],[2250,'bad'],[2600,'whoosh'],[3050,'good'],[3700,'chime']],svg:`${SVG0}${WS(p,{lit:false,dim:.3,tools:false})}
 ${[['gl',390],['gv',480],['el',570]].map(([k,x],i)=>`<g transform="translate(${x} 168)"><g class="pop" style="--d:${r1(.3+i*.15)}s">${SIGN[k]}</g></g>`).join('')}
 ${TXT(480,234,'SÉCURITÉ À L\'ATELIER',16,'#3d2a12','letter-spacing="2"')}
 ${BENCH(352,170)}${KID(230,{c:'#e64980',hc:'#2b1a0e',hair:'long',tool:DRILL})}
 ${BENCH(780,170)}${KID(652,{c:'#40c057',sk:'#c68642',hc:'#141a33',gl:true,apron:true,tool:SAW})}
 <path d="M404 452 C436 420 466 462 500 436 S560 418 600 446" stroke="#f76707" stroke-width="7" fill="none" stroke-linecap="round"/><rect x="594" y="438" width="24" height="16" rx="4" fill="#343a40" transform="rotate(20 606 446)"/>
 ${loupe}
 ${cross(300,196,1.45,24)}${cross(560,410,2.25,22)}${check(740,196,3.05,24)}
 <g class="mv" style="--d:.5s;--dd:.8s;--fx:-200px">${nest(BOULON({m:'wow'}),2,300,120,'')}</g>
 ${tag(480,96,'Inspecte l\'atelier : où sont les dangers ?',3.6,'#ffd400','#141a33',24)}
 </svg>`};
})();

/* =====================================================================
   2. Mot de passe — l'ordinateur verrouillé et les indices sur le bureau
   ===================================================================== */
const SC_MDP=(()=>{const p='a2';
 const photo=`<rect x="-48" y="-42" width="96" height="80" rx="5" fill="#8b5a2b"/><rect x="-39" y="-33" width="78" height="62" fill="#a5d8ff"/>
  <g transform="translate(0 6)"><path d="M-17 -10 L-13 -26 L-3 -16 Z M17 -10 L13 -26 L3 -16 Z" fill="#f08c00"/><circle r="17" fill="#f08c00"/><circle cx="-6" cy="-2" r="2.6" fill="#141a33"/><circle cx="6" cy="-2" r="2.6" fill="#141a33"/><path d="M-3 5 h6 l-3 3z" fill="#e64980"/><path d="M-20 4 h-12 M-20 8 h-11 M20 4 h12 M20 8 h11" stroke="#141a33" stroke-width="1.5"/></g>
  <path d="M-12 38 L-20 60 M12 38 L20 60" stroke="#5c3a1a" stroke-width="5"/>`;
 const card=`<path d="M-44 34 L-44 -30 L0 -40 L0 24Z" fill="#fff" stroke="#e64980" stroke-width="3" stroke-linejoin="round"/><path d="M0 -40 L44 -30 L44 34 L0 24Z" fill="#ffdeeb" stroke="#e64980" stroke-width="3" stroke-linejoin="round"/>
  <g transform="translate(-22 -2)"><rect x="-13" y="0" width="26" height="16" rx="3" fill="#f783ac"/><rect x="-13" y="0" width="26" height="5" fill="#fff"/><path d="M-6 0 v-8 M0 0 v-10 M6 0 v-8" stroke="#ffd400" stroke-width="3" stroke-linecap="round"/></g>${TXT(22,8,'40',20,'#c2255c')}`;
 const postit=`<rect x="-36" y="-34" width="72" height="68" fill="#fff176" stroke="#e6c200" stroke-width="2"/><path d="M-26 -16 h46 M-26 -2 h38 M-26 12 h44" stroke="#5c4d00" stroke-width="3" stroke-linecap="round"/>`;
 const q=(x,y,d)=>`<g transform="translate(${x} ${y})"><g class="pop" style="--d:${d}s"><circle r="19" fill="#ffd400" stroke="#141a33" stroke-width="3"/>${TXT(0,9,'?',24,'#141a33')}</g></g>`;
 return {dur:6800,title:5200,sfx:[[300,'beep'],[500,'tick'],[650,'tick'],[800,'tick'],[950,'tick'],[1100,'tick'],[1250,'tick'],[1550,'bad'],[2200,'pop'],[2500,'pop'],[2800,'pop'],[3150,'tick'],[3350,'tick'],[3550,'tick'],[3900,'chime']],svg:`${SVG0}${WS(p,{lit:false,dim:.4})}
 <rect x="120" y="334" width="720" height="16" rx="4" fill="#c8955f" stroke="#7a5426" stroke-width="3"/><rect x="140" y="350" width="680" height="54" fill="#a8733f"/><path d="M480 350 V404" stroke="#7a5426" stroke-width="3"/><rect x="290" y="368" width="60" height="9" rx="4" fill="#7a5426"/><rect x="610" y="368" width="60" height="9" rx="4" fill="#7a5426"/>
 <path d="M462 306 L452 334 H508 L498 306Z" fill="#343a40"/>
 <g class="shk" style="--d:1.5s">
  <rect x="320" y="122" width="320" height="188" rx="14" fill="#1d2333" stroke="#0b1030" stroke-width="4"/>
  <rect x="334" y="136" width="292" height="160" rx="6" fill="#2346d6"/>
  <g transform="translate(480 172)"><rect x="-16" y="-6" width="32" height="24" rx="4" fill="#ffd400"/><path d="M-9 -6 v-6 a9 9 0 0 1 18 0 v6" stroke="#ffd400" stroke-width="5" fill="none"/></g>
  ${TXT(480,216,'MOT DE PASSE',15,'#c5d3ff','letter-spacing="3"')}
  <rect x="380" y="228" width="200" height="34" rx="8" fill="#fff"/>
  ${[0,1,2,3,4,5].map(i=>`<g transform="translate(${408+i*29} 245)"><g class="pop" style="--d:${r1(.45+i*.15)}s"><circle r="7" fill="#141a33"/></g></g>`).join('')}
  <g transform="translate(480 280)"><g class="pop" style="--d:1.55s"><rect x="-110" y="-13" width="220" height="26" rx="13" fill="#e03131"/>${TXT(0,5,'Mot de passe incorrect',14)}</g></g>
 </g>
 <g transform="translate(700 196) rotate(9)"><g class="pop" style="--d:2.2s">${postit}</g></g>
 <g transform="translate(240 276)"><g class="pop" style="--d:2.5s">${photo}</g></g>
 <g transform="translate(740 296)"><g class="pop" style="--d:2.8s">${card}</g></g>
 ${q(738,150,3.15)}${q(284,226,3.35)}${q(786,250,3.55)}
 <g class="mv" style="--d:.5s;--dd:.8s;--fx:-200px">${nest(BOULON({m:'wow'}),18,286,110,'')}</g>
 ${tag(480,96,'Les indices sont sur le bureau…',3.9,'#ffd400','#141a33',24)}
 </svg>`};
})();

/* =====================================================================
   3. Messages piégés — les messages arrivent, un hameçon en pêche certains
   ===================================================================== */
const SC_MSG=(()=>{const p='a3',X=410;
 const MSG=(i,from,av,col,l1,l2,d)=>{const y=172+i*66;return `<g transform="translate(${X} ${y})"><g class="mv" style="--d:${d}s;--dd:.45s;--fy:26px">
  <rect x="-98" y="0" width="196" height="58" rx="14" fill="#fff" stroke="#c5d3ff" stroke-width="2"/>
  <circle cx="-78" cy="17" r="11" fill="${col}"/>${TXT(-78,22,av,13)}
  <text x="-61" y="22" ${FT} font-size="12" fill="#2346d6">${from}</text>
  <text x="-88" y="40" ${FT} font-size="12" fill="#141a33">${l1}</text><text x="-88" y="53" ${FT} font-size="12" fill="#141a33">${l2}</text></g></g>`};
 const bad=i=>`<g class="fadein" style="--d:2.95s;--dd:.2s"><rect x="${X-104}" y="${166+i*66}" width="208" height="70" rx="18" fill="none" stroke="#ff3b30" stroke-width="5"/></g>`;
 return {dur:7000,title:5400,sfx:[[400,'beep'],[900,'beep'],[1400,'beep'],[1900,'beep'],[2450,'whoosh'],[2950,'bad'],[3250,'bad'],[3450,'good'],[3650,'bad'],[3850,'good'],[4300,'chime']],svg:`${SVG0}${WS(p,{lit:false,dim:.45})}
 <g transform="translate(${X} 270)"><g class="mv" style="--d:.1s;--dd:.6s;--fy:60px">
  <rect x="-124" y="-176" width="248" height="356" rx="30" fill="#1d2333" stroke="#0b1030" stroke-width="5"/>
  <rect x="-110" y="-150" width="220" height="308" rx="10" fill="#e9eefb"/>
  <path d="M-110 -140 a10 10 0 0 1 10 -10 H100 a10 10 0 0 1 10 10 V-114 H-110Z" fill="#2346d6"/>
  ${TXT(0,-126,'Messagerie de Boulon',14)}<circle cy="166" r="7" fill="#495057"/></g></g>
 ${MSG(0,'Super Cadeau','?','#e03131','Tu as gagné un cadeau !','Clique vite ici >>>',.5)}
 ${MSG(1,'Ta prof','P','#2346d6','Lunettes de protection','pour l\'atelier lundi.',1)}
 ${MSG(2,'Service Jeux','?','#e03131','Ton compte va fermer !','Envoie ton mot de passe.',1.5)}
 ${MSG(3,'Maman','M','#e64980','Je viens te chercher','à 16 h devant l\'école.',2)}
 <g transform="translate(${X+84} 196)"><g class="mv" style="--d:2.45s;--dd:.55s;--fy:-210px"><path d="M0 -240 V-16" stroke="#dee2e6" stroke-width="2.5"/><path d="M0 -18 V6 a12 12 0 0 1 -24 0 l-5 -8" fill="none" stroke="#adb5bd" stroke-width="5" stroke-linecap="round"/></g></g>
 ${bad(0)}${bad(2)}
 ${cross(X+140,201,3.25,20)}${check(X+140,267,3.45,20)}${cross(X+140,333,3.65,20)}${check(X+140,399,3.85,20)}
 <g class="mv" style="--d:.6s;--dd:.8s;--fx:-260px">${nest(BOULON({m:'wow'}),86,226,140,'')}</g>
 ${tag(744,150,'Arnaque ou message normal ?',4.3,'#ffd400','#141a33',22)}
 </svg>`};
})();

/* =====================================================================
   4. Le circuit du ventilateur — il manque des pièces dans la boucle
   ===================================================================== */
const SC_CIRC=(()=>{const p='a4',S=[[290,250],[480,150],[670,250]];
 const slot=([x,y],d)=>`<g transform="translate(${x} ${y})"><g class="pop" style="--d:${d}s"><rect x="-44" y="-44" width="88" height="88" rx="16" fill="#0d1d72" stroke="#ffd400" stroke-width="4" stroke-dasharray="10 7"/><g class="blink" style="--d:${r1(d+.4)}s;--dd:1.1s">${TXT(0,14,'?',40,'#ffd400')}</g></g></g>`;
 const comp=(k,lab,x,y,d)=>`<g transform="translate(${x} ${y})"><g class="mv" style="--d:${d}s;--dd:.6s;--fx:${480-x}px;--fy:${250-y}px;--fs:.2;--fr:${x<480?-90:90}deg"><g class="bob" style="--d:${r1(d+.6)}s;--dd:${r1(1.4+(x+y)%5/10)}s">${CCARD(k,lab)}</g></g></g>`;
 const zap=(x,y,d)=>`<g transform="translate(${x} ${y})"><g class="flash" style="--d:${d}s"><path d="M-14 -18 L4 -4 L-6 2 L14 18" stroke="#ffe066" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#${p}g)"/></g></g>`;
 return {dur:6800,title:5200,sfx:[[200,'whoosh'],[1000,'pop'],[1150,'pop'],[1300,'pop'],[1700,'zap'],[2100,'pop'],[2300,'pop'],[2500,'pop'],[2700,'pop'],[2900,'pop'],[3700,'chime']],svg:`${SVG0}${WS(p,{lit:false,dim:.45,tools:false})}
 <defs><pattern id="${p}q" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0 H0 V24" fill="none" stroke="#fff" stroke-opacity=".1" stroke-width="1.5"/></pattern></defs>
 <rect x="196" y="84" width="568" height="316" rx="12" fill="#13287f" stroke="#0b1030" stroke-width="6"/><rect x="196" y="84" width="568" height="316" rx="12" fill="url(#${p}q)"/>
 ${TXT(218,112,'SCHÉMA DU VENTILATEUR',12,'#c5d3ff','text-anchor="start" letter-spacing="1"').replace('text-anchor="middle" ','')}
 <path d="M304 150 H656 Q670 150 670 164 V336 Q670 350 656 350 H304 Q290 350 290 336 V164 Q290 150 304 150Z" fill="none" stroke="#c5d3ff" stroke-width="7" pathLength="1" class="draw" style="--d:.2s;--dd:1.1s"/>
 <g transform="translate(480 262)"><g class="pop" style="--d:.7s"><circle r="58" fill="#0d1d72" stroke="#c5d3ff" stroke-width="4"/>${[0,120,240].map(a=>`<ellipse cy="-26" rx="12" ry="25" fill="#ffd400" stroke="#c9a600" stroke-width="3" transform="rotate(${a+20})"/>`).join('')}<circle r="10" fill="#2346d6"/></g></g>
 ${S.map((s,i)=>slot(s,r1(1+i*.15))).join('')}
 ${zap(244,250,1.7)}${zap(526,150,1.8)}${zap(716,250,1.9)}
 ${comp('pile','Pile',104,152,2.1)}${comp('gomme','Gomme',104,262,2.3)}${comp('bouchon','Bouchon',104,372,2.5)}
 ${comp('inter','Interrupteur',856,152,2.7)}${comp('moteur','Moteur',856,262,2.9)}
 <g class="mv" style="--d:.5s;--dd:.8s;--fx:200px">${nest(BOULON({m:'sad',eyes:eyes('#5a7f8a')}),806,326,100,'')}</g>
 ${tag(480,430,'Quelles pièces ferment le circuit ?',3.6,'#ffd400','#141a33',22)}
 </svg>`};
})();

/* =====================================================================
   5. Le mot secret — la boîte à outils et ses lettres
   ===================================================================== */
/* n : nombre de lettres du mot secret (4 en version courte, 11 en version complète) */
const boxScene=n=>{const p='a5'+n,big=n>6,BXS=Array.from({length:n},(_,i)=>r1(480+(i-(n-1)/2)*(big?54:100))),SL=Array.from({length:n},(_,i)=>r1(480+(i-(n-1)/2)*(big?50:62))),sw=big?44:50,t1=r1(1.45+n*.15),bd=big?.1:.2;
 const rays=`<g opacity=".13">${Array.from({length:12},(_,i)=>`<path d="M0 0 L${r1(330*Math.cos(i*Math.PI/6-.12))} ${r1(330*Math.sin(i*Math.PI/6-.12))} L${r1(330*Math.cos(i*Math.PI/6+.12))} ${r1(330*Math.sin(i*Math.PI/6+.12))}Z" fill="#fff3bf"/>`).join('')}</g>`;
 return {dur:big?7000:6200,title:big?5400:4600,sfx:[[200,'good'],...BXS.map((_,i)=>[r1(400+i*bd*1000),'tick']),[1400,'whoosh'],...SL.map((_,i)=>[1550+i*150,'pop']),[r1(t1*1000+550),'clank'],[r1(t1*1000+950),'ping']],svg:`${SVG0}${WS(p,{lit:true})}
 <g transform="translate(480 330)"><g class="fadein" style="--d:2.4s;--dd:.6s"><g class="spin" style="--dd:16s">${rays}</g></g></g>
 ${BXS.map((x,i)=>`<g transform="translate(${x} 166)"><g class="pop" style="--d:${r1(.3+i*bd)}s"><circle r="${big?34:46}" fill="#ffd400" opacity=".35" filter="url(#${p}b)"/>${BATT(0,0,'','',big?.62:.85)}</g></g>`).join('')}
 ${SL.map(x=>`<rect x="${x-sw/2}" y="211" width="${sw}" height="58" rx="10" fill="#0b1030" fill-opacity=".55" stroke="#ffd400" stroke-width="3" stroke-dasharray="7 5"/>`).join('')}
 ${SL.map((x,i)=>`<g transform="translate(${x} 240)"><g class="mv" style="--d:${r1(1.45+i*.15)}s;--dd:.6s;--fx:${BXS[i]-x}px;--fy:-74px;--fr:${i%2?30:-30}deg;--fs:.5"><g transform="scale(${big?.86:1})">${TILE('?')}</g></g></g>`).join('')}
 <g transform="translate(480 294)">${TBOX(false)}</g>
 <g transform="translate(480 352)"><g class="shk" style="--d:${r1(t1+.55)}s">${LOCK}</g></g>
 <g class="mv" style="--d:.4s;--dd:.8s;--fx:-220px">${(big?nest(BOULON({m:'happy',spin:true}),6,250,130,''):nest(BOULON({m:'happy',spin:true}),40,196,170,''))}</g>
 ${tag(480,96,'Remets les lettres dans l\'ordre !',r1(t1+.95),'#ffd400','#141a33',24)}
 </svg>`};
};
const SC_BOX=boxScene(4);

/* =====================================================================
   6. Victoire — Boulon est réparé, l'atelier se rallume
   ===================================================================== */
const SC_WIN=(()=>{const p='a6';
 const tool=(svg,x,d,r)=>`<g transform="translate(${x} 232) rotate(${r})"><g class="mv" style="--d:${d}s;--dd:.6s;--fy:80px;--fr:${-r*3}deg;--fs:.4">${svg}</g></g>`;
 return {dur:7400,title:5800,sfx:[[150,'powerup'],[900,'motor'],[1300,'unlock'],[1700,'pop'],[1900,'pop'],[2100,'pop'],[2600,'good'],[3300,'fanfare']],svg:`${SVG0}${WS(p,{lit:true,tools:false})}
 ${BEACON(880,112,'#40c057',.4,p)}
 <g transform="translate(760 270)"><g class="go" style="--d:1.2s;--dd:.45s;--tr:-34deg;transform-origin:0% 100%"><rect x="-136" y="-22" width="272" height="24" rx="8" fill="#c92a2a" stroke="#8a1c1c" stroke-width="4"/></g></g>
 ${tool(`<rect x="-6" y="-60" width="13" height="104" rx="5" fill="#adb5bd" stroke="#495057" stroke-width="2"/><path d="M-19 -60 a19 19 0 1 0 38 0 l-9 0 l0 12 l-20 0 l0 -12z" fill="#adb5bd" stroke="#495057" stroke-width="2"/>`,680,1.6,-18)}
 ${tool(`<rect x="-10" y="-60" width="20" height="50" rx="8" fill="#e03131" stroke="#8a1c1c" stroke-width="2"/><rect x="-3.5" y="-10" width="7" height="62" fill="#ced4da"/>`,760,1.8,6)}
 ${tool(`<rect x="-5" y="-40" width="11" height="90" rx="4" fill="#c0843f" stroke="#7a5426" stroke-width="2"/><rect x="-27" y="-56" width="54" height="21" rx="4" fill="#868e96" stroke="#495057" stroke-width="2"/>`,840,2,22)}
 <g transform="translate(760 294) scale(.75)">${TBOX(true)}</g>
 <rect width="960" height="540" fill="#fff" class="light" style="--dd:1s"/>
 ${confetti(44,1.2)}
 <g class="mv" style="--d:.5s;--dd:.8s;--fy:160px"><g class="bob" style="--d:1.3s;--dd:.45s">${nest(BOULON({m:'happy',fan:fan(true,.2),ant:'#40c057'}),230,138,210,'')}</g></g>
 ${tag(480,96,'L\'atelier est rallumé !',3.5,'#ffd400','#141a33',30)}
 </svg>`};
})();

/* =====================================================================
   VERSION COMPLÈTE (25-30 min) : les 7 autres épreuves
   Elles posent le défi sans donner la réponse (les deux parcours A et B passent par là).
   ===================================================================== */
const Q=(x,y,d,c='#ffd400')=>`<g transform="translate(${x} ${y})"><g class="pop" style="--d:${d}s"><circle r="19" fill="${c}" stroke="#141a33" stroke-width="3"/>${TXT(0,9,'?',24,'#141a33')}</g></g>`;
const AT=(x,y,cls,st,inner)=>`<g transform="translate(${x} ${y})"><g class="${cls}" style="${st}">${inner}</g></g>`;
/* outils de l'épreuve « Le bon outil » (origine au milieu) */
const OUT={
 tournevis:`<g transform="rotate(-35)"><rect x="-11" y="-58" width="22" height="50" rx="9" fill="#e03131" stroke="#8a1c1c" stroke-width="3"/><rect x="-4" y="-8" width="8" height="58" fill="#ced4da" stroke="#868e96" stroke-width="1.5"/><path d="M-4 50 h8 l-2 8 h-4z" fill="#868e96"/></g>`,
 pince:`<g transform="rotate(-20)"><path d="M-6 -6 L-22 52 M6 -6 L22 52" stroke="#1971c2" stroke-width="13" stroke-linecap="round"/><path d="M-6 -6 L5 -54 M6 -6 L-5 -54" stroke="#495057" stroke-width="9" stroke-linecap="round"/><circle cy="-8" r="6" fill="#adb5bd" stroke="#495057" stroke-width="2"/></g>`,
 multi:`<rect x="-28" y="-44" width="56" height="88" rx="10" fill="#ffd400" stroke="#c9a600" stroke-width="3"/><rect x="-19" y="-35" width="38" height="24" rx="3" fill="#c3fae8" stroke="#141a33" stroke-width="2"/>${TXT(0,-17,'8.8',15,'#141a33')}<circle cy="12" r="13" fill="#343a40"/><path d="M0 12 L8 4" stroke="#fff" stroke-width="3" stroke-linecap="round"/><circle cx="-12" cy="34" r="4.5" fill="#e03131"/><circle cx="12" cy="34" r="4.5" fill="#141a33"/>`,
 scie:`<g transform="rotate(-12)"><path d="M-52 10 V-22 H36 V10" fill="none" stroke="#1971c2" stroke-width="7" stroke-linejoin="round"/><path d="M-52 10 H36" stroke="#adb5bd" stroke-width="5"/><path d="M-50 13 l5 5 l5 -5 l5 5 l5 -5 l5 5 l5 -5 l5 5 l5 -5 l5 5 l5 -5 l5 5 l5 -5 l5 5 l5 -5 l5 5 l5 -5 l4 4" fill="none" stroke="#868e96" stroke-width="2"/><rect x="34" y="-6" width="20" height="38" rx="8" fill="#e8590c" stroke="#141a33" stroke-width="2"/></g>`
};
/* les travaux à faire (icônes des fiches) */
const JOB={
 vis:`<circle r="20" fill="#ced4da" stroke="#495057" stroke-width="3"/><path d="M-11 0 H11 M0 -11 V11" stroke="#495057" stroke-width="4" stroke-linecap="round"/>`,
 fil:`<path d="M-34 6 C-14 6 -10 -10 8 -8" stroke="#e03131" stroke-width="11" fill="none" stroke-linecap="round"/><path d="M8 -8 L32 -10" stroke="#f08c00" stroke-width="5" stroke-linecap="round"/>`,
 pile:`<g transform="scale(1.2)">${COMP.pile}</g>`,
 tube:`<rect x="-34" y="-11" width="68" height="22" rx="4" fill="#adb5bd" stroke="#495057" stroke-width="3"/><ellipse cx="34" rx="5" ry="11" fill="#868e96" stroke="#495057" stroke-width="2"/><path d="M4 -16 V16" stroke="#e03131" stroke-width="3" stroke-dasharray="4 3"/>`
};

/* Le bon outil — les outils quittent le panneau, chaque fiche attend le sien */
const SC_OUTILS=(()=>{const p='a7',X=[230,390,570,730],T=['pince','multi','scie','tournevis'],J=['vis','fil','pile','tube'];
 return {dur:6600,title:5000,sfx:[[300,'clank'],[500,'pop'],[700,'pop'],[900,'pop'],[1100,'pop'],[1600,'whoosh'],[2200,'pop'],[2400,'pop'],[2600,'pop'],[2800,'pop'],[3400,'chime']],svg:`${SVG0}${WS(p,{lit:true,tools:false})}
 ${X.map((x,i)=>`<path d="M${x-10} 130 h20" stroke="#7a5426" stroke-width="6" stroke-linecap="round"/>`).join('')}
 ${X.map((x,i)=>AT(x,196,'pop',`--d:${r1(.4+i*.2)}s`,`<g class="wob" style="--d:${r1(1.5+i*.12)}s">${OUT[T[i]]}</g>`)).join('')}
 <rect x="150" y="384" width="660" height="16" rx="4" fill="#c8955f" stroke="#7a5426" stroke-width="3"/>
 ${X.map((x,i)=>AT(x,340,'mv',`--d:${r1(2.1+i*.2)}s;--dd:.5s;--fy:60px`,`<rect x="-56" y="-42" width="112" height="84" rx="14" fill="#fff" stroke="#c5d3ff" stroke-width="3"/><g transform="translate(0 -2)">${JOB[J[i]]}</g>`)).join('')}
 ${X.map((x,i)=>Q(x+56,296,r1(3+i*.1))).join('')}
 <g class="mv" style="--d:.3s;--dd:.8s;--fx:-200px">${nest(BOULON({m:'ok'}),4,292,104,'')}</g>
 ${tag(480,96,'Quel outil pour quel travail ?',3.3,'#ffd400','#141a33',24)}
 </svg>`};
})();

/* Matériel ou logiciel — l'ordinateur se vide dans deux caisses */
const SC_HW=(()=>{const p='a8';
 const KEYB=`<rect x="-44" y="-12" width="88" height="24" rx="5" fill="#dee2e6" stroke="#495057" stroke-width="2.5"/>${[0,1].map(r=>Array.from({length:7},(_,c)=>`<rect x="${-38+c*11}" y="${-7+r*8}" width="8" height="5" rx="1" fill="#868e96"/>`).join('')).join('')}`;
 const MOUSE=`<rect x="-14" y="-22" width="28" height="44" rx="14" fill="#dee2e6" stroke="#495057" stroke-width="2.5"/><path d="M0 -22 V-6" stroke="#495057" stroke-width="2.5"/>`;
 const APP=(c,g)=>`<rect x="-28" y="-24" width="56" height="48" rx="8" fill="#fff" stroke="${c}" stroke-width="3"/><rect x="-28" y="-24" width="56" height="12" rx="6" fill="${c}"/><g transform="translate(0 6)">${g}</g>`;
 const items=[[KEYB,560],[APP('#e64980',`<path d="M-8 -9 L10 0 L-8 9Z" fill="#e64980"/>`),660],[MOUSE,760],[APP('#2f9e44',`<rect x="-10" y="-9" width="20" height="18" rx="3" fill="#2f9e44"/><rect x="-5" y="-4" width="10" height="8" fill="#fff"/>`),860]];
 const crate=(x,l,bg,fg)=>`<g transform="translate(${x} 404)"><path d="M-78 -96 H78 L70 0 H-70Z" fill="#b88a52" stroke="#5c3a1a" stroke-width="4" stroke-linejoin="round"/><path d="M-74 -64 H74 M-72 -32 H72" stroke="#8b5a2b" stroke-width="3"/><rect x="-62" y="-64" width="124" height="34" rx="8" fill="${bg}" stroke="${fg}" stroke-width="3"/>${TXT(0,-40,l,15,fg)}</g>`;
 return {dur:6800,title:5200,sfx:[[300,'beep'],[700,'pop'],[900,'pop'],[1100,'pop'],[1500,'whoosh'],[1700,'whoosh'],[1900,'whoosh'],[2100,'whoosh'],[2800,'clank'],[3600,'chime']],svg:`${SVG0}${WS(p,{lit:true,tools:false})}
 <rect x="150" y="330" width="330" height="14" rx="4" fill="#c8955f" stroke="#7a5426" stroke-width="3"/><path d="M172 344 V404 M458 344 V404" stroke="#7a5426" stroke-width="10"/>
 <path d="M300 288 L292 318 H338 L330 288Z" fill="#343a40"/>
 <rect x="206" y="146" width="218" height="146" rx="12" fill="#1d2333" stroke="#0b1030" stroke-width="4"/><rect x="218" y="158" width="194" height="122" rx="6" fill="#2346d6"/>
 ${[0,1,2].map(i=>AT(254+i*62,218,'pop',`--d:${r1(.6+i*.2)}s`,`<rect x="-22" y="-22" width="44" height="44" rx="10" fill="${['#e64980','#ffd400','#2f9e44'][i]}" stroke="#fff" stroke-width="3"/>`)).join('')}
 ${AT(285,318,'',``,`<g transform="scale(.9)">${KEYB}</g>`)}${AT(392,320,'',``,`<g transform="scale(.6)">${MOUSE}</g>`)}
 ${crate(620,'MATÉRIEL','#fff1b8','#4a3a00')}${crate(820,'LOGICIEL','#dbe4ff','#0f2a8a')}
 ${items.map(([g,x],i)=>AT(x-54,232,'mv',`--d:${r1(1.4+i*.2)}s;--dd:.7s;--fx:${330-(x-54)}px;--fy:-10px;--fs:.3`,`<g class="bob" style="--d:${r1(2.2+i*.2)}s;--dd:1.3s">${g}</g>`)).join('')}
 ${items.map(([,x],i)=>Q(x-54+34,196,r1(2.8+i*.1))).join('')}
 <g class="mv" style="--d:.4s;--dd:.8s;--fx:-200px">${nest(BOULON({m:'wow'}),6,292,100,'')}</g>
 ${tag(480,96,'Matériel ou logiciel ?',3.4,'#ffd400','#141a33',26)}
 </svg>`};
})();

/* Qui laisse passer le courant ? — le banc de test et les objets à essayer */
const SC_COND=(()=>{const p='a9';
 const OB=[
  `<circle cx="-12" r="12" fill="none" stroke="#fab005" stroke-width="6"/><path d="M0 0 H24 M14 0 v8 M20 0 v6" stroke="#fab005" stroke-width="6" stroke-linecap="round"/>`,
  `<path d="M-6 16 V-12 a7 7 0 0 1 14 0 V12 a5 5 0 0 1 -10 0 V-6" fill="none" stroke="#adb5bd" stroke-width="3.5" stroke-linecap="round"/>`,
  COMP.gomme,
  `<rect x="-30" y="-8" width="60" height="16" rx="2" fill="#e9c38a" stroke="#b08a4f" stroke-width="2"/>${[-22,-12,-2,8,18].map(x=>`<path d="M${x} -8 v6" stroke="#7a5426" stroke-width="2"/>`).join('')}`,
  `<path d="M-16 -10 L-4 -16 L10 -12 L16 0 L8 14 L-8 15 L-17 4Z" fill="#dee2e6" stroke="#868e96" stroke-width="2.5" stroke-linejoin="round"/><path d="M-6 -6 L4 2 M-2 8 L8 -2" stroke="#adb5bd" stroke-width="2"/>`,
  COMP.bouchon,
  `<circle r="16" fill="#fcc419" stroke="#c9a600" stroke-width="3"/>${TXT(0,6,'1',16,'#7a5a00')}`,
  `<ellipse cx="-14" rx="10" ry="8" fill="#ced4da" stroke="#868e96" stroke-width="2.5"/><path d="M-4 0 H26" stroke="#ced4da" stroke-width="6" stroke-linecap="round"/>`];
 const CLIP=f=>`<g transform="scale(${f} 1)"><path d="M0 0 L26 -8 L26 8Z" fill="#e03131" stroke="#8a1c1c" stroke-width="2.5" stroke-linejoin="round"/><path d="M4 -2 l4 4 l4 -4 l4 4 l4 -4" fill="none" stroke="#8a1c1c" stroke-width="1.5"/></g>`;
 return {dur:6800,title:5200,sfx:[[200,'whoosh'],[700,'pop'],[1100,'zap'],[1500,'zap'],[2000,'pop'],[2150,'pop'],[2300,'pop'],[2450,'pop'],[2600,'pop'],[2750,'pop'],[2900,'pop'],[3050,'pop'],[3700,'chime']],svg:`${SVG0}${WS(p,{lit:false,dim:.4,tools:false})}
 <rect x="236" y="120" width="488" height="200" rx="14" fill="#13287f" stroke="#0b1030" stroke-width="6"/>
 ${TXT(640,150,'BANC DE TEST',13,'#c5d3ff','letter-spacing="2"')}
 <path d="M330 262 V180 H460 M500 180 H626 V262 H530 M330 262 H430" fill="none" stroke="#c5d3ff" stroke-width="6" stroke-linejoin="round" pathLength="1" class="draw" style="--d:.3s;--dd:1s"/>
 ${AT(330,226,'pop','--d:.6s',`<g transform="rotate(-90) scale(1.3)">${COMP.pile}</g>`)}
 <g transform="translate(480 180)"><g class="pop" style="--d:.8s"><circle cy="-6" r="24" fill="#f1f3f5" fill-opacity=".25" stroke="#c5d3ff" stroke-width="4"/><path d="M-9 14 V-6 l3 -5 l3 5 l3 -5 l3 5 l3 -5 V14" fill="none" stroke="#c5d3ff" stroke-width="2.5" stroke-linejoin="round"/><rect x="-12" y="16" width="24" height="10" rx="2" fill="#868e96"/></g></g>
 ${AT(430,262,'pop','--d:1s',CLIP(1))}${AT(530,262,'pop','--d:1s',CLIP(-1))}
 ${AT(480,262,'flash','--d:1.1s',`<path d="M-10 -12 L3 -2 L-5 3 L10 13" stroke="#ffe066" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#${p}g)"/>`)}
 ${AT(480,262,'flash','--d:1.5s',`<path d="M10 -12 L-3 -2 L5 3 L-10 13" stroke="#ffe066" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round" filter="url(#${p}g)"/>`)}
 ${Q(480,226,1.9)}${Q(526,166,2)}
 <rect x="170" y="356" width="620" height="44" rx="10" fill="#8b5a2b" stroke="#5c3a1a" stroke-width="4"/>
 ${OB.map((g,i)=>AT(214+i*76,372,'mv',`--d:${r1(2+i*.15)}s;--dd:.5s;--fy:-40px`,`<g transform="scale(1.15)">${g}</g>`)).join('')}
 <g class="mv" style="--d:.4s;--dd:.8s;--fx:220px">${nest(BOULON({m:'wow'}),800,180,120,'')}</g>
 ${tag(480,96,'Qui laisse passer le courant ?',3.4,'#ffd400','#141a33',24)}
 </svg>`};
})();

/* Trouve le bon tuto — trois onglets, une loupe et la liste des choses à vérifier */
const SC_SITE=(()=>{const p='b1',X0=190,W=460;
 const page=(i,d,o)=>{const c=['#e03131','#2346d6','#f08c00'][i];const body=[
  `${TXT(X0+W/2,226,'RÉPARE TON VENTILO EN 1 SECONDE !!!',17,c)}<rect x="${X0+40}" y="246" width="${W-80}" height="12" rx="6" fill="#dee2e6"/><rect x="${X0+40}" y="268" width="${W-140}" height="12" rx="6" fill="#dee2e6"/><g transform="translate(${X0+W-70} 330) rotate(-8)"><rect x="-60" y="-22" width="120" height="44" rx="8" fill="#ffd400" stroke="${c}" stroke-width="3"/>${TXT(0,7,'CLIQUE ICI',16,c)}</g>`,
  `${TXT(X0+W/2,226,'Réparer un petit ventilateur',18,c)}<rect x="${X0+40}" y="246" width="${W-80}" height="10" rx="5" fill="#dee2e6"/><rect x="${X0+40}" y="264" width="${W-120}" height="10" rx="5" fill="#dee2e6"/><rect x="${X0+40}" y="282" width="${W-100}" height="10" rx="5" fill="#dee2e6"/><rect x="${X0+40}" y="300" width="${W-160}" height="10" rx="5" fill="#dee2e6"/>`,
  `${TXT(X0+W/2,226,'Le ventilateur, c’est facile',18,c)}<rect x="${X0+40}" y="246" width="${W-200}" height="80" rx="8" fill="#ffe8cc"/><rect x="${X0+W-140}" y="246" width="100" height="10" rx="5" fill="#dee2e6"/><rect x="${X0+W-140}" y="264" width="80" height="10" rx="5" fill="#dee2e6"/><rect x="${X0+W-140}" y="282" width="90" height="10" rx="5" fill="#dee2e6"/>`][i];
  return `<g class="fadein" style="--d:${d}s;--dd:.25s">${o!=null?`<g class="out" style="--o:${o}s">`:'<g>'}<rect x="${X0}" y="196" width="${W}" height="184" fill="#fff"/>${body}</g></g>`};
 const tab=i=>`<g transform="translate(${X0+12+i*122} 136)"><rect width="114" height="36" rx="10" fill="#5b6688"/><g class="fadein" style="--d:${r1(.8+i*.9)}s;--dd:.2s"><rect width="114" height="36" rx="10" fill="#fff"/></g>${TXT(57,24,'Site '+(i+1),15,'#141a33')}</g>`;
 const CK=['Auteur','Date','Source','https'];
 return {dur:7200,title:5600,sfx:[[300,'beep'],[800,'click'],[1700,'click'],[2600,'click'],[3200,'whoosh'],[3500,'pop'],[3650,'pop'],[3800,'pop'],[3950,'pop'],[4400,'chime']],svg:`${SVG0}${WS(p,{lit:false,dim:.5,tools:false})}
 <rect x="${X0-8}" y="124" width="${W+16}" height="266" rx="16" fill="#3b4566" stroke="#0b1030" stroke-width="4"/>
 ${[0,1,2].map(tab).join('')}
 <rect x="${X0}" y="170" width="${W}" height="26" fill="#f1f3f5"/><circle cx="${X0+18}" cy="183" r="6" fill="#adb5bd"/><rect x="${X0+32}" y="175" width="${W-48}" height="16" rx="8" fill="#fff" stroke="#dee2e6"/>
 ${page(0,.8,1.6)}${page(1,1.7,2.5)}${page(2,2.6,3.15)}
 <g class="fadein" style="--d:3.15s;--dd:.25s"><rect x="${X0}" y="196" width="${W}" height="184" fill="#fff"/>${[0,1,2].map(i=>`<g transform="translate(${X0+80+i*150} 290)"><rect x="-58" y="-60" width="116" height="120" rx="12" fill="#f1f3f5" stroke="#c5d3ff" stroke-width="3"/>${TXT(0,-34,'Site '+(i+1),15,'#141a33')}<rect x="-40" y="-18" width="80" height="8" rx="4" fill="#dee2e6"/><rect x="-40" y="-2" width="60" height="8" rx="4" fill="#dee2e6"/><rect x="-40" y="14" width="70" height="8" rx="4" fill="#dee2e6"/></g>`).join('')}</g>
 ${[0,1,2].map(i=>Q(X0+80+i*150+48,240,r1(3.5+i*.15))).join('')}
 <g transform="translate(780 150)"><g class="mv" style="--d:3.2s;--dd:.6s;--fx:140px"><rect x="-6" y="0" width="150" height="180" rx="14" fill="#fff" stroke="#c5d3ff" stroke-width="3"/>${TXT(69,28,'À VÉRIFIER',14,'#2346d6','letter-spacing="1"')}${CK.map((c,i)=>`<rect x="8" y="${44+i*32}" width="22" height="22" rx="5" fill="#fff" stroke="#2346d6" stroke-width="3"/>${TXT(36,61+i*32,c,15,'#141a33','text-anchor="start"').replace('text-anchor="middle" ','')}`).join('')}</g></g>
 <g class="mv" style="--d:.4s;--dd:.8s;--fx:-200px">${nest(BOULON({m:'ok'}),18,300,96,'')}</g>
 ${tag(480,96,'Lequel de ces trois sites est fiable ?',4,'#ffd400','#141a33',24)}
 </svg>`};
})();

/* Le langage des schémas — les symboles se dessinent, les noms attendent leur place */
const SC_SYM=(()=>{const p='b2',X=[290,420,550,680];
 const ln=(d,dl)=>`<path d="${d}" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" pathLength="1" class="draw" style="--d:${dl}s;--dd:.6s"/>`;
 const SYM=[
  dl=>ln('M-44 0 H-8 M8 0 H44',dl)+ln('M-8 -26 V26',dl+.2)+`<path d="M8 -13 V13" stroke="#fff" stroke-width="8" pathLength="1" class="draw" style="--d:${r1(dl+.3)}s;--dd:.3s"/>`,
  dl=>ln('M-44 0 H-16 M16 0 H44',dl)+`<circle cx="-16" r="4" fill="#fff"/><circle cx="16" r="4" fill="#fff"/>`+ln('M-16 0 L12 -22',dl+.3),
  dl=>ln('M-44 0 H-20 M20 0 H44',dl)+ln('M20 0 A20 20 0 1 0 -20 0 A20 20 0 1 0 20 0',dl+.2)+ln('M-14 -14 L14 14 M14 -14 L-14 14',dl+.4),
  dl=>ln('M-44 0 H-20 M20 0 H44',dl)+ln('M20 0 A20 20 0 1 0 -20 0 A20 20 0 1 0 20 0',dl+.2)+`<g class="fadein" style="--d:${r1(dl+.6)}s">${TXT(0,8,'M',22,'#fff')}</g>`];
 const NM=[['Moteur',296],['Pile',410],['Interrupteur',540],['Lampe',696]];
 return {dur:6800,title:5200,sfx:[[200,'whoosh'],[500,'tick'],[900,'tick'],[1300,'tick'],[1700,'tick'],[2300,'pop'],[2450,'pop'],[2600,'pop'],[2750,'pop'],[3500,'chime']],svg:`${SVG0}${WS(p,{lit:false,dim:.45,tools:false})}
 <defs><pattern id="${p}q" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0 H0 V24" fill="none" stroke="#fff" stroke-opacity=".1" stroke-width="1.5"/></pattern></defs>
 <rect x="196" y="84" width="568" height="316" rx="12" fill="#13287f" stroke="#0b1030" stroke-width="6"/><rect x="196" y="84" width="568" height="316" rx="12" fill="url(#${p}q)"/>
 <text x="218" y="112" ${FT} font-size="12" fill="#c5d3ff" letter-spacing="1">SYMBOLES ÉLECTRIQUES</text>
 ${X.map((x,i)=>`<g transform="translate(${x} 190)">${SYM[i](r1(.4+i*.4))}</g><g transform="translate(${x} 262)"><g class="pop" style="--d:${r1(.6+i*.4)}s"><rect x="-56" y="-20" width="112" height="40" rx="10" fill="#0d1d72" stroke="#ffd400" stroke-width="3" stroke-dasharray="8 6"/><g class="blink" style="--d:${r1(2.6+i*.1)}s;--dd:1.1s">${TXT(0,9,'?',24,'#ffd400')}</g></g></g>`).join('')}
 ${NM.map(([n,x],i)=>AT(x,346,'mv',`--d:${r1(2.2+i*.15)}s;--dd:.5s;--fy:60px`,`<g class="bob" style="--d:${r1(2.8+i*.2)}s;--dd:1.4s"><rect x="${-(n.length*5+20)}" y="-18" width="${n.length*10+40}" height="36" rx="18" fill="#fff"/>${TXT(0,7,n,16,'#141a33')}</g>`)).join('')}
 <g class="mv" style="--d:.5s;--dd:.8s;--fx:200px">${nest(BOULON({m:'ok'}),806,326,100,'')}</g>
 ${tag(480,440,'Quel nom pour chaque symbole ?',3.4,'#ffd400','#141a33',22)}
 </svg>`};
})();

/* Blocs façon Scratch : chapeau jaune, bloc bleu, emplacement vide */
const BLK={
 hat:(x,y,w,t)=>`<path d="M${x} ${y+14} Q${x+30} ${y-12} ${x+62} ${y+8} H${x+w-8} q8 0 8 8 V${y+44} q0 6 -6 6 H${x+6} q-6 0 -6 -6Z" fill="#ffbf00" stroke="#cc9900" stroke-width="2.5"/><text x="${x+12}" y="${y+36}" ${FT} font-size="15" fill="#fff">${t}</text><path d="M${x+w-36} ${y+22} v18 M${x+w-36} ${y+22} h16 l-4 5 l4 5 h-16" fill="#4cbf56" stroke="#2b8a3e" stroke-width="2" stroke-linejoin="round"/>`,
 mo:(x,y,w,t,c='#4c97ff',s='#3373cc')=>`<rect x="${x}" y="${y}" width="${w}" height="40" rx="6" fill="${c}" stroke="${s}" stroke-width="2.5"/><text x="${x+12}" y="${y+26}" ${FT} font-size="15" fill="#fff">${t}</text>`,
 slot:(x,y,w,d)=>`<rect x="${x}" y="${y}" width="${w}" height="40" rx="6" fill="#fff8db" stroke="#f59f00" stroke-width="3" stroke-dasharray="9 6"/><g transform="translate(${x+w/2} ${y+20})"><g class="blink" style="--d:${d}s;--dd:1.1s">${TXT(0,9,'?',26,'#f08c00')}</g></g>`
};

/* Programme le ventilateur — l'hélice fait un petit tour puis s'arrête */
const SC_PROG=(()=>{const p='b3';
 return {dur:6800,title:5200,sfx:[[300,'beep'],[700,'pop'],[1000,'pop'],[1300,'pop'],[1900,'click'],[2000,'motor'],[2700,'powerdown'],[3300,'bad'],[3900,'chime']],svg:`${SVG0}${WS(p,{lit:false,dim:.45,tools:false})}
 <rect x="150" y="120" width="660" height="274" rx="16" fill="#1d2333" stroke="#0b1030" stroke-width="5"/>
 <rect x="166" y="136" width="390" height="242" rx="8" fill="#f9f9f9"/><rect x="572" y="136" width="222" height="242" rx="8" fill="#fff"/>
 ${AT(0,0,'pop','--d:.6s',BLK.hat(196,152,290,'quand le drapeau est cliqué'))}
 ${AT(0,0,'pop','--d:.9s',BLK.slot(196,206,290,1.6))}
 ${AT(0,0,'pop','--d:1.2s',BLK.mo(214,254,272,'tourner de 15 degrés'))}
 ${AT(0,0,'pop','--d:1.4s',BLK.slot(196,302,290,1.9))}
 <g transform="translate(683 236)"><g class="go" style="--d:2s;--dd:.8s;--tr:75deg"><g transform="scale(2)">${BLADES}</g></g></g>
 <path d="M683 236 V354" stroke="#495057" stroke-width="8"/><rect x="643" y="350" width="80" height="14" rx="5" fill="#495057"/>
 <g transform="translate(683 236)"><circle r="12" fill="#c9d4ff" stroke="#2346d6" stroke-width="3"/></g>
 ${cross(760,166,3.2,20)}
 <g class="mv" style="--d:.4s;--dd:.8s;--fx:200px">${nest(BOULON({m:'sad',spin:false}),830,286,110,'')}</g>
 ${tag(480,96,'Quel bloc manque pour que l’hélice tourne sans arrêt ?',3.6,'#ffd400','#141a33',22)}
 </svg>`};
})();

/* Le thermostat — il fait chaud, le thermomètre monte, deux blocs à trouver */
const SC_THERMO=(()=>{const p='b4';
 const drop=(x,y,d)=>`<g transform="translate(${x} ${y})"><g class="fall" style="--d:${d}s;--dd:1.1s"><path d="M0 -10 C5 -2 7 3 7 6 a7 7 0 0 1 -14 0 C-7 3 -5 -2 0 -10Z" fill="#74c0fc"/></g></g>`;
 return {dur:7000,title:5400,sfx:[[300,'rise'],[1200,'tick'],[1500,'tick'],[1800,'tick'],[2300,'pop'],[2600,'pop'],[3000,'bubble'],[3800,'chime']],svg:`${SVG0}${WS(p,{lit:true,tools:false})}
 <rect width="960" height="540" fill="#ff922b" opacity=".18"/>
 <g transform="translate(250 230)"><g class="pop" style="--d:.3s">
  <rect x="-22" y="-110" width="44" height="210" rx="22" fill="#fff" stroke="#141a33" stroke-width="4"/>
  ${[-80,-50,-20,10,40].map(y=>`<path d="M22 ${y} h12" stroke="#141a33" stroke-width="3"/>`).join('')}
  <rect x="-9" y="-96" width="18" height="190" rx="9" fill="#e03131" class="grow" style="--d:.8s;--dd:2s"/>
  <circle cy="112" r="32" fill="#e03131" stroke="#141a33" stroke-width="4"/>${TXT(0,-122,'°C',20,'#141a33')}</g></g>
 <g transform="translate(820 150)"><g class="fadein" style="--d:.5s"><g class="spin" style="--dd:14s">${Array.from({length:10},(_,i)=>`<path d="M0 -46 L7 -64 L-7 -64Z" fill="#ffd43b" transform="rotate(${i*36})"/>`).join('')}</g><circle r="38" fill="#ffd43b" stroke="#f59f00" stroke-width="4"/></g></g>
 <rect x="350" y="160" width="330" height="226" rx="12" fill="#f9f9f9" stroke="#0b1030" stroke-width="4"/>
 ${AT(0,0,'pop','--d:1.8s',BLK.hat(368,176,290,'quand le drapeau est cliqué'))}
 ${AT(0,0,'pop','--d:2.2s',BLK.slot(368,232,290,2.8))}
 ${AT(0,0,'pop','--d:2.5s',BLK.slot(386,280,272,3))}
 ${AT(0,0,'pop','--d:2.7s',BLK.mo(404,328,254,'faire tourner l’hélice','#9966ff','#774dcb'))}
 <g class="mv" style="--d:.4s;--dd:.8s;--fx:220px">${nest(BOULON({m:'sad',spin:false}),720,236,140,'')}</g>
 ${drop(742,262,2)}${drop(856,250,2.6)}${drop(748,262,3.4)}
 ${tag(480,96,'Le ventilateur doit tourner seulement quand il fait chaud',3.8,'#ffd400','#141a33',20)}
 </svg>`};
})();

/* =====================================================================
   DÉCOR plein écran derrière le jeu (les deux versions)
   ===================================================================== */
const DECOR=`<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs>
 <linearGradient id="dw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0f1638"/><stop offset=".74" stop-color="#1c2858"/><stop offset="1" stop-color="#22306b"/></linearGradient>
 <linearGradient id="dc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3bf" stop-opacity=".16"/><stop offset="1" stop-color="#fff3bf" stop-opacity="0"/></linearGradient>
 <pattern id="dh" width="30" height="30" patternUnits="userSpaceOnUse"><circle cx="15" cy="15" r="3.4" fill="#3d2a12"/></pattern>
 <pattern id="dt" width="44" height="44" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="22" height="44" fill="#ffd400"/><rect x="22" width="22" height="44" fill="#141a33"/></pattern></defs>
 <rect width="1600" height="900" fill="url(#dw)"/>
 <g opacity=".42">${[[70,520],[650,330],[1040,490]].map(([x,w])=>`<rect x="${x}" y="150" width="${w}" height="300" rx="10" fill="#8a6a42"/><rect x="${x}" y="150" width="${w}" height="300" rx="10" fill="url(#dh)"/>`).join('')}
  <g transform="translate(40 60) scale(1.5)">${TOOLS}</g></g>
 <rect y="60" width="1600" height="34" fill="#0a0f2b"/>
 ${[400,1200].map(x=>`<path d="M${x} 94 V140" stroke="#0a0f2b" stroke-width="6"/><path d="M${x-40} 166 L${x-18} 140 H${x+18} L${x+40} 166Z" fill="#2b3036"/><ellipse cx="${x}" cy="166" rx="40" ry="8" fill="#fff6c8" opacity=".8"/><path d="M${x-40} 166 L${x-300} 700 H${x+300} L${x+40} 166Z" fill="url(#dc)"/>`).join('')}
 <g opacity=".6">${[220,1380].map(x=>`<rect x="${x-170}" y="590" width="340" height="22" rx="4" fill="#8b5a2b"/><rect x="${x-150}" y="612" width="18" height="88" fill="#5c3a1a"/><rect x="${x+132}" y="612" width="18" height="88" fill="#5c3a1a"/><rect x="${x-120}" y="560" width="60" height="30" rx="4" fill="#495057"/><rect x="${x+40}" y="550" width="90" height="40" rx="6" fill="#e03131"/>`).join('')}</g>
 <rect y="700" width="1600" height="200" fill="#2e261c"/>
 <rect y="692" width="1600" height="18" fill="url(#dt)" opacity=".55"/></svg>`;

window.ATELIER10={
 look:'x10 at10',
 decor:DECOR,
 order:[0,1,7,8],
 intro:{scene:SC_INTRO,place:'Atelier de Boulon · 15 h 58',title:'Alerte à l\'atelier !'},
 steps:{
  0:{scene:SC_SECU,place:'Affiche de sécurité · FMTT',title:'Inspection de sécurité'},
  1:{scene:SC_MDP,place:'Bureau du prof · Numérique',title:'L\'ordinateur verrouillé'},
  7:{scene:SC_MSG,place:'Messagerie de Boulon · Numérique',title:'Messages piégés'},
  8:{scene:SC_CIRC,place:'Établi électrique · FMTT',title:'Le circuit du ventilateur'}},
 final:{scene:SC_BOX,place:'Dernière étape',title:'La boîte à outils de Boulon',
  winScene:SC_WIN,winPlace:'Atelier de Boulon · 16 h 08',winTitle:'Boulon est réparé !'}
};
/* Version complète (25-30 min) : les 11 épreuves, mêmes scènes pour les 4 épreuves communes */
const A10=window.ATELIER10;
window.ATELIER30={
 look:'x30 at10',
 decor:DECOR,
 order:[0,1,2,3,4,5,6,7,8,9,10],
 intro:A10.intro,
 steps:Object.assign({},A10.steps,{
  2:{scene:SC_OUTILS,place:'Panneau à outils · FMTT',title:'Le bon outil'},
  3:{scene:SC_HW,place:'Coin informatique · Numérique',title:'Matériel ou logiciel ?'},
  4:{scene:SC_COND,place:'Banc de test · FMTT',title:'Qui laisse passer le courant ?'},
  5:{scene:SC_SITE,place:'Navigateur de Boulon · Numérique',title:'Trouve le bon tuto'},
  6:{scene:SC_SYM,place:'Tableau des schémas · FMTT',title:'Le langage des schémas'},
  9:{scene:SC_PROG,place:'Écran de programmation · Numérique',title:'Programme le ventilateur'},
  10:{scene:SC_THERMO,place:'Thermostat de Boulon · Numérique',title:'Le thermostat de Boulon'}}),
 final:Object.assign({},A10.final,{scene:boxScene(11),winPlace:'Atelier de Boulon · 16 h 28'})
};
/* Vidéos 3D (_sources/cine3d) : version courte seulement, la version complète garde les dessins */
{const V=window.CINE.video('atelier-10min'),v=(o,nom,s)=>({...o,scene:V(o.scene,nom,s)}),S=A10.steps;
 window.ATELIER10={...A10,intro:v(A10.intro,'intro',13.5),steps:{0:v(S[0],'secu',9),1:v(S[1],'mdp',9),7:v(S[7],'msg',9.5),8:v(S[8],'circuit',9.5)},
  final:{...v(A10.final,'boite',8.5),winScene:V(A10.final.winScene,'victoire',12)}}}
})();
