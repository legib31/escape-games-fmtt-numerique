/* Moteur commun des escape games ISCN.
   Un jeu = un objet GAME (voir _sources/LISEZMOI.md) chargé avant ce script.
   Types d'épreuves : qcm, sort, match, order, hotspot, input, custom. */
(function(){
'use strict';
const G=window.GAME;
const KEY='eg_'+G.id+'_';
const PIN='2904';
const N=G.steps.length;
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const norm=s=>String(s).normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[’']/g,"'").replace(/\s+/g,' ').trim();
const today=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};
const fmt=s=>String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0');
const KINDS={f:'FMTT',n:'Numérique',m:'Mélange'};

/* Mot final : une lettre par épreuve */
const WORD=G.final.word.toUpperCase();
if(WORD.length!==N)console.warn(`[${G.id}] Le mot final (${WORD.length} lettres) doit avoir autant de lettres que d'épreuves (${N}).`);
let DIG=(G.final.scramble||'').toUpperCase().split('');
if(DIG.length!==WORD.length){do{DIG=shuffle(WORD.split(''))}while(DIG.join('')===WORD&&WORD.length>1)}

/* Stockage local (propre à chaque jeu) */
const Store={
  list(c){try{return JSON.parse(localStorage.getItem(KEY+c)||'[]')}catch(e){return []}},
  add(c,o){try{const a=Store.list(c);a.push({...o,id:Math.random().toString(36).slice(2,10)});localStorage.setItem(KEY+c,JSON.stringify(a))}catch(e){}},
  del(c,id){try{localStorage.setItem(KEY+c,JSON.stringify(Store.list(c).filter(x=>x.id!==id)))}catch(e){}},
  clear(c){try{localStorage.removeItem(KEY+c)}catch(e){}}
};
let SET={voice:false,font:false,ini:false};try{Object.assign(SET,JSON.parse(localStorage.getItem(KEY+'set')||'{}'))}catch(e){}
const saveSet=()=>{try{localStorage.setItem(KEY+'set',JSON.stringify(SET))}catch(e){}};

const S={name:'',duo:false,t0:0,timer:0,pen:0,found:[],err:0,hints:0,st:0,prof:false,corr:false,sound:true,over:false,sv:0,seen:{}};
/* Partie en cours : sauvegardée sur ce PC pour pouvoir la reprendre (14 jours maximum) */
const Run={
  get(){try{const r=JSON.parse(localStorage.getItem(KEY+'run')||'null');return r&&Array.isArray(r.f)&&Date.now()-r.ts<14*864e5?r:null}catch(e){return null}},
  save(){if(S.prof||!S.t0||S.over)return;try{localStorage.setItem(KEY+'run',JSON.stringify({n:S.name,du:S.duo?1:0,f:S.found,dg:DIG.join(''),el:Date.now()-S.t0,pe:S.pen,ts:Date.now()}))}catch(e){}},
  clear(){try{localStorage.removeItem(KEY+'run')}catch(e){}}
};
addEventListener('pagehide',()=>Run.save());document.addEventListener('visibilitychange',()=>{if(document.hidden)Run.save()});

/* Thème */
const th=G.theme||{};
const R=document.documentElement.style;
if(th.acc)R.setProperty('--acc',th.acc);if(th.accd)R.setProperty('--accd',th.accd);if(th.acc2)R.setProperty('--acc2',th.acc2);if(th.hl)R.setProperty('--hl',th.hl);if(th.bg)R.setProperty('--bg',th.bg);if(th.dot)R.setProperty('--dot',th.dot);
document.title=G.title+(G.duration?' ('+G.duration+')':'');

/* Squelette de la page */
document.body.insertAdjacentHTML('afterbegin',`
<header class="top"><h1>${G.title}${G.duration?` <small>${G.duration}</small>`:''}</h1><div class="bat" id="bat" aria-label="Lettres gagnées"></div>
<div class="tools"><a class="snd home" id="home" href="../index.html" title="Retour à l’accueil des escape games">🏠<span class="hl"> Accueil</span></a><div class="clock" id="clock">00:00</div><div class="clock pen" id="pen" hidden></div><button class="snd" id="mp" hidden>Menu prof</button><button class="snd" id="vx" aria-pressed="false">Voix : non</button><button class="snd" id="snd" aria-pressed="true">Son : oui</button></div></header>
<div class="layout"><aside class="bot"><div class="bubble" id="bubble" aria-live="polite"></div><div class="gwrap"><div id="guide">${G.guide.svg}</div><p class="gname">${esc(G.guide.name)}</p></div></aside><main id="stage"></main></div>`);
const stage=$('#stage');
if(G.look)document.body.classList.add(...G.look.split(' '));
if(G.decor)document.body.insertAdjacentHTML('afterbegin',`<div id="decor" aria-hidden="true">${G.decor}</div>`);
/* Cinématiques (facultatives : G.intro.scene, step.scene, G.final.scene, G.final.winScene) — voir cine/cine.js.
   Jouées une seule fois par partie, jamais en mode prof ; le chrono est en pause pendant la scène. */
const CN=window.CINE;if(CN)CN.muted=()=>!S.sound;
/* vidéo suivante chargée d'avance, pendant que l'élève travaille : pas d'attente entre deux épreuves (sans effet pour les scènes dessinées) */
function avance(...l){if(CN&&CN.preload&&!S.prof)setTimeout(()=>l.forEach(sc=>sc&&CN.preload(sc)),4000)}
function cine(key,sc,where,title){if(!CN||!sc||S.prof||S.seen[key])return null;S.seen[key]=1;return CN.timed(d=>{if(S.t0)S.t0+=d},sc,where,title)}
$('#home').onclick=()=>Run.save();$('#home').title='Retour à l’accueil des escape games (ta partie est gardée : tu pourras la reprendre)';

/* Sons et voix */
let AC=null;
function tone(f,d,type='sine',t=0,v=.12){if(!S.sound)return;try{AC=AC||new AudioContext();const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,AC.currentTime+t);g.gain.exponentialRampToValueAtTime(.001,AC.currentTime+t+d);o.connect(g).connect(AC.destination);o.start(AC.currentTime+t);o.stop(AC.currentTime+t+d)}catch(e){}}
const sfx={click:()=>tone(660,.08,'square',0,.05),ok:()=>{[523,659,784,1047].forEach((f,i)=>tone(f,.18,'triangle',i*.09))},good:()=>{tone(784,.1,'triangle');tone(1047,.14,'triangle',.08)},ko:()=>{tone(180,.25,'sawtooth',0,.08);tone(140,.3,'sawtooth',.12,.08)},blip:()=>tone(900,.03,'square',0,.025)};
const HAS_TTS='speechSynthesis' in window;
let FRV=null;function frVoice(){if(FRV)return FRV;try{const v=speechSynthesis.getVoices().filter(v=>/^fr/i.test(v.lang));FRV=v.find(x=>/fr-BE/i.test(x.lang))||v.find(x=>/fr-FR/i.test(x.lang))||v[0]||null}catch(e){}return FRV}
function speak(t){if(!SET.voice||!HAS_TTS)return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(t).replace(/·(e|ne|le|se|ère)/g,'').replace(/[«»→←]/g,''));u.lang='fr-FR';const v=frVoice();if(v)u.voice=v;u.rate=1.05;u.pitch=G.guide.pitch||1.3;speechSynthesis.speak(u)}catch(e){}}
function voiceBtn(){const b=$('#vx');if(!HAS_TTS){b.style.display='none';return}b.textContent='Voix : '+(SET.voice?'oui':'non');b.setAttribute('aria-pressed',SET.voice)}
$('#vx').onclick=()=>{SET.voice=!SET.voice;saveSet();voiceBtn();if(!SET.voice)try{speechSynthesis.cancel()}catch(e){}else speak($('#bubble').textContent)};
$('#snd').onclick=()=>{S.sound=!S.sound;$('#snd').textContent='Son : '+(S.sound?'oui':'non');$('#snd').setAttribute('aria-pressed',S.sound)};

