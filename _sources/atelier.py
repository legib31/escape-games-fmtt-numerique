# Fabrique les deux versions de « L'atelier en panne » à partir du fichier d'origine
# (le fichier d'origine n'est jamais modifié).
#   python atelier.py
import pathlib, sys
SRC = pathlib.Path(__file__).resolve().parent
ORIG = SRC.parent.parent / "Atelier en panne (2).html"
OUT = SRC.parent / "jeux"
OUT.mkdir(exist_ok=True)
base = ORIG.read_text(encoding="utf-8")

def rep(s, old, new, count=1):
    n = s.count(old)
    if n != count:
        sys.exit(f"Remplacement impossible ({n} occurrence(s) au lieu de {count}) : {old[:70]!r}")
    return s.replace(old, new)

PORTAL_LINK = '<a class="plink" href="../index.html" style="margin:0;display:inline-flex;align-items:center">← Tous les escape games</a><a class="plink" href="../index.html#programme" style="margin:0;display:inline-flex;align-items:center">📘 Lien avec le programme</a>'
DUR_CSS = '.durb{display:inline-flex;align-items:center;gap:8px;background:#ffd400;color:#141a33;font:800 17px Nunito,sans-serif;padding:6px 16px;border-radius:99px;margin:0 0 14px;box-shadow:0 3px 0 #c9a600}.top h1 small{font:800 13px Nunito,sans-serif;background:rgba(0,0,0,.25);padding:3px 10px;border-radius:99px;white-space:nowrap;vertical-align:middle}\n</style>\n<main id="stage">'
PROF_DUR_OLD = '''<div class="mission pset" style="margin-top:20px"><b>2</b><p>Durée de la partie</p></div><div class="row" style="margin-top:0"><button class="pkb" id="mC">Complet : ${ALL.length} épreuves (25-30 min)</button><button class="pkb" id="mX">Express : 5 épreuves (10 min)</button></div>'''

def common(s, dur, durlong, express):
    s = rep(s, "<title>L'atelier en panne</title>", f"<title>L'atelier en panne ({dur})</title>")
    s = rep(s, "<h1>L'atelier en panne</h1>", f"<h1>L'atelier en panne <small>{dur}</small></h1>")
    s = rep(s, '</style>\n<main id="stage">', DUR_CSS)
    # durée estimée affichée au-dessus du texte d'accueil
    s = rep(s, '<div class="devb" style="text-align:center"><p style="font-size:19px;max-width:54ch;margin:0 auto 18px">Boulon, le robot',
            f'<div class="devb" style="text-align:center"><div class="durb">⏱ Durée estimée : {durlong} · ${{STEPS.length}} épreuves</div><p style="font-size:19px;max-width:54ch;margin:0 auto 18px">Boulon, le robot')
    # lien vers le portail
    s = rep(s, '<button class="plink" id="tp" style="margin:0">Mode prof</button>',
            PORTAL_LINK + '<button class="plink" id="tp" style="margin:0">Mode prof</button>')
    # la durée est fixée par le fichier : plus de réglage « complet / express »
    s = rep(s, PROF_DUR_OLD, f'<div class="mission pset" style="margin-top:20px"><b>2</b><p>Durée de la partie</p></div><p style="margin:0">Cette version dure environ <b>{durlong}</b> (${{STEPS.length}} épreuves). L\'autre version se trouve sur le portail des escape games.</p>')
    s = rep(s, "$('#mC').classList.toggle('on',!SET.express);$('#mX').classList.toggle('on',SET.express);", "")
    s = rep(s, "$('#mC').onclick=()=>{SET.express=false;saveSet();profPanel()};$('#mX').onclick=()=>{SET.express=true;saveSet();profPanel()};", "")
    s = rep(s, "function setMode(){STEPS=", f"function setMode(){{SET.express={'true' if express else 'false'};STEPS=")
    return s

