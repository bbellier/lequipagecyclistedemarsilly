// ================= Résultats =================
const enSecondes=t=>{if(!t)return Infinity;const p=t.split(":").map(Number);return p.some(isNaN)?Infinity:p.reduce((a,b)=>a*60+b,0)};
// Palmarès : nombre de top 10 / 5 / 3 / victoires et membres les plus prolifiques
const resOK=mid=>porteeRes==="club"||+mid===+(membreRes||me());
const quiRes=()=>porteeRes==="club"?"du club":(+(membreRes||me())===me()?"perso":"de "+prenom(membreRes));
function palmares(){
  const evs=evsSaison();
  const tot={t10:0,t5:0,t3:0,t1:0},parM={};
  for(const [eid,r] of Object.entries(S.res)){if(!evs.has(+eid))continue;
    for(const [mid,x] of Object.entries(r)){if(!resOK(mid))continue;const p=x.abandon?null:rangDe(x),m=parM[mid]??={id:+mid,t10:0,t5:0,t3:0,t1:0,n:0};m.n++;
      if(!p)continue;if(p<=10){tot.t10++;m.t10++}if(p<=5){tot.t5++;m.t5++}if(p<=3){tot.t3++;m.t3++}if(p===1){tot.t1++;m.t1++}}}
  const top=Object.values(parM).filter(m=>m.t10>0&&S.membres.some(x=>x.id===m.id)).sort((a,b)=>b.t10-a.t10||b.t3-a.t3||b.t1-a.t1||b.n-a.n).slice(0,3);
  return {tot,top};
}
const anneeDe=e=>e.date_debut.slice(0,4);
const evsSaison=()=>new Set(S.evts.filter(e=>anneeRes==="Toutes"||anneeDe(e)===anneeRes).map(e=>e.id));
const bilanMasque=()=>{try{return localStorage.getItem("bilanMasque")!=="0"}catch(e){return true}};
function renderSaisons(){
  const cette=String(new Date().getFullYear());
  const annees=["Toutes",...[...new Set([cette,...S.evts.filter(e=>jours(e.date_debut)<=0).map(anneeDe)])].sort().reverse()];
  if(!annees.includes(anneeRes))anneeRes=cette;
  const choixM=porteeRes==="indiv"?`<label for="res-m" style="flex:1;min-width:150px">Membre<select id="res-m">${S.membres.map(m=>`<option value="${m.id}"${m.id==(membreRes||me())?" selected":""}>${esc(prenom(m.id))}${m.id===me()?" (moi)":""}</option>`).join("")}</select></label>`:"";
  return `<div class="bar">
    <div class="seg" role="tablist"><button data-portee="club" aria-selected="${porteeRes==="club"}">Club</button><button data-portee="indiv" aria-selected="${porteeRes==="indiv"}">Individuel</button></div>
    ${choixM}
    <div class="periode"><div class="chips">${annees.map(a=>`<button data-annee="${a}" aria-pressed="${a===anneeRes}">${a==="Toutes"?"Tous temps":a}</button>`).join("")}</div>
      <button class="bilan-t${bilanMasque()?" ferme":""}" data-toggle-bilan aria-expanded="${!bilanMasque()}" title="${bilanMasque()?"Afficher":"Masquer"} le bilan, le palmarès et les ultras">${bilanMasque()?"Afficher le bilan ▸":"Masquer le bilan ▾"}</button></div></div>`;
}
// Bilan : club (évènements, participations…) ou individuel (un membre)
function renderBilan(){
  const evs=evsSaison(),passes=S.evts.filter(e=>evs.has(e.id)&&jours(e.date_debut)<=0),indiv=porteeRes==="indiv",cible=+(membreRes||me());
  let nev=0,part=0,fin=0,km=0,ultras=0,pod=0,t10=0;const parM={},moi={evts:0,km:0,fin:0};
  for(const e of passes){
    const r=S.res[e.id]||{},p=S.part[e.id]||{};
    const venus=new Set([...Object.entries(p).filter(([,v])=>v===true).map(([m])=>+m),...Object.keys(r).map(Number)]);
    if(indiv){if(venus.has(cible))nev++}else{nev++;part+=venus.size;venus.forEach(m=>parM[m]=(parM[m]||0)+1)}
    if(venus.has(me()))moi.evts++;
    for(const [mid,x] of Object.entries(r)){if(x.abandon)continue;const i=infosRes(e.id,x),rg=rangDe(x);
      if(+mid===me()){moi.fin++;if(i.disc!=="triathlon"&&i.km)moi.km+=i.km}
      if(!resOK(mid))continue;
      fin++;if(i.ultra)ultras++;if(rg&&rg<=3)pod++;if(rg&&rg<=10)t10++;if(i.disc!=="triathlon"&&i.km)km+=i.km}
  }
  const t=(v,l,c="")=>`<div class="tile ${c}"><b>${v}</b><span>${l}</span></div>`;
  const periode=anneeRes==="Toutes"?"tous temps":anneeRes;
  if(indiv)return `<article class="card"><div class="row"><h2>Bilan ${esc(prenom(cible))}</h2><span class="annee-t">${anneeRes==="Toutes"?"∞":anneeRes}</span></div>
    <div class="tiles">${t(nev,"évènements")+t(fin,"finishers")+t(fmtKm(Math.round(km)),"km parcourus")+t(t10,"top 10")+t(pod,"podiums","acc")+t(ultras,"ultras","acc")}</div>
    <span class="hint">Période : ${periode}. Km des courses terminées en vélo et course à pied.</span></article>`;
  const ass=Object.entries(parM).filter(([m])=>S.membres.some(x=>x.id==m)).sort((a,b)=>b[1]-a[1]||prenom(a[0]).localeCompare(prenom(b[0]))).slice(0,5),maxA=Math.max(1,...ass.map(a=>a[1]));
  return `<article class="card"><div class="row"><h2>${T("resultats.bilan.titre","Bilan du club")}</h2><span class="annee-t">${anneeRes==="Toutes"?"∞":anneeRes}</span></div>
    <div class="tiles">${t(nev,"évènements")+t(part,"participations")+t(fin,"finishers")+t(fmtKm(Math.round(km)),"km parcourus")+t(ultras,"ultras","acc")+t(pod,"podiums","acc")}</div>
    <div class="moi-bilan"><b>Ton bilan :</b> ${moi.evts} évènement${moi.evts>1?"s":""}, ${moi.fin} résultat${moi.fin>1?"s":""}${moi.km?`, ${fmtKm(Math.round(moi.km))} km`:""}.</div>
    ${ass.length?`<div class="sect">Les plus assidus</div><div class="assidus">${ass.map(([m,n])=>`<div>${avatar(+m,"s")}<b>${esc(prenom(m))}</b><span class="n">${n}</span><span></span><span class="bar-a" style="width:${n/maxA*100}%"></span></div>`).join("")}</div>`:""}
    <span class="hint">Période : ${periode}. Km cumulés des finishers en vélo et course à pied.</span>
  </article>`;
}
function renderPalmares(){
  const {tot,top}=palmares(),cols=[["Top 10",tot.t10],["Top 5",tot.t5],["Top 3",tot.t3],["Victoires",tot.t1]],max=Math.max(1,tot.t10);
  const desc=m=>`${m.t10} top 10${m.t3?` · ${m.t3} podium${m.t3>1?"s":""}`:""}${m.t1?` · ${m.t1} victoire${m.t1>1?"s":""}`:""}`;
  const ord=[top[1],top[0],top[2]],cls=["p2","p1","p3"],num=[2,1,3];
  return `<article class="card"><h2>Palmarès ${quiRes()}</h2>
    <div class="palm" role="img" aria-label="Top 10 : ${tot.t10}, top 5 : ${tot.t5}, top 3 : ${tot.t3}, victoires : ${tot.t1}">${cols.map(([l,v])=>`<div class="col"><span class="v">${v}</span><div class="tr"><div class="b" style="height:${v/max*100}%"></div></div></div>`).join("")}</div>
    <div class="palm-l">${cols.map(([l])=>`<span>${l}</span>`).join("")}</div>
    ${porteeRes==="club"?`<div class="sect">Les plus prolifiques</div>
    ${top.length?`<div class="podium">${ord.map((m,i)=>m?`<div class="p ${cls[i]}">${avatar(m.id)}<b>${esc(prenom(m.id))}</b><span>${desc(m)}</span><div class="step">${num[i]}</div></div>`:"<div></div>").join("")}</div>`
      :`<span class="hint">${T("resultats.palmares.vide","Pas encore de top 10 sur cette période. Indique ta place dans tes résultats pour alimenter le palmarès.")}</span>`}`:""}
  </article>`;
}
function renderUltras(){
  const evs=evsSaison(),liste=[],parM={};
  for(const [eid,r] of Object.entries(S.res)){if(!evs.has(+eid))continue;const e=evt(eid);
    for(const [mid,x] of Object.entries(r)){if(!resOK(mid))continue;const i=infosRes(+eid,x);if(!i.ultra)continue;liste.push({mid:+mid,e,lib:i.lib});parM[mid]=(parM[mid]||0)+1}}
  liste.sort((a,b)=>b.e.date_debut.localeCompare(a.e.date_debut));
  const membres=Object.entries(parM).filter(([m])=>S.membres.some(x=>x.id==m)).sort((a,b)=>b[1]-a[1]||prenom(a[0]).localeCompare(prenom(b[0])));
  return `<article class="card"><div class="row"><h2>Ultras ${quiRes()}</h2><span class="big">${liste.length}</span></div>
    <span class="hint">${T("resultats.ultras.def","Course à pied de plus de 40 km, vélo de plus de 150 km, triathlon format L, XL ou XXL (Ironman).")}</span>
    ${liste.length?`${porteeRes==="club"?`<div class="ugrid">${membres.map(([m,n])=>`<div class="u">${avatar(+m).replace("</span>",`<i>×${n}</i></span>`)}<b>${esc(prenom(m))}</b></div>`).join("")}</div>`:""}
      <div class="sect">${porteeRes==="club"?"Derniers ultras":"Ultras terminés"}</div>
      <div class="uliste">${liste.slice(0,porteeRes==="club"?8:50).map(u=>`<div>${avatar(u.mid,"s")}<b>${esc(prenom(u.mid))} · ${esc(u.e.evenement)}</b><span></span><span>${fmt(u.e.date_debut,{day:"numeric",month:"short",year:"numeric"})}${u.lib?" · "+esc(u.lib):""}</span></div>`).join("")}</div>`
      :`<span class="hint">${T("resultats.ultras.vide","Pas d'ultra sur cette période. Choisis ton parcours (ou ta distance) dans tes résultats.")}</span>`}
  </article>`;
}
function renderResultats(){
  const evsA=evsSaison(),cib=+(membreRes||me()),l=S.evts.filter(e=>jours(e.date_debut)<=0&&evsA.has(e.id)&&(porteeRes==="club"||S.part[e.id]?.[cib]===true||S.res[e.id]?.[cib])).sort((a,b)=>b.date_debut.localeCompare(a.date_debut));
  const masque=bilanMasque();
  $("#results").innerHTML=renderSaisons()
    +(masque?"":B("bloc.bilan",renderBilan(),"Bilan")+B("bloc.palmares",renderPalmares(),"Palmarès")+B("bloc.ultras",renderUltras(),"Ultras"))
    +`<div class="ajout"><span>Une course qui n'est pas dans la liste ?</span><button class="btn pri small" data-ajout-course>+ Ajouter une course</button></div>`
    +(l.length?`<div class="sect">Évènements${porteeRes==="indiv"?" de "+esc(prenom(cib)):""}${anneeRes!=="Toutes"?" · "+anneeRes:""}</div>`:"")+(l.map(e=>{const r=S.res[e.id]||{},m=S.medias[e.id]||[],q=qui(e),nr=Object.keys(r).length;
    return `<article class="card tap" data-res="${e.id}">
      <div class="top">${bib(e)}<div class="info"><h2>${esc(e.evenement)}</h2>
        <div class="meta">${e.type?`<span class="type">${esc(e.type)}</span>`:""}${e.lieu?`<span>${esc(e.lieu)}</span>`:""}</div>
        <div class="extras"><span class="pill">${q.oui.length} participant${q.oui.length>1?"s":""}</span><span class="pill">${nr} résultat${nr>1?"s":""}</span><span class="pill">${m.length} média${m.length>1?"s":""}</span>${e.lien_resultats?'<span class="pill">Résultats officiels</span>':""}</div></div></div>
      ${m.length?`<div class="thumbs">${m.slice(-3).map(x=>{const u=S.urls["medias/"+x.chemin];return u?(x.type==="video"?`<video src="${esc(u)}#t=0.1" muted playsinline preload="metadata"></video>`:`<img src="${esc(u)}" alt="${esc(x.legende||"Photo")}" loading="lazy">`):""}).join("")}</div>`:""}
      <span class="more">${jours(e.date_debut)===0?"C'est aujourd'hui · ajoute ton résultat ›":"Voir les résultats ›"}</span>
    </article>`}).join("")||`<div class="empty"><b>Pas encore de résultats</b>Les évènements apparaissent ici dès leur jour J.</div>`);
}
// ---------- E-mails à la demande (bureau) : la demande est déposée, la tâche GitHub l'envoie dans les 15 minutes ----------
async function envoiMail(id){
  const e=evt(id);if(!e)return;const passe=e.date_fin&&e.date_fin<J(0)||e.date_debut&&e.date_debut<J(0);
  const venus=Object.values(S.part[id]||{}).filter(v=>v===true).length,tous=S.complets.filter(x=>x.actif&&x.email).length;
  ouvrirPanel(`<form id="fen"><div class="ph"><h3>Envoyer un e-mail</h3><button type="button" class="x" data-close aria-label="Fermer">✕</button></div>
    <p class="hint" style="margin:0">${esc(e.evenement)}${e.date_debut?" · "+fmt(e.date_debut,{day:"numeric",month:"long",year:"numeric"}):""}</p>
    <span class="sect" style="padding:0">Quel e-mail ?</span>
    <div class="seg" role="radiogroup">${[["bilan","Bilan (résultats, photos)"],["rappel","Rappel (date, lieu, parcours)"]].map(([v,l])=>`<label class="segr"><input type="radio" name="type" value="${v}"${(passe?"bilan":"rappel")===v?" checked":""}><span>${l}</span></label>`).join("")}</div>
    <span class="sect" style="padding:0">À qui ?</span>
    <div class="list" style="gap:6px">${[["moi","Moi seulement, pour tester","Objet préfixé « [Test] »"],["participants","Les participants",`${venus} inscrit${venus>1?"s":""} « Je viens »${""}`],["tous","Tous les membres",`${tous} membres avec e-mail, sauf ceux qui ont décoché ces e-mails`]].map(([v,l,h],i)=>`<label class="check" for="en-${v}"><input id="en-${v}" type="radio" style="flex:none" name="cible" value="${v}"${i?"":" checked"}> <span><b>${l}</b><br><small class="hint">${h}</small></span></label>`).join("")}</div>
    <span class="hint">L'e-mail part dans les 15 minutes (tâche « Rappels e-mail » de GitHub), aux couleurs du club.</span>
    <button class="btn pri" id="en-ok">Demander l'envoi</button>
    <div id="en-hist"></div></form>`);
  $("#fen").onsubmit=async ev=>{ev.preventDefault();const d=Object.fromEntries(new FormData(ev.target)),b=$("#en-ok");
    if(d.cible==="tous"&&!b.dataset.ok){b.dataset.ok=1;b.textContent=`Confirmer : envoyer à ${tous} membres`;return}
    occupe(b,true);const {error}=await sb.from("envois").insert({evenement_id:id,type:d.type,cible:d.cible,demande_par:me()});occupe(b,false);
    if(error)return erreur(error,/envois|relation/i.test(error.message)?"Lance la mise à jour v15 dans Supabase":"Envoi");
    toast("Demande enregistrée : l'e-mail part dans les 15 minutes",4000);b.textContent="Demander l'envoi";delete b.dataset.ok;histo()};
  const histo=async()=>{const {data}=await sb.from("envois").select("*").eq("evenement_id",id).order("id",{ascending:false}).limit(6);const z=$("#en-hist");if(!z||!data?.length)return;
    const C={moi:"moi",participants:"participants",tous:"tous les membres"},St={en_attente:"⏳ en attente",envoye:"✓ envoyé",erreur:"⚠ erreur"};
    z.innerHTML=`<span class="sect" style="padding:0">Dernières demandes</span><ul class="lignes">${data.map(x=>`<li><span>${x.type==="bilan"?"Bilan":"Rappel"} → ${C[x.cible]}<br><small class="hint">${new Date(x.demande_le||Date.now()).toLocaleString("fr-FR",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}${x.detail?" · "+esc(x.detail):""}</small></span><b>${St[x.statut||"en_attente"]}${x.statut==="envoye"&&x.nb!=null?` (${x.nb})`:""}</b></li>`).join("")}</ul>`};
  histo();
}
function ficheResultats(id){
  const e=evt(id);if(!e)return fermer();
  const r=S.res[id]||{},m=S.medias[id]||[],q=qui(e),moi=me();
  const ids=[...new Set([...q.oui.map(x=>x.id),...Object.keys(r).map(Number)])].sort((a,b)=>enSecondes(r[a]?.temps)-enSecondes(r[b]?.temps)||(rangDe(r[a])||1e9)-(rangDe(r[b])||1e9)||prenom(a).localeCompare(prenom(b)));
  const peut=mid=>mid===moi||bureau();let rang=0;
  ouvrirPanel(`<div class="ph"><h3>${esc(e.evenement)}</h3><button class="x" data-close aria-label="Fermer">✕</button></div>
    <span class="hint">${plage(e)}${e.lieu?" · "+esc(e.lieu):""}</span>
    ${lienSur(e.lien_resultats)?`<a class="cta" href="${esc(lienSur(e.lien_resultats))}" target="_blank" rel="noopener">Résultats officiels de l'organisateur ↗</a>`:""}
    ${peutModifier(e)?`<form id="flr" class="row" style="align-items:end"><label for="lr-u" style="flex:1">${e.lien_resultats?"Modifier le lien":"Lien vers les résultats officiels"}<input id="lr-u" type="url" inputmode="url" value="${esc(e.lien_resultats)}" placeholder="https://…"></label><button class="btn sec" id="lr-ok">Enregistrer</button></form>`:""}
    <div class="sect">Résultats du club</div>
    <div>${ids.map(mid=>{const x=r[mid],rg=!x?.abandon&&(x?.temps||rangDe(x))?++rang:"";return `<div class="res">
      <div class="rank">${rg||"–"}</div>
      <div class="nm"><b>${avatar(mid,"s")}${esc(prenom(mid))}${mid===moi?" (moi)":""}${x&&infosRes(id,x).ultra?' <span class="ultra">ULTRA</span>':""}${x?.abandon?' <span class="ab">ABANDON</span>':""}</b><span>${x?[placeTxt(x),infosRes(id,x).lib,x.commentaire].filter(Boolean).map(esc).join(" · ")||"Résultat enregistré":"Pas encore de résultat"}</span></div>
      <div class="chrono">${esc(x?.temps||"")}</div>
      ${peut(mid)?`<div class="acts"><button class="btn sec small" data-editres="${id}:${mid}">${x?"Modifier":"Ajouter"} ${mid===moi?"mon résultat":"le résultat"}</button></div>`:""}
    </div>`}).join("")||`<div class="empty">Personne n'est encore indiqué comme participant.</div>`}</div>
    ${!ids.includes(moi)?`<button class="btn sec" data-editres="${id}:${moi}">J'y étais : ajouter mon résultat</button>`:""}
    ${bureau()?`<div class="row" style="align-items:end"><label for="r-qui" style="flex:1">Saisir le résultat d'un autre membre<select id="r-qui">${S.membres.filter(x=>!ids.includes(x.id)).map(x=>`<option value="${x.id}">${esc(prenom(x.id))}</option>`).join("")}</select></label><button class="btn sec" id="r-add">Saisir</button></div>
      <button class="btn sec" data-gerer="${id}">Gérer les participants</button><button class="btn sec" data-envoi="${id}">✉ Envoyer le bilan par e-mail</button>`:""}
    <div class="sect">Photos et vidéos (${m.length})</div>
    <div class="gal">${m.map(x=>{const u=S.urls["medias/"+x.chemin];return `<button data-media="${id}:${x.id}" aria-label="${esc(x.legende||"Ouvrir le média")}">${u?(x.type==="video"?`<video src="${esc(u)}#t=0.1" muted playsinline preload="metadata"></video><span class="play">▶</span>`:`<img src="${esc(u)}" alt="${esc(x.legende||"")}" loading="lazy">`):""}<span class="badge">${esc(prenom(x.auteur_id))}</span></button>`}).join("")}
      <label class="add-media" for="m-add">+ Ajouter des photos ou vidéos<input id="m-add" type="file" accept="image/*,video/*" multiple data-upmedia="${id}" hidden></label></div>
    <span class="hint">Photos réduites automatiquement. Vidéos : 50 Mo maximum.</span>`,{k:"ficheResultats",id});
  const add=$("#r-add");if(add)add.onclick=()=>{const v=+$("#r-qui").value;if(v)formResultat(id,v)};
  const flr=$("#flr");if(flr)flr.onsubmit=async ev=>{ev.preventDefault();let u=$("#lr-u").value.trim();if(u&&!/^https?:\/\//i.test(u))u="https://"+u;
    const b=$("#lr-ok");occupe(b,true);const {error}=await sb.from("evenements").update({lien_resultats:nul(u)}).eq("id",id);occupe(b,false);
    if(error)return erreur(error,"Lien");toast(u?"Lien des résultats enregistré":"Lien retiré");await recharger();ficheResultats(id)};
}
function formResultat(eid,mid){
  if(mid!==me()&&!bureau())return toast("Tu ne peux modifier que ton propre résultat");
  const e=evt(eid)||{},x=S.res[eid]?.[mid]||{},ps=parcoursDe(eid);
  const parSel=x.membre_id?(x.parcours_id??""):(ps[0]?.id??""),disc0=x.discipline||disciplineDe(e.type);
  const formatX=FORMATS_TRI.includes(x.format)?x.format:"";
  ouvrirPanel(`<form id="fr"><div class="ph"><h3>Résultat de ${esc(prenom(mid))}</h3><button type="button" class="x" data-close aria-label="Fermer">✕</button></div>
    ${ps.length?`<label for="r-par">Parcours effectué<select id="r-par" name="parcours_id">${ps.map(p=>`<option value="${p.id}"${p.id==parSel?" selected":""}>${esc(labelP(p))}</option>`).join("")}<option value=""${parSel===""?" selected":""}>Autre distance</option></select></label>`:""}
    <div id="r-libre" style="display:grid;gap:12px">
      <label for="r-d">Discipline<select id="r-d" name="discipline">${Object.entries(DISC).map(([k,v])=>`<option value="${k}"${k===disc0?" selected":""}>${v}</option>`).join("")}</select></label>
      <label for="r-k" id="r-k-l">Distance (km)<input id="r-k" name="km" type="number" step="0.1" min="0" inputmode="decimal" value="${x.km??""}" placeholder="62"></label>
      <label for="r-fo" id="r-fo-l">Format<select id="r-fo" name="format_tri"><option value=""></option>${FORMATS_TRI.map(f=>`<option value="${f}"${f===formatX?" selected":""}>${fmtTri(f)}</option>`).join("")}</select></label>
    </div>
    <label for="r-t">Temps (h:mm:ss)<input id="r-t" name="temps" value="${esc(x.temps)}" placeholder="1:12:45" pattern="\\d{1,2}(:\\d{2}){1,2}" inputmode="numeric" title="Format 1:12:45 ou 45:30"></label>
    <div class="grid2"><label for="r-p">Place<input id="r-p" name="place" type="number" min="1" inputmode="numeric" value="${x.place??rangDe(x)??""}" placeholder="18"></label>
      <label for="r-n">Sur (partants)<input id="r-n" name="partants" type="number" min="1" inputmode="numeric" value="${x.partants??""}" placeholder="142"></label></div>
    <label class="check" for="r-ab"><input id="r-ab" type="checkbox" name="abandon"${x.abandon?" checked":""}> Abandon (pas finisher)</label>
    <span class="hint">${T("resultats.place.aide","La place alimente le palmarès ; le parcours ou la distance alimente les finishers d'ultra.")}</span>
    <label for="r-m">Commentaire<textarea id="r-m" name="commentaire" rows="2">${esc(x.commentaire)}</textarea></label>
    <div class="row">${x.membre_id?`<button type="button" class="btn del" id="r-del">Supprimer</button>`:"<span></span>"}
      <span style="display:flex;gap:8px"><button type="button" class="btn sec" data-res="${eid}">Annuler</button><button class="btn pri" id="r-ok">Enregistrer</button></span></div></form>`);
  const maj=()=>{const libre=!$("#r-par")||$("#r-par").value==="",tri=$("#r-d").value==="triathlon";
    $("#r-libre").hidden=!libre;$("#r-k-l").hidden=tri;$("#r-fo-l").hidden=!tri};
  maj();$("#r-d").onchange=maj;if($("#r-par"))$("#r-par").onchange=maj;
  const del=$("#r-del");if(del)del.onclick=async()=>{occupe(del,true);const {error}=await sb.from("resultats").delete().eq("evenement_id",eid).eq("membre_id",mid);
    if(error){occupe(del,false);return erreur(error,"Suppression")}toast("Résultat supprimé");await recharger();ficheResultats(eid)};
  $("#fr").onsubmit=async ev=>{ev.preventDefault();const b=$("#r-ok");occupe(b,true);const d=Object.fromEntries(new FormData(ev.target));
    const place=d.place?parseInt(d.place,10):null,partants=d.partants?parseInt(d.partants,10):null;
    if(place&&partants&&place>partants){occupe(b,false);return toast("La place ne peut pas dépasser le nombre de partants")}
    const par=d.parcours_id?+d.parcours_id:null,disc=d.discipline;
    const {error}=await sb.from("resultats").upsert({evenement_id:eid,membre_id:mid,temps:nul((d.temps||"").trim()),place,partants,classement:null,
      parcours_id:par,discipline:par?null:disc,km:par||disc==="triathlon"||!d.km?null:+d.km,format:par?null:(disc==="triathlon"?nul(d.format_tri):(FORMATS_TRI.includes(x.format)?null:nul(x.format))),
      abandon:!!d.abandon,commentaire:nul(d.commentaire),maj_le:new Date().toISOString()});
    if(error){occupe(b,false);return erreur(error,"Résultat")}
    if(S.part[eid]?.[mid]!==true)await sb.from("participations").upsert({evenement_id:eid,membre_id:mid,reponse:true,maj_le:new Date().toISOString()});
    toast("Résultat enregistré");await recharger();ficheResultats(eid)};
}
async function envoyerMedias(eid,files){
  let n=0;const tot=files.length;
  for(const f0 of files){
    const video=f0.type.startsWith("video/");
    if(video&&f0.size>50e6){toast(`${f0.name} dépasse 50 Mo : raccourcis la vidéo`,4000);continue}
    toast(`Envoi ${n+1}/${tot}…`,60000);
    const f=video?f0:await compresser(f0),ch=`${eid}/${me()}/${Date.now()}-${nomPropre(f.name)}`;
    const up=await sb.storage.from("medias").upload(ch,f,{contentType:f.type||undefined});
    if(up.error){erreur(up.error,"Envoi");continue}
    const ins=await sb.from("medias").insert({evenement_id:eid,auteur_id:me(),type:video?"video":"image",chemin:ch});
    if(ins.error){await sb.storage.from("medias").remove([ch]);erreur(ins.error,"Envoi");continue}
    n++;
  }
  if(n)toast(n>1?`${n} fichiers ajoutés`:"Fichier ajouté");
  await recharger();
}
function defilerMedia(sens){
  const c=JSON.parse($("#panel").dataset.ctx||"{}");if(!c.media)return;const [eid,id]=c.media,l=S.medias[eid]||[];if(l.length<2)return;
  const i=l.findIndex(y=>y.id==id);voirMedia(eid,l[(i+sens+l.length)%l.length].id);
}
function voirMedia(eid,id){
  const l=S.medias[eid]||[],x=l.find(y=>y.id==id);if(!x)return;const u=S.urls["medias/"+x.chemin]||"",i=l.indexOf(x);
  ouvrirPanel(`<div class="ph"><h3>${esc(x.legende||(x.type==="video"?"Vidéo":"Photo"))}</h3><button class="x" data-close aria-label="Fermer">✕</button></div>
    <div class="viewer" id="viewer">${x.type==="video"?`<video src="${esc(u)}" controls playsinline></video>`:`<img src="${esc(u)}" alt="${esc(x.legende||"")}">`}
      ${l.length>1?`<button class="nav-m g" data-defiler="-1" aria-label="Photo précédente">‹</button><button class="nav-m d" data-defiler="1" aria-label="Photo suivante">›</button><span class="compteur">${i+1} / ${l.length}</span>`:""}</div>
    <span class="hint">Ajouté par ${esc(prenom(x.auteur_id))}${l.length>1?" · glisse ou utilise les flèches pour passer d'une photo à l'autre":""}</span>
    ${x.auteur_id===me()?`<label for="m-leg">Légende<input id="m-leg" value="${esc(x.legende)}" maxlength="140"></label>`:""}
    <div class="row">${x.auteur_id===me()||bureau()?`<button class="btn del" id="m-del">Supprimer</button>`:"<span></span>"}
      <span style="display:flex;gap:8px"><button class="btn sec" data-dlmedia="${eid}:${x.id}">Télécharger</button><button class="btn sec" data-res="${eid}">Retour</button></span></div>`,{media:[eid,x.id]});
  const v=$("#viewer");let x0=null;
  v.addEventListener("touchstart",e=>{x0=e.touches[0].clientX},{passive:true});
  v.addEventListener("touchend",e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>45)defilerMedia(dx<0?1:-1)});
  const leg=$("#m-leg");if(leg)leg.onchange=async()=>{const {error}=await sb.from("medias").update({legende:nul(leg.value.trim())}).eq("id",x.id);if(error)return erreur(error,"Légende");toast("Légende enregistrée");recharger()};
  const del=$("#m-del");if(del)del.onclick=async()=>{if(!del.dataset.ok){del.dataset.ok=1;del.textContent="Confirmer la suppression";return}
    occupe(del,true);const {error}=await sb.from("medias").delete().eq("id",x.id);if(error){occupe(del,false);return erreur(error,"Suppression")}
    await sb.storage.from("medias").remove([x.chemin]);toast("Média supprimé");await recharger();ficheResultats(eid)};
}
