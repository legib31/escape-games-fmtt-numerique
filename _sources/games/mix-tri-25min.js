/* Escape game « Le robot trieur » — version complète (25 min, 8 épreuves)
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

/* ---------- Épreuve : le labo des échantillons (custom, version complète) ---------- */
const MAT={
 acier:{n:'Acier',art:"de l'acier",g:'gr',mag:1,lum:0,pl:'r',pc:'rigide, ne plie pas',pt:"Impossible de la plier à la main : elle est rigide.",x:"L'acier est un métal gris attiré par l'aimant."},
 aluminium:{n:'Aluminium',art:"de l'aluminium",g:'gr',mag:0,lum:0,pl:'m',pc:'se plie et garde sa forme (malléable)',pt:"Elle se plie… et garde sa nouvelle forme : elle est malléable.",x:"L'aluminium est un métal gris que l'aimant n'attire pas. Une plaque fine se plie et garde sa forme."},
 verre:{n:'Verre',art:'du verre',g:'tr',mag:0,lum:1,pl:'r',pc:'rigide et cassante, ne plie pas',pt:"Elle ne plie pas du tout : elle est rigide… et cassante, attention !",x:"Le verre laisse passer la lumière, mais il ne se plie pas : il est rigide et cassant."},
 plastique:{n:'Plastique',art:'du plastique',g:'tr',mag:0,lum:1,pl:'s',pc:'se plie puis reprend sa forme (souple)',pt:"Elle se plie, puis reprend sa forme : elle est souple.",x:"Ce plastique laisse passer la lumière et il est souple : il se plie puis reprend sa forme."},
 bois:{n:'Bois',art:'du bois',g:'br',mag:0,lum:0,pl:'r',pc:'rigide, ne plie pas',pt:"Impossible de la plier à la main : elle est rigide.",x:"Une planche de bois est opaque et rigide : elle ne se plie pas à la main."},
 carton:{n:'Carton',art:'du carton',g:'br',mag:0,lum:0,pl:'m',pc:'se plie et garde le pli',pt:"Elle se plie facilement et garde le pli.",x:"Le carton est opaque et il se plie facilement."}
};
const GRP={gr:['#adb5bd','#495057',1],tr:['#a5d8ff','#1c7ed6',.45],br:['#c69c6d','#8a5a2b',1]};
function labStep(){
 return {name:'Le labo des échantillons',title:'Le labo des échantillons',kind:'f',type:'custom',icon:IC.labo,
  mission:'Six plaques mystères se ressemblent deux par deux. Teste-les, puis donne le nom de chaque matériau.',
  say:"Bienvenue au labo ! Choisis une plaque, fais les tests (aimant, lampe, plier), puis dis-moi de quel matériau elle est faite.",
  hint:"Elles vont par paires : 2 grises, 2 transparentes, 2 marron. Pour les grises, l'aimant fait la différence. Pour les transparentes et les marron, essaie de les plier !",
  win:"Tous les échantillons sont identifiés ! En FMTT, on reconnaît un matériau grâce à ses propriétés : attiré par l'aimant ou non, transparent ou opaque, rigide, souple ou malléable.",
  sol:"<b>Grise + attirée par l'aimant</b> = acier ; <b>grise + pas attirée</b> (se plie et garde sa forme) = aluminium ; <b>transparente + rigide</b> = verre ; <b>transparente + souple</b> = plastique ; <b>marron + rigide</b> = bois ; <b>marron + se plie et garde le pli</b> = carton.<br>Les lettres A à F changent à chaque partie. Les tests sont gratuits ; seule une mauvaise réponse est pénalisée.",
  render(api){
   const SM=api.shuffle(Object.keys(MAT)).map((m,i)=>({m,L:'ABCDEF'[i],R:{},ok:false}));
   let cur=-1,busy=false,done=false;
   const plate=(g,w,h)=>{const c=GRP[g];return `<rect x="${(60-w)/2}" y="${(44-h)/2}" width="${w}" height="${h}" rx="3" fill="${c[0]}" fill-opacity="${c[2]}" stroke="${c[1]}" stroke-width="2.5"/>`};
   api.box.innerHTML=`<div class="tri-lab"><div><p class="tri-lbl">Les échantillons</p><div class="tri-smps">${SM.map((s,i)=>`<button class="tri-smp" data-i="${i}"><svg viewBox="0 0 60 44" aria-hidden="true">${plate(MAT[s.m].g,34,38)}</svg>Plaque ${s.L}<span class="tri-nm">?</span></button>`).join('')}</div></div>
    <div class="tri-bench"><h3 id="trih">Choisis une plaque</h3>
     <svg class="tri-sc" viewBox="0 0 320 160" aria-hidden="true"><rect y="132" width="320" height="28" fill="#ced4da"/>
      <polygon id="trib1" points="64,64 130,48 130,116 64,92" fill="#ffe066" opacity="0"/><polygon id="trib2" points="190,48 320,30 320,132 190,116" fill="#ffe066" opacity="0"/>
      <g id="trilamp" opacity="0"><rect x="12" y="66" width="40" height="22" rx="5" fill="#495057"/><path d="M52 62 L64 56 V98 L52 92 Z" fill="#868e96"/><rect x="22" y="72" width="10" height="5" rx="2" fill="#ffd43b"/></g>
      <g class="tri-mv" id="trimv"><rect x="146" y="124" width="28" height="8" fill="#868e96"/><rect id="trilo" x="130" y="80" width="60" height="44" rx="2"/><g class="tri-fold" id="trifo"><rect id="trihi" x="130" y="40" width="60" height="40" rx="2"/></g></g>
      <g id="trimag" opacity="0" transform="translate(264 84) rotate(90)">${MAG}</g>
     </svg>
     <div class="tri-tests"><button class="btn" data-t="mag">Approcher l'aimant</button><button class="btn" data-t="lum">Allumer la lampe</button><button class="btn" data-t="pl">Essayer de plier</button></div>
     <div class="tri-rl" id="trirl"></div>
     <p class="tri-lbl" style="margin:0 0 6px">Cette plaque est en…</p>
     <div class="tri-names">${Object.keys(MAT).map(m=>`<button class="pkb" data-m="${m}">${MAT[m].n}</button>`).join('')}</div></div></div>`;
   const $=api.$;
   const reset=()=>{$('#trimv').style.transform='';$('#trifo').style.transform='';$('#trifo').classList.remove('tri-shk');['#trib1','#trib2','#trilamp','#trimag'].forEach(s=>$(s).setAttribute('opacity','0'))};
   const res=()=>{const s=SM[cur];if(!s)return;const R=s.R;
    $('#trirl').innerHTML=`<span><b>Aimant :</b> ${R.mag||'?'}</span><span><b>Lampe :</b> ${R.lum||'?'}</span><span><b>Plier :</b> ${R.pl||'?'}</span>`};
   const sel=i=>{if(busy)return;cur=i;const s=SM[i],c=GRP[MAT[s.m].g];reset();
    ['#trilo','#trihi'].forEach(q=>{const e=$(q);e.setAttribute('fill',c[0]);e.setAttribute('fill-opacity',c[2]);e.setAttribute('stroke',c[1]);e.setAttribute('stroke-width','3')});
    api.$$('.tri-smp').forEach(b=>b.classList.toggle('on',+b.dataset.i===i));
    $('#trih').textContent='Plaque '+s.L+(s.ok?' : '+MAT[s.m].n:'');res();
    api.$$('.tri-names .pkb').forEach(b=>b.classList.toggle('on',s.ok&&b.dataset.m===s.m))};
   api.$$('.tri-smp').forEach(b=>b.onclick=()=>{api.sfx.click();sel(+b.dataset.i)});
   api.$$('.tri-tests .btn').forEach(b=>b.onclick=async()=>{
    if(busy||done)return;if(cur<0){api.say("Choisis d'abord une plaque !",'ok');return}
    const s=SM[cur],m=MAT[s.m],t=b.dataset.t;busy=true;reset();let msg='';
    if(t==='mag'){$('#trimag').setAttribute('opacity','1');await api.sleep(350);if(!api.alive())return;
     if(m.mag){$('#trimv').style.transform='translateX(42px)';api.tone(1500,.05,'square');msg="Clac ! La plaque est attirée par l'aimant.";s.R.mag='attirée'}
     else{msg="Rien ne bouge : la plaque n'est pas attirée par l'aimant.";s.R.mag='pas attirée'}}
    else if(t==='lum'){$('#trilamp').setAttribute('opacity','1');$('#trib1').setAttribute('opacity','.85');await api.sleep(350);if(!api.alive())return;
     if(m.lum){$('#trib2').setAttribute('opacity','.55');msg="La lumière traverse la plaque : elle est transparente.";s.R.lum='la lumière passe (transparente)'}
     else{msg="La lumière ne traverse pas : la plaque est opaque.";s.R.lum='la lumière ne passe pas (opaque)'}}
    else{const f=$('#trifo');
     if(m.pl==='r'){f.classList.add('tri-shk');api.tone(200,.15,'sawtooth',0,.05)}
     else{f.style.transform='rotate(-40deg)';api.tone(500,.1,'triangle');if(m.pl==='s'){await api.sleep(700);if(!api.alive())return;f.style.transform=''}}
     msg=m.pt;s.R.pl=m.pc}
    res();api.say(msg,'ok');await api.sleep(500);if(!api.alive())return;busy=false});
   api.$$('.tri-names .pkb').forEach(b=>b.onclick=()=>{
    if(busy||done)return;if(cur<0){api.say("Choisis d'abord une plaque !",'ok');return}
    const s=SM[cur];if(s.ok){api.say('Celle-là est déjà trouvée ! Choisis une autre plaque.','happy');return}
    const g=b.dataset.m;
    if(g===s.m){s.ok=true;const tb=api.$(`.tri-smp[data-i="${cur}"]`);tb.classList.add('ok');tb.querySelector('.tri-nm').textContent=MAT[g].n;b.disabled=true;
     if(SM.every(x=>x.ok)){done=true;sel(cur);api.win();return}
     api.good(`Oui, la plaque ${s.L} est en ${MAT[g].n.toLowerCase()} !`);const nx=SM.findIndex(x=>!x.ok);sel(nx)}
    else{api.shake(b);api.fail(`Ce n'est pas ${MAT[g].art}. ${MAT[g].x} Compare avec les résultats de tes tests !`)}});
   sel(0);
  }};
}