# ---------- Retouches de design communes aux deux versions ----------
DESIGN_CSS = r'''
/* Retouches de design (portail des escape games) */
body{background:radial-gradient(circle,light-dark(#cfd6ee,#1b2450) 2px,transparent 2.5px) 0 0/26px 26px,radial-gradient(ellipse 70% 55% at 0% 0%,light-dark(rgba(35,70,214,.14),rgba(35,70,214,.25)),transparent 70%),radial-gradient(ellipse 60% 50% at 100% 100%,light-dark(rgba(255,212,0,.2),rgba(255,212,0,.06)),transparent 70%),var(--bg);background-attachment:fixed}
.top{background:linear-gradient(100deg,#13287f,#2346d6 55%,#4a68ea);box-shadow:0 6px 20px rgba(20,26,51,.18)}
.top h1{text-shadow:0 2px 0 rgba(0,0,0,.18)}
.bat{background:rgba(0,0,0,.2);padding:8px 10px 5px;border-radius:14px;box-shadow:inset 0 2px 4px rgba(0,0,0,.25)}
.snd{background:rgba(255,255,255,.14);border:1.5px solid rgba(255,255,255,.3)}.snd:hover{background:rgba(255,255,255,.26)}
.pvh{display:flex;align-items:center;gap:12px;justify-content:center;margin:4px 0 12px;font:800 15px Nunito,sans-serif;color:var(--mut);letter-spacing:.06em;text-transform:uppercase}.pvh::before,.pvh::after{content:"";height:2px;width:60px;background:var(--line)}
.pv{display:flex;flex-wrap:wrap;justify-content:center;gap:10px 8px;margin:0 0 20px}
.pvi{display:flex;flex-direction:column;align-items:center;gap:4px;width:88px;text-align:center;font:800 12.5px/1.15 Nunito,sans-serif;color:var(--mut)}
.pvi i{width:66px;height:52px;border-radius:14px;background:linear-gradient(#f3f5fb,#d9dff0);border:3px solid var(--line);display:grid;place-items:center;overflow:hidden}.pvi i svg{width:100%;height:100%}
.pvi.f i{border-color:#f2d25c}.pvi.n i{border-color:#b9cbff}
#f{background:light-dark(#f4f6fc,#121a40);border:3px solid var(--line);border-radius:22px;padding:18px!important;max-width:640px;margin:0 auto!important}
#f .btn.go{min-height:58px;font-size:21px;padding:10px 36px}
.prog{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}.prog i{width:22px;height:8px;border-radius:4px;background:rgba(255,255,255,.22)}.prog i.d{background:#14a05a}.prog i.c{background:#ffd400;box-shadow:0 0 10px #ffd400}
.lfly{position:fixed;inset:0;z-index:80;display:grid;place-items:center;pointer-events:none;background:radial-gradient(circle,rgba(20,26,51,.35),rgba(20,26,51,.55));animation:lfin .25s ease-out}
.lfly .lin{display:grid;justify-items:center;gap:14px}
.lfly .ray{position:absolute;width:420px;height:420px;border-radius:50%;background:repeating-conic-gradient(rgba(255,212,0,.35) 0 10deg,transparent 10deg 24deg);animation:lspin 6s linear infinite;-webkit-mask:radial-gradient(circle,#000 30%,transparent 70%);mask:radial-gradient(circle,#000 30%,transparent 70%)}
.lfly .lft{position:relative;width:118px;height:150px;border-radius:18px;border:5px solid #fff;background:linear-gradient(#ffe766,#ffc400);color:#141a33;display:grid;place-items:center;font:800 92px/1 "Baloo 2",sans-serif;box-shadow:0 10px 0 #c9a600,0 0 60px rgba(255,212,0,.8);animation:lpop .6s cubic-bezier(.2,1.6,.4,1) both;transition:transform .6s cubic-bezier(.5,0,.75,.5)}
.lfly .lft::before{content:"";position:absolute;top:-17px;left:50%;transform:translateX(-50%);width:40px;height:12px;border-radius:5px 5px 0 0;background:#fff}
.lfly p{position:relative;margin:0;background:#fff;color:#141a33;font:800 26px "Baloo 2",sans-serif;padding:6px 22px;border-radius:99px;box-shadow:0 5px 0 rgba(0,0,0,.2);animation:lpop .5s .15s cubic-bezier(.2,1.6,.4,1) both;transition:opacity .3s}
.lfly.go{background:transparent;transition:background .5s}.lfly.go p,.lfly.go .ray{opacity:0}
@keyframes lfin{from{opacity:0}}@keyframes lpop{from{transform:scale(.2) rotate(-12deg);opacity:0}}@keyframes lspin{to{transform:rotate(360deg)}}
</style>
<main id="stage">'''

