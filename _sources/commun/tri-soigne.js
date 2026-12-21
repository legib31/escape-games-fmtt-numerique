/* =====================================================================
   CINÉMATIQUES COMMUNES AUX DEUX ROBOTS TRIEURS (10 et 25 min)
   Fichier inclus par games/mix-tri-10min.js et games/mix-tri-25min.js (ligne « @inclure »).
   Chaque jeu garde sa propre scène du code final (SC_CODE). — lecteur : cine/cine.js (window.CINE)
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
   NOUVEAU DESIGN (versions 10 et 25 min) : décor du centre de tri,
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
/* ---------- Nouveau design (robot trieur 10 et 25 min) ---------- */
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
/* taille des postes sur grand écran seulement : sur téléphone, le plan devient une liste (engine.css) */
@media(min-width:701px){body.tri10 .nd{width:clamp(96px,10vw,150px)}body.tri10 .nd .nl{font-size:clamp(12px,1.25vw,15px)}}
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