/* ---------- Épreuve : l'humain vérifie (custom, version complète) ---------- */
function humanStep(){
 const LABS=['PLASTIQUE','MÉTAL','VERRE','PAPIER-CARTON','TEXTILE'];
 const rows=[
  {k:'petB',t:"Bouteille d'eau bleue",ia:'PLASTIQUE',pc:96,ok:true,whyF:"Non, l'IA a raison : cette bouteille légère, qui se froisse, est bien en plastique. L'humain vérifie… mais ne corrige pas ce qui est juste !",okMsg:"Oui, l'IA a bien reconnu le plastique."},
  {k:'alu',t:'Boule de papier alu',ia:'PAPIER-CARTON',pc:88,ok:false,good:'MÉTAL',whyJ:"Regarde bien ! Le « papier » alu n'est pas du papier : c'est de l'aluminium. L'IA se trompe, même sûre à 88 % !",fix:"Le papier alu est fait d'aluminium. À quelle famille de matériaux appartient l'aluminium ?",okMsg:"Bien corrigé ! L'IA s'est trompée alors qu'elle se disait sûre à 88 %."},
  {k:'bocal',t:'Pot de confiture vide',ia:'VERRE',pc:93,ok:true,whyF:"Non, l'IA a raison : ce pot transparent et rigide est bien en verre.",okMsg:"Oui, c'est bien du verre."},
  {k:'pull',t:'Pull en laine',ia:'PAPIER-CARTON',pc:41,ok:false,good:'TEXTILE',whyJ:"Un pull en papier ? Non ! La laine est un textile. L'IA hésitait (41 %) : elle n'avait jamais vu de vêtement.",fix:"Un pull est fait de fils de laine tricotés : ce sont des fibres. Cherche la bonne famille !",okMsg:"Bien corrigé ! L'IA n'avait jamais vu de textile dans ses données : elle ne pouvait pas le reconnaître."},
  {k:'conserve',t:'Boîte de conserve',ia:'MÉTAL',pc:99,ok:true,whyF:"Non, l'IA a raison : la boîte de conserve est en acier, un métal.",okMsg:"Oui, c'est bien du métal (de l'acier)."}];
 const FQ={q:"L'IA ne connaissait pas les pulls. Que faut-il faire pour qu'elle les reconnaisse la prochaine fois ?",
  c:["Ajouter à ses données beaucoup de photos de vêtements étiquetées TEXTILE, puis la ré-entraîner","Rien : elle finira par deviner toute seule","Lui dire de faire plus attention"],
  bad:[null,"Une IA n'apprend pas par magie : elle apprend à partir d'exemples. Sans exemples de textiles, elle ne peut pas les reconnaître.","L'IA ne comprend pas les reproches : elle n'a pas de conscience. Ce qui l'aide, ce sont de nouveaux exemples bien étiquetés."]};
 return {name:"L'humain vérifie",title:"L'humain vérifie",kind:'n',type:'custom',icon:IC.humain,
  mission:"Avant de rallumer ROBO-TRI, vérifie ses réponses : clique sur « Juste » ou « Faux », et corrige ses erreurs.",
  say:"Dernier contrôle ! L'IA a analysé 5 objets qu'elle n'a jamais vus. Elle donne sa réponse et dit à quel point elle est sûre. Mais c'est toi, l'humain, qui décides !",
  hint:"Ne crois pas l'IA juste parce qu'elle se dit « sûre ». Regarde chaque objet toi-même : de quoi est-il fait ? Deux réponses sont fausses.",
  win:"Super contrôle ! L'IA peut se tromper, même quand elle se dit « sûre » (le papier alu à 88 %), et elle ne reconnaît pas ce qu'elle n'a jamais vu (le pull). C'est pour ça qu'un humain vérifie toujours, et qu'on ré-entraîne l'IA avec de nouveaux exemples.",
  sol:"Juste : bouteille d'eau bleue (PLASTIQUE), pot de confiture (VERRE), boîte de conserve (MÉTAL).<br>Faux : <b>papier alu → MÉTAL</b> (l'IA était pourtant sûre à 88 %) ; <b>pull en laine → TEXTILE</b> (catégorie absente de ses données, l'IA hésitait à 41 %).<br>Question finale : <b>ajouter des exemples de vêtements étiquetés TEXTILE et ré-entraîner l'IA</b>.",
  render(api){
   let left=rows.length,done=false;
   api.box.innerHTML=rows.map((r,i)=>`<div class="tri-hr" data-i="${i}"><div class="tri-hobj">${S(r.k,52)}<span>${r.t}</span></div><div class="tri-hia">L'IA dit : <b>${r.ia}</b><div class="tri-conf"><i style="width:${r.pc}%"></i></div><small>sûre à ${r.pc} %</small></div><div class="tri-hbtn"><button class="btn sec" data-a="j">Juste</button><button class="btn sec" data-a="f">Faux</button></div><div class="tri-fix" hidden></div></div>`).join('')+'<div class="tri-fq" id="trifq" hidden></div>';
   const finish=(row,txt,msg)=>{row.classList.add('done');row.querySelector('.tri-hbtn').innerHTML=`<span class="tri-st">${txt}</span>`;row.querySelector('.tri-fix').hidden=true;left--;
    if(left)return api.good(msg);api.sfx.good();api.say(msg+" Tout est vérifié ! Encore une dernière question…",'happy');showQ()};
   const showQ=()=>{const q=api.$('#trifq');q.hidden=false;
    q.innerHTML=`<p class="qq">${FQ.q}</p><div class="cards">${api.shuffle([0,1,2]).map(j=>`<button class="pick" data-j="${j}">${FQ.c[j]}</button>`).join('')}</div>`;
    q.scrollIntoView({behavior:'smooth',block:'nearest'});
    api.$$('#trifq .pick').forEach(b=>b.onclick=()=>{if(done||b.disabled)return;const j=+b.dataset.j;
     if(j===0){done=true;api.$$('#trifq .pick').forEach(x=>x.disabled=true);b.classList.add('good');api.win()}
     else{b.classList.add('badc');b.disabled=true;api.fail(FQ.bad[j])}})};
   api.$$('.tri-hr').forEach(row=>{const r=rows[+row.dataset.i];
    row.querySelectorAll('.tri-hbtn .btn').forEach(b=>b.onclick=()=>{if(done||row.classList.contains('done'))return;
     if(b.dataset.a==='j'){if(r.ok)finish(row,'✓ Validé : '+r.ia,r.okMsg);else{api.shake(row);api.fail(r.whyJ)}}
     else{if(r.ok){api.shake(row);api.fail(r.whyF)}
      else{const fx=row.querySelector('.tri-fix');if(!fx.hidden)return;fx.hidden=false;api.sfx.click();
       fx.innerHTML='La bonne réponse : '+LABS.map(l=>`<button class="pkb" data-l="${l}">${l}</button>`).join('');
       api.say("Bien vu, l'IA s'est trompée ! Choisis la bonne réponse.",'wow');
       fx.querySelectorAll('.pkb').forEach(p=>p.onclick=()=>{if(row.classList.contains('done'))return;
        if(p.dataset.l===r.good)finish(row,'✓ Corrigé : '+r.good,r.okMsg);else{api.shake(p);api.fail(`Non, ce n'est pas ${p.dataset.l}. ${r.fix}`)}})}}})});
  }};
}