LETTER_FLY = r'''
/* Batterie rechargée : la lettre s'affiche en grand puis rejoint sa batterie */
async function letterFly(k){const cell=$$('#bat .cell')[k];if(!cell||matchMedia('(prefers-reduced-motion: reduce)').matches){bat();return}
  const o=document.createElement('div');o.className='lfly';o.innerHTML=`<div class="lin"><div class="ray"></div><div class="lft">${DIG[k]}</div><p>Batterie rechargée !</p></div>`;document.body.append(o);
  await sleep(1150);const t=o.querySelector('.lft'),a=t.getBoundingClientRect(),b=cell.getBoundingClientRect();
  o.classList.add('go');t.style.transform=`translate(${b.x+b.width/2-(a.x+a.width/2)}px,${b.y+b.height/2-(a.y+a.height/2)}px) scale(${(b.height/a.height).toFixed(2)})`;
  await sleep(600);o.remove();bat();tone(1318,.12,'triangle')}
async function win(k,t){'''


EXTRA_JS = r"""
/* Partie en cours : sauvegardée sur ce PC pour pouvoir la reprendre (14 jours maximum) */
const Run={
  get(){try{const r=JSON.parse(localStorage.getItem('atelier_run')||'null');return r&&Array.isArray(r.f)&&Date.now()-r.ts<14*864e5?r:null}catch(e){return null}},
  save(){if(S.prof||!S.t0||S.over)return;try{localStorage.setItem('atelier_run',JSON.stringify({n:S.name,du:S.duo?1:0,pk:PK,f:S.found,el:Date.now()-S.t0,pe:S.pen,ts:Date.now()}))}catch(e){}},
  clear(){try{localStorage.removeItem('atelier_run')}catch(e){}}
};
addEventListener('pagehide',()=>Run.save());document.addEventListener('visibilitychange',()=>{if(document.hidden)Run.save()});
function resumeRun(R){PK=R.pk==='B'?'B':'A';C=PARC[PK];setMode();prepRun();S.found=STEPS.map((_,k)=>!!R.f[k]);S.lastN=S.found.filter(Boolean).length;bat();
  $('#pc').textContent='Parcours '+PK+(SET.express?' express':'');S.duo=!!R.du;S.name=R.n;penReset();if(R.pe){S.pen=R.pe;const p=$('#pen');p.hidden=false;p.textContent='+'+S.pen+' s'}
  S.over=false;S.t0=Date.now()-R.el;S.ax=500;S.ay=615;clearInterval(S.timer);S.timer=setInterval(tick,500);tick();sfx.ok();mapView();setTimeout(()=>say(`Te revoilà, ${S.name} ! On reprend là où tu t'étais arrêté.`,'happy'),400)}
/* Export des résultats de ce PC (fichier CSV qui s'ouvre avec Excel) */
function csvDl(name,rows){const c=rows.map(r=>r.map(v=>{v=String(v??'');return /[;"\n\r]/.test(v)?'"'+v.replace(/"/g,'""')+'"':v}).join(';')).join('\r\n');
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['﻿'+c],{type:'text/csv;charset=utf-8'}));a.download=name;document.body.append(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},1000)}
const mmss=s=>s==null||s===''?'':`${Math.floor(s/60)} min ${String(s%60).padStart(2,'0')} s`;
async function exportRes(){const T=document.title;
  const sc=await Store.list('scores'),st=await Store.list('stats');
  const rows=[['Jeu','Type','Date','Nom','Duo','Parcours','Temps total','Temps total (s)','Pénalités (s)','Épreuve','Erreurs','Indices','Temps sur l\'épreuve (s)'],
   ...sc.map(x=>[T,'Partie terminée',x.d,x.n,x.du?'oui':'non',x.p||'',mmss(x.t),x.t,x.pe,'','','','']),
   ...st.map(x=>[T,'Épreuve réussie',x.d,'','',x.p||'','','','',x.s,x.e,x.h,x.t])];
  if(rows.length<2)return say('Aucun résultat n\'est encore enregistré sur ce PC pour ce jeu.','sad');
  csvDl(`resultats-atelier-en-panne-${STEPS.length}-epreuves-${today()}.csv`,rows);say('Le fichier des résultats est téléchargé. Il s\'ouvre avec Excel.','happy')}
/* Fiche enseignant imprimable : programme et correctif des parcours A et B */
window.PROG_LINKS=/*PROGLINKS*/[];
function fiche(){
  newScn();clearInterval(S.timer);stopLb();S.t0=0;$('#clock').textContent='00:00';onDrop=()=>{};const PL=window.PROG_LINKS||[],keep=PK;
  const par=['A','B'].map(pk=>{C=PARC[pk];setMode();prepRun();return {pk,w:S.word,steps:STEPS.map((f,k)=>{const si=ALL.indexOf(f);let so='';try{so=SOLS[si]()}catch(e){}return {n:NAMES[si],so}})}});
  C=PARC[keep];setMode();prepRun();
  stage.innerHTML=`<section class="scene fiche"><div class="row noprint" style="margin:0 0 14px;justify-content:space-between"><button class="btn sec" id="back">← Menu prof</button><button class="btn go" id="prt">🖨 Imprimer la fiche</button></div>
  <p class="fk">FICHE ENSEIGNANT · ESCAPE GAME</p><h2>${esc(document.title)}</h2>
  <p class="fmeta">${STEPS.length} épreuves · Guide : Boulon · Deux parcours (A et B, le B est plus difficile) · Pénalités : +10 s par erreur, +20 s par indice.</p>
  ${PL.length?`<h3>Lien avec le programme (référentiel FMTTN)</h3><table class="ft"><thead><tr><th>Année</th><th>Champ</th><th>Attendu</th><th>Épreuves</th></tr></thead><tbody>${PL.map(p=>`<tr><td>${esc(p.an)}</td><td>${esc(p.ch)}</td><td>${esc(p.t)}</td><td>${esc(p.st.join(', '))}</td></tr>`).join('')}</tbody></table>`:''}
  ${par.map(P=>`<h3>Parcours ${P.pk} : correctif</h3>${P.steps.map((x,k)=>`<div class="fst"><h4>${k+1}. ${esc(x.n)}</h4><div>${x.so||'à voir en jeu avec le mode correctif.'}</div></div>`).join('')}<div class="fst"><h4>Final : la boîte à outils</h4><p>Mot secret : <b>${esc(P.w)}</b></p></div>`).join('')}
  </section>`;
  $('#back').onclick=profPanel;$('#prt').onclick=()=>print();say('Voici la fiche enseignant. Clique sur « Imprimer la fiche ».','ok');
}
"""

