/* Escape game FMTT : « Le plan de l'inventeuse » (dessin technique).
   Types de traits, vues (méthode européenne), échelle, cotation, cartouche.
   Guide : Graphito, le crayon de Mamie Ada. */
(function(){
'use strict';
const fx=n=>String(Math.round(n*100)/100);
const INK='#0b3954',PALE='#adb5bd',GRN='#2f9e44',RED='#e03131',BLU='#0b6e99';
const STY={fort:{w:4.5,d:'none'},inter:{w:2,d:'9 6'},mixte:{w:1.6,d:'20 5 3 5'},fin:{w:1.6,d:'none'}};
const ln=(k,extra)=>`stroke="${INK}" stroke-width="${STY[k].w}" stroke-dasharray="${STY[k].d}" ${extra||''}`;

/* ---------- Le guide : Graphito ---------- */
const GRAPHITO=`<svg viewBox="0 0 200 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Graphito, le crayon">
<ellipse cx="100" cy="245" rx="36" ry="5" fill="#000" opacity=".12"/>
<path d="M64 140 Q38 126 32 98" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/><circle cx="31" cy="93" r="8" fill="#fff" stroke="${INK}" stroke-width="3"/>
<path d="M136 146 Q158 156 164 176" stroke="${INK}" stroke-width="6" fill="none" stroke-linecap="round"/>
<path d="M146 148 L196 198 L146 198Z" fill="#74c0fc" fill-opacity=".8" stroke="#1971c2" stroke-width="3" stroke-linejoin="round"/><path d="M156 172 L172 188 L156 188Z" fill="#fff"/>
<circle cx="164" cy="180" r="8" fill="#fff" stroke="${INK}" stroke-width="3"/>
<rect x="62" y="12" width="76" height="34" rx="13" fill="#f783ac"/>
<rect x="60" y="38" width="80" height="22" rx="3" fill="#ced4da" stroke="#868e96" stroke-width="2"/><path d="M60 45 H140 M60 52 H140" stroke="#868e96" stroke-width="2"/>
<rect x="62" y="60" width="76" height="140" fill="#ffd43b"/><rect x="62" y="60" width="13" height="140" fill="#fab005"/><rect x="125" y="60" width="13" height="140" fill="#f59f00"/>
<path d="M62 200 H138 L100 244Z" fill="#f4d3a1"/><path d="M86.2 228 H113.8 L100 244Z" fill="#343a40"/>
<path d="M62 200 L70 207 L78 200 L86 207 L94 200 L102 207 L110 200 L118 207 L126 200 L134 207 L138 200" fill="none" stroke="#fab005" stroke-width="3"/>
<circle cx="84" cy="100" r="15" fill="#fff" stroke="${INK}" stroke-width="4"/><circle cx="116" cy="100" r="15" fill="#fff" stroke="${INK}" stroke-width="4"/><path d="M98 98 Q100 94 102 98" stroke="${INK}" stroke-width="3" fill="none"/>
<circle cx="86" cy="102" r="6" fill="${INK}"/><circle cx="118" cy="102" r="6" fill="${INK}"/><circle cx="88" cy="99" r="2" fill="#fff"/><circle cx="120" cy="99" r="2" fill="#fff"/>
<path d="M70 79 Q82 72 94 79 M106 79 Q118 72 130 79" stroke="#7c4a00" stroke-width="3.5" fill="none" stroke-linecap="round"/>
<circle cx="74" cy="124" r="7" fill="#ff8787" opacity=".5"/><circle cx="126" cy="124" r="7" fill="#ff8787" opacity=".5"/>
<text x="100" y="188" text-anchor="middle" font-size="13" font-weight="900" fill="#7c4a00" font-family="Nunito,sans-serif">HB</text>
<path id="gm" transform="translate(100 136)" d="M-16 -2 Q0 14 16 -2" fill="#5c2a00" stroke="#5c2a00" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
</svg>`;

/* ---------- L'objet en cubes (épreuve des vues) : H[y][x] = hauteur, y=0 devant ---------- */
const H=[[1,1,2],[2,2,2],[3,3,3]],NX=3,NY=3,NZ=3;
const has=(x,y,z)=>x>=0&&y>=0&&z>=0&&x<NX&&y<NY&&z<H[y][x];
/* Perspective isométrique vue de devant-gauche-dessus (faces de dessus, de face et de gauche visibles) */
function iso(s){const P=(x,y,z)=>fx((x-y)*.866*s)+' '+fx(-((x+y)*.5+z)*s);
  const cubes=[];for(let y=0;y<NY;y++)for(let x=0;x<NX;x++)for(let z=0;z<H[y][x];z++)cubes.push([x,y,z]);
  cubes.sort((a,b)=>(b[0]+b[1]-b[2])-(a[0]+a[1]-a[2])||a[2]-b[2]);
  let o='';
  const face=(pts,col,ed)=>{o+=`<path d="M${pts.map(q=>P(...q)).join('L')}Z" fill="${col}" stroke="${col}" stroke-width="1" stroke-linejoin="round"/>`;
    ed.forEach((e,i)=>{if(e)o+=`<path d="M${P(...pts[i])}L${P(...pts[(i+1)%4])}" stroke="${INK}" stroke-width="${fx(Math.max(1.4,s/14))}" stroke-linecap="round"/>`})};
  for(const [x,y,z] of cubes){
    if(!has(x,y,z+1))face([[x,y,z+1],[x+1,y,z+1],[x+1,y+1,z+1],[x,y+1,z+1]],'#f1f9ff',[!(has(x,y-1,z)&&!has(x,y-1,z+1)),!(has(x+1,y,z)&&!has(x+1,y,z+1)),!(has(x,y+1,z)&&!has(x,y+1,z+1)),!(has(x-1,y,z)&&!has(x-1,y,z+1))]);
    if(!has(x,y-1,z))face([[x,y,z],[x+1,y,z],[x+1,y,z+1],[x,y,z+1]],'#a5d8ff',[!(has(x,y,z-1)&&!has(x,y-1,z-1)),!(has(x+1,y,z)&&!has(x+1,y-1,z)),!(has(x,y,z+1)&&!has(x,y-1,z+1)),!(has(x-1,y,z)&&!has(x-1,y-1,z))]);
    if(!has(x-1,y,z))face([[x,y,z],[x,y+1,z],[x,y+1,z+1],[x,y,z+1]],'#5fa8d3',[!(has(x,y,z-1)&&!has(x-1,y,z-1)),!(has(x,y+1,z)&&!has(x-1,y+1,z)),!(has(x,y,z+1)&&!has(x-1,y,z+1)),!(has(x,y-1,z)&&!has(x-1,y-1,z))]);
  }
  return {svg:o,P}}
/* Vues : grille de « profondeurs » (null = vide). Une arête est tracée là où deux cases voisines diffèrent. */
const VIEW={
  face:()=>{const g=[];for(let r=0;r<NZ;r++){const z=NZ-1-r,row=[];for(let x=0;x<NX;x++){let v=null;for(let y=0;y<NY;y++)if(has(x,y,z)){v=y;break}row.push(v)}g.push(row)}return g},
  dessus:()=>{const g=[];for(let r=0;r<NY;r++)g.push(H[NY-1-r].slice());return g},           /* l'avant de l'objet est en bas */
  gauche:()=>{const g=[];for(let r=0;r<NZ;r++){const z=NZ-1-r,row=[];for(let c=0;c<NY;c++){const y=NY-1-c;let v=null;for(let x=0;x<NX;x++)if(has(x,y,z)){v=x;break}row.push(v)}g.push(row)}return g}, /* l'avant est à droite */
  droite:()=>{const g=[];for(let r=0;r<NZ;r++){const z=NZ-1-r,row=[];for(let c=0;c<NY;c++){const y=c;let v=null;for(let x=NX-1;x>=0;x--)if(has(x,y,z)){v=NX-1-x;break}row.push(v)}g.push(row)}return g}
};
const mirror=g=>g.map(r=>r.slice().reverse());
function viewSVG(g,c){const R=g.length,C=g[0].length,at=(r,k)=>r<0||k<0||r>=R||k>=C?null:g[r][k];let f='',l='';
  for(let r=0;r<R;r++)for(let k=0;k<C;k++)if(g[r][k]!==null)f+=`<rect x="${k*c}" y="${r*c}" width="${c}" height="${c}"/>`;
  for(let r=0;r<R;r++)for(let k=0;k<=C;k++)if(at(r,k-1)!==at(r,k))l+=`M${k*c} ${r*c}V${(r+1)*c}`;
  for(let r=0;r<=R;r++)for(let k=0;k<C;k++)if(at(r-1,k)!==at(r,k))l+=`M${k*c} ${r*c}H${(k+1)*c}`;
  return `<svg viewBox="-6 -6 ${C*c+12} ${R*c+12}" aria-hidden="true"><g fill="#e7f5ff" shape-rendering="crispEdges">${f}</g><path d="${l}" stroke="${INK}" stroke-width="3.4" stroke-linecap="square" fill="none"/></svg>`}

/* ---------- Glisser dans un SVG (souris et doigt) ---------- */
function svgPt(svg,e){const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;return p.matrixTransform(svg.getScreenCTM().inverse())}
function dragSvg(svg,el,o){el.style.touchAction='none';
  el.addEventListener('pointerdown',e=>{if(e.button||(o.ok&&!o.ok()))return;e.preventDefault();const p0=svgPt(svg,e),s=o.start?o.start():null;let moved=false;
    try{el.setPointerCapture(e.pointerId)}catch(x){}
    const mv=ev=>{const q=svgPt(svg,ev),dx=q.x-p0.x,dy=q.y-p0.y;if(!moved&&Math.hypot(dx,dy)<4)return;moved=true;o.move(dx,dy,s)};
    const up=ev=>{el.removeEventListener('pointermove',mv);el.removeEventListener('pointerup',up);el.removeEventListener('pointercancel',up);o.end(moved,svgPt(svg,ev),s)};
    el.addEventListener('pointermove',mv);el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up)})}
const num=v=>{const x=parseFloat(String(v).replace(',','.').replace(/\s/g,''));return isNaN(x)?null:x};

/* ---------- Icônes (viewBox -60 -45 120 90) ---------- */
const IC_TRAITS=`<rect x="-50" y="-36" width="100" height="72" rx="6" fill="#fff" stroke="${BLU}" stroke-width="2"/><path d="M-40 -22 H40" ${ln('fort')}/><path d="M-40 -6 H40" ${ln('inter','stroke-width="3"')}/><path d="M-40 10 H40" ${ln('mixte','stroke-width="2.4"')}/><path d="M-40 25 H40" ${ln('fin','stroke-width="2"')}/>`;
const IC_VUES=(()=>{const I=iso(12);return `<g transform="translate(-22 30)">${I.svg}</g><rect x="22" y="-30" width="30" height="30" fill="#e7f5ff" stroke="${INK}" stroke-width="2.5"/><rect x="22" y="6" width="30" height="30" fill="#e7f5ff" stroke="${INK}" stroke-width="2.5"/><path d="M4 -14 H16" stroke="${RED}" stroke-width="3"/><path d="M14 -19 L21 -14 L14 -9Z" fill="${RED}"/>`})();
const IC_ECH=`<g transform="rotate(-12)"><rect x="-52" y="-4" width="104" height="24" rx="3" fill="#fff3bf" stroke="#e67700" stroke-width="2"/>${Array.from({length:21},(_,i)=>`<path d="M${-48+i*4.8} -4 V${i%5?2:7}" stroke="#7c4a00" stroke-width="1.4"/>`).join('')}</g><rect x="-30" y="-40" width="60" height="26" rx="6" fill="${BLU}"/><text y="-21" text-anchor="middle" font-size="17" font-weight="900" fill="#fff" font-family="Nunito,sans-serif">1:50</text>`;
const IC_COTE=`<rect x="-40" y="-30" width="80" height="34" fill="#e7f5ff" stroke="${INK}" stroke-width="3.5"/><path d="M-40 8 V30 M40 8 V30 M-36 24 H36" stroke="${INK}" stroke-width="1.6"/><path d="M-40 24 L-31 20 L-31 28Z M40 24 L31 20 L31 28Z" fill="${INK}"/><text y="19" text-anchor="middle" font-size="14" font-weight="900" fill="${INK}" font-family="Nunito,sans-serif">80</text>`;
const IC_ERR=`<rect x="-50" y="-36" width="78" height="66" rx="4" fill="#fff" stroke="${BLU}" stroke-width="2"/><rect x="-40" y="-26" width="40" height="18" fill="none" stroke="${INK}" stroke-width="2.5"/><rect x="-40" y="0" width="40" height="18" fill="none" stroke="${INK}" stroke-width="2.5"/><circle cx="18" cy="6" r="20" fill="#fff" fill-opacity=".6" stroke="#495057" stroke-width="6"/><path d="M32 20 L50 38" stroke="#495057" stroke-width="9" stroke-linecap="round"/><text x="18" y="13" text-anchor="middle" font-size="20" font-weight="900" fill="${RED}" font-family="Nunito,sans-serif">!</text>`;
const IC_FINAL=`<rect x="-44" y="-18" width="88" height="54" rx="6" fill="#8a5a2b" stroke="#4a2a0e" stroke-width="3"/><path d="M-44 -18 Q0 -48 44 -18Z" fill="#a9733c" stroke="#4a2a0e" stroke-width="3"/><rect x="-44" y="-4" width="88" height="7" fill="#ffd43b"/><rect x="-9" y="-8" width="18" height="20" rx="3" fill="#ffd43b" stroke="#4a2a0e" stroke-width="2"/><g transform="rotate(-14 30 -30)"><rect x="12" y="-44" width="40" height="28" fill="#1c6ea4" stroke="#fff" stroke-width="2"/><path d="M18 -36 H46 M18 -28 H38" stroke="#fff" stroke-width="2"/></g>`;
const IC_INTRO=`<rect x="-50" y="-30" width="96" height="64" fill="#1c6ea4"/><path d="M-50 -30 a8 8 0 0 0 0 16 a8 8 0 0 1 0 16 a8 8 0 0 0 0 16 a8 8 0 0 1 0 16" fill="none" stroke="#14507a" stroke-width="3"/><g stroke="#d0ebff" stroke-width="1" opacity=".5">${[-38,-26,-14,-2,10,22,34].map(x=>`<path d="M${x} -30 V34"/>`).join('')}${[-18,-6,6,18,30].map(y=>`<path d="M-50 ${y} H46"/>`).join('')}</g><rect x="-34" y="-16" width="36" height="24" fill="none" stroke="#fff" stroke-width="2.5"/><circle cx="-16" cy="-4" r="6" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 2"/><path d="M12 -16 H38 V20 H12Z" fill="none" stroke="#fff" stroke-width="2.5"/><path d="M-34 22 H2" stroke="#fff" stroke-width="1.5"/>`;

/* ================= Épreuve 1 : les types de traits ================= */
function traits(api){
  const PENS=[{k:'fort',n:'Trait continu fort',u:'arêtes et contours <b>visibles</b>'},{k:'inter',n:'Trait interrompu fin',u:'arêtes <b>cachées</b>'},{k:'mixte',n:'Trait mixte fin',u:'<b>axes</b> (le milieu d\'un trou)'},{k:'fin',n:'Trait continu fin',u:'lignes de <b>cote</b>'}];
  const L=[{id:'contour',sol:'fort'},{id:'cache',sol:'inter'},{id:'axe',sol:'mixte'},{id:'cote',sol:'fin'}];
  const WHY={contour:'Le contour de la pièce, on le voit très bien quand on la regarde de face : c\'est une arête visible. Elle doit être la plus marquée du plan.',
    cache:'Les deux lignes du trou sont à l\'intérieur de la pièce : quand on la regarde de face, on ne voit pas le trou ! Regarde la petite perspective : ces arêtes sont cachées.',
    axe:'La ligne qui dépasse au milieu du trou n\'est pas un bord de la pièce : elle montre le milieu du trou. C\'est un axe.',
    cote:'La ligne avec deux flèches et un nombre ne fait pas partie de la pièce : elle sert à donner sa mesure. C\'est une ligne de cote.'};
  const ch={},lock={};let pen=null;
  const hit=`stroke="#000" stroke-opacity="0" stroke-width="18" fill="none" pointer-events="stroke"`;
  api.box.innerHTML=`<div class="dt-paper"><svg class="dt-svg" viewBox="0 0 600 300" role="img" aria-label="Vue de face d'une pièce percée, à repasser au crayon">
   <text x="200" y="40" text-anchor="middle" class="dt-t">VUE DE FACE</text>
   <g class="dt-ln" data-l="contour"><rect class="v" x="60" y="80" width="280" height="110" fill="none"/><rect x="60" y="80" width="280" height="110" ${hit}/></g>
   <g class="dt-ln" data-l="cache"><path class="v" d="M170 80 V190 M230 80 V190" fill="none"/><path d="M170 80 V190 M230 80 V190" ${hit}/></g>
   <g class="dt-ln" data-l="cote"><path class="v" d="M60 197 V252 M340 197 V252 M70 244 H330" fill="none"/><path class="ah" d="M60 244 L72 239 L72 249Z M340 244 L328 239 L328 249Z"/><text class="tv" x="200" y="236" text-anchor="middle" font-size="18" font-weight="800">140</text><path d="M60 200 V252 M340 200 V252 M60 244 H340" ${hit}/></g>
   <g class="dt-ln" data-l="axe"><path class="v" d="M200 62 V208" fill="none"/><path d="M200 62 V208" ${hit}/></g>
   <text x="490" y="40" text-anchor="middle" class="dt-t">PERSPECTIVE</text>
   <g transform="translate(0 0)">
    <path d="M405 135 L545 135 L569.7 110.3 L429.7 110.3Z" fill="#f1f9ff" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <path d="M545 135 L569.7 110.3 L569.7 165.3 L545 190Z" fill="#74c0fc" stroke="${INK}" stroke-width="2.5" stroke-linejoin="round"/>
    <rect x="405" y="135" width="140" height="55" fill="#a5d8ff" stroke="${INK}" stroke-width="2.5"/>
    <ellipse cx="487.35" cy="122.65" rx="15" ry="7" fill="#495057" stroke="${INK}" stroke-width="2"/>
    <path d="M472.35 124 V177.65 M502.35 124 V177.65" stroke="${RED}" stroke-width="2" stroke-dasharray="5 4"/>
    <text x="512" y="98" font-size="13" font-weight="800" fill="${RED}">trou</text><path d="M510 100 L495 116" stroke="${RED}" stroke-width="1.5"/>
    <path d="M475 245 V212" stroke="${GRN}" stroke-width="3"/><path d="M468 216 L475 204 L482 216Z" fill="${GRN}"/><text x="475" y="262" text-anchor="middle" font-size="12" font-weight="800" fill="${GRN}">on regarde de face</text>
   </g>
  </svg></div>
  <p class="dt-lab">1. Choisis un crayon :</p>
  <div class="dt-pens">${PENS.map(p=>`<button class="dt-pen" data-k="${p.k}"><svg viewBox="0 0 100 14" aria-hidden="true"><path d="M3 7 H97" ${ln(p.k)}/></svg><span><b>${p.n}</b><small>pour les ${p.u}</small></span></button>`).join('')}</div>
  <p class="dt-lab">2. Clique sur une ligne grise du plan pour la repasser avec ce crayon.</p>
  <div class="row" style="justify-content:center;margin-top:8px"><button class="btn" id="dtChk" disabled>Vérifier le plan</button></div>`;
  const paint=id=>{const g=api.$(`[data-l="${id}"]`),k=ch[id],col=lock[id]?GRN:INK;
    g.querySelectorAll('.v').forEach(e=>{if(k){e.setAttribute('stroke',col);e.setAttribute('stroke-width',STY[k].w);e.setAttribute('stroke-dasharray',STY[k].d)}else{e.setAttribute('stroke',PALE);e.setAttribute('stroke-width','2');e.setAttribute('stroke-dasharray','2 6')}});
    g.querySelectorAll('.ah,.tv').forEach(e=>e.setAttribute('fill',k?col:PALE));g.classList.toggle('done',!!lock[id])};
  const ui=()=>{L.forEach(l=>paint(l.id));api.$$('.dt-pen').forEach(b=>b.classList.toggle('on',b.dataset.k===pen));api.$('#dtChk').disabled=L.some(l=>!ch[l.id])};
  ui();
  api.$$('.dt-pen').forEach(b=>b.onclick=()=>{pen=b.dataset.k;api.sfx.click();ui()});
  api.$$('.dt-ln').forEach(g=>g.addEventListener('click',()=>{const id=g.dataset.l;if(lock[id])return;
    if(!pen){api.sfx.ko();api.say('Choisis d\'abord un crayon (un type de trait) sous le plan, puis clique sur la ligne à repasser.','wow');return}
    ch[id]=pen;api.tone(700,.05,'triangle');ui()}));
  api.$('#dtChk').onclick=()=>{const bad=L.filter(l=>ch[l.id]!==l.sol);
    L.forEach(l=>{if(ch[l.id]===l.sol)lock[l.id]=true});
    if(!bad.length){ui();api.win();return}
    bad.forEach(l=>{ch[l.id]=null});ui();api.shake(api.$('.dt-paper'));
    api.fail(WHY[bad[0].id]+(bad.length>1?` (Il reste ${bad.length} lignes à corriger.)`:'')+' Quel crayon faut-il ?')};
}

/* ================= Épreuve 2 : les vues ================= */
function vues(api){
  const I=iso(30),P=(x,y,z)=>I.P(x,y,z).split(' ').map(Number);
  const arrow=(a,b,col,txt,dx,dy)=>{const A=P(...a),B=P(...b),ang=Math.atan2(B[1]-A[1],B[0]-A[0]),h=10,
    q=(u,v)=>fx(B[0]+Math.cos(ang)*u-Math.sin(ang)*v)+' '+fx(B[1]+Math.sin(ang)*u+Math.cos(ang)*v);
    return `<path d="M${fx(A[0])} ${fx(A[1])}L${q(-h,0)}" stroke="${col}" stroke-width="4" stroke-linecap="round"/><path d="M${q(0,0)}L${q(-h*1.4,h*.8)}L${q(-h*1.4,-h*.8)}Z" fill="${col}"/><text x="${fx(A[0]+dx)}" y="${fx(A[1]+dy)}" text-anchor="middle" font-size="15" font-weight="900" fill="${col}">${txt}</text>`};
  const CARDS=[{v:'dessus',g:VIEW.dessus()},{v:'gauche',g:VIEW.gauche()},{v:'miroir',g:mirror(VIEW.dessus())},{v:'droite',g:VIEW.droite()}];
  const order=api.shuffle(CARDS.map((_,i)=>i));const LET='ABCD';
  api.box.innerHTML=`<div class="dt-two">
   <div class="dt-paper"><p class="dt-cap">L'objet de Mamie Ada (perspective)</p><svg class="dt-svg" viewBox="-132 -224 264 266" role="img" aria-label="Objet en forme d'escalier dessiné en perspective">${I.svg}
    ${arrow([1.5,-2.4,.5],[1.5,-.25,.5],RED,'FACE',-10,20)}${arrow([-2.4,1.5,.5],[-.25,1.5,.5],GRN,'GAUCHE',10,20)}${arrow([1.5,1.5,5],[1.5,1.5,3.3],'#1971c2','DESSUS',0,-10)}</svg></div>
   <div class="dt-paper"><p class="dt-cap">Le plan à compléter</p>
    <div class="dt-lay">
     <div class="dt-slot drop" data-s="L"><span>?</span></div>
     <div class="dt-card dt-fix">${viewSVG(VIEW.face(),30)}<b>Vue de face</b></div>
     <div class="dt-slot drop" data-s="R"><span>?</span></div>
     <div></div><div class="dt-slot drop" data-s="B"><span>?</span></div><div></div>
    </div></div></div>
  <div class="dt-rule"><b>Règle de la méthode européenne :</b> la vue de <b>dessus</b> se dessine <b>SOUS</b> la vue de face. La vue de <b>gauche</b> se dessine à <b>DROITE</b> de la vue de face.</div>
  <div class="pool" id="dtPool">${order.map((i,j)=>`<div class="dt-card" data-v="${CARDS[i].v}">${viewSVG(CARDS[i].g,30)}<b>Dessin ${LET[j]}</b></div>`).join('')}</div>
  <p class="small" style="margin-top:8px;text-align:center">Glisse le bon dessin dans la bonne case (ou clique sur le dessin, puis sur la case). Deux dessins ne servent à rien !</p>`;
  const NAME={dessus:'Vue de dessus',gauche:'Vue de gauche'};const GOOD={dessus:'B',gauche:'R'};let n=0;
  api.$$('#dtPool .dt-card').forEach(c=>api.draggable(c,c.dataset.v));
  api.onDrop((z,v,el)=>{const s=z.dataset&&z.dataset.s;if(!s||!z.classList.contains('drop'))return;
    if(GOOD[v]===s){z.classList.remove('drop');z.classList.add('dt-ok');z.innerHTML=el.querySelector('svg').outerHTML+`<b>${NAME[v]}</b>`;el.remove();api.sfx.good();n++;
      if(n===2)api.win();else api.say(v==='dessus'?'Oui ! Ce qu\'on voit d\'en haut se dessine sous la vue de face. Et la vue de gauche ?':'Oui ! Ce qu\'on voit de la gauche se dessine à droite de la vue de face. Et la vue de dessus ?','happy');return}
    api.shake(el);
    if(v==='dessus')api.fail('C\'est bien la vue de dessus ! Mais elle n\'est pas à la bonne place : en Europe, la vue de dessus se dessine SOUS la vue de face.');
    else if(v==='gauche')api.fail('C\'est bien la vue de gauche ! Mais attention : en Europe, la vue de gauche se dessine à DROITE de la vue de face.');
    else if(v==='miroir')api.fail('Ce dessin ressemble à la vue de dessus, mais il est retourné comme dans un miroir. Regarde la perspective : vu d\'en haut, de quel côté se trouvent les marches ?');
    else api.fail('Ce dessin ne montre pas l\'objet vu de la gauche. De la gauche, on voit les marches de l\'escalier (donc des lignes à l\'intérieur), et la marche la plus haute est tout au fond.')});
}

/* ================= Épreuve 3 : l'échelle ================= */
function echelle(api){
  const U=40,ZONE={x1:50,x2:316,y1:222,y2:272};
  let rx=40,ry=372,sel=null,round=1;
  let ticks='';for(let i=0;i<=120;i++){const x=i*U/10,l=i%10===0?16:i%5===0?11:6;ticks+=`M${fx(x)} 0V${l}`}
  let nums='';for(let c=0;c<=12;c++)nums+=`<text x="${c*U}" y="31" text-anchor="middle" font-size="12" font-weight="800" fill="#7c4a00">${c}</text>`;
  const ARM={A:{w:1.5,x:40},B:{w:3,x:150},C:{w:6,x:330}};
  api.box.innerHTML=`<div class="dt-goal" id="dtGoal"><b>Défi 1 / 2 :</b> Lis l'échelle dans le cartouche. Mesure l'établi avec la règle (tu peux la déplacer), puis calcule sa vraie longueur.</div>
  <div class="dt-paper"><svg class="dt-svg" id="dtS" viewBox="0 0 640 430" role="img" aria-label="Plan de l'atelier à l'échelle, avec une règle graduée">
   <defs><pattern id="dtGrid" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" fill="none" stroke="#d0ebff" stroke-width="1"/></pattern></defs>
   <rect x="30" y="30" width="400" height="240" fill="url(#dtGrid)"/>
   <rect x="26" y="26" width="408" height="248" fill="none" stroke="${INK}" stroke-width="8"/>
   <rect x="330" y="262" width="64" height="16" fill="#fff"/><path d="M330 270 V206 M394 270 A64 64 0 0 0 330 206" fill="none" stroke="${INK}" stroke-width="2"/>
   <rect x="20" y="110" width="16" height="80" fill="#fff" stroke="${INK}" stroke-width="2"/><path d="M28 110 V190" stroke="${INK}" stroke-width="2"/>
   <rect x="70" y="30" width="160" height="48" fill="#ffe8cc" stroke="${INK}" stroke-width="3"/><text x="150" y="60" text-anchor="middle" class="dt-t">Établi</text>
   <g transform="translate(300 150)"><circle r="28" fill="#fff5f5" stroke="${INK}" stroke-width="3"/><path d="M0 -18 L10 8 L0 4 L-10 8Z" fill="${RED}"/><text y="46" text-anchor="middle" class="dt-t">Fusée</text></g>
   <rect x="300" y="40" width="110" height="40" fill="#f8f9fa" stroke="${INK}" stroke-width="2"/><text x="355" y="65" text-anchor="middle" font-size="13" font-weight="800" fill="${INK}">Étagère</text>
   <g id="dtZone" style="display:none"><rect x="${ZONE.x1}" y="${ZONE.y1}" width="${ZONE.x2-ZONE.x1}" height="${ZONE.y2-ZONE.y1-4}" fill="#d3f9d8" fill-opacity=".6" stroke="${GRN}" stroke-width="3" stroke-dasharray="8 6"/><text x="${(ZONE.x1+ZONE.x2)/2}" y="${ZONE.y1+30}" text-anchor="middle" font-size="14" font-weight="900" fill="${GRN}">Place l'armoire ici</text></g>
   <g transform="translate(450 30)" font-size="13" fill="${INK}">
    <rect width="180" height="168" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M0 42H180M0 84H180M0 126H180" stroke="${INK}" stroke-width="1.5"/>
    <text x="8" y="17" font-size="11" fill="#495057">Titre</text><text x="8" y="35" font-weight="900">L'atelier de Mamie Ada</text>
    <rect x="2" y="44" width="176" height="38" fill="#fff3bf"/><text x="8" y="59" font-size="11" fill="#495057">Échelle</text><text x="8" y="77" font-size="18" font-weight="900">1:50</text>
    <text x="8" y="101" font-size="11" fill="#495057">Dessiné par</text><text x="8" y="119" font-weight="900">Mamie Ada</text>
    <text x="8" y="143" font-size="11" fill="#495057">Vue</text><text x="8" y="161" font-weight="900">Plan vu de dessus</text>
   </g>
   <g id="dtTray" style="display:none">${Object.entries(ARM).map(([k,a])=>`<g class="dt-arm" data-a="${k}" transform="translate(${a.x} 318)"><rect width="${a.w*U}" height="32" fill="#e5dbff" stroke="${INK}" stroke-width="3"/><path d="M${a.w*U/2} 0 V32" stroke="${INK}" stroke-width="1.5"/><text x="${a.w*U/2}" y="-7" text-anchor="middle" font-size="16" font-weight="900" fill="${INK}">${k}</text></g>`).join('')}</g>
   <g id="dtRul" class="dt-rul" transform="translate(${rx} ${ry})"><rect x="-16" y="0" width="512" height="44" rx="4" fill="#fff3bf" fill-opacity=".9" stroke="#e67700" stroke-width="2"/><path d="${ticks}" stroke="#7c4a00" stroke-width="1.3"/>${nums}<text x="488" y="40" text-anchor="end" font-size="11" font-weight="800" fill="#7c4a00">cm</text></g>
  </svg></div>
  <p class="small" style="text-align:center;margin:6px 0 0">Attrape la règle jaune pour la déplacer sur le plan. Le bord gradué est en haut de la règle.</p>
  <div id="dtQ" class="dt-q">
   <label class="fld"><span>Sur le plan, l'établi mesure</span><input id="dtA" inputmode="decimal" autocomplete="off" style="width:5em"><span>cm.</span></label>
   <label class="fld"><span>En vrai, l'établi mesure</span><input id="dtB" inputmode="decimal" autocomplete="off" style="width:5em"><span>cm.</span></label>
   <div class="row" style="margin-top:4px"><button class="btn" id="dtOk">Valider</button></div></div>`;
  const svg=api.$('#dtS'),rul=api.$('#dtRul');
  dragSvg(svg,rul,{start:()=>[rx,ry],move:(dx,dy,s)=>{rx=Math.max(-10,Math.min(600,s[0]+dx));ry=Math.max(-10,Math.min(400,s[1]+dy));rul.setAttribute('transform',`translate(${fx(rx)} ${fx(ry)})`)},end:()=>{}});
  const A=api.$('#dtA'),B=api.$('#dtB');
  const chk=()=>{if(round!==1)return;const a=num(A.value),b=num(B.value);
    if(a===null||Math.abs(a-4)>.15){api.shake(A);api.fail('Ta mesure de l\'établi sur le plan n\'est pas juste. Place le 0 de la règle (pas le bout de la règle !) au début de l\'établi, et lis le nombre à l\'autre bout.');return}
    A.classList.add('ok');A.readOnly=true;
    if(b!==null&&Math.abs(b-200)<.01){B.classList.add('ok');B.readOnly=true;round=2;api.good('Exact ! 4 cm sur le plan × 50 = 200 cm en vrai, donc 2 mètres.');setTimeout(()=>{if(api.alive())part2()},2600);return}
    api.shake(B);
    if(b===2){api.say('2 mètres, c\'est juste ! Mais écris ta réponse en centimètres : 1 m = 100 cm.','wow');return}
    if(b!==null&&b<4)api.fail('Attention : à l\'échelle 1:50, l\'objet en vrai est 50 fois PLUS GRAND que sur le dessin, pas plus petit !');
    else if(b===54)api.fail('On n\'ajoute pas 50 ! L\'échelle 1:50 veut dire que chaque centimètre du plan représente 50 cm en vrai.');
    else api.fail('Regarde l\'échelle dans le cartouche : 1:50 veut dire que 1 cm sur le plan représente 50 cm en vrai. Combien représentent tes 4 cm ?')};
  api.$('#dtOk').onclick=chk;[A,B].forEach(i=>i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();chk()}}));
  function part2(){
    api.$('#dtGoal').innerHTML='<b>Défi 2 / 2 :</b> Mamie Ada veut ajouter une armoire de <b>1,5 m</b> de long contre le mur du bas. Mesure les armoires A, B et C avec la règle, puis glisse la bonne sur le plan.';
    api.$('#dtQ').innerHTML='<p class="ok1" style="margin:0">✓ L\'établi mesure 4 cm sur le plan, donc 200 cm en vrai.</p>';
    api.$('#dtZone').style.display='';api.$('#dtTray').style.display='';
    api.say('Défi 2 : quelle armoire mesure 1,5 m en vrai ? Mesure-les sur le plan avec la règle !','ok');
    const MSG={A:'L\'armoire A mesure 1,5 cm sur le plan. En vrai : 1,5 × 50 = 75 cm. C\'est trop petit ! Attention, 1,5 m, c\'est 150 cm.',C:'L\'armoire C mesure 6 cm sur le plan. En vrai : 6 × 50 = 300 cm, donc 3 m. Beaucoup trop grande !'};
    let done=false;
    const home=g=>{const a=ARM[g.dataset.a];g.setAttribute('transform',`translate(${a.x} 318)`)};
    const choose=g=>{if(done)return;const k=g.dataset.a;sel=null;mark();
      if(k==='B'){done=true;g.setAttribute('transform',`translate(${ZONE.x1+20} ${ZONE.y1+4})`);g.classList.add('dt-on');api.$('#dtZone text').textContent='';api.win();return}
      home(g);api.shake(svg);api.fail(MSG[k])};
    const mark=()=>api.$$('.dt-arm').forEach(g=>g.classList.toggle('dt-sel',g===sel));
    api.$$('.dt-arm').forEach(g=>{
      dragSvg(svg,g,{ok:()=>!done,start:()=>{const a=ARM[g.dataset.a];g.parentNode.append(g);return [a.x,318]},
        move:(dx,dy,s)=>g.setAttribute('transform',`translate(${fx(s[0]+dx)} ${fx(s[1]+dy)})`),
        end:(moved,p,s)=>{if(!moved){sel=sel===g?null:g;api.sfx.click();mark();return}
          if(p.x>=ZONE.x1-20&&p.x<=ZONE.x2+20&&p.y>=ZONE.y1-20&&p.y<=ZONE.y2+10)choose(g);else home(g)}})});
    api.$('#dtZone').addEventListener('click',()=>{if(sel)choose(sel)});
  }
}

