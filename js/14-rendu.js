// ================= Thème clair / sombre =================
const LUNE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11z"/></svg>';
const SOLEIL='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4.2"/><path d="M12 2v2.2M12 19.8V22M4.2 4.2l1.6 1.6M18.2 18.2l1.6 1.6M2 12h2.2M19.8 12H22M4.2 19.8l1.6-1.6M18.2 5.8l1.6-1.6"/></svg>';
const sombre=()=>{const t=document.documentElement.dataset.theme;return t?t==="dark":matchMedia("(prefers-color-scheme: dark)").matches};
function majTheme(){
  const d=sombre();
  document.querySelectorAll("[data-theme-btn]").forEach(b=>{b.innerHTML=d?SOLEIL:LUNE;b.setAttribute("aria-label",d?"Passer en fond clair":"Passer en fond sombre");b.title=b.getAttribute("aria-label")});
  if(document.documentElement.dataset.theme)document.querySelectorAll('meta[name="theme-color"]').forEach(m=>m.content=d?"#0f0f0f":"#f2ece3");
}
function basculerTheme(){
  const t=sombre()?"light":"dark";document.documentElement.dataset.theme=t;
  try{localStorage.setItem("theme",t)}catch(e){}
  majTheme();
}
matchMedia("(prefers-color-scheme: dark)").addEventListener?.("change",majTheme);
majTheme();

// ================= Rendu général =================
function render(){
  $("#chargement").hidden=true;
  const co=!!S.moi;
  $("#login").hidden=co;$("#app").hidden=!co;$("#nav").hidden=!co;
  if(!co){$("#fab").hidden=true;renderLogin();return}
  const m=S.moi;
  $("#user").innerHTML=avatar(m.id);
  const bv=boutiqueVue(),ec=ENT.coachVue(),ea=ENT.athleteVue(),nb=4+bv+ec+ea;$("#nav").classList.toggle("n5",nb===5);$("#nav").classList.toggle("n6",nb===6);$("#nav").classList.toggle("n7",nb>=7);
  $('.nav [data-v="boutique"]').hidden=!bv;$('.nav [data-v="coach"]').hidden=!ec;$('.nav [data-v="entrainement"]').hidden=!ea;
  if((vue==="boutique"&&!bv)||(vue==="coach"&&!ec)||(vue==="entrainement"&&!ea))vue="agenda";
  for(const v of ["agenda","resultats","sondages","boutique","coach","entrainement","profil"])$("#v-"+v).hidden=v!==vue;
  document.querySelectorAll(".nav button").forEach(b=>b.setAttribute("aria-selected",b.dataset.v===vue));
  const actif=document.activeElement,garde=((vue==="coach"||vue==="entrainement")&&actif&&actif.matches("input,select,textarea")&&actif.closest("#coach,#entrainement"))||(vue==="profil"&&actif&&actif.closest("#profil form"))||(vue==="boutique"&&actif&&actif.matches("select,input")&&actif.closest(".ajout,.pour"));
  if(!garde)({agenda:renderAgenda,resultats:renderResultats,sondages:renderSondages,boutique:renderBoutique,coach:ENT.renderCoach,entrainement:ENT.renderAthlete,profil:renderProfil})[vue]();
  $("#partners").innerHTML=B("bloc.partenaires",renderPartenaires(),"Partenaires");
  $("#apercu-m").hidden=!vueMembre;
  // Mode édition : barre, classe sur <body>, libellés de la barre du bas et de l'en-tête
  $("#edition-m").hidden=!enEdition();document.body.classList.toggle("edition",enEdition());$("#btn-ed").hidden=!bureau();
  document.querySelectorAll(".nav [data-lb]").forEach(s=>{const k=s.dataset.lb;s.dataset.def??=s.textContent;s.innerHTML=T("nav."+k,s.dataset.def)});
  $("#brand-t").innerHTML=`<b>${T("entete.ligne1","L'Équipage Cycliste")}</b><span>${T("entete.ligne2","de Marsilly")}</span>`;
  if(!render.guide){render.guide=1;
    if(S.profils[me()]?.droit_image==null)setTimeout(()=>{if($("#sheet").hidden)demanderDroitImage()},400);
    else{let vu=null;try{vu=localStorage.getItem("guideVu")}catch(e){}if(!vu&&$("#sheet").hidden)setTimeout(guideApp,400)}}
  const fab=$("#fab");fab.hidden=!(vue==="agenda"||((vue==="sondages"||(vue==="boutique"&&S.boutique))&&bureau()));fab.textContent={agenda:"Évènement",sondages:"Sondage",boutique:"Article"}[vue]||"";
}
$("#t-up").onclick=()=>{tab="up";render()};$("#t-past").onclick=()=>{tab="past";render()};
$("#fab").onclick=()=>vue==="agenda"?formEvt():vue==="boutique"?formArticle():formSondage();
document.addEventListener("keydown",e=>{const ctx=JSON.parse($("#panel").dataset.ctx||"{}");
  if(!$("#sheet").hidden&&ctx.media&&/^Arrow(Left|Right)$/.test(e.key)&&!/INPUT|TEXTAREA/.test(e.target.tagName)){defilerMedia(e.key==="ArrowRight"?1:-1);return}
  if(e.key==="Escape"&&!$("#sheet").hidden&&!ctx.bloquant)fermer();if(e.key==="Enter"&&e.target.dataset?.note)formNote(e.target.dataset.note)});