FICHE_CSS = r"""
.resume{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;background:#fff8d6;border:3px solid #ffd400;border-radius:20px;padding:12px 16px;margin:0 auto 14px;max-width:640px;text-align:left}
.resume .ri{width:44px;height:44px;border-radius:50%;background:#ffd400;display:grid;place-items:center;font-size:20px;flex:none}
.resume .rt{flex:1;min-width:180px;display:grid}.resume .rt b{font:800 19px "Baloo 2",sans-serif}.resume .rt span{color:var(--mut);font-weight:800}
.fiche .fk{margin:0;font-weight:900;letter-spacing:.08em;color:var(--blue);font-size:13px}
.fiche h2{font-size:clamp(28px,4vw,40px);margin:2px 0 6px}.fiche h3{font-size:24px;margin:20px 0 8px}.fiche .fmeta{margin:0;color:var(--mut);font-weight:700}
.ft{width:100%;border-collapse:collapse;font-size:15px}.ft th,.ft td{border:1.5px solid var(--line);padding:6px 9px;text-align:left;vertical-align:top}.ft th{background:light-dark(#f4f6fc,#121a40)}
.fst{border:2px solid var(--line);border-radius:14px;padding:10px 16px;margin:10px 0;break-inside:avoid;text-align:left}.fst h4{font:800 20px "Baloo 2",sans-serif;margin:0 0 4px}.fst p{margin:4px 0}
@media print{.top,.bot,.noprint,#idle,.lfly{display:none!important}body{background:#fff!important}.layout{display:block!important;padding:0!important;max-width:none!important}.scene{box-shadow:none!important;border:0!important;padding:0!important;animation:none!important}.fiche{font-size:12.5px}}
"""