/* ================= Épreuve 4 : les cotes ================= */
function cotes(api){
  const ar=(x,y,dir)=>{const s=11,w=4.5;return dir==='l'?`M${x} ${y}L${x+s} ${y-w}L${x+s} ${y+w}Z`:dir==='r'?`M${x} ${y}L${x-s} ${y-w}L${x-s} ${y+w}Z`:dir==='u'?`M${x} ${y}L${x-w} ${y+s}L${x+w} ${y+s}Z`:`M${x} ${y}L${x-w} ${y-s}L${x+w} ${y-s}Z`};
  const Z=[{c:'80',x:280,y:303,w:58,h:30},{c:'30',x:180,y:273,w:58,h:30},{c:'40',x:66,y:170,w:30,h:58},{c:'15',x:466,y:220,w:30,h:58}];
  const WHY={'80':'Cette ligne de cote va d\'un bout à l\'autre de la pièce : c\'est la longueur totale, donc la plus grande cote.',
    '40':'Cette ligne de cote mesure toute la hauteur de la pièce, du bas jusqu\'au point le plus haut.',
    '30':'Cette ligne de cote mesure seulement la partie de gauche, celle qui est haute. Compare sa longueur avec les autres lignes de cote !',
    '15':'Cette ligne de cote mesure la hauteur de la partie basse, à droite : c\'est la plus petite cote.'};
  api.box.innerHTML=`<div class="dt-goal" id="dtGoal"><b>Défi 1 / 2 :</b> Une tache d'encre et l'humidité ont effacé les cotes ! Glisse chaque nombre sur la bonne ligne de cote (ou clique sur le nombre, puis sur la case).</div>
  <div class="dt-rule"><b>Règles de la cotation :</b> les cotes sont en <b>millimètres</b> (on n'écrit pas « mm ») · elles donnent la <b>vraie</b> mesure de l'objet · le nombre s'écrit au milieu, au-dessus de la ligne de cote (pour une cote verticale, on le lit depuis la droite).</div>
  <div class="pool" id="dtPool">${api.shuffle(['80','40','30','15']).map(c=>`<div class="chip dt-num" data-c="${c}">${c}</div>`).join('')}</div>
  <div class="dt-paper" style="margin-top:12px"><svg class="dt-svg" viewBox="0 0 560 330" role="img" aria-label="Vue de face d'une pièce en forme de marche, avec ses lignes de cote">
   <text x="280" y="40" text-anchor="middle" class="dt-t">VUE DE FACE (en mm)</text>
   <path d="M120 250 H440 V190 H240 V90 H120Z" fill="#e7f5ff" stroke="${INK}" stroke-width="4.5" stroke-linejoin="miter"/>
   <g stroke="${INK}" stroke-width="1.6" fill="none"><path d="M120 256 V318 M240 256 V288 M440 256 V318 M120 280 H440 M120 310 H440"/><path d="M114 90 H72 M114 250 H72 M80 90 V250"/><path d="M446 190 H488 M446 250 H488 M480 190 V250"/></g>
   <path d="${ar(120,280,'l')}${ar(240,280,'r')}${ar(240,280,'l')}${ar(440,280,'r')}${ar(120,310,'l')}${ar(440,310,'r')}${ar(80,90,'u')}${ar(80,250,'d')}${ar(480,190,'u')}${ar(480,250,'d')}" fill="${INK}"/>
   <path d="M314 264 C306 276 322 292 340 290 C356 294 376 288 370 274 C378 262 360 256 348 260 C334 254 318 258 314 264Z M354 290 q4 8 0 14 q-6 -6 0 -14Z" fill="#1d2a5c"/><text x="342" y="280" text-anchor="middle" font-size="18" font-weight="900" fill="#fff">?</text>
   ${Z.map(z=>`<g class="drop dt-dz" data-c="${z.c}"><rect x="${z.x-z.w/2}" y="${z.y-z.h/2}" width="${z.w}" height="${z.h}" rx="6" fill="#fff" stroke="${BLU}" stroke-width="2.5" stroke-dasharray="5 4"/><text x="${z.x}" y="${z.y+6}" text-anchor="middle" font-size="16" font-weight="900" fill="${PALE}">?</text></g>`).join('')}
  </svg></div>
  <div id="dtQ"></div>`;
  let n=0;
  api.$$('#dtPool .chip').forEach(c=>api.draggable(c,c.dataset.c));
  api.onDrop((z,c,el)=>{const zc=z.dataset&&z.dataset.c;if(!zc||!z.classList.contains('drop'))return;
    if(zc===c){const zz=Z.find(q=>q.c===c),vert=zz.h>zz.w;z.classList.remove('drop');el.remove();
      z.innerHTML=`<text x="${zz.x}" y="${zz.y+6}" text-anchor="middle" font-size="19" font-weight="900" fill="${GRN}" ${vert?`transform="rotate(-90 ${zz.x} ${zz.y})"`:''}>${c}</text>`;api.sfx.good();n++;
      if(n===4)part2();else api.say(['Bien vu !','Exact, continue !','Plus qu\'un !'][n-1],'happy');return}
    api.shake(el);api.fail(`Pas ${c} ici ! ${WHY[zc]}`)});
  function part2(){
    api.$('#dtGoal').innerHTML='<b>Défi 2 / 2 :</b> Il reste la cote cachée sous la tache d\'encre. Tu peux la calculer avec les autres cotes !';
    api.$('#dtQ').innerHTML=`<div class="dt-q"><label class="fld"><span>Sous la tache, la cote vaut</span><input id="dtC" inputmode="decimal" autocomplete="off" style="width:5em"></label><div class="row" style="margin-top:4px"><button class="btn" id="dtOk">Valider</button></div></div>`;
    api.say('Bravo ! Et la cote sous la tache ? Pas besoin de règle : un petit calcul suffit.','wow');
    const C=api.$('#dtC');setTimeout(()=>{if(api.alive())C.focus({preventScroll:true})},100);
    const chk=()=>{const v=num(C.value);if(C.readOnly)return;
      if(v===50){C.classList.add('ok');C.readOnly=true;api.$('svg text[fill="#fff"]').textContent='50';api.win();return}
      api.shake(C);
      if(v===110)api.fail('Impossible : la partie de droite ne peut pas être plus longue que toute la pièce (80) ! Les deux parties du bas, mises bout à bout, font la longueur totale.');
      else api.fail('Regarde les deux lignes de cote du bas : la partie de gauche (30) et la partie cachée, mises bout à bout, font toute la longueur de la pièce (80).')};
    api.$('#dtOk').onclick=chk;C.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();chk()}});
  }
}

