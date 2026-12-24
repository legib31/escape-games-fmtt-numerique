/* Escape game « Le grand bazar de Clé-Mentine » — Numérique, chapitre 3 « Informations et données ».
   Notions (alignées sur le cours) : extension d'un fichier et logiciel qui l'ouvre, fichier déguisé (.jpg.exe),
   bit et octet (0 et 1), unités Ko < Mo < Go < To (≈ × 1 000), arborescence de dossiers, bien nommer un fichier. */
window.GAME = (function(){

/* ---------- Petits dessins réutilisables ---------- */
const doc=(x,y,lab,c,w=40,h=52)=>`<g transform="translate(${x} ${y})"><path d="M0 0 H${w-12} L${w} 12 V${h} H0 Z" fill="#fff" stroke="${c}" stroke-width="3" stroke-linejoin="round"/><path d="M${w-12} 0 V12 H${w}" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round"/><path d="M7 12 H${w-16} M7 20 H${w-8}" stroke="#ced4da" stroke-width="3" stroke-linecap="round"/><rect x="-4" y="${h-24}" width="${w+8}" height="16" rx="4" fill="${c}"/><text x="${w/2}" y="${h-12}" font-size="11" font-weight="900" fill="#fff" text-anchor="middle" font-family="Nunito,sans-serif">${lab}</text></g>`;
const fold=(x,y,c='#ffc94d',s=1)=>`<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 4 a4 4 0 0 1 4 -4 h12 l5 6 h19 a4 4 0 0 1 4 4 v22 a4 4 0 0 1 -4 4 h-36 a4 4 0 0 1 -4 -4z" fill="${c}" stroke="#8a5a00" stroke-width="2.5" stroke-linejoin="round"/><path d="M0 12 h44" stroke="#8a5a00" stroke-width="2" opacity=".35"/></g>`;
/* mini icône de fichier (pour les listes) */
const COL={jpg:'#1c7ed6',png:'#1c7ed6',mp3:'#e8590c',mp4:'#ae3ec9',docx:'#2b5bd7',xlsx:'#2f9e44',pptx:'#d9480f',zip:'#795548',pdf:'#c92a2a',exe:'#c92a2a'};
const fic=n=>{const e=n.slice(n.lastIndexOf('.')+1).toLowerCase(),c=COL[e]||'#495057';return `<svg viewBox="0 0 32 40" aria-hidden="true"><path d="M2 2 H22 L30 10 V38 H2 Z" fill="#fff" stroke="${c}" stroke-width="3" stroke-linejoin="round"/><path d="M22 2 V10 H30" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round"/><rect x="0" y="22" width="32" height="12" rx="3" fill="${c}"/></svg>`};
const folderIc=(c='#ffc94d')=>`<svg viewBox="-2 -2 48 40" aria-hidden="true">${fold(0,0,c)}</svg>`;

/* ---------- Le guide : Clé-Mentine, une clé USB clémentine ---------- */
const GUIDE=(id)=>`<ellipse cx="100" cy="240" rx="56" ry="7" fill="#000" opacity=".13"/>
<path d="M80 204 V226 M120 204 V226" stroke="#495057" stroke-width="9" stroke-linecap="round"/>
<ellipse cx="76" cy="230" rx="13" ry="7" fill="#0b7285"/><ellipse cx="124" cy="230" rx="13" ry="7" fill="#0b7285"/>
<path d="M42 136 Q20 128 18 104" fill="none" stroke="#e8590c" stroke-width="9" stroke-linecap="round"/><circle cx="18" cy="100" r="8" fill="#fff4e6" stroke="#c2410c" stroke-width="3"/>
<path d="M158 136 Q178 150 176 172" fill="none" stroke="#e8590c" stroke-width="9" stroke-linecap="round"/><circle cx="176" cy="176" r="8" fill="#fff4e6" stroke="#c2410c" stroke-width="3"/>
<rect x="70" y="14" width="60" height="50" rx="5" fill="#dee2e6" stroke="#495057" stroke-width="4"/><rect x="81" y="26" width="13" height="11" rx="2" fill="#495057"/><rect x="106" y="26" width="13" height="11" rx="2" fill="#495057"/>
<rect x="38" y="56" width="124" height="152" rx="34" fill="#ff922b" stroke="#c2410c" stroke-width="5"/>
<g fill="#e8590c" opacity=".4"><circle cx="58" cy="80" r="3"/><circle cx="146" cy="92" r="3"/><circle cx="54" cy="176" r="3"/><circle cx="148" cy="190" r="3"/><circle cx="66" cy="196" r="2.5"/><circle cx="138" cy="72" r="2.5"/></g>
<path d="M132 60 Q150 34 178 40 Q166 66 132 60Z" fill="#40c057" stroke="#2b8a3e" stroke-width="4" stroke-linejoin="round"/><path d="M137 58 Q154 48 170 44" fill="none" stroke="#2b8a3e" stroke-width="2.5"/>
<rect x="56" y="78" width="88" height="82" rx="22" fill="#fff4e6" stroke="#c2410c" stroke-width="3"/>
<circle cx="80" cy="108" r="10" fill="#141a33"/><circle cx="120" cy="108" r="10" fill="#141a33"/><circle cx="83" cy="104" r="3.5" fill="#fff"/><circle cx="123" cy="104" r="3.5" fill="#fff"/>
<ellipse cx="67" cy="128" rx="7" ry="4.5" fill="#ff8787" opacity=".75"/><ellipse cx="133" cy="128" rx="7" ry="4.5" fill="#ff8787" opacity=".75"/>
<path ${id?'id="gm" ':''}transform="translate(100 136)" d="M-16 -2 Q0 14 16 -2" fill="none" stroke="#141a33" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>
<circle cx="100" cy="184" r="8" fill="#3bc9db" stroke="#0b7285" stroke-width="3"/><circle cx="97" cy="181" r="2.5" fill="#fff"/>`;

/* ---------- Données des épreuves ---------- */
/* 1. Extensions */
const F1=[
 {n:'vacances_mer.jpg',d:'img',w:'une image (une photo)',ok:'Oui ! « .jpg », c\'est une photo : la visionneuse l\'ouvre.'},
 {n:'chanson_chorale.mp3',d:'med',w:'un son (de la musique)',ok:'Oui ! « .mp3 », c\'est un son.'},
 {n:'expose_volcans.pptx',d:'ppt',w:'une présentation (des diapositives)',ok:'Exact ! « .pptx », c\'est une présentation PowerPoint.'},
 {n:'devoir_francais.docx',d:'doc',w:'un document texte',ok:'Oui ! « .docx », c\'est un texte écrit avec Word.'},
 {n:'chaton_mignon.jpg.exe',d:'stop',w:'un programme',ok:'Bien vu ! Le nom finit par « .exe » : c\'est un programme déguisé en photo. On ne l\'ouvre jamais !'},
 {n:'notes_math.xlsx',d:'xls',w:'un tableau de calcul (tableur)',ok:'Oui ! « .xlsx », c\'est un tableau Excel.'},
 {n:'photos_classe.zip',d:'zip',w:'un fichier compressé (plusieurs fichiers rangés dans un seul)',ok:'Oui ! Un « .zip » regroupe plusieurs fichiers en un seul, plus petit.'},
 {n:'clip_fete.mp4',d:'med',w:'une vidéo',ok:'Oui ! Le même lecteur ouvre les sons ET les vidéos.'},
 {n:'logo_ecole.png',d:'img',w:'une image',ok:'Oui ! « .png », c\'est aussi une image (souvent un logo ou une capture d\'écran).'}
];
const D1=[
 {id:'img',l:'Visionneuse de photos',o:'les images',ic:`<rect x="4" y="8" width="40" height="32" rx="4" fill="#d0ebff" stroke="#1c7ed6" stroke-width="3"/><circle cx="34" cy="17" r="4" fill="#fab005"/><path d="M6 38 L18 22 L27 32 L32 26 L42 38Z" fill="#2f9e44"/>`},
 {id:'med',l:'Lecteur multimédia (VLC)',o:'les sons et les vidéos',ic:`<path d="M10 40 L24 6 L38 40Z" fill="#ff922b" stroke="#c2410c" stroke-width="3" stroke-linejoin="round"/><path d="M14 30 H34" stroke="#fff" stroke-width="4"/><rect x="8" y="38" width="32" height="6" rx="2" fill="#c2410c"/>`},
 {id:'doc',l:'Traitement de texte (Word)',o:'les documents texte',ic:`<rect x="8" y="4" width="32" height="40" rx="4" fill="#2b5bd7"/><text x="24" y="33" font-size="22" font-weight="900" fill="#fff" text-anchor="middle" font-family="Nunito,sans-serif">W</text>`},
 {id:'xls',l:'Tableur (Excel)',o:'les tableaux de calcul',ic:`<rect x="8" y="4" width="32" height="40" rx="4" fill="#2f9e44"/><text x="24" y="33" font-size="22" font-weight="900" fill="#fff" text-anchor="middle" font-family="Nunito,sans-serif">X</text>`},
 {id:'ppt',l:'Présentation (PowerPoint)',o:'les diaporamas',ic:`<rect x="8" y="4" width="32" height="40" rx="4" fill="#d9480f"/><text x="24" y="33" font-size="22" font-weight="900" fill="#fff" text-anchor="middle" font-family="Nunito,sans-serif">P</text>`},
 {id:'zip',l:'Explorateur de fichiers',o:'les fichiers compressés',ic:`<g transform="translate(2 6)">${fold(0,0)}</g><path d="M24 12 V38" stroke="#5c3d00" stroke-width="3" stroke-dasharray="3 3"/>`},
 {id:'stop',l:'STOP ! Je n\'ouvre pas',o:'rien ! Il bloque les programmes déguisés',ic:`<path d="M16 4 H32 L44 16 V32 L32 44 H16 L4 32 V16Z" fill="#e03131" stroke="#8a1c1c" stroke-width="3"/><text x="24" y="33" font-size="24" font-weight="900" fill="#fff" text-anchor="middle" font-family="Nunito,sans-serif">!</text>`}
];
const ext=n=>n.slice(n.lastIndexOf('.'));

/* 2. Pixels : le sourire de Clé-Mentine (8 lignes de 8 bits) */
const PX=['00111100','01000010','10100101','10000001','10100101','10011001','01000010','00111100'];

/* 3. Tailles */
const U=[{s:'Ko',f:'kilooctet',m:'≈ 1 000 octets',p:'kilo = mille'},{s:'Mo',f:'mégaoctet',m:'≈ 1 000 Ko',p:'méga = million'},{s:'Go',f:'gigaoctet',m:'≈ 1 000 Mo',p:'giga = milliard'},{s:'To',f:'téraoctet',m:'≈ 1 000 Go',p:'téra = mille milliards'}];
const K=[{n:'video_spectacle.mp4',s:700,t:'700 Mo'},{n:'film_dessin_anime.mp4',s:2000,t:'2 Go'},{n:'photos_fete.zip',s:250,t:'250 Mo'},{n:'album_classe.zip',s:150,t:'150 Mo'},{n:'expose_volcans.pptx',s:40,t:'40 Mo'},{n:'chanson_chorale.mp3',s:5,t:'5 Mo'},{n:'devoir_francais.docx',s:.5,t:'500 Ko'}];
const mo=n=>n.toLocaleString('fr-BE',{maximumFractionDigits:1})+' Mo';

/* 4. Arborescence */
const T4={ecole:'Ecole',maths:'Maths',francais:'Francais',sciences:'Sciences',photos:'Photos',loisirs:'Loisirs',musique:'Musique',videos:'Videos'};
const PATH={maths:'Documents › Ecole › Maths',francais:'Documents › Ecole › Francais',sciences:'Documents › Ecole › Sciences',photos:'Documents › Photos',musique:'Documents › Loisirs › Musique',videos:'Documents › Loisirs › Videos'};
const PARENT={maths:'ecole',francais:'ecole',sciences:'ecole',musique:'loisirs',videos:'loisirs',photos:''};
const F4=[
 {n:'devoir_math.xlsx',f:'maths',why:'Lis le nom : « devoir_math ». C\'est un travail pour le cours de maths. On range selon le SUJET du fichier.'},
 {n:'corr_math.pdf',f:'maths',why:'« corr_math », c\'est la correction d\'un exercice de maths. Peu importe que ce soit un .pdf : c\'est le sujet qui compte.'},
 {n:'devoir_fr.docx',f:'francais',why:'« fr », c\'est l\'abréviation de français : c\'est un devoir pour le cours de français.'},
 {n:'expose_volcans.pptx',f:'sciences',why:'Les volcans, on les étudie au cours de sciences : c\'est un travail d\'école.'},
 {n:'chaton.jpg',f:'photos',why:'C\'est la photo de ton chaton : ce n\'est pas un travail d\'école, ni de la musique.'},
 {n:'selfie_plage.jpg',f:'photos',why:'Un selfie, c\'est une photo : elle a sa place avec les autres photos.'},
 {n:'musique_preferee.mp3',f:'musique',why:'« .mp3 », c\'est un son : ta musique préférée, c\'est un loisir, pas un devoir !'},
 {n:'clip_fete.mp4',f:'videos',why:'« .mp4 », c\'est une vidéo de fête : un loisir, pas un travail d\'école.'}
];

/* 5. Bien nommer */
const N5=[
 {n:'Document1.docx',bad:true,m:'« Document1 » est un nom vague : impossible de savoir ce qu\'il contient sans l\'ouvrir.'},
 {n:'2026-10-15_math_fractions_v01.docx',bad:false,m:'Ce nom-là est très bien : la date (année-mois-jour), la matière, le sujet et la version. Cherche les noms mal choisis !'},
 {n:'devoir de français FINAL!!!.docx',bad:true,m:'Des espaces, un accent, des points d\'exclamation et « FINAL » au lieu d\'un numéro de version : quatre erreurs !'},
 {n:'IMG_2938.jpg',bad:true,m:'« IMG_2938 » ne dit rien sur la photo. Où ? Quand ? Quoi ? Mystère…'},
 {n:'numerique_chap3_resume_v02.docx',bad:false,m:'Ce nom est clair : le cours, le chapitre, le sujet et la version, sans espace ni accent. Il est bien choisi !'},
 {n:'rapport@ecole#2026.pdf',bad:true,m:'Les caractères spéciaux comme @ et # sont interdits dans un nom de fichier. On utilise des lettres, des chiffres, _ et -.'},
 {n:'2026-07-15_vacances_plage.jpg',bad:false,m:'Bon nom ! La date au format année-mois-jour, puis le sujet. On sait tout de suite ce que c\'est.'}
];
const T5=[
 {t:'2026-11-15',k:'date'},{t:'sciences',k:'mat'},{t:'volcans',k:'suj'},{t:'v01',k:'ver'},
 {t:'15 novembre',k:'x',why:'« 15 novembre » contient un espace et le mois en lettres. La date s\'écrit année-mois-jour en chiffres : ainsi, l\'ordinateur range les fichiers par date tout seul.'},
 {t:'résumé',k:'x',why:'« résumé » contient des accents. Dans un nom de fichier, on évite les accents : certains ordinateurs ne les comprennent pas.'},
 {t:'FINAL',k:'x',why:'« FINAL », puis « final2 », puis « VRAIMENT final »… On s\'y perd ! On utilise un numéro de version : v01, v02, v03…'},
 {t:'truc',k:'x',why:'« truc » est un mot vague : il ne dit pas ce que contient le fichier.'}
];

/* ---------- Le jeu ---------- */
const G0={
 id:'num-donnees',
 title:'Le grand bazar de Clé-Mentine',
 duration:'15 min',
 portal:{tab:'num',order:1,topics:'Extensions · bits et octets · Ko, Mo, Go, To · dossiers · noms de fichiers',
  blurb:'Clé-Mentine, la clé USB de la classe, a fait une chute : tous ses fichiers sont en vrac ! Lis les extensions, décode des 0 et des 1, remplis la clé sans la faire déborder et range tout dans les bons dossiers.',
  thumb:`<rect x="-60" y="-45" width="120" height="90" fill="#d0f4f8"/>${doc(-56,-30,'.jpg','#1c7ed6',30,40)}${doc(28,-6,'.mp3','#e8590c',30,40)}<g transform="translate(-36 -45) scale(.36)">${GUIDE(false)}</g>`},
 theme:{acc:'#0b7285',accd:'#064451',acc2:'light-dark(#d0f4f8,#0f3d47)'},
 css:`
.dx-belt{display:flex;flex-direction:column;align-items:center;gap:6px;background:linear-gradient(#0000 calc(100% - 14px),#495057 0) ,var(--soft);border-radius:18px;padding:12px 12px 24px;margin-bottom:14px;min-height:120px}
.dx-cnt{font-weight:900;color:var(--mut);font-size:14px}
.dx-file{display:flex;align-items:center;gap:12px;background:#fff;color:#141a33;border:3px solid #141a33;border-radius:16px;padding:10px 16px;box-shadow:0 5px 0 rgba(0,0,0,.2);animation:dxIn .4s ease-out;max-width:100%}
.dx-file svg{width:38px;flex:none}
.dx-fn{font:800 clamp(17px,3vw,26px)/1.15 ui-monospace,Consolas,monospace;word-break:break-all}
@keyframes dxIn{from{transform:translateX(-60px);opacity:0}}
.dx-file.go{transition:.35s;transform:translateY(30px) scale(.5);opacity:0}
.dx-doors{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,140px),1fr));gap:10px}
.dx-door{position:relative;border:3px solid var(--line);background:var(--card);color:var(--ink);border-radius:16px;padding:10px 8px;display:flex;flex-direction:column;align-items:center;gap:3px;text-align:center;min-height:116px;font-size:15px;transition:transform .15s,border-color .15s;line-height:1.15}
.dx-door:hover{border-color:var(--acc);transform:translateY(-2px)}
.dx-door svg{width:44px;height:44px;flex:none}
.dx-door .small{font-size:13px}
.dx-door.stop{border-color:#e03131}
.dx-n{position:absolute;top:6px;right:8px;font-style:normal;font-weight:900;font-size:13px;background:var(--acc);color:#fff;border-radius:99px;min-width:24px;padding:1px 6px}
.dx-n.z{opacity:0}
.dx-px{--cs:clamp(22px,5vw,40px);display:grid;gap:4px;justify-content:center}
.dx-r{display:grid;grid-template-columns:auto auto 20px;gap:8px;align-items:center}
.dx-code{font:800 clamp(12px,2vw,17px)/1 ui-monospace,Consolas,monospace;letter-spacing:.16em;background:var(--soft);border:2px solid var(--line);border-radius:8px;padding:6px 6px 6px 8px;color:var(--ink);transition:.3s}
.dx-cells{display:grid;grid-template-columns:repeat(8,var(--cs));gap:3px;transition:gap .6s}
.dx-c{width:var(--cs);height:var(--cs);border:2px solid #adb5bd;background:#fff;border-radius:5px;padding:0;transition:background .15s,border-radius .6s}
.dx-c.on{background:#0b7285;border-color:#064451}
.dx-ok{opacity:0;color:var(--ok);font-weight:900;font-size:22px;transition:.2s}
.dx-r.ok .dx-ok{opacity:1}.dx-r.ok .dx-code{background:#d7f5e3;color:#0b5a32;border-color:#14a05a}
.dx-px.done{gap:0}.dx-px.done .dx-cells{gap:0}.dx-px.done .dx-c{border-color:transparent;border-radius:0;cursor:default}.dx-px.done .dx-c:not(.on){background:#fff3bf}
.dx-stairs{display:flex;align-items:flex-end;justify-content:center;gap:6px;margin:6px 0 12px}
.dx-st{width:clamp(60px,15vw,100px);border-radius:12px 12px 0 0;background:var(--soft);border:3px dashed var(--line);display:flex;flex-direction:column;align-items:center;gap:2px;padding:8px 4px 0;text-align:center}
.dx-st b{font:800 26px/1 'Baloo 2',sans-serif}.dx-st small{font-size:12px;font-weight:800;line-height:1.15}
.dx-st.f{background:var(--acc);border:3px solid var(--accd);color:#fff;animation:pop .4s}
.dx-key{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px;align-items:start}
@media(max-width:760px){.dx-key{grid-template-columns:1fr}}
.dx-files{display:grid;gap:8px}
.dx-sz{display:flex;justify-content:space-between;align-items:center;gap:8px;border:3px solid var(--line);background:var(--card);color:var(--ink);border-radius:14px;padding:6px 10px;font-weight:800;text-align:left;min-height:50px;font-size:15px}
.dx-sz:hover{border-color:var(--acc)}
.dx-sz svg{width:22px;flex:none}.dx-sz span{flex:1;word-break:break-all}
.dx-sz b{white-space:nowrap;background:var(--acc2);color:var(--ink);border-radius:8px;padding:2px 8px}
.dx-sz.in{border-color:var(--ok);background:#d7f5e3;color:#0b5a32}.dx-sz.in b{background:#fff;color:#0b5a32}
.dx-usb{position:relative;background:#ff922b;border:4px solid #c2410c;border-radius:22px;padding:14px 14px 12px;margin-left:34px;color:#141a33}
.dx-usb::before{content:"";position:absolute;left:-38px;top:50%;width:34px;height:46px;margin-top:-23px;background:repeating-linear-gradient(#dee2e6 0 10px,#adb5bd 10px 14px);border:4px solid #495057;border-radius:6px 0 0 6px}
.dx-usb h4{margin:0 0 6px;font:800 18px 'Baloo 2',sans-serif;color:#141a33}
.dx-gauge{position:relative;height:34px;border-radius:10px;background:#fff;border:3px solid #141a33;overflow:hidden}
.dx-gauge i{display:block;height:100%;width:0;background:linear-gradient(90deg,#20c997,#0b7285);transition:width .5s}
.dx-gauge::after{content:"90 %";position:absolute;left:90%;top:0;bottom:0;border-left:3px dashed #c92a2a;font:900 10px/1 Nunito,sans-serif;color:#c92a2a;padding:2px 0 0 2px}
.dx-gauge.over{animation:shake .4s;border-color:#c92a2a}
.dx-tot{font-weight:900;margin:8px 0 4px;color:#141a33}
.dx-ink{display:flex;flex-wrap:wrap;gap:6px;min-height:30px}
.dx-ink button{border:0;background:#fff;color:#141a33;border-radius:8px;padding:4px 8px;font:800 12px ui-monospace,Consolas,monospace}
.dx-rg{display:grid;grid-template-columns:minmax(0,.85fr) minmax(0,1.15fr);gap:16px;align-items:start}
@media(max-width:760px){.dx-rg{grid-template-columns:1fr}}
.dx-desk{background:linear-gradient(160deg,#1c7ed6,#0b7285);border-radius:18px;padding:12px;display:flex;flex-wrap:wrap;gap:8px;align-content:flex-start;min-height:120px}
.dx-desk h4{color:#fff;width:100%;margin:0 0 2px;font:800 17px 'Baloo 2',sans-serif}
.dx-desk .chip{font-size:14px;padding:7px 10px;max-width:100%}.dx-desk .chip svg{width:20px}.dx-desk .chip span{word-break:break-all}
.dx-desk p{color:#fff;margin:0;font-weight:800}
.dx-tree{background:var(--card);border:3px solid var(--line);border-radius:18px;padding:12px;display:grid;gap:6px}
.dx-node{display:flex;flex-wrap:wrap;align-items:center;gap:8px;border:3px solid transparent;border-radius:12px;padding:4px 8px;font-weight:900;font-size:17px}
.dx-node.drop{border:3px dashed var(--line);background:var(--soft);cursor:pointer;min-height:48px}
.dx-node svg{width:32px;flex:none}
.dx-kids{margin-left:18px;padding-left:12px;border-left:3px solid var(--line);display:grid;gap:6px}
.dx-in{display:flex;flex-wrap:wrap;gap:4px;width:100%}.dx-in:empty{display:none}
.dx-in span{font:700 12px ui-monospace,Consolas,monospace;background:#d7f5e3;color:#0b5a32;border-radius:6px;padding:2px 6px;word-break:break-all}
.dx-exp{border:3px solid #141a33;border-radius:14px;overflow:hidden;background:var(--card)}
.dx-exph{background:#141a33;color:#fff;padding:6px 12px;font-weight:800;font-size:14px;display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}
.dx-fl{display:flex;align-items:center;gap:10px;width:100%;border:0;border-bottom:2px solid var(--line);background:transparent;color:var(--ink);padding:8px 12px;text-align:left;font:700 clamp(14px,2.2vw,17px)/1.25 ui-monospace,Consolas,monospace;min-height:48px;word-break:break-all}
.dx-fl:last-child{border-bottom:0}.dx-fl:hover{background:var(--soft)}
.dx-fl svg{width:22px;flex:none}
.dx-fl.bad{background:#fde0dd;color:#7a1710}.dx-fl.bad .nm{text-decoration:line-through;text-decoration-thickness:3px}
.dx-fl.bad::after{content:"✗ mal nommé";margin-left:auto;font:900 12px Nunito,sans-serif;white-space:nowrap}
.dx-name{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px;font:800 clamp(15px,2.4vw,20px) ui-monospace,Consolas,monospace;background:var(--soft);border-radius:14px;padding:12px}
.dx-slot{min-width:4.6em;min-height:48px;border:3px dashed var(--mut);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;padding:4px 8px}
.dx-slot.f{border-style:solid;border-color:var(--acc);background:var(--acc2)}
.dx-tiles{display:flex;flex-wrap:wrap;gap:8px;justify-content:center;margin-top:12px}
.dx-tiles .pkb{font-family:ui-monospace,Consolas,monospace}
.dx-tiles .pkb:disabled{opacity:.25;cursor:default}
`,
 guide:{name:'Clé-Mentine',pitch:1.35,svg:`<svg viewBox="0 0 200 250" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${GUIDE(true)}</svg>`},
 intro:{kicker:'Alerte fichiers !',title:'Clé-Mentine a tout mélangé !',
  text:'Clé-Mentine, la clé USB de la classe, est tombée du cartable. Boum ! Tous ses fichiers sont en vrac. Demain, elle doit apporter le travail de toute la classe… Aide-la à tout remettre en ordre !',
  icon:`${doc(-52,-34,'.jpg','#1c7ed6',30,40)}${doc(22,-30,'.mp3','#e8590c',30,40)}${doc(-20,0,'.???','#c92a2a',34,42)}`,
  lines:[["Aïe aïe aïe… Bonjour ! Je suis Clé-Mentine, la clé USB de la classe. Je viens de faire une chute terrible !",'sad'],["Tous mes fichiers sont mélangés. Je ne sais même plus ce que j'ai dans ma mémoire !",'wow'],["Avec toi, je vais tout remettre en ordre. Écris ton prénom, et c'est parti !",'happy']]},
 hub:{title:'Le grand bazar de Clé-Mentine',text:'Répare Clé-Mentine épreuve par épreuve. Clique sur la carte marquée « À faire ! ».',doneText:'Tout est rangé ! Il reste à ouvrir le coffre-fort de Clé-Mentine.',gauge:'Mémoire réparée',
  firstSay:"Merci {nom} ! On commence par mes fichiers en vrac. Clique sur la première épreuve !"},
 steps:[
 /* ===== 1. Extensions ===== */
 {name:'Le tapis des fichiers',title:'Le tapis roulant des fichiers',kind:'n',type:'custom',
  icon:`<rect x="-56" y="26" width="112" height="10" rx="5" fill="#495057"/><circle cx="-46" cy="40" r="5" fill="#868e96"/><circle cx="0" cy="40" r="5" fill="#868e96"/><circle cx="46" cy="40" r="5" fill="#868e96"/>${doc(-52,-26,'.jpg','#1c7ed6')}${doc(8,-26,'.mp3','#e8590c')}`,
  mission:'Lis l\'<strong>extension</strong> de chaque fichier (ce qui suit le <strong>dernier point</strong>) et envoie-le au logiciel qui sait l\'ouvrir.',
  say:"Mes fichiers défilent sur le tapis roulant. Regarde bien la fin de leur nom : l'extension te dit ce que c'est !",
  hint:"Ne lis que ce qui vient après le DERNIER point du nom. Demande-toi : est-ce une image, un son, une vidéo, un texte, un tableau, une présentation ou un fichier compressé ? Sous chaque porte, c'est écrit ce qu'elle ouvre.",
  win:"Bravo ! L'extension indique le type de fichier et le logiciel qui l'ouvre. Et on lit toujours ce qui suit le DERNIER point !",
  sol:`<ul style="margin:6px 0 0;padding-left:20px">${F1.map(f=>`<li><b>${f.n}</b> → ${D1.find(d=>d.id===f.d).l}</li>`).join('')}</ul><p class="small">Piège : chaton_mignon.jpg.exe a l'extension .exe (programme déguisé).</p>`,
  render(api){
   let i=0,busy=false;const cnt={};
   api.box.innerHTML=`<div class="dx-belt"><div class="dx-cnt" id="dxc"></div><div class="dx-file" id="dxf"></div></div>
   <div class="dx-doors">${D1.map(d=>`<button class="dx-door ${d.id==='stop'?'stop':''}" data-d="${d.id}"><svg viewBox="0 0 48 48" aria-hidden="true">${d.ic}</svg><b>${d.l}</b><span class="small">ouvre : ${d.o}</span><i class="dx-n z" data-n="${d.id}">0</i></button>`).join('')}</div>`;
   const show=()=>{const f=F1[i];api.$('#dxc').textContent=`Fichier ${i+1} sur ${F1.length}`;const el=api.$('#dxf');el.classList.remove('go');el.innerHTML=`${fic(f.n)}<span class="dx-fn">${api.esc(f.n)}</span>`;el.style.animation='none';void el.offsetWidth;el.style.animation=''};
   show();
   api.$$('.dx-door').forEach(b=>b.onclick=async()=>{
    if(busy||i>=F1.length)return;const f=F1[i],d=D1.find(x=>x.id===b.dataset.d);
    if(d.id===f.d){busy=true;cnt[d.id]=(cnt[d.id]||0)+1;const n=b.querySelector('.dx-n');n.textContent=cnt[d.id];n.classList.remove('z');
     api.$('#dxf').classList.add('go');api.good(f.ok);await api.sleep(d.id==='stop'?1400:650);if(!api.alive())return;i++;busy=false;
     if(i>=F1.length){api.$('#dxc').textContent='Tous les fichiers sont livrés !';api.$('#dxf').innerHTML='<span class="dx-fn">✓</span>';return api.win()}
     show()}
    else{api.shake(b);
     if(f.d==='stop')api.fail("Attention, piège ! L'extension, c'est ce qui suit le DERNIER point : « .exe ». Ce n'est pas une photo, c'est un programme déguisé. On ne l'ouvre pas !");
     else if(d.id==='stop')api.fail(`Pas de panique : « ${ext(f.n)} », c'est ${f.w}. Ce n'est pas un programme, il n'y a pas de danger. Envoie-le au bon logiciel !`);
     else api.fail(`« ${ext(f.n)} », c'est ${f.w}. Or ce logiciel ouvre ${d.o}. Essaie une autre porte !`)}
   })}
 },
 /* ===== 2. Bits et pixels ===== */
 {name:'Des 0 et des 1',title:'L\'image cachée dans les 0 et les 1',kind:'n',type:'custom',
  icon:(()=>{let s='<rect x="-44" y="-42" width="88" height="88" rx="6" fill="#fff" stroke="#141a33" stroke-width="3"/>';PX.forEach((r,y)=>[...r].forEach((b,x)=>{if(b==='1')s+=`<rect x="${-40+x*10}" y="${-38+y*10}" width="10" height="10" fill="#0b7285"/>`}));return s})(),
  mission:'Une photo de Clé-Mentine est abîmée : il ne reste que son code. Colorie la grille : <strong>1 = case coloriée</strong>, <strong>0 = case blanche</strong>.',
  fig:`<div class="box" style="margin:0"><b>Le savais-tu ?</b> L'ordinateur ne comprend que deux signes : 0 et 1. Un seul 0 ou un seul 1, c'est un <b>bit</b>. Un paquet de <b>8 bits</b>, c'est un <b>octet</b>. Ici, chaque ligne de la grille = 8 bits.</div>`,
  say:"Oh non, une de mes photos est cassée ! Il ne reste que des 0 et des 1. Lis chaque ligne et colorie les cases qui ont un 1.",
  hint:"Lis le code de gauche à droite, comme un mot : le 1er chiffre correspond à la 1re case de la ligne, le 2e chiffre à la 2e case… Un 1 : tu colories. Un 0 : tu laisses blanc.",
  win:"Génial ! Une image numérique, c'est une grille de petits points (les pixels), écrits avec des 0 et des 1. 8 bits = 1 octet !",
  sol:`<p style="margin:4px 0">Grille à colorier (■ = 1) :</p><pre style="font:700 16px/1.05 ui-monospace,Consolas,monospace;margin:0">${PX.map(r=>r.replace(/1/g,'■').replace(/0/g,'·')).join('\n')}</pre><p style="margin:6px 0 0">C'est un smiley. Question : l'image = 8 lignes de 8 bits = <b>8 octets</b> (64 bits).</p>`,
  render(api){
   const g=PX.map(()=>Array(8).fill(0));let done=false;
   api.box.innerHTML=`<div class="dx-px" id="px">${PX.map((r,y)=>`<div class="dx-r"><span class="dx-code" aria-label="Ligne ${y+1} : ${r.split('').join(' ')}">${r}</span><div class="dx-cells">${[...r].map((_,x)=>`<button class="dx-c" data-x="${x}" data-y="${y}" aria-label="Ligne ${y+1}, case ${x+1}" aria-pressed="false"></button>`).join('')}</div><span class="dx-ok" aria-hidden="true">✓</span></div>`).join('')}</div>
   <p class="small" style="text-align:center">Clique sur une case pour la colorier (1) ou l'effacer (0). Quand une ligne est juste, elle devient verte.</p><div id="pxq"></div>`;
   const all=()=>g.every((r,y)=>r.join('')===PX[y]);
   api.$$('.dx-c').forEach(b=>b.onclick=()=>{if(done)return;const x=+b.dataset.x,y=+b.dataset.y;g[y][x]^=1;b.classList.toggle('on',!!g[y][x]);b.setAttribute('aria-pressed',String(!!g[y][x]));api.tone(g[y][x]?720:420,.05,'square');
    const row=b.closest('.dx-r'),ok=g[y].join('')===PX[y],was=row.classList.contains('ok');row.classList.toggle('ok',ok);if(ok&&!was)api.sfx.good();
    if(all())reveal()});
   async function reveal(){done=true;api.$('#px').classList.add('done');api.say("Ooh ! C'est mon sourire ! Il est fait uniquement de 0 et de 1.",'wow');await api.sleep(1600);if(!api.alive())return;
    const Q=[['8 octets',''],['64 octets',"64, c'est le nombre de cases, donc de BITS. Mais il faut 8 bits pour faire 1 octet. Combien de lignes de 8 bits as-tu ?"],['1 Ko',"1 Ko, c'est environ 1 000 octets : beaucoup trop ! Compte plutôt les lignes de 8 bits."],['2 octets',"Il n'y a que deux sortes de bits, 0 et 1… mais ce n'est pas le nombre d'octets ! Une ligne de 8 bits = 1 octet. Compte les lignes."]];
    api.$('#pxq').innerHTML=`<div class="box" style="margin-top:14px"><p class="qq">Une ligne = 8 bits = 1 octet. Combien d'octets faut-il pour toute l'image ?</p><div class="cards" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,130px),1fr))">${api.shuffle([0,1,2,3]).map(j=>`<button class="pick" data-j="${j}" style="text-align:center">${Q[j][0]}</button>`).join('')}</div></div>`;
    api.$('#pxq').scrollIntoView({behavior:'smooth',block:'nearest'});
    api.$$('#pxq .pick').forEach(b=>b.onclick=()=>{if(b.disabled)return;const j=+b.dataset.j;
     if(j===0){api.$$('#pxq .pick').forEach(x=>x.disabled=true);b.classList.add('good');api.win()}
     else{b.classList.add('badc');b.disabled=true;api.fail(Q[j][1])}})}
  }
 },
 /* ===== 3. Tailles ===== */
 {name:'L\'escalier des tailles',title:'Ko, Mo, Go, To : remplis la clé !',kind:'n',type:'custom',
  icon:`${[0,1,2,3].map(i=>`<rect x="${-54+i*27}" y="${30-16-i*14}" width="25" height="${16+i*14+8}" rx="3" fill="${['#99e9f2','#3bc9db','#1098ad','#0b7285'][i]}" stroke="#064451" stroke-width="2"/><text x="${-41.5+i*27}" y="${30-4-i*14}" font-size="11" font-weight="900" fill="${i>1?'#fff':'#064451'}" text-anchor="middle" font-family="Nunito,sans-serif">${U[i].s}</text>`).join('')}<path d="M-46 -30 Q-10 -48 30 -36" fill="none" stroke="#e8590c" stroke-width="3" stroke-dasharray="4 3"/><path d="M30 -36 l-8 -3 m8 3 l-5 7" stroke="#e8590c" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  mission:'D\'abord, range les unités de taille de la plus petite à la plus grande. Ensuite, remplis Clé-Mentine à plus de 90 %… <strong>sans la faire déborder</strong> !',
  say:"Pour transporter le travail de la classe, je dois savoir ce qui rentre dans ma mémoire. Commence par l'escalier des tailles !",
  hint:"Kilo = mille, Méga = million, Giga = milliard, Téra = mille milliards. À chaque marche, on multiplie par 1 000. Pour la clé : 1 Go, c'est environ 1 000 Mo. Commence par les plus gros fichiers qui rentrent, et n'oublie pas que 500 Ko, c'est seulement un demi-Mo.",
  win:"Bravo ! Ko < Mo < Go < To : à chaque marche, on multiplie par 1 000. Et 1 Go, c'est environ 1 000 Mo.",
  sol:`<p style="margin:4px 0">Escalier : <b>Ko &lt; Mo &lt; Go &lt; To</b> (× 1 000 à chaque marche).</p><p style="margin:4px 0">Clé de 1 Go (1 000 Mo), à remplir à 900 Mo ou plus : il faut <b>video_spectacle.mp4 (700 Mo) + photos_fete.zip (250 Mo)</b> = 950 Mo. On peut ajouter l'exposé (40 Mo), la chanson (5 Mo) et le devoir (500 Ko = 0,5 Mo) : 995,5 Mo. Le film (2 Go = 2 000 Mo) ne rentre jamais ; l'album (150 Mo) fait déborder avec la vidéo et les photos.</p>`,
  render(api){
   let e=0,won=false;const inK=new Set();
   api.box.innerHTML=`<div id="ph1"><p class="qq">1. Range les unités sur l'escalier, de la plus petite à la plus grande.</p>
   <div class="dx-stairs">${U.map((u,i)=>`<div class="dx-st" data-i="${i}" style="height:${96+i*30}px"></div>`).join('')}</div>
   <div class="row" style="justify-content:center;margin-top:0" id="ub">${api.shuffle([0,1,2,3]).map(i=>`<button class="pkb dx-u" data-i="${i}" style="font-size:22px;min-width:76px">${U[i].s}</button>`).join('')}</div></div><div id="ph2"></div>`;
   api.$$('.dx-u').forEach(b=>b.onclick=async()=>{const i=+b.dataset.i;
    if(i===e){const st=api.$(`.dx-st[data-i="${i}"]`);st.classList.add('f');st.innerHTML=`<b>${U[i].s}</b><small>${U[i].f}</small><small>${U[i].m}</small>`;b.remove();e++;api.sfx.good();
     if(e===4){api.say("L'escalier est en ordre ! Maintenant, remplis ma mémoire.",'happy');await api.sleep(900);if(!api.alive())return;phase2()}}
    else{api.shake(b);api.fail(`Pas encore ! ${U[i].s} veut dire ${U[i].f} (${U[i].p}). Il reste une unité plus petite : trouve-la d'abord !`)}});
   function phase2(){
    const p=api.$('#ph2');
    p.innerHTML=`<p class="qq" style="margin-top:18px">2. Clé-Mentine a <b>1 Go</b> de place libre (≈ 1 000 Mo). Clique sur des fichiers pour la remplir à <b>plus de 90 %</b>, sans déborder !</p>
    <div class="dx-key"><div class="dx-files">${K.map((k,i)=>`<button class="dx-sz" data-i="${i}">${fic(k.n)}<span>${k.n}</span><b>${k.t}</b></button>`).join('')}</div>
    <div class="dx-usb"><h4>Mémoire de Clé-Mentine : 1 Go</h4><div class="dx-gauge" id="gg"><i></i></div><p class="dx-tot" id="gt"></p><div class="dx-ink" id="gi"></div><p class="small" style="color:#141a33;margin:6px 0 0">Clique sur un fichier de la clé pour le retirer.</p></div></div>`;
    p.scrollIntoView({behavior:'smooth',block:'start'});
    const tot=()=>[...inK].reduce((a,i)=>a+K[i].s,0);
    const draw=()=>{const t=tot();api.$('#gg i').style.width=Math.min(100,t/10)+'%';api.$('#gt').textContent=`Utilisé : ${mo(t)} sur 1 000 Mo`;
     api.$$('.dx-sz').forEach(b=>b.classList.toggle('in',inK.has(+b.dataset.i)));
     api.$('#gi').innerHTML=[...inK].map(i=>`<button data-i="${i}" aria-label="Retirer ${K[i].n}">${K[i].n} ✕</button>`).join('');
     api.$$('#gi button').forEach(b=>b.onclick=()=>tog(+b.dataset.i))};
    function tog(i){if(won)return;
     if(inK.has(i)){inK.delete(i);api.tone(300,.06,'square');return draw()}
     const t=tot(),n=t+K[i].s;
     if(n>1000){const g=api.$('#gg');g.classList.remove('over');void g.offsetWidth;g.classList.add('over');
      return api.fail(K[i].s>1000?`${K[i].t}, c'est 2 000 Mo : ce film est à lui seul deux fois plus gros que toute la clé (1 Go ≈ 1 000 Mo) !`:`Ça déborde ! ${mo(t)} + ${mo(K[i].s)} = ${mo(n)}. C'est plus que 1 Go (≈ 1 000 Mo). Retire un fichier ou choisis-en un plus petit.`)}
     inK.add(i);api.tone(520+inK.size*40,.08,'triangle');draw();
     if(n>=900){won=true;api.$('#gt').textContent=`Utilisé : ${mo(n)} sur 1 000 Mo. Clé remplie, sans déborder !`;api.win()}}
    api.$$('.dx-sz').forEach(b=>b.onclick=()=>tog(+b.dataset.i));draw()}
  }
 },
 /* ===== 4. Arborescence ===== */
 {name:'Le grand rangement',title:'Range les fichiers dans les dossiers',kind:'n',type:'custom',
  icon:`${fold(-52,-40,'#ffc94d',.8)}<path d="M-40 -10 V34 M-40 0 H-14 M-40 30 H-14" stroke="#495057" stroke-width="3" fill="none"/>${fold(-12,-12,'#ffd8a8',.75)}${fold(-12,18,'#ffd8a8',.75)}${fold(30,18,'#c5f6fa',.55)}<path d="M24 30 H30" stroke="#495057" stroke-width="3"/>`,
  mission:'Les fichiers traînent sur le Bureau. Glisse chacun d\'eux dans le <strong>sous-dossier</strong> qui correspond à son sujet.',
  say:"Mon Bureau est un vrai bazar ! Range chaque fichier dans le bon tiroir : un dossier, puis un sous-dossier.",
  hint:"Lis le NOM du fichier pour savoir de quoi il parle (maths, français, volcans, photo, musique, vidéo). Puis choisis le sous-dossier le plus précis. On range selon le sujet, pas selon l'extension !",
  win:"Super ! Des dossiers dans des dossiers, ça forme une arborescence, comme un arbre. Chaque fichier a maintenant son chemin, par exemple Documents › Ecole › Maths.",
  sol:`<ul style="margin:6px 0 0;padding-left:20px">${F4.map(f=>`<li><b>${f.n}</b> → ${PATH[f.f]}</li>`).join('')}</ul>`,
  render(api){
   const node=(id,ic='#ffc94d')=>`<div class="dx-node drop" data-f="${id}">${folderIc(ic)}<span>${T4[id]}</span><div class="dx-in"></div></div>`;
   api.box.innerHTML=`<div class="dx-rg"><div class="dx-desk" id="desk"><h4>Le Bureau</h4>${api.shuffle(F4.map((_,i)=>i)).map(i=>`<div class="chip" data-i="${i}">${fic(F4[i].n)}<span>${F4[i].n}</span></div>`).join('')}</div>
   <div class="dx-tree"><div class="dx-node">${folderIc('#ffe066')}<span>Documents</span></div><div class="dx-kids">
    ${node('ecole')}<div class="dx-kids">${node('maths','#ffd8a8')}${node('francais','#ffd8a8')}${node('sciences','#ffd8a8')}</div>
    ${node('photos')}
    ${node('loisirs')}<div class="dx-kids">${node('musique','#c5f6fa')}${node('videos','#c5f6fa')}</div>
   </div></div></div><p class="small" style="margin-top:10px">Glisse un fichier sur un dossier (ou clique sur le fichier, puis sur le dossier).</p>`;
   api.$$('#desk .chip').forEach(c=>api.draggable(c,+c.dataset.i));
   api.onDrop((z,i,el)=>{const f=z.dataset.f;if(!f||!F4[i]||!el.isConnected)return;const it=F4[i];
    if(f===it.f){el.remove();z.querySelector('.dx-in').insertAdjacentHTML('beforeend',`<span>${it.n}</span>`);
     if(!api.$('#desk .chip')){api.$('#desk').insertAdjacentHTML('beforeend','<p>Le Bureau est rangé !</p>');return api.win()}
     api.good(`Rangé ! Son chemin : ${PATH[f]} › ${it.n}`)}
    else if(f===PARENT[it.f]){api.shake(z);api.fail(`Bonne direction, c'est bien dans « ${T4[f]} » ! Mais sois plus précis : choisis le sous-dossier qui correspond.`,false)}
    else{api.shake(z);api.fail(it.why)}})}
 },
 /* ===== 5. Bien nommer ===== */
 {name:'Le bon nom',title:'Un nom qui dit tout',kind:'n',type:'custom',
  icon:`${doc(-50,-34,'.docx','#2b5bd7',44,60)}<rect x="4" y="-8" width="54" height="22" rx="5" fill="#fff" stroke="#0b7285" stroke-width="3"/><text x="31" y="7" font-size="10" font-weight="900" fill="#0b7285" text-anchor="middle" font-family="ui-monospace,Consolas,monospace">_v01</text><g transform="translate(10 24) rotate(-35)"><rect x="0" y="-5" width="40" height="10" rx="2" fill="#fab005" stroke="#8a5a00" stroke-width="2"/><path d="M40 -5 L50 0 L40 5Z" fill="#ffe8cc" stroke="#8a5a00" stroke-width="2"/></g>`,
  mission:'Repère les <strong>4 fichiers mal nommés</strong>, puis fabrique un nom parfait pour le résumé de sciences de Clé-Mentine.',
  say:"Certains de mes fichiers ont des noms impossibles ! Trouve les 4 fichiers mal nommés.",
  hint:"Un bon nom dit ce que contient le fichier sans devoir l'ouvrir. Il n'a ni espace, ni accent, ni caractère spécial comme @ ou #. Il peut commencer par la date (année-mois-jour) et finir par un numéro de version (v01, v02…).",
  win:"Parfait ! Un bon nom : la date (année-mois-jour), le sujet, la version, sans espace ni accent. Tu retrouveras tes fichiers en un clin d'œil !",
  sol:`<p style="margin:4px 0">Mal nommés : <b>Document1.docx</b> (vague), <b>devoir de français FINAL!!!.docx</b> (espaces, accent, !!!, FINAL), <b>IMG_2938.jpg</b> (ne dit rien), <b>rapport@ecole#2026.pdf</b> (@ et #).</p><p style="margin:4px 0">Nom à construire : <b>2026-11-15_sciences_volcans_v01.docx</b> (date au début, version à la fin ; « volcans_sciences » est aussi accepté au milieu).</p>`,
  render(api){
   let found=0;
   api.box.innerHTML=`<div id="p1"><div class="dx-exp"><div class="dx-exph"><span>Explorateur de fichiers</span><span>Documents › Ecole</span></div>${N5.map((f,i)=>`<button class="dx-fl" data-i="${i}">${fic(f.n)}<span class="nm">${api.esc(f.n)}</span></button>`).join('')}</div><p class="small" style="margin-top:8px" id="c5">Mal nommés trouvés : 0 / 4</p></div><div id="p2"></div>`;
   api.$$('.dx-fl').forEach(b=>b.onclick=async()=>{const f=N5[+b.dataset.i];if(b.classList.contains('bad')||found>=4)return;
    if(f.bad){b.classList.add('bad');found++;api.$('#c5').textContent=`Mal nommés trouvés : ${found} / 4`;api.good(f.m);
     if(found===4){await api.sleep(2600);if(!api.alive())return;phase2()}}
    else{api.shake(b);api.fail(f.m)}});
   function phase2(){
    const slots=[null,null,null,null];
    api.$('#p2').innerHTML=`<div class="box" style="margin-top:16px"><p class="qq">Clé-Mentine enregistre le <b>résumé de sciences sur les volcans</b>, écrit le <b>15 novembre 2026</b>. C'est la <b>première version</b>. Construis son nom !</p>
    <div class="dx-name" id="nm"></div><div class="dx-tiles" id="tl"></div><div class="row" style="justify-content:center"><button class="btn" id="sv" disabled>Enregistrer</button></div>
    <p class="small" style="text-align:center;margin-bottom:0">Clique sur une étiquette pour l'ajouter. Clique sur une case pour la vider.</p></div>`;
    api.$('#p2').scrollIntoView({behavior:'smooth',block:'start'});
    api.say("Maintenant, aide-moi à bien nommer mon résumé de sciences. Choisis les bonnes étiquettes !",'ok');
    const order=api.shuffle(T5.map((_,i)=>i));
    const draw=()=>{api.$('#nm').innerHTML=slots.map((s,j)=>`<button class="dx-slot ${s!==null?'f':''}" data-j="${j}" aria-label="Case ${j+1}">${s!==null?T5[s].t:'…'}</button>${j<3?'<span>_</span>':''}`).join('')+'<span>.docx</span>';
     api.$('#tl').innerHTML=order.map(i=>`<button class="pkb" data-i="${i}" ${slots.includes(i)?'disabled':''}>${T5[i].t}</button>`).join('');
     api.$$('#nm .dx-slot').forEach(b=>b.onclick=()=>{const j=+b.dataset.j;if(slots[j]===null)return;slots[j]=null;api.tone(300,.06,'square');draw()});
     api.$$('#tl .pkb').forEach(b=>b.onclick=()=>{const i=+b.dataset.i,t=T5[i];if(slots.includes(i))return;
      if(t.k==='x'){api.shake(b);return api.fail(t.why)}
      const j=slots.indexOf(null);if(j<0)return;slots[j]=i;api.sfx.click();draw()});
     api.$('#sv').disabled=slots.includes(null)};
    draw();
    api.$('#sv').onclick=()=>{const k=slots.map(s=>s===null?'':T5[s].k);if(k.includes(''))return;
     if(k[0]!=='date'){api.shake(api.$('#nm'));return api.fail("La date se met au DÉBUT du nom, au format année-mois-jour. Ainsi, quand on trie par nom, les fichiers se rangent tout seuls par date !")}
     if(k[3]!=='ver'){api.shake(api.$('#nm'));return api.fail("Le numéro de version se met à la FIN du nom : v01, puis v02, v03… On voit tout de suite quelle version est la plus récente.")}
     api.$('#sv').disabled=true;api.$$('#nm .dx-slot,#tl .pkb').forEach(b=>b.disabled=true);api.win()}}
  }
 }
 ],
 final:{word:'OCTET',scramble:'TECTO',name:'Le coffre-fort',title:'Le coffre-fort de Clé-Mentine',
  mission:'Remets les 5 lettres dans l\'ordre pour trouver le mot secret : l\'unité de base qui mesure la taille des fichiers !',
  hint:"C'est un petit paquet de 8 bits. Tu le retrouves caché dans Ko, Mo, Go et To : c'est le « o » !",
  say:"Mon coffre-fort s'ouvre avec un mot de 5 lettres. Remets mes lettres dans l'ordre !",
  readySay:"Toutes mes lettres sont là ! Clique sur le coffre-fort pour l'ouvrir.",
  winSay:"Clic ! Le coffre s'ouvre ! Merci {nom}, grâce à toi, je suis enfin rangée !",
  icon:`<rect x="-40" y="-38" width="80" height="72" rx="8" fill="#495057" stroke="#141a33" stroke-width="4"/><rect x="-32" y="-30" width="64" height="56" rx="5" fill="#adb5bd"/><circle cy="-2" r="17" fill="#dee2e6" stroke="#141a33" stroke-width="3"/><path d="M0 -2 V-14 M0 -2 L10 5" stroke="#141a33" stroke-width="3" stroke-linecap="round"/><rect x="-36" y="34" width="12" height="7" fill="#141a33"/><rect x="24" y="34" width="12" height="7" fill="#141a33"/><rect x="26" y="-10" width="6" height="18" rx="2" fill="#fab005"/>`},
 diploma:{title:'Diplôme d\'expert·e des données',titleDuo:'Diplôme d\'expert·es des données',seal:'Clé-Mentine',for:'pour avoir remis en ordre la mémoire de Clé-Mentine en',
  learned:[
   {k:'n',t:'Les extensions',d:'Ce qui suit le dernier point (.jpg, .mp3, .docx…) indique le type de fichier et le logiciel qui l\'ouvre. Attention aux fichiers déguisés en .exe !'},
   {k:'n',t:'Bits et octets',d:'L\'ordinateur écrit tout avec des 0 et des 1 (les bits). 8 bits = 1 octet. Une image est une grille de pixels.'},
   {k:'n',t:'Les tailles',d:'Ko < Mo < Go < To : on multiplie par 1 000 à chaque marche. On vérifie la place avant de remplir une clé.'},
   {k:'n',t:'Ranger et nommer',d:'Des dossiers et sous-dossiers (une arborescence), et des noms clairs : date, sujet, version, sans espace ni accent.'}],
  foot:'Un fichier bien nommé et bien rangé, c\'est un fichier retrouvé en quelques secondes !'}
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
const G=G0,{r1,SVG0,nest,glow,tag}=CN.h;
const MOUTHS={happy:'M-16 -2 Q0 14 16 -2',wow:'M-7 2 a7 6 0 1 0 14 0 a7 6 0 1 0 -14 0',sad:'M-14 6 Q0 -4 14 6',ok:'M-12 2 H12'};
/* Clé-Mentine, avec la bouche voulue (sans id="gm", pour ne pas gêner le guide du jeu) */
const CM=(m='happy')=>`<svg viewBox="0 0 200 250" xmlns="http://www.w3.org/2000/svg">${GUIDE(false).replace(/(<path transform="translate\(100 136\)") d="[^"]*"/,`$1 d="${MOUTHS[m]}"`)}</svg>`;
const W=(x,y,cls,st,inner)=>`<g transform="translate(${x} ${y})"><g class="${cls}" style="${st}">${inner}</g></g>`;
const TXT=(x,y,s,size,fill,extra='')=>`<text x="${x}" y="${y}" font-family="Nunito,sans-serif" font-weight="900" font-size="${size}" fill="${fill}" ${/text-anchor/.test(extra)?'':'text-anchor="middle"'} ${extra}>${s}</text>`;
const confetti=(n,d0)=>{const cols=['#ffd400','#3bc9db','#e64980','#69db7c','#ff922b'];let s='';
 for(let i=0;i<n;i++){const x=r1(20+((i*97)%920)),y=r1(-20-((i*53)%120));s+=`<rect x="${x}" y="${y}" width="10" height="16" rx="2" fill="${cols[i%5]}" class="conf" style="--d:${r1(d0+(i%10)*.12)}s;--dd:${r1(2.2+(i%4)*.4)}s;--cr:${(i%2?1:-1)*(360+i*23)}deg"/>`}return s};
const Q=(x,y,d,c='#ffd400')=>W(x,y,'pop',`--d:${d}s`,`<circle r="20" fill="${c}" stroke="#141a33" stroke-width="3"/>${TXT(0,9,'?',26,'#141a33')}`);
const TILE=c=>`<rect x="-28" y="-30" width="56" height="64" rx="10" fill="#064451"/><rect x="-28" y="-34" width="56" height="64" rx="10" fill="#e3fafc" stroke="#0b7285" stroke-width="3"/>${TXT(0,12,c,36,'#064451')}`;
const LENS=`<path d="M30 30 L64 64" stroke="#141a33" stroke-width="16" stroke-linecap="round"/><path d="M32 32 L62 62" stroke="#e8590c" stroke-width="9" stroke-linecap="round"/><circle r="44" fill="#e3fafc" fill-opacity=".35" stroke="#141a33" stroke-width="7"/><path d="M-26 -14 A30 30 0 0 1 -10 -28" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/>`;

/* ---------- petits dessins (centrés sur 0,0) ---------- */
const FILE=(ext,c)=>`<path d="M-22 -28 H10 L22 -16 V28 H-22Z" fill="#fff" stroke="${c}" stroke-width="3" stroke-linejoin="round"/><path d="M10 -28 V-16 H22" fill="none" stroke="${c}" stroke-width="3" stroke-linejoin="round"/><path d="M-14 -16 H4 M-14 -8 H12" stroke="#ced4da" stroke-width="3" stroke-linecap="round"/><rect x="-26" y="2" width="52" height="17" rx="4" fill="${c}"/>${TXT(0,15,ext,12,'#fff')}`;
const FOLDER=(c='#ffc94d')=>`<path d="M-44 -26 a6 6 0 0 1 6 -6 h22 l8 9 h46 a6 6 0 0 1 6 6 v44 a6 6 0 0 1 -6 6 h-76 a6 6 0 0 1 -6 -6z" fill="${c}" stroke="#8a5a00" stroke-width="3" stroke-linejoin="round"/><path d="M-44 -12 h88" stroke="#8a5a00" stroke-width="2" opacity=".35"/>`;
const APPS={
 img:['#d0ebff','#1c7ed6','<path d="M-20 18 L-6 -2 L4 10 L10 4 L22 18Z" fill="#1c7ed6"/><circle cx="12" cy="-12" r="6" fill="#fab005"/>'],
 med:['#fff4e6','#e8590c','<path d="M-10 -16 L18 0 L-10 16Z" fill="#e8590c" stroke="#c2410c" stroke-width="3" stroke-linejoin="round"/>'],
 doc:['#e7f5ff','#2b5bd7','<path d="M-18 -14 H18 M-18 -4 H18 M-18 6 H18 M-18 16 H6" stroke="#2b5bd7" stroke-width="4" stroke-linecap="round"/>'],
 xls:['#ebfbee','#2f9e44','<path d="M-20 -18 H20 V18 H-20Z M-20 -6 H20 M-20 6 H20 M-6 -18 V18 M8 -18 V18" fill="#fff" stroke="#2f9e44" stroke-width="2.5"/>'],
 ppt:['#fff4e6','#d9480f','<rect x="-22" y="-20" width="44" height="30" rx="3" fill="#fff" stroke="#d9480f" stroke-width="2.5"/><path d="M-12 4 V-4 M-2 4 V-12 M8 4 V-8" stroke="#d9480f" stroke-width="5"/><path d="M0 10 V20 M-10 20 H10" stroke="#d9480f" stroke-width="3"/>'],
 zip:['#fff9db','#795548','<path d="M-22 -12 a4 4 0 0 1 4 -4 h12 l5 6 h19 a4 4 0 0 1 4 4 v22 a4 4 0 0 1 -4 4 h-36 a4 4 0 0 1 -4 -4z" fill="#ffc94d" stroke="#795548" stroke-width="2.5"/><path d="M0 -6 V20" stroke="#795548" stroke-width="3" stroke-dasharray="3 3"/>']};
const APP=k=>{const [bg,st,ic]=APPS[k];return `<rect x="-32" y="-32" width="64" height="64" rx="14" fill="${bg}" stroke="${st}" stroke-width="3.5"/>${ic}`};
const CHIP=`<g stroke="#3bc9db" stroke-width="3" opacity=".7">${[-30,-15,0,15,30].map(x=>`<path d="M${x} -40 V-30 M${x} 30 V40"/>`).join('')}</g><rect x="-44" y="-30" width="88" height="60" rx="6" fill="#0b2d36" stroke="#3bc9db" stroke-width="2.5"/>${TXT(0,7,'64 Go',17,'#99e9f2')}`;

/* dans la mémoire : un circuit imprimé, des 0 et des 1 qui flottent */
const MEM=(p,o={})=>`<defs>
 <linearGradient id="${p}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#03181f"/><stop offset=".6" stop-color="#0a4752"/><stop offset="1" stop-color="#0b7285"/></linearGradient>
 <linearGradient id="${p}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0a3d47"/><stop offset="1" stop-color="#03181f"/></linearGradient>
 ${glow(p+'g',4)}</defs>
 <rect width="960" height="540" fill="url(#${p}s)"/>
 <g fill="none" stroke="#3bc9db" stroke-width="3" opacity=".28" stroke-linejoin="round"><path d="M0 150 H90 V210 H150 M0 260 H60 V320 H120 M40 0 V90 H110 M200 404 V360 H250 M960 140 H870 V200 H810 M960 280 H900 V330 H840 M920 0 V80 H850 M760 404 V350 H710 M300 0 V40 H420 M660 0 V50 H540"/></g>
 <g fill="#3bc9db" filter="url(#${p}g)">${[[150,210],[120,320],[110,90],[250,360],[810,200],[840,330],[850,80],[710,350],[420,40],[540,50]].map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="5" class="blink" style="--d:${r1(i*.37)}s;--dd:2.4s"/>`).join('')}</g>
 <g font-family="Nunito,sans-serif" font-weight="900" fill="#66d9e8" opacity=".2">${Array.from({length:22},(_,i)=>`<text x="${(i*137+40)%940}" y="${70+(i*71)%320}" font-size="${18+(i%3)*6}">${i%3?'1':'0'}</text>`).join('')}</g>