/* Le guide */
const MOUTH=Object.assign({sad:'M-14 6 Q0 -4 14 6',ok:'M-12 2 H12',happy:'M-16 -2 Q0 14 16 -2',wow:'M-7 2 a7 6 0 1 0 14 0 a7 6 0 1 0 -14 0'},G.guide.mouths||{});
function mood(m){const e=$('#gm');if(e)e.setAttribute('d',MOUTH[m]||MOUTH.ok);if(G.guide.onMood)try{G.guide.onMood(m,$('#guide'))}catch(e){}}
function anim(c){const r=$('#guide');r.classList.remove('shake','jump');void r.offsetWidth;r.classList.add(c);setTimeout(()=>r.classList.remove(c),1900)}
let sayId=0;
async function say(t,m='ok'){const id=++sayId;mood(m);speak(t);const b=$('#bubble');b.textContent='';for(let i=0;i<t.length;i++){if(id!==sayId)return;b.textContent+=t[i];if(i%3===0)sfx.blip();await sleep(16)}}

/* Lettres et chrono */
function bat(){$('#bat').innerHTML=DIG.map((d,k)=>`<div class="cell ${S.found[k]?'on':''}">${S.found[k]?d:'?'}</div>`).join('')}
function tick(){if(!S.t0)return;$('#clock').textContent=fmt(Math.floor((Date.now()-S.t0)/1000));if(Date.now()-S.sv>4000){S.sv=Date.now();Run.save()}}
function penAdd(n){if(S.prof||!S.t0)return;S.pen+=n;const p=$('#pen');p.hidden=false;p.textContent='+'+S.pen+' s';p.classList.remove('bump');void p.offsetWidth;p.classList.add('bump')}
function penReset(){S.pen=0;const p=$('#pen');p.hidden=true;p.textContent=''}

/* Glisser-déposer (souris, doigt, ou clic puis clic) */
let held=null,picked=null,onDrop=()=>{};
function draggable(el,data){el.classList.add('drag');el.addEventListener('pointerdown',e=>{if(e.button)return;e.preventDefault();held={el,data,x:e.clientX,y:e.clientY,moved:false,g:null}})}
addEventListener('pointermove',e=>{if(!held)return;if(!held.moved&&Math.hypot(e.clientX-held.x,e.clientY-held.y)>6){held.moved=true;const r=held.el.getBoundingClientRect();const g=held.el.cloneNode(true);g.classList.add('ghost');g.style.width=r.width+'px';document.body.append(g);held.g=g;held.el.style.opacity=.3}
  if(held.g){held.g.style.left=e.clientX-held.g.offsetWidth/2+'px';held.g.style.top=e.clientY-held.g.offsetHeight/2+'px';$$('.drop').forEach(z=>z.classList.remove('hot'));const z=document.elementFromPoint(e.clientX,e.clientY)?.closest('.drop');if(z)z.classList.add('hot')}});
addEventListener('pointerup',e=>{if(!held)return;const h=held;held=null;$$('.drop').forEach(z=>z.classList.remove('hot'));
  if(h.moved){h.g.remove();h.el.style.opacity='';const z=document.elementFromPoint(e.clientX,e.clientY)?.closest('.drop');if(z){picked=null;$$('.drag').forEach(d=>d.classList.remove('held'));onDrop(z,h.data,h.el)}}
  else{sfx.click();picked={data:h.data,el:h.el};$$('.drag').forEach(d=>d.classList.toggle('held',d===h.el))}});
addEventListener('click',e=>{if(e.target.closest('.drag'))return;const z=e.target.closest('.drop');if(z&&picked){const d=picked;picked=null;$$('.drag').forEach(x=>x.classList.remove('held'));onDrop(z,d.data,d.el)}});

/* Cadres */
let SCN=0;const newScn=()=>++SCN;
function frame(icon,kicker,kcls,title,body,back=true,prog=''){
  return `<section class="scene dev"><div class="devh"><div class="devi"><svg viewBox="-60 -45 120 90" aria-hidden="true">${icon||''}</svg></div><div class="devt"><span class="kind ${kcls}">${kicker}</span><h2>${title}</h2>${prog}</div>${back?'<button class="btn sec" id="toHub">← Retour au plan</button>':''}</div><div class="devb">${body}</div></section>`}
function progBar(k){return `<div class="prog" aria-hidden="true">${G.steps.map((_,i)=>`<i class="${S.found[i]?'d':i===k?'c':''}"></i>`).join('')}</div>`}
function shakeEl(el){if(!el)return;el.classList.remove('wrongfx');void el.getBoundingClientRect();el.classList.add('wrongfx')}

/* Accueil */
async function home(){
  const my=newScn();onDrop=()=>{};clearInterval(S.timer);S.t0=0;S.found=[];penReset();$('#clock').textContent='00:00';bat();
  const I=G.intro,kinds=[...new Set(G.steps.map(s=>KINDS[s.kind]).filter(Boolean))];
  if(CN&&CN.preload&&!S.prof&&!S.seen.intro)CN.preload(I.scene);/* vidéo d'introduction (s'il y en a une) : elle se charge pendant que l'élève lit l'accueil */
  stage.innerHTML=`<section class="scene dev home"><div class="homeh"><div class="homeart"><svg viewBox="-60 -45 120 90" aria-hidden="true">${I.icon||G.portal?.thumb||G.steps[0].icon||''}</svg></div>
   <div><span class="kind urg">${I.kicker||'Message urgent'}</span><h2>${I.title}</h2><div class="hchips">${G.duration?`<span class="dur">⏱ Durée estimée : ${G.duration}</span>`:''}<span>${N} épreuves</span>${kinds.map(k=>`<span>${k}</span>`).join('')}</div></div></div>
  <div class="devb"><p class="story">${I.text}</p>
  <p class="pvh">Ce qui t'attend</p><div class="pv">${G.steps.map((st,k)=>`<div class="pvi"><i><svg viewBox="-60 -45 120 90" aria-hidden="true">${st.icon||''}</svg></i>${k+1}. ${st.name}</div>`).join('')}<div class="pvi"><i><svg viewBox="-60 -45 120 90" aria-hidden="true">${G.final.icon||LOCK}</svg></i>${G.final.name||'Le code final'}</div></div>
  <div id="resume"></div>
  <div class="startbox">
   <div class="row" style="margin:0;justify-content:center"><span class="fl">Je joue :</span><button type="button" class="pkb mdb" data-d="0">Seul</button><button type="button" class="pkb mdb" data-d="1">En duo (à deux)</button></div>
   <div class="row" style="margin:0;justify-content:center"><input id="nm" placeholder="Ton prénom (ou un pseudo)" maxlength="20" aria-label="Ton prénom" autocomplete="off"><input id="nm2" placeholder="Prénom du coéquipier" maxlength="20" aria-label="Prénom du coéquipier" autocomplete="off" hidden></div>
   <button class="btn go" id="start">C'est parti ! →</button>
   <p class="small" style="margin:0;text-align:center">Chaque erreur ajoute 10 secondes à ton temps, et chaque indice 20 secondes. Réfléchis avant de cliquer !</p></div>
  <div class="row" style="justify-content:center;margin-top:10px"><a class="plink" href="../index.html" style="display:inline-flex;align-items:center">← Tous les escape games</a><a class="plink" href="../index.html#programme" style="display:inline-flex;align-items:center">📘 Lien avec le programme</a><button type="button" class="plink" id="fnt">Police plus facile à lire : ${SET.font?'oui':'non'}</button><button class="plink" id="tp">Mode prof</button></div><p class="cred">Créé et développé par N. Conotte et M. Martin, avec l'aide de l'IA</p></div></section>`;
  $('#tp').onclick=profPanel;
  const R0=S.prof?null:Run.get();
  if(R0){const nf=R0.f.filter(Boolean).length;$('#resume').innerHTML=`<div class="resume"><span class="ri" aria-hidden="true">⏸</span><div class="rt"><b>Une partie n'est pas terminée</b><span>${esc(R0.n)} · ${nf} lettre${nf>1?'s':''} sur ${N} · ${fmt(Math.floor(R0.el/1000))}</span></div><button type="button" class="btn go" id="rsm">▶ Reprendre la partie</button><button type="button" class="plink" id="rsx">Effacer</button></div>`;
    $('#rsm').onclick=()=>resume(R0);let ra=false;$('#rsx').onclick=()=>{if(!ra){ra=true;$('#rsx').textContent='Sûr ? Clique encore';return}Run.clear();$('#resume').innerHTML=''}}
  let duo=false;const dm=()=>{$$('.mdb').forEach(b=>b.classList.toggle('on',(b.dataset.d==='1')===duo));$('#nm2').hidden=!duo;$('#nm').placeholder=duo?'Prénom du joueur 1':'Ton prénom (ou un pseudo)'};dm();
  $$('.mdb').forEach(b=>b.onclick=()=>{duo=b.dataset.d==='1';sfx.click();dm();(duo?$('#nm2'):$('#nm')).focus()});
  $('#fnt').onclick=()=>{SET.font=!SET.font;saveSet();document.body.classList.toggle('lisible',SET.font);$('#fnt').textContent='Police plus facile à lire : '+(SET.font?'oui':'non')};
  const start=()=>{const n1=$('#nm').value.trim(),n2=$('#nm2').value.trim();if(!n1){shakeEl($('#nm'));$('#nm').focus();return}if(duo&&!n2){shakeEl($('#nm2'));$('#nm2').focus();return}
    S.duo=duo;S.name=duo?n1+' & '+n2:n1;S.found=[];S.seen={};bat();penReset();S.over=false;S.t0=Date.now();clearInterval(S.timer);S.timer=setInterval(tick,500);Run.save();sfx.ok();
    avance(G.steps[0].scene);const ci=cine('intro',I.scene,I.place||I.kicker,I.title);if(ci)ci.then(()=>hub(true));else hub(true)};
  $('#start').onclick=start;['#nm','#nm2'].forEach(s=>$(s).addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();start()}}));
  setTimeout(()=>{if(my===SCN)$('#nm').focus({preventScroll:true})},50);
  for(const [t,m] of I.lines){if(my!==SCN)return;await say(t,m);if(my!==SCN)return;await sleep(SET.voice?Math.max(1600,t.length*55):1800)}
}

