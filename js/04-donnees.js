// ================= Données =================
async function charger(){
  const B=bureau();
  if(Date.now()-S.charge>6*3600e3)S.urls={};
  const doux=q=>q.then(r=>r.error?null:r.data,()=>null),tx=chargerTextes();
  const [moiM,ann,ev,pa,re,md,so,st,vo,pr,dc,li,pc,pt,mb,nb,nm,bq,ar,co,cs,ini]=await Promise.all([
    ok(sb.from("membres").select("*").eq("id",me()).single(),"Profil"),
    ok(sb.rpc("annuaire"),"Membres"),
    ok(sb.from("evenements").select("*").order("date_debut"),"Évènements"),
    ok(sb.from("participations").select("evenement_id,membre_id,reponse"),"Participations"),
    ok(sb.from("resultats").select("*"),"Résultats"),
    ok(sb.from("medias").select("*").order("ajoute_le"),"Photos"),
    ok(sb.from("sondages").select("*").order("cree_le",{ascending:false}),"Sondages"),
    ok(sb.rpc("stats_sondages"),"Sondages"),
    ok(sb.from("votes").select("*"),"Votes"),
    ok(sb.from("profils").select("*"),"Profils"),
    ok(sb.from("documents").select("*").order("ajoute_le"),"Documents"),
    ok(sb.from("liens").select("*").order("ordre"),"Liens"),
    ok(sb.from("parcours").select("*").order("ordre"),"Parcours"),
    ok(sb.from("partenaires").select("*").order("ordre"),"Partenaires"),
    B?ok(sb.from("membres").select("*").order("prenom"),"Membres"):Promise.resolve([]),
    B?ok(sb.from("notes_bureau").select("*").order("maj_le",{ascending:false}),"Notes"):Promise.resolve([]),
    B?ok(sb.from("notes_membres").select("*"),"Notes"):Promise.resolve([]),
    doux(sb.from("boutique").select("*")),doux(sb.from("articles").select("*").order("ordre")),doux(sb.from("commandes").select("*").order("cree_le")),doux(sb.from("commandes_suivi").select("*")),doux(sb.rpc("initiales"))
  ]);
  S.ini={};(ini||[]).forEach(x=>S.ini[x.id]=x.ini);S.boutique=bq?.[0]||null;S.articles=ar||[];S.commandes=co||[];S.suivi={};(cs||[]).forEach(x=>S.suivi[x.membre_id]=x);
  if(moiM)S.moi={...S.moi,...moiM};S.membres=ann||[];S.evts=(ev||[]).filter(e=>e.date_debut);S.aDefinir=(ev||[]).filter(e=>!e.date_debut);S.complets=mb||[];S.sondages=so||[];S.liens=li||[];S.notes=nb||[];S.parcours=pc||[];S.partenaires=pt||[];
  S.notesM={};(nm||[]).forEach(n=>S.notesM[n.membre_id]=n);
  S.part={};(pa||[]).forEach(p=>(S.part[p.evenement_id]??={})[p.membre_id]=p.reponse);
  S.res={};(re||[]).forEach(r=>(S.res[r.evenement_id]??={})[r.membre_id]=r);
  S.medias={};(md||[]).forEach(m=>(S.medias[m.evenement_id]??=[]).push(m));
  S.stats={};(st||[]).forEach(s=>S.stats[s.sondage_id]=s);
  S.votes={};(vo||[]).forEach(v=>(S.votes[v.sondage_id]??={})[v.membre_id]=v.choix);
  S.profils={};(pr||[]).forEach(p=>S.profils[p.membre_id]=p);
  S.docs={};(dc||[]).forEach(d=>(S.docs[d.membre_id]??=[]).push(d));
  const moi=S.membres.find(m=>m.id===me());if(moi)S.moi.prenom=moi.prenom;
  await signer();await tx;
  try{await ENT.charger()}catch(e){console.error("Entraînement",e)}
  S.charge=Date.now();
}
// Liens temporaires pour afficher affiches, photos, vidéos et photos de profil
async function signer(){
  const lots=[["club",[...S.evts.map(e=>e.affiche),...S.partenaires.map(p=>p.logo),...(S.articles||[]).flatMap(photosArticle).filter(x=>!x.startsWith("img/")),...(S.boutique?.designs||[]),S.boutique?.guide].filter(Boolean)],["medias",Object.values(S.medias).flat().map(m=>m.chemin)],["avatars",[...S.membres.map(m=>m.photo),S.profils[me()]?.photo].filter(Boolean)]];
  for(const [b,l] of lots){
    const manque=[...new Set(l)].filter(p=>!S.urls[b+"/"+p]);if(!manque.length)continue;
    const {data,error}=await sb.storage.from(b).createSignedUrls(manque,86400);
    if(!error)(data||[]).forEach(d=>{if(d.signedUrl)S.urls[b+"/"+d.path]=d.signedUrl});
  }
}
async function recharger(){try{await charger()}catch(e){}render();rafraichirPanel()}
async function agir(local,appel,msg){
  if(local){local();render();rafraichirPanel()}
  const r=await appel();
  if(r?.error)erreur(r.error,"Enregistrement");else if(msg)toast(msg);
  await recharger();
  return !r?.error;
}