<rect y="404" width="960" height="136" fill="url(#${p}f)"/><path d="M0 404 H960" stroke="#3bc9db" stroke-width="3" filter="url(#${p}g)" opacity=".8"/>
 <g fill="none" stroke="#3bc9db" stroke-width="2.5" opacity=".18"><path d="M0 470 H200 V510 H420 M960 460 H760 V500 H560 M380 540 V490 H600 V540"/></g>
 ${o.side===false?'':`<g transform="translate(70 452)">${CHIP}</g><g transform="translate(890 452)">${CHIP}</g>`}`;
/* le coffre-fort (origine : milieu du bas) */
const TICKS=Array.from({length:12},(_,i)=>{const a=i*Math.PI/6;return `<path d="M${r1(28*Math.cos(a))} ${r1(28*Math.sin(a))} L${r1(34*Math.cos(a))} ${r1(34*Math.sin(a))}" stroke="#141a33" stroke-width="2.5"/>`}).join('');
const SAFE_BODY=`<ellipse cy="6" rx="130" ry="10" fill="#000" opacity=".3"/><rect x="-96" y="-6" width="28" height="12" rx="3" fill="#343a40"/><rect x="68" y="-6" width="28" height="12" rx="3" fill="#343a40"/>
 <rect x="-112" y="-206" width="224" height="202" rx="16" fill="#495057" stroke="#141a33" stroke-width="5"/>`;
const SAFE_DOOR=`<rect x="-92" y="-186" width="184" height="162" rx="8" fill="#868e96" stroke="#141a33" stroke-width="3"/><rect x="-100" y="-164" width="12" height="28" rx="3" fill="#343a40"/><rect x="-100" y="-76" width="12" height="28" rx="3" fill="#343a40"/>
 <g transform="translate(-6 -105)"><circle r="38" fill="#dee2e6" stroke="#141a33" stroke-width="4"/>${TICKS}<circle r="10" fill="#495057"/><path d="M0 0 V-26" stroke="#141a33" stroke-width="4" stroke-linecap="round"/></g>
 <path d="M64 -124 V-86" stroke="#141a33" stroke-width="10" stroke-linecap="round"/>`;
const SAFE_OPEN=`<rect x="-92" y="-186" width="184" height="162" rx="8" fill="#1b262c" stroke="#141a33" stroke-width="3"/><path d="M-92 -110 H92" stroke="#343a40" stroke-width="5"/>
 <rect x="-92" y="-186" width="184" height="162" rx="8" fill="#fff3bf" opacity=".55" class="fadein" style="--d:1s"/>
 <path d="M-92 -186 L-168 -206 V-6 L-92 -24Z" fill="#868e96" stroke="#141a33" stroke-width="3" stroke-linejoin="round"/><ellipse cx="-132" cy="-108" rx="13" ry="32" fill="#dee2e6" stroke="#141a33" stroke-width="3"/>`;

/* 0. Introduction — Clé-Mentine tombe, ses fichiers s'éparpillent */
const SC_INTRO=(()=>{const p='ci',F=[['JPG','#1c7ed6',180,190,-15],['MP3','#e8590c',300,160,10],['DOCX','#2b5bd7',660,160,-8],['MP4','#ae3ec9',790,210,14],['PDF','#c92a2a',150,330,20],['ZIP','#795548',260,436,-12],['XLSX','#2f9e44',716,440,9],['PPTX','#d9480f',820,350,-18]];
 return {dur:7400,title:5800,sfx:[[300,'whoosh'],[1150,'rumble'],[1250,'clank'],[1400,'whoosh'],[1600,'pop'],[1800,'pop'],[2000,'pop'],[3300,'bad'],[3800,'bubble']],svg:`${SVG0}${MEM(p)}
 ${F.map(([e,c,x,y,r],i)=>W(x,y,'mv',`--d:${r1(1.3+i*.07)}s;--dd:.9s;--fx:${480-x}px;--fy:${320-y}px;--fr:${-r*4}deg`,`<g transform="rotate(${r})">${FILE(e,c)}</g>`)).join('')}
 <g transform="translate(480 402)"><g class="flash" style="--d:1.15s">${Array.from({length:10},(_,i)=>{const a=Math.PI+i*Math.PI/9;return `<path d="M${r1(30*Math.cos(a))} ${r1(30*Math.sin(a))} L${r1(80*Math.cos(a))} ${r1(80*Math.sin(a))}" stroke="#ffd43b" stroke-width="6" stroke-linecap="round"/>`}).join('')}</g></g>
 <g class="out" style="--o:3.2s"><g class="mv" style="--d:.2s;--dd:1s;--fy:-460px;--fr:-200deg">${nest(CM('wow'),400,206,160,'')}</g></g>
 <g class="fadein" style="--d:3.2s;--dd:.3s">${nest(CM('sad'),400,206,160,'')}</g>
 ${Q(390,210,3.6)}${Q(572,200,3.8,'#99e9f2')}
 ${tag(480,100,'Tous mes fichiers sont en vrac !',4.2,'#ffd400','#141a33',26)}
 </svg>`};
})();

/* 1. Le tapis des fichiers — quel programme ouvre chaque fichier ? */
const SC_TAPIS=(()=>{const p='c1',K=['img','med','doc','xls','ppt','zip'],F=[['JPG','#1c7ed6'],['MP3','#e8590c'],['PPTX','#d9480f'],['DOCX','#2b5bd7']];
 return {dur:6800,title:5200,sfx:[[300,'motor'],[700,'pop'],[900,'pop'],[1100,'pop'],[1300,'pop'],[1500,'pop'],[1700,'pop'],[3600,'ping']],svg:`${SVG0}${MEM(p,{side:false})}
 ${K.map((k,i)=>`<g transform="translate(${300+i*100} 196)"><g class="pop" style="--d:${r1(.7+i*.2)}s"><g class="bob" style="--d:${r1(i*.3)}s;--dd:1.4s">${APP(k)}</g></g></g>`).join('')}
 <g class="mv" style="--d:.2s;--dd:.7s;--fy:200px">
  <path d="M290 404 V380 M800 404 V380" stroke="#343a40" stroke-width="12"/>
  <rect x="240" y="350" width="610" height="40" rx="20" fill="#343a40" stroke="#141a33" stroke-width="4"/>
  <path d="M262 352 H828" stroke="#adb5bd" stroke-width="4" stroke-dasharray="18 14" class="belt" style="--dd:.6s;--bo:-32"/>
  ${[262,400,545,690,828].map(x=>`<g transform="translate(${x} 370)"><g class="spin" style="--dd:1s"><circle r="13" fill="#868e96" stroke="#141a33" stroke-width="3"/><path d="M-9 0 H9 M0 -9 V9" stroke="#141a33" stroke-width="2.5"/></g></g>`).join('')}
 </g>
 <g class="go" style="--d:.9s;--dd:4s;--tx:120px">${F.map(([e,c],i)=>`<g transform="translate(${300+i*140} 320)">${FILE(e,c)}</g>`).join('')}</g>
 ${Q(545,258,3.6)}
 <g class="mv" style="--d:2.4s;--dd:.8s;--fx:-200px">${nest(CM('ok'),40,250,140,'')}</g>
 ${tag(480,100,'Quel programme ouvre chaque fichier ?',3.9,'#ffd400','#141a33',26)}
 </svg>`};
})();

/* 2. Des 0 et des 1 — une photo cassée */
const SC_BITS=(()=>{const p='c2';
 return {dur:6800,title:5200,sfx:[[300,'zap'],[700,'tick'],[950,'tick'],[1200,'tick'],[1450,'tick'],[1700,'tick'],[1950,'tick'],[2200,'tick'],[2450,'tick'],[3300,'ping']],svg:`${SVG0}${MEM(p,{side:false})}
 ${W(190,266,'shk','--d:.4s',`<rect x="-80" y="-64" width="160" height="128" rx="8" fill="#fff" stroke="#141a33" stroke-width="4"/><rect x="-66" y="-50" width="132" height="100" fill="#d0ebff"/><rect x="-66" y="-12" width="60" height="18" fill="#3bc9db" opacity=".6"/><rect x="10" y="18" width="56" height="14" fill="#e64980" opacity=".5"/><path d="M-26 -50 L-8 -14 L-24 6 L4 30 L-6 50" fill="none" stroke="#141a33" stroke-width="3.5" stroke-linejoin="round"/>`)}
 ${Q(190,266,1.2)}
 <g transform="translate(352 134)"><g class="pop" style="--d:.4s"><rect width="256" height="256" rx="14" fill="#fff" stroke="#141a33" stroke-width="4"/>
  ${PX.map((row,r)=>`<g class="fadein" style="--d:${r1(.7+r*.25)}s;--dd:.25s">${row.split('').map((b,c)=>`<rect x="${16+c*28}" y="${16+r*28}" width="26" height="26" rx="4" fill="#f1f3f5"/>${TXT(29+c*28,36+r*28,b,18,'#0b7285')}`).join('')}</g>`).join('')}
 </g></g>
 <g class="mv" style="--d:.6s;--dd:.8s;--fx:200px">${nest(CM('wow'),660,236,150,'')}</g>
 ${tag(480,100,'Une photo cachée dans les 0 et les 1 ?',3.4,'#ffd400','#141a33',26)}
 </svg>`};
})();

/* 3. L'escalier des tailles — Ko, Mo, Go, To : qu'est-ce qui rentre ? */
const SC_TAILLES=(()=>{const p='c3',U=[['Mo',190,236],['To',270,180],['Ko',350,232],['Go',430,168]];
 return {dur:6800,title:5200,sfx:[[300,'clank'],[500,'clank'],[700,'clank'],[900,'clank'],[1400,'pop'],[1600,'pop'],[1800,'pop'],[2000,'pop'],[2600,'rise'],[3600,'alarm']],svg:`${SVG0}${MEM(p,{side:false})}
 ${[0,1,2,3].map(i=>{const x=150+i*90,t=360-i*50;return W(x+45,420,'grow',`--d:${r1(.3+i*.2)}s`,`<rect x="-45" y="${t-420}" width="90" height="${420-t}" fill="#0c8599" stroke="#141a33" stroke-width="4"/><path d="M-41 ${t-416} H41" stroke="#99e9f2" stroke-width="4"/>`)}).join('')}
 ${[0,1,2,3].map(i=>Q(195+i*90,r1((360-i*50+420)/2),r1(1.1+i*.15),'#e3fafc')).join('')}
 ${U.map(([u,x,y],i)=>`<g transform="translate(${x} ${y})"><g class="pop" style="--d:${r1(1.4+i*.2)}s"><g class="bob" style="--d:${r1(i*.25)}s;--dd:1.2s"><rect x="-30" y="-20" width="60" height="40" rx="12" fill="#ffd43b" stroke="#141a33" stroke-width="3"/>${TXT(0,9,u,22,'#141a33')}</g></g></g>`).join('')}
 <g class="mv" style="--d:.6s;--dd:.8s;--fx:200px">${nest(CM('ok'),548,236,130,'')}</g>
 <g transform="translate(800 0)">
  ${TXT(0,166,'Mémoire',18,'#e3fafc')}
  <rect x="-38" y="180" width="76" height="220" rx="16" fill="#0b2d36" stroke="#e3fafc" stroke-width="4"/>
  <g transform="translate(0 392)"><g class="grow" style="--d:2.4s;--dd:1.6s"><rect x="-28" y="-196" width="56" height="196" rx="10" fill="#3bc9db"/></g></g>
  <rect x="-28" y="196" width="56" height="14" rx="6" fill="#ff6b6b" class="alarm" style="--d:3.6s;--ao:.15"/>
  ${[['MP4','#ae3ec9',2.2],['ZIP','#795548',2.6]].map(([e,c,d])=>W(0,150,'fall',`--d:${d}s;--dd:.6s;--fy:-200px`,`<g class="out" style="--o:${r1(d+.6)}s"><g transform="scale(.8)">${FILE(e,c)}</g></g>`)).join('')}
 </g>
 ${tag(480,100,'Ko, Mo, Go, To : qu’est-ce qui rentre ?',3.8,'#ffd400','#141a33',26)}
 </svg>`};
})();

/* 4. Le grand rangement — dossiers et sous-dossiers */
const SC_RANGE=(()=>{const p='c4',KID=[[300,'Ecole'],[480,'Photos'],[660,'Loisirs']],SUB=[[210,'Maths',300],[300,'Francais',300],[390,'Sciences',300],[610,'Musique',660],[710,'Videos',660]];
 const line=(d,t)=>`<path d="${d}" pathLength="1" fill="none" stroke="#99e9f2" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" class="draw" style="--d:${t}s;--dd:.5s"/>`;
 return {dur:6800,title:5200,sfx:[[300,'pop'],[900,'pop'],[1100,'pop'],[1300,'pop'],[1900,'pop'],[2100,'pop'],[2300,'pop'],[2500,'pop'],[2700,'pop'],[3400,'whoosh'],[3900,'ping']],svg:`${SVG0}${MEM(p,{side:false})}
 ${KID.map(([x],i)=>line(`M480 206 V238 H${x} V262`,.6)).join('')}
 ${SUB.map(([x,,px])=>line(`M${px} 342 V354 H${x} V372`,1.6)).join('')}
 ${W(480,176,'pop','--d:.3s',`<g transform="scale(.8)">${FOLDER('#ffc94d')}</g>`)}${TXT(530,186,'Documents',16,'#e3fafc','text-anchor="start"')}
 ${KID.map(([x,n],i)=>W(x,288,'pop',`--d:${r1(.9+i*.2)}s`,`<g transform="scale(.72)">${FOLDER('#ffd8a8')}</g>${TXT(0,44,n,15,'#e3fafc')}`)).join('')}
 ${SUB.map(([x,n],i)=>W(x,392,'pop',`--d:${r1(1.9+i*.2)}s`,`<g transform="scale(.55)">${FOLDER('#fff3bf')}</g>${TXT(0,36,n,13,'#e3fafc')}`)).join('')}
 ${[['DOCX','#2b5bd7',-14,830,430],['JPG','#1c7ed6',12,902,422],['MP3','#e8590c',-8,842,366],['XLSX','#2f9e44',16,906,356],['MP4','#ae3ec9',-4,872,300]].map(([e,c,r,x,y],i)=>W(x,y,'mv',`--d:${r1(3.2+i*.1)}s;--fx:160px`,`<g transform="rotate(${r})">${FILE(e,c)}</g>`)).join('')}
 ${Q(872,240,3.9)}
 <g class="mv" style="--d:.6s;--dd:.8s;--fx:-200px">${nest(CM('ok'),20,270,120,'')}</g>
 ${tag(480,100,'Range chaque fichier dans le bon dossier !',4.2,'#ffd400','#141a33',26)}
 </svg>`};
})();

