// ================= Outils =================
const $=s=>document.querySelector(s);
const me=()=>S.moi?.id;
const evt=id=>S.evts.find(x=>x.id==id)||S.aDefinir.find(x=>x.id==id);
const bureauReel=()=>S.moi?.role==="bureau";
let vueMembre=false;   // aperçu membre : le bureau voit l'app comme un membre (affichage seulement)
const bureau=()=>bureauReel()&&!vueMembre;
const peutModifier=e=>bureau()||(e?.cree_par&&e.cree_par===me());

// Affichage « Prénom N. » : initiale du nom (profils pour le bureau, sinon fonction initiales())
const iniDe=id=>{const n=(S.profils[id]?.nom||"").trim();return n?n[0].toUpperCase():S.ini?.[id]||""};
const prenom=id=>{const p=S.membres.find(m=>m.id==id)?.prenom||S.complets.find(m=>m.id==id)?.prenom;return p?p+(iniDe(id)?` ${iniDe(id)}.`:""):"Ancien membre"};
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const J=n=>{const d=new Date();d.setDate(d.getDate()+n);return iso(d)};
const today=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const dt=s=>new Date(s+"T00:00:00");
const jours=s=>Math.round((dt(s)-today())/864e5);
const fmt=(s,o)=>dt(s).toLocaleDateString("fr-FR",o);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const nul=v=>v===""||v===undefined?null:v;
const taille=o=>!o?"":o<1e6?Math.max(1,Math.round(o/1e3))+" Ko":(o/1e6).toFixed(1).replace(".",",")+" Mo";
const ext=n=>(String(n).split(".").pop()||"").toUpperCase().slice(0,4);
const nomPropre=n=>String(n).normalize("NFD").replace(/[̀-ͯ]/g,"").replace(/[^a-zA-Z0-9.]+/g,"-").replace(/^-+|-+$/g,"").slice(-60)||"fichier";
const lienSur=u=>/^(https?:\/\/|mailto:)/i.test(u||"")?u:"";
const quand=s=>new Date(s).toLocaleDateString("fr-FR",{day:"numeric",month:"short",year:"numeric"});
const photoDe=id=>S.membres.find(m=>m.id==id)?.photo||(id==me()?S.profils[id]?.photo:null);
const avatar=(id,cls="")=>{const u=photoDe(id)&&S.urls["avatars/"+photoDe(id)];return `<span class="avatar ${cls}">${u?`<img src="${esc(u)}" alt="">`:SIL}</span>`};
const placeTxt=x=>x?.place?`${x.place}${x.place===1?"er":"e"}${x.partants?" / "+x.partants:""}`:x?.classement||"";
const disciplineDe=t=>/Course|Trail/.test(t||"")?"course":t==="Triathlon"?"triathlon":t==="Évènement club"||t==="Autres"?"autre":"velo";
const heure=h=>{if(!h)return "";const [a,b]=h.split(":");return `${+a} h${b&&b!=="00"?" "+b:""}`};
const fmtKm=k=>(+k).toLocaleString("fr-FR",{maximumFractionDigits:1});
const fmtTri=f=>f==="XXL"?"XXL (Ironman)":f;
const parcoursDe=eid=>S.parcours.filter(p=>p.evenement_id==eid).sort((a,b)=>a.ordre-b.ordre||a.id-b.id);
const distP=p=>p.discipline==="triathlon"?(p.format?"Format "+fmtTri(p.format):""):(p.km||p.gpx_km)?fmtKm(p.km||p.gpx_km)+" km":"";
const labelP=p=>[p.nom,distP(p)].filter(Boolean).join(" · ")||"Parcours";
// Distance, discipline et statut ultra d'un résultat (course > 40 km, vélo > 150 km, triathlon L / XL / XXL)
function infosRes(eid,x){
  const e=evt(eid)||{},p=x?.parcours_id&&S.parcours.find(q=>q.id===x.parcours_id);
  const disc=p?.discipline||x?.discipline||disciplineDe(e.type),km=+(p?(p.km||p.gpx_km):x?.km)||0,format=(p?p.format:x?.format)||"";
  const fu=format.toUpperCase().replace("FORMAT","").replace(/\(.*\)/,"").trim();
  const ultra=!!x&&!x.abandon&&((disc==="course"&&km>40)||(disc==="velo"&&km>150)||(disc==="triathlon"&&(["L","XL","XXL"].includes(fu)||/IRON ?MAN|70\.3/.test(fu))));
  const lib=p?labelP(p):[km?fmtKm(km)+" km":"",format?(disc==="triathlon"&&FORMATS_TRI.includes(format)?"Format "+fmtTri(format):format):""].filter(Boolean).join(" · ");
  return {disc,km,format,ultra,lib};
}
const rangDe=x=>x?.place||(/^\s*(\d+)/.exec(x?.classement||"")?.[1]|0)||null;
function toast(t,ms=2400){const el=$("#toast");el.textContent=t;el.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>el.hidden=true,ms)}
function erreur(e,ctx){
  console.error(ctx,e);const m=String(e?.message||e||"");
  if(/row-level security|permission denied|42501|not authorized|Unauthorized/i.test(m)) return toast("Action non autorisée");
  if(/Failed to fetch|NetworkError|network/i.test(m)) return toast("Pas de connexion internet, réessaie");
  if(/duplicate key|23505/i.test(m)) return toast("Cet élément existe déjà");
  if(/exceeded the maximum allowed size|Payload too large|413/i.test(m)) return toast("Fichier trop lourd");
  toast((ctx?ctx+" : ":"")+m,4000);
}
async function ok(p,ctx){const r=await p;if(r.error){erreur(r.error,ctx);throw r.error}return r.data}
function occupe(btn,on){if(!btn)return;btn.disabled=on;if(on){btn.dataset.txt=btn.textContent;btn.textContent="Patiente…"}else if(btn.dataset.txt)btn.textContent=btn.dataset.txt}
function ouvrirPanel(html,ctx={}){const p=$("#panel");p.dataset.ctx=JSON.stringify(ctx);p.innerHTML=html;$("#sheet").hidden=false;p.scrollTop=0}
function fermer(){if(laCarte){laCarte.remove();laCarte=null}$("#sheet").hidden=true;$("#panel").dataset.ctx="{}"}
function rafraichirPanel(){const p=$("#panel"),c=JSON.parse(p.dataset.ctx||"{}");if($("#sheet").hidden||!c.k||!({fiche,ficheResultats,gererParticipants})[c.k])return;const s=p.scrollTop;({fiche,ficheResultats,gererParticipants})[c.k](c.id);p.scrollTop=s}
const fichierHTML=(nom,info,act="")=>`<div class="file"><div class="ic">${esc(ext(nom))}</div><div class="nm"><b>${esc(nom)}</b><span>${esc(info||"")}</span></div>${act}</div>`;

