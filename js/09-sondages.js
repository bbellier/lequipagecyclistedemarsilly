// ================= Sondages =================
function carteSondage(s){
    const clos=jours(s.limite)<0,mes=S.votes[s.id]?.[me()]||[],st=S.stats[s.id]||{},nv=+st.votants||0;
    const tot=s.options.map((_,i)=>+(st.totaux?.[i]||0)),max=Math.max(1,...tot),voir=mes.length||clos||bureau();
    return `<article class="card">
      <div class="info"><h2>${esc(s.question)}</h2>${s.archive?'<span class="pill" style="justify-self:start">Archivé</span>':""}
        <span class="hint">${s.multiple?"Plusieurs choix possibles":"Un seul choix"} · ${nv} réponse${nv>1?"s":""} · ${clos?"clos le "+fmt(s.limite,{day:"numeric",month:"long"}):"jusqu'au "+fmt(s.limite,{day:"numeric",month:"long"})}</span></div>
      ${s.fichier?`<button class="pj" data-pj="${s.id}"><span class="ic">${esc(ext(s.fichier_nom||"PDF"))}</span><span class="nm"><small>Document à consulter</small><b>${esc(s.fichier_nom||"Pièce jointe")}</b></span><span class="go">Ouvrir</span></button>`:""}
      <div class="opts">${s.options.map((o,i)=>`<button class="opt${s.multiple?"":" radio"}" data-vote="${s.id}:${i}" aria-pressed="${mes.includes(i)}"${clos?" disabled":""}>
        <span class="fill" style="width:${voir?tot[i]/max*100:0}%"></span>
        <span class="lab"><span class="box">${mes.includes(i)?"✓":""}</span>${esc(o)}</span>${voir?`<span class="n">${tot[i]}</span>`:""}</button>`).join("")}</div>
      <span class="hint">${clos?"Sondage terminé.":mes.length?"Ta réponse est enregistrée, tu peux la modifier jusqu'à la clôture.":"Réponds pour voir les résultats."}</span>
      ${bureau()?`<details><summary class="more">Détail des réponses (bureau)</summary><div class="who" style="margin-top:8px">${s.options.map((o,i)=>`<div><span class="lbl">${esc(o)}</span>${S.membres.filter(m=>(S.votes[s.id]?.[m.id]||[]).includes(i)).map(m=>`<span class="tag y">${esc(prenom(m.id))}</span>`).join("")||'<span class="hint">personne</span>'}</div>`).join("")}
        <div class="row" style="justify-content:flex-start"><button class="btn sec small" data-modsondage="${s.id}">Modifier</button><button class="btn sec small" data-archiver="${s.id}">${s.archive?"Désarchiver":"Archiver"}</button><button class="btn del small" data-delsondage="${s.id}">Supprimer le sondage</button></div></div></details>`:""}
    </article>`;
}
function renderSondages(){
  const actifs=S.sondages.filter(s=>!s.archive),arch=S.sondages.filter(s=>s.archive);
  $("#polls").innerHTML=(actifs.map(carteSondage).join("")||`<div class="empty"><b>Aucun sondage en cours</b>${bureau()?"Crée-en un avec le bouton « Sondage ».":"Le bureau n'a pas lancé de nouveau sondage."}</div>`)
    +(arch.length?`<details class="card"><summary class="more">Sondages archivés (${arch.length})</summary><div class="list" style="margin-top:12px">${arch.map(carteSondage).join("")}</div></details>`:"");
}
async function archiverSondage(id){
  const s=S.sondages.find(x=>x.id==id);if(!s)return;
  const {error}=await sb.from("sondages").update({archive:!s.archive}).eq("id",id);
  if(error)return erreur(error,"Archivage");toast(s.archive?"Sondage désarchivé":"Sondage archivé");recharger();
}
function voter(sid,i){
  const s=S.sondages.find(x=>x.id===sid),m=me();if(!s||jours(s.limite)<0)return;
  const avant=S.votes[sid]?.[m]||[];let ch=s.multiple?(avant.includes(i)?avant.filter(x=>x!==i):[...avant,i]):(avant.includes(i)?[]:[i]);
  agir(()=>{S.votes[sid]??={};const st=S.stats[sid]??={sondage_id:sid,totaux:s.options.map(()=>0),votants:0};st.totaux=[...(st.totaux||s.options.map(()=>0))];
      avant.forEach(k=>st.totaux[k]--);ch.forEach(k=>st.totaux[k]=(+st.totaux[k]||0)+1);st.votants=+st.votants+(ch.length&&!avant.length?1:!ch.length&&avant.length?-1:0);
      if(ch.length)S.votes[sid][m]=ch;else delete S.votes[sid][m]},
    ()=>ch.length?sb.from("votes").upsert({sondage_id:sid,membre_id:m,choix:ch,maj_le:new Date().toISOString()}):sb.from("votes").delete().eq("sondage_id",sid).eq("membre_id",m));
}
function formSondage(s0={}){
  const ed=!!s0.id,nbv=ed?+(S.stats[s0.id]?.votants||0):0;
  ouvrirPanel(`<form id="fs"><div class="ph"><h3>${ed?"Modifier le sondage":"Nouveau sondage"}</h3><button type="button" class="x" data-close aria-label="Fermer">✕</button></div>
    <label for="s-q">Question<input id="s-q" name="question" required value="${esc(s0.question)}" placeholder="Quelle couleur pour le maillot ?"></label>
    <label for="s-o">Réponses possibles (une par ligne)<textarea id="s-o" name="options" rows="5" required placeholder="Noir&#10;Blanc&#10;Rouge">${esc((s0.options||[]).join("\n"))}</textarea></label>
    ${ed&&nbv?`<span class="hint">${nbv} membre${nbv>1?"s ont":" a"} déjà répondu : corriger le texte d'une réponse ou en ajouter à la fin conserve les votes ; en retirer ou les réordonner remet les votes à zéro.</span>`:""}
    <div class="grid2"><label for="s-l">Date limite<input id="s-l" type="date" name="limite" required value="${s0.limite||J(14)}"></label>
      <label for="s-f">${s0.fichier?"Remplacer le fichier joint":"Fichier joint"}<input id="s-f" type="file"></label></div>
    ${s0.fichier?`<label class="check" for="s-fx"><input id="s-fx" type="checkbox" name="retirer"> Retirer le fichier actuel (${esc(s0.fichier_nom||"pièce jointe")})</label>`:""}
    <label class="check" for="s-m"><input id="s-m" type="checkbox" name="multiple"${s0.multiple?" checked":""}> Plusieurs choix possibles</label>
    <div class="row"><span></span><span style="display:flex;gap:8px"><button type="button" class="btn sec" data-close>Annuler</button><button class="btn pri" id="s-ok">${ed?"Enregistrer":"Publier"}</button></span></div></form>`);
  $("#fs").onsubmit=async ev=>{ev.preventDefault();const b=$("#s-ok"),d=Object.fromEntries(new FormData(ev.target)),f=$("#s-f").files[0];
    const opts=d.options.split("\n").map(x=>x.trim()).filter(Boolean);if(opts.length<2)return toast("Ajoute au moins deux réponses");
    if(f&&f.size>20e6)return toast("Fichier trop lourd (20 Mo maximum)");
    const anc=s0.options||[],raz=ed&&nbv&&(opts.length<anc.length);
    if(raz&&!b.dataset.ok){b.dataset.ok=1;b.textContent="Confirmer : votes remis à zéro";return toast("Des réponses ont été retirées : les votes seront effacés",3500)}
    occupe(b,true);
    try{const row={question:d.question.trim(),options:opts,multiple:!!d.multiple,limite:d.limite},vieux=[];
      if(f){const ch=`sondages/${Date.now()}-${nomPropre(f.name)}`;await ok(sb.storage.from("club").upload(ch,f,{contentType:f.type||undefined}),"Fichier");row.fichier=ch;row.fichier_nom=f.name;if(s0.fichier)vieux.push(s0.fichier)}
      else if(d.retirer){row.fichier=null;row.fichier_nom=null;vieux.push(s0.fichier)}
      if(ed){await ok(sb.from("sondages").update(row).eq("id",s0.id),"Sondage");if(raz)await ok(sb.from("votes").delete().eq("sondage_id",s0.id),"Votes")}
      else await ok(sb.from("sondages").insert(row),"Sondage");
      if(vieux.filter(x=>x!==S.boutique?.guide).length)sb.storage.from("club").remove(vieux.filter(x=>x!==S.boutique?.guide));
      fermer();toast(ed?"Sondage modifié":"Sondage publié");recharger();
    }catch(e){occupe(b,false)}};
}