/* 5. Le bon nom — des noms qui disent tout ? */
const SC_NOMS=(()=>{const p='c5',N=[['Document1.docx','#2b5bd7'],['2026-10-15_math_fractions_v01.docx','#2b5bd7'],['devoir de français FINAL!!!.docx','#2b5bd7'],['IMG_2938.jpg','#1c7ed6'],['numerique_chap3_resume_v02.docx','#2b5bd7'],['rapport@ecole#2026.pdf','#c92a2a']];
 const ext=n=>n.slice(n.lastIndexOf('.')+1).toUpperCase();
 return {dur:6800,title:5200,sfx:[[400,'pop'],[650,'pop'],[900,'pop'],[1150,'pop'],[1400,'pop'],[1650,'pop'],[2000,'rise'],[3900,'ping']],svg:`${SVG0}${MEM(p,{side:false})}
 ${N.map(([n,c],i)=>{const x=i<3?285:635,y=170+(i%3)*66;return W(x,y,'mv',`--d:${r1(.4+i*.25)}s;--fx:${i<3?-120:120}px`,`<rect x="-165" y="-25" width="330" height="50" rx="10" fill="#fff" stroke="#141a33" stroke-width="3"/><g transform="translate(-140 0) scale(.62)">${FILE(ext(n),c)}</g>${TXT(-114,5,n,14,'#141a33','text-anchor="start"')}`)}).join('')}
 ${W(210,180,'go','--d:2s;--dd:3s;--tx:440px;--ty:120px',LENS)}
 ${W(460,410,'pop','--d:3.9s',`<rect x="-150" y="-24" width="300" height="48" rx="14" fill="#e3fafc" stroke="#141a33" stroke-width="3"/>${TXT(0,8,'4 noms mal choisis ?',19,'#064451')}`)}
 <g class="mv" style="--d:.8s;--dd:.8s;--fx:200px">${nest(CM('wow'),820,300,120,'')}</g>
 ${tag(480,100,'Quels noms de fichiers sont mal choisis ?',4.2,'#ffd400','#141a33',24)}
 </svg>`};
})();