function resume(R){S.duo=!!R.du;S.name=R.n;S.seen={intro:1};S.found=G.steps.map((_,k)=>!!R.f[k]);
  if(R.dg&&R.dg.length===N&&[...R.dg].sort().join('')===[...WORD].sort().join(''))DIG=R.dg.split('');
  bat();penReset();if(R.pe){S.pen=R.pe;const p=$('#pen');p.hidden=false;p.textContent='+'+S.pen+' s'}
  S.over=false;S.t0=Date.now()-R.el;clearInterval(S.timer);S.timer=setInterval(tick,500);tick();sfx.ok();hub(true,true)}

/* Plan : un chemin d'aventure qui relie les épreuves */
const allDone=()=>G.steps.every((_,k)=>S.found[k]);
const nextK=()=>G.steps.findIndex((_,k)=>!S.found[k]);
const freeOrder=!!G.freeOrder;
function stState(k){if(S.found[k])return 'ok';if(S.prof||freeOrder)return 'av';return k===nextK()?'av':'lk'}
function boardHTML(){
  const nodes=[...G.steps.map((st,k)=>({k,st,s:stState(k)})),{k:'final',s:allDone()?'av':'lk'}],M=nodes.length;
  const cols=M<=5?M:Math.min(5,Math.ceil(M/2)),rows=Math.ceil(M/cols),W=1000,RH=260,HH=rows*RH+30;
  const pts=nodes.map((_,i)=>{const r=Math.floor(i/cols);let c=i%cols;if(r%2)c=cols-1-c;return [W*(c+.5)/cols,30+RH*(r+.5)+(i%2?-16:16)]});
  const seg=i=>{const [x0,y0]=pts[i],[x1,y1]=pts[i+1];if(Math.abs(y1-y0)<RH/2){const dx=(x1-x0)/2;return `C${x0+dx} ${y0} ${x1-dx} ${y1} ${x1} ${y1}`}const sd=x0>W/2?1:-1,b=W/cols*.62;return `C${x0+sd*b} ${y0} ${x1+sd*b} ${y1} ${x1} ${y1}`};
  let full=`M${pts[0][0]} ${pts[0][1]}`;for(let i=0;i<M-1;i++)full+=seg(i);
  let done='';const nd=S.found.filter(Boolean).length;if(!freeOrder&&nd){done=`M${pts[0][0]} ${pts[0][1]}`;for(let i=0;i<Math.min(nd,M-1);i++)done+=seg(i)}
  const mk=(n,i)=>{const [x,y]=pts[i],fin=n.k==='final',st=n.st||{},lbl=fin?(G.final.name||'Le code final'):st.name;
    const badge=n.s==='ok'?'✓':n.s==='lk'?'<svg viewBox="-10 -10 20 20" width="16"><rect x="-6" y="-2" width="12" height="9" rx="2" fill="#fff"/><path d="M-3.5 -2v-3a3.5 3.5 0 0 1 7 0v3" stroke="#fff" stroke-width="2.2" fill="none"/></svg>':'!';
    return `<button class="nd ${n.s}${fin?' fin':''}" data-k="${n.k}" style="left:${(x/W*100).toFixed(2)}%;top:${(y/HH*100).toFixed(2)}%" ${n.s==='lk'?'aria-disabled="true"':''} aria-label="${esc(lbl)}">${n.s==='av'?`<span class="flag">${fin?'Ouvre-moi !':'À toi !'}</span>`:''}<span class="md"><svg viewBox="-60 -45 120 90" aria-hidden="true">${fin?(G.final.icon||LOCK):(st.icon||'')}</svg>${fin?'':`<span class="nb">${n.k+1}</span>`}<span class="st">${badge}</span></span><span class="kd">${fin?'Final':KINDS[st.kind]||''}</span><span class="nl">${lbl}</span></button>`};
  return `<div class="board" style="aspect-ratio:${W}/${HH}"><svg class="road" viewBox="0 0 ${W} ${HH}" preserveAspectRatio="none" aria-hidden="true"><path class="rb" d="${full}"/><path class="rd" d="${full}"/>${done?`<path class="rp" d="${done}"/>`:''}</svg>${nodes.map(mk).join('')}</div>`;
}
function hub(first,back){
  const my=newScn();onDrop=()=>{};picked=null;window.scrollTo({top:0,behavior:'smooth'});
  const n=S.found.filter(Boolean).length,H=G.hub||{};
  stage.innerHTML=`<section class="scene dev"><div class="hubh"><div><h2>${H.title||G.title}</h2><p>${allDone()?(H.doneText||'Tout est réparé ! Il reste le code final.'):(H.text||'Clique sur l\'épreuve marquée en jaune.')}</p></div><div class="gauge"><span>${H.gauge||'Progression'}</span><div class="gbar"><i style="width:${Math.round(100*n/N)}%"></i></div><b>${n} / ${N}</b></div></div>
  ${boardHTML()}
  <div class="hubf"><p class="small" style="margin:0">${freeOrder?'Tu peux faire les épreuves dans l\'ordre que tu veux.':'Les épreuves se débloquent l\'une après l\'autre, en suivant le chemin.'}</p><button class="plink" id="restart">Recommencer une nouvelle partie</button>${S.prof?'<button class="btn sec" id="toPanel" style="min-height:42px">Menu prof</button>':''}</div></section>`;
  $$('.nd').forEach(b=>b.onclick=()=>{const k=b.dataset.k;
    if(k==='final'){if(allDone()||S.prof){sfx.click();return final()}sfx.ko();shakeEl(b);return say(G.final.lockedMsg||'Ce cadenas a besoin de toutes les lettres. Termine d\'abord toutes les épreuves !','sad')}
    const i=+k;if(S.found[i]){return say(H.doneStep||'Celle-là, c\'est déjà réussi ! Passe à la suivante.','happy')}
    if(stState(i)==='lk'){sfx.ko();shakeEl(b);return say('Pas si vite ! Suis le chemin : termine d\'abord l\'épreuve marquée « À toi ! ».','sad')}
    sfx.click();go(i)});
  if(S.prof)$('#toPanel').onclick=profPanel;
  let arm=false;$('#restart').onclick=()=>{if(!arm){arm=true;$('#restart').textContent='Sûr ? Clique encore (la partie sera perdue)';return}Run.clear();home()};
  if(back)say(`Te revoilà, ${S.name} ! On reprend là où tu t'étais arrêté.`,'happy');
  else if(first)say(H.firstSay?H.firstSay.replace('{nom}',S.name):`C'est parti, ${S.name} ! Clique sur la première épreuve.`,'happy');
  else if(allDone())say(G.final.readySay||'Toutes les lettres sont là ! Clique sur le cadenas final.','happy');
}
const LOCK=`<circle r="40" fill="#fff4c2"/><path d="M-16 -4 V-16 a16 16 0 0 1 32 0 V-4" stroke="#868e96" stroke-width="7" fill="none"/><rect x="-28" y="-6" width="56" height="42" rx="8" fill="#ffd400" stroke="#c9a600" stroke-width="3"/><circle cy="10" r="6" fill="#141a33"/><rect x="-3" y="12" width="6" height="12" rx="2" fill="#141a33"/>`;