def extras(s):
    s = rep(s, '.prog{display:flex;', FICHE_CSS + '.prog{display:flex;')
    s = rep(s, "async function letterFly(k){", EXTRA_JS + "async function letterFly(k){")
    s = rep(s, "const S={pen:0,", "const S={over:false,sv:0,pen:0,")
    s = rep(s, "function tick(){if(S.t0)$('#clock').textContent=fmt(Math.floor((Date.now()-S.t0)/1000))}",
               "function tick(){if(!S.t0)return;$('#clock').textContent=fmt(Math.floor((Date.now()-S.t0)/1000));if(Date.now()-S.sv>4000){S.sv=Date.now();Run.save()}}")
    s = rep(s, "const my=SCN;if(S.found[k])return;S.found[k]=true;if(!S.prof)Store.add('stats'",
               "const my=SCN;if(S.found[k])return;S.found[k]=true;Run.save();if(!S.prof)Store.add('stats'")
    s = rep(s, "async function openBox(){done=true;", "async function openBox(){done=true;S.over=true;Run.clear();")
    s = rep(s, "penReset();S.t0=Date.now();S.ax=500;S.ay=615;clearInterval(S.timer);S.timer=setInterval(tick,500);mapView()};",
               "penReset();S.over=false;S.t0=Date.now();S.ax=500;S.ay=615;clearInterval(S.timer);S.timer=setInterval(tick,500);Run.save();mapView()};")
    s = rep(s, "$('#restart').onclick=()=>{if(!arm){arm=true;$('#restart').textContent='Sûr ? Clique encore pour tout recommencer (la partie sera perdue)';return}home()};",
               "$('#restart').onclick=()=>{if(!arm){arm=true;$('#restart').textContent='Sûr ? Clique encore pour tout recommencer (la partie sera perdue)';return}Run.clear();home()};")
    # accueil : encadré « Reprendre la partie »
    s = rep(s, '<p class="pvh">Ce qui t\'attend</p>', '<div id="resume"></div><p class="pvh">Ce qui t\'attend</p>')
    s = rep(s, "  $('#tp').onclick=profPanel;$('#nm').focus();",
               "  $('#tp').onclick=profPanel;$('#nm').focus();\n  const R0=S.prof?null:Run.get();\n"
               "  if(R0){const nf=R0.f.filter(Boolean).length;$('#resume').innerHTML=`<div class=\"resume\"><span class=\"ri\" aria-hidden=\"true\">⏸</span><div class=\"rt\"><b>Une partie n'est pas terminée</b><span>${esc(R0.n)} · parcours ${R0.pk==='B'?'B':'A'} · ${nf} batterie${nf>1?'s':''} sur ${STEPS.length} · ${fmt(Math.floor(R0.el/1000))}</span></div><button type=\"button\" class=\"btn go\" id=\"rsm\">▶ Reprendre la partie</button><button type=\"button\" class=\"plink\" id=\"rsx\">Effacer</button></div>`;\n"
               "    $('#rsm').onclick=()=>resumeRun(R0);let ra=false;$('#rsx').onclick=()=>{if(!ra){ra=true;$('#rsx').textContent='Sûr ? Clique encore';return}Run.clear();$('#resume').innerHTML=''}}")
    # mode prof : export + fiche
    s = rep(s, '<button class="btn sec" id="vSt">Statistiques des épreuves</button></div>',
               '<button class="btn sec" id="vSt">Statistiques des épreuves</button><button class="btn sec" id="vEx">⬇ Exporter les résultats (Excel)</button><button class="btn sec" id="vFi">🖨 Fiche enseignant</button></div>')
    s = rep(s, "$('#vLb').onclick=lbView;", "$('#vLb').onclick=lbView;$('#vEx').onclick=exportRes;$('#vFi').onclick=fiche;")
    return s