/* ---------- Épreuve : le contrôle des bacs (hotspot, version complète) ---------- */
const BAC=(x,lab,col,dark,objs)=>`<rect x="${x}" y="158" width="190" height="180" rx="10" fill="#f1f3f5" stroke="${dark}" stroke-width="5"/>${objs.map(([k,h,dx])=>`<g data-h="${h}" transform="translate(${x+dx} 194) scale(1.3)"><rect x="-23" y="-30" width="46" height="60" fill="#fff" opacity="0"/>${O[k]}</g>`).join('')}<rect x="${x-5}" y="226" width="200" height="124" rx="12" fill="${col}" stroke="${dark}" stroke-width="5"/><path d="M${x+14} 240 h162" stroke="#fff" stroke-opacity=".35" stroke-width="5" stroke-linecap="round"/><text x="${x+95}" y="${lab.length>9?302:306}" text-anchor="middle" font-family="'Baloo 2',Nunito,sans-serif" font-weight="800" font-size="${lab.length>9?24:32}" fill="#fff">${lab}</text>`;
const BACS_SVG=`<svg viewBox="0 0 800 370" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Quatre bacs remplis par le robot trieur">
<rect width="800" height="370" fill="#e6fcf5"/><rect y="340" width="800" height="30" fill="#ced4da"/>
<rect x="250" y="8" width="300" height="44" rx="12" fill="#0a7d6f" stroke="#04473f" stroke-width="4"/><text x="400" y="39" text-anchor="middle" font-family="'Baloo 2',Nunito,sans-serif" font-weight="800" font-size="25" fill="#fff">CONTRÔLE QUALITÉ</text>
<rect x="0" y="104" width="800" height="20" rx="4" fill="#495057"/>${[30,130,230,330,430,530,630,730].map(x=>`<circle cx="${x}" cy="114" r="6" fill="#adb5bd"/>`).join('')}
${P('canette',70,82,.75)}${P('carton',160,90,.75)}${P('journal',580,92,.75)}${P('bocal',690,84,.75)}
${BAC(10,'VERRE','#2b8a3e','#174d24',[['bvin','v1',36],['bocal','v2',95],['petV','vX',154]])}
${BAC(208,'PLASTIQUE','#e67700','#a35200',[['pet','p1',36],['tshirt','pX',95],['yaourt','p2',154]])}
${BAC(406,'MÉTAL','#495057','#212529',[['cuillere','mX',36],['conserve','m1',95],['canette','m2',154]])}
${BAC(604,'PAPIER-CARTON','#1971c2','#0b4f8a',[['journal','c1',36],['carton','c2',95],['alu','cX',154]])}
</svg>`;