/* Épreuve */
function go(k){if(k>=N)return final();const st=G.steps[k];
  const cs=cine(k,st.scene,st.place||`Épreuve ${k+1} / ${N}`,st.title||st.name);if(cs){cs.then(()=>go(k));return}
  const my=newScn();onDrop=()=>{};picked=null;S.err=0;S.hints=0;S.st=Date.now();window.scrollTo({top:0,behavior:'smooth'});avance(k+1<N?!S.seen[k+1]&&G.steps[k+1].scene:!S.seen.final&&G.final.scene);
  stage.innerHTML=frame(st.icon,`Épreuve ${k+1} / ${N} · ${KINDS[st.kind]||''}`,st.kind||'m',st.title||st.name,
   `${profNav(k)}<div class="mission"><b>MISSION</b><p>${st.mission}</p></div>${corrBox(k)}${st.fig?`<div class="fig">${st.fig}</div>`:''}<div id="play"></div><div class="row" id="foot"><button class="btn sec" id="hint">💡 Un indice ? (+20 s)</button></div>`,true,progBar(k));
  $('#toHub').onclick=()=>hub();bindNav(k);
  const hb=$('#hint');if(st.hint){hb.onclick=()=>{if(!S.hints)penAdd(20);S.hints++;hb.textContent='💡 Revoir l\'indice';say(st.hint,'wow')}}else hb.remove();
  const box=$('#play');
  const api={box,k,step:st,win:t=>win(k,t),fail:(t,p=true)=>fail(t,p),say,sfx,tone,sleep,shuffle,esc,norm,draggable,shake:shakeEl,
    onDrop:fn=>{onDrop=fn},alive:()=>my===SCN,$:s=>box.querySelector(s),$$:s=>[...box.querySelectorAll(s)],good:t=>{sfx.good();if(t)say(t,'happy')}};
  (TYPES[st.type]||TYPES.custom)(st,api);
  if(st.say)say(st.say,'ok');
  const bf=$('#skip');if(bf)bf.onclick=()=>{if(!S.found[k])win(k,'Épreuve validée par le prof.');else go(k+1)};
}
function fail(t,p=true){S.err++;if(p)penAdd(10);sfx.ko();anim('shake');say(t||'Ce n\'est pas ça… Réessaie !','sad')}
/* La lettre gagnée s'affiche en grand puis s'envole vers sa case */
async function letterFly(k){
  const cell=$$('#bat .cell')[k];if(!cell||matchMedia('(prefers-reduced-motion: reduce)').matches){bat();return}
  const o=document.createElement('div');o.className='lfly';o.innerHTML=`<div class="lin"><div class="ray"></div><div class="lft">${DIG[k]}</div><p>Lettre gagnée !</p></div>`;document.body.append(o);
  await sleep(1150);const t=o.querySelector('.lft'),a=t.getBoundingClientRect(),b=cell.getBoundingClientRect();
  o.classList.add('go');t.style.transform=`translate(${b.x+b.width/2-(a.x+a.width/2)}px,${b.y+b.height/2-(a.y+a.height/2)}px) scale(${(b.height/a.height).toFixed(2)})`;
  await sleep(600);o.remove();bat();tone(1318,.12,'triangle')}
async function win(k,t){
  const my=SCN;if(S.found[k])return;S.found[k]=true;Run.save();
  if(!S.prof)Store.add('stats',{s:k,e:S.err,h:S.hints,t:Math.round((Date.now()-S.st)/1000),d:today()});
  sfx.ok();anim('jump');
  const last=allDone();$$('.prog i')[k]?.classList.replace('c','d');
  say(`${t||G.steps[k].win||'Bravo !'} Tu gagnes la lettre ${DIG[k]} !${last?' Tu as toutes les lettres : place au code final !':''}`,'happy');
  letterFly(k);
  await sleep(500);if(my!==SCN)return;
  const f=$('#foot');if(!f)return;const h=$('#hint');if(h)h.remove();
  f.insertAdjacentHTML('beforeend',`<button class="btn go" id="next">${last?'Vers le code final':'Épreuve suivante'} →</button><button class="btn sec" id="nhub">Voir le plan</button>`);
  $('#next').onclick=()=>{if(last)return final();const nk=S.prof?k+1:nextK();go(nk<0?N:nk)};$('#nhub').onclick=()=>hub();$('#next').focus({preventScroll:true});
}