/* 6. Le final — le coffre-fort de Clé-Mentine */
const SC_FINAL=(()=>{const p='c6',L=G.final.scramble.split(''),X=[340,410,480,550,620],from=[[-300,-160,-40],[-220,200,30],[0,260,-20],[240,220,35],[320,-140,25]];
 return {dur:6400,title:4800,sfx:[[300,'whoosh'],[600,'whoosh'],[900,'whoosh'],[1200,'whoosh'],[1500,'whoosh'],[1900,'ping'],[3400,'chime']],svg:`${SVG0}${MEM(p)}
 <g transform="translate(480 340) scale(.9)">${SAFE_BODY}${SAFE_DOOR}</g>
 ${L.map((c,i)=>W(X[i],400,'mv',`--d:${r1(.3+i*.3)}s;--dd:.8s;--fx:${from[i][0]}px;--fy:${from[i][1]}px;--fr:${from[i][2]}deg`,TILE(c))).join('')}
 <g class="mv" style="--d:2.2s;--dd:.8s;--fx:-240px">${nest(CM('happy'),140,236,136,'')}</g>
 ${tag(480,100,'Remets les lettres dans l’ordre !',3,'#ffd400','#141a33',26)}
 </svg>`};
})();

/* 7. Victoire — le coffre s'ouvre, tout est rangé */
const SC_WIN=(()=>{const p='c7',I=[FOLDER('#ffc94d'),FILE('JPG','#1c7ed6'),FILE('MP3','#e8590c'),FOLDER('#ffd8a8'),FILE('DOCX','#2b5bd7'),FOLDER('#fff3bf')],
 T=[[-320,-20,-10],[-250,-110,8],[-140,-130,-6],[150,-130,6],[250,-100,-8],[210,0,10]];
 const rays=`<g fill="#fff3bf" opacity=".22">${Array.from({length:12},(_,i)=>`<path d="M0 0 L${r1(280*Math.cos(i*Math.PI/6-.12))} ${r1(280*Math.sin(i*Math.PI/6-.12))} L${r1(280*Math.cos(i*Math.PI/6+.12))} ${r1(280*Math.sin(i*Math.PI/6+.12))}Z"/>`).join('')}</g>`;
 return {dur:7400,title:5800,sfx:[[300,'tick'],[600,'unlock'],[1000,'rise'],[1300,'whoosh'],[1700,'whoosh'],[2200,'fanfare'],[2600,'pop'],[3000,'pop']],svg:`${SVG0}${MEM(p)}
 <g transform="translate(480 290)"><g class="fadein" style="--d:1s"><g class="spin" style="--dd:14s">${rays}</g></g></g>
 <g transform="translate(480 380) scale(.9)">${SAFE_BODY}<g class="fadein" style="--d:.9s;--dd:.2s">${SAFE_OPEN}</g><g class="out" style="--o:.9s">${SAFE_DOOR}</g></g>
 ${I.map((it,i)=>`<g transform="translate(480 290)"><g class="fadein" style="--d:${r1(1.3+i*.15)}s;--dd:.15s"><g class="go" style="--d:${r1(1.3+i*.15)}s;--dd:1s;--tx:${T[i][0]}px;--ty:${T[i][1]}px;--tr:${T[i][2]}deg;--ts:1.15">${it}</g></g></g>`).join('')}
 <g class="mv" style="--d:1.6s;--dd:.9s;--fx:240px">${nest(CM('happy'),790,280,140,'bob')}</g>
 ${confetti(46,2.2)}
 ${tag(480,100,'Tout est rangé !',2.6,'#ffd400','#141a33',26)}
 </svg>`};
})();