/* =====================================================================
   VERSION COMPLÈTE : 8 épreuves (FMTT et numérique en alternance)
   ===================================================================== */
/* @inclure commun/tri-soigne.js */

/* =====================================================================
   CINÉMATIQUES PROPRES À LA VERSION 25 MIN (les autres sont dans commun/tri-soigne.js)
   Elles posent le défi de l'épreuve sans en donner la réponse.
   ===================================================================== */
const W=(x,y,cls,st,inner)=>`<g transform="translate(${x} ${y})"><g class="${cls}" style="${st}">${inner}</g></g>`;
const Q=(x,y,d,c='#ffd400')=>W(x,y,'pop',`--d:${d}s`,`<circle r="19" fill="${c}" stroke="#141a1e" stroke-width="3"/><text y="9" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="25" fill="#141a1e">?</text>`);
const LENS=`<path d="M30 30 L64 64" stroke="#141a1e" stroke-width="16" stroke-linecap="round"/><path d="M32 32 L62 62" stroke="#ffb000" stroke-width="9" stroke-linecap="round"/><circle r="44" fill="#e6fcf5" fill-opacity=".3" stroke="#141a1e" stroke-width="7"/><path d="M-26 -14 A30 30 0 0 1 -10 -28" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`;
const TXT=(x,y,s,size,fill,extra='')=>`<text x="${x}" y="${y}" font-family="Nunito,sans-serif" font-weight="900" font-size="${size}" fill="${fill}" ${/text-anchor/.test(extra)?'':'text-anchor="middle"'} ${extra}>${s}</text>`;

/* Les étiquettes de l'IA — quelle étiquette pour chaque exemple ? */
const SC_ETIQ=(()=>{const p='t7',LB=[['PLASTIQUE','#f59f00'],['MÉTAL','#495057'],['VERRE','#2f9e44'],['PAPIER-CARTON','#1971c2']],K=['bvin','petV','journal','canette','yaourt','cereales'];
 return {dur:6600,title:5000,sfx:[[300,'beep'],[600,'pop'],[800,'pop'],[1000,'pop'],[1200,'pop'],[1600,'motor'],[3700,'ping']],svg:`${SVG0}${HALL(p)}
 ${LB.map(([l,c],i)=>W(250+i*170,186,'pop',`--d:${r1(.5+i*.2)}s`,`<rect x="-76" y="-24" width="152" height="48" rx="12" fill="#fff" stroke="${c}" stroke-width="5"/><rect x="-76" y="-24" width="18" height="48" rx="6" fill="${c}"/>${TXT(8,7,l,l.length>9?14:18,'#141a1e')}<rect x="-56" y="38" width="112" height="60" rx="10" fill="none" stroke="#e6fcf5" stroke-width="3" stroke-dasharray="8 6" opacity=".7"/>`)).join('')}
 ${BELT(352,120,840)}
 ${K.map((k,i)=>W(190+i*116,320,'mv',`--d:${r1(1.6+i*.12)}s;--dd:1s;--fx:420px`,`<g transform="scale(1.05)">${O[k]}</g><g transform="translate(22 -34) rotate(14)"><path d="M0 0 H30 L40 12 L30 24 H0Z" fill="#fff" stroke="#141a1e" stroke-width="2.5" stroke-linejoin="round"/><circle cx="31" cy="12" r="3" fill="#141a1e"/>${TXT(14,19,'?',17,'#141a1e')}</g>`)).join('')}
 <g class="mv" style="--d:.3s;--dd:.8s;--fx:-260px">${nest(TRITOU('ok'),10,230,120,'')}</g>
 ${tag(480,98,'Quelle étiquette pour chaque exemple ?',3.4,'#ffd400','#141a33',24)}
 </svg>`};
})();

/* Le labo des échantillons — aimant, lumière, pliage */
const SC_LABO=(()=>{const p='t8',PL=[['gr',250],['gr',340],['tr',445],['tr',535],['br',635],['br',725]];
 const plate=g=>{const [f,s,o]=GRP[g];return `<path d="M-38 0 L-26 -16 H42 L30 0Z" fill="${f}" fill-opacity="${o}" stroke="${s}" stroke-width="3" stroke-linejoin="round"/><rect x="-38" y="0" width="68" height="10" fill="${s}" fill-opacity="${Math.min(1,o+.35)}"/>`};
 return {dur:6800,title:5200,sfx:[[300,'clank'],[700,'pop'],[850,'pop'],[1000,'pop'],[1150,'pop'],[1300,'pop'],[1450,'pop'],[2000,'magnet'],[2600,'zap'],[3200,'whoosh'],[3900,'ping']],svg:`${SVG0}${HALL(p)}
 <g class="mv" style="--d:.2s;--dd:.7s;--fy:200px"><path d="M210 352 V404 M750 352 V404" stroke="#5c3b17" stroke-width="12"/><rect x="180" y="330" width="600" height="22" rx="6" fill="#a9733c" stroke="#141a1e" stroke-width="4"/></g>
 ${PL.map(([g,x],i)=>W(x,321,'pop',`--d:${r1(.7+i*.15)}s`,plate(g))).join('')}
 <g transform="translate(296 186)"><g class="fadein" style="--d:1.8s"><g class="bob" style="--dd:.8s"><path d="M0 -150 V-34" stroke="#22282e" stroke-width="5"/><g transform="scale(1.8)">${MAG}</g></g></g></g>
 <path d="M490 64 V140" stroke="#22282e" stroke-width="5"/><g transform="translate(490 168)"><g class="fadein" style="--d:2.4s"><g class="blink" style="--d:2.6s;--dd:1.2s"><path d="M-20 26 L-70 150 H70 L20 26Z" fill="#fff3bf" opacity=".32"/></g><g transform="rotate(90)"><rect x="-30" y="-14" width="46" height="28" rx="6" fill="#495057" stroke="#141a1e" stroke-width="3"/><path d="M16 -18 L32 -24 V24 L16 18Z" fill="#ffd43b" stroke="#141a1e" stroke-width="3" stroke-linejoin="round"/></g></g></g>
 ${W(680,196,'pop','--d:3s',`<path d="M-40 14 Q0 -26 40 14" fill="none" stroke="#c69c6d" stroke-width="12" stroke-linecap="round"/><path d="M-50 -8 L-42 10 L-26 2 M50 -8 L42 10 L26 2" fill="none" stroke="#e6fcf5" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`)}
 ${tag(296,382,'aimant',1.9,'#e9ecef','#141a33',16)}${tag(490,382,'lumière',2.5,'#e9ecef','#141a33',16)}${tag(680,382,'pliage',3.1,'#e9ecef','#141a33',16)}
 ${PL.map(([,x],i)=>Q(x,282,r1(3.5+i*.08),'#e6fcf5')).join('')}
 <g class="mv" style="--d:.5s;--dd:.8s;--fx:260px">${nest(TRITOU('wow'),806,214,130,'')}</g>
 ${tag(480,98,'Aimant, lumière, pliage : quel matériau ?',4,'#ffd400','#141a33',24)}
 </svg>`};
})();