/* ================= Épreuve 5 : le jeu des 4 erreurs (hotspot) ================= */
const hitR=(x,y,w,h)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#fff" fill-opacity="0"/>`;
const ERR_SVG=`<svg viewBox="0 0 640 420" role="img" aria-label="Le plan de l'apprenti, avec des erreurs à trouver" font-family="Nunito,sans-serif">
 <rect x="6" y="6" width="628" height="408" fill="#fff"/><rect x="18" y="18" width="604" height="384" fill="none" stroke="${INK}" stroke-width="3"/>
 <text x="40" y="40" font-size="13" font-weight="800" fill="#495057">Plan de Léo, l'apprenti</text>
 <g data-h="dessus">${hitR(70,48,220,112)}<rect x="80" y="54" width="200" height="100" fill="none" ${ln('fort')}/></g>
 <path d="M152 104 H208 M180 76 V132" fill="none" ${ln('mixte')}/>
 <g data-h="trou">${hitR(156,80,48,48)}<circle cx="180" cy="104" r="20" fill="none" ${ln('fort')}/></g>
 <rect x="80" y="190" width="200" height="50" fill="none" ${ln('fort')}/>
 <g data-h="cache">${hitR(152,186,56,40)}<path d="M160 190 V220 H200 V190" fill="none" ${ln('fort')}/></g>
 <g data-h="axeFace">${hitR(172,176,16,64)}<path d="M180 180 V230" fill="none" ${ln('mixte')}/></g>
 <g data-h="gauche">${hitR(316,186,108,58)}<rect x="320" y="190" width="100" height="50" fill="none" ${ln('fort')}/></g>
 <path d="M350 190 V220 H390 V190" fill="none" ${ln('inter')}/>
 <g data-h="axe">${hitR(362,176,16,64)}<path d="M370 180 V230" fill="none" ${ln('fort')}/></g>
 <g data-h="cote">${hitR(74,248,212,34)}<path d="M80 246 V282 M280 246 V282 M80 275 H280" fill="none" ${ln('fin')}/><path d="M80 275 L91 270.5 L91 279.5Z M280 275 L269 270.5 L269 279.5Z" fill="${INK}"/><text x="180" y="268" text-anchor="middle" font-size="16" font-weight="800" fill="${INK}">80</text></g>
 <g data-h="cote2">${hitR(314,248,112,34)}<path d="M320 246 V282 M420 246 V282 M320 275 H420" fill="none" ${ln('fin')}/><path d="M320 275 L331 270.5 L331 279.5Z M420 275 L409 270.5 L409 279.5Z" fill="${INK}"/><text x="370" y="268" text-anchor="middle" font-size="16" font-weight="800" fill="${INK}">40</text></g>
 <g font-size="13" fill="${INK}"><rect x="420" y="300" width="190" height="92" fill="#fff" stroke="${INK}" stroke-width="3"/><path d="M420 323H610M420 346H610M420 369H610" stroke="${INK}" stroke-width="1.5"/>
  <g data-h="titre">${hitR(421,301,188,22)}<text x="428" y="317"><tspan font-weight="800">Titre :</tspan> Support percé</text></g>
  <g data-h="echelle">${hitR(421,324,188,22)}<text x="428" y="340"><tspan font-weight="800">Échelle :</tspan></text></g>
  <text x="428" y="363"><tspan font-weight="800">Dessiné par :</tspan> Léo</text>
  <text x="428" y="386"><tspan font-weight="800">Date :</tspan> 15/09</text></g>
 <g transform="translate(470 70)"><path d="M0 40 L56 40 L76 20 L20 20Z" fill="#f1f9ff" stroke="${INK}" stroke-width="2"/><path d="M56 40 L76 20 L76 34 L56 54Z" fill="#74c0fc" stroke="${INK}" stroke-width="2"/><rect y="40" width="56" height="14" fill="#a5d8ff" stroke="${INK}" stroke-width="2"/><ellipse cx="38" cy="30" rx="8" ry="4" fill="#495057"/><text x="38" y="80" text-anchor="middle" font-size="12" font-weight="800" fill="#495057">la pièce</text><text x="38" y="95" text-anchor="middle" font-size="11" fill="#495057">(trou borgne)</text></g>
</svg>`;

