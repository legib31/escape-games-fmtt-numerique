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
return {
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
})();
