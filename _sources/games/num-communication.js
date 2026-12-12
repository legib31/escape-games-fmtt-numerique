/* Escape game « Plume et la fancy-fair » — Numérique, chapitre 1 « Communication et collaboration ».
   Notions (alignées sur le cours) : choisir un outil de communication / collaboration / partage,
   les zones d'un courriel (expéditeur, destinataire, objet, corps, pièce jointe), À / Cc / Cci,
   formules de politesse d'un courriel formel, répondre / répondre à tous / transférer, nétiquette. */
window.GAME = (function(){

/* ---------- Le guide : Plume, pigeon voyageur devenu facteur numérique ---------- */
const GUIDE=(id)=>`<ellipse cx="100" cy="240" rx="54" ry="7" fill="#000" opacity=".13"/>
<path d="M84 212 V232 M116 212 V232" stroke="#f08c00" stroke-width="6" stroke-linecap="round"/><path d="M75 234 H93 M107 234 H125" stroke="#f08c00" stroke-width="6" stroke-linecap="round"/>
<path d="M62 192 L32 210 L48 216 L38 230 L76 212Z" fill="#7d88b0" stroke="#3d4a73" stroke-width="4" stroke-linejoin="round"/>
<ellipse cx="100" cy="168" rx="58" ry="52" fill="#a5b0d4" stroke="#3d4a73" stroke-width="5"/>
<ellipse cx="104" cy="178" rx="36" ry="36" fill="#eef0fa"/>
<path d="M50 150 Q34 186 66 206 Q84 184 74 150Z" fill="#8792bd" stroke="#3d4a73" stroke-width="4" stroke-linejoin="round"/>
<path d="M150 150 Q184 124 182 86 Q170 92 162 104 Q174 100 170 114 Q156 118 146 134Z" fill="#8792bd" stroke="#3d4a73" stroke-width="4" stroke-linejoin="round"/>
<path d="M66 128 L148 192" stroke="#6f42c1" stroke-width="7" stroke-linecap="round"/>
<rect x="126" y="176" width="46" height="34" rx="7" fill="#6f42c1" stroke="#3d1f75" stroke-width="4"/><path d="M134 184 h30 v18 h-30z M134 184 l15 10 l15 -10" fill="#fff" stroke="#3d1f75" stroke-width="2.5" stroke-linejoin="round"/>
<path d="M60 116 Q100 140 140 116 Q138 138 100 146 Q62 138 60 116Z" fill="#20c997"/><path d="M64 124 Q100 144 136 124" fill="none" stroke="#9775fa" stroke-width="5"/>
<circle cx="100" cy="84" r="46" fill="#b7c0df" stroke="#3d4a73" stroke-width="5"/>
<path d="M58 66 Q60 28 100 26 Q140 28 142 66Z" fill="#6f42c1" stroke="#3d1f75" stroke-width="4" stroke-linejoin="round"/>
<path d="M52 63 H148 Q152 74 140 74 H60 Q48 74 52 63Z" fill="#3d1f75"/>
<circle cx="100" cy="45" r="11" fill="#ffd43b" stroke="#3d1f75" stroke-width="2.5"/><text x="100" y="50" font-size="14" font-weight="900" text-anchor="middle" fill="#3d1f75" font-family="Nunito,sans-serif">@</text>
<circle cx="80" cy="91" r="13" fill="#fff" stroke="#3d4a73" stroke-width="3"/><circle cx="120" cy="91" r="13" fill="#fff" stroke="#3d4a73" stroke-width="3"/>
<circle cx="82" cy="93" r="6.5" fill="#141a33"/><circle cx="118" cy="93" r="6.5" fill="#141a33"/><circle cx="84" cy="90" r="2.2" fill="#fff"/><circle cx="120" cy="90" r="2.2" fill="#fff"/>
<ellipse cx="65" cy="110" rx="6" ry="4" fill="#ff8fab" opacity=".75"/><ellipse cx="135" cy="110" rx="6" ry="4" fill="#ff8fab" opacity=".75"/>
<path d="M90 102 Q100 95 110 102 L100 113Z" fill="#ff922b" stroke="#c2410c" stroke-width="3" stroke-linejoin="round"/>
<path ${id?'id="gm" ':''}transform="translate(100 120)" d="M-16 -2 Q0 14 16 -2" fill="none" stroke="#3d4a73" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;

/* ---------- Petits dessins ---------- */
const env=(x,y,s=1,c='#6f42c1')=>`<g transform="translate(${x} ${y}) scale(${s})"><rect x="0" y="0" width="60" height="40" rx="5" fill="#fff" stroke="${c}" stroke-width="4"/><path d="M2 3 L30 24 L58 3" fill="none" stroke="${c}" stroke-width="4" stroke-linejoin="round"/></g>`;
const CLIP='<svg viewBox="0 0 24 24" aria-hidden="true" style="width:20px;flex:none"><path d="M16 6 V16 a4 4 0 0 1 -8 0 V5 a2.6 2.6 0 0 1 5.2 0 V15 a1.2 1.2 0 0 1 -2.4 0 V7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
const ARR={
 rep:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M10 6 L4 12 L10 18 M4 12 H15 a5 5 0 0 1 5 5 V19" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 all:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6 L2 12 L8 18 M13 6 L7 12 L13 18 M7 12 H16 a5 5 0 0 1 5 5 V19" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 tr:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 6 L20 12 L14 18 M20 12 H9 a5 5 0 0 0 -5 5 V19" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'};
const AV=(c,l)=>`<svg viewBox="0 0 30 30" aria-hidden="true"><circle cx="15" cy="15" r="14" fill="${c}"/><text x="15" y="20.5" font-size="15" font-weight="900" text-anchor="middle" fill="#fff" font-family="Nunito,sans-serif">${l}</text></svg>`;
const fileIc=c=>`<svg viewBox="0 0 32 40" aria-hidden="true" style="width:18px;flex:none"><path d="M2 2 H22 L30 10 V38 H2 Z" fill="#fff" stroke="${c}" stroke-width="3" stroke-linejoin="round"/><rect x="0" y="22" width="32" height="12" rx="3" fill="${c}"/></svg>`;

/* ---------- Données ---------- */
/* 1. Le bon outil */
const P1=[
 {a:'Appel téléphonique',b:'Tu vas rater le bus. Tu dois prévenir ta maman <b>tout de suite</b> !',bt:'Prévenir en urgence que tu rates le bus',
  ic:'<svg viewBox="0 0 46 46"><rect x="13" y="4" width="20" height="38" rx="5" fill="#495057"/><rect x="16" y="9" width="14" height="25" rx="2" fill="#99e9f2"/><circle cx="23" cy="38" r="2" fill="#fff"/></svg>',
  why:"Le téléphone, c'est pour une URGENCE : la personne est prévenue immédiatement. Ici, ce n'est pas si pressé. Cherche la situation la plus urgente !",ok:"Oui ! Pour une urgence, on appelle : la personne est prévenue tout de suite."},
 {a:'Courriel (Gmail, Outlook…)',b:'Tu envoies ton travail terminé à ta prof, avec le fichier en pièce jointe.',bt:'Envoyer un travail à la prof avec une pièce jointe',
  ic:`<svg viewBox="0 0 46 46">${env(5,11,.6)}</svg>`,
  why:"Le courriel, c'est pour un message plus formel (à un·e prof, à l'école), souvent avec une pièce jointe. Il laisse une trace écrite.",ok:"Exact ! Le courriel est formel, il laisse une trace et peut porter une pièce jointe."},
 {a:'Messagerie instantanée (WhatsApp…)',b:'Tu discutes du nouveau jeu vidéo avec deux copains.',bt:'Discuter d\'un jeu vidéo avec deux copains',
  ic:'<svg viewBox="0 0 46 46"><path d="M5 8 h26 a4 4 0 0 1 4 4 v12 a4 4 0 0 1 -4 4 h-16 l-7 6 v-6 h-3 a4 4 0 0 1 -4 -4 v-12 a4 4 0 0 1 4 -4z" fill="#40c057"/><path d="M20 18 h18 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-2 v5 l-6 -5 h-10 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4z" fill="#1c7ed6"/></svg>',
  why:"La messagerie instantanée, c'est pour discuter en direct, entre amis, de façon détendue. Cherche une discussion entre copains !",ok:"Oui ! Entre copains, pour discuter en direct, la messagerie instantanée est parfaite."},
 {a:'Document partagé (Google Docs…)',b:'Avec ton groupe, vous écrivez <b>le même texte</b>, tous en même temps.',bt:'Écrire le même texte à plusieurs, en même temps',
  ic:'<svg viewBox="0 0 46 46"><rect x="9" y="4" width="28" height="38" rx="4" fill="#fff" stroke="#1c7ed6" stroke-width="3"/><path d="M14 13 h18 M14 20 h18 M14 27 h12" stroke="#adb5bd" stroke-width="3"/><path d="M27 24 v9" stroke="#e64980" stroke-width="3"/><path d="M20 31 v9" stroke="#f08c00" stroke-width="3"/></svg>',
  why:"Un document partagé sert à COLLABORER : plusieurs personnes écrivent dans le même document, en même temps. Cherche un travail à plusieurs sur un même texte !",ok:"Oui ! C'est de la collaboration : tout le monde écrit dans le même document, en direct."},
 {a:'Service de partage (WeTransfer, Drive…)',b:'Tu dois envoyer la vidéo de la fancy-fair. Elle est <b>trop lourde</b> pour un courriel.',bt:'Envoyer une vidéo trop lourde pour un courriel',
  ic:'<svg viewBox="0 0 46 46"><path d="M12 34 a9 9 0 0 1 1 -18 a11 11 0 0 1 21 3 a7.5 7.5 0 0 1 0 15z" fill="#d0ebff" stroke="#1c7ed6" stroke-width="3"/><path d="M23 30 v-12 m-5 5 l5 -5 l5 5" fill="none" stroke="#1c7ed6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  why:"Un service de partage met un fichier, même très lourd, à disposition des autres grâce à un lien. Cherche un fichier à envoyer !",ok:"Bien vu ! Pour un très gros fichier, on le partage avec un lien."}
];

/* 2. Les zones d'un courriel */
const Z2={de:"Ça, c'est l'expéditeur (« De : ») : la personne qui a écrit et envoyé le message.",
 a:"Ça, c'est le destinataire (« À : ») : la personne à qui le message est envoyé.",
 cc:"Ça, c'est le Cc : une personne mise en copie, juste pour être au courant.",
 objet:"Ça, c'est l'objet : quelques mots qui résument le sujet du message.",
 corps:"Ça, c'est le corps du message : le texte principal.",
 pj:"Ça, c'est la pièce jointe : un fichier attaché au message."};
const Q2=[{z:'de',q:'Clique sur l\'<b>expéditeur</b>.',n:'Expéditeur',art:'l\'expéditeur'},{z:'a',q:'Clique sur le <b>destinataire</b>.',n:'Destinataire',art:'le destinataire'},{z:'objet',q:'Clique sur l\'<b>objet</b> du message.',n:'Objet',art:'l\'objet'},{z:'pj',q:'Clique sur la <b>pièce jointe</b>.',n:'Pièce jointe',art:'la pièce jointe'},{z:'corps',q:'Clique sur le <b>corps du message</b>.',n:'Corps du message',art:'le corps du message'}];

/* 3. Composer le courriel */
const C3=[{id:'lam',n:'Mme Lambert',r:'titulaire',c:'#6f42c1',f:'a'},{id:'dia',n:'M. Diallo',r:'éducateur',c:'#1c7ed6',f:'cc'},{id:'pl',n:'Papa de Léa',r:'parent bénévole',c:'#2f9e44',f:'cci'},{id:'ms',n:'Maman de Sami',r:'parent bénévole',c:'#e8590c',f:'cci'},{id:'kev',n:'Kevin',r:'club de foot',c:'#868e96',f:null}];
const O3={
 obj:[{t:'coucou',why:"« coucou » ne dit pas de quoi parle le message. L'objet doit résumer le sujet en quelques mots."},{t:'AFFICHE !!!!!',why:"Écrire TOUT EN MAJUSCULES, c'est comme crier. Et les « !!!!! » n'aident pas : l'objet doit être clair et calme."},{t:'Affiche de la fancy-fair du 13 juin',ok:true}],
 hi:[{t:'Yo !',why:"« Yo ! », c'est pour les copains. Pour écrire à une prof, c'est un courriel formel : on commence par une formule de politesse."},{t:'Bonjour Madame,',ok:true},{t:'Salut ma prof',why:"« Salut ma prof », c'est trop familier. Un courriel à une prof est formel : on commence poliment."}],
 by:[{t:'Bisous !!',why:"Un courriel formel se termine par une formule de politesse (« Bien à vous », « Cordialement ») suivie de ton prénom, ton nom et ta classe."},{t:'@+',why:"« @+ », c'est du langage SMS ! Un courriel formel se termine par une formule de politesse et ta signature."},{t:'Merci d\'avance. Bien à vous, Prénom NOM, 1C',ok:true}],
 pj:[{t:'selfie_plage.jpg',c:'#1c7ed6',why:"Ton selfie n'a rien à voir avec la fancy-fair ! On joint seulement le fichier annoncé dans le message : l'affiche."},{t:'affiche_fancy-fair.pdf',c:'#c92a2a',ok:true},{t:'devoir_math.xlsx',c:'#2f9e44',why:"Ton devoir de maths n'a rien à faire ici ! On joint seulement le fichier annoncé dans le message : l'affiche."}]};
const MISS3={obj:"Un courriel sans objet ? Mme Lambert ne saura pas de quoi il parle avant de l'ouvrir. Choisis un objet !",hi:"Il manque la formule pour commencer ton message.",by:"Il manque la formule de politesse et ta signature à la fin du message.",pj:"Tu annonces l'affiche… mais tu as oublié de la joindre ! Choisis la pièce jointe."};

/* 4. Répondre, répondre à tous, transférer */
const TRB="« Transférer », c'est pour envoyer le message à une NOUVELLE personne, qui ne l'a pas reçu. Ici, tu veux répondre.";
const S4=[
 {t:'Tu veux demander à Mme Lambert, <b>à elle seule</b>, si tu peux arriver à 10 h samedi.',ok:'rep',bad:{all:"Avec « Répondre à tous », les 24 élèves de la classe et M. Diallo recevraient ta question. Elle ne concerne que Mme Lambert !",tr:TRB},w:"Oui ! « Répondre » envoie ta réponse uniquement à l'expéditeur."},
 {t:'Tu prends le stand crêpes. <b>Toute la classe</b> doit le savoir, pour que personne d\'autre ne le prenne.',ok:'all',bad:{rep:"Avec « Répondre », seule Mme Lambert verrait ta réponse. Or toute la classe doit savoir que tu t'occupes des crêpes !",tr:TRB},w:"Oui ! « Répondre à tous » envoie ta réponse à l'expéditeur ET à tous les autres destinataires."},
 {t:'Tom était malade : il n\'a pas reçu ce message. Tu le lui envoies tel quel.',ok:'tr',bad:{rep:"« Répondre » renverrait un message à Mme Lambert, pas à Tom ! Pour envoyer le message reçu à une nouvelle personne, on le transfère.",all:"« Répondre à tous » écrit à Mme Lambert et à la classe… mais Tom n'était pas dans les destinataires ! Pour une nouvelle personne, on transfère."},w:"Exact ! « Transférer » envoie le message reçu à une nouvelle personne."},
 {t:'Tu veux juste écrire « Merci Madame ! ». Toute la classe a-t-elle besoin de le lire ?',ok:'rep',bad:{all:"Un simple « Merci » n'intéresse pas toute la classe : ce serait 25 messages inutiles dans 25 boîtes ! Avant de répondre à tous, vérifie que tout le monde en a besoin.",tr:TRB},w:"Bien vu ! On garde « Répondre à tous » pour les messages utiles à tout le monde."}];
const ACT={rep:'Répondre',all:'Répondre à tous',tr:'Transférer'};
const OBJ4='Fancy-fair : qui tient quel stand ?';

/* 5. Nétiquette */
const M5=[
 {who:'Inès',c:'#e64980',t:'Bonjour à tous ! Qui peut apporter des crêpes samedi ?',m:"Le message d'Inès est poli, clair et dans le sujet : rien à signaler !"},
 {who:'Léo',c:'#1c7ed6',t:'MOI MOI MOI !!! JE VEUX LE STAND JEUX !!!!',bad:'Majuscules = crier',m:"Léo écrit TOUT EN MAJUSCULES : en ligne, c'est comme crier."},
 {who:'Sami',c:'#2f9e44',t:'Je ne suis pas d\'accord pour mettre le stand jeux au fond de la cour. Je pense qu\'il serait mieux près de l\'entrée.',m:"Sami n'est pas d'accord, mais il le dit poliment et explique pourquoi. C'est la liberté d'expression, dans le respect : c'est permis !"},
 {who:'Kevin',c:'#e8590c',t:'t nul Léo, personne veut jouer avec toi mdr',bad:'Moquerie',m:"Kevin se moque de Léo. Un écran n'est jamais une excuse pour blesser quelqu'un : on reste respectueux."},
 {who:'Zoé',c:'#ae3ec9',t:'Regardez la vidéo de mon chat qui fait du skate !!! trop drôle',bad:'Hors sujet',m:"Hors sujet ! Ce groupe sert à organiser la fancy-fair. On reste dans le sujet de la conversation."},
 {who:'Tom',c:'#0b7285',t:'Voici le numéro de GSM de Mme Lambert : 0470 00 11 22. Appelez-la tous ce soir !',bad:'Vie privée',m:"Tom partage le numéro de quelqu'un sans son accord. C'est sa vie privée : on ne diffuse jamais les coordonnées des autres."},
 {who:'Emma',c:'#f08c00',t:'Merci Inès ! J\'apporte 10 crêpes au sucre.',m:"Emma répond gentiment et reste dans le sujet : c'est parfait !"}];

/* ---------- Le jeu ---------- */
return {
 id:'num-communication',
 title:'Plume et la fancy-fair',
 duration:'15 min',
 portal:{tab:'num',order:2,topics:'Bon outil · courriel · À, Cc, Cci · répondre ou transférer · nétiquette',
  blurb:'Plume, le pigeon voyageur de l\'école, est perdu dans le monde numérique. Aide-le à choisir le bon outil, à écrire un vrai courriel et à garder le groupe de classe poli pour réussir la fancy-fair !',
  thumb:`<rect x="-60" y="-45" width="120" height="90" fill="#ebe0ff"/>${env(-56,-30,.7)}${env(16,4,.6)}<g transform="translate(-36 -45) scale(.36)">${GUIDE(false)}</g>`},
 theme:{acc:'#6f42c1',accd:'#3d1f75',acc2:'light-dark(#ebe0ff,#33205e)'},
 css:`
.cx-mail{border:3px solid #141a33;border-radius:16px;overflow:hidden;background:var(--card);color:var(--ink)}
.cx-top{background:#141a33;color:#fff;padding:8px 14px;font-weight:800;font-size:14px;display:flex;justify-content:space-between;gap:4px 12px;flex-wrap:wrap}
.cx-z{display:flex;flex-wrap:wrap;align-items:center;gap:4px 10px;width:100%;text-align:left;border:0;border-bottom:2px solid var(--line);background:transparent;color:var(--ink);padding:10px 14px;font-size:16px;min-height:48px;transition:background .15s;word-break:break-word}
.cx-z:hover{background:var(--acc2)}
.cx-z.done{background:#d7f5e3;color:#0b5a32}
.cx-l{font-weight:900;color:var(--mut);min-width:4.4em}
.cx-z.done .cx-l{color:#0b5a32}
.cx-corps{display:block}.cx-corps span{display:block;margin:0 0 6px}
.cx-pj{border-bottom:0}
.cx-pjc{display:inline-flex;align-items:center;gap:8px;border:2px solid var(--line);border-radius:10px;padding:4px 10px;background:var(--soft);font-weight:800}
.cx-z.done .cx-pjc{background:#fff;border-color:#14a05a}
.cx-tag{margin-left:auto;background:#14a05a;color:#fff;border-radius:99px;padding:2px 10px;font-weight:900;font-size:13px;white-space:nowrap}
.cx-corps .cx-tag{display:inline-block;margin:4px 0 0}
.cx-ask{display:flex;flex-wrap:wrap;align-items:center;gap:8px 14px;background:linear-gradient(115deg,var(--accd),var(--acc));color:#fff;border-radius:16px;padding:10px 16px;margin:0 0 14px;font:800 clamp(18px,2.2vw,22px)/1.25 'Baloo 2',sans-serif}
.cx-ask small{font:900 13px Nunito,sans-serif;background:rgba(255,255,255,.2);border-radius:99px;padding:2px 10px;letter-spacing:.04em}
.cx-memo{background:#fff9db;color:#5c4400;border:3px solid #fcc419;border-radius:16px;padding:10px 16px;box-shadow:0 4px 0 #f2d25c}
.cx-memo ul{margin:4px 0 0;padding-left:20px}.cx-memo li{margin:2px 0}
.cx-row{display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;padding:8px 14px;border-bottom:2px solid var(--line)}
.cx-dz{flex:1 1 200px;min-height:50px;border:3px dashed var(--line);border-radius:12px;display:flex;flex-wrap:wrap;gap:6px;padding:4px;align-items:center;background:var(--soft)}
.cx-dz:empty::after{content:"Dépose un contact ici";color:var(--mut);font-size:14px;font-weight:700;padding:0 6px}
.cx-dz.ko,.cx-opts.ko{animation:shake .4s;border-color:#d8352a}
.cx-in{border:2px solid var(--acc);background:var(--acc2);color:var(--ink);border-radius:10px;padding:4px 10px;font-weight:800;font-size:14px;min-height:38px}
.cx-opts{display:flex;flex-wrap:wrap;gap:6px;flex:1 1 200px;border:3px solid transparent;border-radius:12px}
.cx-opts .pkb{min-height:42px;font-size:15px;padding:0 12px;display:inline-flex;align-items:center;gap:6px;text-align:left}
.cx-bodyw{padding:10px 14px;border-bottom:2px solid var(--line);display:grid;gap:10px}
.cx-bodyw p{margin:0;padding:8px 12px;background:var(--soft);border-radius:10px}
.cx-send{padding:10px 14px;display:flex;justify-content:flex-end}
.cx-pool{margin-bottom:12px}
.cx-ct{font-size:15px;padding:6px 12px}.cx-ct svg{width:30px}
.cx-ct span{display:flex;flex-direction:column;line-height:1.1}.cx-ct small{font-weight:700;color:var(--mut);font-size:12px}
.cx-sent{text-align:center;font:800 22px 'Baloo 2',sans-serif;color:#0b5a32;background:#d7f5e3;border-radius:14px;padding:10px;margin-top:12px;animation:pop .5s}
.cx-acts{display:flex;flex-wrap:wrap;gap:8px;padding:10px 14px;background:var(--soft);border-bottom:2px solid var(--line)}
.cx-act{display:inline-flex;align-items:center;gap:6px;border:3px solid var(--line);background:var(--card);color:var(--ink);border-radius:12px;padding:6px 14px;font-weight:900;min-height:48px;font-size:16px}
.cx-act:hover:not(:disabled){border-color:var(--acc)}.cx-act svg{width:22px;flex:none}
.cx-read .cx-row{border-bottom:1px solid var(--line)}
.cx-read .cx-txt{padding:10px 14px}.cx-read .cx-txt p{margin:0 0 6px}
.cx-draft{border:3px solid;border-radius:14px;margin-top:12px;overflow:hidden;animation:in .3s}
.cx-draft.ok{border-color:#14a05a;background:#d7f5e3;color:#0b5a32}.cx-draft.ko{border-color:#d8352a;background:#fde0dd;color:#7a1710}
.cx-draft .cx-row{border-color:rgba(0,0,0,.1)}.cx-draft .cx-l{color:inherit}
.cx-draft h4{margin:0;padding:6px 14px;font:800 15px Nunito,sans-serif;background:rgba(0,0,0,.08)}
.cx-chat{max-width:640px;margin:0 auto;border:4px solid #141a33;border-radius:26px;overflow:hidden;background:light-dark(#efe9f9,#1d1838)}
.cx-chath{background:#3d1f75;color:#fff;padding:10px 16px;font-weight:900;display:flex;align-items:center;gap:10px;flex-wrap:wrap}
.cx-chath small{font-weight:700;opacity:.8}
.cx-msgs{display:grid;gap:10px;padding:14px}
.cx-msg{display:grid;grid-template-columns:38px minmax(0,1fr);gap:8px;align-items:start;text-align:left;border:0;background:transparent;padding:0;color:inherit;font-size:16px}
.cx-msg>svg{width:38px}
.cx-bub{background:#fff;color:#141a33;border:3px solid #fff;border-radius:4px 18px 18px 18px;padding:7px 12px;box-shadow:0 3px 0 rgba(0,0,0,.1);transition:border-color .15s}
.cx-msg:hover .cx-bub{border-color:var(--hl)}
.cx-bub b{display:block;font-size:14px}
.cx-msg.bad .cx-bub{border-color:#d8352a;background:#fde0dd;color:#7a1710}
.cx-msg.fine .cx-bub{border-color:#14a05a}
.cx-flag{display:inline-block;margin-top:6px;background:#d8352a;color:#fff;border-radius:99px;padding:2px 10px;font-size:12px;font-weight:900}
`,
 guide:{name:'Plume',pitch:1.5,svg:`<svg viewBox="0 0 200 250" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${GUIDE(true)}</svg>`},
 intro:{kicker:'Courrier en retard !',title:'Plume a perdu le fil !',
  text:'Plume, le pigeon voyageur de l\'école, a porté des lettres pendant des années. Mais aujourd\'hui, tout passe par Internet ! La fancy-fair approche et Plume doit envoyer les messages de la classe 1C… Aide-le à communiquer comme un pro du numérique !',
  icon:`${env(-50,-30,1)}${env(4,-6,.8,'#e8590c')}<text x="34" y="-18" font-size="30" font-weight="900" fill="#d8352a" font-family="Nunito,sans-serif">?</text>`,
  lines:[["Rrrou rrrou ! Bonjour ! Je suis Plume, le pigeon voyageur de l'école.",'happy'],["Avant, je portais les lettres dans ma sacoche. Maintenant, tout le monde s'écrit par courriel, par chat, sur des documents partagés… Je suis perdu !",'sad'],["La fancy-fair approche et la classe compte sur moi. Tu veux bien m'aider ? Écris ton prénom !",'wow']]},
 hub:{title:'La poste numérique de Plume',text:'Aide Plume épreuve par épreuve. Clique sur la carte marquée « À faire ! ».',doneText:'Tous les messages sont partis ! Il reste à ouvrir la boîte aux lettres magique.',gauge:'Messages envoyés',
  firstSay:"Merci {nom} ! Première mission : choisir le bon outil pour chaque message. Clique sur la première épreuve !"},
 steps:[
 /* ===== 1. Le bon outil (associer) ===== */
 {name:'Le bon outil',title:'Quel outil pour quel message ?',kind:'n',type:'match',
  icon:`<rect x="-46" y="-6" width="92" height="44" rx="8" fill="#e03131" stroke="#8a1c1c" stroke-width="4"/><path d="M-16 -6 v-8 a4 4 0 0 1 4 -4 h24 a4 4 0 0 1 4 4 v8" fill="none" stroke="#8a1c1c" stroke-width="5"/><rect x="-46" y="8" width="92" height="6" fill="#8a1c1c"/>${env(-40,-40,.45)}<path d="M2 -40 h22 a4 4 0 0 1 4 4 v10 a4 4 0 0 1 -4 4 h-14 l-6 5 v-5 h-2 a4 4 0 0 1 -4 -4 v-10 a4 4 0 0 1 4 -4z" fill="#40c057"/><rect x="34" y="-42" width="14" height="24" rx="3" fill="#495057"/><rect x="36" y="-39" width="10" height="15" fill="#99e9f2"/>`,
  mission:'Glisse chaque <strong>outil</strong> sur la situation où il est le plus adapté.',
  say:"Il existe plein d'outils pour communiquer, collaborer et partager. Mais lequel choisir ? Aide-moi à trouver le bon outil pour chaque situation !",
  hint:"Pose-toi quatre questions : Est-ce urgent ? Est-ce formel (une prof) ou entre amis ? Faut-il écrire ensemble sur le même texte ? Le fichier est-il très lourd ?",
  win:"Bravo ! Communiquer, collaborer, partager : chaque situation a son outil. Avant d'écrire, demande-toi : à qui ? Est-ce urgent ? Formel ? Avec un fichier ?",
  pairs:P1,slot:'Dépose l\'outil ici',cols:200},
 /* ===== 2. Les parties d'un courriel ===== */
 {name:'Le courriel à la loupe',title:'Les parties d\'un courriel',kind:'n',type:'custom',
  icon:`${env(-46,-28,1.15)}<circle cx="22" cy="10" r="20" fill="rgba(255,255,255,.6)" stroke="#141a33" stroke-width="5"/><path d="M36 24 L52 40" stroke="#141a33" stroke-width="8" stroke-linecap="round"/>`,
  mission:'Mme Lambert a envoyé un courriel à la classe. Clique sur la partie du courriel que Plume te demande.',
  say:"Regarde ce courriel de Mme Lambert. Je ne connais pas encore le nom de toutes ses parties… Aide-moi à les trouver !",
  hint:"« Expéditeur » vient d'« expédier » : envoyer. Le « destinataire », c'est celui à qui le message est destiné. Une pièce « jointe » est attachée au message, comme avec un trombone. L'objet est très court ; le corps, c'est le texte.",
  win:"Super ! Expéditeur, destinataire, objet, corps du message et pièce jointe : tu connais toutes les parties d'un courriel.",
  sol:`<ul style="margin:6px 0 0;padding-left:20px"><li><b>Expéditeur</b> : la ligne « De : Mme Lambert »</li><li><b>Destinataire</b> : la ligne « À : classe-1c@tilleuls.be »</li><li><b>Objet</b> : « Fancy-fair : le plan des stands »</li><li><b>Pièce jointe</b> : plan_stands.pdf</li><li><b>Corps du message</b> : le texte « Bonjour à toutes et à tous… »</li></ul><p class="small">La ligne Cc (M. Diallo) est un piège : c'est une personne en copie.</p>`,
  render(api){
   let k=0;const done={};
   api.box.innerHTML=`<div class="cx-ask" id="ask"></div>
   <div class="cx-mail"><div class="cx-top"><span>Boîte de réception</span><span>Lu</span></div>
    <button class="cx-z" data-z="de"><span class="cx-l">De :</span><span>Mme Lambert &lt;m.lambert@tilleuls.be&gt;</span></button>
    <button class="cx-z" data-z="a"><span class="cx-l">À :</span><span>classe-1c@tilleuls.be</span></button>
    <button class="cx-z" data-z="cc"><span class="cx-l">Cc :</span><span>m.diallo@tilleuls.be</span></button>
    <button class="cx-z" data-z="objet"><span class="cx-l">Objet :</span><b>Fancy-fair : le plan des stands</b></button>
    <button class="cx-z cx-corps" data-z="corps"><span>Bonjour à toutes et à tous,</span><span>Voici le plan des stands pour la fancy-fair du samedi 13 juin. Regardez bien où se trouve le stand de notre classe !</span><span>Bonne journée,<br>Mme Lambert</span></button>
    <button class="cx-z cx-pj" data-z="pj"><span class="cx-pjc">${CLIP} plan_stands.pdf <small>(240 Ko)</small></span></button>
   </div>`;
   const ask=()=>{api.$('#ask').innerHTML=`<small>${k+1} / ${Q2.length}</small><span>${Q2[k].q}</span>`};ask();
   api.$$('.cx-z').forEach(b=>b.onclick=async()=>{if(k>=Q2.length)return;const z=b.dataset.z,q=Q2[k];
    if(z===q.z){done[z]=1;b.classList.add('done');b.insertAdjacentHTML('beforeend',`<span class="cx-tag">${k+1} · ${q.n}</span>`);k++;
     if(k>=Q2.length){api.$('#ask').innerHTML='<span>Toutes les parties sont trouvées !</span>';return api.win()}
     api.good('Bien vu !');ask()}
    else{api.shake(b);api.fail(`${Z2[z]} Cherche plutôt ${q.art}.`,!done[z])}})}
 },
 /* ===== 3. Composer le courriel ===== */
 {name:'À, Cc ou Cci ?',title:'Écris le courriel de la fancy-fair',kind:'n',type:'custom',
  icon:`<rect x="-50" y="-38" width="100" height="78" rx="8" fill="#fff" stroke="#141a33" stroke-width="4"/>${['À','Cc','Cci'].map((t,i)=>`<text x="-42" y="${-18+i*20}" font-size="13" font-weight="900" fill="#6f42c1" font-family="Nunito,sans-serif">${t}</text><rect x="-16" y="${-29+i*20}" width="58" height="14" rx="4" fill="${['#ebe0ff','#d0ebff','#ffe8cc'][i]}"/>`).join('')}<rect x="10" y="28" width="34" height="10" rx="4" fill="#14a05a"/>`,
  mission:'Envoie l\'affiche de la fancy-fair : glisse chaque contact dans <strong>À</strong>, <strong>Cc</strong> ou <strong>Cci</strong>, complète le message, puis clique sur « Envoyer ».',
  fig:`<div class="cx-memo"><b>Le pense-bête de Plume</b><ul><li>Tu écris à <b>Mme Lambert</b> : c'est elle qui doit te répondre.</li><li><b>M. Diallo</b> doit être au courant. Tout le monde peut voir qu'il est en copie.</li><li>Les <b>deux parents bénévoles</b> reçoivent aussi une copie, mais leurs adresses doivent rester <b>cachées</b>.</li><li>Un courriel formel : un objet clair, de la politesse… et l'affiche en pièce jointe !</li></ul></div>`,
  say:"À moi d'écrire un vrai courriel ! Lis mon pense-bête, puis place chaque contact au bon endroit.",
  hint:"À : la personne directement concernée. Cc (copie carbone) : une copie que tout le monde voit. Cci (copie carbone invisible) : une copie cachée. Et attention : on n'écrit pas à quelqu'un qui n'est pas concerné !",
  win:"Message envoyé ! À = le destinataire principal, Cc = une copie visible, Cci = une copie cachée. Et un courriel formel a un objet clair et des formules de politesse.",
  sol:`<ul style="margin:6px 0 0;padding-left:20px"><li><b>À</b> : Mme Lambert</li><li><b>Cc</b> : M. Diallo</li><li><b>Cci</b> : Papa de Léa, Maman de Sami</li><li>Kevin : nulle part (pas concerné)</li><li>Objet : « Affiche de la fancy-fair du 13 juin »</li><li>« Bonjour Madame, » … « Merci d'avance. Bien à vous, Prénom NOM, 1C »</li><li>Pièce jointe : affiche_fancy-fair.pdf</li></ul>`,
  render(api){
   const loc={},sel={};let sent=false;
   const ord=api.shuffle(C3.map((_,i)=>i));
   api.box.innerHTML=`<p class="small" style="margin:0 0 6px;font-weight:800">Tes contacts (glisse-les dans le courriel) :</p><div class="pool cx-pool" id="pool"></div>
   <div class="cx-mail"><div class="cx-top"><span>Nouveau message</span><span>Brouillon</span></div>
    <div class="cx-row"><span class="cx-l">De :</span><span>toi@tilleuls.be</span></div>
    ${['a','cc','cci'].map(f=>`<div class="cx-row"><span class="cx-l">${{a:'À :',cc:'Cc :',cci:'Cci :'}[f]}</span><div class="cx-dz drop" data-f="${f}"></div></div>`).join('')}
    <div class="cx-row"><span class="cx-l">Objet :</span><div class="cx-opts" data-g="obj"></div></div>
    <div class="cx-bodyw"><div class="cx-opts" data-g="hi"></div><p>Voici l'affiche de la fancy-fair que notre groupe a terminée. Pouvez-vous nous dire si elle vous convient ?</p><div class="cx-opts" data-g="by"></div></div>
    <div class="cx-row"><span class="cx-l">${CLIP}</span><div class="cx-opts" data-g="pj"></div></div>
    <div class="cx-send"><button class="btn go" id="send">Envoyer ➜</button></div></div><div id="ok3"></div>`;
   ['obj','hi','by','pj'].forEach(g=>{api.$(`.cx-opts[data-g="${g}"]`).innerHTML=O3[g].map((o,i)=>`<button class="pkb" data-v="${i}">${o.c?fileIc(o.c):''}${api.esc(o.t)}</button>`).join('')});
   api.$$('.cx-opts').forEach(box=>{const g=box.dataset.g;box.querySelectorAll('.pkb').forEach(b=>b.onclick=()=>{if(sent)return;sel[g]=+b.dataset.v;api.sfx.click();box.querySelectorAll('.pkb').forEach(x=>x.classList.toggle('on',x===b))})});
   const chip=c=>`<div class="chip cx-ct" data-c="${c.id}">${AV(c.c,c.n.replace(/^(Mme |M\. |Papa de |Maman de )/,'')[0])}<span><b>${c.n}</b><small>${c.r}</small></span></div>`;
   function draw(){
    api.$('#pool').innerHTML=ord.map(i=>C3[i]).filter(c=>!loc[c.id]).map(chip).join('');
    api.$$('#pool .chip').forEach(el=>api.draggable(el,el.dataset.c));
    api.$$('.cx-dz').forEach(z=>{z.innerHTML=C3.filter(c=>loc[c.id]===z.dataset.f).map(c=>`<button class="cx-in" data-c="${c.id}" aria-label="Retirer ${c.n}">${c.n} ✕</button>`).join('');
     z.querySelectorAll('.cx-in').forEach(b=>b.onclick=e=>{e.stopPropagation();if(sent)return;delete loc[b.dataset.c];api.tone(300,.06,'square');draw()})})}
   draw();
   api.onDrop((z,c,el)=>{if(sent||!z.classList.contains('cx-dz'))return;loc[c]=z.dataset.f;api.sfx.click();draw()});
   const bad=(sel_,msg)=>{const e=api.$(sel_);if(e){e.classList.remove('ko');void e.offsetWidth;e.classList.add('ko');setTimeout(()=>e.classList.remove('ko'),1600)}api.fail(msg)};
   api.$('#send').onclick=()=>{if(sent)return;
    if(loc.kev)return bad(`.cx-dz[data-f="${loc.kev}"]`,"Kevin, du club de foot, n'a rien à voir avec la fancy-fair ! On n'envoie pas de message à quelqu'un qui n'est pas concerné. Clique sur son nom pour le retirer.");
    if(loc.lam!=='a')return bad('.cx-dz[data-f="a"]',loc.lam?"Mme Lambert est la personne à qui tu écris, celle qui doit te répondre : sa place est dans « À », pas en copie.":"Tu as oublié Mme Lambert ! C'est à elle que tu écris : sa place est dans « À ».");
    if(loc.dia!=='cc')return bad(`.cx-dz[data-f="${loc.dia||'cc'}"]`,!loc.dia?"Tu as oublié M. Diallo ! Il doit être au courant : mets-le en copie.":loc.dia==='a'?"M. Diallo doit seulement être au courant : on le met en copie (Cc), pas comme destinataire principal.":"Relis le pense-bête : tout le monde peut voir que M. Diallo est en copie. C'est une copie visible, donc Cc.");
    for(const p of ['pl','ms']){if(loc[p]!=='cci'){const n=C3.find(c=>c.id===p).n;return bad(`.cx-dz[data-f="${loc[p]||'cci'}"]`,!loc[p]?`Tu as oublié un parent bénévole : ${n} ! Les deux parents doivent recevoir une copie.`:loc[p]==='cc'?`En Cc, tout le monde verrait l'adresse de ${n} ! Pour une copie cachée, on utilise Cci (copie carbone invisible).`:`${n} n'est pas le destinataire principal, et son adresse doit rester cachée : c'est le rôle de Cci (copie cachée).`)}}
    for(const g of ['obj','hi','by','pj']){if(sel[g]===undefined)return bad(`.cx-opts[data-g="${g}"]`,MISS3[g]);const o=O3[g][sel[g]];if(!o.ok)return bad(`.cx-opts[data-g="${g}"]`,o.why)}
    sent=true;api.$('#send').disabled=true;api.$('#ok3').innerHTML='<div class="cx-sent">Courriel envoyé ! ✓</div>';api.win()};
  }
 },
 /* ===== 4. Répondre, répondre à tous ou transférer ===== */
 {name:'Répondre ou transférer ?',title:'Répondre, répondre à tous ou transférer ?',kind:'n',type:'custom',
  icon:`${env(-28,-22,.95)}<path d="M-34 -30 L-50 -16 L-34 -2 M-50 -16 H-26" fill="none" stroke="#6f42c1" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><path d="M34 14 L50 28 L34 42 M50 28 H26" fill="none" stroke="#e8590c" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`,
  mission:'Lis chaque situation, puis clique sur le bon bouton : <strong>Répondre</strong>, <strong>Répondre à tous</strong> ou <strong>Transférer</strong>.',
  say:"Mme Lambert a écrit à toute la classe. Pour chaque situation, quel bouton faut-il utiliser ? Regarde qui recevra ton message !",
  hint:"Répondre : seulement à la personne qui a écrit. Répondre à tous : à elle ET à tous ceux qui ont reçu le message. Transférer : à une nouvelle personne qui ne l'a pas reçu. Demande-toi à chaque fois : qui doit lire ma réponse ?",
  win:"Bravo ! Répondre = à l'expéditeur ; Répondre à tous = à tout le monde (seulement si c'est utile) ; Transférer = à une nouvelle personne.",
  sol:`<ol style="margin:6px 0 0;padding-left:20px">${S4.map(s=>`<li>${s.t} → <b>${ACT[s.ok]}</b></li>`).join('')}</ol>`,
  render(api){
   let k=0,busy=false;
   api.box.innerHTML=`<div class="cx-ask" id="sit"></div>
   <div class="cx-mail cx-read"><div class="cx-top"><span>Message reçu</span><span>Lu</span></div>
    <div class="cx-acts">${Object.keys(ACT).map(a=>`<button class="cx-act" data-a="${a}">${ARR[a]}${ACT[a]}</button>`).join('')}</div>
    <div class="cx-row"><span class="cx-l">De :</span><span>Mme Lambert</span></div>
    <div class="cx-row"><span class="cx-l">À :</span><span>classe-1c (les 24 élèves)</span></div>
    <div class="cx-row"><span class="cx-l">Cc :</span><span>M. Diallo</span></div>
    <div class="cx-row"><span class="cx-l">Objet :</span><b>${OBJ4}</b></div>
    <div class="cx-txt"><p>Bonjour à tous,</p><p>Qui veut tenir le stand crêpes ? Et le stand jeux ? Répondez-moi avant vendredi.</p><p>Mme Lambert</p></div></div><div id="dr"></div>`;
   const show=()=>{api.$('#sit').innerHTML=`<small>Situation ${k+1} / ${S4.length}</small><span>${S4[k].t}</span>`;api.$('#dr').innerHTML=''};show();
   const draft=(a,ok)=>{const to=a==='rep'?'Mme Lambert':a==='all'?'Mme Lambert ; classe-1c (24 élèves) — Cc : M. Diallo':(ok?'Tom':'<i>… une nouvelle personne</i>');
    api.$('#dr').innerHTML=`<div class="cx-draft ${ok?'ok':'ko'}"><h4>${ok?'✓':'✗'} Ce que ferait « ${ACT[a]} » :</h4><div class="cx-row"><span class="cx-l">À :</span><span>${to}</span></div><div class="cx-row"><span class="cx-l">Objet :</span><span>${a==='tr'?'TR':'RE'} : ${OBJ4}</span></div></div>`};
   api.$$('.cx-act').forEach(b=>b.onclick=async()=>{if(busy||k>=S4.length)return;const a=b.dataset.a,s=S4[k];
    if(a===s.ok){busy=true;draft(a,true);k++;
     if(k>=S4.length)return api.win();
     api.good(s.w);await api.sleep(2600);if(!api.alive())return;busy=false;show()}
    else{api.shake(b);draft(a,false);api.fail(s.bad[a])}})}
 },
 /* ===== 5. Nétiquette ===== */
 {name:'Le groupe de classe',title:'Modérateur du groupe de classe',kind:'n',type:'custom',
  icon:`<path d="M-50 -38 h56 a8 8 0 0 1 8 8 v14 a8 8 0 0 1 -8 8 h-40 l-10 8 v-8 h-6 a8 8 0 0 1 -8 -8 v-14 a8 8 0 0 1 8 -8z" fill="#fff" stroke="#6f42c1" stroke-width="4"/><path d="M-40 -28 h40 M-40 -18 h28" stroke="#adb5bd" stroke-width="4" stroke-linecap="round"/><path d="M-6 4 h48 a8 8 0 0 1 8 8 v14 a8 8 0 0 1 -8 8 h-6 v8 l-10 -8 h-32 a8 8 0 0 1 -8 -8 v-14 a8 8 0 0 1 8 -8z" fill="#fde0dd" stroke="#d8352a" stroke-width="4"/><text x="18" y="27" font-size="15" font-weight="900" fill="#d8352a" text-anchor="middle" font-family="Nunito,sans-serif">!!!</text>`,
  mission:'Tu es le modérateur ou la modératrice du groupe de classe. Clique sur les <strong>4 messages</strong> qui ne respectent pas la nétiquette.',
  say:"Le groupe de la classe s'emballe ! Repère les messages qui ne respectent pas la nétiquette, la politesse d'Internet.",
  hint:"Pense aux règles de la nétiquette : rester poli, ne pas crier en MAJUSCULES, rester dans le sujet, respecter la vie privée des autres. Attention : ne pas être d'accord, ce n'est pas interdit, si on le dit poliment !",
  win:"Bravo ! La nétiquette, c'est la politesse d'Internet : on reste poli, on n'écrit pas en majuscules, on reste dans le sujet et on respecte la vie privée des autres.",
  sol:`<ul style="margin:6px 0 0;padding-left:20px">${M5.filter(m=>m.bad).map(m=>`<li><b>${m.who}</b> : ${m.bad}</li>`).join('')}</ul><p class="small">Messages corrects : Inès, Sami (désaccord poli = liberté d'expression), Emma.</p>`,
  render(api){
   let got=0;const need=M5.filter(m=>m.bad).length;
   api.box.innerHTML=`<span class="hcount" id="hc5">Trouvé : 0 / ${need}</span>
   <div class="cx-chat"><div class="cx-chath">${AV('#ffd43b','1C').replace('fill="#fff"','fill="#3d1f75"').replace('font-size="15"','font-size="11"').replace('<svg ','<svg style="width:34px" ')}<span>Groupe 1C · Fancy-fair <small>(25 membres)</small></span></div>
   <div class="cx-msgs">${M5.map((m,i)=>`<button class="cx-msg" data-i="${i}">${AV(m.c,m.who[0])}<span class="cx-bub"><b style="color:${m.c}">${m.who}</b>${api.esc(m.t)}</span></button>`).join('')}</div></div>`;
   api.$$('.cx-msg').forEach(b=>b.onclick=async()=>{const m=M5[+b.dataset.i];if(got>=need||b.classList.contains('bad'))return;
    if(m.bad){b.classList.add('bad');b.querySelector('.cx-bub').insertAdjacentHTML('beforeend',`<br><span class="cx-flag">${m.bad}</span>`);got++;api.$('#hc5').textContent=`Trouvé : ${got} / ${need}`;api.good(m.m);
     if(got===need){await api.sleep(2600);if(!api.alive())return;api.win()}}
    else{b.classList.add('fine');api.shake(b);api.fail(m.m)}})}
 }
 ],
 final:{word:'MERCI',scramble:'RCIEM',name:'La boîte aux lettres',title:'La boîte aux lettres magique',
  mission:'Remets les 5 lettres dans l\'ordre pour trouver le mot magique de la politesse !',
  hint:"C'est le petit mot de politesse qu'on écrit ou qu'on dit quand quelqu'un nous rend service.",
  say:"Ma boîte aux lettres magique s'ouvre avec un mot de 5 lettres. Remets-les dans l'ordre !",
  readySay:"Toutes les lettres sont là ! Clique sur la boîte aux lettres pour l'ouvrir.",
  winSay:"MERCI {nom} ! Grâce à toi, tous les messages de la fancy-fair sont partis. Rrrou rrrou, bravo !",
  icon:`<rect x="-6" y="0" width="12" height="44" fill="#495057"/><path d="M-40 -30 a22 22 0 0 1 22 -12 h36 a22 22 0 0 1 22 22 v26 h-80z" fill="#6f42c1" stroke="#3d1f75" stroke-width="4"/><path d="M-40 -30 a20 20 0 0 1 40 0 v36 h-40z" fill="#3d1f75"/><rect x="-32" y="-12" width="24" height="5" rx="2" fill="#ffd43b"/><path d="M26 -34 v-12 h16 v8 h-16" fill="#e03131" stroke="#8a1c1c" stroke-width="2.5"/>${env(-12,-28,.5,'#fab005')}`},
 diploma:{title:'Diplôme de pro de la communication',titleDuo:'Diplôme de pros de la communication',seal:'Plume',for:'pour avoir aidé Plume à envoyer tous les messages de la fancy-fair en',
  learned:[
   {k:'n',t:'Le bon outil',d:'Communiquer (courriel, chat, appel), collaborer (document partagé), partager (Drive, WeTransfer) : on choisit selon la situation.'},
   {k:'n',t:'Le courriel',d:'Expéditeur, destinataire, objet, corps du message, pièce jointe. Cc = copie visible, Cci = copie cachée.'},
   {k:'n',t:'Répondre ou transférer',d:'Répondre : à l\'expéditeur. Répondre à tous : à tout le monde, seulement si c\'est utile. Transférer : à une nouvelle personne.'},
   {k:'n',t:'La nétiquette',d:'La politesse d\'Internet : rester poli, pas de MAJUSCULES, rester dans le sujet, respecter la vie privée des autres.'}],
  foot:'Avant d\'envoyer, relis-toi : un message envoyé ne peut presque jamais être effacé !'}
};
})();
