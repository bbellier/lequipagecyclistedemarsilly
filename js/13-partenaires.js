// ================= Partenaires =================
function renderPartenaires(){
  if(!S.partenaires.length&&!bureau())return "";
  return `<footer class="partners"><div class="sect">Nos partenaires</div>
    ${S.partenaires.length?`<div class="plogos">${S.partenaires.map(p=>{const u=p.logo&&S.urls["club/"+p.logo],c=u?`<img src="${esc(u)}" alt="${esc(p.nom)}">`:esc(p.nom),cl=classeLogo(p),st=`style="--e:${p.echelle||80}%"`;
      return p.url?`<a class="${cl}" ${st} href="${esc(lienSur(p.url))}" target="_blank" rel="noopener" title="${esc(p.nom)}">${c}</a>`:`<span class="${cl}" ${st} title="${esc(p.nom)}">${c}</span>`}).join("")}</div>`:'<span class="hint">Aucun partenaire pour l\'instant.</span>'}
    ${bureau()?`<button class="btn sec small" data-partenaires style="justify-self:start">Gérer les partenaires</button>`:""}</footer>`;
}
const classeLogo=p=>`plogo${p.format==="large"?" l2":p.format==="ligne"?" l3":""}${p.fond&&p.fond!=="blanc"?" f-"+p.fond:""}`;
// (ancien) adapte la case du logo à sa forme ; conservé pour compatibilité
function formeLogo(img){
  const r=img.naturalWidth/(img.naturalHeight||1),t=img.closest(".plogo");if(!t)return;
  t.classList.remove("large","carre","haut");t.classList.add(r>=1.9?"large":r<0.8?"haut":r<=1.3?"carre":"moyen");
}
function gererPartenaires(){
  ouvrirPanel(`<div class="ph"><h3>Partenaires</h3><button class="x" data-close aria-label="Fermer">✕</button></div>
    <div>${S.partenaires.map(p=>`<div class="lien"><span class="plogo" style="width:84px;height:48px;flex:none">${p.logo&&S.urls["club/"+p.logo]?`<img src="${esc(S.urls["club/"+p.logo])}" alt="">`:""}</span><div class="t"><b>${esc(p.nom)}</b><span>${esc((p.url||"").replace(/^https?:\/\/(www\.)?/,""))}</span></div><div class="acts"><button class="btn sec small" data-modpart="${p.id}">Modifier</button><button class="btn del small" data-delpart="${p.id}">Retirer</button></div></div>`).join("")||'<span class="hint">Aucun partenaire.</span>'}</div>
    <button class="btn pri" data-modpart="nouveau">+ Ajouter un partenaire</button>`);
}
function formPartenaire(id){
  const p=S.partenaires.find(x=>x.id==id)||{},u0=p.logo&&S.urls["club/"+p.logo];RC=null;
  ouvrirPanel(`<form id="fpa"><div class="ph"><h3>${p.id?"Modifier le partenaire":"Nouveau partenaire"}</h3><button type="button" class="x" data-close aria-label="Fermer">✕</button></div>
      <label for="pa-n">Nom<input id="pa-n" name="nom" required maxlength="80" value="${esc(p.nom)}"></label>
      <label for="pa-u">Site web (facultatif)<input id="pa-u" name="url" placeholder="https://…" value="${esc(p.url)}"></label>
      <label for="pa-l">${p.logo?"Remplacer le logo":"Logo"} (PNG, JPG ou SVG, 5 Mo max)<input id="pa-l" type="file" accept="image/*"></label>
      ${htmlRecadrage()}
      <span class="sect" style="padding:0">Affichage dans le bandeau</span>
      <div class="seg s3" role="radiogroup" aria-label="Taille de la case">${[["normal","1 case"],["large","2 cases"],["ligne","Ligne entière"]].map(([v,l])=>`<label class="segr"><input type="radio" name="format" value="${v}"${(p.format||"normal")===v?" checked":""}><span>${l}</span></label>`).join("")}</div>
      <div class="seg s3" role="radiogroup" aria-label="Fond">${[["blanc","Fond blanc"],["noir","Fond noir"],["transparent","Sans fond"]].map(([v,l])=>`<label class="segr"><input type="radio" name="fond" value="${v}"${(p.fond||"blanc")===v?" checked":""}><span>${l}</span></label>`).join("")}</div>
      <label for="pa-e">Taille du logo dans sa case : <b id="pa-ev">${p.echelle||80} %</b><input id="pa-e" name="echelle" type="range" min="40" max="100" step="5" value="${p.echelle||80}"></label>
      <span class="hint">Aperçu (3 cases par ligne) :</span>
      <div class="plogos" id="pa-apz"><span class="${classeLogo(p)}" id="rc-ap" style="--e:${p.echelle||80}%">${u0?`<img src="${esc(u0)}" alt="">`:`<span>${esc(p.nom||"Logo")}</span>`}</span><span class="plogo fantome"></span><span class="plogo fantome"></span></div>
      <label for="pa-o">Ordre d'affichage<input id="pa-o" name="ordre" type="number" value="${p.ordre??S.partenaires.length+1}"></label>
      <div class="row"><button type="button" class="btn sec" data-partenaires>Retour</button><button class="btn pri" id="pa-ok">Enregistrer</button></div></form>`);
  if(u0)ouvrirRecadrage(u0,false);
  const apercu=()=>{const f=new FormData($("#fpa")),q={format:f.get("format"),fond:f.get("fond")},ap=$("#rc-ap");ap.className=classeLogo(q);ap.style.setProperty("--e",f.get("echelle")+"%");$("#pa-ev").textContent=f.get("echelle")+" %";
    if(!ap.querySelector("img"))ap.firstElementChild.textContent=f.get("nom")||"Logo"};
  $("#fpa").addEventListener("input",apercu);$("#fpa").addEventListener("change",apercu);
  $("#pa-l").onchange=e=>{const f=e.target.files[0];if(!f)return;if(f.size>5e6){e.target.value="";return toast("Logo trop lourd (5 Mo maximum)")}ouvrirRecadrage(URL.createObjectURL(f),true)};
  $("#fpa").onsubmit=async ev=>{ev.preventDefault();const b=$("#pa-ok"),d=Object.fromEntries(new FormData(ev.target)),f=$("#pa-l").files[0];
    let u=(d.url||"").trim();if(u&&!/^https?:\/\//i.test(u))u="https://"+u;
    occupe(b,true);
    try{const row={nom:d.nom.trim(),url:nul(u),ordre:parseInt(d.ordre,10)||0,format:d.format||"normal",fond:d.fond||"blanc",echelle:+d.echelle||80};
      const blob=RC&&(f||RC.change)?await recadrageBlob():null,fichier=blob||f;
      if(fichier){const ch=`partenaires/${Date.now()}-${nomPropre((f?.name||p.nom||"logo").replace(/\.\w+$/,""))}.${blob?"png":(f.name.split(".").pop()||"png")}`;
        await ok(sb.storage.from("club").upload(ch,fichier,{contentType:fichier.type||undefined}),"Logo");row.logo=ch;if(p.logo)sb.storage.from("club").remove([p.logo])}
      if(p.id)await ok(sb.from("partenaires").update(row).eq("id",p.id),"Partenaire");else await ok(sb.from("partenaires").insert(row),"Partenaire");
      toast(p.id?"Partenaire modifié":"Partenaire ajouté");await recharger();gererPartenaires();
    }catch(e){occupe(b,false)}};
}
// ---------- Recadrage d'un logo : bords vides rognés automatiquement, réglables au curseur ----------
let RC=null;
const chargerImage=src=>new Promise((res,rej)=>{const i=new Image();if(!src.startsWith("blob:")&&!src.startsWith("data:"))i.crossOrigin="anonymous";i.onload=()=>res(i);i.onerror=rej;i.src=src});
function bordsVides(img){
  const W=img.naturalWidth||img.width,H=img.naturalHeight||img.height,k=Math.min(1,400/Math.max(W,H)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(W*k));c.height=Math.max(1,Math.round(H*k));
  const x=c.getContext("2d");x.drawImage(img,0,0,c.width,c.height);let d;try{d=x.getImageData(0,0,c.width,c.height).data}catch(e){return null}
  let x0=c.width,y0=c.height,x1=-1,y1=-1;
  for(let y=0;y<c.height;y++)for(let X=0;X<c.width;X++){const i=(y*c.width+X)*4;if(d[i+3]>16&&(d[i]<232||d[i+1]<232||d[i+2]<232)){if(X<x0)x0=X;if(X>x1)x1=X;if(y<y0)y0=y;if(y>y1)y1=y}}
  if(x1<0)return null;const m=1.5,pc=(v,t)=>Math.max(0,Math.min(45,v/t*100-m));
  return {l:pc(x0,c.width),r:pc(c.width-1-x1,c.width),t:pc(y0,c.height),b:pc(c.height-1-y1,c.height)};
}
function htmlRecadrage(){
  return `<div class="recad" id="rc" hidden><span class="sect" style="padding:0">Recadrage du logo</span>
    <div class="rc-zone"><canvas id="rc-c"></canvas></div>
    <div class="grid2">${[["l","Gauche"],["r","Droite"],["t","Haut"],["b","Bas"]].map(([k,n])=>`<label>Rogner ${n.toLowerCase()}<input type="range" min="0" max="45" step="0.5" value="0" data-rc="${k}"></label>`).join("")}</div>
    <div class="row" style="justify-content:flex-start"><button type="button" class="btn sec small" data-rc-auto>Rogner les bords vides</button><button type="button" class="btn sec small" data-rc-raz>Tout garder</button></div>
    <span class="hint" id="rc-msg"></span></div>`;
}
async function ouvrirRecadrage(src,neuf){
  try{const img=await chargerImage(src),auto=neuf?bordsVides(img):null;RC={img,l:0,r:0,t:0,b:0,...(auto||{}),change:!!(neuf&&auto),lisible:!!bordsVides(img)}}
  catch(e){RC=null;return}
  const z=$("#rc");if(!z)return;z.hidden=false;majRecadrage();
  if(!RC.lisible){$("#rc-msg").textContent="Ce logo ne peut pas être recadré ici : dépose à nouveau le fichier pour le recadrer.";z.querySelectorAll("input,button").forEach(x=>x.disabled=true)}
}
function zoneRC(){const {img}=RC,W=img.naturalWidth||img.width,H=img.naturalHeight||img.height;return {W,H,x:W*RC.l/100,y:H*RC.t/100,w:Math.max(1,W*(1-(RC.l+RC.r)/100)),h:Math.max(1,H*(1-(RC.t+RC.b)/100))}}
function majRecadrage(){
  if(!RC||!$("#rc-c"))return;const z=zoneRC(),k=Math.min(1,700/z.W,500/z.H),c=$("#rc-c");c.width=Math.round(z.W*k);c.height=Math.round(z.H*k);
  const x=c.getContext("2d");x.drawImage(RC.img,0,0,c.width,c.height);x.fillStyle="rgba(22,21,20,.55)";
  const X=z.x*k,Y=z.y*k,Wd=z.w*k,Hd=z.h*k;x.fillRect(0,0,c.width,Y);x.fillRect(0,Y+Hd,c.width,c.height-Y-Hd);x.fillRect(0,Y,X,Hd);x.fillRect(X+Wd,Y,c.width-X-Wd,Hd);
  x.strokeStyle="#c8102e";x.lineWidth=Math.max(2,c.width/200);x.strokeRect(X,Y,Wd,Hd);
  document.querySelectorAll("[data-rc]").forEach(i=>i.value=RC[i.dataset.rc]);
  const o=document.createElement("canvas"),q=Math.min(1,400/z.w,200/z.h);o.width=Math.max(1,Math.round(z.w*q));o.height=Math.max(1,Math.round(z.h*q));
  o.getContext("2d").drawImage(RC.img,z.x,z.y,z.w,z.h,0,0,o.width,o.height);
  try{const ap=$("#rc-ap");if(ap){let im=ap.querySelector("img");if(!im){ap.innerHTML='<img alt="">';im=ap.querySelector("img")}im.src=o.toDataURL("image/png")}}catch(e){}
}
function recadrageBlob(){
  const z=zoneRC(),q=Math.min(1,900/z.w,450/z.h),o=document.createElement("canvas");o.width=Math.max(1,Math.round(z.w*q));o.height=Math.max(1,Math.round(z.h*q));
  o.getContext("2d").drawImage(RC.img,z.x,z.y,z.w,z.h,0,0,o.width,o.height);
  return new Promise(r=>{try{o.toBlob(b=>r(b?new File([b],"logo.png",{type:"image/png"}):null),"image/png")}catch(e){r(null)}});
}
async function retirerPartenaire(id){
  const p=S.partenaires.find(x=>x.id==id);if(!p)return;
  const {error}=await sb.from("partenaires").delete().eq("id",id);if(error)return erreur(error,"Suppression");
  if(p.logo)sb.storage.from("club").remove([p.logo]);toast("Partenaire retiré");await recharger();gererPartenaires();
}