/* Le contrôle des bacs — un intrus dans chaque bac */
const SC_BACS=(()=>{const p='t9',B=[[180,'VERRE','#2f9e44',['bvin','petV','bocal']],[375,'PLASTIQUE','#f59f00',['tshirt','pet','yaourt']],[570,'MÉTAL','#495057',['conserve','canette','cuillere']],[775,'PAPIER-CARTON','#1971c2',['journal','alu','carton']]];
 return {dur:6800,title:5200,sfx:[[300,'powerdown'],[900,'clank'],[1200,'clank'],[1500,'clank'],[1800,'clank'],[2400,'rise'],[4000,'ping']],svg:`${SVG0}${HALL(p)}
 <rect width="960" height="540" fill="#04122a" class="dark" style="--d:.2s;--to:.45"/>
 ${B.map(([x,,,ks],i)=>ks.map((k,j)=>IT(k,x-38+j*38,292,.85,'mv',`--d:${r1(.9+i*.3+j*.08)}s;--dd:.5s;--fy:-260px;--fr:${(j-1)*40}deg`)).join('')).join('')}
 ${B.map(([x,l,c])=>BIN(x,404,l,c,l.length>9?150:140)).join('')}
 ${W(160,250,'go','--d:2.4s;--dd:3s;--tx:640px',LENS)}
 ${W(480,440,'pop','--d:4s',`<rect x="-120" y="-22" width="240" height="44" rx="12" fill="#e6fcf5" stroke="#141a1e" stroke-width="3"/>${TXT(0,8,'4 intrus à trouver',19,'#04473f')}`)}
 ${tag(480,98,'Un intrus s’est caché dans chaque bac !',4.3,'#ffd400','#141a33',24)}
 </svg>`};
})();

/* L'humain vérifie — l'IA est sûre d'elle, mais a-t-elle raison ? */
const SC_HUMAIN=(()=>{const p='t10',R=[['petB','PLASTIQUE',96],['alu','PAPIER-CARTON',88],['bocal','VERRE',93]];
 return {dur:6800,title:5200,sfx:[[300,'beep'],[900,'beep'],[1400,'beep'],[1900,'beep'],[2700,'pop'],[3600,'ping']],svg:`${SVG0}${HALL(p)}
 <g class="mv" style="--d:.2s;--dd:.7s;--fy:-300px"><rect x="196" y="124" width="560" height="282" rx="16" fill="#343a40" stroke="#141a1e" stroke-width="5"/><rect x="212" y="138" width="528" height="254" rx="10" fill="#071a18" stroke="#12b886" stroke-width="3"/>
  ${TXT(476,168,'ROBO-TRI · CE QUE PENSE L’IA',16,'#63e6be','letter-spacing="2"')}</g>
 ${R.map(([k,l,pc],i)=>{const y=216+i*62;return `<g class="fadein" style="--d:${r1(.9+i*.5)}s;--dd:.3s"><rect x="230" y="${y-26}" width="492" height="52" rx="10" fill="#0b2b26"/>${IT(k,262,y,.62)}${TXT(300,y+7,l,18,'#fff','text-anchor="start"')}<rect x="480" y="${y-8}" width="120" height="16" rx="8" fill="#123f39"/><rect x="480" y="${y-8}" width="${r1(pc*1.2)}" height="16" rx="8" fill="#63e6be"/>${TXT(612,y+7,pc+' %',17,'#63e6be','text-anchor="start"')}<g transform="translate(686 ${y})"><circle r="15" fill="#2b3036" stroke="#63e6be" stroke-width="2"/><text y="7" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="18" fill="#63e6be">?</text></g></g>`}).join('')}
 <g class="mv" style="--d:2.6s;--dd:.8s;--fx:260px">${nest(TRITOU('wow'),790,214,140,'')}</g>
 ${W(480,440,'pop','--d:3.4s',`<rect x="-170" y="-22" width="340" height="44" rx="12" fill="#e6fcf5" stroke="#141a1e" stroke-width="3"/>${TXT(0,8,'Un humain vérifie chaque réponse',18,'#04473f')}`)}
 ${tag(480,98,'L’IA est sûre d’elle… mais a-t-elle raison ?',3.8,'#ffd400','#141a33',24)}
 </svg>`};
})();

/* L'arbre de décision à 3 questions — les objets descendent jusqu'au bon bac */
const SC_ARBRE3=(()=>{const p='t4',R=[480,122],N2=[650,206],N3=[530,292],B=[[260,250,'ACIER','#495057'],[790,318,'PAPIER-CARTON','#1971c2'],[420,370,'PLASTIQUE','#f59f00'],[640,370,'VERRE','#2f9e44']];
 const node=(x,y,d)=>`<g transform="translate(${x} ${y})"><g class="pop" style="--d:${d}s"><rect x="-56" y="-24" width="112" height="48" rx="14" fill="#12b886" stroke="#04473f" stroke-width="4"/><text y="12" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="30" fill="#fff">?</text></g></g>`;
 const ln=(a,b,d,lab)=>{const lx=r1((a[0]+b[0])/2),ly=r1((a[1]+b[1])/2);return `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="#e6fcf5" stroke-width="6" stroke-linecap="round" pathLength="1" class="draw" style="--d:${d}s;--dd:.4s"/><g transform="translate(${lx} ${ly})"><g class="pop" style="--d:${r1(d+.3)}s"><rect x="-24" y="-13" width="48" height="26" rx="13" fill="${lab==='oui'?'#40c057':'#495057'}"/><text y="6" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="15" fill="#fff">${lab}</text></g></g>`};
 /* trajet par étapes : un groupe .go par étape, emboîtés */
 const trip=(k,pts,d)=>{let s=`<g transform="scale(.8)">${O[k]}</g>`;for(let i=pts.length-1;i>0;i--)s=`<g class="go" style="--d:${r1(d+.4+(i-1)*.55)}s;--dd:.45s;--tx:${pts[i][0]-pts[i-1][0]}px;--ty:${pts[i][1]-pts[i-1][1]}px">${s}</g>`;return `<g transform="translate(${pts[0][0]} ${pts[0][1]})"><g class="pop" style="--d:${d}s">${s}</g></g>`};
 const top=b=>[b[0],b[1]-4];
 return {dur:7400,title:5800,sfx:[[200,'beep'],[600,'tick'],[900,'tick'],[1200,'tick'],[1700,'pop'],[2200,'whoosh'],[2700,'good'],[3000,'whoosh'],[3700,'good'],[3900,'whoosh'],[4600,'good'],[4800,'whoosh'],[5300,'good']],svg:`${SVG0}${HALL(p)}
 <rect x="150" y="76" width="700" height="348" rx="18" fill="#0b2b26" stroke="#04473f" stroke-width="6" opacity=".95"/>
 ${ln(R,top(B[0]),.5,'oui')}${ln(R,N2,.7,'non')}${ln(N2,N3,1,'oui')}${ln(N2,top(B[1]),1.1,'non')}${ln(N3,top(B[2]),1.3,'oui')}${ln(N3,top(B[3]),1.4,'non')}
 ${node(R[0],R[1],.2)}${node(N2[0],N2[1],.6)}${node(N3[0],N3[1],.9)}
 ${B.map(([x,y,lab,c])=>`<g transform="translate(${x} ${y+40}) scale(.55)">${BIN(0,0,lab,c,140)}</g>`).join('')}
 ${trip('conserve',[R,top(B[0])],1.7)}
 ${trip('carton',[R,N2,top(B[1])],2.5)}
 ${trip('pet',[R,N2,N3,top(B[2])],3.3)}
 ${trip('bocal',[R,N2,N3,top(B[3])],4.1)}
 <g class="mv" style="--d:.4s;--dd:.8s;--fx:-260px">${nest(TRITOU('ok'),2,226,124,'')}</g>
 ${tag(290,108,'Quelles questions poser ?',5.6,'#ffd400','#141a33',20)}
 </svg>`};
})();

