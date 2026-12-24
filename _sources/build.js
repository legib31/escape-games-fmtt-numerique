/* Construit les escape games autonomes (un seul fichier HTML chacun) et le portail.
   Utilisation :  node build.js     (depuis le dossier _sources)
   - lit engine.css, engine.js et chaque fichier games/*.js
   - écrit ../jeux/<nom>.html et ../index.html */
const fs=require('fs'),path=require('path'),vm=require('vm'),cp=require('child_process');
/* Les deux versions de « L'atelier en panne » sont fabriquées par atelier.py */
try{cp.execSync('python atelier.py',{cwd:__dirname,stdio:'inherit'})}catch(e){console.warn('ATTENTION : python atelier.py a échoué, les ateliers ne sont pas mis à jour.')}
const PROG=require('./programme.js');
/* Liens avec le programme d'un jeu, pour la fiche enseignant */
const linksFor=id=>Object.entries(PROG.MAP[id]||{}).map(([it,st])=>{const i=PROG.items.find(x=>x.id===it),c=PROG.champs.find(x=>x.id===i.c);return {an:i.an,ch:(c.chap?c.chap+' · ':'')+c.nom,t:i.t,st}}).sort((a,b)=>PROG.items.findIndex(x=>x.t===a.t)-PROG.items.findIndex(x=>x.t===b.t));
const SRC=__dirname,OUT=path.join(SRC,'..','jeux');
fs.mkdirSync(OUT,{recursive:true});
const css=fs.readFileSync(path.join(SRC,'engine.css'),'utf8');
const js=fs.readFileSync(path.join(SRC,'engine.js'),'utf8');
/* Cinématiques des jeux « 10 min » (cine/) : ajoutées seulement aux jeux qui utilisent window.CINE */
const cineJs=fs.readFileSync(path.join(SRC,'cine','cine.js'),'utf8'),cineCss=fs.readFileSync(path.join(SRC,'cine','cine.css'),'utf8');
const FILMDIR=path.join(SRC,'..','cinematiques');fs.mkdirSync(FILMDIR,{recursive:true});
/* Vidéos 3D annoncées par un jeu mais pas encore fabriquées : simple rappel, le dessin est montré à la place */
/* Jeux dont TOUTES les cinématiques sont en vidéo 3D : eux seuls portent la mention « Vidéos retravaillées » sur le portail */
const COMPLET=new Set(),AVANCE={};      /* AVANCE[jeu] = {faites,total,reste} : sert à la page d'accueil GitHub (README.md) */
const videos=(nom,scenes)=>{const v=scenes.filter(s=>s&&s.video).map(s=>path.basename(s.video.src)),m=v.filter(f=>!fs.existsSync(path.join(FILMDIR,'video',f)));if(v.length)console.log('   vidéos 3D',nom,`: ${v.length-m.length} / ${v.length}`+(m.length?' — pas encore : '+m.join(', '):''));
  AVANCE[nom]={faites:v.length-m.length,total:scenes.filter(Boolean).length,reste:m.map(f=>f.slice(nom.length+1).replace(/\.mp4$/,''))};
  if(scenes.length&&!m.length&&scenes.every(s=>s&&s.video))COMPLET.add(nom)};
/* Polices intégrées dans chaque page (alphabet latin), pour que tout marche aussi sans internet */
const FONTS=(()=>{const L=JSON.parse(fs.readFileSync(path.join(SRC,'fonts','fonts.json'),'utf8')),by={};
  for(const f of L){const k=f.family+'|'+f.file;(by[k]=by[k]||{...f,w:[]}).w.push(+f.weight)}
  return '<style>'+Object.values(by).map(f=>`@font-face{font-family:'${f.family}';font-style:normal;font-display:swap;font-weight:${Math.min(...f.w)===Math.max(...f.w)?f.w[0]:Math.min(...f.w)+' '+Math.max(...f.w)};src:url(data:font/woff2;base64,${fs.readFileSync(path.join(SRC,'fonts',f.file)).toString('base64')}) format('woff2');unicode-range:${f.range}}`).join('')+'</style>'})();