/* décor plein écran derrière le jeu (même mémoire, en 16:9) */
const DECOR=`<svg viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">${MEM('cd')}</svg>`;
const ICON='data:image/svg+xml,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-12 -12 24 24"><rect x="-5" y="-11" width="10" height="7" rx="1" fill="none" stroke="#fff" stroke-width="1.8"/><rect x="-7.5" y="-4" width="15" height="15" rx="3.5" fill="none" stroke="#fff" stroke-width="1.8"/><path d="M-2 -8.5 H-1 M1 -8.5 H2" stroke="#fff" stroke-width="1.6"/></svg>`);
G.look='x15 cle15';
G.decor=DECOR;
G.css=(G.css||'')+CN.skin('cle15',{bg:'#04222b',top:['#0b7285','#063a44'],deep:'#031a21',line:'#0c5b66',acc:'#3bc9db',acc2:'#0b7285',txt:'#c5f6fa',glow:'rgba(59,201,219,.5)',icon:ICON,
  head:['#0c8599','#063a44'],board:['#f1fbfd','#d7f3f7'],road:'#0b7285',done:'#40c057',light:'#e3fafc',edge:'#99e9f2'})
 +`body.cle15 .top::after{content:"";position:absolute;left:0;right:0;bottom:-3px;height:3px;background:linear-gradient(90deg,transparent,#3bc9db,transparent) no-repeat;background-size:40% 100%;animation:cle15Scan 4s linear infinite;pointer-events:none}
@keyframes cle15Scan{from{background-position:-60% 0}to{background-position:160% 0}}
@media (prefers-reduced-motion:reduce){body.cle15 .top::after{animation:none;background-position:50% 0}}`;
Object.assign(G.portal,{plus:'Version soignée',film:'cinematiques/num-donnees.html'});
const VID=window.CINE.video('num-donnees');
Object.assign(G.intro,{scene:VID(SC_INTRO,'intro',12.5),place:'Salle d’informatique · 16 h 30'});
const LIEU=['Le tapis des fichiers','La photo cassée','L’escalier des tailles','Le grand rangement','Les noms de fichiers'];
[VID(SC_TAPIS,'tapis',9.5),VID(SC_BITS,'bits',9.5),VID(SC_TAILLES,'tailles',9.5),VID(SC_RANGE,'rangement',9.5),VID(SC_NOMS,'noms',9.5)].forEach((sc,i)=>Object.assign(G.steps[i],{scene:sc,place:`Épreuve ${i+1} · ${LIEU[i]}`}));
Object.assign(G.final,{scene:VID(SC_FINAL,'final',8.5),place:'Dernière étape',winScene:VID(SC_WIN,'victoire',12.5),winPlace:'Salle d’informatique · le lendemain',winTitle:'La mémoire est rangée !'});
}
return G0;
})();
