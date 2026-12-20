/* Escape game « Le robot trieur » — version courte (10 min, 4 épreuves)
   Mélange FMTT (les matériaux et leurs propriétés) + numérique (l'intelligence artificielle).
   Guide : Tritou. Fichier autonome : la partie commune est recopiée dans mix-tri-10min.js et mix-tri-25min.js.
   Reconstruire : node build.js (depuis _sources). */
(function(){
'use strict';
/* =====================================================================
   PARTIE COMMUNE (identique dans mix-tri-10min.js et mix-tri-25min.js)
   - dessins SVG des objets (viewBox -30 -30 60 60)
   - le guide Tritou
   - les épreuves interactives (aimant, IA biaisée, arbre de décision,
     labo des échantillons, contrôle humain)
   ===================================================================== */

/* ---------- Dessins des objets ---------- */
const can=c=>`<rect x="-12" y="-21" width="24" height="44" rx="4" fill="#ced4da" stroke="#495057" stroke-width="1.6"/><rect x="-12" y="-13" width="24" height="27" fill="${c}"/><path d="M-9 3 q4.5 -7 9 0 t9 0" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/><ellipse cy="-21" rx="12" ry="3.2" fill="#e9ecef" stroke="#495057" stroke-width="1.4"/><rect x="-3.5" y="-24.5" width="7" height="3.6" rx="1.8" fill="#868e96"/><rect x="-9" y="-17" width="3" height="37" rx="1.5" fill="#fff" opacity=".5"/>`;
const pet=(f,s,cap)=>`<path d="M-5 -22 h10 v4 q9 3 10 12 v6 q-2 2 0 4 v6 q-2 2 0 4 v8 q0 4 -4 4 h-22 q-4 0 -4 -4 v-8 q2 -2 0 -4 v-6 q2 -2 0 -4 v-6 q1 -9 10 -12 z" fill="${f}" fill-opacity=".6" stroke="${s}" stroke-width="1.8" stroke-linejoin="round"/><rect x="-6.5" y="-28" width="13" height="7" rx="2" fill="${cap}"/><path d="M-13 2 h26 M-13 12 h26" stroke="${s}" stroke-width="1.2" opacity=".7"/><path d="M-8 -6 v24" stroke="#fff" stroke-width="2.6" stroke-linecap="round" opacity=".8"/><path d="M6 -2 q3 4 0 8" fill="none" stroke="${s}" stroke-width="1.2" opacity=".8"/>`;
const bottle=(f,s,top,op)=>`<path d="M-3.5 -24 h7 v9 q0 4 5 7 q4 3 4 8 v22 q0 3 -3 3 h-19 q-3 0 -3 -3 v-22 q0 -5 4 -8 q5 -3 5 -7 z" fill="${f}" fill-opacity="${op}" stroke="${s}" stroke-width="1.8" stroke-linejoin="round"/><rect x="-4.2" y="-28" width="8.4" height="5" rx="1.2" fill="${top}"/><path d="M-8 -1 v20" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".55"/><rect x="-6" y="6" width="15" height="11" rx="1.5" fill="#fff4e0" stroke="${s}" stroke-width=".8"/>`;
const crown=(()=>{const p=[];for(let i=0;i<42;i++){const r=i%2?14.5:17.5,a=i*Math.PI/21;p.push((r*Math.sin(a)).toFixed(1)+','+(-r*Math.cos(a)).toFixed(1))}return p.join(' ')})();
const O={
 canette:can('#e03131'),
 canetteV:can('#2b8a3e'),
 conserve:`<rect x="-17" y="-15" width="34" height="35" rx="3" fill="#adb5bd" stroke="#495057" stroke-width="1.6"/><rect x="-17" y="-8" width="34" height="21" fill="#ffd43b"/><circle cx="-6" cy="3" r="5" fill="#e03131"/><circle cx="6" cy="4" r="4" fill="#e03131"/><path d="M-6 -2 l1.5 -2.5 M6 0 l1 -2" stroke="#2f9e44" stroke-width="1.8" stroke-linecap="round"/><path d="M-17 -11 h34 M-17 17 h34" stroke="#868e96" stroke-width="1.4"/><ellipse cy="-15" rx="17" ry="4" fill="#dee2e6" stroke="#495057" stroke-width="1.4"/><ellipse cy="-15" rx="12.5" ry="2.5" fill="none" stroke="#adb5bd" stroke-width="1.2"/><rect x="-14" y="-11" width="3" height="28" fill="#fff" opacity=".35"/>`,
 clou:`<g transform="rotate(35)"><rect x="-8" y="-24" width="16" height="4" rx="1.5" fill="#868e96" stroke="#495057" stroke-width="1.2"/><path d="M-2.4 -20 h4.8 v34 l-2.4 9 l-2.4 -9 z" fill="#adb5bd" stroke="#495057" stroke-width="1.2" stroke-linejoin="round"/><path d="M-0.8 -18 v30" stroke="#fff" stroke-width="1" opacity=".7"/></g>`,
 trombone:`<path d="M-4 16 V-14 a7 7 0 0 1 14 0 V14 a9 9 0 0 1 -18 0 V-8 a4.5 4.5 0 0 1 9 0 V10" fill="none" stroke="#6c757d" stroke-width="3" stroke-linecap="round" transform="rotate(-20)"/>`,
 cuivre:`<g fill="none" stroke="#a5501b" stroke-width="3.4"><ellipse cx="-11" rx="5.5" ry="14"/><ellipse cx="-4" rx="5.5" ry="14"/><ellipse cx="3" rx="5.5" ry="14"/><ellipse cx="10" rx="5.5" ry="14"/><path d="M15 3 q8 6 9 17"/></g><g fill="none" stroke="#f4a261" stroke-width="1.2"><path d="M-15 -6 q1 -6 4 -7 M-8 -6 q1 -6 4 -7 M-1 -6 q1 -6 4 -7 M6 -6 q1 -6 4 -7"/></g>`,
 alu:`<path d="M-16 -6 L-10 -16 L0 -18 L11 -14 L17 -4 L15 9 L7 17 L-5 18 L-14 11 Z" fill="#dee2e6" stroke="#868e96" stroke-width="1.6" stroke-linejoin="round"/><path d="M-10 -16 L-3 -4 L11 -14 M-3 -4 L-16 -6 M-3 -4 L4 6 L17 -4 M4 6 L7 17 M4 6 L-14 11" fill="none" stroke="#adb5bd" stroke-width="1.2"/><path d="M-8 -11 l6 -3 M6 9 l4 -4" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/>`,
 capsule:`<polygon points="${crown}" fill="#c92a2a" stroke="#7a1710" stroke-width="1.4" stroke-linejoin="round"/><circle r="11" fill="#e03131" stroke="#a61e1e" stroke-width="1.2"/><path d="M-6 -5 a8 8 0 0 1 8 -3" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/>`,
 bocal:`<rect x="-14" y="-12" width="28" height="34" rx="7" fill="#d0ebff" fill-opacity=".5" stroke="#339af0" stroke-width="2"/><rect x="-11" y="-20" width="22" height="9" rx="2" fill="#d0ebff" fill-opacity=".5" stroke="#339af0" stroke-width="2"/><path d="M-11 -16.5 h22" stroke="#74c0fc" stroke-width="1.2"/><path d="M-8 -6 v22" stroke="#fff" stroke-width="3" stroke-linecap="round"/><path d="M8 -4 v4" stroke="#fff" stroke-width="2" stroke-linecap="round"/>`,
 bvin:bottle('#2b8a3e','#174d24','#b07d48',.92),
 bverre:bottle('#d0ebff','#339af0','#868e96',.5),
 pet:pet('#d0ebff','#339af0','#1c7ed6'),
 petV:pet('#51cf66','#2b8a3e','#2f9e44'),
 petB:pet('#74c0fc','#1971c2','#1864ab'),
 yaourt:`<path d="M-14 -14 h28 l-4 34 h-20 z" fill="#fff" stroke="#868e96" stroke-width="1.6" stroke-linejoin="round"/><path d="M-12.6 -2 h25.2 l-1 11 h-23.2 z" fill="#f783ac"/><circle cy="3.5" r="3" fill="#fff"/><rect x="-16" y="-19" width="32" height="6" rx="2" fill="#e9ecef" stroke="#868e96" stroke-width="1.4"/>`,
 journal:`<rect x="-21" y="-16" width="42" height="32" rx="2" fill="#f8f9fa" stroke="#868e96" stroke-width="1.6"/><rect x="-17" y="-12" width="34" height="6" fill="#495057"/><path d="M-17 -1 h14 M-17 4 h14 M-17 9 h14 M3 -1 h14 M3 4 h14 M3 9 h10" stroke="#adb5bd" stroke-width="2"/><path d="M0 -4 v18" stroke="#dee2e6"/>`,
 carton:`<path d="M-20 -6 L0 -14 L20 -6 L0 2 Z" fill="#e0b47c" stroke="#8a5a2b" stroke-width="1.5" stroke-linejoin="round"/><path d="M-20 -6 L0 2 V22 L-20 14 Z" fill="#c8945a" stroke="#8a5a2b" stroke-width="1.5" stroke-linejoin="round"/><path d="M20 -6 L0 2 V22 L20 14 Z" fill="#b07d48" stroke="#8a5a2b" stroke-width="1.5" stroke-linejoin="round"/><path d="M-10 -10 L10 -2" stroke="#f1d6a8" stroke-width="3.5"/>`,
 cereales:`<path d="M13 -22 l6 3 v41 l-6 -3 z" fill="#c8945a" stroke="#8a5a2b" stroke-width="1.2" stroke-linejoin="round"/><rect x="-13" y="-22" width="26" height="44" rx="1.5" fill="#fab005" stroke="#8a5a2b" stroke-width="1.5"/><path d="M-9 -15 h18 M-9 -10 h12" stroke="#d9480f" stroke-width="3" stroke-linecap="round"/><path d="M-9 4 a9 9 0 0 0 18 0 z" fill="#fff"/><circle cx="-4" cy="2" r="2.4" fill="#e8590c"/><circle cx="2" cy="1" r="2.4" fill="#e8590c"/><circle cx="5" cy="3" r="2" fill="#e8590c"/>`,
 cuillere:`<g transform="rotate(-35)"><ellipse cy="-14" rx="8" ry="11" fill="#d4a373" stroke="#8a5a2b" stroke-width="1.5"/><ellipse cy="-14" rx="5" ry="7.5" fill="#c08552"/><rect x="-2.6" y="-3" width="5.2" height="30" rx="2.6" fill="#d4a373" stroke="#8a5a2b" stroke-width="1.5"/></g>`,
 tshirt:`<path d="M-8 -20 q8 6 16 0 l12 6 l-5 10 l-5 -2 v28 h-20 v-28 l-5 2 l-5 -10 z" fill="#e64980" stroke="#a61e4d" stroke-width="1.6" stroke-linejoin="round"/><path d="M-8 -20 q8 6 16 0" fill="none" stroke="#a61e4d" stroke-width="2"/><path d="M-4 4 h8" stroke="#fcc2d7" stroke-width="2" stroke-linecap="round"/>`,
 pull:`<path d="M-8 -20 q8 5 16 0 l12 5 l6 26 l-7 2 l-5 -16 v25 h-28 v-25 l-5 16 l-7 -2 l6 -26 z" fill="#5c7cfa" stroke="#364fc7" stroke-width="1.6" stroke-linejoin="round"/><path d="M-10 -8 l2.5 3 l2.5 -3 l2.5 3 l2.5 -3 l2.5 3 l2.5 -3 l2.5 3 l2.5 -3 M-10 4 l2.5 3 l2.5 -3 l2.5 3 l2.5 -3 l2.5 3 l2.5 -3 l2.5 3 l2.5 -3" fill="none" stroke="#dbe4ff" stroke-width="1.4"/><path d="M-13 19 h26" stroke="#364fc7" stroke-width="3"/>`,
 planche:`<rect x="-24" y="-9" width="48" height="18" rx="2" fill="#d4a373" stroke="#8a5a2b" stroke-width="1.6"/><path d="M-20 -3 q10 -4 20 0 t20 0 M-22 4 q12 3 24 -1 t20 1" fill="none" stroke="#a9743a" stroke-width="1.3"/><ellipse cx="6" cy="1" rx="3" ry="1.6" fill="none" stroke="#a9743a"/>`
};
const S=(k,w=56)=>`<svg viewBox="-30 -30 60 60" width="${w}" height="${w}" aria-hidden="true" focusable="false">${O[k]}</svg>`;
const P=(k,x,y,s=1)=>`<g transform="translate(${x} ${y}) scale(${s})">${O[k]}</g>`;
/* Aimant en U, pôles vers le bas (y de -24 à 18) */
const MAG=`<path d="M-18 10 V-6 a18 18 0 0 1 36 0 V10 h-11 V-6 a7 7 0 0 0 -14 0 V10 z" fill="#e03131" stroke="#7a1710" stroke-width="2.5" stroke-linejoin="round"/><rect x="-18" y="10" width="11" height="8" fill="#dee2e6" stroke="#495057" stroke-width="2"/><rect x="7" y="10" width="11" height="8" fill="#dee2e6" stroke="#495057" stroke-width="2"/>`;

/* ---------- Le guide : Tritou, petit robot de maintenance du centre de tri ---------- */
const GUIDE_IN=`<ellipse cx="100" cy="244" rx="62" ry="5" fill="#000" opacity=".12"/>
<path d="M100 30 V14" stroke="#04473f" stroke-width="5" stroke-linecap="round"/><circle cx="100" cy="11" r="8" fill="#ffd400" stroke="#04473f" stroke-width="3"/>
<path d="M50 162 Q26 152 24 126" stroke="#04473f" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M50 162 Q26 152 24 126" stroke="#63e6be" stroke-width="7" fill="none" stroke-linecap="round"/>
<g transform="translate(24 104) rotate(-10)"><path d="M-16 0 V12 a16 16 0 0 0 32 0 V0 h-10 V12 a6 6 0 0 1 -12 0 V0 z" fill="#e03131" stroke="#7a1710" stroke-width="2.5" stroke-linejoin="round"/><rect x="-16" y="-8" width="10" height="9" fill="#dee2e6" stroke="#495057" stroke-width="2"/><rect x="6" y="-8" width="10" height="9" fill="#dee2e6" stroke="#495057" stroke-width="2"/></g>
<path d="M150 162 Q174 152 174 130" stroke="#04473f" stroke-width="13" fill="none" stroke-linecap="round"/><path d="M150 162 Q174 152 174 130" stroke="#63e6be" stroke-width="7" fill="none" stroke-linecap="round"/>
<path d="M174 128 L180 116" stroke="#495057" stroke-width="7" stroke-linecap="round"/><circle cx="184" cy="102" r="13" fill="#d0ebff" fill-opacity=".75" stroke="#04473f" stroke-width="4"/><path d="M178 97 a7 7 0 0 1 7 -5" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
<rect x="88" y="118" width="24" height="14" fill="#04473f"/>
<rect x="40" y="130" width="120" height="17" rx="7" fill="#0ca678" stroke="#04473f" stroke-width="5"/>
<path d="M48 147 H152 L144 222 H56 Z" fill="#20c997" stroke="#04473f" stroke-width="5" stroke-linejoin="round"/>
<path d="M68 158 L72 212 M132 158 L128 212" stroke="#0ca678" stroke-width="4" stroke-linecap="round"/>
<g transform="translate(100 186)" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 -13 L11 1 M5 0 L11 1 L13 -5"/><path d="M8 9 H-8 M-3 5 L-8 9 L-3 13"/><path d="M-11 2 L-3 -13 M-8 -12 L-3 -13 L-1 -7"/></g>
<circle cx="72" cy="230" r="13" fill="#343a40" stroke="#04473f" stroke-width="4"/><circle cx="72" cy="230" r="4" fill="#adb5bd"/><circle cx="128" cy="230" r="13" fill="#343a40" stroke="#04473f" stroke-width="4"/><circle cx="128" cy="230" r="4" fill="#adb5bd"/>
<circle cx="46" cy="76" r="8" fill="#ffd400" stroke="#04473f" stroke-width="3"/><circle cx="154" cy="76" r="8" fill="#ffd400" stroke="#04473f" stroke-width="3"/>
<rect x="48" y="30" width="104" height="92" rx="26" fill="#12b886" stroke="#04473f" stroke-width="5"/>
<rect x="60" y="43" width="80" height="67" rx="18" fill="#0b2b26"/>
<ellipse cx="82" cy="70" rx="9" ry="11" fill="#7ff0d0"/><ellipse cx="118" cy="70" rx="9" ry="11" fill="#7ff0d0"/><circle cx="85" cy="66" r="3.2" fill="#fff"/><circle cx="121" cy="66" r="3.2" fill="#fff"/>
<circle cx="70" cy="90" r="5" fill="#f783ac" opacity=".55"/><circle cx="130" cy="90" r="5" fill="#f783ac" opacity=".55"/>`;
const GUIDE={
 name:'Tritou',pitch:1.35,
 svg:`<svg viewBox="0 0 200 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Tritou, le petit robot du centre de tri">${GUIDE_IN}<path id="gm" transform="translate(100 96)" d="M-16 -2 Q0 14 16 -2" fill="none" stroke="#7ff0d0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`
};
const THUMB=`<g transform="translate(-36 -44) scale(.35)">${GUIDE_IN}<path transform="translate(100 96)" d="M-16 -2 Q0 14 16 -2" fill="none" stroke="#7ff0d0" stroke-width="5" stroke-linecap="round"/></g>`;
const THEME={acc:'#0a7d6f',accd:'#04473f',acc2:'light-dark(#d2f4ec,#0f4d45)'};

/* ---------- Icônes des épreuves (viewBox -60 -45 120 90) ---------- */
const T=(x,y,s,txt,c='#fff',w=900)=>`<text x="${x}" y="${y}" font-size="${s}" font-weight="${w}" fill="${c}" text-anchor="middle" font-family="Nunito,sans-serif">${txt}</text>`;
const IC={
 aimant:`<g transform="translate(-18 -20)"><path d="M0 -24 V-30" stroke="#495057" stroke-width="3"/>${MAG}</g>${P('conserve',-18,22,.62)}<path d="M-38 4 h-8 M2 4 h8 M-34 -2 l-6 -4 M-2 -2 l6 -4" stroke="#f59f00" stroke-width="3" stroke-linecap="round"/>${P('canette',34,16,.75)}`,
 biais:`<rect x="-44" y="-38" width="88" height="60" rx="8" fill="#0b2b26" stroke="#04473f" stroke-width="4"/><rect x="-8" y="22" width="16" height="9" fill="#495057"/><rect x="-24" y="31" width="48" height="7" rx="3" fill="#495057"/>${P('petV',-16,-8,.82)}<rect x="6" y="-24" width="32" height="18" rx="5" fill="#c92a2a"/>${T(22,-11,11,'VERRE')}${T(22,14,26,'?','#ff8787')}`,
 fiches:`<g transform="rotate(-8)"><rect x="-50" y="-36" width="52" height="68" rx="6" fill="#fff" stroke="#04473f" stroke-width="3"/>${P('bocal',-24,-10,.7)}<path d="M-42 16 h34 M-42 23 h24" stroke="#adb5bd" stroke-width="3" stroke-linecap="round"/></g><g transform="rotate(7)"><rect x="-2" y="-34" width="52" height="68" rx="6" fill="#fff" stroke="#04473f" stroke-width="3"/>${P('conserve',24,-10,.58)}<path d="M6 16 h34 M6 23 h24" stroke="#adb5bd" stroke-width="3" stroke-linecap="round"/></g>`,
 arbre:`<rect x="-20" y="-42" width="40" height="20" rx="6" fill="#12b886" stroke="#04473f" stroke-width="3"/>${T(0,-27,15,'?')}<path d="M0 -22 L-30 -2 M0 -22 L30 -2" stroke="#04473f" stroke-width="3"/>${T(-24,-12,10,'oui','#04473f')}${T(24,-12,10,'non','#04473f')}<rect x="-48" y="-2" width="36" height="18" rx="6" fill="#dee2e6" stroke="#495057" stroke-width="3"/>${T(-30,11,10,'ACIER','#343a40')}<rect x="12" y="-2" width="36" height="18" rx="6" fill="#12b886" stroke="#04473f" stroke-width="3"/>${T(30,11,13,'?')}<path d="M30 16 L16 30 M30 16 L44 30" stroke="#04473f" stroke-width="3"/><rect x="0" y="30" width="30" height="13" rx="4" fill="#b2f2bb" stroke="#2b8a3e" stroke-width="2.5"/><rect x="32" y="30" width="26" height="13" rx="4" fill="#a5d8ff" stroke="#1971c2" stroke-width="2.5"/>`,
 etiq:`${P('bocal',-30,10,.95)}<path d="M-30 -10 Q-26 -30 -6 -26" fill="none" stroke="#868e96" stroke-width="2"/><g transform="rotate(-10 18 -10)"><path d="M-6 -30 h50 v36 h-50 l-12 -18 z" fill="#fff3bf" stroke="#e67700" stroke-width="3" stroke-linejoin="round"/><circle cx="-8" cy="-12" r="3.5" fill="#fff" stroke="#e67700" stroke-width="2"/>${T(19,-7,13,'VERRE','#7a4b00')}</g>`,
 labo:`<rect x="-54" y="22" width="108" height="10" rx="3" fill="#868e96"/><rect x="-48" y="-12" width="22" height="34" rx="3" fill="#adb5bd" stroke="#495057" stroke-width="2.5"/><rect x="-18" y="-12" width="22" height="34" rx="3" fill="#a5d8ff" fill-opacity=".6" stroke="#339af0" stroke-width="2.5"/><rect x="12" y="-12" width="22" height="34" rx="3" fill="#c69c6d" stroke="#8a5a2b" stroke-width="2.5"/>${T(-37,11,16,'?')}${T(-7,11,16,'?','#1864ab')}${T(23,11,16,'?')}<circle cx="32" cy="-24" r="14" fill="#e7f5ff" fill-opacity=".7" stroke="#04473f" stroke-width="4"/><path d="M42 -14 L54 -2" stroke="#04473f" stroke-width="6" stroke-linecap="round"/>`,
 bacs:`${P('bvin',-36,-6,.75)}${P('petV',-12,-4,.75)}<rect x="-52" y="6" width="70" height="34" rx="5" fill="#2b8a3e" stroke="#174d24" stroke-width="3"/>${T(-17,29,14,'VERRE')}<circle cx="28" cy="-8" r="17" fill="#fff" fill-opacity=".8" stroke="#04473f" stroke-width="4"/>${T(28,0,24,'!','#c92a2a')}<path d="M40 4 L54 18" stroke="#04473f" stroke-width="7" stroke-linecap="round"/>`,
 humain:`<rect x="-52" y="-38" width="64" height="48" rx="6" fill="#0b2b26" stroke="#04473f" stroke-width="3"/>${T(-20,-12,20,'IA','#63e6be')}<rect x="-44" y="-2" width="48" height="5" rx="2.5" fill="#12b886"/><circle cx="32" cy="-14" r="11" fill="#f1c27d" stroke="#141a33" stroke-width="2.5"/><path d="M13 30 q0 -24 19 -24 q19 0 19 24 z" fill="#4dabf7" stroke="#141a33" stroke-width="2.5"/><path d="M-44 22 l10 10 l22 -24" stroke="#2f9e44" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
 intro:`<rect x="-58" y="14" width="116" height="12" rx="6" fill="#495057"/><circle cx="-48" cy="20" r="3.5" fill="#adb5bd"/><circle cx="-24" cy="20" r="3.5" fill="#adb5bd"/><circle cx="0" cy="20" r="3.5" fill="#adb5bd"/><circle cx="24" cy="20" r="3.5" fill="#adb5bd"/><circle cx="48" cy="20" r="3.5" fill="#adb5bd"/>${P('canette',-40,-6,.62)}${P('bocal',-14,-4,.62)}${P('petV',12,-5,.65)}${P('carton',40,-2,.62)}<path d="M-30 -40 h60" stroke="#ffd400" stroke-width="5" stroke-dasharray="8 6"/>`,
 final:`<rect x="-50" y="-38" width="100" height="76" rx="12" fill="#343a40" stroke="#141a33" stroke-width="3"/><circle cy="-10" r="19" fill="#12b886" stroke="#04473f" stroke-width="4"/><path d="M0 -23 v11 M-8 -18 a11 11 0 1 0 16 0" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>`
};

/* ---------- Données sur les objets ---------- */
const MI={
 canette:{k:'canette',t:'Canette de soda',fe:false,mat:'aluminium',test:"Rien ne bouge ! La canette est en aluminium : c'est un métal, mais l'aimant ne l'attire pas.",why:"Non ! Cette canette est en aluminium, comme la plupart des canettes en Belgique. L'aluminium est un métal, mais il n'est PAS attiré par l'aimant. Teste-la sur le banc !",ok:"Oui : la canette en aluminium n'est pas attirée."},
 conserve:{k:'conserve',t:'Boîte de conserve',fe:true,mat:'acier',test:"Clac ! La boîte de conserve colle à l'aimant : elle est en acier.",why:"La boîte de conserve est en acier (du fer avec un peu de carbone). L'acier est attiré par l'aimant ! Teste-la sur le banc.",ok:"Bien ! La boîte de conserve est en acier."},
 clou:{k:'clou',t:'Clou',fe:true,mat:'acier',test:"Clac ! Le clou est en acier : l'aimant l'attire.",why:"Le clou est en acier : l'aimant l'attire. Essaie-le sur le banc !",ok:"Oui, le clou en acier est attiré."},
 cuivre:{k:'cuivre',t:'Fil de cuivre',fe:false,mat:'cuivre',test:"Rien ne bouge ! Le cuivre, ce métal orangé des fils électriques, n'est pas attiré par l'aimant.",why:"Le cuivre est un métal, mais l'aimant ne l'attire pas. Teste-le sur le banc !",ok:"Exact, le cuivre n'est pas attiré."},
 trombone:{k:'trombone',t:'Trombone',fe:true,mat:'acier',test:"Clac ! Le trombone est un petit fil d'acier : il est attiré !",why:"Le trombone est un fil d'acier : l'aimant l'attire. Teste-le !",ok:"Oui, le trombone en acier est attiré."},
 alu:{k:'alu',t:'Boule de papier alu',fe:false,mat:'aluminium',test:"Rien ne bouge ! Le « papier » alu est en aluminium : il n'est pas attiré.",why:"Le papier alu n'est pas du papier : c'est de l'aluminium, un métal que l'aimant n'attire pas.",ok:"Bien vu : l'aluminium n'est pas attiré."},
 capsule:{k:'capsule',t:'Capsule de bouteille',fe:true,mat:'acier',test:"Clac ! La capsule de bouteille est en acier peint : attirée !",why:"La capsule de bouteille est en acier (peint en rouge) : l'aimant l'attire. La couleur ne compte pas !",ok:"Oui, la capsule en acier est attirée."}
};

/* ---------- Épreuve : le test de l'aimant (custom) ---------- */
function magnetStep(o){
 const it=o.items.map(k=>MI[k]);
 return {name:"Le test de l'aimant",title:"Le test de l'aimant",kind:'f',type:'custom',icon:IC.aimant,
  mission:"Teste chaque objet avec l'aimant, puis range-le dans le bon bac.",
  say:o.say,
  hint:"Pas sûr ? Dépose l'objet sur le banc d'essai, sous l'aimant : tu verras s'il est attiré. Attention : tous les métaux ne sont pas attirés !",
  win:"Bravo ! L'aimant attire le fer et l'acier : les métaux ferreux. L'aluminium et le cuivre sont aussi des métaux, mais l'aimant ne les attire pas. Au centre de tri, un gros aimant retire l'acier du tapis !",
  sol:`Attirés par l'aimant (métaux ferreux) : <b>${it.filter(x=>x.fe).map(x=>x.t+' ('+x.mat+')').join(', ')}</b>.<br>Pas attirés : <b>${it.filter(x=>!x.fe).map(x=>x.t+' ('+x.mat+')').join(', ')}</b>.<br>À retenir : l'aimant attire le fer et l'acier, pas l'aluminium ni le cuivre (ce sont pourtant des métaux). L'élève peut tester chaque objet sans pénalité sur le banc d'essai ; seule une erreur de bac est pénalisée.`,
  render(api){
   let busy=false,done=false;
   api.box.innerHTML=`<div class="tri-mag">
    <div><p class="tri-lbl">Le tapis roulant</p><div class="tri-pool">${api.shuffle(it.map((_,i)=>i)).map(i=>`<div class="chip tri-chip" data-i="${i}">${S(it[i].k,46)}<span>${it[i].t}</span><em class="tri-badge"></em></div>`).join('')}</div></div>
    <div class="tri-banc drop" data-z="test"><p class="tri-lbl" style="margin:0">Banc d'essai</p><svg class="tri-magsvg" viewBox="-30 -36 60 56" aria-hidden="true"><path d="M0 -36 V-24" stroke="#495057" stroke-width="3"/>${MAG}</svg><div class="tri-plat"><div class="tri-on" id="trion"></div></div><p class="tri-res" id="trires">Dépose un objet ici pour le tester.</p></div>
   </div>
   <div class="tri-bins">
    <div class="tri-bin drop" data-z="oui" style="color:#a61e1e;background:#ffe3e3"><h3>Attiré par l'aimant</h3><p>Métaux ferreux : fer, acier</p><div class="tri-in"></div></div>
    <div class="tri-bin drop" data-z="non" style="color:#343a40;background:#e9ecef"><h3>Pas attiré par l'aimant</h3><p>Tous les autres</p><div class="tri-in"></div></div>
   </div>
   <p class="small">Glisse un objet avec la souris ou le doigt (ou clique sur l'objet, puis sur une zone). Tester sur le banc ne coûte rien !</p>`;
   api.$$('.tri-chip').forEach(c=>api.draggable(c,+c.dataset.i));
   api.onDrop(async(z,i,el)=>{
    if(done||!z.dataset.z||!el)return;const x=it[i];
    if(busy){api.say("Attends la fin du test en cours !",'ok');return}
    if(z.dataset.z==='test'){
     busy=true;const on=api.$('#trion'),res=api.$('#trires');
     on.className='tri-on';on.innerHTML=S(x.k,64);res.textContent='Test en cours…';api.sfx.click();
     await api.sleep(450);if(!api.alive())return;
     if(x.fe){on.classList.add('up');api.tone(1500,.05,'square');res.innerHTML='<b class="tri-yes">Clac ! Attiré par l\'aimant.</b>'}
     else{on.classList.add('wob');api.tone(240,.15,'triangle');res.innerHTML='<b class="tri-no">Rien ne bouge : pas attiré.</b>'}
     const b=el.querySelector('.tri-badge');if(b){b.textContent=x.fe?'attiré':'pas attiré';b.className='tri-badge '+(x.fe?'y':'n')}
     api.say(x.test,x.fe?'wow':'ok');
     await api.sleep(650);if(!api.alive())return;busy=false;return}
    if((z.dataset.z==='oui')===x.fe){
     el.remove();z.querySelector('.tri-in').insertAdjacentHTML('beforeend',`<span class="tri-mini" title="${x.t}">${S(x.k,40)}</span>`);
     if(!api.$('.tri-pool .tri-chip')){done=true;api.win()}else api.good(x.ok)}
    else{api.shake(el);api.fail(x.why)}
   });
  }};
}

/* ---------- Épreuve : l'IA qui voyait vert (données, biais, entraînement) ---------- */
function biasStep(o){
 const goods=o.cands.filter(c=>c.good).length;
 return {name:"L'IA qui voyait vert",title:"L'IA qui voyait vert",kind:'n',type:'custom',icon:IC.biais,
  mission:`L'IA prend une bouteille en plastique pour du verre ! Ajoute ${goods} bons exemples à ses données, puis ré-entraîne-la.`,
  say:"Regarde l'écran : l'IA dit « VERRE » pour une bouteille en plastique ! Observe ses données d'entraînement : qu'ont-elles de bizarre ?",
  hint:"L'IA croit que « vert = verre ». Montre-lui des objets verts qui ne sont pas en verre, et du verre qui n'est pas vert. Et lis bien chaque étiquette !",
  win:"L'IA ne se trompe plus ! Une IA apprend à partir d'exemples étiquetés : ses données d'entraînement. Si tous ses exemples se ressemblent, elle apprend une fausse règle (« vert = verre ») : c'est un biais. Il faut des données variées et bien étiquetées.",
  sol:`Bons exemples à ajouter : <b>${o.cands.filter(c=>c.good).map(c=>c.t+' étiqueté(e) '+c.lab).join(' ; ')}</b>.<br>Pièges : ${o.cands.filter(c=>!c.good).map(c=>c.t+' étiqueté(e) '+c.lab+' ('+c.trap+')').join(' ; ')}.<br>Puis « Entraîner l'IA » : le test montre que l'IA reconnaît maintenant les objets. Notion : biais dû à des données d'entraînement trop semblables ; importance d'étiquettes justes.`,
  render(api){
   let n=0,done=false,trained=false;
   api.box.innerHTML=`<div class="tri-ia"><div class="tri-scr"><p class="tri-scrh">CAMÉRA DE ROBO-TRI</p><div class="tri-scrobj" id="tricam">${S(o.err.k,96)}</div><p class="tri-pred bad" id="tripred">IA : ${o.err.ia} ✗<small>sûre à ${o.err.pc} %</small></p></div>
    <div class="tri-data"><p class="tri-lbl">Les données d'entraînement de l'IA</p><div class="tri-cols">${o.train.map(c=>`<div class="tri-col" data-l="${c.lab}"><b>${c.lab}</b><div class="tri-ex">${c.ks.map(k=>S(k,40)).join('')}</div></div>`).join('')}</div><p class="small" style="margin:8px 0 0">${o.note}</p></div></div>
    <p class="tri-lbl" style="margin-top:16px">Choisis les ${goods} exemples qui vont corriger l'IA :</p>
    <div class="tri-cands">${api.shuffle(o.cands.map((_,i)=>i)).map(i=>{const c=o.cands[i];return `<button class="pick img tri-cand" data-i="${i}">${S(c.k,60)}<span>${c.t}</span><span class="tri-tag">Étiquette : ${c.lab}</span></button>`}).join('')}</div>
    <div class="row"><button class="btn" id="tritrain" disabled>Entraîner l'IA</button><div class="tri-prog" id="triprog" hidden><i></i></div></div><div class="tri-tres" id="trires"></div>`;
   api.$$('.tri-cand').forEach(b=>b.onclick=()=>{
    if(done||trained||b.disabled)return;const c=o.cands[+b.dataset.i];b.disabled=true;
    if(c.good){b.classList.add('good');n++;api.$(`.tri-col[data-l="${c.lab}"] .tri-ex`).insertAdjacentHTML('beforeend',`<span class="new">${S(c.k,40)}</span>`);
     if(n===goods){api.$('#tritrain').disabled=false;api.sfx.good();api.say("Tes nouveaux exemples sont dans les données. Clique maintenant sur « Entraîner l'IA » !",'happy')}else api.good(c.ok)}
    else{b.classList.add('badc');api.fail(c.why)}});
   api.$('#tritrain').onclick=async()=>{
    if(trained||n<goods)return;trained=true;const bt=api.$('#tritrain');bt.disabled=true;
    api.$$('.tri-cand').forEach(x=>x.disabled=true);
    const pg=api.$('#triprog');pg.hidden=false;
    api.say("Entraînement… L'IA compare tous ses exemples pour trouver ce qui distingue vraiment chaque matériau.",'wow');
    for(let p=0;p<=100;p+=10){pg.firstElementChild.style.width=p+'%';api.tone(400+p*4,.04,'square');await api.sleep(170);if(!api.alive())return}
    const out=api.$('#trires');out.innerHTML='<p class="tri-lbl" style="margin:0 0 6px">Test sur des objets que l\'IA n\'a jamais vus :</p>';
    for(const t of o.tests){
     api.$('#tricam').innerHTML=S(t.k,96);const pr=api.$('#tripred');pr.className='tri-pred';pr.textContent='Analyse…';
     await api.sleep(550);if(!api.alive())return;
     pr.className='tri-pred good';pr.innerHTML=`IA : ${t.lab} ✓<small>sûre à ${t.pc} %</small>`;api.sfx.good();
     out.insertAdjacentHTML('beforeend',`<span class="tri-tok ok">${S(t.k,34)}${t.t} → <b>${t.lab}</b></span>`);
     await api.sleep(750);if(!api.alive())return}
    done=true;api.win()};
  }};
}

/* ---------- Épreuve : l'arbre de décision (custom) ---------- */
const LEAF={'ACIER':['#343a40','#e9ecef'],'VERRE':['#1b5e20','#d3f9d8'],'PAPIER-CARTON':['#0b4f8a','#d0ebff'],'PLASTIQUE':['#7a4b00','#fff3bf']};
function treeStep(o){
 return {name:"L'arbre de décision",title:"L'arbre de décision",kind:'n',type:'custom',icon:IC.arbre,
  mission:o.mission,say:o.say,hint:o.hint,sol:o.sol,
  win:"Ton arbre trie parfaitement ! Une IA de tri peut fonctionner avec un arbre de décision : des questions oui/non sur les propriétés des objets. Une vraie IA trouve elle-même ses questions à partir de milliers d'exemples… et un humain vérifie qu'elle ne se trompe pas.",
  render(api){
   const A=o.nodes.map(()=>null);let run=false,done=false;
   const leaf=(L,y)=>`<div class="tri-leaf" data-leaf="${L}" style="color:${LEAF[L][0]};background:${LEAF[L][1]}"><span class="tri-ans">${y?'oui':'non'} →</span><b>Bac ${L}</b><span class="tri-lin"></span></div>`;
   let h='';
   o.nodes.forEach((nd,j)=>{
    h+=`<div class="tri-node" data-n="${j}"><div class="tri-slot drop" data-s="${j}"></div><div class="tri-out">${[['yes',1],['no',0]].filter(([b])=>nd[b].leaf).map(([b,y])=>leaf(nd[b].leaf,y)).join('')}</div></div>`;
    [['yes',1],['no',0]].forEach(([b,y])=>{if(nd[b].node!==undefined)h+=`<div class="tri-down">↓ ${y?'oui':'non'}</div>`});
   });
   api.box.innerHTML=`<p class="tri-lbl">Les questions : glisse-les dans l'arbre (attention, ${o.qs.length-o.nodes.length>1?'il y en a '+(o.qs.length-o.nodes.length)+' de trop':'il y en a une de trop'} !)</p><div class="tri-qpool">${api.shuffle(o.qs.map((_,i)=>i)).map(i=>`<div class="chip tri-q" data-q="${i}">${o.qs[i].t}</div>`).join('')}</div>
    <div class="tri-tw"><div class="tri-tree">${h}</div>
    <div class="tri-side"><p class="tri-lbl">Objets de test</p><div class="tri-toks">${o.tests.map((t,i)=>`<span class="tri-tok" data-t="${i}">${S(t.k,34)}${t.t}</span>`).join('')}</div><div class="tri-cur" id="tricur">Place les questions, puis lance le test.</div><button class="btn go" id="trigo" disabled>Tester l'arbre</button></div></div>`;
   const clear=()=>{api.$$('.tri-lin').forEach(x=>x.innerHTML='');api.$$('.tri-tok').forEach(x=>x.classList.remove('ok','ko','cur'));api.$$('.tri-node').forEach(n=>n.classList.remove('hot'))};
   const draw=()=>{
    api.$$('.tri-slot').forEach(s=>{const j=+s.dataset.s,q=A[j];s.classList.toggle('full',q!==null);
     s.innerHTML=q===null?`<span class="tri-ph">Question ${j+1} : dépose une question ici</span>`:`<span>${o.qs[q].t}</span><button class="tri-x" data-s="${j}" aria-label="Retirer cette question">×</button>`});
    api.$$('.tri-q').forEach(c=>{c.style.display=A.includes(+c.dataset.q)?'none':''});
    api.$$('.tri-x').forEach(b=>b.onclick=()=>{if(run||done)return;A[+b.dataset.s]=null;api.tone(300,.06,'square');clear();draw()});
    api.$('#trigo').disabled=run||done||A.includes(null)};
   api.$$('.tri-q').forEach(c=>api.draggable(c,+c.dataset.q));
   draw();
   api.onDrop((z,q)=>{if(run||done||z.dataset.s===undefined)return;const j=+z.dataset.s,old=A.indexOf(q);if(old>-1)A[old]=null;A[j]=q;api.sfx.click();clear();draw();
    if(!A.includes(null))api.say("L'arbre est complet ! Clique sur « Tester l'arbre » pour y faire passer les objets.",'happy')});
   api.$('#trigo').onclick=async()=>{
    if(run||done||A.includes(null))return;run=true;draw();clear();const cur=api.$('#tricur');
    for(let ti=0;ti<o.tests.length;ti++){
     const t=o.tests[ti],tok=api.$(`.tri-tok[data-t="${ti}"]`);tok.classList.add('cur');
     cur.innerHTML=`<div class="tri-curh">${S(t.k,44)}<b>${t.t}</b></div>`;
     let j=0,lf=null,dec=null;
     for(;;){const q=o.qs[A[j]],a=!!t.p[q.id];if(q.decoy&&!dec)dec=q;
      api.$$('.tri-node').forEach(n=>n.classList.toggle('hot',+n.dataset.n===j));
      cur.insertAdjacentHTML('beforeend',`<span class="tri-step">${q.t} → <b>${a?'oui':'non'}</b></span>`);api.tone(a?700:420,.08,'triangle');
      await api.sleep(650);if(!api.alive())return;
      const br=a?o.nodes[j].yes:o.nodes[j].no;if(br.node!==undefined){j=br.node;continue}lf=br.leaf;break}
     api.$$('.tri-node').forEach(n=>n.classList.remove('hot'));
     api.$(`.tri-leaf[data-leaf="${lf}"] .tri-lin`).insertAdjacentHTML('beforeend',S(t.k,30));tok.classList.remove('cur');
     if(lf!==t.bac){tok.classList.add('ko');run=false;draw();
      api.fail(`${t.t} arrive dans le bac ${lf} au lieu du bac ${t.bac} ! `+(dec?dec.decoy:o.orderMsg));return}
     tok.classList.add('ok');api.sfx.good();await api.sleep(300);if(!api.alive())return}
    done=true;run=false;draw();cur.innerHTML='<b class="tri-yes">Tous les objets sont dans le bon bac !</b>';api.win()};
  }};
}

/* ---------- Styles propres au jeu (préfixe tri-) ---------- */
const CSS=`
.tri-lbl{font:800 14px Nunito,sans-serif;color:var(--mut);margin:0 0 6px;text-transform:uppercase;letter-spacing:.05em}
.tri-yes{color:#0b7a3b}.tri-no{color:#495057}
.tri-mag{display:grid;grid-template-columns:minmax(0,1fr) 230px;gap:14px;align-items:start}
@media(max-width:640px){.tri-mag{grid-template-columns:1fr}}
.tri-pool,.tri-qpool{display:flex;flex-wrap:wrap;gap:10px;padding:12px;border-radius:18px;background:var(--soft);min-height:80px;align-content:flex-start;justify-content:center}
.tri-pool:not(:has(.chip))::after{content:"Tout est trié !";color:var(--mut);font-weight:800;align-self:center}
.tri-chip{position:relative;padding:6px 12px 6px 8px}
.tri-badge{position:absolute;top:-11px;right:-6px;font:900 12px Nunito,sans-serif;font-style:normal;border-radius:99px;padding:2px 8px;display:none}
.tri-badge.y{display:block;background:#c92a2a;color:#fff}.tri-badge.n{display:block;background:#495057;color:#fff}
.tri-banc{border:3px dashed var(--acc);border-radius:18px;background:var(--soft);text-align:center;padding:8px 10px 10px}
.tri-magsvg{width:96px;height:auto;display:block;margin:0 auto}
.tri-plat{height:92px;display:flex;align-items:flex-end;justify-content:center;border-bottom:7px solid #868e96;margin:0 18px}
.tri-on{transition:transform .45s cubic-bezier(.5,1.6,.6,1)}.tri-on svg{width:64px;height:64px;display:block}
.tri-on.up{transform:translateY(-36px)}.tri-on.wob{animation:triwob .5s}
@keyframes triwob{25%{transform:translateX(-5px)}75%{transform:translateX(5px)}}
.tri-res{margin:8px 0 0;font-weight:800;font-size:15px;min-height:2.6em}
.tri-banc .tri-yes{color:var(--ok)}.tri-banc .tri-no{color:var(--mut)}
.tri-bins{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,240px),1fr));gap:14px;margin-top:14px}
.tri-bin{border:3px dashed currentColor;border-radius:20px;padding:12px;min-height:120px}
.tri-bin h3{font-size:21px}.tri-bin p{margin:0 0 8px;font-size:14px;font-weight:800}
.tri-in{display:flex;flex-wrap:wrap;gap:6px}
.tri-mini{background:#fff;border-radius:12px;padding:3px;display:inline-flex;box-shadow:0 2px 0 rgba(0,0,0,.12)}.tri-mini svg{width:40px;height:40px}
.tri-ia{display:grid;grid-template-columns:230px minmax(0,1fr);gap:14px;align-items:stretch}
@media(max-width:680px){.tri-ia{grid-template-columns:1fr}}
.tri-scr{background:#0b2b26;color:#c3fae8;border-radius:18px;padding:10px;text-align:center;border:4px solid #04473f;box-shadow:inset 0 0 0 2px #12b886}
.tri-scrh{margin:0;font:800 12px Nunito,sans-serif;letter-spacing:.14em;color:#63e6be}
.tri-scrobj svg{width:96px;height:96px;display:block;margin:4px auto}
.tri-pred{margin:4px 0 0;font:800 19px/1.2 'Baloo 2',Nunito,sans-serif;border-radius:10px;padding:5px 8px;background:#1e3d38}
.tri-pred small{display:block;font:700 13px Nunito,sans-serif;opacity:.9}
.tri-pred.bad{background:#c92a2a;color:#fff}.tri-pred.good{background:#2f9e44;color:#fff}
.tri-data{border:3px solid var(--line);border-radius:18px;padding:10px 12px;background:var(--soft)}
.tri-cols{display:grid;grid-template-columns:repeat(auto-fit,minmax(130px,1fr));gap:8px}
.tri-col{background:var(--card);border-radius:12px;padding:6px 8px}
.tri-col b{display:block;font:800 16px 'Baloo 2',Nunito,sans-serif;color:var(--acc)}
.tri-ex{display:flex;flex-wrap:wrap;gap:3px}.tri-ex svg{width:40px;height:40px;display:block}
.tri-ex .new{background:#d3f9d8;border-radius:8px;outline:3px solid #2f9e44;animation:pop .5s}
.tri-cands{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,165px),1fr));gap:10px}
.tri-cand{display:flex;flex-direction:column;align-items:center;gap:4px;font-size:15px;text-align:center}
.tri-cand svg{margin:0 auto}
.tri-tag{display:inline-block;background:#fff3bf;color:#5c3d00;border:2px dashed #e67700;border-radius:8px;padding:2px 8px;font-weight:900;font-size:14px}
.tri-prog{flex:1 1 200px;height:20px;border-radius:10px;background:var(--soft);box-shadow:inset 0 0 0 2px var(--line);overflow:hidden}
.tri-prog i{display:block;height:100%;width:0;background:linear-gradient(90deg,#12b886,#63e6be);transition:width .15s}
.tri-tres{display:flex;flex-wrap:wrap;gap:8px;margin-top:12px}.tri-tres p{flex:1 1 100%}
.tri-tok{display:inline-flex;align-items:center;gap:4px;border:3px solid var(--line);border-radius:12px;padding:2px 10px 2px 2px;font-weight:800;font-size:14px;background:var(--card);transition:.2s}
.tri-tok svg{flex:none}
.tri-tok.cur{border-color:var(--hl);box-shadow:0 0 0 4px color-mix(in srgb,var(--hl) 40%,transparent)}
.tri-tok.ok{border-color:var(--ok)}.tri-tok.ko{border-color:var(--bad);background:#fde0dd;color:#7a1710}
.tri-q{font-size:15px;max-width:100%}
.tri-tw{display:grid;grid-template-columns:minmax(0,1fr) 250px;gap:16px;margin-top:14px;align-items:start}
@media(max-width:760px){.tri-tw{grid-template-columns:1fr}}
.tri-tree{display:grid;gap:2px}
.tri-node{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:10px;align-items:center;border-radius:16px;padding:6px;transition:background .2s}
@media(max-width:520px){.tri-node{grid-template-columns:1fr}}
.tri-node.hot{background:color-mix(in srgb,var(--hl) 40%,transparent)}
.tri-slot{border:3px dashed var(--acc);border-radius:14px;min-height:60px;display:flex;align-items:center;justify-content:center;gap:6px;padding:6px 10px;font-weight:800;color:var(--mut);background:var(--card);text-align:center}
.tri-slot.full{border-style:solid;background:var(--acc2);color:var(--ink)}
.tri-ph{font-size:14px}
.tri-x{border:0;background:var(--acc);color:#fff;border-radius:50%;width:30px;height:30px;font-weight:900;flex:none;line-height:1}
.tri-out{display:grid;gap:6px}
.tri-leaf{border-radius:14px;padding:6px 10px;display:flex;align-items:center;gap:6px;flex-wrap:wrap;min-height:48px;border:3px solid currentColor}
.tri-ans{font-weight:900;font-size:14px;opacity:.85}.tri-leaf b{font:800 16px 'Baloo 2',Nunito,sans-serif}
.tri-lin{display:flex;flex-wrap:wrap;gap:2px}.tri-lin svg{background:#fff;border-radius:6px}
.tri-down{font-weight:900;color:var(--acc);padding:0 0 0 34px;font-size:16px}
.tri-side{border:3px solid var(--line);border-radius:18px;padding:10px;background:var(--soft);display:grid;gap:8px}
.tri-toks{display:flex;flex-wrap:wrap;gap:6px}
.tri-cur{min-height:96px;background:var(--card);border-radius:12px;padding:8px;font-size:14px;display:grid;gap:4px;align-content:start}
.tri-curh{display:flex;align-items:center;gap:6px;font-size:15px}
.tri-step{display:block;padding:2px 6px;border-left:4px solid var(--acc)}
.tri-lab{display:grid;grid-template-columns:minmax(0,.9fr) minmax(0,1.3fr);gap:14px;align-items:start}
@media(max-width:720px){.tri-lab{grid-template-columns:1fr}}
.tri-smps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.tri-smp{border:3px solid var(--line);border-radius:14px;background:var(--card);padding:6px 4px;font-weight:900;display:flex;flex-direction:column;align-items:center;gap:2px;min-height:100px;font-size:14px}
.tri-smp svg{width:60px;height:44px}
.tri-smp.on{border-color:var(--acc);box-shadow:0 0 0 4px color-mix(in srgb,var(--acc) 30%,transparent)}
.tri-smp.ok{border-color:var(--ok);background:#d7f5e3;color:#0b5a32}
.tri-nm{font-size:13px;color:var(--mut)}.tri-smp.ok .tri-nm{color:#0b5a32}
.tri-bench{border:3px solid var(--line);border-radius:18px;padding:10px 12px;background:var(--soft)}
.tri-bench h3{font-size:20px;margin:0 0 6px}
.tri-sc{width:100%;height:auto;max-height:180px;display:block;border-radius:12px;background:#f8f9fa}
.tri-tests{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 8px}
.tri-tests .btn{min-height:44px;font-size:16px;padding:6px 14px}
.tri-rl{display:grid;gap:3px;margin:0 0 10px;font-size:15px;font-weight:700}
.tri-rl span b{display:inline-block;min-width:4.6em}
.tri-names{display:flex;flex-wrap:wrap;gap:6px}
.tri-names .pkb{min-height:44px;font-size:16px;padding:0 12px}
.tri-names .pkb:disabled{opacity:.35;cursor:default}
.tri-mv{transition:transform .5s cubic-bezier(.5,1.6,.6,1)}
.tri-fold{transition:transform .5s ease;transform-origin:160px 80px}
.tri-shk{animation:triwob .4s 2}
.tri-hr{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr) auto;gap:10px;align-items:center;border:3px solid var(--line);border-radius:16px;padding:8px 12px;margin-bottom:8px;background:var(--card)}
@media(max-width:680px){.tri-hr{grid-template-columns:1fr}}
.tri-hr.done{border-color:var(--ok)}
.tri-hobj{display:flex;align-items:center;gap:8px;font-weight:800}.tri-hobj svg{flex:none}
.tri-hia{font-size:15px}.tri-hia b{font:800 18px 'Baloo 2',Nunito,sans-serif}
.tri-conf{height:10px;border-radius:5px;background:var(--soft);box-shadow:inset 0 0 0 1px var(--line);overflow:hidden;margin:3px 0 0}
.tri-conf i{display:block;height:100%;background:#12b886}
.tri-hbtn{display:flex;gap:8px;flex-wrap:wrap}.tri-hbtn .btn{min-height:44px;font-size:16px;padding:6px 16px}
.tri-fix{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-weight:800}
.tri-fix .pkb{min-height:42px;font-size:15px;padding:0 12px}
.tri-st{font-weight:900;color:var(--ok)}
.tri-fq{margin-top:14px}
`;

/* ---------- Épreuve : les fiches matériaux (match) ---------- */
const FICHE={
 verre:{a:'Verre',ic:'bocal',b:"Transparent, rigide et cassant. Il se recycle à l'infini sans perdre sa qualité !",why:"Le verre est transparent et cassant. Cherche la fiche qui parle de transparence.",ok:"Oui ! Et le verre se recycle à l'infini."},
 acier:{a:'Acier',ic:'conserve',b:"Métal solide, attiré par l'aimant. Il rouille s'il n'est pas protégé.",why:"L'acier, c'est le métal attiré par l'aimant. Relis bien les fiches !",ok:"Exact : l'acier est attiré par l'aimant."},
 alu:{a:'Aluminium',ic:'canette',b:"Métal léger et malléable : il se plie et garde sa forme. L'aimant ne l'attire pas et il ne rouille pas.",why:"L'aluminium est un métal léger que l'aimant n'attire PAS. Cherche cette fiche !",ok:"Bien ! L'aluminium est léger et l'aimant ne l'attire pas."},
 bois:{a:'Bois',ic:'planche',b:"Matériau naturel qui vient du tronc des arbres. Il flotte sur l'eau et isole bien de la chaleur.",why:"Le bois vient du tronc des arbres et il flotte. Cherche cette fiche !",ok:"Oui, le bois flotte et isole de la chaleur."},
 plastique:{a:'Plastique',ic:'pet',b:"Fabriqué à partir du pétrole. Léger, il peut être souple ou rigide.",why:"Le plastique est fabriqué à partir du pétrole. Relis les fiches !",ok:"Exact : le plastique est fabriqué à partir du pétrole."},
 papier:{a:'Papier-carton',ic:'carton',b:"Fait de fibres de bois écrasées. Il se déchire, et se recycle environ 5 à 7 fois.",why:"Le papier et le carton sont faits de fibres et se déchirent facilement.",ok:"Oui ! Ses fibres s'abîment un peu à chaque recyclage."}
};
function ficheStep(keys){
 return {name:'Les fiches matériaux',title:'Les fiches matériaux',kind:'f',type:'match',icon:IC.fiches,
  mission:'Lis chaque fiche, puis dépose dessus le bon matériau.',
  say:"ROBO-TRI a perdu ses fiches matériaux ! Chaque fiche décrit les propriétés d'un matériau. À toi de retrouver lequel.",
  hint:"Cherche les mots importants : « transparent », « attiré par l'aimant », « léger », « vient des arbres »… Ce sont les propriétés du matériau.",
  win:"Tes fiches sont prêtes ! Chaque matériau a ses propriétés : transparent ou opaque, attiré par l'aimant ou non, rigide ou malléable, flotte ou coule… Ce sont elles qui permettent de le reconnaître et de le trier.",
  slot:'Dépose le matériau ici',cols:200,
  pairs:keys.map(k=>{const f=FICHE[k];return {a:f.a,ic:S(f.ic,40),b:f.b,why:f.why,ok:f.ok}})};
}

/* =====================================================================
   CINÉMATIQUES (version 10 min seulement) — lecteur : cine/cine.js (window.CINE)
   Scène 960 × 540, contenu important entre y = 80 et y = 460 (bandes noires du cinéma).
   Règle : une animation CSS remplace l'attribut transform du même élément,
   donc toujours <g transform="…"><g class="pop">…</g></g>.
   ===================================================================== */
const {r1,SVG0,D,nest,glow,blur,T:TX,tag,check,cross}=window.CINE.h;
const MOUTHS={happy:'M-16 -2 Q0 14 16 -2',wow:'M-7 2 a7 6 0 1 0 14 0 a7 6 0 1 0 -14 0',sad:'M-14 6 Q0 -4 14 6',ok:'M-12 2 H12'};
const TRITOU=(m='happy')=>`<svg viewBox="0 0 200 250">${GUIDE_IN}<path transform="translate(100 96)" d="${MOUTHS[m]}" fill="none" stroke="#7ff0d0" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
/* objet animé : position, échelle, classe d'animation, variables */
const IT=(k,x,y,s=1,cls='',st='')=>`<g transform="translate(${x} ${y})"><g class="${cls}" style="${st}"><g transform="scale(${s})">${O[k]}</g></g></g>`;
/* le hall du centre de tri : murs, fenêtres, poutres, lampes, sol */
const HALL=p=>`<defs>
 <linearGradient id="${p}w" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#082925"/><stop offset=".7" stop-color="#11524a"/><stop offset="1" stop-color="#186459"/></linearGradient>
 <linearGradient id="${p}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a646e"/><stop offset="1" stop-color="#2c333a"/></linearGradient>
 <linearGradient id="${p}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3bf" stop-opacity=".34"/><stop offset="1" stop-color="#fff3bf" stop-opacity="0"/></linearGradient>
 ${glow(p+'g',6)}${blur(p+'b',8)}</defs>
 <rect width="960" height="540" fill="url(#${p}w)"/>
 <g fill="#1e7a6e" opacity=".42">${[160,480,800].map(x=>`<rect x="${x-112}" y="92" width="224" height="128" rx="6"/>`).join('')}</g>
 <g stroke="#082925" stroke-width="7">${[160,480,800].map(x=>`<path d="M${x-112} 135 H${x+112} M${x-112} 178 H${x+112} M${x-37} 92 V220 M${x+37} 92 V220"/>`).join('')}</g>
 <g fill="#061f1c">${[0,320,640,960].map(x=>`<rect x="${x-13}" y="40" width="26" height="370"/>`).join('')}<rect y="40" width="960" height="24"/></g>
 ${[240,720].map(x=>`<path d="M${x} 64 V100" stroke="#061f1c" stroke-width="4"/><path d="M${x-30} 120 L${x-14} 100 H${x+14} L${x+30} 120Z" fill="#2b3036"/><ellipse cx="${x}" cy="120" rx="30" ry="6" fill="#fff6c8"/><path d="M${x-30} 120 L${x-200} 410 H${x+200} L${x+30} 120Z" fill="url(#${p}c)"/>`).join('')}
 <rect y="404" width="960" height="136" fill="url(#${p}f)"/><path d="M0 404 H960" stroke="#22282e" stroke-width="5"/>
 <g fill="#ffd400" opacity=".5">${Array.from({length:26},(_,i)=>`<path d="M${i*40-10} 446 h22 l-12 14 h-22z"/>`).join('')}</g>`;
/* tapis roulant (rouleaux qui tournent, surface qui avance) */
const BELT=(y,x0,x1)=>{const n=Math.max(2,Math.round((x1-x0)/58));let r='';
 for(let i=0;i<=n;i++){const x=r1(x0+18+i*(x1-x0-36)/n);r+=`<g transform="translate(${x} ${y+14})"><g class="spin" style="--dd:.9s"><circle r="10" fill="#868e96" stroke="#22282e" stroke-width="2.5"/><path d="M-7 0 H7 M0 -7 V7" stroke="#22282e" stroke-width="2.4"/></g></g>`}
 return `<rect x="${x0+34}" y="${y+26}" width="14" height="${404-y-26}" fill="#3b434b"/><rect x="${x1-48}" y="${y+26}" width="14" height="${404-y-26}" fill="#3b434b"/>
 <rect x="${x0}" y="${y}" width="${x1-x0}" height="28" rx="14" fill="#2b3036" stroke="#141a1e" stroke-width="3"/>${r}
 <path d="M${x0+14} ${y+2.5} H${x1-14}" stroke="#6b757e" stroke-width="5" stroke-dasharray="20 12" class="belt" style="--dd:.55s;--bo:-32"/>`};
/* les bacs de tri */
const BIN=(x,y,lab,c,w=120)=>`<g transform="translate(${x} ${y})"><path d="M${-w/2} -86 H${w/2} L${w/2-10} 0 H${-w/2+10}Z" fill="${c}" stroke="#141a1e" stroke-width="4" stroke-linejoin="round"/><path d="M${-w/2+16} -70 V-10 M${w/2-16} -70 V-10" stroke="#000" stroke-opacity=".18" stroke-width="6"/><rect x="${-w/2-7}" y="-98" width="${w+14}" height="17" rx="6" fill="${c}" stroke="#141a1e" stroke-width="4"/><rect x="${-w/2+11}" y="-64" width="${w-22}" height="28" rx="7" fill="#fff"/><text y="-44" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="${lab.length>9?11:lab.length>6?13:15}" fill="#141a1e">${lab}</text></g>`;
/* ROBO-TRI, le grand bras trieur (base au point 0,0 ; pince vers la droite) */
const RBT=(ok,flip)=>{const eye=ok?`<path d="M-26 -2 q10 -12 20 0 M6 -2 q10 -12 20 0" stroke="#63e6be" stroke-width="6" fill="none" stroke-linecap="round"/>`:`<g class="blink" style="--dd:.6s"><circle cx="-16" cy="-4" r="9" fill="#ff4d4d"/><circle cx="16" cy="-4" r="9" fill="#ff4d4d"/></g><path d="M-26 -18 l18 7 M26 -18 l-18 7" stroke="#ff4d4d" stroke-width="4" stroke-linecap="round"/>`;
 return `<path d="M-80 0 L-60 -52 H60 L80 0Z" fill="#343a40" stroke="#141a1e" stroke-width="4" stroke-linejoin="round"/>
 <g fill="#ffd400">${[-56,-30,-4,22,48].map(x=>`<path d="M${x} -6 h15 l-9 -12 h-15z"/>`).join('')}</g>
 <rect x="-44" y="-46" width="88" height="22" rx="5" fill="#141a1e"/><text ${flip?'transform="scale(-1 1)" ':''}y="-30" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="14" fill="#ffd400" letter-spacing="1">ROBO-TRI</text>
 <path d="M-4 -68 L36 -232" stroke="#7a4b00" stroke-width="46" stroke-linecap="round"/><path d="M-4 -68 L36 -232" stroke="#ffb000" stroke-width="34" stroke-linecap="round"/>
 <circle cy="-64" r="30" fill="#ffb000" stroke="#7a4b00" stroke-width="5"/><circle cy="-64" r="10" fill="#7a4b00"/>
 <path d="M36 -232 L196 -206" stroke="#7a4b00" stroke-width="38" stroke-linecap="round"/><path d="M36 -232 L196 -206" stroke="#ffb000" stroke-width="26" stroke-linecap="round"/>
 <rect x="182" y="-216" width="30" height="30" rx="5" fill="#495057" stroke="#141a1e" stroke-width="3"/>
 <path d="M187 -188 l-12 28 l10 5 M207 -188 l12 28 l-10 5" stroke="#495057" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
 <rect x="30" y="-270" width="12" height="20" fill="#343a40"/><circle cx="36" cy="-232" r="24" fill="#ffb000" stroke="#7a4b00" stroke-width="5"/><circle cx="36" cy="-232" r="8" fill="#7a4b00"/>
 <g transform="translate(36 -292)"><rect x="-52" y="-34" width="104" height="62" rx="16" fill="#343a40" stroke="#141a1e" stroke-width="4"/><rect x="-42" y="-25" width="84" height="44" rx="10" fill="#071a18"/>${eye}<rect x="-14" y="-46" width="28" height="12" rx="4" fill="#495057"/><circle cy="-50" r="6" fill="${ok?'#63e6be':'#ff4d4d'}"/></g>`};
/* fiche matériau */
const CARD=(k,word,s=.9)=>`<rect x="-62" y="-80" width="124" height="160" rx="12" fill="#fff" stroke="#0a7d6f" stroke-width="4"/><rect x="-62" y="-80" width="124" height="26" rx="12" fill="#0a7d6f"/><rect x="-62" y="-62" width="124" height="8" fill="#0a7d6f"/><text y="-61" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="12" fill="#fff" letter-spacing="1">FICHE</text><g transform="translate(0 -14) scale(${s})">${O[k]}</g><text y="40" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="${word.length>11?12:15}" fill="#04473f">${word}</text><path d="M-42 56 h84 M-42 66 h60" stroke="#ced4da" stroke-width="4" stroke-linecap="round"/>`;
const BEACON=(x,y,c,d,p)=>`<g transform="translate(${x} ${y})"><rect x="-14" y="6" width="28" height="12" rx="3" fill="#343a40"/><path d="M-12 8 a12 14 0 0 1 24 0z" fill="${c}"/><g class="blink" style="--d:${d}s;--dd:.5s"><circle cy="-2" r="22" fill="${c}" opacity=".55" filter="url(#${p}b)"/></g></g>`;

/* 0. Introduction — ROBO-TRI jette tout de travers */
const SC_INTRO=(()=>{const p='ti',RX=590,GX=r1(RX-196*.86),GY=r1(404-176*.86);
 const thrown=(k,bx,by,d,rot)=>`<g transform="translate(${bx} ${by})"><g class="mv" style="--d:${d}s;--dd:.6s;--fx:${r1(GX-bx)}px;--fy:${r1(GY-by)}px;--fr:${rot}deg;--fs:.7"><g transform="scale(1.15)">${O[k]}</g></g></g>`;
 return {dur:7000,title:5300,sfx:[[200,'motor'],[1100,'alarm'],[1500,'whoosh'],[2150,'bad'],[2300,'whoosh'],[2950,'bad'],[3450,'beep'],[3650,'beep'],[3950,'pop']],svg:`${SVG0}${HALL(p)}
 ${BIN(120,404,'VERRE','#2f9e44')}${BIN(262,404,'PAPIER-CARTON','#1971c2',132)}
 <g transform="translate(${RX} 404) scale(-.86 .86)"><g class="shk" style="--d:1.1s">${RBT(false,1)}</g></g>
 ${BELT(336,430,950)}
 ${[['carton',500],['bocal',600],['conserve',690]].map(([k,x],i)=>IT(k,x,312,1.15,'mv',`--d:${.3+i*.15}s;--dd:1.1s;--fx:300px`)).join('')}
 ${thrown('canette',262,296,1.5,-260)}${thrown('petV',120,292,2.3,240)}
 ${cross(298,256,2.15)}${cross(156,252,2.95)}
 ${BEACON(905,104,'#ff4d4d',1.1,p)}
 <rect width="960" height="540" fill="#ff2a2a" class="alarm" style="--d:1.1s;--ao:.14"/>
 <g class="mv" style="--d:3.3s;--dd:.9s;--fx:340px">${nest(TRITOU('wow'),770,196,150,'')}</g>
 ${tag(470,98,'ROBO-TRI trie tout de travers !',3.9,'#ffd400','#141a33',26)}
 </svg>`};
})();

/* 1. Le test de l'aimant — l'aimant attire le fer et l'acier, pas l'aluminium ni le cuivre */
const SC_AIMANT=(()=>{const p='t1',MX=480,MY=170,its=[['clou',250,1],['canette',360,0],['conserve',480,1],['cuivre',600,0],['trombone',710,1]];
 const stuck=[[452,0],[480,0],[508,0]];let si=0;
 return {dur:6400,title:4800,sfx:[[200,'whoosh'],[1000,'clank'],[1600,'magnet'],[1950,'clank'],[2050,'clank'],[2150,'clank'],[2700,'bad'],[3300,'chime']],svg:`${SVG0}${HALL(p)}
 ${BELT(352,120,840)}
 <g class="mv" style="--d:.2s;--dd:.9s;--fy:-240px"><path d="M${MX} 40 V${MY-80}" stroke="#22282e" stroke-width="6"/><rect x="${MX-26}" y="${MY-92}" width="52" height="18" rx="5" fill="#495057" stroke="#141a1e" stroke-width="3"/>
  <g transform="translate(${MX} ${MY}) scale(3.4)">${MAG}</g></g>
 <g class="fadein" style="--d:1.6s;--dd:.3s"><g transform="translate(${MX} ${MY+70})"><g class="blink" style="--d:1.6s;--dd:.7s"><ellipse rx="96" ry="26" fill="#74c0fc" opacity=".35" filter="url(#${p}b)"/></g></g>
  <g fill="none" stroke="#74c0fc" stroke-width="4" stroke-linecap="round">${[-1,1].map(sx=>`<path d="M${MX+sx*44} ${MY+70} q${sx*40} 16 ${sx*30} 46"/><path d="M${MX+sx*44} ${MY+74} q${sx*70} 24 ${sx*58} 66"/>`).join('')}</g></g>
 ${its.map(([k,x,fe])=>{if(fe){const [tx]=stuck[si++];return IT(k,x,326,1.15,'go',`--d:${1.85+si*.1}s;--dd:.4s;--tx:${tx-x}px;--ty:-62px`)}return IT(k,x,326,1.15,'wob',`--d:2.4s`)}).join('')}
 ${tag(340,205,'attiré !',2.5,'#40c057','#fff',20)}${tag(620,205,'attiré !',2.6,'#40c057','#fff',20)}
 ${tag(360,402,'pas attiré',2.8,'#dee2e6','#141a33',18)}${tag(600,402,'pas attiré',2.9,'#dee2e6','#141a33',18)}
 <g class="mv" style="--d:.5s;--dd:.8s;--fx:-260px">${nest(TRITOU('wow'),12,214,130,'')}</g>
 ${tag(480,98,'Fer et acier : attirés par l\'aimant !',3.3,'#ffd400','#141a33',24)}
 </svg>`};
})();

/* 2. L'IA qui voyait vert — une bouteille en plastique prise pour du verre */
const SC_BIAIS=(()=>{const p='t2';
 const row=(y,lab,k,c,d)=>`<text x="704" y="${y-30}" font-family="Nunito,sans-serif" font-weight="900" font-size="16" fill="${c}">${lab}</text>${[0,1,2].map(i=>`<g transform="translate(${730+i*62} ${y+8})"><g class="pop" style="--d:${r1(d+i*.18)}s"><rect x="-28" y="-34" width="56" height="64" rx="8" fill="#fff"/><g transform="scale(1)">${O[k]}</g></g></g>`).join('')}`;
 return {dur:6800,title:5200,sfx:[[300,'beep'],[700,'beep'],[1100,'beep'],[1500,'bad'],[2200,'pop'],[2380,'pop'],[2560,'pop'],[2900,'pop'],[3080,'pop'],[3260,'pop'],[3800,'chime']],svg:`${SVG0}${HALL(p)}
 <rect x="150" y="84" width="500" height="320" rx="20" fill="#343a40" stroke="#141a1e" stroke-width="5"/>
 <rect x="168" y="100" width="464" height="286" rx="12" fill="#071a18"/>
 <text x="400" y="128" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="15" fill="#63e6be" letter-spacing="3">CAMÉRA DE ROBO-TRI</text>
 <g stroke="#63e6be" stroke-width="4" fill="none" opacity=".8"><path d="M300 150 h-24 v24 M500 150 h24 v24 M300 330 h-24 v-24 M500 330 h24 v-24"/></g>
 <g transform="translate(400 246) scale(3)">${O.petV}</g>
 <g class="go" style="--d:.3s;--dd:1.2s;--ty:170px"><rect x="270" y="150" width="260" height="5" fill="#63e6be" opacity=".85"/></g>
 <g transform="translate(400 352)"><g class="pop" style="--d:1.5s"><rect x="-130" y="-24" width="260" height="48" rx="12" fill="#c92a2a"/><text y="10" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="26" fill="#fff">IA : VERRE ✗ 92 %</text></g></g>
 <g class="fadein" style="--d:2s;--dd:.4s"><rect x="686" y="92" width="246" height="300" rx="16" fill="#e6fcf5" stroke="#0a7d6f" stroke-width="4"/>
  <text x="809" y="122" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="14" fill="#04473f" letter-spacing="1">SES EXEMPLES</text></g>
 ${row(190,'VERRE','bvin','#2b8a3e',2.2)}${row(320,'PLASTIQUE','pet','#1971c2',2.9)}
 <g class="mv" style="--d:.6s;--dd:.8s;--fx:-260px">${nest(TRITOU('sad'),6,232,120,'')}</g>
 ${tag(560,440,'Tout le VERRE est vert… et alors ?',3.8,'#ffd400','#141a33',22)}
 </svg>`};
})();

/* 3. Les fiches matériaux — le tiroir s'ouvre, les fiches s'envolent */
const SC_FICHES=(()=>{const p='t3',DX=200,DY=230,cards=[['bocal','transparent',430,200,-14],['conserve','colle à l\'aimant',580,240,9],['canette','léger',730,196,-6],['planche','flotte',860,262,12]];
 return {dur:6400,title:4800,sfx:[[400,'clank'],[900,'whoosh'],[1100,'flap'],[1350,'flap'],[1600,'flap'],[1850,'flap'],[2800,'pop'],[3000,'pop'],[3200,'pop'],[3400,'pop'],[3700,'chime']],svg:`${SVG0}${HALL(p)}
 <g transform="translate(${DX} 404)"><rect x="-90" y="-250" width="180" height="250" rx="8" fill="#868e96" stroke="#343a40" stroke-width="5"/>
  ${[-226,-146,-66].map(y=>`<rect x="-76" y="${y}" width="152" height="68" rx="6" fill="#adb5bd" stroke="#495057" stroke-width="3"/><rect x="-22" y="${y+26}" width="44" height="12" rx="6" fill="#495057"/>`).join('')}
  <g class="mv" style="--d:.4s;--dd:.4s;--fx:-60px"><rect x="-60" y="-160" width="200" height="74" rx="6" fill="#ced4da" stroke="#495057" stroke-width="3"/><rect x="40" y="-134" width="44" height="12" rx="6" fill="#495057"/></g></g>
 <g fill="#fff" opacity=".7">${[0,1,2,3,4].map(i=>`<path d="M${330+i*10} ${190+i*14} q60 -20 140 0" stroke="#e6fcf5" stroke-width="3" fill="none" class="draw" style="--d:${.85+i*.06}s;--dd:.5s" pathLength="1"/>`).join('')}</g>
 ${cards.map(([k,w,x,y,rot],i)=>`<g transform="translate(${x} ${y}) rotate(${rot})"><g class="mv" style="--d:${r1(.9+i*.25)}s;--dd:.9s;--fx:${DX+60-x}px;--fy:${290-y}px;--fr:${-rot*8}deg;--fs:.2">${CARD(k,w)}</g></g>`).join('')}
 ${cards.map(([k,w,x,y],i)=>`<g transform="translate(${x+44} ${y-76})"><g class="pop" style="--d:${r1(2.8+i*.2)}s"><circle r="19" fill="#ffd400" stroke="#141a33" stroke-width="3"/><text y="9" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="24" fill="#141a33">?</text></g></g>`).join('')}
 ${tag(560,418,'Quel matériau pour chaque fiche ?',3.7,'#ffd400','#141a33',24)}
 </svg>`};
})();

/* 4. L'arbre de décision — les objets descendent les branches jusqu'au bon bac */
const SC_ARBRE=(()=>{const p='t4',R=[480,128],N2=[650,244],L=[[300,330,'ACIER','#495057'],[560,382,'VERRE','#2f9e44'],[760,382,'PAPIER-CARTON','#1971c2']];
 const node=(x,y,d)=>`<g transform="translate(${x} ${y})"><g class="pop" style="--d:${d}s"><rect x="-62" y="-26" width="124" height="52" rx="14" fill="#12b886" stroke="#04473f" stroke-width="4"/><text y="13" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="34" fill="#fff">?</text></g></g>`;
 const ln=(a,b,d,lab,lx,ly)=>`<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="#e6fcf5" stroke-width="6" stroke-linecap="round" pathLength="1" class="draw" style="--d:${d}s;--dd:.4s"/><g transform="translate(${lx} ${ly})"><g class="pop" style="--d:${r1(d+.3)}s"><rect x="-26" y="-14" width="52" height="28" rx="14" fill="${lab==='oui'?'#40c057':'#495057'}"/><text y="6" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="16" fill="#fff">${lab}</text></g></g>`;
 /* trajet en deux étapes : un groupe par étape */
 const trip=(k,a,b,c,d)=>`<g transform="translate(${a[0]} ${a[1]})"><g class="pop" style="--d:${d}s"><g class="go" style="--d:${r1(d+.4)}s;--dd:.5s;--tx:${b[0]-a[0]}px;--ty:${b[1]-a[1]}px"><g class="go" style="--d:${r1(d+1)}s;--dd:.5s;--tx:${c[0]-b[0]}px;--ty:${c[1]-b[1]}px"><g transform="scale(.95)">${O[k]}</g></g></g></g></g>`;
 return {dur:7000,title:5400,sfx:[[200,'beep'],[600,'tick'],[900,'tick'],[1300,'tick'],[1800,'pop'],[2300,'whoosh'],[2800,'good'],[3100,'whoosh'],[3600,'good'],[3900,'whoosh'],[4400,'good']],svg:`${SVG0}${HALL(p)}
 <rect x="150" y="76" width="700" height="348" rx="18" fill="#0b2b26" stroke="#04473f" stroke-width="6" opacity=".95"/>
 ${ln(R,[300,262],.5,'oui',360,200)}${ln(R,N2,.8,'non',590,178)}${ln(N2,[560,318],1.2,'oui',584,282)}${ln(N2,[760,318],1.4,'non',728,282)}
 ${node(R[0],R[1],.2)}${node(N2[0],N2[1],.9)}
 ${L.map(([x,y,lab,c],i)=>`<g transform="translate(${x} ${y+30}) scale(.62)">${BIN(0,0,lab,c,140)}</g>`).join('')}
 ${trip('conserve',[R[0],R[1]-2],[300,262],[300,262],1.8)}
 ${trip('bocal',[R[0],R[1]-2],N2,[560,318],2.6)}
 ${trip('carton',[R[0],R[1]-2],N2,[760,318],3.4)}
 ${check(352,300,2.8,16)}${check(612,350,3.6,16)}${check(812,350,4.4,16)}
 <g class="mv" style="--d:.4s;--dd:.8s;--fx:-260px">${nest(TRITOU('ok'),2,226,124,'')}</g>
 ${tag(270,108,'Quelles questions poser ?',4.6,'#ffd400','#141a33',20)}
 </svg>`};
})();

/* 5. Le redémarrage — le pupitre attend le code */
const SC_CODE=(()=>{const p='t5',L=['I','E','T','R'],from=[[-260,-180,-40],[200,-220,30],[-200,220,-25],[240,200,35]];
 return {dur:6000,title:4400,sfx:[[300,'beep'],[600,'beep'],[900,'beep'],[1300,'pop'],[1500,'pop'],[1700,'pop'],[1900,'pop'],[2600,'ping']],svg:`${SVG0}${HALL(p)}
 <rect width="960" height="540" fill="#000" opacity=".25"/>
 <path d="M230 404 L270 150 H730 L770 404Z" fill="#343a40" stroke="#141a1e" stroke-width="5" stroke-linejoin="round"/>
 <rect x="300" y="170" width="400" height="120" rx="12" fill="#071a18" stroke="#12b886" stroke-width="4"/>
 <text x="500" y="202" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="16" fill="#63e6be" letter-spacing="3">CODE DE REDÉMARRAGE</text>
 ${[0,1,2,3].map(i=>`<rect x="${362+i*72}" y="216" width="56" height="62" rx="8" fill="#0b2b26" stroke="#63e6be" stroke-width="3" stroke-dasharray="6 5"/>`).join('')}
 ${[0,1,2,3].map(i=>`<g transform="translate(${390+i*72} 247)"><g class="blink" style="--d:${r1(.3+i*.3)}s;--dd:1.2s"><text y="12" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="34" fill="#63e6be">?</text></g></g>`).join('')}
 <g transform="translate(500 350)"><g class="blink" style="--d:2.6s;--dd:.9s"><circle r="40" fill="#40c057" opacity=".6" filter="url(#${p}b)"/></g><circle r="30" fill="#2f9e44" stroke="#141a1e" stroke-width="4"/><path d="M0 -15 v13 M-10 -9 a14 14 0 1 0 20 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></g>
 ${L.map((l,i)=>`<g transform="translate(${310+i*110} 116)"><g class="mv" style="--d:${r1(1.3+i*.2)}s;--dd:.7s;--fx:${from[i][0]}px;--fy:${from[i][1]}px;--fr:${from[i][2]}deg"><rect x="-26" y="-32" width="52" height="64" rx="10" fill="#ffd400" stroke="#fff" stroke-width="4"/><text y="16" text-anchor="middle" font-family="'Baloo 2',Nunito,sans-serif" font-weight="800" font-size="42" fill="#141a33">${l}</text></g></g>`).join('')}
 <g class="mv" style="--d:.3s;--dd:.8s;--fx:-260px">${nest(TRITOU('happy'),20,214,140,'')}</g>
 ${tag(500,440,'Remets les lettres dans l\'ordre !',2.8,'#ffd400','#141a33',22)}
 </svg>`};
})();

/* 6. Victoire — ROBO-TRI trie à nouveau */
const SC_WIN=(()=>{const p='t6',RX=230,cols=['#ffd400','#12b886','#e64980','#4dabf7','#ff922b'];
 const conf=Array.from({length:44},(_,i)=>`<rect x="${r1(30+i*21.3)}" y="40" width="${8+i%3*3}" height="${12+i%2*6}" rx="2" fill="${cols[i%5]}" class="conf" style="--d:${r1(1.2+(i*37%100)/60)}s;--dd:${r1(2.4+(i%4)*.3)}s;--cy:${380+(i*53%120)}px;--cr:${(i%2?1:-1)*(360+i*20)}deg"/>`).join('');
 return {dur:7200,title:5600,sfx:[[150,'powerup'],[1100,'unlock'],[1700,'whoosh'],[2100,'good'],[2400,'whoosh'],[2800,'good'],[3100,'whoosh'],[3500,'good'],[3900,'fanfare']],svg:`${SVG0}${HALL(p)}
 ${BIN(520,404,'ACIER','#495057')}${BIN(670,404,'VERRE','#2f9e44')}${BIN(830,404,'PAPIER-CARTON','#1971c2',134)}
 <g transform="translate(${RX} 404) scale(.86)">${RBT(true)}</g>
 ${[['conserve',520,1.7],['bocal',670,2.4],['carton',830,3.1]].map(([k,x,d])=>IT(k,x,300,1.15,'mv',`--d:${d}s;--dd:.55s;--fx:${r1(RX+196*.86-x)}px;--fy:-40px;--fr:200deg;--fs:.6`)).join('')}
 ${check(560,262,2.1)}${check(710,262,2.8)}${check(872,262,3.5)}
 ${BEACON(905,104,'#40c057',.2,p)}
 <rect width="960" height="540" fill="#fff" class="light" style="--dd:1s"/>
 ${conf}
 <g class="mv" style="--d:.8s;--dd:.8s;--fy:200px"><g class="bob" style="--dd:.5s">${nest(TRITOU('happy'),14,250,120,'')}</g></g>
 ${tag(480,98,'ROBO-TRI TRIE à nouveau !',3.9,'#ffd400','#141a33',30)}
 </svg>`};
})();

/* =====================================================================
   NOUVEAU DESIGN (version 10 min seulement) : décor du centre de tri,
   barre « pupitre », cartes et plan retravaillés. Classe du body : x10 tri10.
   ===================================================================== */
const DECOR=`<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice"><defs>
 <linearGradient id="dw" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0b3a34"/><stop offset=".72" stop-color="#14594f"/><stop offset="1" stop-color="#1d6c61"/></linearGradient>
 <linearGradient id="dc" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3bf" stop-opacity=".2"/><stop offset="1" stop-color="#fff3bf" stop-opacity="0"/></linearGradient></defs>
 <rect width="1600" height="900" fill="url(#dw)"/>
 <g fill="#2a8c7e" opacity=".3">${[200,600,1000,1400].map(x=>`<rect x="${x-140}" y="120" width="280" height="170" rx="8"/>`).join('')}</g>
 <g stroke="#0b3a34" stroke-width="9" opacity=".9">${[200,600,1000,1400].map(x=>`<path d="M${x-140} 177 H${x+140} M${x-140} 233 H${x+140} M${x-47} 120 V290 M${x+47} 120 V290"/>`).join('')}</g>
 <g fill="#082e29">${[0,400,800,1200,1600].map(x=>`<rect x="${x-18}" y="60" width="36" height="640"/>`).join('')}<rect y="60" width="1600" height="30"/></g>
 ${[400,1200].map(x=>`<path d="M${x} 90 V140" stroke="#082e29" stroke-width="6"/><path d="M${x-40} 166 L${x-18} 140 H${x+18} L${x+40} 166Z" fill="#2b3036"/><path d="M${x-40} 166 L${x-300} 700 H${x+300} L${x+40} 166Z" fill="url(#dc)"/>`).join('')}
 <g opacity=".55"><rect x="60" y="610" width="1480" height="34" rx="17" fill="#22292f"/>${Array.from({length:26},(_,i)=>`<circle cx="${84+i*57}" cy="627" r="11" fill="#5c666f"/>`).join('')}</g>
 <g opacity=".5">${[['#2f9e44',150],['#1971c2',330],['#495057',1270],['#f59f00',1450]].map(([c,x])=>`<path d="M${x-70} 590 H${x+70} L${x+60} 700 H${x-60}Z" fill="${c}"/><rect x="${x-78}" y="576" width="156" height="20" rx="7" fill="${c}"/>`).join('')}</g>
 <rect y="700" width="1600" height="200" fill="#3d464e"/><path d="M0 700 H1600" stroke="#2b3036" stroke-width="8"/>
 <g fill="#ffd400" opacity=".35">${Array.from({length:42},(_,i)=>`<path d="M${i*40-10} 760 h22 l-12 14 h-22z"/>`).join('')}</g></svg>`;
const LOOK=`
/* ---------- Nouveau design (version 10 min) ---------- */
body.tri10{background:#0b3a34;--hl:#ffd400}
#decor{position:fixed;inset:0;z-index:-1;pointer-events:none}
#decor svg{width:100%;height:100%;display:block}
#decor::after{content:"";position:absolute;inset:0;background:radial-gradient(ellipse at 50% 35%,rgba(11,58,52,.15),rgba(4,25,22,.55))}
body.tri10 .top{background:linear-gradient(180deg,#0d4a43,#062b26);box-shadow:0 8px 24px rgba(0,0,0,.35),inset 0 -1px 0 rgba(255,255,255,.08)}
body.tri10 .top h1{letter-spacing:.01em}
body.tri10 .top h1::before{content:"";width:34px;height:34px;flex:none;border-radius:10px;background:#12b886 url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='-12 -12 24 24'%3E%3Cg fill='none' stroke='%23fff' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M1 -8 L5 0 M2 0 L5 0 L6 -3'/%3E%3Cpath d='M4 5 H-4 M-1.5 2.5 L-4 5 L-1.5 7.5'/%3E%3Cpath d='M-6 1 L-1.5 -8 M-4.5 -7 L-1.5 -8 L-0.5 -5'/%3E%3C/g%3E%3C/svg%3E") center/26px no-repeat;box-shadow:0 3px 0 #04473f}
body.tri10 .bat{background:#021a17;box-shadow:inset 0 0 0 2px #0f5f55,inset 0 3px 8px rgba(0,0,0,.6);padding:6px 8px;border-radius:14px}
body.tri10 .cell{border:2px solid #1d7d71;background:repeating-linear-gradient(0deg,rgba(99,230,190,.06) 0 3px,transparent 3px 6px),#04211d;color:#63e6be;font-size:21px}
body.tri10 .cell.on{background:linear-gradient(#fff3a3,#ffd400 60%,#f5b800);border-color:#fff;color:#141a33;box-shadow:0 3px 0 #b88a00,0 0 18px rgba(255,212,0,.75)}
body.tri10 .clock{background:#021a17;color:#7ff0d0;box-shadow:inset 0 0 0 2px #0f5f55;text-shadow:0 0 8px rgba(99,230,190,.6)}
body.tri10 .clock.pen{background:#c92a2a;color:#fff;text-shadow:none;box-shadow:none}
body.tri10 .snd{background:rgba(255,255,255,.1);border-color:rgba(255,255,255,.22)}
body.tri10 .snd.home{background:#ffd400;color:#141a33;border-color:#ffd400}
/* le guide sur son socle de recharge */
body.tri10 .gwrap{position:relative;padding-bottom:8px}
body.tri10 .gwrap::before{content:"";position:absolute;left:50%;bottom:30px;width:190px;height:44px;transform:translateX(-50%);border-radius:50%;background:radial-gradient(ellipse,rgba(99,230,190,.55),rgba(99,230,190,0) 70%);z-index:-1}
body.tri10 .gwrap::after{content:"";position:absolute;left:50%;bottom:34px;width:170px;height:16px;transform:translateX(-50%);border-radius:50%;background:#062b26;box-shadow:0 0 0 3px #12b886,0 6px 0 #041d1a;z-index:-1}
body.tri10 .gname{display:inline-block;margin-top:4px;background:#062b26;color:#7ff0d0;border:2px solid #12b886;border-radius:99px;padding:2px 16px;font-size:16px;letter-spacing:.04em}
body.tri10 .bubble{border-color:#063b35;border-radius:20px;box-shadow:0 6px 0 #04211d,0 14px 28px rgba(0,0,0,.3)}
body.tri10 .bubble::after{border-top-color:#063b35}
/* cartes */
body.tri10 .scene{box-shadow:0 8px 0 rgba(0,0,0,.25),0 22px 44px rgba(0,0,0,.35)}
body.tri10 .scene.dev{border:4px solid #04211d;animation:t10in .5s cubic-bezier(.2,.8,.2,1)}
@keyframes t10in{from{opacity:0;transform:translateX(26px) scale(.985)}}
body.tri10 .devh,body.tri10 .hubh,body.tri10 .homeh{background:repeating-linear-gradient(135deg,rgba(255,255,255,.03) 0 14px,transparent 14px 28px),radial-gradient(circle at 12% 0,#14806f,#062b26 72%)}
body.tri10 .devi{background:radial-gradient(circle at 50% 30%,#fff,#d9f3ec);box-shadow:inset 0 0 0 3px #12b886,0 0 0 4px rgba(99,230,190,.18)}
body.tri10 .devt h2{text-shadow:0 2px 0 rgba(0,0,0,.25)}
body.tri10 .mission{box-shadow:0 6px 0 #04473f,inset 0 1px 0 rgba(255,255,255,.18);position:relative;overflow:hidden}
body.tri10 .mission::after{content:"";position:absolute;top:0;bottom:0;width:40%;left:-50%;background:linear-gradient(100deg,transparent,rgba(255,255,255,.22),transparent);animation:t10shine 1.1s .4s ease-out both;pointer-events:none}
@keyframes t10shine{to{left:120%}}
body.tri10 .btn.go{background:linear-gradient(#1fc06f,#14a05a);box-shadow:0 5px 0 #0b6b3b,0 10px 18px rgba(20,160,90,.3)}
body.tri10 .btn:not(:disabled):hover{transform:translateY(-2px)}
body.tri10 .btn:not(:disabled):active{transform:translateY(3px)}
/* plan : un tapis roulant relie les postes */
body.tri10 .board{background:linear-gradient(180deg,#e9f7f3,#d3ede6)}
body.tri10 .road .rb{stroke:#2b3036;stroke-width:40;filter:drop-shadow(0 6px 0 rgba(0,0,0,.18))}
body.tri10 .road .rd{stroke:#6b757e;stroke-width:6;stroke-dasharray:18 14;stroke-linecap:butt;animation:t10belt 1.1s linear infinite}
@keyframes t10belt{to{stroke-dashoffset:-32}}
body.tri10 .road .rp{stroke:#40c057;stroke-width:10;opacity:.9;filter:drop-shadow(0 0 6px rgba(64,192,87,.7))}
body.tri10 .nd .md{border-color:#adb5bd;box-shadow:0 0 0 4px #fff,0 8px 0 rgba(0,0,0,.18),0 14px 24px rgba(0,0,0,.15)}
body.tri10 .nd.ok .md{border-color:#40c057;box-shadow:0 0 0 4px #fff,0 0 0 9px rgba(64,192,87,.35),0 8px 0 rgba(0,0,0,.18)}
body.tri10 .nd.av .md{border-color:#ffd400}
body.tri10 .nd .nl{font-size:15px;line-height:1.12;padding:5px 10px;box-shadow:0 3px 0 rgba(0,0,0,.12);border:2px solid #d3ede6;text-wrap:balance}
body.tri10 .nd .nb{background:#0a7d6f}
body.tri10 .board{overflow:visible}
body.tri10 .nd{width:clamp(96px,10vw,150px)}
body.tri10 .nd .nl{font-size:clamp(12px,1.25vw,15px)}
body.tri10 .nd .flag{z-index:3}
body.tri10 .gbar i{background:repeating-linear-gradient(45deg,#8ce99a 0 8px,#40c057 8px 16px);box-shadow:0 0 12px #40c057}
/* écran d'accueil */
body.tri10 .homeart{transform:rotate(-3deg);box-shadow:0 10px 0 rgba(0,0,0,.25),0 0 0 6px rgba(255,255,255,.12)}
body.tri10 .homeh h2{text-shadow:0 3px 0 rgba(0,0,0,.25),0 0 30px rgba(99,230,190,.35)}
body.tri10 .startbox{background:linear-gradient(#f3fbf8,#e3f4ef);border-color:#bfe6dc}
body.tri10 .startbox .btn.go{min-height:62px;font-size:23px;padding:10px 44px}
body.tri10 .cine10{display:inline-flex;align-items:center;gap:6px;background:#062b26;color:#7ff0d0;border:1.5px solid #12b886;border-radius:99px;padding:3px 12px;font:800 13px Nunito,sans-serif}
/* code final et diplôme */
body.tri10 .ws{border-color:#12b886;background:#f3fbf8}
body.tri10 .ws.f{background:#c3fae8;border-color:#0a7d6f}
body.tri10 .dip{box-shadow:inset 0 0 0 8px #fff,inset 0 0 0 11px #12b886}
@media(max-width:860px){body.tri10 .gwrap::before,body.tri10 .gwrap::after{display:none}}
@media (prefers-reduced-motion:reduce){body.tri10 .road .rd,body.tri10 .mission::after{animation:none}}
`;

/* =====================================================================
   VERSION COURTE : 4 épreuves (FMTT, numérique, FMTT, numérique)
   ===================================================================== */
window.GAME={
 id:'mix-tri-10',
 title:'Le robot trieur · version courte',
 duration:'10 min',
 portal:{tab:'mix',pair:'Le centre de tri',order:20,topics:'Matériaux · intelligence artificielle',
  blurb:"ROBO-TRI, le robot trieur piloté par une IA, mélange tous les déchets ! 4 épreuves rapides pour reconnaître les matériaux et ré-entraîner son intelligence artificielle.",
  plus:'Version soignée',film:'cinematiques/mix-tri-10min.html',
  thumb:THUMB},
 theme:THEME,
 css:CSS+LOOK,
 look:'x10 tri10',
 decor:DECOR,
 guide:GUIDE,
 intro:{kicker:'Alerte au centre de tri',place:'Centre de tri · 7 h 58',scene:SC_INTRO,title:'Le robot trieur s\'est déréglé !',icon:IC.intro,
  text:"Au centre de tri, ROBO-TRI, le grand bras trieur piloté par une intelligence artificielle, fait n'importe quoi : il jette les canettes avec le papier et les bouteilles en plastique avec le verre ! Aide Tritou à reconnaître les matériaux et à ré-entraîner l'IA.",
  lines:[["Bip… bip… Ouf, te voilà ! Je suis Tritou, le petit robot de maintenance du centre de tri.",'wow'],
   ["Notre grand robot trieur, ROBO-TRI, est piloté par une IA. Mais quelqu'un a mélangé ses données : il trie tout de travers !",'sad'],
   ["4 épreuves t'attendent : 2 sur les matériaux, 2 sur l'intelligence artificielle. Chacune te donne une lettre du code de redémarrage.",'ok'],
   ["Écris ton prénom et allons-y !",'happy']]},
 hub:{title:'Le centre de tri',text:"Clique sur l'épreuve marquée en jaune.",doneText:'ROBO-TRI est réparé ! Il reste à taper le code de redémarrage.',gauge:'Réparation',
  firstSay:"C'est parti, {nom} ! On commence par les métaux : clique sur la première épreuve."},
 steps:[
  Object.assign(magnetStep({items:['canette','conserve','clou','cuivre','trombone'],
   say:"ROBO-TRI a mélangé tous les objets en métal ! Teste-les sur le banc d'essai, sous l'aimant, puis range-les dans le bon bac."}),{scene:SC_AIMANT,place:'Épreuve 1 · FMTT'}),
  Object.assign(biasStep({err:{k:'petV',ia:'VERRE',pc:92},
   train:[{lab:'VERRE',ks:['bvin','bvin','bvin']},{lab:'PLASTIQUE',ks:['pet','pet','pet']}],
   note:"Bizarre : tous ses exemples de VERRE sont des bouteilles vertes, et tous ses exemples de PLASTIQUE sont transparents…",
   cands:[
    {k:'petV',t:'Bouteille de limonade en plastique',lab:'PLASTIQUE',good:true,ok:"Oui ! L'IA verra qu'un objet vert peut être en plastique."},
    {k:'bocal',t:'Bocal en verre transparent',lab:'VERRE',good:true,ok:"Bien ! L'IA verra que le verre n'est pas toujours vert."},
    {k:'bvin',t:'Bouteille de vin en verre',lab:'VERRE',good:false,trap:'renforce le biais « vert = verre »',why:"L'IA a déjà 3 bouteilles vertes en verre. Une de plus renforcerait son erreur : « vert = verre » !"},
    {k:'petV',t:'Bouteille de limonade en plastique',lab:'VERRE',good:false,trap:'fausse étiquette',why:"Attention, l'étiquette est fausse : cette bouteille est en plastique ! Avec une mauvaise étiquette, l'IA apprendrait une erreur."}],
   tests:[{k:'petV',t:'Bouteille verte en plastique',lab:'PLASTIQUE',pc:95},{k:'bverre',t:'Bouteille de jus en verre',lab:'VERRE',pc:90}]}),{scene:SC_BIAIS,place:'Épreuve 2 · Numérique'}),
  Object.assign(ficheStep(['verre','acier','alu','bois']),{scene:SC_FICHES,place:'Épreuve 3 · FMTT'}),
  Object.assign(treeStep({
   mission:"Construis l'arbre de décision de ROBO-TRI : place 2 questions, puis teste-le.",
   say:"Pour trier, ROBO-TRI pose des questions oui/non sur les propriétés des objets. Place les bonnes questions dans son arbre, puis teste-le !",
   hint:"Commence par le haut : quelle question permet de sortir tout de suite l'ACIER ? Ensuite, qu'est-ce qui différencie le verre du carton ?",
   sol:"Question 1 : <b>« Est-il attiré par l'aimant ? »</b> (oui → ACIER).<br>Question 2 : <b>« Laisse-t-il passer la lumière ? »</b> (oui → VERRE, non → PAPIER-CARTON).<br>Piège : « Est-il rouge ? » (la couleur ne dit pas de quoi un objet est fait). Ensuite, « Tester l'arbre » fait passer 3 objets.",
   qs:[{id:'aimant',t:"Est-il attiré par l'aimant ?"},{id:'transp',t:'Laisse-t-il passer la lumière (transparent) ?'},
    {id:'rouge',t:'Est-il rouge ?',decoy:"La couleur ne dit pas de quoi un objet est fait : une canette, un pot ou un carton peuvent tous être rouges ! Choisis des questions sur les PROPRIÉTÉS du matériau."}],
   nodes:[{yes:{leaf:'ACIER'},no:{node:1}},{yes:{leaf:'VERRE'},no:{leaf:'PAPIER-CARTON'}}],
   tests:[{k:'conserve',t:'La boîte de conserve',p:{aimant:1},bac:'ACIER'},{k:'bocal',t:'Le bocal en verre',p:{transp:1},bac:'VERRE'},{k:'carton',t:'La boîte en carton',p:{},bac:'PAPIER-CARTON'}],
   orderMsg:"Regarde chaque question : l'objet qui répond « oui » part dans le bac au bout de la flèche « oui ». Quelle question donne « oui » seulement pour ce matériau-là ?"}),{scene:SC_ARBRE,place:'Épreuve 4 · Numérique'})
 ],
 final:{word:'TRIE',scramble:'IETR',name:'Le redémarrage',title:'Le code de redémarrage',icon:IC.final,
  scene:SC_CODE,place:'Dernière étape',winScene:SC_WIN,winPlace:'Centre de tri · 8 h 10',winTitle:'ROBO-TRI est réparé !',
  mission:'Remets les 4 lettres dans l\'ordre : c\'est l\'ordre qui redémarre ROBO-TRI !',
  hint:"C'est ce que fait ROBO-TRI toute la journée : « Le robot … les déchets. »",
  say:"Tu as les 4 lettres ! Remets-les dans l'ordre pour redémarrer ROBO-TRI.",
  winSay:'ROBO-TRI TRIE à nouveau ! Merci {nom}, tu es un·e vrai·e expert·e des matériaux et de l\'IA !'},
 diploma:{title:'Diplôme d\'expert du tri',titleDuo:'Diplôme d\'experts du tri',seal:'Tritou',for:'pour avoir réparé le robot trieur en',
  learned:[{k:'f',t:'En FMTT, tu as découvert :',d:"l'aimant attire le fer et l'acier, mais pas l'aluminium ni le cuivre ; chaque matériau a ses propriétés (transparent, rigide, malléable, flotte…) ; le verre se recycle à l'infini."},
   {k:'n',t:'En numérique, tu as découvert :',d:"une IA apprend à partir d'exemples étiquetés ; si ses données se ressemblent trop, elle apprend une fausse règle (un biais) ; un arbre de décision classe les objets avec des questions oui/non."}],
  foot:'Bien trier, c\'est donner une nouvelle vie aux matériaux !'}
};
})();
