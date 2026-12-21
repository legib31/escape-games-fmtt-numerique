/* « L'atelier en panne » · version courte (10 min) : cinématiques et nouveau décor.
   Chargé APRÈS cine/cine.js (window.CINE) et AVANT le jeu : atelier.py l'ajoute à la version 10 min seulement.
   Le jeu lit window.ATELIER10 :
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
const SC_BOX=(()=>{const p='a5',BXS=[330,430,530,630],SL=[387,449,511,573];
 const rays=`<g opacity=".13">${Array.from({length:12},(_,i)=>`<path d="M0 0 L${r1(330*Math.cos(i*Math.PI/6-.12))} ${r1(330*Math.sin(i*Math.PI/6-.12))} L${r1(330*Math.cos(i*Math.PI/6+.12))} ${r1(330*Math.sin(i*Math.PI/6+.12))}Z" fill="#fff3bf"/>`).join('')}</g>`;
 return {dur:6200,title:4600,sfx:[[200,'good'],[400,'tick'],[600,'tick'],[800,'tick'],[1000,'tick'],[1400,'whoosh'],[1550,'pop'],[1700,'pop'],[1850,'pop'],[2000,'pop'],[2600,'clank'],[3000,'ping']],svg:`${SVG0}${WS(p,{lit:true})}
 <g transform="translate(480 330)"><g class="fadein" style="--d:2.4s;--dd:.6s"><g class="spin" style="--dd:16s">${rays}</g></g></g>
 ${BXS.map((x,i)=>`<g transform="translate(${x} 166)"><g class="pop" style="--d:${r1(.3+i*.2)}s"><circle r="46" fill="#ffd400" opacity=".35" filter="url(#${p}b)"/>${BATT(0,0,'','',.85)}</g></g>`).join('')}
 ${SL.map(x=>`<rect x="${x-25}" y="211" width="50" height="58" rx="10" fill="#0b1030" fill-opacity=".55" stroke="#ffd400" stroke-width="3" stroke-dasharray="7 5"/>`).join('')}
 ${SL.map((x,i)=>`<g transform="translate(${x} 240)"><g class="mv" style="--d:${r1(1.45+i*.15)}s;--dd:.6s;--fx:${BXS[i]-x}px;--fy:-74px;--fr:${i%2?30:-30}deg;--fs:.5">${TILE('?')}</g></g>`).join('')}
 <g transform="translate(480 294)">${TBOX(false)}</g>
 <g transform="translate(480 352)"><g class="shk" style="--d:2.6s">${LOCK}</g></g>
 <g class="mv" style="--d:.4s;--dd:.8s;--fx:-220px">${nest(BOULON({m:'happy',spin:true}),40,196,170,'')}</g>
 ${tag(480,96,'Remets les lettres dans l\'ordre !',3,'#ffd400','#141a33',24)}
 </svg>`};
})();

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
   DÉCOR plein écran derrière le jeu (version 10 min)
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
})();