def design(s):
    s = rep(s, '</style>\n<main id="stage">', DESIGN_CSS)
    # animation de la batterie rechargée
    s = rep(s, "async function win(k,t){", LETTER_FLY)
    s = rep(s, "sfx.ok();bat();anim('jump');", "sfx.ok();letterFly(k);anim('jump');")
    # barre de progression dans l'en-tête de chaque épreuve
    s = rep(s, "<span class=\"kind ${kind}\">${sd?.lb||'Épreuve '+(k+1)} · ${kind==='f'?'Atelier technique (FMTT)':'Numérique'}</span><h2>${title}</h2>",
               "<span class=\"kind ${kind}\">${sd?.lb||'Épreuve '+(k+1)} · ${kind==='f'?'Atelier technique (FMTT)':'Numérique'}</span><h2>${title}</h2><div class=\"prog\" aria-hidden=\"true\">${STEPS.map((_,i)=>`<i class=\"${S.found[i]?'d':i===k?'c':''}\"></i>`).join('')}</div>")
    # accueil : « Ce qui t'attend » avec les dessins des postes de l'atelier
    s = rep(s, '<form id="f" style="display:grid;gap:12px;justify-items:center;margin:0">',
               '<p class="pvh">Ce qui t\'attend</p><div class="pv">${STEPS.map((f,i)=>{const ai=ALL.indexOf(f),sd=ST[ai];return `<div class="pvi ${[1,3,5,7,9,10].includes(ai)?\'n\':\'f\'}"><i><svg viewBox="-112 -84 224 172" aria-hidden="true">${sd?sd.d():\'\'}</svg></i>${i+1}. ${NAMES[ai]}</div>`}).join(\'\')}</div>'
               '<form id="f" style="display:grid;gap:12px;justify-items:center;margin:0">')
    # bouton « Accueil » dans la barre du haut (retour au portail)
    s = rep(s, '<button class="snd" id="mp" style="display:none">Menu prof</button>',
               '<a class="snd home" id="home" href="../index.html" title="Retour à l’accueil des escape games">🏠<span class="hl"> Accueil</span></a><button class="snd" id="mp" style="display:none">Menu prof</button>')
    s = rep(s, "async function letterFly(k){",
               "$('#home').onclick=()=>Run.save();$('#home').title='Retour à l’accueil des escape games (ta partie est gardée : tu pourras la reprendre)';\nasync function letterFly(k){")
    s = rep(s, '.prog{display:flex;', '.snd.home{text-decoration:none;display:inline-flex;align-items:center;gap:2px;background:#ffd400;color:#141a33;border-color:#ffd400}.snd.home:hover{background:#ffe766}@media(max-width:600px){.snd.home .hl{display:none}}@media(max-width:1400px){.bat:has(.cell:nth-child(8))~.tools .snd.home .hl{display:none}.bat:has(.cell:nth-child(8))~.tools .snd.home{font-size:20px;padding:0 10px}.top:has(.cell:nth-child(8)){column-gap:12px;padding-left:16px;padding-right:16px}.top:has(.cell:nth-child(8)) .tools{gap:6px}.top:has(.cell:nth-child(8)) .bat{padding:6px 6px 4px}}\n.prog{display:flex;')
    # écran final : lien vers les autres escape games
    s = rep(s, '<button class="btn" id="again">Nouvelle partie</button></div>',
               '<button class="btn" id="again">Nouvelle partie</button><a class="btn sec" href="../index.html" style="text-decoration:none">🏠 Autres escape games</a></div>')
    s = extras(s)
    return s

