/* Escape game FMTT : « La foire aux mécanismes » (transmission du mouvement).
   Engrenages (sens, vitesse), poulies et courroie, levier, pignon et crémaillère.
   Guide : Lulu, la mécanicienne de la fête foraine. */
(function(){
'use strict';
const D2R=Math.PI/180;
const fx=n=>String(Math.round(n*100)/100);
const fr=n=>String(Math.round(n*10)/10).replace('.',',');
const tours=n=>fr(n)+(Math.round(n*10)/10>=2?' tours':' tour');
const pt=(r,a)=>fx(r*Math.cos(a))+' '+fx(r*Math.sin(a));
const CW="le sens des aiguilles d'une montre",CCW="le sens inverse des aiguilles d'une montre";
const ORA='#c2410c',BRN='#3b2414',GRN='#2f9e44',RED='#e03131';

/* ---------- Dessins réutilisables ---------- */
/* Roue dentée de z dents, module m, centrée en 0,0 ; une dent est centrée sur l'angle 0. */
function gearD(z,m){const r=m*z/2,ra=r+m,rf=r-1.25*m,p=2*Math.PI/z;let d='';
  for(let i=0;i<z;i++){const c=i*p;d+=(i?'L':'M')+pt(rf,c-.3*p)+'L'+pt(ra,c-.15*p)+'L'+pt(ra,c+.15*p)+'L'+pt(rf,c+.3*p)+'A'+fx(rf)+' '+fx(rf)+' 0 0 1 '+pt(rf,c+.7*p)}
  return d+'Z'}
function gear(z,m,col,sw,mini){sw=sw||2;const r=m*z/2,rf=r-1.25*m,hub=Math.max(Math.min(4,rf*.45),r*.2);
  let s=`<path d="${gearD(z,m)}" fill="${col}" stroke="${BRN}" stroke-width="${sw}" stroke-linejoin="round"/>`;
  if(!mini&&rf>26){s+=`<circle r="${fx(rf-m*1.4)}" fill="none" stroke="${BRN}" stroke-opacity=".3" stroke-width="${sw}"/>`;for(let k=0;k<5;k++)s+=`<path d="M${pt(hub,(k*72+20)*D2R)}L${pt(rf-m*1.4,(k*72+20)*D2R)}" stroke="${BRN}" stroke-opacity=".3" stroke-width="${sw*1.5}"/>`}
  s+=`<circle r="${fx(hub)}" fill="#5c3b1e"/><circle r="${fx(hub*.45)}" fill="#dee2e6"/>`;
  if(!mini)s+=`<circle cx="${fx(rf-Math.max(3,m*.9))}" r="${fx(Math.max(2.2,m*.7))}" fill="#fff" stroke="${BRN}" stroke-width="${sw*.75}"/>`;
  return s}
/* Flèche courbe autour d'un centre : arc de a1 à a2 (degrés), pointe à a2 si dir=1 (sens horaire), à a1 si dir=-1 */
function arcArrow(R,a1,a2,dir,col,w){w=w||5;const A1=a1*D2R,A2=a2*D2R,big=(a2-a1)>180?1:0;
  const a=dir>0?A2:A1,n=[Math.cos(a),Math.sin(a)],t=dir>0?[-n[1],n[0]]:[n[1],-n[0]],P=[R*n[0],R*n[1]],h=w*2.3;
  const q=(u,v)=>fx(P[0]+n[0]*u+t[0]*v)+' '+fx(P[1]+n[1]*u+t[1]*v);
  return `<path d="M${pt(R,A1)}A${R} ${R} 0 ${big} 1 ${pt(R,A2)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/><path d="M${q(0,h)}L${q(h*.75,-h*.2)}L${q(-h*.75,-h*.2)}Z" fill="${col}"/>`}
const mini=(dir,col)=>`<svg viewBox="-14 -14 28 28" width="26" height="26" aria-hidden="true">${arcArrow(8,-210,30,dir,col||'currentColor',3)}</svg>`;
function pulley(r){let s=`<circle r="${r}" fill="#adb5bd" stroke="#495057" stroke-width="3"/><circle r="${fx(r*.66)}" fill="#dee2e6" stroke="#495057" stroke-width="2"/>`;
  for(let k=0;k<3;k++)s+=`<path d="M0 0L${pt(r*.66,k*120*D2R)}" stroke="#495057" stroke-width="${r>20?4:2.5}"/>`;
  return s+`<circle r="${fx(Math.max(3,r*.18))}" fill="#495057"/><circle cx="${fx(r*.82)}" r="${fx(Math.max(2,r*.1))}" fill="${RED}"/>`}
/* Courroie entre deux poulies (c1 tourne dans le sens horaire : le chemin suit le mouvement) */
function beltPath(c1,c2,crossed){const dx=c2.x-c1.x,dy=c2.y-c1.y,d=Math.hypot(dx,dy),b=Math.atan2(dy,dx);
  const P=(c,a)=>fx(c.x+c.r*Math.cos(a))+' '+fx(c.y+c.r*Math.sin(a));
  if(!crossed){const g=Math.acos((c1.r-c2.r)/d),a1=b-g,a2=b+g;
    return `M${P(c1,a1)}L${P(c2,a1)}A${c2.r} ${c2.r} 0 ${2*g>Math.PI?1:0} 1 ${P(c2,a2)}L${P(c1,a2)}A${c1.r} ${c1.r} 0 ${2*g<Math.PI?1:0} 1 ${P(c1,a1)}Z`}
  const g=Math.acos((c1.r+c2.r)/d);
  return `M${P(c1,b-g)}L${P(c2,b-g+Math.PI)}A${c2.r} ${c2.r} 0 1 0 ${P(c2,b+g+Math.PI)}L${P(c1,b+g)}A${c1.r} ${c1.r} 0 1 1 ${P(c1,b-g)}Z`}
const frame=(fn,api)=>new Promise(res=>{let t0=null;const f=t=>{if(!api.alive())return res(false);if(t0===null)t0=t;if(fn(t-t0)===false)return res(true);requestAnimationFrame(f)};requestAnimationFrame(f)});

/* ---------- Le guide : Lulu ---------- */
const LULU=`<svg viewBox="0 0 200 250" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Lulu, la mécanicienne">
<ellipse cx="100" cy="244" rx="54" ry="6" fill="#000" opacity=".12"/>
<rect x="70" y="200" width="24" height="40" rx="8" fill="#1864ab"/><rect x="106" y="200" width="24" height="40" rx="8" fill="#1864ab"/>
<ellipse cx="80" cy="240" rx="17" ry="7" fill="#5c3b1e"/><ellipse cx="120" cy="240" rx="17" ry="7" fill="#5c3b1e"/>
<path d="M60 160 Q36 178 42 202" stroke="#ff922b" stroke-width="16" fill="none" stroke-linecap="round"/><circle cx="42" cy="206" r="10" fill="#f5c99b"/>
<path d="M140 160 Q168 152 170 126" stroke="#ff922b" stroke-width="16" fill="none" stroke-linecap="round"/>
<g transform="translate(172 104) rotate(18)"><rect x="-5" y="-4" width="10" height="44" rx="4" fill="#868e96" stroke="#495057" stroke-width="2"/><path d="M-13 -18 a14 14 0 1 0 26 0 l-7 0 l0 9 l-12 0 l0 -9z" fill="#868e96" stroke="#495057" stroke-width="2"/></g>
<circle cx="170" cy="124" r="10" fill="#f5c99b"/>
<rect x="56" y="140" width="88" height="76" rx="24" fill="#ff922b"/>
<path d="M62 168 H138 V204 a16 16 0 0 1 -16 16 H78 a16 16 0 0 1 -16 -16Z" fill="#1c7ed6"/>
<rect x="74" y="148" width="52" height="30" rx="6" fill="#1c7ed6"/>
<path d="M76 151 L66 140 M124 151 L134 140" stroke="#1c7ed6" stroke-width="7" stroke-linecap="round"/>
<circle cx="81" cy="156" r="3.5" fill="#ffd43b"/><circle cx="119" cy="156" r="3.5" fill="#ffd43b"/>
<rect x="88" y="160" width="24" height="14" rx="3" fill="#1864ab"/>
<circle cx="47" cy="106" r="15" fill="#b5541c"/><circle cx="153" cy="106" r="15" fill="#b5541c"/>
<path d="M40 116 l-6 10 M160 116 l6 10" stroke="#ffd43b" stroke-width="5" stroke-linecap="round"/>
<circle cx="100" cy="98" r="48" fill="#f5c99b"/>
<path d="M54 92 Q58 54 100 52 Q142 54 146 92 Q130 76 100 78 Q70 76 54 92Z" fill="#b5541c"/>
<path d="M56 76 Q60 36 100 34 Q140 36 144 76Z" fill="#e8590c"/>
<path d="M138 72 Q166 66 180 76 Q162 84 140 80Z" fill="#c2410c"/>
<path d="M58 60 H142" stroke="#343a40" stroke-width="5"/>
<circle cx="84" cy="58" r="12" fill="#a5d8ff" stroke="#343a40" stroke-width="4"/><circle cx="116" cy="58" r="12" fill="#a5d8ff" stroke="#343a40" stroke-width="4"/>
<path d="M78 54 l6 -4 M110 54 l6 -4" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>
<ellipse cx="82" cy="99" rx="8" ry="10" fill="#fff"/><ellipse cx="118" cy="99" rx="8" ry="10" fill="#fff"/>
<circle cx="83" cy="101" r="5" fill="${BRN}"/><circle cx="117" cy="101" r="5" fill="${BRN}"/>
<circle cx="85" cy="98" r="1.8" fill="#fff"/><circle cx="119" cy="98" r="1.8" fill="#fff"/>
<path d="M72 85 Q82 80 91 85 M109 85 Q118 80 128 85" stroke="#7c2d12" stroke-width="3" fill="none" stroke-linecap="round"/>
<circle cx="68" cy="116" r="7" fill="#ff8787" opacity=".45"/><circle cx="132" cy="116" r="7" fill="#ff8787" opacity=".45"/>
<ellipse cx="136" cy="104" rx="6" ry="3" fill="#495057" opacity=".5" transform="rotate(-20 136 104)"/>
<path d="M100 104 q4 6 -2 8" stroke="#c98a5a" stroke-width="2.5" fill="none" stroke-linecap="round"/>
<path id="gm" transform="translate(100 124)" d="M-16 -2 Q0 14 16 -2" fill="#7c2d12" stroke="#7c2d12" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"/>
</svg>`;

/* ---------- Icônes (viewBox -60 -45 120 90) ---------- */
const IC_SENS=`<g transform="translate(-20 6)">${gear(14,4,'#ff922b',1.5,true)}${arcArrow(38,-140,-40,1,GRN,4)}</g><g transform="translate(28 6)">${gear(10,4,'#74c0fc',1.5,true)}${arcArrow(31,-140,-40,-1,ORA,4)}</g>`;
const IC_VIT=`<g transform="translate(-22 8)">${gear(20,3,'#ff922b',1.5,true)}</g><g transform="translate(23 8)">${gear(10,3,'#74c0fc',1.5,true)}</g><text x="36" y="-18" text-anchor="middle" font-size="20" font-weight="900" fill="${ORA}" font-family="Nunito,sans-serif">×3</text>`;
const IC_POUL=(()=>{const a={x:-30,y:14,r:14},b={x:28,y:-6,r:24};return `<path d="${beltPath(a,b,true)}" fill="none" stroke="#343a40" stroke-width="4"/><g transform="translate(-30 14)">${pulley(14)}</g><g transform="translate(28 -6)">${pulley(24)}</g>`})();
const IC_LEV=`<rect x="-58" y="32" width="116" height="10" fill="#94d82d"/><path d="M-30 32 L-30 32 L-40 32 L-30 10 L-20 32Z" fill="${ORA}"/><g transform="rotate(10 -30 10)"><rect x="-56" y="4" width="112" height="7" rx="2" fill="#c08446" stroke="#7c4a1e" stroke-width="1.5"/><rect x="-54" y="-18" width="22" height="22" rx="3" fill="#7c4a1e"/><rect x="-54" y="-12" width="22" height="4" fill="#ffd43b"/><path d="M44 -26 V-4" stroke="${RED}" stroke-width="5"/><path d="M36 -8 L44 4 L52 -8Z" fill="${RED}"/></g>`;
const IC_CREM=(()=>{let r='';const p=4*Math.PI;for(let k=-5;k<=5;k++){const x=k*p;r+=`M${fx(x-6)} 26L${fx(x-2.5)} 16L${fx(x+2.5)} 16L${fx(x+6)} 26`}return `<rect x="-58" y="25" width="116" height="10" fill="#868e96"/><path d="M-58 26${r.replace(/^M/,'L')}L58 26" fill="#868e96" stroke="#495057" stroke-width="1.5"/><g transform="translate(-4 -4) rotate(18)">${gear(10,4,'#ff922b',1.5,true)}</g><path d="M28 -10 H50" stroke="${GRN}" stroke-width="5"/><path d="M48 -17 L58 -10 L48 -3Z" fill="${GRN}"/>`})();
const IC_FINAL=`<rect x="-52" y="-30" width="104" height="52" rx="10" fill="#7c2d12" stroke="#ffd43b" stroke-width="4"/>${[-40,-24,-8,8,24,40].map(x=>`<circle cx="${x}" cy="-22" r="4" fill="#ffd43b"/><circle cx="${x}" cy="14" r="4" fill="#ffd43b"/>`).join('')}<text y="3" text-anchor="middle" font-size="18" font-weight="900" fill="#fff" font-family="Nunito,sans-serif">FOIRE</text><path d="M-30 22 V40 M30 22 V40" stroke="#495057" stroke-width="5"/>`;
const IC_INTRO=`<path d="M-46 -10 L0 -40 L46 -10Z" fill="${RED}"/><path d="M-30 -10 L0 -40 L-12 -10Z M12 -10 L0 -40 L30 -10Z" fill="#fff"/><rect x="-46" y="-12" width="92" height="7" rx="3" fill="#ffd43b"/><path d="M-30 -5 V30 M0 -5 V30 M30 -5 V30" stroke="#ced4da" stroke-width="3"/><rect x="-50" y="30" width="100" height="8" rx="3" fill="#7c2d12"/><g fill="#ff922b"><ellipse cx="-30" cy="10" rx="10" ry="6"/><ellipse cx="0" cy="18" rx="10" ry="6"/><ellipse cx="30" cy="8" rx="10" ry="6"/></g><circle cy="-44" r="4" fill="#ffd43b"/>`;

/* ================= Épreuve 1 : le sens de rotation ================= */
function sens(api){
  const m=5,G=[{n:'A',z:24,c:'#ff922b'},{n:'B',z:12,c:'#ffd43b'},{n:'C',z:20,c:'#74c0fc'},{n:'D',z:14,c:'#8ce99a'},{n:'E',z:18,c:'#f783ac'}];
  const PH=[0,-35,35,-35,35],AC=[135,-90,90,-90,90],SOL=[1,-1,1,-1,1];
  G[0].x=95;G[0].y=180;G[0].phi=0;
  for(let i=1;i<5;i++){const d=m*(G[i-1].z+G[i].z)/2,a=PH[i]*D2R;G[i].x=G[i-1].x+d*Math.cos(a);G[i].y=G[i-1].y+d*Math.sin(a);G[i].phi=PH[i]}
  const st=[1,0,0,0,0],lock=[1,0,0,0,0];let base=0,busy=false,show=false;
  api.box.innerHTML=`<div class="mk-sky"><svg class="mk-svg" viewBox="0 48 510 218" role="img" aria-label="Cinq roues dentées A, B, C, D et E qui s'engrènent">
   <text x="95" y="98" text-anchor="middle" class="mk-t">MOTEUR</text><text x="426" y="176" class="mk-t">→ MANÈGE</text>
   ${G.map((g,i)=>`<g class="mk-gw${i?' mk-hit':''}" data-i="${i}" transform="translate(${fx(g.x)} ${fx(g.y)})"><g class="mk-rot">${gear(g.z,m,g.c)}</g><circle r="11" fill="#fff" stroke="${BRN}" stroke-width="2"/><text y="5.5" text-anchor="middle" font-size="15" font-weight="900" fill="${BRN}">${g.n}</text><g class="mk-arr"></g></g>`).join('')}
  </svg></div>
  <div class="mk-ctl">${G.slice(1).map((g,j)=>`<button class="mk-tg" data-i="${j+1}"></button>`).join('')}</div>
  <div class="mk-ctl"><button class="btn" id="mkGo">Lancer le moteur</button></div>
  <p class="small mk-c">Clique sur une roue (ou sur son bouton) pour changer sa flèche : ${mini(1,ORA)} ${CW} · ${mini(-1,ORA)} ${CCW}.</p>`;
  const rots=api.$$('.mk-rot'),arrs=api.$$('.mk-arr'),tgs=api.$$('.mk-tg');
  const draw=()=>{G.forEach((g,i)=>{const R=m*g.z/2+m+12;
     if(!st[i]){arrs[i].innerHTML=`<path d="M${pt(R,(AC[i]-45)*D2R)}A${R} ${R} 0 0 1 ${pt(R,(AC[i]+45)*D2R)}" fill="none" stroke="#adb5bd" stroke-width="4" stroke-dasharray="2 8" stroke-linecap="round"/><g transform="translate(${pt(R+2,AC[i]*D2R)})"><circle r="12" fill="#fff" stroke="#868e96" stroke-width="2.5"/><text y="6" text-anchor="middle" font-size="17" font-weight="900" fill="#495057">?</text></g>`;return}
     const col=lock[i]?GRN:show?(st[i]===SOL[i]?GRN:RED):ORA;arrs[i].innerHTML=arcArrow(R,AC[i]-45,AC[i]+45,st[i],col,5)});
    tgs.forEach(b=>{const i=+b.dataset.i;b.innerHTML=`Roue ${G[i].n} : ${st[i]?mini(st[i],'#fff'):'<b style="font-size:20px">?</b>'}`;b.classList.toggle('on',!!st[i]&&!lock[i]);b.classList.toggle('ok',!!lock[i]);b.disabled=busy||!!lock[i]})};
  const setA=a=>{const th=[a];for(let i=1;i<5;i++){const g=G[i],p=G[i-1];th[i]=g.phi+180-180/g.z+(g.phi-th[i-1])*p.z/g.z}
    rots.forEach((r,i)=>r.setAttribute('transform',`rotate(${fx(th[i])})`))};
  setA(0);draw();
  const tog=i=>{if(busy||lock[i])return;st[i]=st[i]===1?-1:1;api.sfx.click();draw()};
  api.$$('.mk-hit').forEach(e=>e.addEventListener('click',()=>tog(+e.dataset.i)));
  tgs.forEach(b=>b.onclick=()=>tog(+b.dataset.i));
  const run=ms=>frame(e=>{setA(base+60*e/1000);if(ms&&e>=ms){base+=60*e/1000;return false}},api);
  api.$('#mkGo').onclick=async()=>{if(busy)return;
    if(st.some(v=>!v)){api.sfx.ko();api.say('Il manque des flèches ! Clique sur chaque roue pour choisir son sens avant de lancer le moteur.','wow');return}
    busy=true;show=false;draw();api.$('#mkGo').disabled=true;api.tone(98,.6,'sawtooth');api.say('Vrrrr… Regarde bien comment tournent les roues !','wow');
    setTimeout(()=>{if(api.alive()&&busy){show=true;draw()}},1200);
    const ok=await run(3200);if(!ok||!api.alive())return;
    const bad=[1,2,3,4].filter(i=>st[i]!==SOL[i]);
    if(!bad.length){lock.fill(1);busy=false;draw();api.win();run(0);return}
    [1,2,3,4].forEach(i=>{if(st[i]===SOL[i])lock[i]=1});
    const i=bad[0],g=G[i],p=G[i-1];
    api.fail(`La roue ${g.n} ne tourne pas comme ta flèche ! Elle est poussée par la roue ${p.n}, qui tourne dans ${SOL[i-1]>0?CW:CCW}. À l'endroit où elles se touchent, les dents partent du même côté… donc les deux roues tournent en sens contraire.`);
    api.shake(api.$('.mk-sky'));bad.forEach(j=>st[j]=0);show=false;busy=false;api.$('#mkGo').disabled=false;draw()};
}

/* ================= Épreuve 2 : vitesse et nombre de dents ================= */
function vitesse(api){
  const m=4,ZA=30,AX=112,AY=150,OPT=[10,15,20,30,45,60];
  const RD=[{T:1,want:3,ans:10,txt:`<b>Le train fou</b> doit foncer ! Sa roue (la roue menée) doit faire <b>3 tours</b> pendant que la manivelle fait <b>1 tour</b>.`},
            {T:2,want:1,ans:60,txt:`<b>Le manège des tasses</b> doit tourner tout doucement : la roue menée doit faire <b>1 tour</b> pendant que la manivelle fait <b>2 tours</b>.`}];
  let r=0,zb=0,busy=false;
  api.box.innerHTML=`<div class="mk-goal" id="mkGoal"></div>
  <div class="mk-sky"><svg class="mk-svg" viewBox="0 0 440 300" style="max-width:560px" role="img" aria-label="Roue menante de 30 dents avec une manivelle, et la roue menée choisie">
   <g transform="translate(${AX} ${AY})"><g id="mkA">${gear(ZA,m,'#ff922b')}<path d="M0 0 L0 -40" stroke="#5c3b1e" stroke-width="9" stroke-linecap="round"/><circle cy="-40" r="10" fill="${RED}" stroke="#5c3b1e" stroke-width="3"/></g></g>
   <g id="mkB"><text x="${AX+130}" y="${AY+5}" text-anchor="middle" class="mk-t">Choisis une roue menée…</text></g>
  </svg></div>
  <div class="mk-cnt"><span>Roue menante : <b>30 dents</b></span><span>Roue menée : <b id="mkZb">?</b></span></div>
  <div class="mk-cnt"><span>Tours de la manivelle : <b id="mkCa">0 tour</b></span><span>Tours de la roue menée : <b id="mkCb">0 tour</b></span></div>
  <p class="mk-lab mk-c" style="margin:14px 0 6px">Choisis la roue menée :</p>
  <div class="mk-tray">${OPT.map(z=>`<button class="mk-gb" data-z="${z}"><svg viewBox="-33 -33 66 66" aria-hidden="true">${gear(z,1,'#74c0fc',.6,true)}</svg><span>${z} dents</span></button>`).join('')}</div>
  <div class="mk-ctl"><button class="btn" id="mkTurn" disabled>Tourner la manivelle</button></div>`;
  const ca=api.$('#mkCa'),cb=api.$('#mkCb'),turn=api.$('#mkTurn');
  const setAng=a=>{api.$('#mkA').setAttribute('transform',`rotate(${fx(a)})`);const e=api.$('#mkBr');if(e&&zb)e.setAttribute('transform',`rotate(${fx(180-180/zb-a*ZA/zb)})`)};
  const goal=()=>{const R=RD[r];api.$('#mkGoal').innerHTML=`<b>Défi ${r+1} / 2 :</b> ${R.txt}`;turn.textContent=`Tourner la manivelle (${R.T} tour${R.T>1?'s':''})`};
  const ui=()=>{api.$$('.mk-gb').forEach(b=>{b.classList.toggle('on',+b.dataset.z===zb);b.disabled=busy});turn.disabled=busy||!zb};
  const mount=z=>{zb=z;const g=api.$('#mkB');g.setAttribute('transform',`translate(${AX+m*(ZA+z)/2} ${AY})`);
    g.innerHTML=`<g id="mkBr">${gear(z,m,'#74c0fc')}<path d="M0 0 L${fx(m*z/2-1.25*m-1)} 0" stroke="${RED}" stroke-width="4" stroke-linecap="round"/></g>`;
    api.$('#mkZb').textContent=z+' dents';ca.textContent=cb.textContent='0 tour';setAng(0);ui()};
  const reset=()=>{zb=0;const g=api.$('#mkB');g.removeAttribute('transform');g.innerHTML=`<text x="${AX+130}" y="${AY+5}" text-anchor="middle" class="mk-t">Choisis une roue menée…</text>`;api.$('#mkZb').textContent='?';ca.textContent=cb.textContent='0 tour';setAng(0);goal();ui()};
  api.$$('.mk-gb').forEach(b=>b.onclick=()=>{if(busy)return;api.sfx.click();mount(+b.dataset.z)});
  turn.onclick=async()=>{if(busy||!zb)return;busy=true;ui();const R=RD[r],dur=1600*R.T;setAng(0);api.tone(330,.08,'square');
    const ok=await frame(e=>{const k=Math.min(1,e/dur),a=360*R.T*k;setAng(a);ca.textContent=tours(a/360);cb.textContent=tours(a/360*ZA/zb);if(k>=1)return false},api);
    if(!ok||!api.alive())return;
    const got=R.T*ZA/zb;
    if(zb===R.ans){
      if(r===0){api.good('Exactement ! La menante fait passer ses 30 dents, et la petite roue de 10 dents fait un tour toutes les 10 dents : 30 ÷ 10 = 3 tours. Le train fonce !');
        await api.sleep(3200);if(!api.alive())return;r=1;busy=false;reset();api.say('Défi 2 : maintenant, il faut ralentir pour le manège des tasses !','ok');return}
      busy=false;ui();api.$$('.mk-gb').forEach(b=>b.disabled=true);turn.disabled=true;api.win();return}
    if(r===0)api.fail(`Avec ${zb} dents, la roue menée a fait ${tours(got)} pendant que la manivelle faisait 1 tour. Il en faut 3 ! Pour tourner plus vite que la menante, une roue menée doit avoir moins de dents qu'elle.`);
    else api.fail(`Avec ${zb} dents, la roue menée a fait ${tours(got)} pendant les 2 tours de manivelle : trop rapide pour les tasses ! Pour tourner moins vite que la menante, une roue menée doit avoir plus de dents qu'elle.`);
    busy=false;ui()};
  reset();
}

/* ================= Épreuve 3 : poulies et courroie ================= */
function courroie(api){
  const C1={x:120,y:248,r:30},W={x:452,y:138},RW=104,SZ={p:16,m:30,g:54},NM={p:'petite',m:'moyenne',g:'grande'};
  let cross=false,sz='m',busy=false;
  const gond=[0,1,2,3,4,5,6,7].map(k=>`<g class="mk-gd"><path d="M0 0 V8" stroke="#495057" stroke-width="2"/><path d="M-12 8 H12 L9 24 H-9Z" fill="${['#f03e3e','#fab005','#1c7ed6','#37b24d'][k%4]}" stroke="${BRN}" stroke-width="1.5"/></g>`).join('');
  let wh=`<circle r="${RW}" fill="none" stroke="#e8590c" stroke-width="6"/><circle r="${RW-12}" fill="none" stroke="#ffa94d" stroke-width="2.5"/>`;
  for(let k=0;k<8;k++)wh+=`<path d="M0 0 L${pt(RW,k*45*D2R)}" stroke="#ffa94d" stroke-width="3"/><circle cx="${pt(RW,(k*45+22.5)*D2R).split(' ')[0]}" cy="${pt(RW,(k*45+22.5)*D2R).split(' ')[1]}" r="4" fill="#ffd43b"/>`;
  api.box.innerHTML=`<div class="mk-sky"><svg class="mk-svg" viewBox="0 0 600 320" role="img" aria-label="Un moteur relié à la grande roue par une courroie">
   <rect y="296" width="600" height="24" fill="#8ce99a"/>
   <path d="M250 110 V296" stroke="#868e96" stroke-width="6"/>
   <g transform="translate(168 14)"><rect width="164" height="96" rx="12" fill="#fff" stroke="${ORA}" stroke-width="4"/><text x="82" y="22" text-anchor="middle" class="mk-t">PANNEAU DU MANÈGE</text>
    <g transform="translate(40 60)">${arcArrow(20,-210,30,-1,ORA,6)}</g><text x="74" y="56" class="mk-t">Sens</text><text x="74" y="72" class="mk-t">inverse</text><text x="74" y="88" class="mk-t" fill="${RED}">et LENT !</text></g>
   <path d="M${W.x} ${W.y} L392 296 M${W.x} ${W.y} L512 296 M410 250 H494" stroke="#495057" stroke-width="7" stroke-linecap="round"/>
   <g id="mkWh" transform="translate(${W.x} ${W.y})">${wh}</g>${gond}
   <path id="mkB1" fill="none" stroke="#343a40" stroke-width="7" stroke-linejoin="round"/><path id="mkB2" fill="none" stroke="#ffd43b" stroke-width="2.5" stroke-dasharray="9 9"/>
   <g id="mkP2"></g>
   <rect x="58" y="206" width="124" height="86" rx="12" fill="#868e96" stroke="#495057" stroke-width="3"/><text x="96" y="200" text-anchor="middle" class="mk-t">MOTEUR</text>
   <g transform="translate(${C1.x} ${C1.y})">${arcArrow(42,145,215,1,GRN,5)}</g>
   <g id="mkP1">${pulley(C1.r)}</g>
  </svg></div>
  <div class="mk-ctl"><span class="mk-lab">Courroie :</span><button class="mk-tg" data-c="0">Droite</button><button class="mk-tg" data-c="1">Croisée</button></div>
  <div class="mk-ctl"><span class="mk-lab">Poulie de la grande roue :</span><button class="mk-tg" data-s="p">Petite</button><button class="mk-tg" data-s="m">Moyenne</button><button class="mk-tg" data-s="g">Grande</button></div>
  <div class="mk-ctl"><button class="btn" id="mkGo">Démarrer le moteur</button></div>
  <p class="small mk-c">La flèche verte montre le sens du moteur : ${CW}.</p>`;
  const p1=api.$('#mkP1'),p2=api.$('#mkP2'),whe=api.$('#mkWh'),gd=api.$$('.mk-gd'),b1=api.$('#mkB1'),b2=api.$('#mkB2');
  const setA=th1=>{const r2=SZ[sz],th2=(cross?-1:1)*th1*C1.r/r2;
    p1.setAttribute('transform',`translate(${C1.x} ${C1.y}) rotate(${fx(th1)})`);p2.setAttribute('transform',`translate(${W.x} ${W.y}) rotate(${fx(th2)})`);
    whe.setAttribute('transform',`translate(${W.x} ${W.y}) rotate(${fx(th2)})`);
    gd.forEach((g,k)=>{const a=(th2+k*45)*D2R;g.setAttribute('transform',`translate(${fx(W.x+RW*Math.cos(a))} ${fx(W.y+RW*Math.sin(a))})`)});
    b2.style.strokeDashoffset=fx(-th1*D2R*C1.r)};
  const draw=()=>{const c2={x:W.x,y:W.y,r:SZ[sz]};const d=beltPath(C1,c2,cross);b1.setAttribute('d',d);b2.setAttribute('d',d);p2.innerHTML=pulley(SZ[sz]);
    api.$$('[data-c]').forEach(b=>{b.classList.toggle('on',(b.dataset.c==='1')===cross);b.disabled=busy});api.$$('[data-s]').forEach(b=>{b.classList.toggle('on',b.dataset.s===sz);b.disabled=busy});api.$('#mkGo').disabled=busy;setA(0)};
  draw();
  api.$$('[data-c]').forEach(b=>b.onclick=()=>{if(busy)return;cross=b.dataset.c==='1';api.sfx.click();draw()});
  api.$$('[data-s]').forEach(b=>b.onclick=()=>{if(busy)return;sz=b.dataset.s;api.sfx.click();draw()});
  api.$('#mkGo').onclick=async()=>{if(busy)return;busy=true;draw();api.tone(110,.5,'sawtooth');api.say('Le moteur démarre… Observe la grande roue !','wow');
    const ok=await frame(e=>{setA(110*e/1000);if(e>=3400)return false},api);if(!ok||!api.alive())return;
    if(cross&&sz==='g'){api.win();let base=110*3.4;frame(e=>{setA(base+110*e/1000)},api);return}
    const msg=[];
    if(!cross)msg.push('La grande roue tourne dans le même sens que le moteur ! Avec une courroie droite, les deux poulies tournent toujours dans le même sens.');
    if(sz==='p')msg.push('Elle tourne aussi beaucoup trop vite : une petite poulie menée fait plus de tours que la poulie du moteur.');
    if(sz==='m')msg.push('Elle tourne aussi vite que le moteur, car les deux poulies ont la même taille. Ce n\'est pas assez lent !');
    api.fail(msg.join(' '));busy=false;draw()};
}

/* ================= Épreuve 4 : le levier ================= */
const MONKEY=`<g><path d="M14 -8 q22 -6 18 -28 q-2 -10 -10 -8" fill="none" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round"/>
 <ellipse cx="0" cy="-22" rx="17" ry="20" fill="#8a5a2b"/><ellipse cx="0" cy="-18" rx="10" ry="12" fill="#e9c48f"/>
 <circle cx="-19" cy="-58" r="8" fill="#8a5a2b"/><circle cx="19" cy="-58" r="8" fill="#8a5a2b"/><circle cx="-19" cy="-58" r="4" fill="#e9c48f"/><circle cx="19" cy="-58" r="4" fill="#e9c48f"/>
 <circle cx="0" cy="-56" r="19" fill="#8a5a2b"/><ellipse cx="0" cy="-51" rx="13" ry="11" fill="#e9c48f"/>
 <circle cx="-6" cy="-58" r="3" fill="${BRN}"/><circle cx="6" cy="-58" r="3" fill="${BRN}"/><path d="M-6 -47 Q0 -42 6 -47" stroke="${BRN}" stroke-width="2" fill="none" stroke-linecap="round"/>
 <path d="M-14 -30 q-10 10 -4 22 M14 -30 q10 10 4 22" stroke="#8a5a2b" stroke-width="6" fill="none" stroke-linecap="round"/>
 <rect x="-16" y="-94" width="32" height="16" rx="5" fill="#fff" stroke="${BRN}" stroke-width="2"/><text y="-82" text-anchor="middle" font-size="11" font-weight="900" fill="${BRN}">20 kg</text></g>`;
const CHEST=`<g><rect x="-36" y="-56" width="72" height="56" rx="6" fill="#7c4a1e" stroke="#4a2a0e" stroke-width="3"/><rect x="-36" y="-56" width="72" height="16" rx="6" fill="#9c5f2a" stroke="#4a2a0e" stroke-width="3"/><rect x="-36" y="-30" width="72" height="6" fill="#ffd43b"/><rect x="-6" y="-38" width="12" height="14" rx="2" fill="#ffd43b" stroke="#4a2a0e" stroke-width="2"/>
 <rect x="-20" y="-20" width="40" height="16" rx="4" fill="#fff" stroke="#4a2a0e" stroke-width="2"/><text y="-8" text-anchor="middle" font-size="11" font-weight="900" fill="${BRN}">60 kg</text></g>`;
function levier(api){
  const X=u=>60+60*u,PY=187;let a=0,busy=false,ang=0;
  api.box.innerHTML=`<div id="mkPartA"><div class="mk-goal"><b>Défi 1 / 2 :</b> Le coffre pèse <b>60 kg</b>. Pistache ne pèse que <b>20 kg</b>. Où placer le point d'appui pour qu'en s'asseyant au bout de la planche, Pistache soulève le coffre ?</div>
  <div class="mk-sky"><svg class="mk-svg" viewBox="0 0 600 292" role="img" aria-label="Une planche avec un coffre à gauche et le singe Pistache à droite">
   <rect y="262" width="600" height="30" fill="#d9a066"/>
   ${[1,2,3,4,5,6,7].map(u=>`<g class="mk-hit mk-nt" data-a="${u}"><path d="M${X(u)} 190 L${X(u)-24} 262 L${X(u)+24} 262Z" fill="#fff" fill-opacity=".35" stroke="#7c4a1e" stroke-width="2" stroke-dasharray="5 4"/><circle cx="${X(u)}" cy="277" r="11" fill="#fff" stroke="#7c4a1e" stroke-width="2"/><text x="${X(u)}" y="282" text-anchor="middle" font-size="14" font-weight="900" fill="${BRN}">${u}</text></g>`).join('')}
   <g id="mkPiv"></g>
   <g id="mkPl"><rect x="20" y="173" width="560" height="14" rx="4" fill="#c08446" stroke="#7c4a1e" stroke-width="2.5"/><g transform="translate(${X(0)} 173)">${CHEST}</g><g transform="translate(${X(8)} 173)">${MONKEY}</g></g>
  </svg></div>
  <div class="mk-ctl"><span class="mk-lab">Point d'appui :</span>${[1,2,3,4,5,6,7].map(u=>`<button class="mk-pos" data-a="${u}">${u}</button>`).join('')}</div>
  <div class="mk-ctl"><button class="btn" id="mkJump" disabled>Pistache s'assied au bout !</button></div></div>
  <div id="mkPartB"></div>`;
  const pl=api.$('#mkPl');
  const setP=v=>{ang=v;pl.setAttribute('transform',a?`rotate(${fx(v)} ${X(a)} ${PY})`:'')};
  const ui=()=>{api.$$('.mk-pos').forEach(b=>{b.classList.toggle('on',+b.dataset.a===a);b.disabled=busy});api.$('#mkJump').disabled=busy||!a;
    api.$('#mkPiv').innerHTML=a?`<path d="M${X(a)} ${PY} L${X(a)-26} 262 L${X(a)+26} 262Z" fill="${ORA}" stroke="#7c2d12" stroke-width="3" stroke-linejoin="round"/>`:''};
  const pick=u=>{if(busy)return;a=u;api.sfx.click();setP(0);ui()};
  api.$$('.mk-nt').forEach(g=>g.addEventListener('click',()=>pick(+g.dataset.a)));
  api.$$('.mk-pos').forEach(b=>b.onclick=()=>pick(+b.dataset.a));
  ui();
  const tilt=async to=>{const from=ang;await frame(e=>{const k=Math.min(1,e/650);setP(from+(to-from)*(1-Math.pow(1-k,3)));if(k>=1)return false},api)};
  api.$('#mkJump').onclick=async()=>{if(busy||!a)return;busy=true;ui();api.tone(520,.1,'triangle');
    const mc=60*a,mp=20*(8-a);
    if(mp>mc){await tilt(8);if(!api.alive())return;api.sfx.good();
      api.say('Hop ! Le coffre se soulève ! Le point d\'appui est tout près du coffre : Pistache, 3 fois plus léger, arrive à le soulever.','happy');
      await api.sleep(3600);if(!api.alive())return;partB();return}
    if(mp===mc){await frame(e=>{setP(3*Math.sin(e/90)*Math.max(0,1-e/1600));if(e>=1600)return false},api);if(!api.alive())return;setP(0);
      api.fail('Presque ! La planche reste en équilibre : elle ne bascule d\'aucun côté. Le coffre est 3 fois plus lourd que Pistache, et Pistache est seulement 3 fois plus loin du point d\'appui. Il faut encore rapprocher le point d\'appui du coffre.')}
    else{await tilt(-8);if(!api.alive())return;
      api.fail(a===4?'Pistache s\'envole et le coffre ne bouge pas ! Au milieu, il faudrait être aussi lourd que le coffre pour le soulever. Pour soulever lourd avec peu de force, le point d\'appui doit être plus près de la charge.':'Pistache s\'envole et le coffre ne bouge pas ! Le point d\'appui est trop loin du coffre. Plus le point d\'appui est près de la charge, moins il faut de force pour la soulever.');
      await api.sleep(1200);if(!api.alive())return;await tilt(0)}
    busy=false;ui()};
  function partB(){
    api.$('#mkPartA').innerHTML=`<p class="ok1" style="margin:0 0 10px">✓ Défi 1 réussi : le coffre est soulevé !</p>`;
    api.$('#mkPartB').innerHTML=`<div class="mk-goal"><b>Défi 2 / 2 :</b> La brouette de la foire est aussi un levier ! Glisse chaque étiquette au bon endroit sur la brouette (ou clique sur l'étiquette, puis sur le rond).</div>
    <div class="pool" id="mkPool">${api.shuffle([['appui','Point d\'appui'],['charge','Charge'],['effort','Effort']]).map(([k,t])=>`<div class="chip" data-k="${k}">${t}</div>`).join('')}</div>
    <div class="mk-sky" style="margin-top:12px"><svg class="mk-svg" viewBox="0 0 540 262" role="img" aria-label="Une brouette chargée de sacs">
     <rect y="236" width="540" height="26" fill="#d9a066"/>
     <path d="M100 204 L505 140" stroke="#5c3b1e" stroke-width="10" stroke-linecap="round"/><rect x="470" y="130" width="44" height="16" rx="7" fill="${RED}" transform="rotate(-9 492 138)"/>
     <path d="M372 170 L392 236" stroke="#5c3b1e" stroke-width="9" stroke-linecap="round"/>
     <g fill="#c9a26b" stroke="#7c4a1e" stroke-width="2.5"><path d="M150 96 q8 -34 40 -30 q32 -4 34 30Z"/><path d="M212 96 q6 -40 42 -36 q36 -2 38 36Z"/><path d="M282 96 q8 -30 36 -26 q28 -2 30 26Z"/></g>
     <path d="M120 92 L380 92 L332 182 L166 182Z" fill="#2f9e44" stroke="#1b5e20" stroke-width="4" stroke-linejoin="round"/>
     <path d="M100 204 L170 176" stroke="#5c3b1e" stroke-width="8"/>
     <circle cx="100" cy="204" r="32" fill="#343a40"/><circle cx="100" cy="204" r="18" fill="#adb5bd"/><circle cx="100" cy="204" r="6" fill="#495057"/>
     <g class="drop mk-dz" data-z="appui"><circle cx="100" cy="204" r="36" fill="#fff" fill-opacity=".25" stroke="${ORA}" stroke-width="4" stroke-dasharray="8 6"/><text x="100" y="212" text-anchor="middle" font-size="24" font-weight="900" fill="#fff" stroke="${BRN}" stroke-width="1">?</text></g>
     <g class="drop mk-dz" data-z="charge"><circle cx="252" cy="130" r="38" fill="#fff" fill-opacity=".25" stroke="${ORA}" stroke-width="4" stroke-dasharray="8 6"/><text x="252" y="138" text-anchor="middle" font-size="24" font-weight="900" fill="#fff" stroke="${BRN}" stroke-width="1">?</text></g>
     <g class="drop mk-dz" data-z="effort"><circle cx="492" cy="138" r="34" fill="#fff" fill-opacity=".25" stroke="${ORA}" stroke-width="4" stroke-dasharray="8 6"/><text x="492" y="146" text-anchor="middle" font-size="24" font-weight="900" fill="#fff" stroke="${BRN}" stroke-width="1">?</text></g>
    </svg></div>`;
    api.say('Bravo ! Dernier défi : une brouette, c\'est aussi un levier. Où sont le point d\'appui, la charge et l\'effort ?','happy');
    const LBL={appui:'Point d\'appui',charge:'Charge',effort:'Effort'};
    const WHY={appui:'Non ! La roue touche le sol, et c\'est autour d\'elle que la brouette bascule quand on la soulève : c\'est le point d\'appui.',
      charge:'Non ! Dans la benne, il y a les sacs lourds que l\'on veut soulever : c\'est la charge.',
      effort:'Non ! Aux poignées, ce sont tes mains qui soulèvent la brouette : c\'est l\'effort (la force que tu fais).'};
    const EXTRA={appui:'',charge:`<path d="M0 30 V54" stroke="${RED}" stroke-width="5"/><path d="M-8 50 L0 62 L8 50Z" fill="${RED}"/>`,effort:`<path d="M0 -30 V-56" stroke="${GRN}" stroke-width="5"/><path d="M-8 -52 L0 -64 L8 -52Z" fill="${GRN}"/>`};
    let n=0;
    api.$$('#mkPool .chip').forEach(c=>api.draggable(c,c.dataset.k));
    api.onDrop((z,k,el)=>{const zz=z.dataset&&z.dataset.z;if(!zz||!z.classList.contains('drop'))return;
      if(zz===k){z.classList.remove('drop');const c=z.querySelector('circle'),cx=Math.min(+c.getAttribute('cx'),474),cy=+c.getAttribute('cy');el.remove();
        z.innerHTML=`<g transform="translate(${cx} ${cy})">${EXTRA[k]}<rect x="-58" y="-15" width="116" height="30" rx="10" fill="${GRN}" stroke="#fff" stroke-width="3"/><text y="6" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">${LBL[k]}</text></g>`;
        api.sfx.good();n++;if(n===3)api.win();else api.say(['Exact !','Bien vu, continue !'][n-1],'happy')}
      else{api.shake(el);api.fail(WHY[zz])}});
  }
}

/* ================= Épreuve 5 : pignon et crémaillère ================= */
function cremaillere(api){
  const m=6,Z=8,r=24,p=Math.PI*m,X0=80,XS=X0+24*p,XMIN=70,XMAX=566;
  let dir=0,n=0,busy=false,xc=X0;
  let rack='';for(let k=0;;k++){const c=X0-2*p+p/2+k*p;if(c>636)break;if(c<6)continue;const tw=p/4-m*.364,rw=p/4+1.25*m*.364;rack+=`M${fx(c-rw)} 7.5L${fx(c-tw)} -6L${fx(c+tw)} -6L${fx(c+rw)} 7.5Z`}
  let ticks='';for(let k=-1;k<=29;k++){const x=X0+k*p;if(x<8||x>632)continue;ticks+=`<path d="M${fx(x)} 20 V${k%4===0?30:25}" stroke="#495057" stroke-width="2"/>`;if(k>=0&&k%4===0)ticks+=`<text x="${fx(x)}" y="44" text-anchor="middle" font-size="13" font-weight="900" fill="${k===24?RED:BRN}">${k}</text>`}
  const wheel=`<circle r="10" fill="#343a40"/><circle r="6" fill="#adb5bd"/><path d="M-6 0 H6 M0 -6 V6" stroke="#495057" stroke-width="2"/>`;
  api.box.innerHTML=`<div class="mk-sky" style="background:linear-gradient(#d0ebff,#fff4e6)"><svg class="mk-svg" viewBox="0 0 660 330" role="img" aria-label="Un petit train à crémaillère qui monte vers la gare">
   <path d="M0 250 L120 150 L210 210 L330 70 L450 170 L540 40 L660 140 V330 H0Z" fill="#b2f2bb" opacity=".6"/><path d="M300 104 L330 70 L360 104 L345 96 L330 106 L315 96Z" fill="#fff"/><path d="M515 74 L540 40 L566 76 L552 68 L540 78 L528 68Z" fill="#fff"/>
   <g transform="translate(20 300) rotate(-10)">
    <path d="M-40 20 H700 V120 H-40Z" fill="#a9825a"/>
    <path d="M0 -6 H640" stroke="#adb5bd" stroke-width="3"/>
    <rect x="470" y="-74" width="160" height="68" fill="#ffe8cc" stroke="#d9480f" stroke-width="3"/><path d="M460 -74 L640 -74 L630 -96 L470 -96Z" fill="#d9480f"/><rect x="490" y="-196" width="120" height="30" rx="6" fill="#fff" stroke="#d9480f" stroke-width="3"/><text x="550" y="-176" text-anchor="middle" class="mk-t">GARE DU SOMMET</text><path d="M500 -166 V-96 M600 -166 V-96" stroke="#d9480f" stroke-width="3"/>
    <path d="M${fx(XS)} -40 V18" stroke="${RED}" stroke-width="3" stroke-dasharray="6 4"/><rect x="${fx(XS-26)}" y="-58" width="52" height="18" rx="4" fill="${RED}"/><text x="${fx(XS)}" y="-45" text-anchor="middle" font-size="11" font-weight="900" fill="#fff">ARRÊT</text>
    <rect x="0" y="7" width="640" height="13" fill="#868e96"/><path d="${rack}" fill="#868e96" stroke="#495057" stroke-width="1.5" stroke-linejoin="round"/>
    ${ticks}<text x="${X0-34}" y="44" text-anchor="end" font-size="12" font-weight="800" fill="${BRN}">dents :</text>
    <rect x="-4" y="-34" width="14" height="40" rx="3" fill="${RED}"/><rect x="630" y="-34" width="14" height="40" rx="3" fill="${RED}"/>
    <g id="mkTr">
     <rect x="-56" y="-134" width="112" height="62" rx="9" fill="#e03131" stroke="#862e2e" stroke-width="3"/><rect x="-62" y="-142" width="124" height="12" rx="4" fill="#862e2e"/>
     ${[-38,0,38].map(x=>`<rect x="${x-14}" y="-124" width="28" height="26" rx="4" fill="#d0ebff" stroke="#862e2e" stroke-width="2"/><circle cx="${x}" cy="-104" r="7" fill="#f5c99b"/>`).join('')}
     <rect x="-60" y="-74" width="120" height="16" rx="4" fill="#495057"/><path d="M-46 -58 V-16 M46 -58 V-16 M0 -58 V-24" stroke="#495057" stroke-width="6"/>
     <g class="mk-wl" transform="translate(-46 -16)">${wheel}</g><g class="mk-wl" transform="translate(46 -16)">${wheel}</g>
     <g id="mkPin" transform="translate(0 -24)">${gear(Z,m,'#ff922b')}</g>
    </g>
   </g>
  <g transform="translate(286 58)"><circle r="48" fill="#fff" stroke="#495057" stroke-width="5"/><g transform="scale(1.35)">${gear(Z,m,'#ff922b')}</g><path d="M-34 34 L-52 52" stroke="#495057" stroke-width="9" stroke-linecap="round"/><text x="58" y="-4" class="mk-t">Le pignon</text><text x="58" y="12" class="mk-t">à la loupe</text></g>
  </svg></div>
  <div class="mk-ctl"><span class="mk-lab">Sens du pignon :</span><button class="mk-tg" data-d="1">${mini(1)} Sens des aiguilles d'une montre</button><button class="mk-tg" data-d="-1">${mini(-1)} Sens inverse</button></div>
  <div class="mk-ctl"><span class="mk-lab">Nombre de tours :</span>${[1,2,3,4,5].map(k=>`<button class="mk-pos" data-n="${k}">${k}</button>`).join('')}</div>
  <div class="mk-ctl"><button class="btn" id="mkGo" disabled>Démarrer le train</button></div>`;
  const tr=api.$('#mkTr'),pin=api.$('#mkPin'),wl=api.$$('.mk-wl');
  const place=x=>{xc=x;tr.setAttribute('transform',`translate(${fx(x)} 0)`);pin.setAttribute('transform',`translate(0 -24) rotate(${fx(90+(x-X0)/r/D2R)})`);
    wl.forEach((w,i)=>w.setAttribute('transform',`translate(${i?46:-46} -16) rotate(${fx((x-X0)/10/D2R)})`))};
  const ui=()=>{api.$$('[data-d]').forEach(b=>{b.classList.toggle('on',+b.dataset.d===dir);b.disabled=busy});api.$$('[data-n]').forEach(b=>{b.classList.toggle('on',+b.dataset.n===n);b.disabled=busy});api.$('#mkGo').disabled=busy||!dir||!n};
  place(X0);ui();
  api.$$('[data-d]').forEach(b=>b.onclick=()=>{if(busy)return;dir=+b.dataset.d;api.sfx.click();ui()});
  api.$$('[data-n]').forEach(b=>b.onclick=()=>{if(busy)return;n=+b.dataset.n;api.sfx.click();ui()});
  api.$('#mkGo').onclick=async()=>{if(busy||!dir||!n)return;busy=true;ui();api.tone(392,.1,'triangle');api.tone(523,.12,'triangle',.12);
    const target=X0+dir*n*Z*p,dur=1300*n;let crash=false;
    const ok=await frame(e=>{const k=Math.min(1,e/dur);let x=X0+(target-X0)*k;if(x>XMAX||x<XMIN){x=x>XMAX?XMAX:XMIN;crash=true}place(x);if(crash||k>=1)return false},api);
    if(!ok||!api.alive())return;
    if(crash){api.tone(120,.3,'sawtooth');api.shake(api.$('.mk-sky'))}
    if(dir===1&&n===3){api.win();return}
    if(dir!==1)api.fail('Oups, le train recule et tape dans le butoir ! Le pignon roule sur la crémaillère comme la roue d\'un vélo sur la route : son sens de rotation décide si le train avance ou recule.');
    else if(n<3)api.fail(`Le train s'arrête ${24-8*n} dents avant la gare ! À chaque tour, le pignon de 8 dents avance seulement de 8 dents sur la crémaillère : ${n} tour${n>1?'s':''} = ${8*n} dents.`);
    else api.fail(`Le train dépasse la gare et tape dans le butoir ! ${n} tours × 8 dents = ${8*n} dents, mais la gare est à 24 dents seulement.`);
    await api.sleep(900);if(!api.alive())return;const from=xc;
    await frame(e=>{const k=Math.min(1,e/700);place(from+(X0-from)*k);if(k>=1)return false},api);if(!api.alive())return;
    busy=false;ui()};
}

/* ================= Le jeu ================= */
window.GAME={
  id:'fmtt-mecanismes',
  title:'La foire aux mécanismes',
  duration:'15 min',
  portal:{tab:'fmtt',order:1,topics:'Engrenages · poulies et courroie · levier · crémaillère',
    blurb:'Tous les manèges de la fête foraine sont bloqués ! Aide Lulu la mécanicienne à faire tourner engrenages, courroies, leviers et crémaillère pour tout remettre en marche.',
    thumb:`<g transform="translate(-20 2)">${gear(16,4,'#ff922b',1.5,true)}</g><g transform="translate(30 2)">${gear(10,4,'#74c0fc',1.5,true)}${arcArrow(30,-140,-40,-1,ORA,4)}</g><g transform="translate(-20 2)">${arcArrow(42,100,170,1,GRN,4)}</g>`},
  theme:{acc:'#c2410c',accd:'#7c2d12',acc2:'light-dark(#ffedd5,#6b2c0f)'},
  css:`.mk-sky{background:linear-gradient(#e7f5ff,#fff4e6);border-radius:18px;border:3px solid #ffd8a8;padding:6px;margin:0 auto 6px;max-width:760px}
.mk-svg{display:block;width:100%;height:auto;max-height:min(58vh,440px);margin:0 auto;user-select:none;-webkit-user-select:none}
.mk-t{font:900 13px Nunito,sans-serif;fill:#5c3b1e}
.mk-hit{cursor:pointer}.mk-hit:hover{filter:drop-shadow(0 0 5px #ffd400)}
.mk-ctl{display:flex;flex-wrap:wrap;gap:8px 10px;justify-content:center;align-items:center;margin-top:12px}
.mk-tg,.mk-pos{min-height:48px;padding:6px 14px;border-radius:14px;border:3px solid var(--line);background:var(--card);color:var(--ink);font-weight:900;font-size:16px;display:inline-flex;align-items:center;gap:6px}
.mk-pos{min-width:48px;justify-content:center;font-size:18px}
.mk-tg.on,.mk-pos.on{background:var(--acc);border-color:var(--acc);color:#fff}
.mk-tg.ok{background:#2f9e44;border-color:#2f9e44;color:#fff}
.mk-tg:disabled,.mk-pos:disabled{cursor:default}
.mk-tg:hover:not(:disabled),.mk-pos:hover:not(:disabled),.mk-gb:hover:not(:disabled){border-color:var(--acc)}
.mk-lab{font-weight:900}.mk-c{text-align:center}.mk-c svg,.mk-tg svg{vertical-align:middle;flex:none}
.mk-goal{background:#ffedd5;color:#3b2414;border-radius:16px;padding:10px 16px;margin:0 0 12px;font-size:18px;border-left:8px solid var(--acc)}
.mk-cnt{display:flex;flex-wrap:wrap;gap:8px 16px;justify-content:center;font-weight:800;margin-top:10px}
.mk-cnt span{background:var(--soft);border:2px solid var(--line);border-radius:12px;padding:4px 14px}
.mk-tray{display:flex;flex-wrap:wrap;gap:8px;justify-content:center}
.mk-gb{display:flex;flex-direction:column;align-items:center;gap:2px;width:92px;padding:6px 4px;border-radius:14px;border:3px solid var(--line);background:var(--card);color:var(--ink);font-weight:900;font-size:15px}
.mk-gb svg{width:62px;height:62px;background:#fff;border-radius:50%}
.mk-gb.on{border-color:var(--acc);box-shadow:0 0 0 4px color-mix(in srgb,var(--acc) 30%,transparent)}
.mk-dz{cursor:pointer}.mk-dz.hot circle{stroke:#ffd400;stroke-width:7}
.mk-sol li{margin:2px 0}
@media(max-width:600px){.mk-tg,.mk-pos{font-size:15px;padding:4px 10px;min-height:44px}.mk-pos{min-width:44px}.mk-goal{font-size:16px}}`,
  guide:{name:'Lulu',pitch:1.35,svg:LULU},
  intro:{kicker:'Message urgent',title:'Panne géante à la fête foraine !',icon:IC_INTRO,
    text:'Ce soir, la fête foraine ouvre ses portes… mais tous les manèges sont bloqués ! Aide Lulu, la mécanicienne, à remettre en marche les engrenages, les courroies et les leviers. À chaque réparation, tu gagnes une lettre du mot secret qui rallume la grande enseigne.',
    lines:[['Au secours ! Ce soir, la fête foraine ouvre, et plus rien ne tourne !','sad'],['Je suis Lulu, la mécanicienne de la foire. Mes manèges sont pleins de mécanismes : des roues dentées, des courroies, des leviers…','ok'],['Écris ton prénom et viens m\'aider. À nous deux, on va tout réparer !','happy']]},
  hub:{title:'La fête foraine',text:'Clique sur l\'attraction marquée en jaune pour la réparer.',doneText:'Tous les manèges tournent ! Il reste à rallumer la grande enseigne avec le mot secret.',gauge:'Manèges réparés',
    firstSay:'C\'est parti, {nom} ! On commence par le carrousel. Clique sur la première attraction.',doneStep:'Celle-là tourne déjà ! Passe à l\'attraction suivante.'},
  steps:[
   {name:'Le carrousel',title:'Dans quel sens tournent les roues ?',kind:'f',icon:IC_SENS,type:'custom',render:sens,
    mission:'Le moteur fait tourner la roue A dans le sens des aiguilles d\'une montre. Clique sur les roues B, C, D et E pour choisir leur sens, puis lance le moteur !',
    say:'Ces roues dentées forment un engrenage. Quand une roue tourne, ses dents poussent les dents de sa voisine. Mais dans quel sens tourne la voisine ?',
    hint:'Pose ton doigt à l\'endroit où deux roues se touchent. Si les dents de la première roue partent vers le haut à cet endroit, elles poussent les dents de la voisine vers le haut aussi. Alors, dans quel sens tourne la voisine ?',
    win:'Tu as trouvé la règle : deux roues dentées qui s\'engrènent tournent toujours en sens inverse. Une roue sur deux tourne comme la roue A !',
    sol:`<ul class="mk-sol" style="margin:6px 0 0;padding-left:20px"><li>A : sens des aiguilles d'une montre (donné)</li><li>B : sens inverse</li><li>C : sens des aiguilles d'une montre</li><li>D : sens inverse</li><li>E (manège) : sens des aiguilles d'une montre</li></ul><p class="small" style="margin:6px 0 0">Deux roues qui s'engrènent tournent en sens inverse. L'élève clique sur chaque roue puis sur « Lancer le moteur » : l'animation montre le vrai sens.</p>`},
   {name:'Le train fou',title:'Plus vite ou moins vite ?',kind:'f',icon:IC_VIT,type:'custom',render:vitesse,
    mission:'La manivelle fait tourner la roue menante (30 dents). Choisis la roue menée qui donne la bonne vitesse, puis tourne la manivelle pour tester. Il y a 2 défis !',
    say:'La roue qui entraîne s\'appelle la roue menante. Celle qui est entraînée, c\'est la roue menée. Leur nombre de dents change la vitesse !',
    hint:'À chaque tour de manivelle, la menante fait passer ses 30 dents. Par exemple, une roue menée de 15 dents fait un tour complet chaque fois que 15 dents passent : elle fait donc 30 ÷ 15 = 2 tours. Calcule de la même façon pour les autres roues !',
    win:'Bravo ! Une roue menée plus petite (moins de dents) tourne plus vite que la menante. Une roue menée plus grande (plus de dents) tourne moins vite.',
    sol:`Défi 1 (3 tours pour 1 tour de manivelle) : roue menée de <b>10 dents</b> (30 ÷ 10 = 3).<br>Défi 2 (1 tour pour 2 tours de manivelle) : roue menée de <b>60 dents</b> (2 × 30 ÷ 60 = 1).<br><span class="small">Tours de la menée = tours de la menante × dents de la menante ÷ dents de la menée.</span>`},
   {name:'La grande roue',title:'Poulies et courroie',kind:'f',icon:IC_POUL,type:'custom',render:courroie,
    mission:'Le moteur tourne dans le sens des aiguilles d\'une montre. Le panneau dit que la grande roue doit tourner dans l\'AUTRE sens, et LENTEMENT. Choisis la courroie et la poulie, puis démarre !',
    say:'Ici, pas de dents : une courroie relie deux poulies, un peu comme un gros élastique. Elle transmet le mouvement même quand les roues sont loin l\'une de l\'autre.',
    hint:'Suis la courroie avec ton doigt, depuis le haut de la poulie du moteur : de quel côté arrive-t-elle sur l\'autre poulie ? Et pour la vitesse, c\'est comme les engrenages : plus la poulie menée est grande, plus elle tourne… ?',
    win:'Courroie droite : les deux poulies tournent dans le même sens. Courroie croisée : elles tournent en sens inverse. Et une grande poulie menée tourne moins vite que la petite poulie du moteur : c\'est la démultiplication !',
    sol:`<b>Courroie croisée</b> (pour inverser le sens) et <b>grande poulie</b> (pour ralentir).<br><span class="small">Courroie droite = même sens ; petite poulie = trop rapide ; poulie moyenne = même vitesse que le moteur.</span>`},
   {name:'Le coffre du forain',title:'Le levier',kind:'f',icon:IC_LEV,type:'custom',render:levier,
    mission:'Pistache, le petit singe de la foire, doit soulever le lourd coffre du forain avec une planche. Choisis où placer le point d\'appui, puis découvre le levier caché dans la brouette !',
    say:'Une planche posée sur un point d\'appui, c\'est un levier. Avec un levier, on peut soulever très lourd… si on place bien le point d\'appui !',
    hint:'Sur une balançoire, un enfant léger peut soulever un adulte s\'il est beaucoup plus loin du point d\'appui que lui. Pour la brouette : le point d\'appui, c\'est la partie qui touche le sol et autour de laquelle elle bascule.',
    win:'Un levier a 3 parties : le point d\'appui, la charge et l\'effort. Plus le point d\'appui est près de la charge, moins il faut de force pour la soulever !',
    sol:`Défi 1 : point d'appui en position <b>1</b> (tout près du coffre). En 2, la planche reste en équilibre (60 × 2 = 20 × 6) ; de 3 à 7, Pistache s'envole.<br>Défi 2 : <b>roue</b> = point d'appui · <b>benne avec les sacs</b> = charge · <b>poignées</b> = effort.`},
   {name:'Le train de la montagne',title:'Pignon et crémaillère',kind:'f',icon:IC_CREM,type:'custom',render:cremaillere,
    mission:'Le petit train doit monter jusqu\'à la gare, 24 dents plus loin sur la crémaillère. Compte les dents du pignon orange, puis choisis son sens et son nombre de tours !',
    say:'Ce train a une roue dentée, le pignon, qui s\'accroche dans une barre dentée, la crémaillère. Le pignon tourne… et le train avance tout droit !',
    hint:'À chaque tour complet, le pignon avance d\'autant de dents qu\'il en possède. Et pour le sens : le pignon roule sur la crémaillère comme la roue d\'un vélo qui roule vers la droite.',
    win:'Le pignon et la crémaillère transforment une rotation (le pignon tourne) en translation (le train avance tout droit). Un pignon de 8 dents avance de 8 dents à chaque tour : 3 tours = 24 dents !',
    sol:`Pignon de 8 dents : <b>sens des aiguilles d'une montre</b>, <b>3 tours</b> (3 × 8 = 24 dents).`}
  ],
  final:{word:'DENTS',scramble:'SNDTE',name:'L\'enseigne lumineuse',title:'Rallume la grande enseigne',icon:IC_FINAL,
    mission:'Les 5 lettres gagnées sont mélangées. Remets-les dans l\'ordre pour former le mot secret et rallumer l\'enseigne de la foire !',
    hint:'Les roues des engrenages, le pignon et la crémaillère en ont tous… et toi aussi, dans ta bouche !',
    say:'Tu y es presque ! Le mot secret a 5 lettres. Il parle de ce que les roues dentées ont toutes.',
    winSay:'Bravo {nom} ! L\'enseigne s\'allume : la fête foraine peut ouvrir !'},
  diploma:{title:'Diplôme de pro de la mécanique',titleDuo:'Diplôme de pros de la mécanique',seal:'Lulu',for:'pour avoir remis en marche toute la fête foraine en',
    learned:[{k:'f',t:'Les engrenages',d:'Deux roues dentées qui s\'engrènent tournent en sens inverse. Moins la roue menée a de dents, plus elle tourne vite.'},
      {k:'f',t:'Poulies et courroie',d:'Courroie droite : même sens. Courroie croisée : sens inverse. Une grande poulie menée tourne moins vite.'},
      {k:'f',t:'Le levier',d:'Point d\'appui, charge et effort : plus le point d\'appui est près de la charge, moins on doit forcer.'},
      {k:'f',t:'Pignon et crémaillère',d:'Ils transforment une rotation (le pignon tourne) en translation (mouvement en ligne droite).'}],
    foot:'En FMTT, tu construiras toi-même des objets qui transmettent le mouvement !'}
};
/* =====================================================================
   VERSION SOIGNÉE : cinématiques, décor et nouveau style.
   Lecteur : cine/cine.js (window.CINE). Scène 960 × 540, contenu important entre y = 80 et y = 460.
   Règle : une animation CSS remplace l'attribut transform du même élément,
   donc toujours <g transform="…"><g class="pop">…</g></g>.
   Les cinématiques posent le défi de l'épreuve sans en donner la réponse.
   ===================================================================== */
const CN=window.CINE;
if(CN){
const G=window.GAME,{r1,SVG0,nest,glow,blur,tag}=CN.h;
const MOUTHS={happy:'M-16 -2 Q0 14 16 -2',wow:'M-7 2 a7 6 0 1 0 14 0 a7 6 0 1 0 -14 0',sad:'M-14 6 Q0 -4 14 6',ok:'M-12 2 H12'};
const LU=(m='happy')=>LULU.replace(/<path id="gm"([^>]*?) d="[^"]*"/,(a,b)=>`<path${b} d="${MOUTHS[m]}"`);
const W=(x,y,cls,st,inner)=>`<g transform="translate(${x} ${y})"><g class="${cls}" style="${st}">${inner}</g></g>`;
const TXT=(x,y,s,size,fill,extra='')=>`<text x="${x}" y="${y}" font-family="Nunito,sans-serif" font-weight="900" font-size="${size}" fill="${fill}" ${/text-anchor/.test(extra)?'':'text-anchor="middle"'} ${extra}>${s}</text>`;
const confetti=(n,d0)=>{const cols=['#ffd400','#12b886','#e64980','#4dabf7','#ff922b'];let s='';
 for(let i=0;i<n;i++){const x=r1(20+((i*97)%920)),y=r1(-20-((i*53)%120));s+=`<rect x="${x}" y="${y}" width="10" height="16" rx="2" fill="${cols[i%5]}" class="conf" style="--d:${r1(d0+(i%10)*.12)}s;--dd:${r1(2.2+(i%4)*.4)}s;--cr:${(i%2?1:-1)*(360+i*23)}deg"/>`}return s};
const Q=(x,y,d,c='#ffd400')=>W(x,y,'pop',`--d:${d}s`,`<circle r="20" fill="${c}" stroke="#141a33" stroke-width="3"/>${TXT(0,9,'?',26,'#141a33')}`);
/* une roue dentée posée en x, y (décalage d'une demi-dent possible), qui tourne si T est donné */
const GEAR=(x,y,z,m,col,off=0,T=0,rev=false,st='')=>`<g transform="translate(${x} ${y})"><g ${T?`class="spin${rev?' rev':''}" style="--dd:${T}s;${st}"`:''}><g transform="rotate(${off})">${gear(z,m,col,2.5)}</g></g></g>`;

/* guirlandes d'ampoules entre des mâts ; etat : 'on', 'off' ou un temps (elles s'éteignent à ce moment) */
const LIGHTS=(y0,etat,p)=>{let wire='',bulbs='';const X=[-20,240,480,720,980];
 for(let k=0;k<4;k++){const a=X[k],b=X[k+1],s=34;wire+=`M${a} ${y0} Q${(a+b)/2} ${y0+2*s} ${b} ${y0}`;
  for(let i=1;i<8;i++){const t=i/8,x=r1(a+(b-a)*t),y=r1(y0+4*s*t*(1-t));bulbs+=`<circle cx="${x}" cy="${y+5}" r="6"/>`}}
 const on=`<g fill="#ffe066" filter="url(#${p}g)">${bulbs}</g>`;
 return `<path d="${wire}" fill="none" stroke="#141a33" stroke-width="2.5"/><g fill="#5c4a5e">${bulbs}</g>`+(etat==='off'?'':etat==='on'?on:`<g class="out" style="--o:${etat}s">${on}</g>`)};
/* la fête foraine au crépuscule */
const FAIR=(p,o={})=>`<defs>
 <linearGradient id="${p}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1040"/><stop offset=".55" stop-color="#5a2466"/><stop offset="1" stop-color="#d9480f"/></linearGradient>
 <linearGradient id="${p}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a2a2a"/><stop offset="1" stop-color="#22121e"/></linearGradient>
 ${glow(p+'g',5)}${blur(p+'b',10)}</defs>
 <rect width="960" height="540" fill="url(#${p}s)"/>
 <g fill="#fff" opacity=".8">${Array.from({length:28},(_,i)=>`<circle cx="${(i*137)%960}" cy="${50+((i*61)%170)}" r="${i%3?1.4:2.2}"/>`).join('')}</g>
 <circle cx="830" cy="100" r="26" fill="#fff3bf" opacity=".9"/>
 <g fill="#2a1633" opacity=".85"><path d="M0 404 V330 Q60 300 120 330 T240 320 T380 336 T520 318 T680 334 T820 316 T960 330 V404Z"/>
  <path d="M600 404 V300 L660 250 L720 300 V404Z M640 250 L660 226 L680 250Z"/></g>
 ${o.lights===undefined?LIGHTS(54,'on',p):o.lights===false?'':LIGHTS(54,o.lights,p)}
 <rect y="404" width="960" height="136" fill="url(#${p}f)"/><path d="M0 404 H960" stroke="#141a33" stroke-width="5"/>
 <g fill="#ffd43b" opacity=".18">${Array.from({length:12},(_,i)=>`<circle cx="${40+i*80}" cy="${470+(i%2)*30}" r="5"/>`).join('')}</g>`;
/* grande roue (cabines qui restent droites si elle tourne) */
const FERRIS=(R,T=0)=>{const n=8,c4=['#e03131','#ffd43b','#4dabf7','#40c057'];let cab='',sp='';
 for(let i=0;i<n;i++){const a=i*Math.PI*2/n,x=r1(R*Math.cos(a)),y=r1(R*Math.sin(a));sp+=`M0 0 L${x} ${y}`;
  cab+=`<g transform="translate(${x} ${y})"><g ${T?`class="spin rev" style="--dd:${T}s"`:''}><circle r="34" fill="none"/><path d="M0 0 V10" stroke="#495057" stroke-width="3"/><path d="M-16 10 H16 L12 32 H-12Z" fill="${c4[i%4]}" stroke="#141a33" stroke-width="2.5" stroke-linejoin="round"/></g></g>`}
 const wheel=`<circle r="${R}" fill="none" stroke="#f1f3f5" stroke-width="6"/><circle r="${r1(R*.7)}" fill="none" stroke="#f1f3f5" stroke-width="2.5"/><path d="${sp}" stroke="#f1f3f5" stroke-width="3"/><circle r="12" fill="#ffd43b" stroke="#141a33" stroke-width="3"/>${cab}`;
 return `<path d="M${r1(-R*.6)} ${R+44} L0 0 L${r1(R*.6)} ${R+44}" fill="none" stroke="#ced4da" stroke-width="10" stroke-linejoin="round"/>`+(T?`<g class="spin" style="--dd:${T}s">${wheel}</g>`:wheel)};
/* carrousel (origine : milieu du plancher) */
const HORSE=c=>`<path d="M-20 4 Q-22 -12 -4 -12 H10 L16 -24 Q24 -26 26 -18 L22 -10 Q24 2 14 4 Z" fill="${c}" stroke="#141a33" stroke-width="2.5" stroke-linejoin="round"/><path d="M-14 4 L-18 18 M-4 4 L-2 18 M8 4 L6 18 M14 4 L18 18" stroke="#141a33" stroke-width="3" stroke-linecap="round"/><path d="M-20 -6 Q-30 -4 -28 8" stroke="#141a33" stroke-width="3" fill="none"/>`;
const CAROUSEL=(bob)=>{const bs=typeof bob==='string'?bob:'';const xs=[-120,-60,0,60,120],hc=['#fff','#ffd8a8','#fff','#d0ebff','#fff'];
 let stripes='';for(let i=0;i<8;i++){const a=-180+i*45,b=a+45;stripes+=`<path d="M0 -136 L${a} -72 L${b} -72Z" fill="${i%2?'#fff':'#e03131'}"/>`}
 return `${stripes}<path d="M0 -136 L-180 -72 H180Z" fill="none" stroke="#141a33" stroke-width="3" stroke-linejoin="round"/>
 <path d="M-180 -72 ${Array.from({length:9},(_,i)=>`q20 18 40 0`).join(' ')}" fill="#ffd43b" stroke="#141a33" stroke-width="2.5"/>
 ${xs.map((x,i)=>`<path d="M${x} -66 V-4" stroke="#ffd43b" stroke-width="4"/><g transform="translate(${x} -30)"><g ${bob?`class="bob" style="--d:${r1(i*.25)}s;--dd:.7s;${bs}"`:''}>${HORSE(hc[i])}</g></g>`).join('')}
 <rect x="-190" y="-4" width="380" height="16" rx="4" fill="#c2410c" stroke="#141a33" stroke-width="3"/>`};
/* l'enseigne de la foire */
const SIGN=(lit,d=0)=>{let b='';for(let i=0;i<14;i++){b+=`<circle cx="${-224+i*34.5}" cy="-56" r="6"/><circle cx="${-224+i*34.5}" cy="56" r="6"/>`}
 const off=`<rect x="-240" y="-72" width="480" height="144" rx="18" fill="#3d1426" stroke="#141a33" stroke-width="5"/><g fill="#5c4a5e">${b}</g>${TXT(0,18,'FÊTE FORAINE',52,'#6b4a5a','letter-spacing="2"')}`;
 const on=`<g fill="#ffe066" filter="url(#sgg)">${b}</g>${TXT(0,18,'FÊTE FORAINE',52,'#ffd43b','letter-spacing="2" filter="url(#sgg)"')}`;
 return `<defs>${glow('sgg',4)}</defs>`+off+(lit?`<g class="fadein" style="--d:${d}s;--dd:.3s">${on}</g>`:'')};
const TILE=c=>`<rect x="-28" y="-30" width="56" height="64" rx="10" fill="#7c2d12"/><rect x="-28" y="-34" width="56" height="64" rx="10" fill="#ffe8cc" stroke="#c2410c" stroke-width="3"/>${TXT(0,12,c,36,'#7c2d12')}`;

/* 0. Introduction — la foire s'éteint, les manèges se bloquent */
const SC_INTRO=(()=>{const p='fi';
 return {dur:7400,title:5800,sfx:[[300,'chime'],[1500,'powerdown'],[2100,'clank'],[2400,'clank'],[3300,'whoosh'],[4200,'pop']],svg:`${SVG0}${FAIR(p,{lights:1.5})}
 <g transform="translate(200 236)">${FERRIS(118)}</g>
 <g transform="translate(750 388)">${CAROUSEL('animation-iteration-count:2')}</g>
 ${[[176,250],[730,290]].map(([x,y],i)=>`<g transform="translate(${x} ${y})"><circle r="16" fill="#adb5bd" class="puff" style="--d:${r1(2.2+i*.3)}s;--dd:1.8s"/></g>`).join('')}
 <rect width="960" height="540" fill="#0b0518" class="dark" style="--d:1.6s;--dd:.8s;--to:.45"/>
 <g class="mv" style="--d:3.1s;--dd:.9s;--fy:200px">${nest(LU('sad'),402,214,156,'')}</g>
 ${tag(480,440,'Tous les manèges sont bloqués !',4.1,'#ffd400','#141a33',26)}
 </svg>`};
})();

/* 1. Le carrousel — dans quel sens tournent les roues ? */
const SC_SENS=(()=>{const p='f1',X=[320,400,480,560,640],Y=350;
 return {dur:6800,title:5200,sfx:[[300,'whoosh'],[1100,'motor'],[1400,'clank'],[1900,'pop'],[2100,'pop'],[2300,'pop'],[2500,'pop'],[4100,'chime']],svg:`${SVG0}${FAIR(p)}
 <g transform="translate(480 246)">${CAROUSEL(false)}</g>
 <rect x="228" y="262" width="504" height="142" rx="8" fill="#22121e" stroke="#141a33" stroke-width="4"/>
 <g fill="#5c4a5e">${[244,716].map(x=>[278,388].map(y=>`<circle cx="${x}" cy="${y}" r="4"/>`).join('')).join('')}</g>
 ${X.map((x,i)=>GEAR(x,Y,10,8,i?'#ffc078':'#ff922b',i%2?18:0)).join('')}
 ${W(X[0],Y,'pop','--d:1.1s',arcArrow(62,-150,-30,1,'#40c057',7))}
 ${X.slice(1).map((x,i)=>Q(x,286,1.8+i*.2)).join('')}
 ${W(X[0],286,'pop','--d:1s',`<circle r="16" fill="#40c057" stroke="#141a33" stroke-width="3"/>${TXT(0,7,'A',20,'#fff')}`)}
 <g class="mv" style="--d:2.6s;--dd:.8s;--fx:200px">${nest(LU('ok'),790,226,140,'')}</g>
 ${tag(480,100,'Dans quel sens tourne chaque roue ?',3.9,'#ffd400','#141a33',24)}
 </svg>`};
})();

/* 2. Le train fou — plus vite ou moins vite ? */
const SC_VITESSE=(()=>{const p='f2',AX=330,AY=280;
 const CAR=`<rect x="-70" y="-62" width="140" height="58" rx="12" fill="#4dabf7" stroke="#141a33" stroke-width="3.5"/><rect x="-56" y="-52" width="34" height="26" rx="5" fill="#e7f5ff"/><rect x="-14" y="-52" width="34" height="26" rx="5" fill="#e7f5ff"/><path d="M28 -52 h28 v26 h-28z" fill="#e7f5ff"/>
  <path d="M-80 -62 Q0 -96 80 -62" fill="#e03131" stroke="#141a33" stroke-width="3.5"/>
  ${[-42,42].map(x=>`<g transform="translate(${x} 2)"><g class="spin" style="--d:1s;--dd:.45s"><circle r="15" fill="#343a40" stroke="#141a33" stroke-width="3"/><path d="M-11 0 H11 M0 -11 V11" stroke="#adb5bd" stroke-width="3"/></g></g>`).join('')}`;
 return {dur:6800,title:5200,sfx:[[300,'whoosh'],[1000,'motor'],[1600,'whoosh'],[2200,'whoosh'],[2800,'whoosh'],[4100,'chime']],svg:`${SVG0}${FAIR(p)}
 <path d="M0 404 H960" stroke="#868e96" stroke-width="6"/><g stroke="#5c3b1e" stroke-width="6">${Array.from({length:20},(_,i)=>`<path d="M${i*50+10} 398 v12"/>`).join('')}</g>
 <rect x="${AX-96}" y="${AY-96}" width="292" height="200" rx="14" fill="#22121e" opacity=".85" stroke="#141a33" stroke-width="4"/>
 ${GEAR(AX,AY,30,5,'#ff922b',0,6,false,'--d:1s')}
 <g transform="translate(${AX} ${AY})"><g class="spin" style="--d:1s;--dd:6s"><circle r="64" fill="none"/><path d="M0 0 L52 -30" stroke="#495057" stroke-width="9" stroke-linecap="round"/><circle cx="52" cy="-30" r="11" fill="#e03131" stroke="#141a33" stroke-width="3"/></g></g>
 ${GEAR(AX+100,AY,10,5,'#74c0fc',18,2,true,'--d:1s')}
 ${TXT(AX,AY+122,'30 dents',18,'#ffd8a8')}${TXT(AX+100,AY+122,'? dents',18,'#a5d8ff')}
 <g transform="translate(740 392)"><g class="mv" style="--d:1.2s;--dd:1.4s;--fx:300px">${CAR}<g class="fadein" style="--d:1.6s" stroke="#ffd8a8" stroke-width="4" stroke-linecap="round"><path d="M86 -50 h40 M90 -30 h56 M86 -12 h34"/></g></g></g>
 ${W(740,250,'pop','--d:2.8s',`<rect x="-104" y="-26" width="208" height="52" rx="26" fill="#fff" stroke="#141a33" stroke-width="3"/>${TXT(0,9,'Trop lent ? Trop vite ?',20,'#141a33')}`)}
 ${tag(480,100,'Quelle roue donne la bonne vitesse ?',3.8,'#ffd400','#141a33',24)}
 </svg>`};
})();

/* 3. La grande roue — poulies et courroie */
const SC_POULIE=(()=>{const p='f3',M={x:250,y:344,r:24},B={x:690,y:250,r:56};
 return {dur:6800,title:5200,sfx:[[300,'whoosh'],[1000,'motor'],[1800,'pop'],[2500,'pop'],[3200,'pop'],[4100,'chime']],svg:`${SVG0}${FAIR(p)}
 <g transform="translate(690 250)">${FERRIS(116)}</g>
 <g transform="translate(${B.x} ${B.y})">${pulley(B.r)}</g>
 <path d="${beltPath(M,B,false)}" fill="none" stroke="#fff" stroke-width="5" stroke-dasharray="14 10" opacity=".75" class="fadein" style="--d:1.8s"/>
 <rect x="${M.x-56}" y="${M.y-36}" width="80" height="72" rx="10" fill="#495057" stroke="#141a33" stroke-width="4"/>${TXT(M.x-16,M.y+12,'M',34,'#ffd43b')}
 <g transform="translate(${M.x} ${M.y})"><g class="spin" style="--d:1s;--dd:1.2s">${pulley(M.r)}</g></g>
 ${W(M.x,M.y,'pop','--d:1.2s',arcArrow(44,-150,-30,1,'#40c057',6))}
 ${Q(470,292,2.5)}
 ${W(B.x,B.y,'pop','--d:3.1s',arcArrow(84,-150,-30,-1,'#ff8787',7))}
 ${W(140,190,'pop','--d:2.4s',`<path d="M0 30 V140" stroke="#868e96" stroke-width="8"/><rect x="-104" y="-44" width="208" height="88" rx="12" fill="#ffd43b" stroke="#141a33" stroke-width="4"/>${TXT(0,-10,'AUTRE SENS',22,'#141a33')}${TXT(0,22,'LENTEMENT',22,'#e03131')}`)}
 ${tag(480,100,'Courroie droite ou croisée ?',3.8,'#ffd400','#141a33',26)}
 </svg>`};
})();

/* 4. Le coffre du forain — le levier */
const SC_LEVIER=(()=>{const p='f4';
 return {dur:6800,title:5200,sfx:[[300,'whoosh'],[1200,'clank'],[1700,'flap'],[2200,'flap'],[2700,'bad'],[3300,'pop'],[4100,'chime']],svg:`${SVG0}${FAIR(p)}
 <g transform="translate(480 372)"><g transform="rotate(-9)"><rect x="-260" y="-8" width="520" height="16" rx="5" fill="#c8945a" stroke="#4a2a0e" stroke-width="3.5"/>
  <g transform="translate(-206 -8) scale(1.9)">${CHEST}</g>
  <g transform="translate(220 -8) scale(1.3)"><g class="bob" style="--d:1.4s;--dd:.25s">${MONKEY}</g></g></g></g>
 <g transform="translate(560 404)"><path d="M-30 0 L0 -40 L30 0Z" fill="#c2410c" stroke="#141a33" stroke-width="3.5" stroke-linejoin="round"/></g>
 ${W(560,440,'pop','--d:2.9s',`<path d="M-80 0 H80 M-80 0 l14 -10 v20Z M80 0 l-14 -10 v20Z" stroke="#ffd43b" stroke-width="6" fill="#ffd43b" stroke-linejoin="round"/>`)}
 ${Q(560,318,3.1)}
 <g transform="translate(20 404) scale(.9)" class="fadein" style="--d:3.4s"><path d="M0 -40 L150 -60 L160 -46 L10 -24Z" fill="#868e96" stroke="#141a33" stroke-width="3"/><path d="M20 -36 Q40 -80 110 -66 L120 -40Z" fill="#40c057" stroke="#141a33" stroke-width="3"/><circle cx="20" cy="-18" r="18" fill="#343a40" stroke="#141a33" stroke-width="3"/></g>
 ${Q(90,330,3.6,'#a5d8ff')}
 ${tag(480,100,'Où placer le point d’appui ?',3.9,'#ffd400','#141a33',26)}
 </svg>`};
})();

/* 5. Le train de la montagne — pignon et crémaillère */
const SC_CREM=(()=>{const p='f5',A=-19;
 let teeth='';for(let x=0;x<=700;x+=20)teeth+=`M${x-7} 0 L${x-3} -10 L${x+3} -10 L${x+7} 0`;
 const TRAIN=`<g class="spin" style="animation:cnSpin .8s linear 1.2s 3 both"><g transform="translate(0 0)">${gear(8,5,'#ff922b',2.5)}</g></g>`;
 return {dur:7000,title:5400,sfx:[[300,'whoosh'],[1200,'motor'],[1500,'tick'],[1900,'tick'],[2300,'tick'],[2700,'tick'],[3400,'pop'],[4300,'chime']],svg:`${SVG0}${FAIR(p,{lights:false})}
 <path d="M120 404 L790 173 L960 173 V404Z" fill="#2f6b3a" stroke="#1d4425" stroke-width="4"/>
 <g transform="translate(150 394) rotate(${A})">
  <rect x="0" y="0" width="700" height="12" fill="#495057"/><path d="${teeth}" fill="#868e96" stroke="#343a40" stroke-width="1.5"/>
  <g transform="translate(70 -26)"><g class="go" style="--d:1.2s;--dd:2.4s;--tx:190px">
   <g transform="rotate(${-A})"><rect x="-56" y="-78" width="112" height="58" rx="10" fill="#e03131" stroke="#141a33" stroke-width="3.5"/><rect x="-44" y="-68" width="36" height="26" rx="5" fill="#fff3bf"/><rect x="6" y="-68" width="36" height="26" rx="5" fill="#fff3bf"/><path d="M-64 -78 H64" stroke="#141a33" stroke-width="6" stroke-linecap="round"/></g>
   ${TRAIN}</g></g></g>
 <g transform="translate(860 173)"><rect x="-70" y="-62" width="120" height="62" fill="#ffe8cc" stroke="#141a33" stroke-width="3.5"/><path d="M-82 -62 L-10 -104 L62 -62Z" fill="#c2410c" stroke="#141a33" stroke-width="3.5" stroke-linejoin="round"/>${TXT(-10,-22,'GARE',20,'#7c2d12')}</g>
 ${W(250,250,'pop','--d:3.3s',`<rect x="-96" y="-30" width="192" height="60" rx="16" fill="#fff" stroke="#141a33" stroke-width="3"/>${TXT(0,-2,'24 dents',20,'#141a33')}${TXT(0,20,'jusqu’à la gare',16,'#495057')}`)}
 ${Q(480,250,3.6)}
 ${tag(470,100,'Combien de tours pour arriver à la gare ?',4,'#ffd400','#141a33',22)}
 </svg>`};
})();

/* 6. Le final — rallumer la grande enseigne */
const SC_FINAL=(()=>{const p='f6',L=G.final.scramble.split(''),X=[340,410,480,550,620],from=[[-300,-160,-40],[-220,200,30],[0,260,-20],[240,220,35],[320,-140,25]];
 return {dur:6400,title:4800,sfx:[[300,'whoosh'],[600,'whoosh'],[900,'whoosh'],[1200,'whoosh'],[1500,'whoosh'],[1900,'ping'],[3400,'chime']],svg:`${SVG0}${FAIR(p,{lights:'off'})}
 <rect width="960" height="540" fill="#0b0518" opacity=".3"/>
 <g transform="translate(480 214) scale(.86)">${SIGN(false)}</g>
 ${L.map((c,i)=>W(X[i],350,'mv',`--d:${r1(.3+i*.3)}s;--dd:.8s;--fx:${from[i][0]}px;--fy:${from[i][1]}px;--fr:${from[i][2]}deg`,TILE(c))).join('')}
 <g class="mv" style="--d:2.2s;--dd:.8s;--fx:-240px">${nest(LU('happy'),40,240,136,'')}</g>
 ${tag(480,100,'Remets les lettres dans l’ordre !',3,'#ffd400','#141a33',26)}
 </svg>`};
})();

/* 7. Victoire — l'enseigne s'allume, les manèges tournent */
const SC_WIN=(()=>{const p='f7';
 const burst=(x,y,c,d)=>`<g transform="translate(${x} ${y})"><g class="flash" style="--d:${d}s">${Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return `<path d="M${r1(14*Math.cos(a))} ${r1(14*Math.sin(a))} L${r1(52*Math.cos(a))} ${r1(52*Math.sin(a))}" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`}).join('')}</g></g>`;
 return {dur:7400,title:5800,sfx:[[400,'powerup'],[900,'chime'],[1600,'pop'],[2000,'pop'],[2400,'fanfare'],[2800,'pop']],svg:`${SVG0}${FAIR(p,{lights:'on'})}
 ${burst(90,130,'#ffd43b',1.5)}${burst(870,130,'#ff8787',1.9)}${burst(640,320,'#74c0fc',2.6)}${burst(310,320,'#8ce99a',3)}
 <g transform="translate(150 280)">${FERRIS(104,9)}</g>
 <g transform="translate(810 396) scale(.8)">${CAROUSEL(true)}</g>
 <g transform="translate(480 200) scale(.72)">${SIGN(true,.6)}</g>
 <g class="mv" style="--d:1.2s;--dd:.8s;--fy:200px">${nest(LU('happy'),404,250,152,'bob')}</g>
 ${confetti(46,1.8)}
 ${tag(480,100,'La fête foraine peut ouvrir !',2.2,'#ffd400','#141a33',26)}
 </svg>`};
})();

/* décor plein écran derrière le jeu */
const DECOR=`<svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs>
 <linearGradient id="fds" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1b1040"/><stop offset=".6" stop-color="#4a1f5c"/><stop offset="1" stop-color="#b8430f"/></linearGradient>
 <linearGradient id="fdf" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3d2228"/><stop offset="1" stop-color="#1e0f19"/></linearGradient>${glow('fdg',6)}</defs>
 <rect width="1600" height="900" fill="url(#fds)"/>
 <g fill="#fff" opacity=".7">${Array.from({length:50},(_,i)=>`<circle cx="${(i*173)%1600}" cy="${60+((i*67)%320)}" r="${i%3?1.6:2.6}"/>`).join('')}</g>
 <g opacity=".55"><g transform="translate(260 520)">${FERRIS(200)}</g><g transform="translate(1330 760) scale(1.3)">${CAROUSEL(false)}</g></g>
 <g fill="#2a1633" opacity=".8"><path d="M0 760 V640 Q100 600 200 640 T420 630 T640 650 T860 620 T1080 646 T1300 626 T1600 640 V760Z"/></g>
 <g transform="scale(1.66)">${LIGHTS(40,'on','fd')}</g>
 <rect y="760" width="1600" height="140" fill="url(#fdf)"/><path d="M0 760 H1600" stroke="#141a33" stroke-width="8"/></svg>`;

const ICON='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 24 24"><path d="${gearD(8,2.4)}" fill="none" stroke="#fff" stroke-width="1.8" stroke-linejoin="round"/><circle r="2.6" fill="none" stroke="#fff" stroke-width="1.8"/></svg>`);
G.look='x15 foire15';
G.decor=DECOR;
G.css=(G.css||'')+CN.skin('foire15',{bg:'#2a1033',top:['#8a3410','#3d1426'],deep:'#1e0b1c',line:'#7c2d12',acc:'#ff922b',acc2:'#c2410c',txt:'#ffd8a8',glow:'rgba(255,146,43,.5)',icon:ICON,
  head:['#c2410c','#3d1426'],board:['#fff4e6','#ffe8cc'],road:'#7c2d12',done:'#40c057',light:'#fff4e6',edge:'#ffd8a8'})
 +`body.foire15 .top::after{content:"";position:absolute;left:0;right:0;bottom:-14px;height:14px;background:radial-gradient(circle,#ffe066 0 4px,transparent 5px) 0 0/34px 14px repeat-x;filter:drop-shadow(0 0 4px #ffd43b);pointer-events:none}`;
Object.assign(G.portal,{plus:'Version soignée',film:'cinematiques/fmtt-mecanismes.html'});
const VID=window.CINE.video('fmtt-mecanismes');
Object.assign(G.intro,{scene:VID(SC_INTRO,'intro',12.5),place:'Fête foraine · 19 h 58'});
const LIEU=['Le carrousel','Le train fou','La grande roue','Le coffre du forain','Le train de la montagne'];
[VID(SC_SENS,'sens',9.5),VID(SC_VITESSE,'vitesse',9.5),VID(SC_POULIE,'poulie',9.5),VID(SC_LEVIER,'levier',9.5),VID(SC_CREM,'cremaillere',10)].forEach((sc,i)=>Object.assign(G.steps[i],{scene:sc,place:`Épreuve ${i+1} · ${LIEU[i]}`}));
Object.assign(G.final,{scene:VID(SC_FINAL,'final',8.5),place:'Dernière étape',winScene:VID(SC_WIN,'victoire',12.5),winPlace:'Fête foraine · 20 h 10',winTitle:'La foire est ouverte !'});
}
})();
