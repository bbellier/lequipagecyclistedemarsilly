// ================= Guide des tailles : le PDF déposé par le bureau (Boutique › Réglages) =================
const guidePdf=()=>!!S.boutique?.guide;
function guideTailles(){if(!guidePdf())return toast("Pas encore de guide des tailles");ouvrirFichier("club",S.boutique.guide,S.boutique.guide_nom)}

// ================= Boutique =================
const boutiqueVue=()=>bureau()||!!S.boutique?.visible;
const ouverteB=()=>{const b=S.boutique||{};return !!(b.visible&&b.ouverte&&(!b.limite||jours(b.limite)>=0))};
const eur=n=>(+n||0).toLocaleString("fr-FR",{minimumFractionDigits:2,maximumFractionDigits:2})+" €";
const photosArticle=a=>(a.photos||[]).length?a.photos:a.photo?[a.photo]:[];
const urlPhoto=p=>p.startsWith("img/")?p:S.urls["club/"+p];
const article=id=>(S.articles||[]).find(a=>a.id===id);
const prixL=c=>(+article(c.article_id)?.prix||0)*c.quantite;
const totalDe=l=>l.reduce((t,c)=>t+prixL(c),0);
const resteDu=id=>{const su=S.suivi[id]||{},t=totalDe(lignesDe(id));return Math.max(0,Math.round((t-(su.paye?(su.paye_montant==null?t:+su.paye_montant):0))*100)/100)};
const lignesDe=id=>(S.commandes||[]).filter(c=>c.membre_id===id);
const libLigne=c=>`${c.quantite} × ${article(c.article_id)?.nom||"article retiré"}${c.taille?" ("+c.taille+")":""}`;
const rangTaille=t=>{const i=TAILLES.indexOf(t);return i<0?99:i};
const nomComplet=id=>{const n=S.profils[id]?.nom,p=S.membres.find(m=>m.id==id)?.prenom||S.complets.find(m=>m.id==id)?.prenom||"Ancien membre";return p+(n?" "+n:"")};
const tailleProfil=a=>{const p=S.profils[me()]||{};return a.taille==="maillot"?p.taille_maillot||"":a.taille==="cuissard"?p.taille_cuissard||"":""};
function carteArticle(a,ouv){
  const mes=lignesDe(me()).filter(c=>c.article_id===a.id),ph=photosArticle(a).map(urlPhoto).filter(Boolean);
  const opts=a.taille==="aucune"?[]:(a.tailles||[]),def=tailleProfil(a),liste=def&&!opts.includes(def)?[def,...opts]:opts;
  const nbPris=mes.reduce((t,c)=>t+c.quantite,0);
  return `<article class="card art${a.actif?"":" off"}${mes.length?" pris":""}">
    ${mes.length?`<span class="tic" aria-label="Dans ta commande : ${nbPris} pièce${nbPris>1?"s":""}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>${nbPris>1?`<b>${nbPris}</b>`:""}</span>`:""}
    <div class="art-k"><b>${mes.length?"Dans ta commande":"Article à commander"}</b>${mes.length?"":ouv&&a.actif?"<span>À toi de choisir</span>":""}</div>
    ${ph.length?`<div class="galerie" data-galerie="${a.id}">${ph.map((u,i)=>`<img src="${esc(u)}" alt="${esc(a.nom)}${ph.length>1?` (${i+1}/${ph.length})`:""}" loading="lazy" data-zoom="${a.id}:${i}">`).join("")}</div>
      ${ph.length>1?`<div class="points" data-points="${a.id}">${ph.map((_,i)=>`<i class="${i?"":"on"}"></i>`).join("")}</div>`:""}`:""}
    <div class="row"><h2>${esc(a.nom)}</h2>${a.prix!=null?`<span class="prix">${eur(a.prix)}</span>`:""}</div>
    ${a.actif?"":'<span class="pill" style="justify-self:start">Masqué aux membres</span>'}
    ${a.description?`<p class="desc">${esc(a.description)}</p>`:""}
    ${mes.length?`<div class="mes">${mes.map(c=>`<span class="tag y">${ouv?pas(c):`${c.quantite} ×`} ${c.taille?"Taille "+esc(c.taille):"Sans taille"}${ouv?`<button class="x-mini" data-delligne="${c.id}" aria-label="Tout retirer : ${esc(libLigne(c))}">✕</button>`:""}</span>`).join("")}</div>`:""}
    ${ouv&&a.actif?`<div class="ajout" data-art="${a.id}">
      ${opts.length?`<select data-at="taille" aria-label="Taille">${def?"":'<option value="">Taille…</option>'}${liste.map(t=>`<option${t===def?" selected":""}>${esc(t)}</option>`).join("")}</select>`:""}
      <select data-at="q" aria-label="Quantité">${[1,2,3,4,5].map(n=>`<option value="${n}">${n}</option>`).join("")}</select>
      <button class="btn pri small" data-ajart="${a.id}">Ajouter</button></div>
      ${a.taille==="maillot"||a.taille==="cuissard"?`<span class="hint">${def?`Taille ${a.taille} de ton profil : <b>${esc(def)}</b>`:`Taille ${a.taille} pas encore renseignée`} · <button class="lien-btn" data-v="profil">mes tailles</button>${guidePdf()?' · <button class="lien-btn" data-gtailles>guide des tailles</button>':""}</span>`:""}`:""}
    ${bureau()?`<button class="btn sec small" data-article="${a.id}" style="justify-self:start">✎ Modifier l'article</button>`:""}
  </article>`;
}
const designsVisibles=()=>{const b=S.boutique||{};return (b.designs||[]).length>0&&(b.designs_visible||bureau())};
function carteDesigns(){
  const b=S.boutique,ph=(b.designs||[]).map(p=>S.urls["club/"+p]).filter(Boolean);
  return `<article class="card da"><div class="da-t"><img src="img/logo-blanc.png" alt=""><div><span class="da-k">${esc(CLUB)}</span><h2>${esc(b.designs_titre||"Les tenues du club")}</h2></div></div>
    ${bureau()&&!b.designs_visible?'<span class="pill" style="justify-self:start">Masqué aux membres</span>':""}
    <div class="da-bar"></div>
    ${b.designs_texte?`<p>${esc(b.designs_texte)}</p>`:""}
    <div class="galerie" data-galerie="da">${ph.map((u,i)=>`<img src="${esc(u)}" alt="Design du club ${i+1}" loading="lazy" data-zoom="da:${i}">`).join("")}</div>
    ${ph.length>1?`<div class="points" data-points="da">${ph.map((_,i)=>`<i class="${i?"":"on"}"></i>`).join("")}</div>`:""}
  </article>`;
}
// RIB découpé en lignes à copier une par une (titulaire, IBAN, BIC, montant, référence)
function lireRib(t){
  const brut=(t||"").replace(/\u00a0/g," ");
  let iban="";for(const l of brut.split("\n")){const x=l.toUpperCase().replace(/IBAN|BIC.*$/g,"").replace(/[^A-Z0-9]/g,""),m=x.match(/[A-Z]{2}\d{2}[A-Z0-9]{11,30}/);if(m){iban=m[0].startsWith("FR")?m[0].slice(0,27):m[0];break}}
  const lb=brut.match(/BIC\s*(?:\/\s*SWIFT)?\s*[:：]?\s*([A-Z0-9]{8}(?:[A-Z0-9]{3})?)/i),bic=lb?lb[1].toUpperCase():((brut.split("\n").map(x=>x.trim().toUpperCase()).find(x=>/^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(x)))||"");
  const lt=brut.match(/titulaire\s*[:：]?\s*(.+)/i),tit=lt?lt[1].trim():(brut.split("\n").map(x=>x.trim()).find(x=>x&&!/iban|bic|^[A-Z]{2}\d{2}/i.test(x))||"");
  return {iban,bic,tit};
}
function blocRib(rib,montant,ref,dejaPaye){
  const r=lireRib(rib),m=(Math.round(montant*100)/100).toFixed(2).replace(".",",");
  const ligne=(lib,aff,val,cls="")=>`<div class="rib-l"><span class="rib-n">${lib}</span><span class="rib-v ${cls}">${esc(aff)}</span><button class="btn sec small" data-copier="${esc(val)}" data-lib="${lib}">Copier</button></div>`;
  if(!r.iban)return `<div class="rib"><code>${esc(rib)}</code><button class="btn sec small" data-copier="${esc(rib)}" data-lib="RIB">Copier</button></div>${ligne("Montant",eur(montant),m)}${ligne("Référence",ref,ref)}`;
  return `<div class="rib-tab">${r.tit?ligne("Titulaire",r.tit,r.tit):""}${ligne("IBAN",r.iban.replace(/(.{4})/g,"$1 ").trim(),r.iban,"mono")}${r.bic?ligne("BIC",r.bic,r.bic,"mono"):""}${ligne(dejaPaye?"Reste à payer":"Montant",eur(montant),m)}${ligne("Référence",ref,ref)}</div>
    <button class="btn sec small" style="justify-self:start" data-copier="${esc([r.tit&&"Titulaire : "+r.tit,"IBAN : "+r.iban.replace(/(.{4})/g,"$1 ").trim(),r.bic&&"BIC : "+r.bic].filter(Boolean).join("\n"))}" data-lib="RIB complet">Copier tout le RIB</button>`;
}
function copier(v){
  if(navigator.clipboard&&isSecureContext)return navigator.clipboard.writeText(v);
  return new Promise((ok,ko)=>{const t=document.createElement("textarea");t.value=v;t.setAttribute("readonly","");t.style.cssText="position:fixed;opacity:0;top:0";document.body.appendChild(t);t.select();t.setSelectionRange(0,v.length);
    let r=false;try{r=document.execCommand("copy")}catch(e){}t.remove();r?ok():ko()});
}
const B0=()=>bureau();
function carteMaCommande(ouv){
  const l=lignesDe(me()),b=S.boutique||{},su=S.suivi[me()]||{},tot=totalDe(l),p=S.profils[me()]||{},du=resteDu(me());
  const ref=`TENUE ${(p.nom||"").toUpperCase()} ${S.moi.prenom||""}`.replace(/\s+/g," ").trim();
  const iban=(b.rib||"").replace(/\s/g,"").match(/[A-Z]{2}\d{2}[A-Z0-9]{11,30}/)?.[0];
  const sansSexe=l.length&&!p.sexe;
  return `<article class="card"><div class="row"><h2>${T("boutique.macommande.titre","Ma commande")}</h2>${l.length?`<span class="pill">${su.remis?"Remise ✓":su.paye&&du>0?"Reste "+eur(du):su.paye?"Payée ✓":"À payer"}</span>`:""}</div>
    ${l.length?`<ul class="lignes">${l.map(c=>`<li><span>${ouv?`${pas(c)} ${esc(article(c.article_id)?.nom||"article retiré")}${c.taille?" ("+esc(c.taille)+")":""}`:esc(libLigne(c))}</span><b>${eur(prixL(c))}</b></li>`).join("")}<li class="tot"><span>Total</span><b>${eur(tot)}</b></li></ul>`
      :`<span class="hint">${ouv?"Rien pour l'instant : choisis tes articles ci-dessous.":"Tu n'as rien commandé."}</span>`}
    ${sansSexe?`<div class="attente" style="border-color:var(--red);color:var(--ink)">Indique ton sexe (coupe homme ou femme) dans ton <button class="lien-btn" data-v="profil">profil</button> : le club en a besoin pour commander la bonne coupe.</div>`:""}
    ${l.length&&du>0&&b.rib&&!b.rib_visible?`<div class="attente">${B0()?"RIB caché aux membres : coche « Afficher le RIB » dans Réglages quand les paniers sont validés.":"Le RIB et le montant à payer s'afficheront ici quand le bureau aura validé les paniers."}</div>`:""}
    ${l.length&&du>0&&b.rib&&b.rib_visible?`<div class="paiement"><h3>Paiement par virement</h3>
      ${blocRib(b.rib,du,ref,su.paye)}
      <span class="hint">${T("boutique.rib.alerte","Le RIB du club n'est donné que dans l'app : ignore tout autre RIB reçu par mail ou message.")}</span></div>`:""}
  </article>`;
}
function recapCommande(){
  const ag={};(S.commandes||[]).forEach(c=>{const sx=S.profils[c.membre_id]?.sexe||"",k=c.article_id+"|"+sx+"|"+c.taille;(ag[k]??={a:article(c.article_id),sx,t:c.taille,q:0}).q+=c.quantite});
  const rs=x=>({H:0,F:1}[x]??2);
  const lignes=Object.values(ag).sort((x,y)=>(x.a?.ordre??0)-(y.a?.ordre??0)||String(x.a?.nom).localeCompare(String(y.a?.nom))||rs(x.sx)-rs(y.sx)||rangTaille(x.t)-rangTaille(y.t));
  const ids=[...new Set((S.commandes||[]).map(c=>c.membre_id))].sort((a,b)=>nomComplet(a).localeCompare(nomComplet(b)));
  return {lignes,ids};
}
function carteBilanCommande(){
  const {lignes,ids}=recapCommande(),tot=totalDe(S.commandes||[]),pieces=(S.commandes||[]).reduce((t,c)=>t+c.quantite,0);
  const paye=ids.reduce((t,i)=>t+totalDe(lignesDe(i))-resteDu(i),0),remis=ids.filter(i=>S.suivi[i]?.remis).length;
  const t=(v,l,c="")=>`<div class="tile ${c}"><b>${v}</b><span>${l}</span></div>`;
  return `<article class="card"><div class="row"><h2>${T("boutique.bilan.titre","Bilan de la commande")}</h2><span class="role">bureau</span></div>
    <div class="tiles t4">${t(ids.length,"membres")+t(pieces,"pièces")+t(eur(tot),"à encaisser")+t(eur(paye),"déjà payé",paye<tot?"acc":"")}</div>
    ${lignes.length?`<span class="sect">À commander</span><div class="tw"><table class="acmd"><thead><tr><th>Article</th><th>Sexe</th><th>Taille</th><th>Qté</th><th>Tot. sexe</th><th>Tot. article</th></tr></thead><tbody>${tableauACommander(lignes)}</tbody></table></div>
    ${lignes.some(x=>!x.sx)?`<span class="hint">« ? » : sexe non renseigné pour ${[...new Set((S.commandes||[]).filter(c=>!S.profils[c.membre_id]?.sexe).map(c=>c.membre_id))].map(i=>`<button class="lien-btn" data-sexe-rapide="${i}">${esc(prenom(i))}</button>`).join(", ")} : touche un nom pour le renseigner.</span>`:""}
    <button class="btn pri" data-recap>Copier le récap pour le fournisseur</button>`:'<span class="hint">Aucune commande pour l\'instant.</span>'}
    ${formPourMembre()}
    ${lignes.length?`
    <span class="sect">Par membre · ${ids.filter(i=>S.suivi[i]?.paye).length}/${ids.length} payés · ${remis}/${ids.length} remis</span>
    <div class="recap-m">${ids.map(i=>{const su=S.suivi[i]||{},l=lignesDe(i),reste=resteDu(i),nb=l.reduce((t,c)=>t+c.quantite,0);
      return `<details class="rm"${recapOuverts.has(i)?" open":""} data-rm="${i}"><summary>
          <span class="rm-n"><b>${esc(nomComplet(i))}</b><small>${SEXE[S.profils[i]?.sexe]||'<span class="status warn">sexe ?</span>'} · ${nb} pièce${nb>1?"s":""}</small></span>
          <span class="rm-t">${eur(totalDe(l))}</span>
          <span class="rm-s">${su.remis?'<i class="ok">Remis</i>':su.paye&&reste>0?`<i class="warn">+${eur(reste)}</i>`:su.paye?'<i class="ok">Payé</i>':'<i>À payer</i>'}</span></summary>
        <ul class="rm-l">${l.map(c=>`<li><span class="rm-a">${esc(article(c.article_id)?.nom||"article retiré")}${c.taille?`<em>${esc(c.taille)}</em>`:""}</span>${pas(c)}<span class="rm-p">${eur(prixL(c))}</span><button class="x-mini" data-delligne="${c.id}" aria-label="Tout retirer : ${esc(libLigne(c))}">✕</button></li>`).join("")}</ul>
        <div class="rm-b"><label class="interr"><input type="checkbox" data-suivi="${i}:paye"${su.paye?" checked":""}><span>Payé</span></label><label class="interr"><input type="checkbox" data-suivi="${i}:remis"${su.remis?" checked":""}><span>Remis</span></label></div>
      </details>`}).join("")}</div>`
      :""}
  </article>`;
}
const taillesPour=(aid,mid)=>{const a=article(aid);if(!a||a.taille==="aucune")return {opts:[],def:""};const p=S.profils[mid]||{},def=a.taille==="maillot"?p.taille_maillot||"":a.taille==="cuissard"?p.taille_cuissard||"":"";return {opts:def&&!(a.tailles||[]).includes(def)?[def,...a.tailles]:(a.tailles||[]),def}};
function optionsTaille(aid,mid){const {opts,def}=taillesPour(aid,mid);return opts.length?(def?"":'<option value="">Taille…</option>')+opts.map(t=>`<option${t===def?" selected":""}>${esc(t)}</option>`).join(""):'<option value="">sans taille</option>'}
function formPourMembre(){
  const ms=S.complets.filter(x=>x.actif).sort((a,b)=>nomComplet(a.id).localeCompare(nomComplet(b.id))),arts=(S.articles||[]);if(!arts.length)return "";
  const m0=pourMembre.m&&ms.some(x=>x.id===pourMembre.m)?pourMembre.m:ms[0]?.id,a0=pourMembre.a&&article(pourMembre.a)?pourMembre.a:arts[0].id;
  return `<div class="pour" id="pour"><span class="sect">Commander pour un membre</span>
    <span class="hint">Pour un membre sans e-mail ou qui commande de vive voix. Marche aussi quand les commandes sont fermées.</span>
    <div class="grid2"><label for="cb-m">Membre<select id="cb-m">${ms.map(x=>`<option value="${x.id}"${x.id===m0?" selected":""}>${esc(nomComplet(x.id))}${x.user_id?"":x.email?" · jamais connecté":" · sans e-mail"}</option>`).join("")}</select></label>
      <label for="cb-a">Article<select id="cb-a">${arts.map(a=>`<option value="${a.id}"${a.id===a0?" selected":""}>${esc(a.nom)}</option>`).join("")}</select></label></div>
    <div class="ajout"><select id="cb-t" aria-label="Taille">${optionsTaille(a0,m0)}</select><select id="cb-q" aria-label="Quantité">${[1,2,3,4,5].map(n=>`<option value="${n}">${n}</option>`).join("")}</select><button class="btn pri small" data-pourmembre>Ajouter</button></div></div>`;
}
const pourMembre={};
function ajouterPourMembre(){
  const mid=+$("#cb-m").value,aid=+$("#cb-a").value,t=$("#cb-t").value,q=+$("#cb-q").value||1,a=article(aid);
  if(a&&a.taille!=="aucune"&&(a.tailles||[]).length&&!t)return toast("Choisis une taille");
  pourMembre.m=mid;pourMembre.a=aid;
  const ex=lignesDe(mid).find(c=>c.article_id===aid&&c.taille===t),row={membre_id:mid,article_id:aid,taille:t,quantite:Math.min(20,(ex?.quantite||0)+q)};
  agir(()=>{if(ex)ex.quantite=row.quantite;else S.commandes.push({...row,id:-Date.now()})},()=>sb.from("commandes").upsert(row,{onConflict:"membre_id,article_id,taille"}),`Ajouté pour ${prenom(mid)}`);
}
const recapOuverts=new Set();
document.addEventListener("toggle",e=>{const d=e.target;if(d.dataset?.rm)d.open?recapOuverts.add(+d.dataset.rm):recapOuverts.delete(+d.dataset.rm)},true);
const SEXE={H:"Homme",F:"Femme"};
// Regroupe les lignes : article › sexe › taille, avec sous-totaux par sexe et par article (cellules fusionnées)
function groupesACommander(lignes){
  const G=[];for(const x of lignes){let g=G.find(y=>y.a===x.a);if(!g)G.push(g={a:x.a,sx:[],q:0});let h=g.sx.find(y=>y.sx===x.sx);if(!h)g.sx.push(h={sx:x.sx,l:[],q:0});h.l.push(x);h.q+=x.q;g.q+=x.q}
  return G;
}
function tableauACommander(lignes){
  return groupesACommander(lignes).map(g=>{const n=g.sx.reduce((t,h)=>t+h.l.length,0);let premier=true;
    return g.sx.map(h=>h.l.map((x,k)=>{const r=`<tr class="${premier?"g1":""}">${premier?`<td rowspan="${n}" class="ga">${esc(g.a?.nom||"article retiré")}</td>`:""}${k===0?`<td rowspan="${h.l.length}">${h.sx?SEXE[h.sx]:'<span class="status warn">?</span>'}</td>`:""}<td class="tl">${esc(x.t||"–")}</td><td class="q">${x.q}</td>${k===0?`<td rowspan="${h.l.length}" class="st">${h.q}</td>`:""}${premier?`<td rowspan="${n}" class="sa">${g.q}</td>`:""}</tr>`;premier=false;return r}).join("")).join("")}).join("");
}
async function fixerSexe(mid,sx){
  const {error}=await sb.rpc("fixer_sexe",{p_membre:mid,p_sexe:sx});
  if(error)return erreur(error,/function|fixer_sexe/i.test(error.message)?"Lance la mise à jour v14 dans Supabase":"Sexe");
  (S.profils[mid]??={membre_id:mid}).sexe=sx;toast(`${prenom(mid)} : ${SEXE[sx]||"non renseigné"}`);render();
}
function texteRecap(){
  const {lignes,ids}=recapCommande(),b=S.boutique||{};
  return [`${b.titre||"Commande"} · ${CLUB}`,"",...groupesACommander(lignes).flatMap(g=>[`${g.a?.nom||"?"} : ${g.q} au total`,...g.sx.flatMap(h=>[`  ${SEXE[h.sx]||"Sexe ?"} : ${h.q}`,...h.l.map(x=>`    ${x.t?"taille "+x.t:"sans taille"} : ${x.q}`)]),""]),"",`Total : ${(S.commandes||[]).reduce((t,c)=>t+c.quantite,0)} pièces`,"","Détail par membre :",...ids.map(i=>`${nomComplet(i)} (${SEXE[S.profils[i]?.sexe]||"sexe ?"}) : ${lignesDe(i).map(libLigne).join(", ")}`)].join("\n");
}
// Étapes d'une commande ; l'étape en cours se déduit des réglages et du suivi du membre
function etapeBoutique(){
  const b=S.boutique||{},l=lignesDe(me()),su=S.suivi[me()]||{};
  if(su.remis)return 7;if(su.paye&&resteDu(me())<=0)return 6;if(b.rib_visible&&l.length)return 4;if(ouverteB())return 1;if(l.length)return 2;return 1;
}
function tutoBoutique(){
  const e=etapeBoutique(),b=S.boutique||{};
  const E=[["Choisis tes articles","Dans chaque fiche, vérifie la taille (reprise de ton profil, guide des tailles si besoin) et la quantité, puis « Ajouter ». Un gros ✓ rouge apparaît sur l'article. Tu peux modifier avec − / + jusqu'à la date limite"+(b.limite?` (${fmt(b.limite,{day:"numeric",month:"long"})})`:"")+"."],
    ["Attends que tout le monde ait choisi","Les commandes se ferment à la date limite. Rien à payer pour l'instant."],
    ["Le club valide les paniers","Le bureau vérifie les commandes de chacun avant de les payer au fournisseur."],
    ["Regarde ton total","Dans « Ma commande », en haut de la boutique : le détail et le montant à payer."],
    ["Copie le RIB","Le RIB du club apparaît sous ta commande quand le bureau ouvre les paiements. Chaque ligne a son bouton Copier : IBAN, montant, référence."],
    ["Paie le club par virement","Indique bien la référence « TENUE NOM Prénom ». Le bureau coche « payé » à réception. N'utilise jamais un RIB reçu ailleurs que dans l'app."],
    ["Attends tes tenues","Le club passe la commande, puis te remet tes articles à une sortie ou à l'AG."]];
  const msg={1:"Tu en es là : choisis tes articles.",2:"Ta commande est enregistrée : attends la validation du club.",4:"Paniers validés : regarde ton total et paie le club.",6:"Paiement reçu : il n'y a plus qu'à attendre tes tenues.",7:"Tes tenues t'ont été remises. Bonne route !"}[e];
  ouvrirPanel(`<div class="ph"><h3>Comment préparer ma commande</h3><button class="x" data-close aria-label="Fermer">✕</button></div>
    <ol class="etapes">${E.map(([t,d],i)=>{const n=i+1,cl=n<e||(e===7)?"fait":n===e||(e===4&&n===5)||(e===2&&n===3)?"ici":"";return `<li class="${cl}"><b>${t}</b><span>${d}</span>${n===e&&msg?`<span class="ici-m">${msg}</span>`:""}</li>`}).join("")}</ol>
    <button class="btn pri" data-close>J'ai compris</button>`);
}
function renderBoutique(){
  const b=S.boutique,ouv=ouverteB(),B=bureau();
  if(!b){$("#boutique").innerHTML=`<div class="empty"><b>Boutique pas encore installée</b>${B?"Lance la mise à jour v8 dans Supabase (SQL Editor) pour l'activer.":"Reviens bientôt."}</div>`;return}
  const arts=(S.articles||[]).filter(a=>B||a.actif);
  $("#boutique").innerHTML=`<article class="card"><div class="row"><h2>${esc(b.titre||"Boutique du club")}</h2>${B?'<button class="btn sec small" data-reglages>Réglages</button>':""}</div>
      <div class="extras"><span class="pill">${ouv?(b.limite?`Commandes ouvertes jusqu'au ${fmt(b.limite,{day:"numeric",month:"long"})}`:"Commandes ouvertes"):"Commandes fermées"}</span>${B&&!b.visible?'<span class="pill">Onglet caché aux membres</span>':""}</div>
      <button class="tuto-btn" data-tuto-boutique><span class="q">?</span><span><b>Comment préparer ma commande</b><small>Les étapes, du choix des articles à la réception</small></span></button>
      ${b.infos?`<p class="desc">${esc(b.infos)}</p>`:""}
      ${guidePdf()?`<button class="pj" data-gtailles><span class="ic">PDF</span><span class="nm"><small>Avant de choisir</small><b>Guide des tailles</b></span><span class="go">Ouvrir</span></button>`:bureau()?'<span class="hint">Pas encore de guide des tailles : ajoute le PDF dans <button class="lien-btn" data-reglages>Réglages</button>.</span>':""}</article>
    ${designsVisibles()?carteDesigns():""}
    ${carteMaCommande(ouv)}
    ${arts.map(a=>carteArticle(a,ouv)).join("")||`<div class="empty"><b>Aucun article</b>${B?"Ajoute le premier avec le bouton « Article ».":"Le bureau n'a pas encore mis d'articles en ligne."}</div>`}
    ${B?carteBilanCommande():""}`;
}
function zoomArticle(aid,i){
  const a=aid==="da"?{nom:S.boutique?.designs_titre||"Les tenues du club"}:article(aid),ph=(aid==="da"?(S.boutique?.designs||[]):photosArticle(a)).map(urlPhoto).filter(Boolean);if(!ph.length)return;
  ouvrirPanel(`<div class="ph"><h3>${esc(a.nom)}</h3><button class="x" data-close aria-label="Fermer">✕</button></div><div class="photos-grandes">${ph.map((u,k)=>`<img src="${esc(u)}" alt="${esc(a.nom)} ${k+1}" id="zp-${k}">`).join("")}</div>`);
  setTimeout(()=>{const el=$("#zp-"+i);if(el&&i)el.scrollIntoView({block:"start"})},50);
}
// Points sous la galerie : suivent la photo affichée
document.addEventListener("scroll",e=>{const g=e.target;if(!g.dataset?.galerie)return;const n=Math.round(g.scrollLeft/(g.clientWidth+8)),pts=document.querySelector(`[data-points="${g.dataset.galerie}"]`);if(pts)[...pts.children].forEach((p,k)=>p.classList.toggle("on",k===n))},true);
function ajouterAuPanier(aid){
  const box=document.querySelector(`.ajout[data-art="${aid}"]`),a=article(aid);if(!box||!a)return;
  const t=box.querySelector('[data-at="taille"]')?.value??"",q=+box.querySelector('[data-at="q"]').value||1;
  if(a.taille!=="aucune"&&(a.tailles||[]).length&&!t)return toast("Choisis une taille");
  const ex=lignesDe(me()).find(c=>c.article_id===aid&&c.taille===t),row={membre_id:me(),article_id:aid,taille:t,quantite:Math.min(20,(ex?.quantite||0)+q)};
  agir(()=>{if(ex)ex.quantite=row.quantite;else S.commandes.push({...row,id:-Date.now()})},()=>sb.from("commandes").upsert(row,{onConflict:"membre_id,article_id,taille"}),"Ajouté à ta commande");
}
const pas=c=>`<span class="pas"><button type="button" data-qte="${c.id}:-1" aria-label="${c.quantite>1?"Une de moins":"Retirer"}">−</button><b>${c.quantite}</b><button type="button" data-qte="${c.id}:1" aria-label="Une de plus"${c.quantite>=20?" disabled":""}>+</button></span>`;
function changerQuantite(id,d){
  const l=S.commandes.find(x=>x.id===id);if(!l)return;const q=l.quantite+d;
  if(q<=0)return retirerLigne(id);if(q>20)return;
  agir(()=>{l.quantite=q},()=>sb.from("commandes").update({quantite:q}).eq("id",id),d<0?"Une pièce en moins":"Une pièce en plus");
}
function retirerLigne(id){agir(()=>{S.commandes=S.commandes.filter(c=>c.id!==id)},()=>sb.from("commandes").delete().eq("id",id),"Retiré de ta commande")}
function suivreCommande(mid,champ,val){const row={membre_id:mid,paye:false,remis:false,...S.suivi[mid],[champ]:val};if(champ==="paye")row.paye_montant=val?totalDe(lignesDe(mid)):null;agir(()=>{S.suivi[mid]=row},()=>sb.from("commandes_suivi").upsert(row))}
function reglagesBoutique(){
  const b=S.boutique||{};
  ouvrirPanel(`<form id="fbq"><div class="ph"><h3>Réglages de la boutique</h3><button type="button" class="x" data-close aria-label="Fermer">✕</button></div>
    <label class="check" for="bq-v"><input id="bq-v" type="checkbox" name="visible"${b.visible?" checked":""}> Onglet Boutique visible par les membres</label>
    <label class="check" for="bq-o"><input id="bq-o" type="checkbox" name="ouverte"${b.ouverte?" checked":""}> Commandes ouvertes</label>
    <label class="check" for="bq-rv"><input id="bq-rv" type="checkbox" name="rib_visible"${b.rib_visible?" checked":""}> Afficher le RIB aux membres (paniers validés, paiements ouverts)</label>
    <div class="grid2"><label for="bq-t">Titre<input id="bq-t" name="titre" value="${esc(b.titre)}" placeholder="Commande tenues 2027"></label><label for="bq-l">Date limite<input id="bq-l" type="date" name="limite" value="${b.limite||""}"></label></div>
    <label for="bq-i">Infos pour les membres<textarea id="bq-i" name="infos" rows="3" placeholder="Fournisseur, délai de livraison, remise prévue à l'AG…">${esc(b.infos)}</textarea></label>
    <label for="bq-r">RIB du club<textarea id="bq-r" name="rib" rows="3" placeholder="Titulaire : L'Équipage Cycliste de Marsilly&#10;IBAN : FR76 …&#10;BIC : …">${esc(b.rib)}</textarea></label>
    <span class="sect" style="padding:0">Encadré « designs du club »</span>
    <label class="check" for="bq-dv"><input id="bq-dv" type="checkbox" name="designs_visible"${b.designs_visible?" checked":""}> Afficher l'encadré aux membres</label>
    <label for="bq-dt">Titre de l'encadré<input id="bq-dt" name="designs_titre" value="${esc(b.designs_titre)}" placeholder="Les tenues du club"></label>
    <label for="bq-dx">Texte (facultatif)<textarea id="bq-dx" name="designs_texte" rows="2" placeholder="Maquettes validées par le bureau, couleurs définitives…">${esc(b.designs_texte)}</textarea></label>
    <div class="vignettes" id="vign"></div>
    <label for="bq-d">Ajouter des visuels<input id="bq-d" type="file" accept="image/*" multiple></label>
    <span class="hint">★ = visuel affiché en premier · ✕ = retirer. Le bureau voit l'encadré même masqué.</span>
    <label for="bq-g">${b.guide?`Remplacer le guide des tailles (actuel : ${esc(b.guide_nom||"PDF")})`:"Guide des tailles (PDF)"}<input id="bq-g" type="file" accept="application/pdf,image/*"></label>
    ${b.guide?`<label class="check" for="bq-gx"><input id="bq-gx" type="checkbox" name="retirer_guide"> Retirer le guide actuel</label>`:""}
    <span class="hint">Une ligne par info (Titulaire : …, IBAN : …, BIC : …) : chaque ligne aura son bouton Copier. Le RIB n'est affiché qu'aux membres connectés qui ont une commande à payer ; il n'est jamais dans le code public du site.</span>
    <div class="row"><button type="button" class="btn del" id="bq-raz">Vider les commandes</button><span style="display:flex;gap:8px"><button type="button" class="btn sec" data-close>Annuler</button><button class="btn pri" id="bq-ok">Enregistrer</button></span></div></form>`);
  VG={ordre:(b.designs||[]).map(p=>({p,off:false}))};majVignettes();
  $("#bq-d").onchange=e=>{for(const f of e.target.files)if(f.type.startsWith("image/"))VG.ordre.push({f,u:URL.createObjectURL(f),off:false});e.target.value="";majVignettes()};
  const raz=$("#bq-raz");raz.onclick=async()=>{if(!raz.dataset.ok){raz.dataset.ok=1;raz.textContent="Confirmer : tout effacer";return toast("Efface toutes les commandes et le suivi payé/remis (nouvelle campagne)",3500)}
    occupe(raz,true);const a=await sb.from("commandes").delete().gt("id",0),c=await sb.from("commandes_suivi").delete().gt("membre_id",0);
    if(a.error||c.error)return erreur(a.error||c.error,"Remise à zéro");fermer();toast("Commandes vidées");recharger()};
  $("#fbq").onsubmit=async ev=>{ev.preventDefault();const d=Object.fromEntries(new FormData(ev.target)),btn=$("#bq-ok");occupe(btn,true);
    const row={visible:!!d.visible,ouverte:!!d.ouverte,titre:nul(d.titre.trim()),limite:nul(d.limite),infos:nul(d.infos.trim()),rib:nul(d.rib.trim()),designs_visible:!!d.designs_visible,rib_visible:!!d.rib_visible,designs_titre:nul(d.designs_titre.trim()),designs_texte:nul(d.designs_texte.trim())},g=$("#bq-g").files[0];
    try{const liste=[];for(const x of VG.ordre){if(x.off)continue;if(x.p){liste.push(x.p);continue}
        const im=await compresser(x.f,2000),ch=`boutique/design-${Date.now()}-${liste.length}-${nomPropre(im.name)}`;await ok(sb.storage.from("club").upload(ch,im,{contentType:im.type||undefined}),"Visuel");liste.push(ch)}
      row.designs=liste;var retires=(b.designs||[]).filter(x=>!liste.includes(x))}catch(e){return occupe(btn,false)}
    if(g){const ch=`boutique/guide-${Date.now()}-${nomPropre(g.name)}`,up=await sb.storage.from("club").upload(ch,g,{contentType:g.type||undefined});if(up.error){occupe(btn,false);return erreur(up.error,"Guide")}row.guide=ch;row.guide_nom=g.name}
    else if(d.retirer_guide){row.guide=null;row.guide_nom=null}
    const {error}=await sb.from("boutique").update(row).eq("id",1);occupe(btn,false);if(error)return erreur(error,"Boutique");if(retires?.length)sb.storage.from("club").remove(retires);if(row.guide!==undefined&&b.guide&&row.guide!==b.guide&&!S.sondages.some(x=>x.fichier===b.guide))sb.storage.from("club").remove([b.guide]);fermer();toast("Boutique enregistrée");recharger()};
}
let VG={ordre:[]};
function majVignettes(k,act){
  if(k!==undefined){const x=VG.ordre[k];if(!x)return;if(act==="x")x.off=!x.off;if(act==="1"){VG.ordre.splice(k,1);VG.ordre.unshift(x)}}
  const z=$("#vign");if(!z)return;
  z.innerHTML=VG.ordre.map((x,i)=>`<div class="vignette${x.off?" off":""}"><img src="${esc(x.u||urlPhoto(x.p)||"")}" alt=""><button type="button" class="v-1${i===0?" on":""}" data-vphoto="${i}:1" aria-label="Mettre en premier">★</button><button type="button" class="v-x" data-vphoto="${i}:x" aria-label="${x.off?"Garder":"Retirer"}">${x.off?"↺":"✕"}</button></div>`).join("")||'<span class="hint">Aucune photo.</span>';
}
function formArticle(a={}){
  const ed=!!a.id,nb=ed?S.commandes.filter(c=>c.article_id===a.id).length:0;
  ouvrirPanel(`<form id="fa"><div class="ph"><h3>${ed?"Modifier l'article":"Nouvel article"}</h3><button type="button" class="x" data-close aria-label="Fermer">✕</button></div>
    <label for="a-n">Nom<input id="a-n" name="nom" required maxlength="80" value="${esc(a.nom)}" placeholder="Maillot manches courtes"></label>
    <div class="grid2"><label for="a-p">Prix (€)<input id="a-p" name="prix" type="number" step="0.01" min="0" value="${a.prix??""}"></label>
      <label for="a-t">Taille<select id="a-t" name="taille">${[["maillot","Taille maillot du profil"],["cuissard","Taille cuissard du profil"],["libre","Tailles libres"],["aucune","Sans taille"]].map(([v,l])=>`<option value="${v}"${(a.taille||"maillot")===v?" selected":""}>${l}</option>`).join("")}</select></label></div>
    <label for="a-ts">Tailles proposées (séparées par des virgules)<input id="a-ts" name="tailles" value="${esc((a.tailles||TAILLES.filter(Boolean).slice(0,6)).join(", "))}"></label>
    <label for="a-d">Description<textarea id="a-d" name="description" rows="3" placeholder="Coupe, tissu, guide des tailles…">${esc(a.description)}</textarea></label>
    <span class="sect" style="padding:0">Photos</span><div class="vignettes" id="vign"></div>
    <div class="grid2"><label for="a-f">Ajouter des photos<input id="a-f" type="file" accept="image/*" multiple></label><label for="a-o">Ordre d'affichage<input id="a-o" name="ordre" type="number" value="${a.ordre??(S.articles||[]).length+1}"></label></div>
    <span class="hint">★ = photo affichée en premier · ✕ = retirer. Plusieurs photos possibles (face, dos, détail…).</span>
    <label class="check" for="a-a"><input id="a-a" type="checkbox" name="actif"${a.actif===false?"":" checked"}> Visible par les membres</label>
    <div class="row">${ed?`<button type="button" class="btn del" id="a-del">Supprimer</button>`:"<span></span>"}<span style="display:flex;gap:8px"><button type="button" class="btn sec" data-close>Annuler</button><button class="btn pri" id="a-ok">Enregistrer</button></span></div></form>`);
  VG={ordre:photosArticle(a).map(p=>({p,off:false}))};majVignettes();
  $("#a-f").onchange=e=>{for(const f of e.target.files)if(f.type.startsWith("image/"))VG.ordre.push({f,u:URL.createObjectURL(f),off:false});e.target.value="";majVignettes()};
  const del=$("#a-del");if(del)del.onclick=async()=>{if(!del.dataset.ok){del.dataset.ok=1;del.textContent="Confirmer";if(nb)toast(`Supprime aussi ${nb} ligne${nb>1?"s":""} de commande`,3500);return}
    const {error}=await sb.from("articles").delete().eq("id",a.id);if(error)return erreur(error,"Suppression");const vieilles=photosArticle(a).filter(x=>!x.startsWith("img/"));if(vieilles.length)sb.storage.from("club").remove(vieilles);fermer();toast("Article supprimé");recharger()};
  $("#fa").onsubmit=async ev=>{ev.preventDefault();const d=Object.fromEntries(new FormData(ev.target)),btn=$("#a-ok");occupe(btn,true);
    try{const row={nom:d.nom.trim(),prix:d.prix===""?null:+d.prix,taille:d.taille,tailles:d.tailles.split(/[,;\n]/).map(x=>x.trim()).filter(Boolean),description:nul(d.description.trim()),ordre:parseInt(d.ordre,10)||0,actif:!!d.actif};
      const liste=[];for(const x of VG.ordre){if(x.off)continue;if(x.p){liste.push(x.p);continue}
        const g=await compresser(x.f,1400),ch=`boutique/${Date.now()}-${liste.length}-${nomPropre(g.name)}`;await ok(sb.storage.from("club").upload(ch,g,{contentType:g.type||undefined}),"Photo");liste.push(ch)}
      row.photos=liste;row.photo=liste[0]||null;
      const retirees=photosArticle(a).filter(x=>!liste.includes(x)&&!x.startsWith("img/"));
      if(ed)await ok(sb.from("articles").update(row).eq("id",a.id),"Article");else await ok(sb.from("articles").insert(row),"Article");
      if(retirees.length)sb.storage.from("club").remove(retirees);
      fermer();toast("Article enregistré");recharger()}catch(e){occupe(btn,false)}};
}