base = design(base)

# ---------- Cinématiques et nouveau design des deux versions (comme « Le robot trieur ») ----------
# Lecteur commun : cine/cine.js et cine/cine.css. Scènes et décor de l'atelier : atelier10/cine.js
# (window.ATELIER10 pour la version 10 min, window.ATELIER30 pour la version 25-30 min). Style : atelier10/look.css.
cine_js = (SRC / "cine" / "cine.js").read_text(encoding="utf-8")
cine_css = (SRC / "cine" / "cine.css").read_text(encoding="utf-8")
at_js = (SRC / "atelier10" / "cine.js").read_text(encoding="utf-8")
at_css = (SRC / "atelier10" / "look.css").read_text(encoding="utf-8")
for nom, code in (("cine/cine.js", cine_js), ("atelier10/cine.js", at_js)):
    if "</script" in code:
        sys.exit(f"{nom} contient « </script » (interdit)")
def cinema(s, glob):
    s = rep(s, '</style>\n<main id="stage">', cine_css + "\n" + at_css + '</style>\n<main id="stage">')
    s = rep(s, '<main id="stage"></main>\n</div>\n\n<script>\n',
               '<main id="stage"></main>\n</div>\n\n<script>\n' + cine_js + '\n</script>\n<script>\n' + at_js + '\n</script>\n<script>\n')
    s = rep(s, "const S={over:false,sv:0,", "const S={over:false,sv:0,seen:{},")
    # décor, classes du body et fonction cine() : jouée une fois par partie, jamais en mode prof, chrono en pause
    s = rep(s, "const stage=$('#stage');", r"""const stage=$('#stage');
/* Cinématiques (window.CINE) et nouveau design (window.""" + glob + r""") */
const CN=window.CINE,AT=window.""" + glob + r"""||{};if(CN)CN.muted=()=>!S.sound;
if(AT.look)document.body.classList.add(...AT.look.split(' '));
if(AT.decor)document.body.insertAdjacentHTML('afterbegin',`<div id="decor" aria-hidden="true">${AT.decor}</div>`);
function cine(key,sc,where,title){if(!CN||!sc||S.prof||S.seen[key])return null;S.seen[key]=1;return CN.timed(d=>{if(S.t0)S.t0+=d},sc,where,title)}
/* vidéo suivante chargée d'avance, s'il y en a une (sans effet pour les scènes dessinées) */
function avance(sc,ms=4000){if(CN&&CN.preload&&sc&&!S.prof)setTimeout(()=>CN.preload(sc),ms)}
avance((AT.intro||{}).scene,300);""")
    # introduction : après « C'est parti ! », avant le plan de l'atelier
    s = rep(s, "S.timer=setInterval(tick,500);Run.save();mapView()};",
               "S.timer=setInterval(tick,500);Run.save();S.seen={};avance(((AT.steps||{})[(AT.order||[])[0]]||{}).scene);const I0=AT.intro||{},ci=cine('intro',I0.scene,I0.place,I0.title);if(ci)ci.then(()=>{if(S.t0&&!S.over)mapView()});else mapView()};")
    s = rep(s, "function resumeRun(R){PK=", "function resumeRun(R){S.seen={intro:1};PK=")
    # chaque épreuve : sa cinématique la première fois qu'on l'ouvre
    s = rep(s, "function go(i){(STEPS[i]||final)(i)}",
               "function go(i){const ai=STEPS[i]?ALL.indexOf(STEPS[i]):-1,sc=(AT.steps||{})[ai];if(sc){const cs=cine('s'+ai,sc.scene,sc.place,sc.title);if(cs){cs.then(()=>go(i));return}}const os=AT.order||[],no=os[os.indexOf(ai)+1];if(ai>=0)avance(no===undefined?(AT.final||{}).scene:(AT.steps[no]||{}).scene);(STEPS[i]||final)(i)}")
    # mot secret : cinématique de la boîte à outils, puis cinématique de victoire avant le diplôme
    s = rep(s, "function final(){\n  const my=newScn();",
               "function final(){\n  const F0=AT.final||{},cf=cine('final',F0.scene,F0.place,F0.title);if(cf){cf.then(final);return}avance(F0.winScene);\n  const my=newScn();")
    s = rep(s, "$('#shk').setAttribute('transform','translate(0 -22)');await sleep(700);",
               "$('#shk').setAttribute('transform','translate(0 -22)');await sleep(700);if(CN&&AT.final&&AT.final.winScene&&!S.prof)await CN.play(AT.final.winScene,AT.final.winPlace,AT.final.winTitle);")
    return s