// Ouvre un fichier privé (lien temporaire de 10 min)
async function ouvrirFichier(bucket,chemin,nom){
  const w=window.open("","_blank");
  const {data,error}=await sb.storage.from(bucket).createSignedUrl(chemin,600,nom?{download:nom}:undefined);
  if(error){w&&w.close();return erreur(error,"Ouverture")}
  if(w)w.location.href=data.signedUrl;else location.href=data.signedUrl;
}
// Réduit les photos avant envoi (cote max en px) ; carre=true recadre au centre
async function compresser(f,max=2000,carre=false){
  if(!f.type.startsWith("image/")||/gif|svg/.test(f.type))return f;
  try{
    const bmp=await createImageBitmap(f,{imageOrientation:"from-image"});
    let sx=0,sy=0,sw=bmp.width,sh=bmp.height;
    if(carre){const c=Math.min(sw,sh);sx=(sw-c)/2;sy=(sh-c)/2;sw=sh=c}
    const k=Math.min(1,max/Math.max(sw,sh));
    if(k===1&&!carre&&f.size<1.5e6)return f;
    const c=document.createElement("canvas");c.width=Math.round(sw*k);c.height=Math.round(sh*k);
    c.getContext("2d").drawImage(bmp,sx,sy,sw,sh,0,0,c.width,c.height);
    const b=await new Promise(r=>c.toBlob(r,"image/jpeg",.85));
    return b?new File([b],f.name.replace(/\.\w+$/,"")+".jpg",{type:"image/jpeg"}):f;
  }catch{return f}
}