/* ---- Types d'épreuves ---- */
const TYPES={
 /* Questions à choix : st.qs=[{q,c:[...],ok,bad:[...],w,img}] ou st.q/st.c/st.ok */
 qcm(st,a){const qs=st.qs||[{q:st.q,c:st.c,ok:st.ok,bad:st.bad,img:st.img}];let i=0;
  const draw=()=>{const q=qs[i],ord=st.keep||q.keep?q.c.map((_,j)=>j):shuffle(q.c.map((_,j)=>j));
   a.box.innerHTML=`${qs.length>1?`<p class="qn">Question ${i+1} sur ${qs.length}</p>`:''}${q.img?`<div class="fig">${q.img}</div>`:''}${q.q?`<p class="qq">${q.q}</p>`:''}<div class="cards" ${q.cols?`style="grid-template-columns:repeat(auto-fit,minmax(min(100%,${q.cols}px),1fr))"`:''}>${ord.map(j=>`<button class="pick ${/<svg/.test(q.c[j])?'img':''}" data-j="${j}">${q.c[j]}</button>`).join('')}</div>`;
   a.$$('.pick').forEach(b=>b.onclick=async()=>{const j=+b.dataset.j;if(b.disabled)return;
    if(j===q.ok){a.$$('.pick').forEach(x=>x.disabled=true);b.classList.add('good');
     if(i<qs.length-1){a.good(q.w||'Bien vu !');await sleep(1300);if(!a.alive())return;i++;draw()}else a.win(q.w&&!st.win?q.w:undefined)}
    else{b.classList.add('badc');b.disabled=true;a.fail((q.bad&&q.bad[j])||st.badDefault)}})};
  draw()},
 /* Trier dans des bacs : st.bins=[{id,label,color,bg}], st.items=[{t,b,why,ic}] */
 sort(st,a){
  a.box.innerHTML=`<div class="pool drop" data-b="__pool">${shuffle(st.items.map((_,i)=>i)).map(i=>{const it=st.items[i];return `<div class="chip" data-i="${i}">${it.ic||''}<span>${it.t}</span></div>`}).join('')}</div>
  <div class="bins">${st.bins.map(b=>`<div class="bin drop" data-b="${b.id}" style="color:${b.color||'var(--acc)'};background:${b.bg||'var(--soft)'}"><h3>${b.label}</h3>${b.sub?`<p class="small" style="margin:-6px 0 8px;color:inherit">${b.sub}</p>`:''}<div class="bl"></div></div>`).join('')}</div><p class="small" style="margin-top:10px">Glisse chaque étiquette dans le bon bac (ou clique sur l'étiquette, puis sur le bac).</p>`;
  a.$$('.pool .chip').forEach(c=>draggable(c,+c.dataset.i));
  a.onDrop((z,i,el)=>{const b=z.dataset.b;if(b==='__pool')return;const it=st.items[i];
   if(it.b===b){el.remove();z.querySelector('.bl').insertAdjacentHTML('beforeend',`<div class="chip">${it.ic||''}<span>${it.t}</span></div>`);sfx.good();if(it.ok)a.say(it.ok,'happy');
    if(!a.$('.pool .chip'))a.win()}
   else{shakeEl(el);a.fail(it.why||st.bad||'Pas dans ce bac ! Relis bien l\'étiquette.')}})},
 /* Associer : st.pairs=[{a:'étiquette',ic,b:'cible (texte ou svg)',why}] */
 match(st,a){
  a.box.innerHTML=`<div class="pool">${shuffle(st.pairs.map((_,i)=>i)).map(i=>`<div class="chip" data-i="${i}">${st.pairs[i].ic||''}<span>${st.pairs[i].a}</span></div>`).join('')}</div>
  <div class="tg" ${st.cols?`style="grid-template-columns:repeat(auto-fit,minmax(min(100%,${st.cols}px),1fr))"`:''}>${(st.keep?st.pairs.map((_,i)=>i):shuffle(st.pairs.map((_,i)=>i))).map(i=>`<div class="tcard drop" data-i="${i}"><div class="tx">${st.pairs[i].b}</div><div class="sl">${st.slot||'Dépose ici'}</div></div>`).join('')}</div><p class="small" style="margin-top:10px">Glisse chaque étiquette sur la bonne carte (ou clique sur l'étiquette, puis sur la carte).</p>`;
  a.$$('.pool .chip').forEach(c=>draggable(c,+c.dataset.i));
  a.onDrop((z,i,el)=>{if(!z.classList.contains('tcard')||z.classList.contains('done'))return;const j=+z.dataset.i;
   if(i===j){z.classList.add('done');z.classList.remove('drop');z.querySelector('.sl').innerHTML=`${st.pairs[i].ic?'':'✓ '}${st.pairs[i].a}`;el.remove();sfx.good();if(st.pairs[i].ok)a.say(st.pairs[i].ok,'happy');if(!a.$('.pool .chip'))a.win()}
   else{shakeEl(z);a.fail(st.pairs[i].why||st.bad||'Ça ne va pas ensemble. Réessaie !')}})},
 /* Remettre dans l'ordre : st.items=['1er','2e',...] (bon ordre) */
 order(st,a){const n=st.items.length,slot=Array(n).fill(null),lock=Array(n).fill(false);const pool=shuffle(st.items.map((_,i)=>i));
  a.box.innerHTML=`${st.top?`<p class="small" style="margin:0 0 8px">${st.top}</p>`:''}<div class="opool" id="op"></div><div class="ord" id="os"></div><div class="row"><button class="btn" id="ochk" disabled>Vérifier l'ordre</button></div><p class="small">Clique sur les étiquettes dans le bon ordre. Clique sur une case pour la vider.</p>`;
  const draw=()=>{a.$('#op').innerHTML=pool.filter(i=>!slot.includes(i)).map(i=>`<button class="pick" data-i="${i}">${st.items[i]}</button>`).join('');
   a.$('#os').innerHTML=slot.map((v,j)=>`<div class="oslot"><span class="n">${(st.labels&&st.labels[j])||j+1}</span><button class="v ${v!==null?'f':''} ${lock[j]?'lk':''}" data-j="${j}">${v!==null?st.items[v]:'…'}</button></div>`).join('');
   a.$$('#op .pick').forEach(b=>b.onclick=()=>{const j=slot.indexOf(null);if(j<0)return;slot[j]=+b.dataset.i;sfx.click();draw()});
   a.$$('#os .v').forEach(b=>b.onclick=()=>{const j=+b.dataset.j;if(lock[j]||slot[j]===null)return;slot[j]=null;tone(300,.06,'square');draw()});
   a.$('#ochk').disabled=slot.includes(null)};
  draw();
  a.$('#ochk').onclick=()=>{let good=0;slot.forEach((v,j)=>{if(v===j){lock[j]=true;good++}else slot[j]=null});draw();
   if(good===n)return a.win();shakeEl(a.$('#os'));a.fail(`${good} étiquette${good>1?'s sont':' est'} à la bonne place (en vert). ${st.bad||'Replace les autres !'}`)}},
 /* Image à fouiller : st.svg (éléments data-h="id"), st.spots={id:{ok:true|false,msg}} */
 hotspot(st,a){const need=Object.values(st.spots).filter(s=>s.ok).length;let got=0;
  a.box.innerHTML=`<span class="hcount" id="hc">Trouvé : 0 / ${need}</span><div class="hsw">${st.svg}</div>${st.below||''}`;
  const svg=a.$('.hsw svg');a.$$('[data-h]').forEach(e=>{if(!st.spots[e.dataset.h])return;e.classList.add('hs');e.setAttribute('tabindex','0');e.setAttribute('role','button');
   const act=()=>{const id=e.dataset.h,sp=st.spots[id];if(e.classList.contains('hf'))return;
    if(sp.ok){a.$$(`[data-h="${id}"]`).forEach(x=>x.classList.add('hf'));got++;a.$('#hc').textContent=`Trouvé : ${got} / ${need}`;
     try{const bb=e.getBBox(),c=document.createElementNS('http://www.w3.org/2000/svg','ellipse');c.setAttribute('class','hmark');c.setAttribute('cx',bb.x+bb.width/2);c.setAttribute('cy',bb.y+bb.height/2);c.setAttribute('rx',bb.width/2+12);c.setAttribute('ry',bb.height/2+12);const m=e.getCTM(),sm=svg.getCTM();if(m&&sm){const t=sm.inverse().multiply(m);c.setAttribute('transform',`matrix(${t.a} ${t.b} ${t.c} ${t.d} ${t.e} ${t.f})`)}svg.append(c)}catch(x){}
     if(got===need)a.win([sp.msg,st.win].filter(Boolean).join(' ')||undefined);else a.good(sp.msg)}
    else{shakeEl(e);a.fail(sp.msg)}};
   e.addEventListener('click',act);e.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();act()}})})},
 /* Réponses à écrire : st.fields=[{label,ans:[...],unit,num:true,tol,bad}] */
 input(st,a){
  a.box.innerHTML=`<div class="fields">${st.fields.map((f,i)=>`<label class="fld"><span>${f.label}</span><input data-i="${i}" ${f.num?'inputmode="decimal"':''} autocomplete="off" style="${f.w?`width:${f.w}`:''}">${f.unit?`<span>${f.unit}</span>`:''}</label>`).join('')}</div><div class="row"><button class="btn" id="ichk">Valider</button></div>`;
  const ok=(f,v)=>{if(f.num){const x=parseFloat(String(v).replace(',','.').replace(/\s/g,''));return !isNaN(x)&&f.ans.some(y=>Math.abs(x-y)<=(f.tol||0))}return f.ans.some(y=>norm(y)===norm(v))};
  const chk=()=>{let bad=null;a.$$('.fld input').forEach(inp=>{const f=st.fields[+inp.dataset.i];if(ok(f,inp.value)){inp.classList.add('ok');inp.readOnly=true}else{if(!bad)bad=f;shakeEl(inp)}});
   if(!bad)return a.win();a.fail(bad.bad||st.bad||'Une réponse n\'est pas correcte. Vérifie ton calcul !')};
  a.$('#ichk').onclick=chk;a.$$('.fld input').forEach(i=>i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();chk()}}));setTimeout(()=>a.$('.fld input')?.focus({preventScroll:true}),100)},
 custom(st,a){if(typeof st.render==='function')st.render(a);else a.box.innerHTML='<p>Épreuve à compléter.</p>'}
};