const GFONTS=/<link rel="preconnect" href="https:\/\/fonts\.googleapis\.com">\s*<link href="https:\/\/fonts\.googleapis\.com\/css2[^"]*" rel="stylesheet">/;

/* Une ligne « /* @inclure dossier/fichier.js *\/ » dans un jeu est remplacée par ce fichier (code partagé entre deux jeux) */
const inclure=s=>s.replace(/^\/\* @inclure (\S+) \*\/$/gm,(m,f)=>fs.readFileSync(path.join(SRC,f),'utf8'));
const cards=[];
for(const f of fs.readdirSync(path.join(SRC,'games')).filter(f=>f.endsWith('.js')).sort()){
  const code=inclure(fs.readFileSync(path.join(SRC,'games',f),'utf8'));
  /* lecture des métadonnées du jeu (sans navigateur) */
  const sb={window:{},console};vm.createContext(sb);
  const usesCine=/\bCINE\b/.test(code);
  try{if(usesCine)vm.runInContext(cineJs,sb);vm.runInContext(code,sb)}catch(e){console.error('ERREUR dans',f,':',e.message);process.exitCode=1;continue}
  const G=sb.window.GAME;if(!G){console.error('Pas de window.GAME dans',f);continue}
  const name=f.replace(/\.js$/,'');
  if(G.final.word.length!==G.steps.length)console.warn(`ATTENTION ${f} : mot final de ${G.final.word.length} lettres pour ${G.steps.length} épreuves`);
  const html=`<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${G.title}</title>
${FONTS}
<style>
${css}
${usesCine?cineCss:''}
${G.css||''}
</style>
</head>
<body>
<script>window.PROG_LINKS=${JSON.stringify(linksFor(name))};</script>${usesCine?`
<script>
${cineJs}
</script>`:''}
<script>
${code}
</script>
<script>
${js}
</script>
</body>
</html>
`;
  fs.writeFileSync(path.join(OUT,name+'.html'),html);
  console.log('OK',name+'.html',`(${G.steps.length} épreuves, ${Math.round(html.length/1024)} Ko)`);
  videos(name,[(G.intro||{}).scene,...G.steps.map(s=>s.scene),(G.final||{}).scene,(G.final||{}).winScene]);
  /* Page des cinématiques du jeu, à regarder sans jouer : ../cinematiques/<nom>.html */
  if(usesCine){const th=G.theme||{};
    fs.writeFileSync(path.join(FILMDIR,name+'.html'),`<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Cinématiques — ${G.title}</title>
${FONTS}
<style>
:root{--acc:${th.acc||'#2346d6'};--accd:${th.accd||'#13287f'};--hl:${th.hl||'#ffd400'}}
body{margin:0;background:#0b1024;font-family:Nunito,sans-serif}
${cineCss}
${G.css||''}
</style>
</head>
<body>
<script>
${cineJs}
</script>
<script>
${code}
</script>
<script>
(function(){const G=window.GAME,I=G.intro||{},F=G.final||{};
CINE.film([{sc:I.scene,where:I.place||I.kicker,title:I.title,label:'Introduction'}]
  .concat(G.steps.map((s,k)=>({sc:s.scene,where:(s.place||'').replace(/^Épreuve \\d+ · /,''),title:s.title||s.name,label:'Épreuve '+(k+1)})))
  .concat([{sc:F.scene,where:F.place,title:F.title,label:'Final'},{sc:F.winScene,where:F.winPlace,title:F.winTitle||'Mission accomplie !',label:'Victoire'}]),
  {kicker:${JSON.stringify((G.portal&&{f:'FMTT',n:'Numérique',mix:'Mélange'}[G.portal.tab])||'Escape game')},title:G.title+(G.duration?' · '+G.duration:''),back:'../jeux/${name}.html'});
document.title='Cinématiques — '+G.title;})();
</script>
</body>
</html>
`);console.log('OK cinematiques/'+name+'.html')}
  if(G.portal)cards.push({file:'jeux/'+name+'.html',title:G.title,duration:G.duration,n:G.steps.length,guide:G.guide.name,steps:G.steps.map(x=>x.name),store:'eg_'+G.id+'_',...G.portal,acc:(G.theme||{}).acc});
}
/* Escape games « aventures » : moteur des escape games de maths 1re (copié dans aventures/ : engine.js, engine.css, helpers.js).
   Chaque fichier aventures/games/<nom>.js devient ../jeux/<nom>.html, et ../cinematiques/<nom>.html (ses cinématiques à regarder). Voir LISEZMOI.md. */