/* ================= Le jeu ================= */
window.GAME={
  id:'fmtt-dessin-technique',
  title:'Le plan de l\'inventeuse',
  duration:'15 min',
  portal:{tab:'fmtt',order:2,topics:'Traits · vues · échelle · cotes · cartouche',
    blurb:'Mamie Ada, la grande inventeuse, a caché sa dernière invention dans un coffre. Avec Graphito le crayon, décode ses plans : traits, vues, échelle et cotes n\'auront plus de secret pour toi !',
    thumb:`<rect x="-54" y="-38" width="108" height="76" rx="4" fill="#1c6ea4"/><g stroke="#d0ebff" stroke-width="1" opacity=".45">${[-42,-30,-18,-6,6,18,30,42].map(x=>`<path d="M${x} -38 V38"/>`).join('')}${[-26,-14,-2,10,22].map(y=>`<path d="M-54 ${y} H54"/>`).join('')}</g><g transform="translate(-14 26)">${iso(11).svg}</g><path d="M20 -24 H46 V2 H20Z M20 8 H46 V30 H20Z" fill="none" stroke="#fff" stroke-width="2.5"/><g transform="translate(40 -10) rotate(35)"><rect x="-4" y="-26" width="8" height="38" fill="#ffd43b"/><path d="M-4 12 L4 12 L0 22Z" fill="#f4d3a1"/><rect x="-4" y="-30" width="8" height="5" fill="#f783ac"/></g>`},
  theme:{acc:'#0b6e99',accd:'#063e57',acc2:'light-dark(#d6f0fb,#0f4a66)'},
  css:`.dt-paper{background:#fff;border-radius:16px;border:3px solid #a5d8ff;padding:8px;box-shadow:0 4px 0 #d0ebff;color:${INK}}
.dt-svg{display:block;width:100%;height:auto;max-height:min(60vh,460px);margin:0 auto;user-select:none;-webkit-user-select:none}
.dt-t{font:900 14px Nunito,sans-serif;fill:${INK};letter-spacing:.04em}
.dt-ln{cursor:pointer}.dt-ln:hover .v{stroke-opacity:.6}.dt-ln.done{cursor:default}
.dt-lab{font-weight:900;margin:14px 0 6px;text-align:center}
.dt-pens{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,190px),1fr));gap:8px}
.dt-pen{display:flex;flex-direction:column;gap:4px;align-items:stretch;text-align:left;border:3px solid var(--line);border-radius:14px;background:#fff;color:${INK};padding:8px 10px;min-height:64px}
.dt-pen svg{width:100%;height:14px}.dt-pen>span>b{display:block;font-size:15px}.dt-pen small{display:block;font-size:13px;font-weight:700;color:#4f5a82}
.dt-pen.on{border-color:var(--acc);box-shadow:0 0 0 4px color-mix(in srgb,var(--acc) 30%,transparent);background:#e7f5ff}
.dt-pen:hover{border-color:var(--acc)}
.dt-two{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,280px),1fr));gap:12px}
.dt-cap{margin:0 0 4px;text-align:center;font-weight:900;font-size:15px}
.dt-lay{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;max-width:420px;margin:0 auto}
.dt-slot,.dt-card{border-radius:12px;min-height:96px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;padding:4px;text-align:center;color:${INK}}
.dt-slot{border:3px dashed #74c0fc;background:#f1f9ff}.dt-slot span{font:800 28px 'Baloo 2',sans-serif;color:#74c0fc}
.dt-slot.dt-ok{border:3px solid ${GRN};background:#ebfbee}
.dt-card{border:3px solid #a5d8ff;background:#fff;width:100%}.dt-card svg{width:100%;max-width:100px;height:auto}.dt-card b{font-size:13px}
.dt-fix{border-color:${INK}}.dt-slot svg{width:100%;max-width:100px;height:auto}.dt-slot b{font-size:13px}
#dtPool .dt-card{width:118px;min-height:0;box-shadow:0 3px 0 #a5d8ff}
.dt-rule{background:#fff9db;color:#4a3a00;border:3px solid #ffe066;border-radius:14px;padding:8px 14px;margin:12px 0;font-size:15px}
.dt-goal{background:#d6f0fb;color:${INK};border-radius:16px;padding:10px 16px;margin:0 0 12px;font-size:18px;border-left:8px solid var(--acc)}
.dt-q{margin-top:14px;display:grid;gap:10px;justify-items:start}
.dt-rul{cursor:grab}.dt-arm{cursor:grab}.dt-arm.dt-sel rect{stroke:#f08c00;stroke-width:5}.dt-arm.dt-on rect{fill:#b2f2bb;stroke:${GRN}}
.dt-dz{cursor:pointer}.dt-dz.hot rect{stroke:#ffd400;stroke-width:5}
.dt-num{font:800 24px 'Baloo 2',sans-serif;min-width:64px;justify-content:center}
@media(max-width:600px){.dt-goal{font-size:16px}#dtPool .dt-card{width:96px}.dt-slot,.dt-card{min-height:76px}}`,
  guide:{name:'Graphito',pitch:1.5,svg:GRAPHITO},
  intro:{kicker:'Message secret',title:'Le coffre de Mamie Ada',icon:IC_INTRO,
    text:'Mamie Ada, la grande inventeuse, est partie en voyage. Elle a caché sa dernière invention dans un coffre… qui ne s\'ouvre qu\'avec un mot secret ! Pour le trouver, il faut savoir lire ses plans. Graphito, son crayon, va t\'apprendre le langage du dessin technique.',
    lines:[['Psst ! Je suis Graphito, le crayon de Mamie Ada, la grande inventeuse.','ok'],['Elle a caché sa dernière invention dans un coffre. Pour l\'ouvrir, il faut savoir lire ses plans !','wow'],['Les plans, c\'est le langage des inventeurs : des traits, des vues, une échelle, des cotes… Écris ton prénom, je vais tout t\'apprendre !','happy']]},
  hub:{title:'L\'atelier de Mamie Ada',text:'Clique sur le plan marqué en jaune pour le décoder.',doneText:'Tous les plans sont décodés ! Il reste à ouvrir le coffre avec le mot secret.',gauge:'Plans décodés',
    firstSay:'C\'est parti, {nom} ! On commence par les traits : sur un plan, chaque trait a un sens.',doneStep:'Ce plan-là est déjà décodé ! Passe au suivant.'},
  steps:[
   {name:'Les traits',title:'Chaque trait a un sens',kind:'f',icon:IC_TRAITS,type:'custom',render:traits,
    mission:'Les lignes du plan sont presque effacées. Repasse chaque ligne grise avec le bon crayon : chaque type de trait a un sens bien précis !',
    say:'Sur un plan, on n\'utilise pas n\'importe quel trait. Gros, fin, en pointillés… chaque trait dit quelque chose. Regarde aussi la petite perspective de la pièce !',
    hint:'Commence par la perspective : le trou se voit-il quand on regarde la pièce de face ? Ce qui est caché ne se dessine pas comme ce qui est visible. Et la ligne avec des flèches et un nombre sert à mesurer.',
    win:'Tu sais lire les traits : continu fort pour ce qu\'on voit, interrompu fin pour ce qui est caché, mixte fin pour les axes, continu fin pour les cotes.',
    sol:`Contour de la pièce : <b>trait continu fort</b> · bords du trou (cachés) : <b>trait interrompu fin</b> · ligne du milieu du trou : <b>trait mixte fin</b> (axe) · ligne avec flèches et « 140 » : <b>trait continu fin</b> (cote).`},
   {name:'Les vues',title:'Face, dessus, gauche',kind:'f',icon:IC_VUES,type:'custom',render:vues,
    mission:'Complète le plan de l\'objet : trouve la vue de dessus et la vue de gauche parmi les 4 dessins, et place-les au bon endroit autour de la vue de face.',
    say:'Un objet en 3D, on le dessine à plat en le regardant de plusieurs côtés : de face, de dessus, de gauche… Ce sont les vues !',
    hint:'Imagine que tu es l\'œil au bout de chaque flèche. D\'en haut, tu vois le dessus de toutes les marches. De la gauche, tu vois les marches de profil, avec le haut de l\'escalier au fond. Et relis bien la règle européenne !',
    win:'Bravo ! En méthode européenne, la vue de dessus se place sous la vue de face, et la vue de gauche à droite de la vue de face.',
    sol:`Vue de dessus (le carré avec les marches en escalier) <b>sous</b> la vue de face · vue de gauche (la marche haute à gauche du dessin) <b>à droite</b> de la vue de face.<br><span class="small">Les deux autres dessins sont des pièges : la vue de dessus retournée comme dans un miroir, et un dessin sans les lignes des marches.</span>`},
   {name:'L\'échelle',title:'Le plan à l\'échelle',kind:'f',icon:IC_ECH,type:'custom',render:echelle,
    mission:'Voici le plan de l\'atelier de Mamie Ada. Avec la règle et l\'échelle du cartouche, trouve la vraie taille de l\'établi, puis choisis la bonne armoire.',
    say:'Un plan est beaucoup plus petit que la réalité. L\'échelle, écrite dans le cartouche, dit combien de fois il est plus petit !',
    hint:'L\'échelle 1:50 veut dire : 1 cm sur le plan = 50 cm en vrai. Pour mesurer, place le 0 de la règle (et pas le bout de la règle) au début de l\'objet. Pour l\'armoire, transforme 1,5 m en centimètres.',
    win:'Tu sais utiliser une échelle ! À l\'échelle 1:50, on multiplie par 50 pour passer du plan à la réalité, et on divise par 50 pour passer de la réalité au plan.',
    sol:`Établi : <b>4 cm</b> sur le plan → 4 × 50 = <b>200 cm</b> en vrai.<br>Armoire de 1,5 m = 150 cm → 150 ÷ 50 = 3 cm sur le plan : <b>armoire B</b> (A = 1,5 cm, C = 6 cm).`},
   {name:'Les cotes',title:'Les cotes effacées',kind:'f',icon:IC_COTE,type:'custom',render:cotes,
    mission:'Les cotes de la pièce ont été effacées. Remets chaque nombre sur la bonne ligne de cote, puis calcule la cote cachée sous la tache d\'encre !',
    say:'Les cotes, ce sont les mesures écrites sur le plan. Grâce à elles, on peut fabriquer l\'objet à la bonne taille, même si le dessin est plus petit !',
    hint:'La plus grande cote mesure toute la longueur, la plus petite mesure la partie la plus basse. Pour la tache : les deux parties du bas, mises bout à bout, font toute la longueur.',
    win:'Les cotes donnent les vraies mesures en millimètres. Et quand une cote manque, on peut souvent la calculer : 80 − 30 = 50 !',
    sol:`Longueur totale : <b>80</b> · hauteur totale : <b>40</b> · partie gauche : <b>30</b> · hauteur de la partie basse : <b>15</b> · cote sous la tache : <b>50</b> (80 − 30).`},
   {name:'Le plan de l\'apprenti',title:'Le jeu des 4 erreurs',kind:'f',icon:IC_ERR,type:'hotspot',
    mission:'Léo, l\'apprenti de Mamie Ada, a dessiné une pièce percée d\'un trou… mais il a fait 4 erreurs ! Clique sur chaque erreur.',
    say:'À toi de jouer au professeur ! Utilise tout ce que tu as appris : les traits, la place des vues, le cartouche…',
    hint:'Vérifie 3 choses : la place de chaque vue (méthode européenne), le type de chaque trait (visible, caché, axe), et les cases du cartouche.',
    win:'Tu as trouvé les 4 erreurs : tu sais lire un plan comme un vrai dessinateur !',
    svg:ERR_SVG,
    below:'<p class="small" style="margin:8px 0 0;text-align:center">Il y a 4 erreurs. Attention : cliquer sur quelque chose de juste ajoute 10 secondes !</p>',
    spots:{
     dessus:{ok:true,name:'La vue de dessus est placée au-dessus de la vue de face',msg:'Erreur trouvée ! La vue de dessus (avec le trou visible) est dessinée AU-DESSUS de la vue de face. En Europe, elle doit être SOUS la vue de face.'},
     cache:{ok:true,name:'Les bords du trou, cachés dans la vue de face, sont en trait continu fort',msg:'Bien vu ! De face, le trou est caché dans la pièce : ses bords doivent être dessinés en trait interrompu fin, pas en trait continu fort.'},
     axe:{ok:true,name:'L\'axe du trou dans la vue de gauche est en trait continu fort',msg:'Exact ! Dans la vue de gauche, l\'axe du trou est dessiné en trait continu fort. Un axe se dessine toujours en trait mixte fin.'},
     echelle:{ok:true,name:'La case « Échelle » du cartouche est vide',msg:'Oui ! La case de l\'échelle est vide. Sans échelle, impossible de savoir si le dessin est plus petit ou plus grand que l\'objet !'},
     trou:{ok:false,msg:'Ce n\'est pas une erreur : vu d\'en haut, le trou est visible, donc on le dessine en trait continu fort.'},
     axeFace:{ok:false,msg:'Ce n\'est pas une erreur : cet axe est bien en trait mixte fin, et il dépasse un peu du trou.'},
     gauche:{ok:false,msg:'Ce n\'est pas une erreur : la vue de gauche est bien placée à DROITE de la vue de face.'},
     cote:{ok:false,msg:'Cette cote est correcte : 80 (en millimètres, sans écrire l\'unité), avec une flèche à chaque bout.'},
     cote2:{ok:false,msg:'Cette cote est correcte : 40 mm, c\'est la profondeur de la pièce, en trait continu fin avec ses deux flèches.'},
     titre:{ok:false,msg:'Le titre est bien rempli dans le cartouche. Cherche ailleurs !'}},
    sol:`Les 4 erreurs : 1) la vue de <b>dessus</b> est placée au-dessus de la vue de face (elle doit être dessous) ; 2) dans la vue de face, les bords du trou caché sont en trait continu fort (il faut un trait interrompu fin) ; 3) dans la vue de gauche, l'axe est en trait continu fort (il faut un trait mixte fin) ; 4) la case <b>Échelle</b> du cartouche est vide.`}
  ],
  final:{word:'PLANS',scramble:'NSLAP',name:'Le coffre de Mamie Ada',title:'Ouvre le coffre de l\'inventeuse',icon:IC_FINAL,
    mission:'Les 5 lettres gagnées sont mélangées. Remets-les dans l\'ordre pour former le mot secret et ouvrir le coffre de Mamie Ada !',
    hint:'C\'est ce que dessinent les architectes et les inventeurs avant de construire… au pluriel !',
    say:'Tu y es presque ! Le coffre a un cadenas à 5 lettres. Pense à ce que tu viens de décoder toute la journée…',
    winSay:'Bravo {nom} ! Le coffre s\'ouvre… Tu sais lire les plans comme Mamie Ada !'},
  diploma:{title:'Diplôme de pro du dessin technique',titleDuo:'Diplôme de pros du dessin technique',seal:'Graphito',for:'pour avoir décodé tous les plans de l\'inventeuse en',
    learned:[{k:'f',t:'Les traits',d:'Continu fort : ce qu\'on voit. Interrompu fin : ce qui est caché. Mixte fin : les axes. Continu fin : les cotes.'},
      {k:'f',t:'Les vues',d:'Méthode européenne : la vue de dessus sous la vue de face, la vue de gauche à droite de la vue de face.'},
      {k:'f',t:'L\'échelle',d:'À l\'échelle 1:50, 1 cm sur le plan = 50 cm en vrai. Elle est écrite dans le cartouche, avec le titre et l\'auteur.'},
      {k:'f',t:'Les cotes',d:'Elles donnent les vraies mesures, en millimètres. Une cote manquante peut se calculer avec les autres.'}],
    foot:'En FMTT, tu dessineras toi-même les plans de tes objets avant de les fabriquer !'}
};
})();