# ---------- Version complète : 25 à 30 minutes ----------
full = common(base, "25-30 min", "25 à 30 minutes", False)
full = cinema(full, "ATELIER30")
(OUT / "melange-atelier-en-panne-25-30min.html").write_text(full, encoding="utf-8")
print("OK melange-atelier-en-panne-25-30min.html")

# ---------- Version courte : 10 minutes ----------
s = common(base, "10 min", "10 minutes", True)
s = s.replace("'atelier_", "'atelier10_")              # classement et réglages séparés de la version longue
s = rep(s, "const EXI=[0,1,4,8,9];", "const EXI=[0,1,7,8];")   # sécurité, mot de passe, messages piégés, circuit
s = rep(s, "PARC.A.exScr='OTRBO';PARC.A.exWord='ROBOT';PARC.A.exHint='C\\'est ce que je suis !';",
           "PARC.A.exScr='LIPE';PARC.A.exWord='PILE';PARC.A.exHint='Dans un circuit, c\\'est elle qui donne l\\'énergie au moteur.';")
s = rep(s, "PARC.B.exScr='LBECA';PARC.B.exWord='CABLE';PARC.B.exHint='Ce qui relie la pile au moteur dans un circuit électrique : un…';",
           "PARC.B.exScr='ECOD';PARC.B.exWord='CODE';PARC.B.exHint='Un mot de passe, c\\'est un peu comme un … secret.';")
s = rep(s, "let LB={day:true,mode:'c',timer:0};", "let LB={day:true,mode:'x',timer:0};")
s = rep(s, "la sécurité à l'atelier, les outils, les matériaux conducteurs, les symboles électriques et les circuits.",
           "la sécurité à l'atelier et les circuits électriques.")
s = rep(s, "les mots de passe, le matériel et les logiciels, les infos fiables, les arnaques et la programmation (boucles et conditions).",
           "les mots de passe et les messages piégés (arnaques).")

s = cinema(s, "ATELIER10")
(OUT / "melange-atelier-en-panne-10min.html").write_text(s, encoding="utf-8")
print("OK melange-atelier-en-panne-10min.html")