/* Le redémarrage — le pupitre attend le code de 8 lettres */
const SC_CODE=(()=>{const p='t5',L='LCERYREC'.split('');/* = final.scramble */
 const from=L.map((_,i)=>[(i%2?1:-1)*(160+i*14),(i<4?-1:1)*(170+(i%3)*30),i%2?30:-30]);
 return {dur:6400,title:4800,sfx:[[300,'beep'],[600,'beep'],[900,'beep'],...L.map((_,i)=>[1300+i*150,'pop']),[2900,'ping']],svg:`${SVG0}${HALL(p)}
 <rect width="960" height="540" fill="#000" opacity=".25"/>
 <path d="M200 404 L240 150 H760 L800 404Z" fill="#343a40" stroke="#141a1e" stroke-width="5" stroke-linejoin="round"/>
 <rect x="262" y="170" width="476" height="120" rx="12" fill="#071a18" stroke="#12b886" stroke-width="4"/>
 <text x="500" y="202" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="16" fill="#63e6be" letter-spacing="3">CODE DE REDÉMARRAGE</text>
 ${L.map((_,i)=>`<rect x="${288+i*54}" y="216" width="46" height="60" rx="8" fill="#0b2b26" stroke="#63e6be" stroke-width="3" stroke-dasharray="6 5"/><g transform="translate(${311+i*54} 246)"><g class="blink" style="--d:${r1(.3+i*.15)}s;--dd:1.2s"><text y="11" text-anchor="middle" font-family="Nunito,sans-serif" font-weight="900" font-size="30" fill="#63e6be">?</text></g></g>`).join('')}
 <g transform="translate(500 350)"><g class="blink" style="--d:2.9s;--dd:.9s"><circle r="40" fill="#40c057" opacity=".6" filter="url(#${p}b)"/></g><circle r="30" fill="#2f9e44" stroke="#141a1e" stroke-width="4"/><path d="M0 -15 v13 M-10 -9 a14 14 0 1 0 20 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/></g>
 ${L.map((l,i)=>`<g transform="translate(${297+i*58} 116)"><g class="mv" style="--d:${r1(1.3+i*.15)}s;--dd:.7s;--fx:${from[i][0]}px;--fy:${from[i][1]}px;--fr:${from[i][2]}deg"><rect x="-24" y="-30" width="48" height="60" rx="10" fill="#ffd400" stroke="#fff" stroke-width="4"/><text y="14" text-anchor="middle" font-family="'Baloo 2',Nunito,sans-serif" font-weight="800" font-size="36" fill="#141a33">${l}</text></g></g>`).join('')}
 <g class="mv" style="--d:.3s;--dd:.8s;--fx:-260px">${nest(TRITOU('happy'),20,214,140,'')}</g>
 ${tag(500,440,'Remets les lettres dans l\'ordre !',3.2,'#ffd400','#141a33',22)}
 </svg>`};
})();

