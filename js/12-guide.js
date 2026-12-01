// ================= Droit à l'image =================
const TEXTE_DROIT=`J'autorise ${CLUB} à utiliser les photos et vidéos sur lesquelles j'apparais, prises lors des sorties, courses et évènements du club, pour sa communication (app, site, réseaux sociaux, affiches, presse locale), sans contrepartie. Je peux changer d'avis à tout moment dans mon profil.`;
function demanderDroitImage(){
  ouvrirPanel(`<div class="ph"><h3>${T("droit.titre","Droit à l'image")}</h3></div>
    <div class="droit"><p>${esc(TEXTE_DROIT)}</p></div>
    <span class="hint">${T("droit.aide","Ton choix est enregistré avec la date et reste modifiable dans ton profil.")}</span>
    <div class="choix2"><button class="btn pri" data-droit="1">J'accepte</button><button class="btn sec" data-droit="0">Je refuse</button></div>`,{bloquant:true});
}
async function repondreDroit(v){
  const {error}=await sb.from("profils").upsert({membre_id:me(),droit_image:v,droit_image_le:new Date().toISOString()});
  if(error)return erreur(error,"Droit à l'image");
  (S.profils[me()]??={membre_id:me()}).droit_image=v;fermer();toast(v?"Merci, c'est noté":"C'est noté, ton refus est enregistré");recharger();
  let vu=null;try{vu=localStorage.getItem("guideVu")}catch(e){}if(!vu)setTimeout(guideApp,300);
}
const etatDroit=id=>{const v=S.profils[id]?.droit_image;return v===true?'<span class="status ok" title="Droit à l\'image accepté">✓</span>':v===false?'<span class="status warn" title="Droit à l\'image refusé">✗</span>':'<span class="status ko" title="Pas encore répondu">?</span>'};

// ================= Guide de l'app =================
function guideApp(){
  const B=bureau();
  ouvrirPanel(`<div class="ph"><h3>${T("guide.titre","Guide de l'app")}</h3><button class="x" data-close aria-label="Fermer">✕</button></div>
  <div class="guide">
    ${matchMedia("(display-mode: standalone)").matches||navigator.standalone?"":`<section class="bur"><h4><i>!</i>Installer l'app sur ton téléphone</h4><ul>
      <li><b>iPhone</b> : ouvre l'app dans <b>Safari</b> › bouton Partager (carré avec une flèche) › « Sur l'écran d'accueil ».</li>
      <li><b>Android</b> : dans <b>Chrome</b> › menu ⋮ › « Installer l'application » ou « Ajouter à l'écran d'accueil ».</li>
      <li>L'app s'ouvre ensuite comme les autres, en plein écran, avec le logo du club.</li></ul></section>`}
    <section><h4><i>1</i>Agenda</h4><ul>
      <li>Réponds <b>Je viens</b> ou <b>Je ne viens pas</b> ; touche à nouveau le bouton pour retirer ta réponse.</li>
      <li>Touche une carte pour ouvrir la fiche : horaires, parcours et GPX, tarif, lien d'inscription, qui vient.</li>
      <li>Le bouton <b>+ Évènement</b> te permet d'ajouter une sortie ou une course, même si la date n'est pas encore connue ; tu peux ensuite la modifier ou la supprimer.</li>
      <li>Tu reçois un rappel par e-mail 10 jours et 1 jour avant les évènements où tu viens.</li></ul></section>
    <section><h4><i>2</i>Résultats</h4><ul>
      <li>Bilan, palmarès (top 10, podiums, victoires) et ultras : choisis en haut <b>Club</b> ou <b>Individuel</b>, et la période (tous temps ou une année).</li>
      <li>Ouvre un évènement pour ajouter <b>ton temps, ta place et ton parcours</b>, ou cocher abandon.</li>
      <li><b>+ Ajouter une course</b> : pour une course passée absente de la liste, puis ton résultat.</li>
      <li>Ajoute tes photos et vidéos dans la fiche résultats ; touche une photo puis glisse pour passer à la suivante.</li>
      <li>Le bouton rouge <b>Masquer le bilan</b>, à côté des périodes, replie ou affiche le bilan, le palmarès et les ultras ; le lien « Résultats officiels » mène au classement de l'organisateur.</li></ul></section>
    <section><h4><i>3</i>Sondages</h4><ul>
      <li>Touche ta réponse ; les résultats s'affichent une fois que tu as répondu.</li>
      <li>Tu peux changer d'avis jusqu'à la date limite. Les anciens sondages sont en bas, dans les archives.</li></ul></section>
    ${boutiqueVue()?`<section><h4><i>4</i>Boutique</h4><ul>
      <li>Choisis tes articles : la taille est pré-remplie depuis ton profil, tu peux la changer.</li>
      <li>Ta commande et son total sont en haut ; paie par virement avec le RIB et la référence affichés (le RIB n'est donné que dans l'app).</li>
      <li>Tu peux retirer un article tant que les commandes sont ouvertes.</li>
      <li>Le bouton <b>Comment préparer ma commande</b>, en haut de la boutique, rappelle toutes les étapes.</li></ul></section>`:""}
    <section><h4><i>${boutiqueVue()?5:4}</i>Profil</h4><ul>
      <li>Photo, prénom et nom, téléphone, contact d'urgence, licences, tailles de tenue, rappels et bilans par e-mail, droit à l'image.</li>
      <li>Dépose ta licence (FFC, UFOLEP, FFTri), ton PPS ou ton certificat médical : seuls toi et le bureau les voient.</li>
      <li>Les liens du club (Strava, Instagram, e-mail) sont sous tes documents.</li></ul></section>
    <section><h4><i>${boutiqueVue()?6:5}</i>Astuces</h4><ul>
      <li>La lune en haut à droite passe l'app en fond sombre.</li>
      <li>Pour te reconnecter : ton e-mail, puis le code à 6 chiffres reçu (regarde les spams).</li></ul></section>
    ${B?`<section class="bur"><h4><i>B</i>Bureau</h4><ul>
      <li>Crée et modifie tous les évènements, avec plusieurs parcours (distance ou format, heure, GPX).</li>
      <li><b>Gérer les participants</b> dans la fiche : inscris ou retire n'importe quel membre.</li>
      <li>Saisis le résultat d'un autre membre depuis la fiche résultats.</li>
      <li>Sondages : bouton <b>+ Sondage</b> ; dans « Détail des réponses », modifie (question, réponses, fichier joint), archive ou supprime.</li>
      <li>Profil : notes du bureau, tableau des membres (statut licencié à renseigner dans la fiche de chacun, droit à l'image, documents, note privée), ajout de membres.</li>
      <li>Membre sans e-mail : ajoute-le en laissant l'e-mail vide ; sa fiche permet de renseigner son nom et ses tailles, puis tu le commandes ou l'inscris toi-même.</li>
      <li>Boutique › Réglages : encadré <b>designs du club</b> (visuels de vos tenues, affiché ou masqué aux membres).</li>
      <li>Boutique : <b>Commander pour un membre</b> dans le bilan ; bouton <b>+ Article</b> (photo, prix, tailles), <b>Réglages</b> (onglet visible ou caché, ouverture, date limite, RIB), bilan à copier pour le fournisseur, cases payé / remis, et « Vider les commandes » pour une nouvelle campagne.</li>
      <li>En bas de page : <b>Gérer les partenaires</b> (logos).</li></ul></section>`:""}
  </div>
  <button class="btn pri" data-close>C'est parti</button>`);
  try{localStorage.setItem("guideVu","1")}catch(e){}
}