const AV=path.join(SRC,'aventures');
if(fs.existsSync(path.join(AV,'games'))){
  const rd=f=>fs.readFileSync(path.join(AV,f),'utf8');
  const avH=rd('helpers.js'),avCss=rd('engine.css'),avJs=rd('engine.js'),avFilm=rd('film.js');
  const FILM=path.join(OUT,'..','cinematiques');if(!fs.existsSync(FILM))fs.mkdirSync(FILM);
  for(const f of fs.readdirSync(path.join(AV,'games')).filter(f=>f.endsWith('.js')).sort()){
    const code=fs.readFileSync(path.join(AV,'games',f),'utf8');
    if(code.includes('</script')){console.error('ERREUR aventures/'+f+' : contient « </script » (interdit)');process.exitCode=1;continue}
    const sb={window:{},console,Math,Date,JSON};vm.createContext(sb);
    try{vm.runInContext(avH,sb);vm.runInContext(code,sb)}catch(e){console.error('ERREUR dans aventures/'+f,':',e.message);process.exitCode=1;continue}
    const G=sb.window.GAME;if(!G){console.error('Pas de window.GAME dans aventures/'+f);continue}
    const warn=m=>console.warn('ATTENTION aventures/'+f+' :',m);
    G.steps.forEach((s,i)=>{const w=`verrou ${i+1} (${s.title})`;
      if(s.code==null)warn(w+' sans chiffre « code »');if(!s.hint)warn(w+' sans indice');
      if(s.type==='qcm')s.qs.forEach((q,j)=>{const oks=[].concat(q.ok);if(!oks.length||!oks.every(o=>o>=0&&o<q.c.length))warn(`${w}, question ${j+1} : « ok » hors des choix`)});
      if(s.type==='sort'){const ids=s.bins.map(b=>b.id);s.items.forEach(it=>[].concat(it.b).forEach(b=>{if(!ids.includes(b))warn(`${w} : bac inconnu « ${b} »`)}))}
      if(s.type==='hotspot'){const keys=[...s.svg.matchAll(/data-h="([^"]+)"/g)].map(m=>m[1]);Object.keys(s.spots).forEach(k=>{if(!keys.includes(k))warn(`${w} : zone « ${k} » absente du dessin`)})}
      if(s.type==='custom'&&typeof s.render!=='function')warn(w+' : type custom sans render()')});
    const name=f.replace(/\.js$/,''),th=G.theme||{};
    const page=extra=>`<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<meta name="theme-color" content="${(th.vars||{})['--bg1']||'#070b1f'}">
<title>${G.title}</title>
${FONTS}
${th.fonts?`<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?${th.fonts}&display=swap" rel="stylesheet">`:''}
<style>
${avCss}
${G.css||''}
</style>
</head>
<body>
<noscript>Ce jeu a besoin de JavaScript.</noscript>
<script>
${avH}
</script>
<script>
${code}
</script>
<script>
${avJs}
</script>${extra?`
<script>
${extra}
</script>`:''}
</body>
</html>
`;
    const html=page('');
    fs.writeFileSync(path.join(OUT,name+'.html'),html);
    console.log('OK',name+'.html',`(aventure, ${G.steps.length} verrous, ${Math.round(html.length/1024)} Ko)`);
    videos(name,[...G.steps.map(s=>s.scene),(G.final||{}).scene]);
    /* Page pour regarder les cinématiques du jeu sans y jouer : ../cinematiques/<nom>.html */
    fs.writeFileSync(path.join(FILM,name+'.html'),page(avFilm));
    if(G.portal)cards.push({file:'jeux/'+name+'.html',title:G.title,duration:(G.duration||15)+' min',n:G.steps.length,guide:G.guide.name,steps:G.steps.map(x=>x.title),...G.portal,acc:(th.vars||{})['--acc']});
  }
}
/* Jeux écrits à la main (hors moteur) */
for(const f of fs.readdirSync(path.join(SRC,'portail')).filter(f=>f.endsWith('.json')))cards.push(JSON.parse(fs.readFileSync(path.join(SRC,'portail',f),'utf8')));
const tpl=fs.readFileSync(path.join(SRC,'portail.html'),'utf8');
cards.sort((a,b)=>(a.order||50)-(b.order||50));
for(const c of cards)c.id=path.basename(c.file,'.html');
/* Ateliers : liens avec le programme pour la fiche enseignant */
for(const c of cards.filter(c=>c.store&&c.store.startsWith('atelier'))){const f=path.join(SRC,'..',c.file);let h=fs.readFileSync(f,'utf8');
  if(h.includes('/*PROGLINKS*/[]'))h=h.replace('/*PROGLINKS*/[]',JSON.stringify(linksFor(c.id)));else console.warn('PROGRAMME : repère absent dans',c.file);
  if(GFONTS.test(h))h=h.replace(GFONTS,()=>FONTS);else console.warn('POLICES : lien Google Fonts absent dans',c.file);
  fs.writeFileSync(f,h)}
/* Cinématiques de « L'atelier en panne » (atelier10/cine.js) : ../cinematiques/melange-atelier-en-panne-10min.html et -25-30min.html */
{const f=path.join(SRC,'atelier10','cine.js');if(fs.existsSync(f)){const atJs=fs.readFileSync(f,'utf8'),sb={window:{},console};vm.createContext(sb);vm.runInContext(cineJs,sb);vm.runInContext(atJs,sb);
 for(const [glob,name,sous] of [['ATELIER10','melange-atelier-en-panne-10min','version courte · 10 min'],['ATELIER30','melange-atelier-en-panne-25-30min','version complète · 25-30 min']]){
  {const A=sb.window[glob];videos(name,[A.intro.scene,...A.order.map(ai=>A.steps[ai].scene),A.final.scene,A.final.winScene])}
  fs.writeFileSync(path.join(FILMDIR,name+'.html'),`<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Cinématiques — L’atelier en panne · ${sous.split(' · ')[0]}</title>
${FONTS}
<style>
:root{--acc:#2346d6;--accd:#13287f;--hl:#ffd400}
body{margin:0;background:#0b1024;font-family:Nunito,sans-serif}
${cineCss}
</style>
</head>
<body>
<script>
${cineJs}
</script>
<script>
${atJs}
</script>
<script>
(function(){const A=window.${glob},I=A.intro,F=A.final;
CINE.film([{sc:I.scene,where:I.place,title:I.title,label:'Introduction'}]
  .concat(A.order.map((ai,k)=>({sc:A.steps[ai].scene,where:A.steps[ai].place,title:A.steps[ai].title,label:'Épreuve '+(k+1)})))
  .concat([{sc:F.scene,where:F.place,title:F.title,label:'Final'},{sc:F.winScene,where:F.winPlace,title:F.winTitle,label:'Victoire'}]),
  {kicker:'Mélange',title:'L’atelier en panne · ${sous}',back:'../jeux/${name}.html'});})();
</script>
</body>
</html>
`);console.log('OK cinematiques/'+name+'.html')}}}
/* Lien avec le programme : vérifie que chaque épreuve citée existe bien dans le jeu */
const norm=s=>s.replace(/[’']/g,"'");
for(const [id,m] of Object.entries(PROG.MAP)){const c=cards.find(x=>x.id===id);if(!c){console.warn('PROGRAMME : jeu inconnu',id);continue}
  for(const [it,st] of Object.entries(m)){if(!PROG.items.some(x=>x.id===it))console.warn('PROGRAMME : attendu inconnu',it,'dans',id);
    for(const s of st)if(!c.steps.some(x=>norm(x)===norm(s)))console.warn('PROGRAMME : épreuve introuvable «'+s+'» dans',id)}}
for(const c of cards){if(COMPLET.has(c.id))c.plus='Vidéos retravaillées';else delete c.plus}
for(const c of cards)if(!PROG.MAP[c.id])console.warn('PROGRAMME : aucun lien pour',c.id);
fs.writeFileSync(path.join(SRC,'..','index.html'),tpl.replace('/*CARDS*/[]',JSON.stringify(cards,null,1)).replace('/*PROG*/null',JSON.stringify(PROG)).replace('/*QRJS*/',fs.readFileSync(path.join(SRC,'qr.js'),'utf8').replace(/^if\(typeof module.*$/m,'')).replace('/*FONTS*/',()=>FONTS));
console.log('OK index.html ('+cards.length+' jeux)');
/* Page d'accueil du projet sur GitHub (../README.md) : ce qui est retravaillé, en cours ou pas encore, compté d'après les vidéos présentes.
   Ne pas la modifier à la main : elle est refaite à chaque construction. */
{const SITE='https://legib31.github.io/escape-games-fmtt-numerique/',SECT={fmtt:'FMTT',num:'Numérique',mix:'Mélange'};
 const NOTE={'num-donnees':'mentine_scenes.py','fmtt-manufacture':'manu_scenes.py','num-neon':'neon_scenes.py'};      /* scènes 3D déjà écrites, à calculer */
 const NOMS={'fmtt-mecanismes':{sens:'les engrenages du manège',vitesse:'le train fou',poulie:'poulies et courroie',levier:'le levier',cremaillere:'pignon et crémaillère',final:'la grande enseigne',intro:'l’introduction',victoire:'la victoire'}};
 const L=cards.map(c=>{const a=AVANCE[c.id]||{faites:0,total:0,reste:[]};return {...c,a,e:COMPLET.has(c.id)?0:a.faites?1:2,min:parseInt(c.duration)}}).sort((x,y)=>x.min-y.min||x.tab.localeCompare(y.tab)||(x.order||50)-(y.order||50));
 const reste=c=>c.e===0?'Rien, tout est fait':c.e===1?'À faire : '+c.a.reste.map(r=>(NOMS[c.id]||{})[r]||r).join(', '):NOTE[c.id]&&fs.existsSync(path.join(SRC,'cine3d',NOTE[c.id]))?'Scènes 3D écrites, vidéos à calculer':'Pas commencé';
 const tab=e=>'| Durée | Section | Jeu | Vidéos 3D | Reste à faire |\n|---|---|---|---|---|\n'+L.filter(c=>c.e===e).map(c=>`| ${c.duration} | ${SECT[c.tab]||''} | [**${c.title}**](${SITE}${c.file}) | [${c.a.faites} sur ${c.a.total}](${SITE}${c.film}) | ${reste(c)} |`).join('\n');
 const n=e=>L.filter(c=>c.e===e).length,bloc=(e,t)=>n(e)?`### ${t} (${n(e)})\n\n${tab(e)}\n\n`:'';
 fs.writeFileSync(path.join(SRC,'..','README.md'),`# Escape games FMTT et numérique

**[▶ Ouvrir le site pour jouer](${SITE})**

## Où en sont les vidéos 3D ?

| ✅ Retravaillés | 🟠 En cours | ⚪ Pas encore retravaillés |
|:---:|:---:|:---:|
| **${n(0)}** jeux | **${n(1)}** jeu${n(1)>1?'x':''} | **${n(2)}** jeu${n(2)>1?'x':''} |

${bloc(0,'✅ Retravaillés : toutes les cinématiques sont en vidéo 3D')}${bloc(1,'🟠 En cours')}${bloc(2,'⚪ Pas encore retravaillés')}Tous les jeux fonctionnent. Quand une vidéo 3D n’existe pas encore, le jeu montre sa cinématique dessinée à la place.

---

<sub>Page refaite par \`node build.js\` (dossier \`_sources\`), ne pas la modifier à la main. Mode d’emploi : [LISEZMOI](_sources/LISEZMOI.md).</sub>
`);console.log('OK README.md :',n(0),'retravaillés,',n(1),'en cours,',n(2),'pas encore')}