/* ---- Code final ---- */
function final(){
  const cf=cine('final',G.final.scene,G.final.place||'Dernière étape',G.final.title||'Le code final');if(cf){cf.then(final);return}
  const my=newScn();onDrop=()=>{};window.scrollTo({top:0,behavior:'smooth'});avance(G.final.winScene);
  const W=WORD,L=W.length,tiles=[...DIG],slot=Array(L).fill(null),lock=Array(L).fill(false);let done=false,h=0;const F=G.final;
  stage.innerHTML=frame(F.icon||LOCK,'Dernière étape','m',F.title||'Le code final',`${profNav(N)}<div class="mission"><b>MISSION</b><p>${F.mission||`Remets les ${L} lettres gagnées dans le bon ordre pour former le mot secret !`}</p></div>${corrBox(N)}
   <div style="text-align:center"><p style="font-weight:900;margin:6px 0 4px">Le mot secret :</p><div class="wsl" id="wsl"></div><div class="wtl" id="wtl"></div>
   <p class="small" style="margin:0">Clique sur une lettre pour la placer, sur une case pour l'enlever. Tu peux aussi taper au clavier.</p>
   <div class="row" style="justify-content:center"><button class="btn" id="reveal">Révéler une lettre (+15 s)</button><button class="btn sec" id="wclr">Tout effacer</button><button class="btn sec" id="hint">Un indice ? (+20 s)</button></div></div>`);
  $('#toHub').onclick=()=>hub();bindNav(N);
  say(F.say||`Tu y es presque, ${S.name} ! Remets mes ${L} lettres dans l'ordre.`,'happy');
  function draw(){const nx=slot.indexOf(null);
   $('#wsl').innerHTML=slot.map((t,j)=>`<button class="ws${t!==null?' f':''}${lock[j]?' lk':''}${j===nx?' nx':''}" data-j="${j}" aria-label="Case ${j+1}">${t!==null?tiles[t]:''}</button>`).join('');
   $('#wtl').innerHTML=tiles.map((l,i)=>`<button class="wt" data-t="${i}" ${slot.includes(i)?'disabled':''} aria-label="Lettre ${l}">${l}</button>`).join('');
   $$('#wsl .ws').forEach(b=>b.onclick=()=>take(+b.dataset.j));$$('#wtl .wt').forEach(b=>b.onclick=()=>put(+b.dataset.t))}
  function put(i){if(done||slot.includes(i))return;const j=slot.indexOf(null);if(j<0)return;slot[j]=i;tone(560+j*30,.06,'triangle');draw();if(!slot.includes(null))check()}
  function take(j){if(done||lock[j]||slot[j]===null)return;slot[j]=null;tone(300,.06,'square');draw()}
  function check(){if(slot.map(i=>tiles[i]).join('')===W)return openIt();shakeEl($('#wsl'));fail('Ce n\'est pas encore le bon mot. Enlève une lettre ou fais-toi aider.')}
  $('#reveal').onclick=()=>{if(done)return;const j=slot.findIndex((t,x)=>!lock[x]&&(t===null||tiles[t]!==W[x]));if(j<0)return;
   if(slot[j]!==null)slot[j]=null;let i=tiles.findIndex((l,x)=>l===W[j]&&!slot.includes(x));
   if(i<0){const p=slot.findIndex((t,x)=>t!==null&&!lock[x]&&tiles[t]===W[j]);if(p<0)return draw();i=slot[p];slot[p]=null}
   slot[j]=i;lock[j]=true;penAdd(15);sfx.click();say(`Je t'aide : la lettre n° ${j+1} est un ${W[j]} !`,'wow');draw();if(!slot.includes(null))check()};
  $('#wclr').onclick=()=>{slot.forEach((t,x)=>{if(!lock[x])slot[x]=null});tone(300,.06,'square');draw()};
  $('#hint').onclick=()=>{if(!h)penAdd(20);h++;$('#hint').textContent='Revoir l\'indice';say(F.hint||'Pense au thème de l\'aventure !','wow')};
  const kh=e=>{if(my!==SCN||!$('#wtl')){removeEventListener('keydown',kh);return}if(e.ctrlKey||e.metaKey||e.altKey||/INPUT|TEXTAREA/.test(document.activeElement?.tagName||''))return;
   if(e.key==='Backspace'){e.preventDefault();for(let j=L-1;j>=0;j--)if(slot[j]!==null&&!lock[j]){take(j);break}return}
   const c=(e.key||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toUpperCase();if(!/^[A-Z]$/.test(c))return;const i=tiles.findIndex((l,x)=>l===c&&!slot.includes(x));if(i>-1){e.preventDefault();put(i)}};
  addEventListener('keydown',kh);draw();
  async function openIt(){done=true;S.over=true;Run.clear();clearInterval(S.timer);const raw=Math.floor((Date.now()-S.t0)/1000),secs=raw+S.pen;let rk='';
   if(!S.prof){Store.add('scores',{n:S.name.slice(0,44),t:secs,r:raw,pe:S.pen,du:S.duo?1:0,d:today()});const sc=Store.list('scores').filter(r=>r.d===today());const pos=sc.filter(r=>r.t<secs).length+1;rk=`<p style="font:800 22px 'Baloo 2',sans-serif;margin:10px 0 0">${pos===1?'Meilleur temps de la journée !':`Tu es ${pos}e sur ${sc.length} aujourd'hui.`}</p>`}
   sfx.ok();anim('jump');say(F.winSay?F.winSay.replace('{nom}',S.name):`Bravo ${S.name}, mission accomplie !`,'happy');await sleep(700);if(my!==SCN)return;
   if(CN&&F.winScene&&!S.prof){await CN.play(F.winScene,F.winPlace||'Mission accomplie',F.winTitle||G.title);if(my!==SCN)return}
   const conf=Array.from({length:60},(_,i)=>`<i style="position:fixed;top:-20px;left:${Math.random()*100}vw;width:10px;height:16px;background:${['#ffd400','#2346d6','#14a05a','#e64980','#4dabf7'][i%5]};animation:fall ${2+Math.random()*2}s ${Math.random()}s linear forwards;z-index:60"></i>`).join('');
   const D=G.diploma||{},dt=new Date().toLocaleDateString('fr-BE',{day:'numeric',month:'long',year:'numeric'}),star=Array.from({length:32},(_,i)=>{const r=i%2?47:57,an=i*Math.PI/16;return `${(r*Math.sin(an)).toFixed(1)},${(-r*Math.cos(an)).toFixed(1)}`}).join(' ');
   stage.innerHTML=`${conf}<section class="scene" style="padding:clamp(8px,1.6vw,16px);border:4px solid #141a33;background:#141a33"><div class="dip">
    <svg class="seal" viewBox="-60 -60 120 120" aria-hidden="true"><polygon points="${star}" fill="#ffd400" stroke="#c9a600" stroke-width="2"/><circle r="38" fill="${th.acc||'#2346d6'}"/><circle r="32" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="3 3"/><text y="-2" text-anchor="middle" font-size="15" font-weight="900" fill="#fff" font-family="Nunito,sans-serif">BRAVO</text><text y="15" text-anchor="middle" font-size="9" font-weight="800" fill="#ffd400" font-family="Nunito,sans-serif">${esc((D.seal||'ISCN').toUpperCase())}</text></svg>
    <p class="dk">${esc((G.title+(G.duration?' · '+G.duration:'')).toUpperCase())}</p>
    <h2>${S.duo?(D.titleDuo||D.title||'Diplôme'):(D.title||'Diplôme')}</h2>
    <p style="margin:0;font-size:18px">décerné à</p><div class="dn">${esc(S.name)}</div>
    <p style="margin:10px 0 2px;font-size:18px">${D.for||'pour avoir réussi la mission en'}</p><div class="dtm">${fmt(secs)}</div>${S.pen?`<p style="margin:4px 0 0;color:#4f5a82">${fmt(raw)} de jeu + ${S.pen} s de pénalités (erreurs et indices)</p>`:'<p style="margin:4px 0 0;color:#14a05a;font-weight:800">Sans aucune pénalité, bravo !</p>'}${rk}
    <p style="margin:12px 0 0;color:#4f5a82">Mot secret : <b>${W}</b> · ${dt}</p>
    ${D.learned?`<div class="learn">${D.learned.map(x=>`<div class="${x.k||'m'}"><b>${x.t}</b><br>${x.d}</div>`).join('')}</div>`:''}
    ${D.foot?`<p style="font-size:18px;margin:18px 0 0">${D.foot}</p>`:''}
    <div class="row" style="justify-content:center"><button class="btn" id="again">Nouvelle partie</button><a class="btn sec" href="../index.html">Autres escape games</a></div><p class="cred" style="color:#4f5a82">Créé et développé par N. Conotte et M. Martin, avec l'aide de l'IA</p></div></section>`;
   $('#again').onclick=home}
}

/* ---- Mode prof ---- */
const ul=a=>`<ul style="margin:6px 0 0;padding-left:20px">${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
function autoSol(st){
  switch(st.type){
   case 'qcm':return (st.qs||[{q:st.q,c:st.c,ok:st.ok}]).map(q=>`${q.q?q.q+' → ':''}<b>${q.c[q.ok]}</b>`).join('<br>');
   case 'sort':return st.bins.map(b=>`<b>${b.label} :</b> ${st.items.filter(i=>i.b===b.id).map(i=>i.t).join(', ')}`).join('<br>');
   case 'match':return ul(st.pairs.map(p=>`<b>${p.a}</b> → ${/<svg/.test(p.b)?(p.bt||'(image)'):p.b}`));
   case 'order':return 'Ordre :'+ul(st.items);
   case 'hotspot':return 'À trouver :'+ul(Object.entries(st.spots).filter(([,s])=>s.ok).map(([id,s])=>s.name||s.msg||id));
   case 'input':return st.fields.map(f=>`${f.label} <b>${f.ans[0]}${f.unit?' '+f.unit:''}</b>`).join('<br>');
   default:return '';
  }}
function solOf(k){const st=G.steps[k];try{return (typeof st.sol==='function'?st.sol():st.sol)||autoSol(st)}catch(e){return ''}}
function corrBox(k){if(!S.corr)return '';const sol=k>=N?`Mot secret : <b>${WORD}</b>`:solOf(k);
  return `<div class="corr"><b style="font:800 18px 'Baloo 2',sans-serif">Correctif (mode prof)</b><div>${sol}</div>${k<N?'<div class="row" style="margin-top:10px"><button class="btn go" id="skip" style="min-height:42px">Valider et passer à la suite</button></div>':''}</div>`}
function profNav(k){return S.prof?`<div class="pnav"><button id="pPrev" ${k===0?'disabled':''}>← Précédente</button><button id="pNext" ${k>=N?'disabled':''}>${k>=N-1?'Final':'Suivante'} →</button></div>`:''}
function profGo(k){S.found=G.steps.map((_,i)=>i<k);bat();k>=N?final():go(k)}
function bindNav(k){if(!S.prof)return;const p=$('#pPrev'),n=$('#pNext');if(p)p.onclick=()=>profGo(k-1);if(n)n.onclick=()=>profGo(k+1)}
function startAt(k){penReset();S.name='Prof';S.duo=false;S.t0=Date.now();clearInterval(S.timer);S.timer=setInterval(tick,500);profGo(k)}
function profPanel(){
  newScn();clearInterval(S.timer);S.t0=0;$('#clock').textContent='00:00';onDrop=()=>{};
  if(!S.prof){
   stage.innerHTML=`<section class="scene" style="max-width:520px;margin:0 auto"><h2 style="font-size:34px;margin-bottom:12px">Mode prof</h2><p>Entre le code d'accès.</p>
   <div class="row"><input id="pin" type="password" inputmode="numeric" autocomplete="off" aria-label="Code prof" placeholder="Code"><button class="btn" id="pinok">Entrer</button></div>
   <div class="row"><button class="btn sec" id="back">Retour au jeu</button></div></section>`;
   $('#back').onclick=home;$('#pin').focus();
   const ok=()=>{if($('#pin').value.trim()===PIN){S.prof=true;$('#mp').hidden=false;profPanel()}else{sfx.ko();$('#pin').value='';$('#pin').placeholder='Code incorrect'}};
   $('#pinok').onclick=ok;$('#pin').addEventListener('keydown',e=>{if(e.key==='Enter')ok()});return}
  stage.innerHTML=`<section class="scene"><h2 style="font-size:36px;margin-bottom:6px">Mode prof</h2><p style="margin:0 0 16px;color:var(--mut)">${esc(G.title)}${G.duration?' · durée estimée '+G.duration:''} · ${N} épreuves. Les réglages sont retenus sur ce PC.</p>
  <div class="row" style="margin:0 0 6px"><button class="btn" id="vLb">Classement à projeter</button><button class="btn sec" id="vSt">Statistiques des épreuves</button><button class="btn sec" id="vEx">⬇ Exporter les résultats (Excel)</button><button class="btn sec" id="vFi">🖨 Fiche enseignant</button></div>
  <div class="mission pset"><p>Mode correctif (pour toi)</p></div><div class="row" style="margin-top:0"><button class="pkb" id="cOn">Correctif affiché</button><button class="pkb" id="cOff">Correctif caché</button></div>
  <div class="mission pset"><p>Voix du guide</p></div><div class="row" style="margin-top:0"><button class="pkb" id="vOn">Voix activée</button><button class="pkb" id="vOff">Voix coupée</button></div>
  <div class="mission pset"><p>Police de ce PC</p></div><div class="row" style="margin-top:0"><button class="pkb" id="fStd">Police normale</button><button class="pkb" id="fLis">Police plus lisible (dyslexie)</button></div>
  <div class="mission pset"><p>Noms sur le classement</p></div><div class="row" style="margin-top:0"><button class="pkb" id="iFull">Prénoms complets</button><button class="pkb" id="iIni">Initiales seulement</button></div>
  <div class="mission pset"><p>Aller à l'épreuve</p></div>
  <div class="cards">${G.steps.map((st,i)=>`<button class="pick" data-k="${i}"><span class="kind ${st.kind||'m'}" style="margin:0 8px 0 0">Épreuve ${i+1}</span>${st.name}</button>`).join('')}<button class="pick" data-k="${N}"><span class="kind m" style="margin:0 8px 0 0">Final</span>Mot secret : ${WORD}</button></div>
  <div class="row"><button class="btn go" id="toKids">Lancer le jeu pour un élève</button></div></section>`;
  const ref=()=>{$('#cOn').classList.toggle('on',S.corr);$('#cOff').classList.toggle('on',!S.corr);$('#vOn').classList.toggle('on',SET.voice);$('#vOff').classList.toggle('on',!SET.voice);$('#fStd').classList.toggle('on',!SET.font);$('#fLis').classList.toggle('on',!!SET.font);$('#iFull').classList.toggle('on',!SET.ini);$('#iIni').classList.toggle('on',!!SET.ini)};ref();
  $('#cOn').onclick=()=>{S.corr=true;ref()};$('#cOff').onclick=()=>{S.corr=false;ref()};
  $('#vOn').onclick=()=>{SET.voice=true;saveSet();voiceBtn();ref();say('Bonjour ! Je parle maintenant à voix haute.','happy')};$('#vOff').onclick=()=>{SET.voice=false;saveSet();voiceBtn();ref();try{speechSynthesis.cancel()}catch(e){}};
  $('#fStd').onclick=()=>{SET.font=false;saveSet();document.body.classList.remove('lisible');ref()};$('#fLis').onclick=()=>{SET.font=true;saveSet();document.body.classList.add('lisible');ref()};
  $('#iFull').onclick=()=>{SET.ini=false;saveSet();ref()};$('#iIni').onclick=()=>{SET.ini=true;saveSet();ref()};
  $$('.pick[data-k]').forEach(b=>b.onclick=()=>startAt(+b.dataset.k));
  $('#vLb').onclick=lbView;$('#vSt').onclick=stView;$('#vEx').onclick=exportRes;$('#vFi').onclick=fiche;
  $('#toKids').onclick=()=>{S.prof=false;S.corr=false;$('#mp').hidden=true;home()};
  say('Mode prof activé. Règle ce PC, ou va directement à une épreuve.','ok');
}
$('#mp').onclick=profPanel;
let LBday=true,LBt=0;
function lbView(){
  newScn();clearInterval(LBt);
  stage.innerHTML=`<section class="scene"><div class="row" style="margin:0 0 10px;justify-content:space-between"><h2 style="font-size:clamp(32px,5vw,52px)">Meilleurs temps</h2><button class="btn sec" id="back">← Menu prof</button></div>
  <div class="row" style="margin-top:0"><button class="pkb ${LBday?'on':''}" data-day="1">Aujourd'hui</button><button class="pkb ${LBday?'':'on'}" data-day="0">Tous les jours</button></div>
  <p class="small">Ce classement montre les parties terminées sur CE PC. La croix permet de retirer un nom.</p><div id="lb" style="max-width:720px"></div>
  <div class="row"><button class="btn sec" id="clr">Effacer le classement</button></div></section>`;
  $('#back').onclick=()=>{clearInterval(LBt);profPanel()};$$('[data-day]').forEach(b=>b.onclick=()=>{LBday=b.dataset.day==='1';lbView()});
  let armed=false;$('#clr').onclick=()=>{if(!armed){armed=true;$('#clr').textContent='Sûr ? Clique encore pour tout effacer';return}Store.clear('scores');lbView()};
  const draw=()=>{const box=$('#lb');if(!box)return clearInterval(LBt);const r=Store.list('scores').filter(x=>!LBday||x.d===today()).sort((a,b)=>a.t-b.t).slice(0,10);
   box.innerHTML=r.length?r.map((x,i)=>`<div class="lbr ${i<3?'podium':''}"><span class="rk">${i+1}</span><span class="nm">${esc(SET.ini?String(x.n).split('&').map(p=>(p.trim()[0]||'?').toUpperCase()+'.').join(' & '):x.n)}${x.du?'<span class="duo">duo</span>':''}</span><span>${fmt(x.t)}</span><button class="del" data-id="${x.id}" aria-label="Retirer">×</button></div>`).join(''):'<p class="small">Aucune partie terminée pour l\'instant.</p>';
   $$('.lbr .del').forEach(b=>b.onclick=()=>{if(!b.classList.contains('arm')){b.classList.add('arm');b.textContent='Retirer ?';return}Store.del('scores',b.dataset.id);draw()})};
  draw();LBt=setInterval(draw,5000);say('Projette cet écran pour motiver les élèves !','happy');
}
function stView(){
  newScn();
  const all=Store.list('stats');const rows=G.steps.map((st,k)=>{const r=all.filter(x=>x.s===k);if(!r.length)return null;const av=q=>r.reduce((a,x)=>a+(x[q]||0),0)/r.length;return {n:st.name,c:r.length,e:av('e'),h:av('h'),t:av('t')}}).filter(Boolean);const maxE=Math.max(0,...rows.map(r=>r.e));
  stage.innerHTML=`<section class="scene"><div class="row" style="margin:0 0 10px;justify-content:space-between"><h2 style="font-size:clamp(28px,4vw,42px)">Statistiques des épreuves</h2><button class="btn sec" id="back">← Menu prof</button></div>
  <div style="overflow-x:auto"><table style="width:100%;border-collapse:collapse;font-size:16px">${rows.length?`<thead><tr>${['Épreuve','Réussies','Erreurs (moy.)','Indices (moy.)','Temps (moy.)'].map(h=>`<th style="text-align:left;padding:10px;border-bottom:2px solid var(--line)">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr style="${r.e===maxE&&maxE>0?'background:#fde0dd;color:#7a1710;font-weight:800':''}">${[r.n,r.c,r.e.toFixed(1),r.h.toFixed(1),fmt(Math.round(r.t))].map(v=>`<td style="padding:10px;border-bottom:2px solid var(--line)">${v}</td>`).join('')}</tr>`).join('')}</tbody>`:'<tbody><tr><td>Aucune donnée pour l\'instant.</td></tr></tbody>'}</table></div>
  <p class="small">En rouge : l'épreuve qui provoque le plus d'erreurs. Données de ce PC uniquement.</p><div class="row"><button class="btn sec" id="clr">Effacer les statistiques</button></div></section>`;
  $('#back').onclick=profPanel;let armed=false;$('#clr').onclick=()=>{if(!armed){armed=true;$('#clr').textContent='Sûr ? Clique encore';return}Store.clear('stats');stView()};
}

/* Export des résultats de ce PC (fichier CSV qui s'ouvre avec Excel) */
function csvDl(name,rows){const c=rows.map(r=>r.map(v=>{v=String(v??'');return /[;"\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(';')).join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+c],{type:'text/csv;charset=utf-8'}));a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}
const mmss=s=>s==null||s===''?'':`${Math.floor(s/60)} min ${String(s%60).padStart(2,'0')} s`;
function exportRes(){
  const rows=[['Jeu','Type','Date','Nom','Duo','Temps total','Temps total (s)','Pénalités (s)','Épreuve','Erreurs','Indices','Temps sur l\'épreuve (s)'],
   ...Store.list('scores').map(x=>[G.title,'Partie terminée',x.d,x.n,x.du?'oui':'non',mmss(x.t),x.t,x.pe,'','','','']),
   ...Store.list('stats').map(x=>[G.title,'Épreuve réussie',x.d,'','','','','',(G.steps[x.s]||{}).name||x.s,x.e,x.h,x.t])];
  if(rows.length<2)return say('Aucun résultat n\'est encore enregistré sur ce PC pour ce jeu.','sad');
  csvDl(`resultats-${G.id}-${today()}.csv`,rows);say('Le fichier des résultats est téléchargé. Il s\'ouvre avec Excel.','happy')}

/* Fiche enseignant imprimable : programme, missions, réponses, indices */
function fiche(){
  newScn();clearInterval(S.timer);S.t0=0;$('#clock').textContent='00:00';onDrop=()=>{};const PL=window.PROG_LINKS||[];
  stage.innerHTML=`<section class="scene fiche"><div class="row noprint" style="margin:0 0 14px;justify-content:space-between"><button class="btn sec" id="back">← Menu prof</button><button class="btn go" id="prt">🖨 Imprimer la fiche</button></div>
  <p class="fk">FICHE ENSEIGNANT · ESCAPE GAME</p><h2>${esc(G.title)}</h2>
  <p class="fmeta">${[G.duration&&'Durée estimée : '+G.duration,N+' épreuves','Guide : '+G.guide.name,G.portal?.topics].filter(Boolean).map(esc).join(' · ')}<br>Mot secret : <b>${WORD}</b> · Pénalités : +10 s par erreur, +20 s par indice.</p>
  ${PL.length?`<h3>Lien avec le programme (référentiel FMTTN)</h3><table class="ft"><thead><tr><th>Année</th><th>Champ</th><th>Attendu</th><th>Épreuves</th></tr></thead><tbody>${PL.map(p=>`<tr><td>${esc(p.an)}</td><td>${esc(p.ch)}</td><td>${esc(p.t)}</td><td>${esc(p.st.join(', '))}</td></tr>`).join('')}</tbody></table>`:''}
  <h3>Les épreuves et leur correctif</h3>
  ${G.steps.map((st,k)=>{const so=solOf(k);return `<div class="fst"><h4>${k+1}. ${esc(st.name)} <span class="kind ${st.kind||'m'}">${KINDS[st.kind]||''}</span></h4><p><b>Mission :</b> ${st.mission||''}</p><div><b>Réponse :</b> ${so||'à voir en jeu avec le mode correctif.'}</div>${st.hint?`<p><b>Indice :</b> ${st.hint}</p>`:''}</div>`}).join('')}
  <div class="fst"><h4>Final : ${esc(G.final.name||'Le code final')}</h4><p>Les lettres gagnées forment le mot <b>${WORD}</b>.${G.final.hint?` <b>Indice :</b> ${G.final.hint}`:''}</p></div>
  <p class="small">Certaines épreuves tirent leurs données au hasard : dans ce cas, la réponse exacte peut changer d'une partie à l'autre. Le mode correctif, en jeu, donne toujours la réponse de la partie en cours.</p></section>`;
  $('#back').onclick=profPanel;$('#prt').onclick=()=>print();say('Voici la fiche enseignant. Clique sur « Imprimer la fiche ».','ok');
}

/* Retour à l'accueil après 3 minutes d'inactivité */
let lastAct=Date.now();['pointerdown','keydown','input','wheel','touchstart'].forEach(ev=>addEventListener(ev,()=>{lastAct=Date.now();const d=$('#idle');if(d){clearInterval(d._t);d.remove()}},true));
setInterval(()=>{if(S.prof||!S.t0||$('#idle'))return;const lim=$('.dip')?120000:180000;if(Date.now()-lastAct<lim)return;
  const d=document.createElement('div');d.id='idle';d.innerHTML='<section class="scene dev"><div class="devb"><h2 style="font-size:32px;margin-bottom:8px">Tu es toujours là ?</h2><p style="font-size:18px">Retour à l\'accueil dans <b id="idc">20</b> secondes…</p><button class="btn go" id="idk">Oui, je continue !</button></div></section>';document.body.append(d);
  let c=20;d._t=setInterval(()=>{c--;const e=$('#idc');if(e)e.textContent=c;if(c<=0){clearInterval(d._t);d.remove();lastAct=Date.now();home()}},1000)},5000);

/* Outils accessibles aux épreuves « custom » */
window.EG={say,sfx,tone,sleep,shuffle,esc,norm,draggable,shake:shakeEl};
document.body.classList.toggle('lisible',!!SET.font);voiceBtn();bat();home();
})();
