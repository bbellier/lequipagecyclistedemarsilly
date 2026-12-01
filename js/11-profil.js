// ================= Profil, liens utiles, bureau =================
const etatFed=(id,fed,long)=>{const p=S.profils[id]||{},doc=(S.docs[id]||[]).some(d=>d.type===CLE_FED[fed]);
  return doc?`<span class="status ok" title="Déposée">${long?"✓ déposée":"✓"}</span>`:(p.federations||[]).includes(fed)?`<span class="status warn" title="À déposer">${long?"à déposer":"!"}</span>`:`<span class="status ko" title="Non concerné">–</span>`};
const reseau=u=>/instagram\.com/i.test(u)?"Instagram":/strava\.com/i.test(u)?"Strava":/facebook\.com/i.test(u)?"Facebook":"";
function renderLiens(){
  return `<article class="card"><h2>${CLUB}</h2>
    ${S.liens.some(l=>reseau(l.url))?`<div class="reseaux">${S.liens.filter(l=>reseau(l.url)).map(l=>`<a class="btn pri small" href="${esc(lienSur(l.url))}" target="_blank" rel="noopener">${reseau(l.url)} ↗</a>`).join("")}</div>`:""}
    <div>${S.liens.map(l=>{const mail=/^mailto:/i.test(l.url),adr=l.url.replace(/^mailto:/i,"");
      return `<div class="lien"><div class="t"><b>${esc(l.titre)}</b><span>${esc(mail?adr:l.url.replace(/^https?:\/\/(www\.)?/,""))}</span></div><div class="acts">
        ${mail?`<button class="btn sec small" data-copier="${esc(adr)}">Copier</button><a class="btn pri small" href="${esc(l.url)}">Écrire</a>`:`<a class="btn pri small" href="${esc(lienSur(l.url))}" target="_blank" rel="noopener">Ouvrir ↗</a>`}
        ${bureau()?`<button class="btn sec small" data-lien="${l.id}" aria-label="Modifier ${esc(l.titre)}">✎</button>`:""}</div></div>`}).join("")||'<span class="hint">Aucun lien pour l\'instant.</span>'}</div>
    ${bureau()?`<button class="btn sec" data-lien="nouveau">+ Ajouter un lien</button>`:""}
  </article>`;
}
function formLien(id){
  const l=S.liens.find(x=>x.id==id)||{};
  ouvrirPanel(`<form id="fl"><div class="ph"><h3>${l.id?"Modifier le lien":"Nouveau lien"}</h3><button type="button" class="x" data-close aria-label="Fermer">✕</button></div>
    <label for="lk-t">Titre<input id="lk-t" name="titre" required maxlength="60" value="${esc(l.titre)}" placeholder="Club Strava"></label>
    <label for="lk-u">Adresse web ou e-mail<input id="lk-u" name="url" required value="${esc((l.url||"").replace(/^mailto:/i,""))}" placeholder="https://… ou club@exemple.fr"></label>
    <span class="hint">${T("profil.liens.aide","Instagram, Strava et Facebook apparaissent aussi en boutons en haut de la carte du club.")}</span>
    <label for="lk-o">Ordre d'affichage<input id="lk-o" name="ordre" type="number" value="${l.ordre??S.liens.length+1}"></label>
    <div class="row">${l.id?`<button type="button" class="btn del" id="lk-del">Supprimer</button>`:"<span></span>"}<span style="display:flex;gap:8px"><button type="button" class="btn sec" data-close>Annuler</button><button class="btn pri" id="lk-ok">Enregistrer</button></span></div></form>`);
  const del=$("#lk-del");if(del)del.onclick=async()=>{if(!del.dataset.ok){del.dataset.ok=1;del.textContent="Confirmer";return}
    const {error}=await sb.from("liens").delete().eq("id",l.id);if(error)return erreur(error,"Suppression");fermer();toast("Lien supprimé");recharger()};
  $("#fl").onsubmit=async ev=>{ev.preventDefault();const d=Object.fromEntries(new FormData(ev.target));let u=d.url.trim();
    if(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(u))u="mailto:"+u;else if(!/^(https?:\/\/|mailto:)/i.test(u))u="https://"+u;
    const row={titre:d.titre.trim(),url:u,ordre:parseInt(d.ordre,10)||0},b=$("#lk-ok");occupe(b,true);
    const {error}=l.id?await sb.from("liens").update(row).eq("id",l.id):await sb.from("liens").insert(row);
    occupe(b,false);if(error)return erreur(error,"Lien");fermer();toast("Lien enregistré");recharger()};
}
function renderNotes(){
  return `<article class="card"><div class="row"><h2>${T("profil.notes.titre","Notes du bureau")}</h2><span class="role">bureau</span></div>
    <span class="hint">${T("profil.notes.aide","Invisibles pour les membres.")}</span>
    <div>${S.notes.map(n=>`<div class="note" data-note="${n.id}" role="button" tabindex="0"><b>${esc(n.titre)}</b>${n.texte?`<p>${esc(n.texte)}</p>`:""}<small>${esc(prenom(n.auteur_id))} · ${quand(n.maj_le)}</small></div>`).join("")||'<span class="hint">Aucune note.</span>'}</div>
    <button class="btn sec" data-note="nouveau">+ Nouvelle note</button></article>`;
}
function formNote(id){
  const n=S.notes.find(x=>x.id==id)||{};
  ouvrirPanel(`<form id="fn"><div class="ph"><h3>${n.id?"Note du bureau":"Nouvelle note"}</h3><button type="button" class="x" data-close aria-label="Fermer">✕</button></div>
    <label for="n-t">Titre<input id="n-t" name="titre" required value="${esc(n.titre)}" placeholder="Réunion de bureau du 4 novembre"></label>
    <label for="n-x">Texte<textarea id="n-x" name="texte" rows="10">${esc(n.texte)}</textarea></label>
    ${n.id?`<span class="hint">Dernière modification : ${esc(prenom(n.auteur_id))}, ${quand(n.maj_le)}</span>`:""}
    <div class="row">${n.id?`<button type="button" class="btn del" id="n-del">Supprimer</button>`:"<span></span>"}<span style="display:flex;gap:8px"><button type="button" class="btn sec" data-close>Annuler</button><button class="btn pri" id="n-ok">Enregistrer</button></span></div></form>`);
  const del=$("#n-del");if(del)del.onclick=async()=>{if(!del.dataset.ok){del.dataset.ok=1;del.textContent="Confirmer la suppression";return}
    const {error}=await sb.from("notes_bureau").delete().eq("id",n.id);if(error)return erreur(error,"Suppression");fermer();toast("Note supprimée");recharger()};
  $("#fn").onsubmit=async ev=>{ev.preventDefault();const d=Object.fromEntries(new FormData(ev.target)),b=$("#n-ok");occupe(b,true);
    const row={titre:d.titre.trim(),texte:nul(d.texte),auteur_id:me(),maj_le:new Date().toISOString()};
    const {error}=n.id?await sb.from("notes_bureau").update(row).eq("id",n.id):await sb.from("notes_bureau").insert(row);
    occupe(b,false);if(error)return erreur(error,"Note");fermer();toast("Note enregistrée");recharger()};
}
function renderProfil(){
  const m=S.moi,p=S.profils[m.id]||{federations:[]},mesDocs=S.docs[m.id]||[];
  const bloc=(cle,titre)=>{const l=mesDocs.filter(d=>d.type===cle);return `<div style="display:grid;gap:6px"><span class="sect">${titre}</span>
    ${l.map(d=>fichierHTML(d.nom,taille(d.taille),`<button class="btn sec small" data-doc-open="${d.id}">Ouvrir</button><button class="btn del small" data-deldoc="${d.id}" aria-label="Retirer ${esc(d.nom)}">✕</button>`)).join("")}
    ${!l.length||cle==="autre"?`<label class="file empty-f" for="d-${cle}"><div class="ic">+</div><div class="nm"><b>Ajouter un fichier</b><span>PDF ou photo, 10 Mo max</span></div><input id="d-${cle}" type="file" accept=".pdf,image/*" data-doc="${cle}" hidden></label>`:""}</div>`};
  const anciens=mesDocs.filter(d=>d.type==="licence");
  const stat=(S.moi.licences||[]);
  $("#profil").innerHTML=`
  <article class="card">
    <div class="photo-row">${avatar(m.id,"l")}<div style="display:grid;gap:6px;justify-items:start">
      <h2>${esc(m.prenom)} ${esc(p.nom||"")}</h2>
      <div class="row" style="justify-content:flex-start;gap:6px"><label class="btn sec small" for="p-photo" style="cursor:pointer;color:var(--ink);font-size:14px">${p.photo?"Changer la photo":"Ajouter une photo"}<input id="p-photo" type="file" accept="image/*" hidden></label>${p.photo?`<button class="btn sec small" id="p-nophoto">Retirer</button>`:""}</div></div></div>
    <span class="hint">Connecté avec ${esc(m.email)}${m.role==="bureau"?" · membre du bureau":""}</span>
    <div style="display:grid;gap:6px"><span class="sect">Statut au club</span>${stat.length?`<div class="statut">${stat.map(l=>`<span class="${l==="Adhérent"?"adh":""}">${l==="Adhérent"?"Adhérent":"Licencié "+esc(l)}</span>`).join("")}${S.moi.licences_saison?`<span class="adh">Saison ${esc(S.moi.licences_saison)}</span>`:""}</div>`:'<span class="hint">Pas encore renseigné par le bureau.</span>'}</div>
    <form id="fp" style="display:grid;gap:10px">
      <div class="grid2"><label for="p-pre">Prénom<input id="p-pre" name="prenom" required maxlength="40" value="${esc(m.prenom)}" autocomplete="given-name"></label><label for="p-nom">Nom<input id="p-nom" name="nom" value="${esc(p.nom)}" autocomplete="family-name"></label></div>
      <div class="grid2"><label for="p-tel">Téléphone<input id="p-tel" name="tel" type="tel" value="${esc(p.tel)}" autocomplete="tel"></label><label for="p-urg">Contact d'urgence<input id="p-urg" name="urgence" value="${esc(p.urgence)}" placeholder="Nom et téléphone"></label></div>
      <span class="sect">Fédérations</span>
      <div class="grid2" style="gap:8px 12px">${FEDS.map(f=>`<label class="check" for="p-${f}"><input id="p-${f}" type="checkbox" name="fed" value="${f}"${(p.federations||[]).includes(f)?" checked":""}> Licence ${f}</label>`).join("")}</div>
      <span class="sect">Tailles de tenue</span>
      <div class="grid2"><label for="p-sx">Sexe (coupe des tenues)<select id="p-sx" name="sexe"><option value=""${!p.sexe?" selected":""}>—</option><option value="H"${p.sexe==="H"?" selected":""}>Homme</option><option value="F"${p.sexe==="F"?" selected":""}>Femme</option></select></label><span></span></div>
      <div class="grid2"><label for="p-tm">Maillot<select id="p-tm" name="taille_maillot">${TAILLES.map(t=>`<option${t===(p.taille_maillot||"")?" selected":""}>${t}</option>`).join("")}</select></label><label for="p-tc">Cuissard<select id="p-tc" name="taille_cuissard">${TAILLES.map(t=>`<option${t===(p.taille_cuissard||"")?" selected":""}>${t}</option>`).join("")}</select></label></div>
      ${guidePdf()?'<span class="hint"><button type="button" class="lien-btn" data-gtailles>Guide des tailles (PDF)</button></span>':""}
      ${boutiqueVue()?`<span class="hint">Ces tailles pré-remplissent tes choix dans la <button type="button" class="lien-btn" data-v="boutique">boutique</button>.</span>`:""}
      <label class="check petit" for="p-rap"><input id="p-rap" type="checkbox" name="rappels"${p.rappels===false?"":" checked"}> Rappels par e-mail (J-10 et J-1) pour les évènements où je viens</label>
      <label class="check petit" for="p-bil"><input id="p-bil" type="checkbox" name="bilans"${p.bilans===false?"":" checked"}> Bilan par e-mail (résultats, photos) après chaque évènement du club</label>
      <span class="sect">Droit à l'image</span>
      <div class="droit"><p>${esc(TEXTE_DROIT)}</p>
        <div class="row" style="justify-content:flex-start;gap:16px"><label class="check" for="p-di1"><input id="p-di1" type="radio" name="droit_image" value="1"${p.droit_image===true?" checked":""}> J'accepte</label><label class="check" for="p-di0"><input id="p-di0" type="radio" name="droit_image" value="0"${p.droit_image===false?" checked":""}> Je refuse</label></div>
        ${p.droit_image_le?`<span class="hint">Choix enregistré le ${quand(p.droit_image_le)}.</span>`:""}</div>
      <button class="btn pri" id="p-ok">Enregistrer mon profil</button>
    </form>
  </article>
  <article class="card"><h2>${T("profil.docs.titre","Mes documents")}</h2><span class="hint">${T("profil.docs.aide","Visibles uniquement par toi et le bureau.")}</span>
    ${DOCS.map(([c,t])=>bloc(c,t)).join("")}
    ${anciens.length?`<div style="display:grid;gap:6px"><span class="sect">Licence (ancien envoi)</span>${anciens.map(d=>fichierHTML(d.nom,taille(d.taille),`<button class="btn sec small" data-doc-open="${d.id}">Ouvrir</button><button class="btn del small" data-deldoc="${d.id}" aria-label="Retirer">✕</button>`)).join("")}</div>`:""}
  </article>
  ${B("bloc.club",renderLiens(),"Carte du club")}
  ${bureau()?renderNotes()+`<article class="card"><h2>${T("profil.membres.titre","Membres du club")}</h2><span class="hint">${T("profil.membres.aide","Réservé au bureau. Touche un membre pour voir sa fiche, ses documents et sa note.")}</span>
    <div class="tw"><table><thead><tr><th>Membre</th><th>Sexe</th><th>Statut</th><th>Image</th>${COLS_DOCS.map(f=>`<th>${f}</th>`).join("")}</tr></thead><tbody>${S.complets.map(x=>`<tr data-voirmembre="${x.id}" style="cursor:pointer" class="${x.actif?"":"off"}"><td><span class="cell-m">${avatar(x.id,"s")}<span>${esc(prenom(x.id))}${x.role==="bureau"?' <span class="role">bureau</span>':""}${!x.actif?' <span class="hint">· retiré</span>':x.user_id?"":x.email?' <span class="hint">· jamais connecté</span>':' <span class="hint">· sans e-mail</span>'}</span></span></td><td>${S.profils[x.id]?.sexe?SEXE[S.profils[x.id].sexe]:'<button class="sx-q" data-sexe-rapide="'+x.id+'" title="Renseigner">?</button>'}</td><td>${(x.licences||[]).length?`<div class="statut">${x.licences.map(l=>`<span class="${l==="Adhérent"?"adh":""}">${l==="Adhérent"?"Adh.":esc(l)}</span>`).join("")}</div>`:'<span class="status ko">?</span>'}</td><td>${etatDroit(x.id)}</td>${COLS_DOCS.map(f=>`<td>${etatFed(x.id,f)}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
    <span class="hint">Statut : renseigné par le bureau dans la fiche du membre. Image : ✓ accepté · ✗ refusé · ? sans réponse. Documents : ✓ déposé · ! licence cochée mais pas déposée · – rien.</span>
    <form id="finv" style="display:grid;gap:10px"><span class="sect">Ajouter un membre</span>
      <div class="grid2"><label for="i-p">Prénom<input id="i-p" name="prenom" required maxlength="40"></label><label for="i-r">Rôle<select id="i-r" name="role"><option value="membre">Membre</option><option value="bureau">Bureau</option></select></label></div>
      <label for="i-e">E-mail <span class="hint">(laisser vide pour un membre sans e-mail)</span><input id="i-e" name="email" type="email" placeholder="prenom@exemple.fr"></label>
      <button class="btn pri" id="i-ok">Ajouter au club</button></form>
    <div class="row"><span class="hint" style="flex:1">${T("profil.ajout.aide","Envoie ensuite le lien de l'app au nouveau membre : il se connecte avec cet e-mail.")}</span><button class="btn sec small" data-copier="${esc(location.origin+location.pathname)}">Copier le lien</button></div>
  </article>`:""}
  ${bureau()?`<button class="btn sec" data-mail-membres>Écrire aux membres</button>`:""}
  ${bureau()?`<button class="btn sec" data-edition>${edition?"Terminer le mode édition":"Modifier les textes de l'app"}</button>`:""}
  ${bureauReel()&&!vueMembre?`<button class="btn sec" data-vue-membre>Voir l'app comme un membre</button>`:""}
  <button class="btn sec" id="logout">Se déconnecter</button>
  <span class="hint" style="text-align:center">Version ${VERSION}</span>`;
  $("#fp").onsubmit=async ev=>{ev.preventDefault();const b=$("#p-ok");occupe(b,true);const fd=new FormData(ev.target),d=Object.fromEntries(fd);
    const pre=d.prenom.trim();
    if(pre&&pre!==m.prenom){const r=await sb.rpc("maj_mon_prenom",{p_prenom:pre});if(r.error){occupe(b,false);return erreur(r.error,"Prénom")}S.moi.prenom=pre}
    const {error}=await sb.from("profils").upsert({membre_id:m.id,nom:nul(d.nom?.trim()),tel:nul(d.tel),urgence:nul(d.urgence),federations:fd.getAll("fed"),taille_maillot:nul(d.taille_maillot),taille_cuissard:nul(d.taille_cuissard),sexe:nul(d.sexe),rappels:!!d.rappels,bilans:!!d.bilans,
      ...(d.droit_image!==undefined&&(d.droit_image==="1")!==p.droit_image?{droit_image:d.droit_image==="1",droit_image_le:new Date().toISOString()}:{}),maj_le:new Date().toISOString()});
    occupe(b,false);b.blur();if(error)return erreur(error,"Profil");toast("Profil enregistré");recharger()};
  $("#logout").onclick=deconnecter;
  $("#p-photo").onchange=e=>{const f=e.target.files[0];if(f)envoyerPhoto(f);e.target.value=""};
  const np=$("#p-nophoto");if(np)np.onclick=async()=>{const anc=p.photo;const {error}=await sb.from("profils").upsert({membre_id:m.id,photo:null});if(error)return erreur(error,"Photo");
    sb.storage.from("avatars").remove([anc]);toast("Photo retirée");recharger()};
  const inv=$("#finv");if(inv)inv.onsubmit=async ev=>{ev.preventDefault();const b=$("#i-ok"),d=Object.fromEntries(new FormData(ev.target)),email=d.email.trim().toLowerCase()||null;
    if(!email&&d.role==="bureau")return toast("Un membre du bureau doit avoir un e-mail pour se connecter");
    occupe(b,true);const {error}=await sb.from("membres").insert({email,prenom:d.prenom.trim(),role:d.role});occupe(b,false);
    if(error)return /duplicate|23505/.test(error.message)?toast("Cet e-mail est déjà inscrit"):erreur(error,"Ajout");
    toast(email?`${d.prenom.trim()} peut maintenant se connecter`:`${d.prenom.trim()} ajouté sans e-mail : le bureau gère pour lui`,3500);recharger()};
}
async function envoyerPhoto(f){
  if(!f.type.startsWith("image/"))return toast("Choisis une image");
  toast("Envoi de la photo…",60000);
  const img=await compresser(f,480,true),ch=`${me()}/photo-${Date.now()}.jpg`,anc=S.profils[me()]?.photo;
  const up=await sb.storage.from("avatars").upload(ch,img,{contentType:"image/jpeg"});if(up.error)return erreur(up.error,"Photo");
  const {error}=await sb.from("profils").upsert({membre_id:me(),photo:ch});
  if(error){await sb.storage.from("avatars").remove([ch]);return erreur(error,"Photo")}
  if(anc)sb.storage.from("avatars").remove([anc]);
  toast("Photo enregistrée");recharger();
}
async function envoyerDoc(type,f){
  if(f.size>10e6)return toast("Fichier trop lourd (10 Mo maximum)");
  const file=f.type.startsWith("image/")?await compresser(f):f;
  toast("Envoi en cours…",60000);
  const ch=`${me()}/${type}-${Date.now()}-${nomPropre(file.name)}`;
  const up=await sb.storage.from("documents").upload(ch,file,{contentType:file.type||undefined});
  if(up.error)return erreur(up.error,"Envoi");
  const ins=await sb.from("documents").insert({membre_id:me(),type,chemin:ch,nom:f.name,taille:file.size});
  if(ins.error){await sb.storage.from("documents").remove([ch]);return erreur(ins.error,"Envoi")}
  if(type!=="autre")for(const d of (S.docs[me()]||[]).filter(d=>d.type===type)){await sb.from("documents").delete().eq("id",d.id);await sb.storage.from("documents").remove([d.chemin])}
  toast("Document ajouté");recharger();
}
async function retirerDoc(id){
  const d=Object.values(S.docs).flat().find(x=>x.id==id);if(!d)return;
  const {error}=await sb.from("documents").delete().eq("id",d.id);if(error)return erreur(error,"Suppression");
  await sb.storage.from("documents").remove([d.chemin]);toast("Document retiré");recharger();
}
// ================= E-mail du bureau aux membres (table envois_libres, envoyé par GitHub Actions) =================
function apercuMail(sujet,texte,pre){const l=String(texte||"").replaceAll("{prenom}",pre).split("\n");
  return `<div style="background:#e9e2d5;padding:12px;border-radius:10px"><div style="background:#fbf8f2;border:1px solid #d6cdbd;color:#161514;font-family:Arial,sans-serif">
  <div style="background:#161514;padding:14px;text-align:center"><img src="img/logo-blanc.png" alt="" width="56" height="56" style="display:block;margin:0 auto 6px"><div style="color:#f4efe6;font:bold 11px Arial;letter-spacing:3px;text-transform:uppercase">${esc(CLUB)}</div></div>
  <div style="height:5px;background:#c8102e"></div><div style="padding:16px 18px 4px"><div style="color:#c8102e;font:bold 11px Arial;letter-spacing:2px;text-transform:uppercase">✕ Message du bureau</div><h3 style="margin:6px 0 0;font:bold 22px 'Arial Narrow',Arial;text-transform:uppercase">${esc(sujet||"Objet")}</h3></div>
  <div style="padding:8px 18px 16px;font-size:15px;line-height:1.5">${l.map(x=>x.trim()?`<p style="margin:6px 0">${esc(x)}</p>`:'<div style="height:6px"></div>').join("")}</div>
  <div style="background:#161514;padding:10px;text-align:center;color:#c8102e;letter-spacing:6px">✕✕✕</div></div></div>`}
function ecrireMembres(){
  const L=S.complets.filter(x=>x.actif&&x.email),sel=new Set(),G=[["tous","Tous",()=>true],["FFTri","Licenciés FFTri",x=>(x.licences||[]).includes("FFTri")],["FFC","Licenciés FFC",x=>(x.licences||[]).includes("FFC")],["UFOLEP","Licenciés UFOLEP",x=>(x.licences||[]).includes("UFOLEP")],["Adhérent","Adhérents",x=>(x.licences||[]).includes("Adhérent")],["bureau","Bureau",x=>x.role==="bureau"]];
  ouvrirPanel(`<form id="fml" style="display:grid;gap:10px"><div class="ph"><h3>Écrire aux membres</h3><button type="button" class="x" data-close aria-label="Fermer">✕</button></div>
    <span class="sect" style="padding:0">Destinataires</span><div class="chips" style="flex-wrap:wrap">${G.map(g=>`<button type="button" data-mlg="${g[0]}" aria-pressed="false">${g[1]}</button>`).join("")}<button type="button" data-mlg="aucun" aria-pressed="false">Aucun</button></div>
    <div id="ml-liste" style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 10px;max-height:220px;overflow:auto">${L.map(x=>`<label class="check" for="ml-${x.id}"><input id="ml-${x.id}" type="checkbox" data-mlm="${x.id}"> ${esc(x.prenom)}${S.profils[x.id]?.nom?" "+esc(S.profils[x.id].nom):""}</label>`).join("")}</div>
    <span class="hint" id="ml-n">0 destinataire</span>
    <label for="ml-s">Objet<input id="ml-s" required maxlength="120" placeholder="Assemblée générale le 18 janvier"></label>
    <label for="ml-t">Message <span class="hint">({prenom} est remplacé par le prénom de chacun)</span><textarea id="ml-t" rows="8" required placeholder="Salut {prenom},&#10;&#10;…"></textarea></label>
    <span class="sect" style="padding:0">Aperçu</span><div id="ml-ap"></div>
    <button class="btn pri" id="ml-ok">Envoyer</button><span class="hint">L'e-mail part dans les 15 minutes, à la mise en page du club.</span><div id="ml-h"></div></form>`);
  const maj=()=>{document.querySelectorAll("[data-mlm]").forEach(c=>c.checked=sel.has(+c.dataset.mlm));$("#ml-n").textContent=`${sel.size} destinataire${sel.size>1?"s":""}`;$("#ml-ap").innerHTML=apercuMail($("#ml-s").value,$("#ml-t").value,S.moi.prenom)};
  const f=$("#fml");maj();
  f.onclick=e=>{const g=e.target.closest("[data-mlg]");if(!g)return;const k=g.dataset.mlg;if(k==="aucun")sel.clear();else{const fn=G.find(x=>x[0]===k)[2];L.filter(fn).forEach(x=>sel.add(x.id))}maj()};
  f.onchange=e=>{const c=e.target.closest("[data-mlm]");if(!c)return;c.checked?sel.add(+c.dataset.mlm):sel.delete(+c.dataset.mlm);maj()};
  f.oninput=e=>{if(e.target.id==="ml-s"||e.target.id==="ml-t")$("#ml-ap").innerHTML=apercuMail($("#ml-s").value,$("#ml-t").value,S.moi.prenom)};
  f.onsubmit=async ev=>{ev.preventDefault();const b=$("#ml-ok");if(!sel.size)return toast("Choisis au moins un destinataire");if(!b.dataset.ok){b.dataset.ok=1;b.textContent=`Confirmer : envoyer à ${sel.size} membre${sel.size>1?"s":""}`;return}
    occupe(b,true);const {error}=await sb.from("envois_libres").insert({sujet:$("#ml-s").value.trim(),message:$("#ml-t").value,destinataires:[...sel],demande_par:me()});occupe(b,false);delete b.dataset.ok;b.textContent="Envoyer";
    if(error)return erreur(error,/envois_libres|relation/i.test(error.message)?"Lance messages-bureau.sql dans Supabase":"Envoi");toast("Message enregistré : il part dans les 15 minutes",4000);histo()};
  const histo=async()=>{const r=await sb.from("envois_libres").select("*").order("id",{ascending:false}),data=(r.data||[]).slice(0,5);const z=$("#ml-h");if(!z||!data.length)return;const St={en_attente:"⏳ en attente",envoye:"✓ envoyé",erreur:"⚠ erreur"};
    z.innerHTML=`<span class="sect" style="padding:0">Derniers messages</span>${data.map(x=>`<div class="hint">${esc(x.sujet)} · ${(x.destinataires||[]).length} dest. · ${St[x.statut||"en_attente"]||esc(x.statut)}${x.nb!=null?` (${x.nb})`:""}</div>`).join("")}`};histo();
}
function voirMembre(id){
  const m=S.complets.find(x=>x.id==id);if(!m)return;const p=S.profils[id]||{},docs=S.docs[id]||[],note=S.notesM[id]?.note||"";
  ouvrirPanel(`<div class="ph"><h3>${esc(m.prenom)} ${esc(p.nom||"")}</h3><button class="x" data-close aria-label="Fermer">✕</button></div>
    <div class="photo-row">${avatar(m.id,"l")}<span class="hint">${m.email?esc(m.email):"Sans e-mail"}<br>${m.user_id?`Seul ${esc(m.prenom)} modifie le reste de son profil.`:"Compte géré par le bureau tant qu'il ne s'est pas connecté."}</span></div>
    ${bureau()?`<form id="fident" class="droit"><span class="sect" style="padding:0">Identité</span><div class="grid2"><label for="id-p">Prénom<input id="id-p" name="prenom" required maxlength="40" value="${esc(m.prenom)}"></label><label for="id-n">Nom<input id="id-n" name="nom" maxlength="60" value="${esc(p.nom)}"></label></div><button class="btn sec" id="id-ok">Enregistrer le nom</button></form>`:""}
    ${!m.user_id&&bureau()?`<form id="fgere" class="droit"><span class="sect" style="padding:0">Profil géré par le bureau</span>
      <div class="grid2"><label for="g-e">E-mail <span class="hint">(s'il en a un plus tard)</span><input id="g-e" name="email" type="email" value="${esc(m.email)}"></label></div>
      <div class="grid2"><label for="g-sx">Sexe (coupe des tenues)<select id="g-sx" name="sexe"><option value=""${!p.sexe?" selected":""}>—</option><option value="H"${p.sexe==="H"?" selected":""}>Homme</option><option value="F"${p.sexe==="F"?" selected":""}>Femme</option></select></label><span></span></div>
      <div class="grid2"><label for="g-tm">Taille maillot<select id="g-tm" name="taille_maillot">${TAILLES.map(t=>`<option${t===(p.taille_maillot||"")?" selected":""}>${t}</option>`).join("")}</select></label><label for="g-tc">Taille cuissard<select id="g-tc" name="taille_cuissard">${TAILLES.map(t=>`<option${t===(p.taille_cuissard||"")?" selected":""}>${t}</option>`).join("")}</select></label></div>
      <button class="btn sec" id="g-ok">Enregistrer</button></form>`:""}
    <dl class="facts">${COLS_DOCS.map(f=>`<dt>${f}</dt><dd>${etatFed(id,f,true)}</dd>`).join("")}<dt>Tél.</dt><dd>${esc(p.tel||"–")}</dd><dt>Urgence</dt><dd>${esc(p.urgence||"–")}</dd><dt>Tailles</dt><dd>Maillot ${esc(p.taille_maillot||"–")} · cuissard ${esc(p.taille_cuissard||"–")}</dd><dt>Rappels</dt><dd>${p.rappels===false?"désactivés":"activés"}</dd></dl>
    ${docs.map(d=>fichierHTML(d.nom,(NOM_DOC[d.type]||"")+" · "+taille(d.taille),`<button class="btn sec small" data-doc-open="${d.id}">Ouvrir</button>`)).join("")||'<span class="hint">Aucun document déposé.</span>'}
    ${bureau()?`<div class="droit"><span class="sect" style="padding:0">Sexe (coupe des tenues)</span>
      <div class="seg s3" role="radiogroup" aria-label="Sexe">${[["H","Homme"],["F","Femme"],["","Non renseigné"]].map(([v,l])=>`<label class="segr"><input type="radio" name="ms-sx" value="${v}" data-fixsexe="${id}"${(p.sexe||"")===v?" checked":""}><span>${l}</span></label>`).join("")}</div></div>`:""}
    <div class="droit"><span class="sect" style="padding:0">Statut au club</span>
      <div class="grid2" style="gap:8px 12px">${["FFTri","FFC","UFOLEP","Adhérent"].map(l=>`<label class="check" for="ms-${l}"><input id="ms-${l}" type="checkbox" value="${l}" data-statut${(m.licences||[]).includes(l)?" checked":""}> ${l==="Adhérent"?"Adhérent (sans licence)":"Licencié "+l}</label>`).join("")}</div>
      <label for="ms-s">Saison<input id="ms-s" value="${esc(m.licences_saison||saisonDe(J(0)))}"></label>
      <button class="btn sec" id="ms-ok" type="button">Enregistrer le statut</button></div>
    <dl class="facts"><dt>Image</dt><dd>${p.droit_image===true?"Droit à l'image accepté":p.droit_image===false?"Droit à l'image refusé":"Pas encore répondu"}${p.droit_image_le?" ("+quand(p.droit_image_le)+")":""}</dd></dl>
    <label for="m-note">Note du bureau (invisible pour ${esc(m.prenom)})<textarea id="m-note" rows="4" placeholder="Cotisation réglée, matériel prêté…">${esc(note)}</textarea></label>
    <button class="btn sec" id="m-note-ok">Enregistrer la note</button>
    ${m.id!==me()?`<label for="m-role">Rôle<select id="m-role"><option value="membre"${m.role==="membre"?" selected":""}>Membre</option><option value="bureau"${m.role==="bureau"?" selected":""}>Bureau</option></select></label>
      <button class="btn ${m.actif?"del":"sec"}" id="m-actif">${m.actif?"Retirer du club":"Réintégrer au club"}</button>`:""}`);
  const fi=$("#fident");if(fi)fi.onsubmit=async ev=>{ev.preventDefault();const d=Object.fromEntries(new FormData(fi)),b=$("#id-ok"),pre=d.prenom.trim(),nom=nul(d.nom.trim());if(!pre)return toast("Le prénom est obligatoire");occupe(b,true);
    const r1=pre!==m.prenom?await sb.from("membres").update({prenom:pre}).eq("id",m.id):{},r2=nom!==(p.nom||null)?await sb.from("profils").upsert({membre_id:m.id,nom,maj_le:new Date().toISOString()}):{};occupe(b,false);
    if(r1.error||r2.error)return erreur(r1.error||r2.error,"Identité");toast("Nom enregistré");await recharger();voirMembre(m.id)};
  const fg=$("#fgere");if(fg)fg.onsubmit=async ev=>{ev.preventDefault();const d=Object.fromEntries(new FormData(fg)),b=$("#g-ok"),email=d.email.trim().toLowerCase()||null;occupe(b,true);
    const r1=await sb.from("profils").upsert({membre_id:m.id,taille_maillot:nul(d.taille_maillot),taille_cuissard:nul(d.taille_cuissard),sexe:nul(d.sexe),maj_le:new Date().toISOString()});
    const r2=email!==(m.email||null)?await sb.from("membres").update({email}).eq("id",m.id):{};occupe(b,false);
    if(r1.error||r2.error){const e=r1.error||r2.error;return /duplicate|23505/.test(e.message)?toast("Cet e-mail est déjà utilisé"):erreur(e,"Profil")}
    toast(email&&!m.email?`${m.prenom} peut maintenant se connecter avec cet e-mail`:"Profil enregistré",3500);await recharger();voirMembre(m.id)};
  $("#ms-ok").onclick=async e=>{const b=e.target,lic=[...document.querySelectorAll("[data-statut]:checked")].map(x=>x.value);occupe(b,true);
    const {error}=await sb.from("membres").update({licences:lic,licences_saison:nul($("#ms-s").value.trim())}).eq("id",m.id);occupe(b,false);
    if(error)return erreur(error,"Statut");toast("Statut enregistré");recharger()};
  $("#m-note-ok").onclick=async e=>{const b=e.target;occupe(b,true);const {error}=await sb.from("notes_membres").upsert({membre_id:m.id,note:nul($("#m-note").value.trim()),maj_le:new Date().toISOString()});
    occupe(b,false);if(error)return erreur(error,"Note");toast("Note enregistrée");recharger()};
  const r=$("#m-role");if(r)r.onchange=async()=>{const {error}=await sb.from("membres").update({role:r.value}).eq("id",m.id);if(error)return erreur(error,"Rôle");toast("Rôle mis à jour");recharger()};
  const a=$("#m-actif");if(a)a.onclick=async()=>{if(m.actif&&!a.dataset.ok){a.dataset.ok=1;a.textContent="Confirmer : retirer "+m.prenom;return}
    const {error}=await sb.from("membres").update({actif:!m.actif}).eq("id",m.id);if(error)return erreur(error,"Mise à jour");toast(m.actif?m.prenom+" a été retiré du club":m.prenom+" est de retour");fermer();recharger()};
}
