/* Lien entre les escape games et le programme officiel.
   Source : Référentiel de Formation manuelle, technique, technologique et numérique (FMTTN),
   tronc commun, Fédération Wallonie-Bruxelles. Les textes ci-dessous reprennent les attendus du
   référentiel (parfois raccourcis). Pour ajouter un jeu : ajoute une entrée dans MAP avec le nom
   du fichier du jeu (sans .html), puis pour chaque attendu la liste des épreuves qui y répondent. */
module.exports = {
  link: 'https://ifpc-fwb.be/v5/documents/tc/refFMTTN.pdf',
  local: 'programme/referentiel-FMTTN.pdf',
  /* champs dans l'ordre d'affichage ; chap = chapitre du cours de numérique (dossiers du cours) */
  champs: [
    {id:'cc',  v:'fmtt', nom:'Contenus communs (sécurité, déchets)'},
    {id:'mm',  v:'fmtt', nom:'Matières et matériaux'},
    {id:'ot',  v:'fmtt', nom:'Objets technologiques'},
    {id:'com', v:'num',  nom:'Communication et collaboration', chap:'Chap. 1'},
    {id:'sec', v:'num',  nom:'Sécurité', chap:'Chap. 2'},
    {id:'inf', v:'num',  nom:'Informations et données', chap:'Chap. 3'},
    {id:'cre', v:'num',  nom:'Création de contenus', chap:'Chap. 4'}
  ],
  nonTraites: 'Champs du volet 1 non abordés par les escape games : Alimentation et habitat, Techniques de culture.',
  items: [
    /* ---- Volet 1 : FMTT ---- */
    {id:'cc1', c:'cc', an:'P6-S2', t:'Dangers, risques et équipements de protection', o:'Associer les risques et les dangers liés à l’environnement de travail, aux outils, aux machines et aux techniques. Énoncer les équipements de protection requis.'},
    {id:'cc2', c:'cc', an:'S1-S2', t:'Exécuter une tâche en toute sécurité', o:'Adopter une attitude proactive qui prend en considération les risques et les dangers, pour soi et pour les autres, en recourant aux équipements de protection adéquats.'},
    {id:'cc3', c:'cc', an:'S1-S2', t:'Trier et valoriser les déchets', o:'Trier, en autonomie, dans leur cadre de production, les déchets recyclables, compostables, récupérables.'},
    {id:'cc4', c:'cc', an:'S1-S2', t:'Évolution historique d’un outil ou d’une technique', o:'Retracer l’évolution historique d’un outil, d’une technique, d’un objet technologique (périodes de rupture/continuité, personnes-clés).'},
    {id:'mm1', c:'mm', an:'S1', t:'Noms des métaux', o:'Utiliser le nom de différents métaux dont aluminium, acier, cuivre, étain.'},
    {id:'mm2', c:'mm', an:'S1', t:'Propriétés des matériaux', o:'Nommer des propriétés de matériaux et de matières dont conducteur (électrique, thermique), isolant, inoxydable, malléable, transparent, élastique.'},
    {id:'mm3', c:'mm', an:'S1', t:'Noms des outils (mesure, assemblage, transformation)', o:'Utiliser le nom d’outils de mesure et de contrôle (pied à coulisse, multimètre), d’assemblage (marteau, pince à dénuder, tournevis…) et de transformation (scie à métaux, perceuse, fer à souder…).'},
    {id:'mm4', c:'mm', an:'S1-S2', t:'Lire une fiche technique', o:'Expliciter des informations d’une fiche technique, d’un mode d’emploi, en lien avec des consommables et l’utilisation des techniques et des outils.'},
    {id:'mm5', c:'mm', an:'P6', t:'Reconnaitre un dessin de vues, de perspective', o:'Identifier une représentation graphique : dessin de vues, dessin de perspective.'},
    {id:'mm6', c:'mm', an:'S2', t:'Vocabulaire du dessin technique', o:'Utiliser les termes spécifiques au dessin technique : projections, traits, cotes, vues, perspectives, cartouche, échelle.'},
    {id:'mm7', c:'mm', an:'S2', t:'Lire un dessin technique', o:'Expliciter des informations d’un dessin technique, d’une fiche technique et/ou d’un mode d’emploi.'},
    {id:'ot1', c:'ot', an:'P6', t:'Machines simples et leurs effets', o:'Identifier le type d’énergie (électrique ou mécanique), les machines simples (roue, levier, poulie et courroie, engrenage) et leurs effets (démultiplication, transmission).'},
    {id:'ot2', c:'ot', an:'P6', t:'Schématiser les mouvements (flèches)', o:'Représenter un objet technologique en incluant la schématisation des mouvements (flèches), en traduisant son fonctionnement et l’action produite.'},
    {id:'ot3', c:'ot', an:'S1', t:'Symboles du schéma électrique', o:'Traduire les symboles technologiques figurant sur un schéma électrique : générateur (pile/batterie), interrupteur, conducteur, récepteur (lampe, résistance).'},
    {id:'ot4', c:'ot', an:'S1', t:'Construire un circuit électrique simple', o:'Construire et mettre en service un objet technologique intégrant un circuit électrique simple.'},
    {id:'ot5', c:'ot', an:'S1-S2', t:'Diagnostiquer un dysfonctionnement', o:'Diagnostiquer et intervenir, dans la mesure du possible, sur un dysfonctionnement d’un objet technologique incluant un circuit électrique simple.'},
    {id:'ot6', c:'ot', an:'S1', t:'Caractériser et brancher un capteur', o:'Caractériser un capteur par la nature de la grandeur observée (mécanique, optique, thermique, sonore…). Brancher un capteur.'},
    {id:'ot7', c:'ot', an:'S2', t:'Machines simples + circuit dans un même objet', o:'Concevoir et construire un objet technologique intégrant une ou plusieurs machine(s) simple(s) et un circuit électrique simple.'},
    /* ---- Volet 2 : numérique ---- */
    {id:'com1', c:'com', an:'S1', t:'Choisir le bon outil de communication', o:'Sélectionner un outil d’interaction, en fonction de l’(des) interlocuteur(s).'},
    {id:'com2', c:'com', an:'S1', t:'Vocabulaire du courriel', o:'Utiliser les termes dont courriel, expéditeur, destinataire, objet, pièce jointe, corps du message, boite de réception, brouillon, courrier indésirable, spam.'},
    {id:'com3', c:'com', an:'S1', t:'Cc, Cci, répondre, répondre à tous, transférer', o:'Créer une adresse email et utiliser les fonctionnalités CC et CCI, répondre, répondre à tous, transférer.'},
    {id:'com4', c:'com', an:'S1', t:'Respecter la nétiquette', o:'Respecter, dans un environnement numérique d’interaction et de communication, une nétiquette définie.'},
    {id:'com5', c:'com', an:'S1', t:'Confidentialité lors d’un partage', o:'Préserver la confidentialité ou l’anonymat, lors de partage de contenu.'},
    {id:'com6', c:'com', an:'S1', t:'Éthique : vie privée, modération, liberté d’expression', o:'Utiliser les notions de droit à la vie privée, droit à l’oubli, droit de retrait, liberté d’expression / de censure / de modération, licence open source.'},
    {id:'sec1', c:'sec', an:'S1', t:'Distinguer HTTP et HTTPS', o:'Distinguer HTTP et HTTPS.'},
    {id:'sec2', c:'sec', an:'S1', t:'Gérer son identité numérique (mots de passe)', o:'Gérer son identité numérique, ses traces, ses données personnelles, de manière responsable.'},
    {id:'sec3', c:'sec', an:'S1', t:'Réagir face aux cyberattaques', o:'Réagir, de manière responsable, face aux risques de cyberattaque, de cyberharcèlement, de cyberdépendance.'},
    {id:'sec4', c:'sec', an:'S1', t:'Confidentialité d’un compte, effacer ses traces', o:'Paramétrer les options de confidentialité d’un compte. Effacer toute trace de connexion sur un équipement partagé.'},
    {id:'sec5', c:'sec', an:'S1', t:'Signalétique PEGI', o:'Décoder une signalétique (PEGI…).'},
    {id:'inf1', c:'inf', an:'S1', t:'Matériel et logiciel (hardware / software)', o:'Distinguer hardware de software, mémoire vive de mémoire morte, stockage interne de stockage externe. Utiliser le terme périphérique.'},
    {id:'inf2', c:'inf', an:'S1', t:'Formats de fichiers et logiciels', o:'Associer différents types de formats de fichiers à un logiciel. Utiliser le terme extension.'},
    {id:'inf3', c:'inf', an:'S1', t:'Organiser ses données', o:'Organiser des données numériques, afin de faciliter leur gestion, dans un espace de stockage adapté à la situation.'},
    {id:'inf4', c:'inf', an:'S1', t:'Vocabulaire du réseau', o:'Utiliser les termes dont connexion, routeur, réseau, adresse IP.'},
    {id:'inf5', c:'inf', an:'S2', t:'Rechercher avec des mots-clés et des opérateurs', o:'Déterminer des mots-clés, une combinaison de mots ; utiliser un outil de recherche avec des options avancées et des opérateurs.'},
    {id:'inf6', c:'inf', an:'S2', t:'Fiabilité d’une source', o:'Identifier ce qui permet de questionner la fiabilité d’une source (URL, dates, auteur, diffuseur…) ; l’évaluer à l’aide d’une grille critériée.'},
    {id:'cre1', c:'cre', an:'S1', t:'Traitement de texte', o:'Produire et traiter des contenus dans un traitement de texte (puces, marges, saut de page, entête et pied de page, tableaux…).'},
    {id:'cre2', c:'cre', an:'S1-S2', t:'Logigramme (condition, boucle, variable)', o:'Verbaliser, écrire et concevoir un logigramme intégrant une condition, une boucle, (un opérateur logique) et une variable.'},
    {id:'cre3', c:'cre', an:'S1-S2', t:'Programme : lire, tester, déboguer', o:'Lire un programme intégrant une boucle, une condition et une variable ; le traduire, le tester, le déboguer et l’optimiser.'},
    {id:'cre4', c:'cre', an:'S2', t:'Codage binaire', o:'Expliquer que tout outil numérique est basé sur le principe du codage binaire. Coder un nombre en binaire.'},
    {id:'cre5', c:'cre', an:'S2', t:'Tableur', o:'Produire et traiter des données au tableur (formules, tri, filtres, graphiques).'},
    {id:'cre6', c:'cre', an:'S3', t:'Unités Ko, Mo, Go, To', o:'Utiliser les différents préfixes (Ko, Mo, Go, To) de l’octet.'},
    {id:'cre7', c:'cre', an:'S3', t:'Intelligence artificielle', o:'Exemplifier des usages de l’intelligence artificielle (IA) ; interroger le potentiel d’un algorithme.'}
  ],
  /* nom du fichier du jeu -> { attendu : [épreuves qui y répondent] } */
  MAP: {
    'num-neon': {
      inf1:['Le hall des composants'], sec2:['La porte des mots de passe'], sec3:['Le courriel piégé'],
      sec1:['Le pont HTTPS'], inf6:['Le pont HTTPS'], cre4:['Le terminal binaire'], inf4:['La carte du réseau']},
    'fmtt-manufacture': {
      cc1:['Le vestiaire de sécurité'], cc2:['Le vestiaire de sécurité'], mm1:['Le magasin des métaux'], mm2:['Le magasin des métaux'],
      mm3:['Le panneau à outils'], ot1:['La salle des rouages'], ot2:['La salle des rouages'],
      ot3:['Le tableau électrique','Le circuit en panne'], ot4:['Le circuit en panne'], ot5:['Le circuit en panne']},
    'num-donnees': {
      inf2:['Le tapis des fichiers'], cre4:['Des 0 et des 1'], cre6:['L’escalier des tailles'],
      inf3:['Le grand rangement','Le bon nom']},
    'num-communication': {
      com1:['Le bon outil'], com2:['Le courriel à la loupe'], com3:['À, Cc ou Cci ?','Répondre ou transférer ?'],
      com5:['À, Cc ou Cci ?'], com4:['Le groupe de classe'], com6:['Le groupe de classe']},
    'fmtt-mecanismes': {
      ot1:['Le carrousel','Le train fou','La grande roue','Le coffre du forain','Le train de la montagne'],
      ot2:['Le carrousel','La grande roue','Le train de la montagne']},
    'fmtt-dessin-technique': {
      mm6:['Les traits','Les vues','L’échelle','Les cotes'], mm5:['Les vues'],
      mm7:['L’échelle','Les cotes','Le plan de l’apprenti']},
    'mix-tri-10min': {
      mm1:['Le test de l’aimant'], cc3:['Le test de l’aimant'], mm2:['Les fiches matériaux'], mm4:['Les fiches matériaux'],
      cre7:['L’IA qui voyait vert'], cre2:['L’arbre de décision']},
    'mix-tri-25min': {
      mm1:['Le test de l’aimant','Le labo des échantillons'], cc3:['Le test de l’aimant','Le contrôle des bacs'],
      mm2:['Le labo des échantillons','Les fiches matériaux'], mm4:['Les fiches matériaux'],
      cre7:['Les étiquettes','L’IA qui voyait vert','L’humain vérifie'], cre2:['L’arbre de décision']},
    'melange-atelier-en-panne-10min': {
      cc1:['Sécurité'], cc2:['Sécurité'], sec2:['Mot de passe'], sec3:['Messages piégés'],
      ot4:['Circuit'], ot5:['Circuit']},
    'melange-atelier-en-panne-25-30min': {
      cc1:['Sécurité'], cc2:['Sécurité'], mm3:['Le bon outil'], mm2:['Conducteurs'],
      ot3:['Symboles électriques','Circuit'], ot4:['Circuit'], ot5:['Circuit','Programmation (Scratch)'],
      sec2:['Mot de passe'], sec3:['Messages piégés'], sec1:['Site fiable'], inf6:['Site fiable'],
      inf1:['Matériel ou logiciel'], cre3:['Programmation (Scratch)','Thermostat (Scratch 2)']}
  }
};