document.addEventListener("input",e=>{const k=e.target.dataset?.rc;if(k&&RC){RC[k]=+e.target.value;if(RC.l+RC.r>90)RC[k]=90-RC[k==="l"?"r":k==="r"?"l":k];if(RC.t+RC.b>90)RC[k]=90-RC[k==="t"?"b":k==="b"?"t":k];RC.change=true;majRecadrage()}});
document.addEventListener("change",e=>{
  const t=e.target;
  if(t.id==="res-m"){membreRes=+t.value;return render()}
  if(t.id==="cb-m"||t.id==="cb-a"){pourMembre.m=+$("#cb-m").value;pourMembre.a=+$("#cb-a").value;$("#cb-t").innerHTML=optionsTaille(pourMembre.a,pourMembre.m);return}
  if(t.dataset?.fixsexe){return fixerSexe(+t.dataset.fixsexe,t.value||null)}
  if(t.dataset?.suivi){const [mid,ch]=t.dataset.suivi.split(":");return suivreCommande(+mid,ch,t.checked)}
  if(t.dataset?.doc&&t.files?.[0]){envoyerDoc(t.dataset.doc,t.files[0]);t.value=""}
  if(t.dataset?.upmedia&&t.files?.length){envoyerMedias(+t.dataset.upmedia,[...t.files]);t.value=""}
});
document.addEventListener("click",e=>{
  const t=e.target,c=s=>t.closest(s);
  if(c("[data-theme-btn]"))return basculerTheme();
  if(c("[data-close]"))return fermer();
  const nv=c("[data-v]");if(nv&&!c(".sheet")){vue=nv.dataset.v;fermer();render();scrollTo(0,0);return}
  const f=c("[data-f]");if(f){filtre=f.dataset.f;return render()}
  const an=c("[data-annee]");if(an){anneeRes=an.dataset.annee;return render()}
  const po=c("[data-portee]");if(po){porteeRes=po.dataset.portee;return render()}
  const ms=c("[data-modsondage]");if(ms)return formSondage(S.sondages.find(x=>x.id==ms.dataset.modsondage));
  if(c("[data-guide-app]"))return guideApp();
  const aj=c("[data-ajart]");if(aj)return ajouterAuPanier(+aj.dataset.ajart);
  const dl=c("[data-delligne]");if(dl)return retirerLigne(+dl.dataset.delligne);
  const dq=c("[data-qte]");if(dq){const [id,d]=dq.dataset.qte.split(":").map(Number);return changerQuantite(id,d)}
  const ma=c("[data-article]");if(ma)return formArticle(article(+ma.dataset.article));
  if(c("[data-reglages]"))return reglagesBoutique();
  if(c("[data-tuto-boutique]"))return tutoBoutique();
  const sq=c("[data-sexe-rapide]");if(sq)return voirMembre(+sq.dataset.sexeRapide);
  if(c("[data-gtailles]"))return guideTailles();
  const zm=c("[data-zoom]");if(zm){const [aid,i]=zm.dataset.zoom.split(":");return zoomArticle(aid==="da"?"da":+aid,+i)}
  const vx=c("[data-vphoto]");if(vx){const [k,act]=vx.dataset.vphoto.split(":");return majVignettes(+k,act)}
  if(c("[data-guidebq]"))return ouvrirFichier("club",S.boutique.guide,S.boutique.guide_nom);
  if(c("[data-pourmembre]"))return ajouterPourMembre();
  if(c("[data-recap]")){const v=texteRecap();(navigator.clipboard?.writeText(v)||Promise.reject()).then(()=>toast("Récap copié : colle-le dans ton mail au fournisseur",3500),()=>ouvrirPanel(`<div class="ph"><h3>Récap de la commande</h3><button class="x" data-close aria-label="Fermer">✕</button></div><textarea rows="14" readonly>${esc(v)}</textarea>`));return}
  const dr=c("[data-droit]");if(dr)return repondreDroit(dr.dataset.droit==="1");
  const df=c("[data-defiler]");if(df)return defilerMedia(+df.dataset.defiler);
  if(c("[data-toggle-bilan]")){try{localStorage.setItem("bilanMasque",bilanMasque()?"0":"1")}catch(e){}return render()}
  if(c("[data-mail-membres]")&&bureau())return ecrireMembres();
  if(c("[data-edition]")&&bureau()){edition=!edition;fermer();render();return toast(edition?"Mode édition : touche un texte pour le modifier":"Mode édition terminé")}
  if(c("[data-vue-membre]")&&bureauReel()){vueMembre=!vueMembre;edition=false;fermer();render();scrollTo(0,0);return toast(vueMembre?"Aperçu membre activé":"Retour au mode bureau")}
  if(c("[data-ajout-course]"))return formEvt({},{resultat:true});
  const ar=c("[data-archiver]");if(ar)return archiverSondage(+ar.dataset.archiver);
  const sp=c("[data-selp]");if(sp){const [eid,pid]=sp.dataset.selp.split(":").map(Number);S.selP[eid]=pid;return fiche(eid)}
  if(c("[data-partenaires]"))return gererPartenaires();
  const mp=c("[data-modpart]");if(mp)return formPartenaire(mp.dataset.modpart);
  if(c("[data-rc-auto]")&&RC){const a=bordsVides(RC.img);if(a){Object.assign(RC,a,{change:true});majRecadrage()}else toast("Aucun bord vide détecté");return}
  if(c("[data-rc-raz]")&&RC){Object.assign(RC,{l:0,r:0,t:0,b:0,change:true});return majRecadrage()}
  const dp=c("[data-delpart]");if(dp){if(!dp.dataset.ok){dp.dataset.ok=1;dp.textContent="Confirmer";return}return retirerPartenaire(+dp.dataset.delpart)}
  const cp=c("[data-copier]");if(cp){const v=cp.dataset.copier,lib=cp.dataset.lib;copier(v).then(()=>{toast(lib?lib+" copié":"Copié : "+v);if(lib){const t0=cp.textContent;cp.textContent="✓ Copié";cp.classList.add("fait");setTimeout(()=>{cp.textContent=t0;cp.classList.remove("fait")},1800)}},()=>toast(v,6000));return}
  const lk=c("[data-lien]");if(lk)return formLien(lk.dataset.lien);
  const no=c("[data-note]");if(no)return formNote(no.dataset.note);
  const ed=c("[data-edit]");if(ed)return formEvt(evt(ed.dataset.edit));
  const ge=c("[data-gerer]");if(ge)return gererParticipants(+ge.dataset.gerer);
  const en=c("[data-envoi]");if(en)return envoiMail(+en.dataset.envoi);
  const st=c("[data-set]");if(st){const [eid,mid,v]=st.dataset.set.split(":");return fixerParticipation(+eid,+mid,v)}
  const er=c("[data-editres]");if(er){const [eid,mid]=er.dataset.editres.split(":").map(Number);return formResultat(eid,mid)}
  const md=c("[data-media]");if(md){const [eid,id]=md.dataset.media.split(":").map(Number);return voirMedia(eid,id)}
  const dm=c("[data-dlmedia]");if(dm){const [eid,id]=dm.dataset.dlmedia.split(":").map(Number),x=S.medias[eid]?.find(y=>y.id===id);if(x)ouvrirFichier("medias",x.chemin,x.chemin.split("/").pop());return}
  const b=c("[data-rep]");if(b){const [id,val]=b.dataset.rep.split(":");return repondre(+id,val==="1")}
  const rs=c("[data-res]");if(rs)return ficheResultats(+rs.dataset.res);
  const dg=c("[data-dlgpx]");if(dg){const p=S.parcours.find(x=>x.id==dg.dataset.dlgpx);if(p)ouvrirFichier("club",p.gpx,p.gpx_nom||"parcours.gpx");return}
  const pj=c("[data-pj]");if(pj){const s=S.sondages.find(x=>x.id==pj.dataset.pj);if(s)ouvrirFichier("club",s.fichier);return}
  const ds=c("[data-delsondage]");if(ds){if(!ds.dataset.ok){ds.dataset.ok=1;ds.textContent="Confirmer la suppression";return}
    (async()=>{const s=S.sondages.find(x=>x.id==ds.dataset.delsondage);const {error}=await sb.from("sondages").delete().eq("id",s.id);if(error)return erreur(error,"Suppression");if(s.fichier&&s.fichier!==S.boutique?.guide)sb.storage.from("club").remove([s.fichier]);toast("Sondage supprimé");recharger()})();return}
  const vm=c("[data-voirmembre]");if(vm)return voirMembre(+vm.dataset.voirmembre);
  const dop=c("[data-doc-open]");if(dop){const d=Object.values(S.docs).flat().find(x=>x.id==dop.dataset.docOpen);if(d)ouvrirFichier("documents",d.chemin);return}
  const dd=c("[data-deldoc]");if(dd){if(!dd.dataset.ok){dd.dataset.ok=1;dd.textContent="Confirmer";return}return retirerDoc(+dd.dataset.deldoc)}
  const v=c("[data-vote]");if(v&&!v.disabled){const [sid,i]=v.dataset.vote.split(":").map(Number);return voter(sid,i)}
  const o=c("[data-open]");if(o&&(!c("a,button")||c("button[data-open]")))return fiche(+o.dataset.open);
});
document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&S.moi&&Date.now()-S.charge>30e3)recharger()});
