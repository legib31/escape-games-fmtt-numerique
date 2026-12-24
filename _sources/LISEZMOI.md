# Escape games ISCN — sources

Les fichiers à donner aux élèves sont dans `../jeux/` et le portail est `../index.html`.
Ce dossier `_sources` sert seulement à les fabriquer.

## Reconstruire après une modification

```
cd "Escape games/_sources"
node build.js
```

Chaque fichier `games/<nom>.js` devient `../jeux/<nom>.html` (un seul fichier autonome :
moteur + jeu). Le portail `../index.html` est régénéré avec la liste des jeux.
La page d'accueil GitHub `../README.md` est refaite aussi : elle met en avant les jeux aux vidéos retravaillées, en cours ou pas encore
(compté d'après les vidéos présentes dans `../cinematiques/video/`). Ne pas la modifier à la main.
Les jeux écrits à la main (L'atelier en panne) sont décrits dans `portail/*.json`.
`node build.js` lance aussi `python atelier.py`, qui refabrique les deux versions de L'atelier en panne
à partir de l'original `Atelier en panne (2).html` (jamais modifié).
Les polices sont intégrées dans chaque page depuis `fonts/` : les jeux marchent sans internet.

## Écrire un jeu : l'objet `window.GAME`

Un fichier de jeu contient uniquement `window.GAME = { ... };` (JavaScript simple, pas de module,
jamais la chaîne `</script>`). Champs :

```js
window.GAME = {
  id: 'fmtt-horloge',            // unique, sert au stockage local (classement)
  title: 'La grande horloge',    // titre affiché
  duration: '15 min',            // durée estimée affichée partout
  portal: { tab:'fmtt'|'num'|'mix', order: 10, blurb:'2 phrases pour le portail', topics:'Engrenages · poulies', thumb:'<svg inner pour viewBox -60 -45 120 90>' },
  theme: { acc:'#e8590c', accd:'#8a3200', acc2:'#ffe8d6' },  // couleur principale, ombre foncée, teinte claire
  css: '...',                    // CSS propre au jeu (facultatif)
  freeOrder: false,              // true = épreuves dans n'importe quel ordre
  guide: {
    name: 'Tic-Tac',
    pitch: 1.2,                  // voix (synthèse vocale)
    svg: '<svg viewBox="0 0 200 250">… <path id="gm" transform="translate(100 95)" d="M-12 2 H12" …/> …</svg>',
    mouths: { sad:'…', ok:'…', happy:'…', wow:'…' }   // facultatif : chemins d de #gm (centrés en 0,0)
  },
  intro: { kicker:'Message urgent', title:'…', text:'…', icon:'<svg inner>', lines:[['phrase du guide','sad'|'ok'|'happy'|'wow'], …] },
  hub: { title:'…', text:'…', doneText:'…', gauge:'Énergie', firstSay:'C\'est parti, {nom} ! …' },
  steps: [ …épreuves… ],
  final: { word:'ROUE', scramble:'UEOR', name:'Le coffre', title:'…', mission:'…', hint:'…', say:'…', winSay:'Bravo {nom} !', icon:'<svg inner>' },
  diploma: { title:'Diplôme de …', titleDuo:'Diplôme de …', seal:'Tic-Tac', for:'pour avoir … en', learned:[{k:'f',t:'En FMTT, tu as découvert :',d:'…'}], foot:'…' }
};
```

Le mot final doit avoir **autant de lettres que d'épreuves** (une lettre gagnée par épreuve).

### Champs communs à chaque épreuve

`{ name, title, kind:'f'|'n', icon:'<svg inner -60 -45 120 90>', mission:'consigne courte', fig:'HTML/SVG affiché au-dessus', say:'phrase du guide à l\'ouverture', hint:'indice', win:'phrase de réussite', sol:'HTML du correctif prof (sinon généré)', type, … }`

### Types

- `qcm` : `qs:[{ q, c:['choix',…], ok:index, bad:['explication si on clique ce choix',…], w:'phrase si juste', img:'svg', cols:200, keep:true }]` — plusieurs questions à la suite. Les choix peuvent contenir du SVG.
- `sort` : `bins:[{id,label,sub,color,bg}]`, `items:[{t:'texte', b:'idBac', why:'explication si erreur', ic:'<svg>', ok:'phrase si juste'}]`
- `match` : `pairs:[{a:'étiquette', b:'carte cible (texte ou svg)', bt:'texte de la cible pour le correctif', why}]`, `slot:'Dépose ici'`, `cols:200`
- `order` : `items:['1er','2e',…]` (dans le bon ordre), `labels:['Matin',…]` (facultatif), `top:'texte'`, `bad`
- `hotspot` : `svg:'<svg …>… <g data-h="casque">…</g> …</svg>'`, `spots:{ casque:{ok:true,msg:'…',name:'…'}, piege:{ok:false,msg:'…'} }`, `below:'html'`
- `input` : `fields:[{label, ans:['réponse',…] ou [nombres], num:true, tol:0, unit:'cm', w:'7em', bad}]`
- `custom` : `render(api)` — liberté totale. `api` contient :
  `box` (le conteneur), `win(texte)`, `fail(texte, pénalité=true)`, `good(texte)` (petit son + bulle),
  `say(texte, humeur)`, `sfx.click/ok/good/ko`, `tone(freq,durée)`, `sleep(ms)`, `shuffle(tableau)`, `esc`, `norm`,
  `draggable(el, data)` + `onDrop((zone,data,el)=>{})` (zones = éléments `.drop`), `shake(el)`, `alive()`
  (faux si l'élève a quitté l'épreuve), `$(sélecteur)`, `$$(sélecteur)`.

Pénalités : chaque `fail` ajoute 10 s, le premier indice 20 s. Mode prof : code **2904**.

## Les jeux « aventure » (dossier `aventures/`)

Deux jeux utilisent un autre style, celui des escape games de maths 1re (ISCN-DicoMath) :
cinématiques animées, chrono, Top 5, univers graphique propre à chaque jeu.

- `aventures/games/fmtt-manufacture.js` : **La Manufacture des automates** (FMTT, style steampunk, guide Bielle). Code final 3 8 5 1 7 6.
- `aventures/games/num-neon.js` : **Opération Néon** (numérique, style néon rétro, guide Kibi). Code final 2 9 4 0 7 1.
- Moteur : `aventures/engine.js`, `engine.css`, `helpers.js` (copie du moteur des jeux de maths 1re).
  L'objet `window.GAME` suit les règles de ce moteur, pas celles décrites plus haut : voir les deux jeux comme modèles.
- `node build.js` les fabrique aussi (`../jeux/<nom>.html`) et ajoute leur carte au portail (champ `portal` du jeu : onglet, ordre, résumé, vignette).
- Il fabrique aussi `../cinematiques/<nom>.html` : les 7 cinématiques du jeu à regarder sans jouer, une par une ou à la suite (menu : `aventures/film.js`).
- Mode prof : code **2904** (passer les cinématiques, choisir un verrou, vider le Top 5).
- Test automatique : ouvrir le jeu par un petit serveur local, puis dans la console :
  `eval(await (await fetch('/_sources/aventures/autotest.js')).text()); __ESC.S.prof = true; await __autotest()`.
- Différences avec les autres jeux : la police de titre (Rye, Silkscreen) vient d'internet. Sans connexion, une police de secours s'affiche et le jeu marche quand même.
  Les résultats ne sont pas dans l'export de l'espace enseignant : seul le Top 5 du jeu les garde.

## Les versions soignées

Tous les jeux ont reçu plus de soin : d'abord les jeux de 10 min et de 15 min, puis les versions longues (25-30 min).
Au menu : nouveau décor, nouvelle interface et cinématiques animées.
Sur le portail, leur carte porte un lien vers leurs cinématiques. La mention **✨ Vidéos retravaillées** n'apparaît que sur les jeux
dont toutes les cinématiques sont en vidéo 3D : `build.js` la pose tout seul quand la dernière vidéo du jeu est là. Une note l'explique en haut de l'onglet.

| Jeu | État |
|---|---|
| **Le robot trieur · version courte** (`games/mix-tri-10min.js`) | Fait : 7 cinématiques, décor du centre de tri, barre « pupitre », plan en tapis roulant, Tritou sur son socle. |
| **Le plan de l'inventeuse** (`games/fmtt-dessin-technique.js`, 15 min) | Fait : 8 cinématiques (le coffre de Mamie Ada, les 5 plans, le cadenas, la fusée), décor de l'atelier aux plans bleus. |
| **La foire aux mécanismes** (`games/fmtt-mecanismes.js`, 15 min) | Fait : 8 cinématiques (la foire qui s'éteint, les 5 manèges, l'enseigne), décor de fête foraine au crépuscule, guirlande d'ampoules sous la barre du haut. |
| **Plume et la fancy-fair** (`games/num-communication.js`, 15 min) | Fait : 8 cinématiques (le courrier en papier qui ne suffit plus, les 5 messages, la boîte aux lettres magique, les envois de la fancy-fair), décor de la cour de l'école au petit matin, fanions sous la barre du haut. |
| **Le grand bazar de Clé-Mentine** (`games/num-donnees.js`, 15 min) | Fait : 8 cinématiques (la chute de la clé, les 5 épreuves, le coffre-fort, la mémoire rangée), décor de circuit imprimé avec des 0 et des 1, lueur qui défile sous la barre du haut. |
| **La Manufacture des automates** et **Opération Néon** (`aventures/`, 15 min) | Faits dès le départ dans le style « aventure » (cinématiques et univers propres) ; leur carte a maintenant la mention et le lien. |
| **L'atelier en panne · version courte** (`atelier.py`, partie 10 min, et `atelier10/`) | Fait : 7 cinématiques, décor de l'atelier (panneau à outils, lampes, bande jaune et noire), barre « tableau électrique », batteries qui s'allument, Boulon sur son socle. |
| **Le robot trieur · version complète** (`games/mix-tri-25min.js`, 25 min) | Fait : 11 cinématiques. Les 6 scènes communes avec la version courte (intro, aimant, IA qui voyait vert, fiches, victoire) et le décor viennent de `commun/tri-soigne.js` ; 5 scènes propres (étiquettes, labo, arbre à 3 questions, contrôle des bacs, l'humain vérifie) et un code à 8 lettres. Postes du plan un peu plus petits (9 postes). |
| **L'atelier en panne · version complète** (`atelier.py`, partie 25-30 min, et `atelier10/`) | Fait : 14 cinématiques. Les 4 scènes de la version courte, plus 7 nouvelles (le bon outil, matériel ou logiciel, le banc de test, les trois sites, les symboles, Scratch, le thermostat) et une boîte à outils à 11 lettres. Même décor et même style que la version courte. |

Comment ça marche, pour reprendre ce travail :

- **Lecteur de cinématiques** : `cine/cine.js` (`window.CINE`) et `cine/cine.css`.
  - Scène 960 × 540 en SVG. Le contenu important reste entre y = 80 et y = 460 (bandes noires du cinéma).
  - Une animation CSS remplace l'attribut `transform` du même élément : écrire `<g transform="…"><g class="pop">…</g></g>`.
  - Outils de dessin : `CINE.h`. Sons : `sfx: [[ms, 'nom'], …]` (liste des noms dans `cine.js`).
  - **Cinématique en vidéo 3D** : ajouter `video:{src, dur, title, poster}` à une scène. Le dessin SVG reste obligatoire : il prend le relais si la vidéo manque, ou n'arrive pas en 6 secondes. Écriture courte : `const VID=window.CINE.video('nom-du-jeu')` puis `VID(SC_X,'x',9.5)` (fichiers `cinematiques/video/nom-du-jeu-x.mp4` et `.jpg`, durée en secondes). `node build.js` indique les vidéos qui manquent encore. Jeux entièrement en vidéo : le Robot trieur 10 min et l'Atelier en panne 10 min (les versions 25-30 min gardent les dessins).
  - **Fabriquer une vidéo** (dossier `cine3d/`, avec Blender 4.5 et FFmpeg) : `blender -b --python-exit-code 3 -P intro_tri10.py -- <dossier images> 1-480 1280 40` (environ 45 min), puis `python intro_tri10_son.py son.wav`, puis `sh monter.sh <dossier images> son.wav sortie.mp4`. Autres scènes du Robot trieur : `tri10_suite.py -- <scène> <dossier> 1-<nb> 1280 24` et `tri10_suite_son.py <scène> son.wav` ; Atelier : `atelier10_scenes.py` et `atelier10_son.py`.
  - Le tapis roulant du Robot trieur suit une liste, `FILE` dans `intro_tri10.py` : chaque objet arrivé au bout est pris par le bras avant l'arrivée du suivant. Après un changement, lancer `blender -b -P verif_tri10.py` : il doit afficher `PROBLEMES 0`.
- **Ce que le moteur accepte en plus** (`engine.js`, sans effet sur les jeux qui ne s'en servent pas) :
  - `intro.scene`, `steps[k].scene` et `final.scene` : la cinématique se joue la première fois, et le chrono s'arrête pendant ce temps.
  - `final.winScene` : la cinématique de victoire, juste avant le diplôme.
  - `place` et `winPlace` / `winTitle` : le petit texte du titre de la cinématique.
  - `look` : classes ajoutées au `<body>`, pour un CSS propre au jeu.
  - `decor` : un dessin SVG plein écran derrière le jeu.
  - Les cinématiques ne se jouent jamais en mode prof.
- **Fabrication** : `node build.js` ajoute le lecteur dans tout jeu qui utilise `CINE`.
  Il fabrique aussi `../cinematiques/<nom>.html`, la page pour regarder les cinématiques sans jouer.
- **Jeux de 15 min** : tout est ajouté à la fin du fichier du jeu, dans un bloc `if(CN){…}` qui complète l'objet du jeu
  (`window.GAME` dans les jeux FMTT ; dans les jeux numériques, l'objet s'appelle `G0` et il est renvoyé après le bloc)
  (scènes, `look`, `decor`, `css`, mention du portail). Le style commun vient de `CINE.skin('classe', couleurs)` (dans `cine/cine.js`) ;
  chaque jeu ne donne que ses couleurs et quelques lignes en plus. Les cinématiques posent le défi de l'épreuve sans donner la réponse.
- **Code partagé entre deux jeux** : une ligne seule `/* @inclure dossier/fichier.js */` dans un jeu est remplacée par ce fichier
  au moment de la fabrication (`build.js`). Les deux robots trieurs incluent ainsi `commun/tri-soigne.js` (dessins, scènes communes, décor, style) ;
  une modification de ce fichier change donc les deux versions.
- **Portail** : dans `portal`, mettre `film: 'cinematiques/<nom>.html'` (le lien). La mention est automatique, un `plus:` écrit dans un jeu est ignoré.
  Pour l'atelier, ces deux champs vont dans `portail/atelier-10.json` et `portail/atelier-25.json`.
- **Cas de L'atelier en panne**, qui n'utilise pas `engine.js` :
  - `atelier10/cine.js` : les scènes, le décor et `look`, avec les mêmes champs que ci-dessus (`intro`, `steps`, `final`).
    `window.ATELIER10` sert à la version 10 min, `window.ATELIER30` à la version 25-30 min (il reprend les scènes de la version courte).
    Ici `steps` est rangé par numéro d'épreuve dans la liste `ALL` du jeu (0 sécurité, 1 mot de passe, 2 outils, 3 matériel, 4 conducteurs,
    5 site fiable, 6 symboles, 7 messages, 8 circuit, 9 Scratch, 10 thermostat).
  - `atelier10/look.css` : le nouveau style, limité à `body.at10` (classes du body : `x10 at10` ou `x30 at10`).
  - `atelier.py` colle le lecteur, ces deux fichiers et quelques branchements dans les deux versions (fonction `cinema`)
    (pause du chrono, une seule lecture par partie, rien en mode prof).
  - `build.js` fabrique les deux pages de cinématiques de l'atelier.

## Lien avec le programme (onglet « Programme » du portail)

- Les attendus du référentiel FMTTN et les cases cochées sont dans `programme.js`.
- `items` : la liste des attendus (volet, champ, année, texte du référentiel).
- `MAP` : pour chaque jeu (nom du fichier sans `.html`), les attendus travaillés et les épreuves qui y répondent.
- Pour un nouveau jeu, ajoute son entrée dans `MAP`, puis relance `node build.js`. Le script signale une épreuve mal orthographiée ou un jeu sans lien.
- Le référentiel officiel est copié dans `../programme/referentiel-FMTTN.pdf` (lien hors ligne). Le lien en ligne est dans `programme.js` (`link`).

## Résultats des élèves

- Chaque jeu enregistre, sur l'ordinateur où il est joué, les parties terminées et les épreuves réussies.
- Mode prof d'un jeu (code habituel) : classement à projeter, statistiques, **⬇ Exporter les résultats (Excel)** et **🖨 Fiche enseignant** (programme, missions, réponses, indices ; à imprimer).
- Portail, en bas de page : **🔒 Espace enseignant** (même code). Il rassemble les résultats de tous les jeux de cet ordinateur et les exporte en un seul fichier CSV (séparateur `;`, s'ouvre directement avec Excel).
- Les résultats restent dans le navigateur de chaque PC : pour toute la classe, fais l'export sur chaque PC puis rassemble les fichiers.
- Une partie non terminée est gardée 14 jours sur le PC : l'élève clique sur « ▶ Reprendre la partie » à l'accueil du jeu.

## Mettre le site en ligne

Le site est fait de fichiers simples (pas de serveur, pas de base de données).

1. Garde ensemble `index.html`, le dossier `jeux/` et le dossier `programme/`. Le dossier `_sources/` n'est pas nécessaire en ligne.
2. Dépose ces fichiers chez un hébergeur de sites statiques gratuit (par exemple GitHub Pages ou Netlify), ou sur l'espace web de l'école. Il suffit d'envoyer le dossier tel quel.
3. Ouvre le site depuis son adresse internet, puis clique sur **📱 QR code du site** en bas du portail : le QR code est fabriqué pour cette adresse. Imprime-le ou projette-le ; les élèves le scannent avec une tablette.

Sans hébergement, le dossier fonctionne aussi sur une clé USB ou un disque réseau : ouvre `index.html`.
