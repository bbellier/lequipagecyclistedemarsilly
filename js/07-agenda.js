// ================= Agenda =================
function inscription(e){
  const o=e.inscription_ouverture,f=e.inscription_fermeture;
  if(!o&&!f)return "";
  if(o&&jours(o)>0)return `<div class="insc soon">Inscriptions ouvrent le ${fmt(o,{day:"numeric",month:"long"})}</div>`;
  if(f&&jours(f)<0)return `<div class="insc closed">Inscriptions closes</div>`;
  if(f){const n=jours(f);return `<div class="insc ${n<=14?"soon":"open"}">Inscriptions ouvertes jusqu'au ${fmt(f,{day:"numeric",month:"long"})}${n<=14?` · plus que ${n} j`:""}</div>`}
  return `<div class="insc open">Inscriptions ouvertes</div>`;
}
const qui=e=>{const p=S.part[e.id]||{};return {oui:S.membres.filter(m=>p[m.id]===true),non:S.membres.filter(m=>p[m.id]===false),sans:S.membres.filter(m=>p[m.id]===undefined),r:p[me()]}};
const plage=e=>!e.date_debut?"Date à définir":e.date_fin&&e.date_fin!==e.date_debut?`du ${fmt(e.date_debut,{day:"numeric",month:"short"})} au ${fmt(e.date_fin,{day:"numeric",month:"short",year:"numeric"})}`:fmt(e.date_debut,{weekday:"long",day:"numeric",month:"long",year:"numeric"});
const boutons=e=>{const q=qui(e);return `<div class="answer"><button class="y" data-rep="${e.id}:1" aria-pressed="${q.r===true}">✓ Je viens <span class="count">${q.oui.length}</span></button><button class="n" data-rep="${e.id}:0" aria-pressed="${q.r===false}">✕ Je ne viens pas <span class="count">${q.non.length}</span></button></div>`};
const bib=e=>{if(!e.date_debut)return `<div class="bib"><div class="d">?</div><div class="m">date</div><div class="j">À DÉF.</div></div>`;const n=jours(e.date_debut),passe=jours(e.date_fin)<0;return `<div class="bib${!passe&&n<=14?" soon":""}"><div class="d">${dt(e.date_debut).getDate()}</div><div class="m">${fmt(e.date_debut,{month:"short"}).replace(".","")}</div><div class="j">${n===0?"AUJ.":n<0?(passe?"FAIT":"EN COURS"):"J-"+n}</div></div>`};
const tags=(l,c)=>l.map(m=>`<span class="tag ${c}${m.id===me()?" me":""}">${esc(prenom(m.id))}</span>`).join("")||`<span class="hint">personne</span>`;
function carte(e){
  const passe=jours(e.date_fin)<0,q=qui(e);
  const ps=parcoursDe(e.id);let pt="";
  if(ps.length===1)pt=[distP(ps[0]),ps[0].gpx_dplus?ps[0].gpx_dplus+" m D+":""].filter(Boolean).join(" · ");
  else if(ps.length>1){const k=ps.map(p=>+(p.km||p.gpx_km)).filter(Boolean);pt=`${ps.length} parcours`+(k.length>1&&Math.min(...k)!==Math.max(...k)?` · ${fmtKm(Math.min(...k))} à ${fmtKm(Math.max(...k))} km`:"")}
  const hs=[...new Set(ps.map(p=>p.heure_depart).filter(Boolean))].sort(),hd=hs.length?(hs.length>1?`Départs ${heure(hs[0])} – ${heure(hs[hs.length-1])}`:"Départ "+heure(hs[0])):e.heure_depart?"Départ "+heure(e.heure_depart):"";
  const extras=[hd,pt,e.tarif,e.lien&&"Inscription en ligne"].filter(Boolean);
  return `<article class="card tap" data-open="${e.id}">
    <div class="top">${bib(e)}
      <div class="info"><h2>${esc(e.evenement)}</h2>
        <div class="meta">${e.type?`<span class="type">${esc(e.type)}</span>`:""}${e.lieu?`<span>${esc(e.lieu)}</span>`:""}</div>
        ${passe?"":inscription(e)}
        ${extras.length?`<div class="extras">${extras.map(x=>`<span class="pill">${esc(x)}</span>`).join("")}</div>`:""}
        ${passe?`<span class="done">${e.realise?"RÉALISÉ · ":""}${q.oui.length} PARTICIPANT${q.oui.length>1?"S":""}</span>`:""}
      </div></div>
    ${passe?"":boutons(e)}
    <span class="more">Voir la fiche ›</span>
  </article>`;
}
function renderAgenda(){
  const up=tab==="up";
  let l=S.evts.filter(e=>up?jours(e.date_fin)>=0:jours(e.date_fin)<0).filter(e=>filtre==="Tous"||e.type===filtre);
  l.sort((a,b)=>up?a.date_debut.localeCompare(b.date_debut):b.date_debut.localeCompare(a.date_debut));
  const types=["Tous",...new Set([...S.evts,...S.aDefinir].map(e=>e.type).filter(Boolean))];
  $("#chips").innerHTML=types.length>2?types.map(t=>`<button data-f="${esc(t)}" aria-pressed="${t===filtre}">${esc(t)}</button>`).join(""):"";
  let html="",mois="";
  for(const e of l){const m=fmt(e.date_debut,{month:"long",year:"numeric"});if(m!==mois){html+=`<div class="sect">${m}</div>`;mois=m}html+=carte(e)}
  const ad=up?S.aDefinir.filter(e=>filtre==="Tous"||e.type===filtre):[];
  if(ad.length)html+=`<div class="sect">Date à définir</div>`+ad.map(carte).join("");
  $("#list").innerHTML=html||`<div class="empty"><b>${up?"Rien à l'horizon":"Pas encore d'historique"}</b>${up?(bureau()?"Ajoute le premier évènement avec le bouton « Évènement ».":"Le bureau n'a pas encore programmé d'évènement."):"Les évènements terminés apparaîtront ici."}</div>`;
  $("#t-up").setAttribute("aria-selected",up);$("#t-past").setAttribute("aria-selected",!up);
}
function fiche(id){
  const e=evt(id);if(!e)return fermer();
  const q=qui(e),passe=jours(e.date_fin)<0,aRes=jours(e.date_debut)<=0,aff=e.affiche&&S.urls["club/"+e.affiche];
  const ps=parcoursDe(e.id),p=ps.find(x=>x.id==S.selP[e.id])||ps[0];
  if(p?.gpx)chargerGPX(p);
  const g=p&&S.gpx[p.id],lien=lienSur(e.lien);
  ouvrirPanel(`<div class="ph"><h3>${esc(e.evenement)}</h3><button class="x" data-close aria-label="Fermer">✕</button></div>
    ${aff?`<img class="poster" src="${esc(aff)}" alt="Affiche de ${esc(e.evenement)}">`:""}
    <dl class="facts">
      <dt>Date</dt><dd>${plage(e)}${e.date_debut&&jours(e.date_debut)>0?` · J-${jours(e.date_debut)}`:""}</dd>
      ${e.heure_depart&&!ps.some(x=>x.heure_depart)?`<dt>Départ</dt><dd>${heure(e.heure_depart)}</dd>`:""}
      ${e.lieu?`<dt>Lieu</dt><dd>${esc(e.lieu)} · <a href="${esc(itineraire(e))}" target="_blank" rel="noopener">Itinéraire ↗</a></dd>`:""}
      ${e.type?`<dt>Type</dt><dd>${esc(e.type)}</dd>`:""}
      ${e.tarif?`<dt>Tarif</dt><dd>${esc(e.tarif)}</dd>`:""}
      ${e.inscription_ouverture||e.inscription_fermeture?`<dt>Inscr.</dt><dd>${e.inscription_ouverture?"du "+fmt(e.inscription_ouverture,{day:"numeric",month:"short"})+" ":""}${e.inscription_fermeture?"au "+fmt(e.inscription_fermeture,{day:"numeric",month:"short",year:"numeric"}):""}</dd>`:""}
      ${e.commentaires?`<dt>Infos</dt><dd>${esc(e.commentaires)}</dd>`:""}
    </dl>
    ${!passe?inscription(e):""}
    ${lien&&!passe?`<a class="cta" href="${esc(lien)}" target="_blank" rel="noopener">S'inscrire sur le site de l'organisateur ↗</a>`:""}
    ${aRes?`<button class="btn acc" data-res="${e.id}">Résultats et photos</button>`:""}
    ${p?`<div class="gpx"><div class="row"><b>${ps.length>1?ps.length+" parcours":"Parcours"}</b>${p.gpx?`<button class="btn sec small" data-dlgpx="${p.id}">Télécharger le GPX</button>`:""}</div>
      ${ps.length>1?`<div class="chips">${ps.map(x=>`<button data-selp="${e.id}:${x.id}" aria-pressed="${x.id===p.id}">${esc(labelP(x))}</button>`).join("")}</div>`:""}
      <dl class="facts">${p.nom?`<dt>Nom</dt><dd>${esc(p.nom)}</dd>`:""}<dt>Type</dt><dd>${DISC[p.discipline]||""}${distP(p)?" · "+distP(p):""}</dd>${p.heure_depart?`<dt>Départ</dt><dd>${heure(p.heure_depart)}</dd>`:""}</dl>
      ${p.gpx&&g&&cartesOK()?'<div class="carte" id="carte"></div>':""}
      ${p.gpx?(g?traceSVG(g,cartesOK()):g===false?'<span class="hint">Tracé illisible, le fichier reste téléchargeable.</span>':'<span class="hint">Chargement du parcours…</span>'):""}</div>`:""}
    ${!(p?.gpx&&g)&&e.lieu_lat!=null&&cartesOK()?'<div class="carte" id="carte"></div>':""}
    ${passe?"":boutons(e)}
    <div class="who"><div><span class="lbl">Viennent (${q.oui.length})</span>${tags(q.oui,"y")}</div>
      ${passe?"":`<div><span class="lbl">Ne viennent pas (${q.non.length})</span>${tags(q.non,"n")}</div><div><span class="lbl">Sans réponse (${q.sans.length})</span>${tags(q.sans,"")}</div>`}</div>
    ${!passe&&q.r===true?`<span class="hint">Tu recevras un rappel par e-mail 10 jours et 1 jour avant${S.profils[me()]?.rappels===false?" (rappels désactivés dans ton profil)":""}.</span>`:""}
    ${e.cree_par&&S.membres.find(m=>m.id===e.cree_par)?.role!=="bureau"?`<span class="par">Ajouté par ${esc(prenom(e.cree_par))}</span>`:""}
    ${bureau()||peutModifier(e)?`<div class="row">${bureau()?`<button class="btn sec" data-gerer="${e.id}">Gérer les participants</button>`:"<span></span>"}<button class="btn sec" data-edit="${e.id}">Modifier</button></div>`:""}
    ${bureau()?`<button class="btn sec" data-envoi="${e.id}">✉ Envoyer un e-mail (rappel ou bilan)</button>`:""}`,{k:"fiche",id:e.id});
  const el=$("#carte");if(el)initCarte(el,{trace:p?.gpx&&g?g.pts:null,point:e.lieu_lat!=null?[e.lieu_lat,e.lieu_lon]:null});
}
function repondre(eid,rep){
  const m=me(),cur=S.part[eid]?.[m],retirer=cur===rep;
  agir(()=>{S.part[eid]??={};if(retirer)delete S.part[eid][m];else S.part[eid][m]=rep},
    ()=>retirer?sb.from("participations").delete().eq("evenement_id",eid).eq("membre_id",m)
      :sb.from("participations").upsert({evenement_id:eid,membre_id:m,reponse:rep,maj_le:new Date().toISOString()}),
    retirer?"Réponse retirée":rep?"C'est noté, tu viens !":"C'est noté, tu ne viens pas");
}
function gererParticipants(id){
  const e=evt(id);if(!e)return fermer();const p=S.part[id]||{};
  ouvrirPanel(`<div class="ph"><h3>Participants</h3><button class="x" data-close aria-label="Fermer">✕</button></div>
    <span class="hint">${esc(e.evenement)} · ${plage(e)}</span>
    <div>${S.membres.map(m=>{const v=p[m.id];return `<div class="pm"><b class="cell-m">${avatar(m.id,"s")}${esc(prenom(m.id))}</b><div class="tri" role="group" aria-label="Participation de ${esc(prenom(m.id))}">
      <button class="y" data-set="${id}:${m.id}:1" aria-pressed="${v===true}">Vient</button><button class="n" data-set="${id}:${m.id}:0" aria-pressed="${v===false}">Absent</button><button class="z" data-set="${id}:${m.id}:" aria-pressed="${v===undefined}">—</button></div></div>`}).join("")}</div>
    <button class="btn sec" data-open="${id}">Retour à la fiche</button>`,{k:"gererParticipants",id});
}
function fixerParticipation(eid,mid,v){
  agir(()=>{S.part[eid]??={};if(v==="")delete S.part[eid][mid];else S.part[eid][mid]=v==="1"},
    ()=>v===""?sb.from("participations").delete().eq("evenement_id",eid).eq("membre_id",mid)
      :sb.from("participations").upsert({evenement_id:eid,membre_id:mid,reponse:v==="1",maj_le:new Date().toISOString()}));
}
const saisonDe=s=>{const d=dt(s),y=d.getFullYear();return d.getMonth()>=8?`${y}-${y+1}`:`${y-1}-${y}`};
let BP=[];
function editeurParcours(){
  const vis=BP.map((p,i)=>[p,i]).filter(([p])=>!p._suppr);
  return vis.map(([p,i],n)=>`<div class="pbox">
    <div class="row"><b>Parcours ${n+1}</b><button type="button" class="btn del small" data-prm="${i}">Retirer</button></div>
    <div class="grid2"><label for="bp-${i}-nom">Nom<input id="bp-${i}-nom" data-pi="${i}" data-pk="nom" value="${esc(p.nom)}" placeholder="Grand parcours"></label>
      <label for="bp-${i}-d">Discipline<select id="bp-${i}-d" data-pi="${i}" data-pk="discipline">${Object.entries(DISC).map(([k,v])=>`<option value="${k}"${k===p.discipline?" selected":""}>${v}</option>`).join("")}</select></label></div>
    <div class="grid2">${p.discipline==="triathlon"
      ?`<label for="bp-${i}-f">Format<select id="bp-${i}-f" data-pi="${i}" data-pk="format"><option value=""></option>${FORMATS_TRI.map(f=>`<option value="${f}"${f===p.format?" selected":""}>${fmtTri(f)}</option>`).join("")}</select></label>`
      :`<label for="bp-${i}-k">Distance (km)<input id="bp-${i}-k" type="number" step="0.1" min="0" inputmode="decimal" data-pi="${i}" data-pk="km" value="${p.km??""}" placeholder="Auto avec le GPX"></label>`}
      <label for="bp-${i}-h">Heure de départ<input id="bp-${i}-h" type="time" data-pi="${i}" data-pk="heure_depart" value="${(p.heure_depart||"").slice(0,5)}"></label></div>
    ${p.gpx&&!p.retirerGpx?`<div class="row" style="justify-content:flex-start;gap:8px"><span class="hint">Trace actuelle : ${esc(p.gpx_nom||"GPX")}</span><button type="button" class="btn del small" data-rmgpx="${i}">Retirer la trace</button></div>`:p.retirerGpx?`<span class="hint">Trace « ${esc(p.gpx_nom||"GPX")} » retirée à l'enregistrement · <button type="button" class="lien-btn" data-rmgpx="${i}">annuler</button></span>`:""}
    <label for="bp-${i}-g">${p.gpx&&!p.retirerGpx?"Remplacer la trace GPX":"Trace GPX"}<input id="bp-${i}-g" type="file" accept=".gpx,application/gpx+xml,application/octet-stream" data-pi="${i}" data-pk="fichier"></label>
  </div>`).join("")+`<button type="button" class="btn sec" id="bp-add">+ Ajouter un parcours</button>`;
}
function formEvt(e={},opts0={}){
  if(e.id&&!peutModifier(e))return toast("Seul le bureau ou l'auteur peut modifier cet évènement");
  apresEvt=opts0.resultat?"resultat":null;
  BP=parcoursDe(e.id).map(p=>({...p}));
  const opts=TYPES.includes(e.type)||!e.type?TYPES:[e.type,...TYPES];
  ouvrirPanel(`<form id="f">
    <div class="ph"><h3>${e.id?"Modifier l'évènement":opts0.resultat?"Course passée":"Nouvel évènement"}</h3><button type="button" class="x" data-close aria-label="Fermer">✕</button></div>
    ${!e.id&&!bureau()?`<span class="hint">${opts0.resultat?"Ajoute la course, puis ton résultat juste après.":"Tu pourras modifier ou supprimer cet évènement ; les autres membres pourront y répondre."}</span>`:""}
    <label for="f-evt">Évènement<input id="f-evt" name="evenement" required maxlength="120" value="${esc(e.evenement)}" placeholder="Sortie du dimanche"></label>
    <div class="grid2"><label for="f-type">Type<select id="f-type" name="type">${opts.map(t=>`<option${t===e.type?" selected":""}>${t}</option>`).join("")}</select></label>
      <label for="f-saison">Saison<input id="f-saison" name="saison" value="${esc(e.saison||saisonDe(J(0)))}"></label></div>
    <div class="lieu-box"><label for="f-lieu">Lieu<input id="f-lieu" name="lieu" value="${esc(e.lieu)}" autocomplete="off" placeholder="Ville, adresse, lieu-dit…"></label>
      <div class="sug" id="f-lieu-sug" hidden></div>
      <input type="hidden" id="f-lat" name="lieu_lat" value="${e.lieu_lat??""}"><input type="hidden" id="f-lon" name="lieu_lon" value="${e.lieu_lon??""}">
      <span class="lieu-ok" id="f-lieu-ok"${e.lieu_lat!=null?"":" hidden"}>✓ Position enregistrée (carte et itinéraire)</span></div>
    ${opts0.resultat?"":`<label class="check" for="f-inc"><input id="f-inc" type="checkbox" name="inconnue"${e.id&&!e.date_debut?" checked":""}> Date encore inconnue</label>`}
    <div class="grid2" id="f-dates"${e.id&&!e.date_debut?" hidden":""}><label for="f-dd">Date début<input id="f-dd" type="date" name="date_debut"${e.id&&!e.date_debut?"":" required"} value="${e.date_debut||(opts0.resultat?J(0):"")}"></label>
      <label for="f-df">Date fin<input id="f-df" type="date" name="date_fin" value="${e.date_fin||""}"></label></div>
    <div class="grid2"><label for="f-io">Inscription (ouverture)<input id="f-io" type="date" name="inscription_ouverture" value="${e.inscription_ouverture||""}"></label>
      <label for="f-if">Inscription (fermeture)<input id="f-if" type="date" name="inscription_fermeture" value="${e.inscription_fermeture||""}"></label></div>
    <div class="grid2"><label for="f-tarif">Tarif<input id="f-tarif" name="tarif" value="${esc(e.tarif)}" placeholder="25 €"></label>
      <label for="f-lien">Lien d'inscription<input id="f-lien" type="url" name="lien" value="${esc(e.lien)}" placeholder="https://…"></label></div>
    <label for="f-lr">Lien vers les résultats officiels (une fois publiés)<input id="f-lr" type="url" name="lien_resultats" value="${esc(e.lien_resultats)}" placeholder="https://…"></label>
    <label for="f-aff">${e.affiche?"Remplacer l'affiche":"Affiche (image)"}<input id="f-aff" type="file" accept="image/*"></label>
    ${e.affiche?'<label class="check" for="f-affx"><input id="f-affx" type="checkbox" name="retirer_affiche"> Retirer l\'affiche actuelle</label>':""}
    <div class="sect">Parcours, distances et horaires</div>
    <span class="hint">Un parcours par distance ou format, chacun avec son heure de départ et son GPX. Pour une simple sortie, un seul parcours suffit pour indiquer l'heure.</span>
    <div id="bp" style="display:grid;gap:10px">${editeurParcours()}</div>
    <label for="f-com">Commentaires<textarea id="f-com" name="commentaires" rows="2">${esc(e.commentaires)}</textarea></label>
    <label class="check" for="f-real"><input id="f-real" type="checkbox" name="realise"${e.realise?" checked":""}> Réalisé</label>
    <div class="row">${e.id?`<button type="button" class="btn del" id="f-del">Supprimer</button>`:"<span></span>"}
      <span style="display:flex;gap:8px"><button type="button" class="btn sec" ${e.id?`data-open="${e.id}"`:"data-close"}>Annuler</button><button class="btn pri" id="f-ok">Enregistrer</button></span></div>
  </form>`);
  brancherLieu();
  const inc=$("#f-inc");if(inc)inc.onchange=()=>{$("#f-dates").hidden=inc.checked;$("#f-dd").required=!inc.checked};
  const zone=$("#bp"),redessiner=()=>{zone.innerHTML=editeurParcours()};
  zone.addEventListener("input",ev=>{const t=ev.target,i=t.dataset.pi;if(i===undefined||t.type==="file")return;BP[i][t.dataset.pk]=t.value});
  zone.addEventListener("change",ev=>{const t=ev.target,i=t.dataset.pi;if(i===undefined)return;
    if(t.type==="file")BP[i].fichier=t.files[0]||null;else{BP[i][t.dataset.pk]=t.value;if(t.dataset.pk==="discipline")redessiner()}});
  zone.addEventListener("click",ev=>{const t=ev.target;
    if(t.id==="bp-add"){BP.push({nom:"",discipline:disciplineDe($("#f-type").value),km:"",format:"",heure_depart:""});redessiner();return}
    if(t.dataset.rmgpx!==undefined){const p=BP[t.dataset.rmgpx];p.retirerGpx=!p.retirerGpx;return redessiner()}
    if(t.dataset.prm!==undefined){const p=BP[t.dataset.prm];if(p.id)p._suppr=true;else BP.splice(t.dataset.prm,1);redessiner()}});
  if(e.id)$("#f-del").onclick=async ev=>{const b=ev.target;if(!b.dataset.ok){b.dataset.ok=1;b.textContent="Confirmer la suppression";return}
    occupe(b,true);const {error}=await sb.from("evenements").delete().eq("id",e.id);
    if(error){occupe(b,false);return erreur(error,"Suppression")}
    const fichiers=[e.affiche,e.gpx,...parcoursDe(e.id).map(p=>p.gpx)].filter(Boolean);if(fichiers.length)await sb.storage.from("club").remove(fichiers);
    const med=(S.medias[e.id]||[]).map(m=>m.chemin);if(med.length)await sb.storage.from("medias").remove(med);
    fermer();toast("Évènement supprimé");recharger()};
  $("#f").onsubmit=async ev=>{ev.preventDefault();const b=$("#f-ok");occupe(b,true);
    try{
      const d=Object.fromEntries(new FormData(ev.target));
      const row={evenement:d.evenement.trim(),type:nul(d.type),saison:nul(d.saison),lieu:nul(d.lieu),date_debut:d.inconnue?null:d.date_debut,date_fin:d.inconnue?null:(d.date_fin&&d.date_fin>=d.date_debut?d.date_fin:d.date_debut),heure_depart:null,
        inscription_ouverture:nul(d.inscription_ouverture),inscription_fermeture:nul(d.inscription_fermeture),tarif:nul(d.tarif),lien:nul(d.lien),lien_resultats:nul(d.lien_resultats),commentaires:nul(d.commentaires),realise:!!d.realise,lieu_lat:d.lieu_lat?+d.lieu_lat:null,lieu_lon:d.lieu_lon?+d.lieu_lon:null};
      if(!e.id)row.cree_par=me();
      const pre=bureau()?"":`membres/${me()}/`;
      const aff=$("#f-aff").files[0],anciens=[];
      if(aff){const f=await compresser(aff),ch=`${pre}affiches/${Date.now()}-${nomPropre(f.name)}`;
        await ok(sb.storage.from("club").upload(ch,f,{contentType:f.type||"image/jpeg"}),"Affiche");row.affiche=ch;if(e.affiche)anciens.push(e.affiche)}
      else if(d.retirer_affiche&&e.affiche){row.affiche=null;anciens.push(e.affiche)}
      const r=await ok(e.id?sb.from("evenements").update(row).eq("id",e.id).select().single():sb.from("evenements").insert(row).select().single(),"Enregistrement");
      // Parcours : suppressions, mises à jour, ajouts
      let ordre=0;
      for(const p of BP){
        if(p._suppr){if(p.id){await ok(sb.from("parcours").delete().eq("id",p.id),"Parcours");if(p.gpx)anciens.push(p.gpx)}continue}
        const pr={evenement_id:r.id,nom:nul((p.nom||"").trim()),discipline:p.discipline||"velo",km:p.discipline!=="triathlon"&&p.km?+p.km:null,format:p.discipline==="triathlon"?nul(p.format):null,heure_depart:nul(p.heure_depart),ordre:ordre++};
        if(p.fichier){const t=await p.fichier.text(),g=lireGPX(t);
          if(!g)toast(`Le GPX « ${p.fichier.name} » ne contient pas de trace lisible`,3500);
          else{const ch=`${pre}gpx/${Date.now()}-${nomPropre(p.fichier.name)}`;
            await ok(sb.storage.from("club").upload(ch,new Blob([t],{type:"application/gpx+xml"}),{contentType:"application/gpx+xml"}),"GPX");
            Object.assign(pr,{gpx:ch,gpx_nom:p.fichier.name,gpx_km:+g.km.toFixed(2),gpx_dplus:Math.round(g.dplus)});
            if(!pr.km&&pr.discipline!=="triathlon")pr.km=+g.km.toFixed(1);
            if(p.gpx)anciens.push(p.gpx);if(p.id)delete S.gpx[p.id]}}
        else if(p.retirerGpx&&p.gpx){Object.assign(pr,{gpx:null,gpx_nom:null,gpx_km:null,gpx_dplus:null});anciens.push(p.gpx);if(p.id)delete S.gpx[p.id]}
        await ok(p.id?sb.from("parcours").update(pr).eq("id",p.id):sb.from("parcours").insert(pr),"Parcours");
      }
      if(anciens.length)sb.storage.from("club").remove(anciens);
      toast("Évènement enregistré");await recharger();if(apresEvt==="resultat"){apresEvt=null;formResultat(r.id,me())}else fiche(r.id);
    }catch(err){occupe(b,false)}};
}