window.GAME={
 id:'mix-tri-25',
 title:'Le robot trieur · version complète',
 duration:'25 min',
 portal:{tab:'mix',pair:'Le centre de tri',order:21,topics:'Matériaux · intelligence artificielle',
  blurb:"ROBO-TRI, le robot trieur piloté par une IA, mélange tous les déchets ! 8 épreuves pour tester les matériaux, étiqueter des données, construire un arbre de décision et vérifier le travail de l'IA.",
  thumb:THUMB},
 theme:THEME,
 css:CSS,
 guide:GUIDE,
 intro:{kicker:'Alerte au centre de tri',title:'Le robot trieur s\'est déréglé !',icon:IC.intro,
  text:"Au centre de tri, ROBO-TRI, le grand bras trieur piloté par une intelligence artificielle, fait n'importe quoi : il jette les canettes avec le papier et les bouteilles en plastique avec le verre ! Aide Tritou à reconnaître les matériaux et à ré-entraîner l'IA.",
  lines:[["Bip… bip… Ouf, te voilà ! Je suis Tritou, le petit robot de maintenance du centre de tri.",'wow'],
   ["Notre grand robot trieur, ROBO-TRI, est piloté par une IA. Mais quelqu'un a mélangé ses données : il trie tout de travers !",'sad'],
   ["8 épreuves t'attendent : 4 sur les matériaux, 4 sur l'intelligence artificielle. Chacune te donne une lettre du code de redémarrage.",'ok'],
   ["Écris ton prénom et allons-y !",'happy']]},
 hub:{title:'Le centre de tri',text:"Clique sur l'épreuve marquée en jaune.",doneText:'ROBO-TRI est réparé ! Il reste à taper le code de redémarrage.',gauge:'Réparation',
  firstSay:"C'est parti, {nom} ! On commence par les métaux : clique sur la première épreuve."},
 steps:[
  magnetStep({items:['canette','conserve','clou','cuivre','trombone','alu','capsule'],
   say:"ROBO-TRI a mélangé tous les objets en métal ! Teste-les sur le banc d'essai, sous l'aimant, puis range-les dans le bon bac."}),
  {name:'Les étiquettes',title:'Les étiquettes de l\'IA',kind:'n',type:'sort',icon:IC.etiq,
   mission:"Range chaque exemple sous la bonne étiquette : ce seront les données d'entraînement de l'IA.",
   say:"Pour ré-entraîner l'IA, il faut des exemples AVEC la bonne réponse : une étiquette. Attention, une seule erreur et l'IA apprendrait une bêtise !",
   hint:"Pense à la matière, pas à la couleur. Une bouteille peut être en verre ou en plastique : le plastique est léger et se froisse, le verre est lourd et rigide.",
   win:"Tes 8 exemples sont étiquetés : ce sont des données d'entraînement ! Montrer à l'IA des exemples AVEC la bonne réponse, c'est l'apprentissage supervisé. Une erreur d'étiquette, et l'IA apprend une erreur !",
   bins:[{id:'p',label:'PLASTIQUE',color:'#7a4b00',bg:'#fff3bf'},{id:'m',label:'MÉTAL',color:'#343a40',bg:'#e9ecef'},{id:'v',label:'VERRE',color:'#1b5e20',bg:'#d3f9d8'},{id:'c',label:'PAPIER-CARTON',color:'#0b4f8a',bg:'#d0ebff'}],
   items:[
    {t:'Canette de soda',b:'m',ic:S('canette',46),why:"La canette est en aluminium : c'est un MÉTAL, même si l'aimant ne l'attire pas."},
    {t:'Boîte de conserve',b:'m',ic:S('conserve',46),why:"La boîte de conserve est en acier : c'est un MÉTAL."},
    {t:'Pot de confiture vide',b:'v',ic:S('bocal',46),why:"Ce pot transparent, lourd et rigide est en VERRE."},
    {t:'Bouteille de vin',b:'v',ic:S('bvin',46),why:"La bouteille de vin est en VERRE (du verre vert). Elle ne se froisse pas."},
    {t:'Bouteille de limonade qui se froisse',b:'p',ic:S('petV',46),why:"Elle est verte, mais elle est légère et se froisse : c'est du PLASTIQUE, pas du verre !"},
    {t:'Pot de yaourt',b:'p',ic:S('yaourt',46),why:"Le pot de yaourt est léger et souple : il est en PLASTIQUE."},
    {t:'Journal',b:'c',ic:S('journal',46),why:"Le journal est en papier : étiquette PAPIER-CARTON."},
    {t:'Boîte de céréales',b:'c',ic:S('cereales',46),why:"La boîte de céréales est en carton, même si elle est très colorée."}]},
  labStep(),
  biasStep({err:{k:'petV',ia:'VERRE',pc:92},
   train:[{lab:'VERRE',ks:['bvin','bvin','bvin']},{lab:'PLASTIQUE',ks:['pet','pet','pet']},{lab:'MÉTAL',ks:['canette','conserve','canette']}],
   note:"Bizarre : tous ses exemples de VERRE sont des bouteilles vertes, et tous ses exemples de PLASTIQUE sont transparents…",
   cands:[
    {k:'petV',t:'Bouteille de limonade en plastique',lab:'PLASTIQUE',good:true,ok:"Oui ! L'IA verra qu'un objet vert peut être en plastique."},
    {k:'bocal',t:'Bocal en verre transparent',lab:'VERRE',good:true,ok:"Bien ! L'IA verra que le verre n'est pas toujours vert."},
    {k:'canetteV',t:'Canette verte en aluminium',lab:'MÉTAL',good:true,ok:"Bien vu ! Un objet vert peut aussi être en métal."},
    {k:'bvin',t:'Bouteille de vin en verre',lab:'VERRE',good:false,trap:'renforce le biais « vert = verre »',why:"L'IA a déjà 3 bouteilles vertes en verre. Une de plus renforcerait son erreur : « vert = verre » !"},
    {k:'petV',t:'Bouteille de limonade en plastique',lab:'VERRE',good:false,trap:'fausse étiquette',why:"Attention, l'étiquette est fausse : cette bouteille est en plastique ! Avec une mauvaise étiquette, l'IA apprendrait une erreur."},
    {k:'pet',t:"Bouteille d'eau transparente en plastique",lab:'PLASTIQUE',good:false,trap:"l'IA en a déjà plein, cela ne corrige pas son erreur",why:"L'IA connaît déjà très bien les bouteilles transparentes en plastique. Cet exemple ne l'aide pas à comprendre les objets verts."}],
   tests:[{k:'petV',t:'Bouteille verte en plastique',lab:'PLASTIQUE',pc:95},{k:'bverre',t:'Bouteille de jus en verre',lab:'VERRE',pc:90},{k:'canetteV',t:'Canette verte',lab:'MÉTAL',pc:94}]}),
  ficheStep(['verre','acier','alu','bois','plastique','papier']),
  treeStep({
   mission:"Construis l'arbre de décision de ROBO-TRI : place 3 questions, puis teste-le sur 6 objets.",
   say:"Pour trier, ROBO-TRI pose des questions oui/non sur les propriétés des objets. Place les bonnes questions dans son arbre, puis teste-le !",
   hint:"Commence par le haut : quelle question sort tout de suite l'ACIER ? Puis : qu'est-ce que le verre et le plastique ont en commun, que le carton n'a pas ? Enfin : qu'est-ce qui différencie le verre du plastique ?",
   sol:"Question 1 : <b>« Est-il attiré par l'aimant ? »</b> (oui → ACIER).<br>Question 2 : <b>« Laisse-t-il passer la lumière ? »</b> (non → PAPIER-CARTON).<br>Question 3 : <b>« Se plie-t-il sans casser ? »</b> (oui → PLASTIQUE, non → VERRE).<br>Pièges : « Est-il vert ? » et « Est-il plus grand que ta main ? » (la couleur et la taille ne disent pas de quoi un objet est fait).",
   qs:[{id:'aimant',t:"Est-il attiré par l'aimant ?"},{id:'transp',t:'Laisse-t-il passer la lumière (transparent) ?'},{id:'plie',t:'Se plie-t-il sans casser ?'},
    {id:'vert',t:'Est-il vert ?',decoy:"La couleur ne dit pas de quoi un objet est fait : une bouteille verte peut être en verre OU en plastique ! Choisis des questions sur les PROPRIÉTÉS du matériau."},
    {id:'grand',t:'Est-il plus grand que ta main ?',decoy:"La taille ne dit pas de quoi un objet est fait : un grand carton et un petit carton sont tous les deux en carton ! Choisis des questions sur les PROPRIÉTÉS du matériau."}],
   nodes:[{yes:{leaf:'ACIER'},no:{node:1}},{yes:{node:2},no:{leaf:'PAPIER-CARTON'}},{yes:{leaf:'PLASTIQUE'},no:{leaf:'VERRE'}}],
   tests:[{k:'conserve',t:'La boîte de conserve',p:{aimant:1},bac:'ACIER'},{k:'carton',t:'La boîte en carton',p:{plie:1,grand:1},bac:'PAPIER-CARTON'},
    {k:'bocal',t:'Le bocal en verre',p:{transp:1},bac:'VERRE'},{k:'pet',t:'La bouteille en plastique',p:{transp:1,plie:1,grand:1},bac:'PLASTIQUE'},
    {k:'bvin',t:'La bouteille de vin',p:{transp:1,vert:1,grand:1},bac:'VERRE'},{k:'petV',t:'La bouteille verte en plastique',p:{transp:1,plie:1,vert:1,grand:1},bac:'PLASTIQUE'}],
   orderMsg:"Regarde chaque question : l'objet qui répond « oui » part au bout de la flèche « oui ». Quelle question donne la bonne réponse pour ce matériau-là ?"}),
  {name:'Le contrôle des bacs',title:'Le contrôle des bacs',kind:'f',type:'hotspot',icon:IC.bacs,
   mission:"Pendant la nuit, ROBO-TRI a rempli les bacs. Trouve l'intrus dans chaque bac : 4 en tout.",
   say:"Contrôle qualité ! Avant d'envoyer les bacs à l'usine de recyclage, un humain vérifie. Clique sur les objets mal rangés.",
   hint:"Il y a un intrus dans chaque bac. Ne te fie ni à la couleur, ni au nom de l'objet : demande-toi de quoi il est fait !",
   win:"Les 4 intrus sont retirés ! Bien trier, c'est reconnaître le matériau de chaque objet. Le verre et l'aluminium se recyclent à l'infini : chaque objet bien trié aura une nouvelle vie.",
   svg:BACS_SVG,
   below:'<p class="small" style="margin-top:8px">Clique sur les objets mal rangés. Attention : chaque erreur coûte 10 secondes.</p>',
   spots:{
    vX:{ok:true,name:'Bac VERRE : la bouteille verte en plastique',msg:"Bien vu ! Cette bouteille verte est légère et se froisse : c'est du plastique, pas du verre."},
    pX:{ok:true,name:'Bac PLASTIQUE : le t-shirt en coton (textile)',msg:"Oui ! Le t-shirt en coton est un textile, fait de fibres tissées. Il va dans une bulle à vêtements."},
    mX:{ok:true,name:'Bac MÉTAL : la cuillère en bois',msg:"Exact ! La cuillère est en bois, pas en métal : l'aimant ne l'attire pas et elle flotte."},
    cX:{ok:true,name:'Bac PAPIER-CARTON : la boule de papier alu',msg:"Piège déjoué ! Le « papier » alu n'est pas du papier : c'est de l'aluminium, un métal."},
    v1:{ok:false,msg:"La bouteille de vin est en verre : elle est bien rangée."},
    v2:{ok:false,msg:"Ce bocal est en verre (transparent, rigide, lourd) : il est bien rangé."},
    p1:{ok:false,msg:"Cette bouteille légère qui se froisse est en plastique : bien rangée !"},
    p2:{ok:false,msg:"Le pot de yaourt est en plastique : il est à sa place."},
    m1:{ok:false,msg:"La boîte de conserve est en acier, un métal : bien rangée."},
    m2:{ok:false,msg:"La canette est en aluminium, un métal : elle est à sa place, même si l'aimant ne l'attire pas !"},
    c1:{ok:false,msg:"Le journal est en papier : il est à sa place."},
    c2:{ok:false,msg:"La boîte en carton est bien rangée."}}},
  humanStep()
 ],
 final:{word:'RECYCLER',scramble:'LCERYREC',name:'Le redémarrage',title:'Le code de redémarrage',icon:IC.final,
  mission:'Remets les 8 lettres dans l\'ordre pour trouver le mot qui redémarre ROBO-TRI !',
  hint:"Un verbe de 8 lettres : c'est ce qu'on fait avec les matériaux bien triés, pour leur donner une nouvelle vie.",
  say:"Tu as les 8 lettres ! Remets-les dans l'ordre pour redémarrer ROBO-TRI.",
  winSay:'ROBO-TRI redémarre et trie parfaitement ! Merci {nom}, tu es un·e vrai·e expert·e des matériaux et de l\'IA !'},
 diploma:{title:'Diplôme d\'expert du tri',titleDuo:'Diplôme d\'experts du tri',seal:'Tritou',for:'pour avoir réparé le robot trieur en',
  learned:[{k:'f',t:'En FMTT, tu as découvert :',d:"l'aimant attire le fer et l'acier, pas l'aluminium ni le cuivre ; on reconnaît un matériau par ses propriétés (transparent ou opaque, rigide, souple, malléable…) ; le verre et l'aluminium se recyclent à l'infini."},
   {k:'n',t:'En numérique, tu as découvert :',d:"une IA apprend à partir d'exemples étiquetés (ses données d'entraînement) ; des données mal choisies créent un biais ; un arbre de décision classe avec des questions oui/non ; l'IA peut se tromper : un humain vérifie toujours."}],
  foot:'Bien trier, c\'est donner une nouvelle vie aux matériaux !'}
};
/* Version soignée : cinématiques, décor et style branchés sur le jeu */
{const G=window.GAME,SC=[SC_AIMANT,SC_ETIQ,SC_LABO,SC_BIAIS,SC_FICHES,SC_ARBRE3,SC_BACS,SC_HUMAIN];
 /* 9 postes sur le plan : des postes un peu plus petits que dans la version 10 min (grand écran seulement) */
 Object.assign(G,{css:G.css+LOOK+'@media(min-width:701px){body.x25.tri10 .nd{width:clamp(104px,11vw,150px)}body.x25.tri10 .nd .md{width:clamp(66px,7vw,96px)}body.x25.tri10 .nd .nl{font-size:clamp(12px,1.15vw,14px)}}',look:'x25 tri10',decor:DECOR});
 Object.assign(G.portal,{plus:'Version soignée',film:'cinematiques/mix-tri-25min.html'});
 Object.assign(G.intro,{place:'Centre de tri · 7 h 58',scene:SC_INTRO});
 G.steps.forEach((s,i)=>Object.assign(s,{scene:SC[i],place:`Épreuve ${i+1} · ${s.kind==='f'?'FMTT':'Numérique'}`}));
 Object.assign(G.final,{scene:SC_CODE,place:'Dernière étape',winScene:SC_WIN,winPlace:'Centre de tri · 8 h 25',winTitle:'ROBO-TRI est réparé !'});}
})();
