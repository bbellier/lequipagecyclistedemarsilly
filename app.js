// =====================================================================
// L'Équipage Cycliste de Marsilly — code de l'app (un seul fichier)
// Sections, dans l'ordre (Ctrl+F « SECTION 7 » pour y aller) :
//   SECTION  1 | CONFIGURATION ET LISTES
//   SECTION  2 | OUTILS
//   SECTION  3 | ENTRAÎNEMENT : COACH ET ATHLÈTES
//   SECTION  4 | DONNÉES
//   SECTION  5 | CONNEXION
//   SECTION  6 | GPX ET CARTES
//   SECTION  7 | AGENDA
//   SECTION  8 | RÉSULTATS
//   SECTION  9 | SONDAGES
//   SECTION 10 | BOUTIQUE
//   SECTION 11 | PROFIL ET BUREAU
//   SECTION 12 | DROIT À L'IMAGE ET GUIDE
//   SECTION 13 | PARTENAIRES
//   SECTION 14 | RENDU GÉNÉRAL ET CLICS
//   SECTION 15 | DÉMARRAGE
// =====================================================================


// #####################################################################
// SECTION 1 | CONFIGURATION ET LISTES
// #####################################################################
// =====================================================================
// CONFIGURATION : les deux valeurs de Supabase > Project Settings > API
// =====================================================================
const SUPABASE_URL = "https://dmhuhkgnrxgxqxgxqxkf.supabase.co";
const SUPABASE_KEY = "sb_publishable_H07oICbFso7EE1EIz8BgjQ_6Pgzm4xo";   // clé publique, faite pour être visible
const VERSION = "2026-12-01m";   // affichée en bas du profil : permet de vérifier que la dernière version est en ligne
const CLUB = "L'Équipage Cycliste de Marsilly";

const configOK = !SUPABASE_URL.includes("A_REMPLACER") && !SUPABASE_KEY.includes("A_REMPLACER");
const sb = configOK ? supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true}}) : null;

// ================= État =================
const S={moi:null,membres:[],complets:[],evts:[],part:{},res:{},medias:{},sondages:[],stats:{},votes:{},profils:{},docs:{},liens:[],notes:[],notesM:{},parcours:[],aDefinir:[],partenaires:[],selP:{},urls:{},gpx:{},charge:0};
let vue="agenda",tab="up",filtre="Tous",anneeRes=String(new Date().getFullYear()),porteeRes="club",membreRes=null,apresEvt=null,L={etape:"email"};
const TYPES=["Sortie club","Évènement club","Cyclosportive","Route","CLM","Gravel","VTT","Triathlon","Course à pied","Trail","Autres"];
const DISC={velo:"Vélo",course:"Course à pied",triathlon:"Triathlon",autre:"Autre"};
const FORMATS_TRI=["XS","S","M","L","XL","XXL"];
const TAILLES=["","XS","S","M","L","XL","XXL","3XL"];
const FEDS=["FFC","UFOLEP","FFTri"];
const COLS_DOCS=[...FEDS,"PPS"];
const STATUTS=[...FEDS.map(f=>[f,f]),["Adhérent","Adh."]];   // colonnes « statut » du tableau des membres   // colonnes du tableau du bureau (le PPS est un document, pas une fédération)
const CLE_FED={FFC:"licence_ffc",UFOLEP:"licence_ufolep",FFTri:"licence_fftri",PPS:"pps"};
const DOCS=[["licence_ffc","Licence FFC"],["licence_ufolep","Licence UFOLEP"],["licence_fftri","Licence FFTri"],["pps","PPS (Parcours Prévention Santé)"],["certificat","Certificat médical"],["autre","Autres documents"]];
const NOM_DOC={licence:"Licence",licence_ffc:"Licence FFC",licence_ufolep:"Licence UFOLEP",licence_fftri:"Licence FFTri",pps:"PPS",certificat:"Certificat médical",autre:"Autre document"};
const SIL=`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4.6"/><path d="M2.5 24c.6-5.3 4.6-8.6 9.5-8.6s8.9 3.3 9.5 8.6z"/></svg>`;


// #####################################################################
// SECTION 2 | OUTILS
// #####################################################################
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
const labelP=p=>[p.nom,distP(p)].filter(Boolean).join(" | ")||"Parcours";
// Distance, discipline et statut ultra d'un résultat (course > 40 km, vélo > 150 km, triathlon L / XL / XXL)
function infosRes(eid,x){
  const e=evt(eid)||{},p=x?.parcours_id&&S.parcours.find(q=>q.id===x.parcours_id);
  const disc=p?.discipline||x?.discipline||disciplineDe(e.type),km=+(p?(p.km||p.gpx_km):x?.km)||0,format=(p?p.format:x?.format)||"";
  const fu=format.toUpperCase().replace("FORMAT","").replace(/\(.*\)/,"").trim();
  const ultra=!!x&&!x.abandon&&((disc==="course"&&km>40)||(disc==="velo"&&km>150)||(disc==="triathlon"&&(["L","XL","XXL"].includes(fu)||/IRON ?MAN|70\.3/.test(fu))));
  const lib=p?labelP(p):[km?fmtKm(km)+" km":"",format?(disc==="triathlon"&&FORMATS_TRI.includes(format)?"Format "+fmtTri(format):format):""].filter(Boolean).join(" | ");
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


// #####################################################################
// SECTION 3 | ENTRAÎNEMENT : COACH ET ATHLÈTES
// #####################################################################
// =====================================================================
// ENTRAÎNEMENT : onglets « Coach » (entraîneur) et « Entraînement » (athlètes suivis)
// Chargé avant le script principal ; utilise S, sb, me(), esc, toast, ok, ouvrirPanel, fermer, render, recharger.
// =====================================================================
(()=>{
const E={};window.ENT=E;
// ---------- styles propres au module ----------
document.head.insertAdjacentHTML("beforeend",`<style>
.nav.n5 div,.nav.n6 div,.nav.n7 div{min-width:0}.nav.n6 div{grid-template-columns:repeat(6,minmax(0,1fr))}.nav.n6 button,.nav.n7 button{overflow:hidden;white-space:nowrap}.nav.n7 div{grid-template-columns:repeat(7,minmax(0,1fr))}.nav.n7 button{font-size:9.5px;letter-spacing:0}#coach input[type=range],#entrainement input[type=range]{accent-color:var(--red)}.nav.n6 button{font-size:10.5px;letter-spacing:0}
.en-hero{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:end;padding-bottom:10px;border-bottom:2px solid var(--ink)}
.en-hero h2{font-size:clamp(19px,5.6vw,28px)}.en-j{font-family:var(--display);font-weight:800;font-size:clamp(34px,11vw,48px);line-height:1;color:var(--red);text-align:right;white-space:nowrap}.en-j small{display:block;font:500 11px var(--mono);color:var(--muted);text-transform:uppercase}
.en-rank{display:flex;flex-wrap:wrap;gap:6px 12px;align-items:center;font-size:14px}.en-rank b{font:800 18px var(--display);text-transform:uppercase}
.en-meter{flex:1 1 140px;height:9px;background:var(--wash);border-radius:6px;overflow:hidden}.en-meter i{display:block;height:100%;background:var(--red)}
.en-tabs{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px}
.en-tabs button{border:1px solid var(--line);background:var(--card);border-radius:999px;padding:7px 6px;font-weight:600;font-size:15px;min-height:42px;line-height:1.12;white-space:normal;text-align:center}
.en-tabs button[aria-selected=true]{background:var(--ink);color:var(--on-ink);border-color:var(--ink)}
.en-chips{display:flex;flex-wrap:wrap;gap:6px}.en-chips button{border:1px solid var(--line);background:var(--card);border-radius:999px;padding:7px 12px;font-size:15px;min-height:40px}
.en-chips button[aria-pressed=true]{background:var(--ink);color:var(--on-ink);border-color:var(--ink)}.en-chips button:disabled{opacity:.4}
.en-leg{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:13px;color:var(--muted)}.en-leg span{display:inline-flex;align-items:center;gap:5px}.en-leg i{width:12px;height:12px;border-radius:3px;border:1px solid var(--ink)}
.en-ttl{display:flex;justify-content:space-between;align-items:center;gap:10px}
.en-i{width:30px;height:30px;min-width:30px;border-radius:50%;border:1.5px solid var(--muted);background:none;color:var(--muted);font-weight:700;padding:0}
.en-fig{position:relative;min-height:260px}.en-fig>svg{position:absolute;inset:0;width:100%;height:100%}
.en-fig svg text{font-family:var(--body);paint-order:stroke;stroke:var(--card);stroke-width:4px}.en-fig svg text.n{stroke:none}
.en-kpi{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;font-size:14px;color:var(--muted)}.en-kpi strong{display:block;font:800 22px var(--display);color:var(--ink)}
.en-dot{display:inline-block;width:11px;height:11px;border-radius:50%;vertical-align:middle;margin-right:5px;background:var(--line)}
.en-row{display:grid;grid-template-columns:96px minmax(0,1fr) 44px;gap:8px;align-items:center;font-size:14px}
.en-bar{position:relative;height:20px}.en-bar u,.en-bar i{position:absolute;left:0;border-radius:4px}.en-bar u{top:0;height:20px;background:var(--wash);text-decoration:none}.en-bar i{top:5px;height:10px;background:var(--red)}
details.en-wk{background:var(--card);border:1px solid var(--line);border-radius:12px}
details.en-wk summary{list-style:none;display:grid;grid-template-columns:44px minmax(0,1fr) auto;gap:10px;align-items:center;padding:10px 14px;cursor:pointer;min-height:48px}
details.en-wk summary::-webkit-details-marker{display:none}details.en-wk summary b{font:800 20px var(--display)}
.en-ses{display:grid;grid-template-columns:44px minmax(0,1fr);gap:10px;padding:8px 14px;border-top:1px dashed var(--line);width:100%;text-align:left;background:none;border-left:0;border-right:0;border-bottom:0;font-size:15px}
.en-ses span:first-child{font:600 12px var(--mono);text-transform:uppercase;color:var(--muted);padding-top:3px}.en-ses.cle span+span{color:var(--red);font-weight:700}
.en-goal{border:1px solid var(--line);border-radius:12px;padding:12px;display:grid;gap:8px;background:var(--paper)}.en-goal.main{border:2px solid var(--ink)}
.en-2{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px}
.en-x{border:0;background:var(--wash);border-radius:8px;min-width:42px;min-height:42px;font-weight:800}
.en-cfg{display:grid;grid-template-columns:minmax(0,1fr) 80px;gap:8px 10px;align-items:center;font-size:15px}
.en-cfg3{display:grid;grid-template-columns:minmax(0,1fr) 80px 42px;gap:6px;align-items:center}
.en-bd{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,120px) 64px 42px;gap:6px;padding-bottom:8px;border-bottom:1px dashed var(--line)}
.en-hb{display:grid;grid-template-columns:42px minmax(0,1fr) 42px;gap:6px;align-items:center}
.en-medals{display:grid;grid-template-columns:repeat(auto-fill,minmax(92px,1fr));gap:10px}
.en-medal{display:grid;justify-items:center;text-align:center;gap:4px;font-size:13px;line-height:1.2}
.en-medal i{width:50px;height:50px;border-radius:50%;display:grid;place-items:center;font:800 17px var(--display);font-style:normal;border:3px solid var(--ink)}
.en-medal.ok i{background:var(--ink);color:var(--on-ink)}.en-medal.no{color:var(--muted)}.en-medal.no i{border:2px dashed var(--muted)}
.en-habs{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px}
.en-hab{display:grid;grid-template-columns:minmax(0,1fr) 26px;grid-template-areas:"i c" "n n" "d d";gap:8px;align-content:start;text-align:left;background:var(--card);border:1px solid var(--line);border-radius:12px;padding:12px;width:100%;color:inherit;font:inherit}
.en-hab svg{grid-area:i}.en-hab .hn{grid-area:n;display:grid;gap:2px}.en-hab .ck{grid-area:c}.en-hab .en-wd{grid-area:d}
.en-hab svg{width:42px;height:42px;stroke:var(--ink);fill:none;stroke-width:1.8;stroke-linecap:round;stroke-linejoin:round}
.en-hab b{font:800 17px/1.05 var(--display);text-transform:uppercase;overflow-wrap:anywhere}.en-hab[aria-pressed=true]{border:2px solid var(--red);background:var(--red-soft)}
.en-hab .ck{width:24px;height:24px;border:2px solid var(--ink);border-radius:50%;display:grid;place-items:center;font-weight:800;color:var(--red);font-size:13px}
.en-hab[aria-pressed=true] .ck::after{content:"✕"}
.en-wd{display:flex;gap:5px}.en-wd i{width:11px;height:11px;border-radius:50%;border:1.5px solid var(--muted)}.en-wd i.on{background:var(--red);border-color:var(--red)}.en-wd i.td{outline:2px solid var(--ink);outline-offset:1px}
.en-meal{display:grid;grid-template-columns:52px minmax(0,1fr);gap:8px;font-size:15px}.en-meal span:first-child{font:600 12px var(--mono);color:var(--muted);padding-top:2px}
.en-lock{border:2px dashed var(--ok);border-radius:12px;padding:10px 12px;background:var(--ok-soft)}
.en-note{border-left:4px solid var(--ink);padding:4px 0 4px 12px}
.en-res{border-left:6px solid var(--ok);border-radius:10px;padding:10px 12px;background:var(--paper)}
.en-fg{display:grid;gap:4px}.en-fg div{display:grid;grid-template-columns:34px repeat(7,16px);gap:5px;align-items:center;font:600 11px var(--mono);color:var(--muted)}.en-fg span{width:14px;height:14px;border-radius:50%}
@keyframes enflow{to{stroke-dashoffset:-40}}.en-flow{animation:enflow 1.6s linear infinite}
@media(prefers-reduced-motion:reduce){.en-flow{animation:none}}
@media(max-width:520px){.en-habs{grid-template-columns:minmax(0,1fr);gap:8px}.en-hab{grid-template-columns:40px minmax(0,1fr) 28px;grid-template-areas:"i n c" "i d c";align-items:center;gap:4px 12px;min-height:68px;padding:10px 12px}.en-hab svg{width:36px;height:36px}.en-hab .ck{width:28px;height:28px}}
.en-det{padding:10px 14px;gap:10px}.en-det summary h2{font-size:21px}.en-dt .en-chips{display:grid;grid-template-columns:repeat(2,minmax(0,1fr))}.en-dt .en-chips button{padding:7px 8px}
.en-cit{position:relative;background:var(--ink);color:var(--on-ink);border-radius:12px;padding:14px 16px 14px 44px}.en-cit::before{content:"“";position:absolute;left:12px;top:2px;font:800 52px/1 var(--display);color:var(--red)}.en-cit span{font:600 11px var(--mono);letter-spacing:.12em;text-transform:uppercase;color:#a39d93}.en-cit p{margin:4px 0 0;font:700 19px/1.25 var(--display);letter-spacing:.01em}
.en-cl{display:grid;grid-template-columns:minmax(0,1fr) 42px;gap:6px;align-items:start}.en-cl textarea{min-height:58px;resize:vertical;font-size:15px}
.en-det summary{list-style:none;display:flex;justify-content:space-between;align-items:center;gap:10px;cursor:pointer;min-height:40px}.en-det summary::-webkit-details-marker{display:none}
.en-det summary::after{content:"+";font:800 24px var(--display);color:var(--red)}.en-det[open] summary::after{content:"−"}.en-det>.en-ttl{justify-content:flex-end}
@media(max-width:480px){.en-tabs{gap:4px}.en-tabs button{padding:6px 3px;font-size:13px;border-radius:14px}.en-ses{grid-template-columns:34px minmax(0,1fr);padding:8px 12px}details.en-wk summary{grid-template-columns:40px minmax(0,1fr) auto;padding:10px 12px}
  .nav.n6 button{font-size:10px}.nav.n7 button{font-size:8.5px}.en-bd input,.en-bd select{padding:8px 6px;font-size:15px}}
@media(max-width:420px){.en-2{grid-template-columns:minmax(0,1fr)}.en-bd{grid-template-columns:minmax(0,1fr) 64px 42px}.en-bd select{grid-column:1/-1;grid-row:2}}
.en-lad{display:grid;gap:4px}.en-lad-b,.en-lad-l{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:3px}.en-lad-b span{height:10px;background:var(--wash);border-radius:3px;overflow:hidden}.en-lad-b i{display:block;height:100%;background:var(--red)}
.en-lad-l span{font:600 11px/1.15 var(--body);color:var(--muted);overflow-wrap:anywhere}.en-lad-l span.on{color:var(--ink)}.en-lad-l span.cur{color:var(--red);font-weight:800}.en-lad-l small{display:block;font:500 10px var(--mono)}.en-lad>.hint{font-size:13px}.en-form{font:800 15px/1.2 var(--display);text-transform:uppercase;letter-spacing:.02em;margin-bottom:2px}.en-form b{color:var(--red)}
.en-term{display:inline-flex;align-items:center;gap:5px;border:1px solid var(--line);background:var(--paper);border-radius:999px;padding:4px 10px;font-size:14px;min-height:34px}.en-term b{width:18px;height:18px;border-radius:50%;border:1.5px solid var(--muted);color:var(--muted);font:700 11px/15px var(--body);text-align:center}
.en-pace{display:grid;grid-template-columns:minmax(0,1fr) repeat(3,auto);gap:4px 12px;font-size:14px;align-items:baseline}.en-pace b{font-weight:700}.en-pace span:not(:first-child){text-align:right;font-variant-numeric:tabular-nums}
.en-step{display:grid;grid-template-columns:22px minmax(0,1fr);gap:8px;font-size:15px}.en-step i{width:22px;height:22px;border-radius:50%;background:var(--ink);color:var(--on-ink);font:800 12px/22px var(--body);text-align:center;font-style:normal}
.en-dem{border:2px solid var(--warn);border-radius:12px;padding:10px 12px;display:grid;gap:8px;background:var(--paper)}
.en-rule{display:grid;gap:6px}.en-rule p{margin:0}.en-rule .k{font-weight:800}
.en-ses small{display:block;color:var(--muted);font-size:13px}.en-ses span:first-child{font-size:11px;line-height:1.3}
.en-rfr{display:grid;grid-template-columns:40px minmax(0,1fr);gap:6px;align-items:center}.en-rfr .en-chips button{padding:5px 10px;min-height:36px;font-size:14px}
</style>`);

// ---------- outils ----------
const WK=["Lun","Mar","Mer","Jeu","Ven","Sam","Dim"],WL=["Lundi","Mardi","Mercredi","Jeudi","Vendredi","Samedi","Dimanche"],MC=["jan.","fév.","mars","avr.","mai","juin","juil.","août","sept.","oct.","nov.","déc."];
const pd=s=>{const[a,b,c]=String(s).slice(0,10).split("-").map(Number);return new Date(a,b-1,c)},iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
const addD=(d,n)=>new Date(d.getFullYear(),d.getMonth(),d.getDate()+n),monday=d=>addD(d,-((d.getDay()+6)%7)),auj=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const MS=["jan","fév","mars","avr","mai","juin","juil","août","sept","oct","nov","déc"],dd=d=>`${String(d.getDate()).padStart(2,"0")} ${MS[d.getMonth()]}`,fwk=m=>`${dd(m)} – ${dd(addD(m,6))}`;
const fdl=d=>`${WL[(d.getDay()+6)%7]} ${d.getDate()} ${MC[d.getMonth()]}`,fds=d=>`${d.getDate()} ${MC[d.getMonth()]}`;
const fm=m=>m>=60?`${Math.floor(m/60)}h${m%60?String(m%60).padStart(2,"0"):""}`:`${m}'`,r5=m=>Math.max(15,Math.round(m/5)*5),dec=(v,n=1)=>Math.abs(v).toFixed(n).replace(".",",");
const jx=s=>Math.round((pd(s)-auj())/864e5);
const prenomDe=id=>{try{return prenom(id)}catch(e){return S.membres.find(m=>m.id==id)?.prenom||"Membre"}};
const q=(p,ctx)=>p.then(r=>{if(r.error){erreur(r.error,ctx);throw r.error}return r.data});
const X_=(x,y,r,c)=>`<g transform="translate(${x} ${y}) rotate(45)"><rect x="${-r*.22}" y="${-r}" width="${r*.44}" height="${2*r}" rx="1.5" fill="${c}"/><rect x="${-r}" y="${-r*.22}" width="${2*r}" height="${r*.44}" rx="1.5" fill="${c}"/></g>`;

// ---------- réglages (table reglages_entrainement, ligne id = 1) ----------
const CFG0={xpBase:5,xpDiv:10,xpWeek:30,xpHab:5,orangeUp:2,bonusDown:2,fatOrange:4,fatRed:5,cut:20,regLow:60,regHigh:80,
  grades:[["Moussaillon",0],["Matelot",300],["Quartier-maître",800],["Second",1500],["Capitaine",2500]],
  badges:[["Vélo 2h","velo",120],["Vélo 3h","velo",180],["Vélo 4h","velo",240],["Vélo 5h","velo",300],["Course 1h","cap",60],["Course 1h30","cap",90],["Course 2h","cap",120],["4 semaines pleines","sem",4],["8 semaines pleines","sem",8],["12 semaines pleines","sem",12],["7 jours de réflexes","ref",7],["21 jours de réflexes","ref",21],["42 jours de réflexes","ref",42],["Objectif atteint","obj",0]].map(([n,t,v])=>({n,t,v})),
  habits:[["Moitié légumes","leg"],["Protéines à chaque repas","prot"],["Gros matin, soir léger","sun"],["Ravito en sortie","bar"],["Pas de sucré le soir","moon"],["Dormir 7 à 8 h","bed"],["Boire 1,5 L d'eau","eau"]].map(([n,ic])=>({id:ic,n,ic})),
  citations:["Le plus dur, c'est de lacer ses chaussures. Après, tu es déjà en route.","Une séance faite vaut mieux qu'une séance parfaite.","Lentement aujourd'hui, c'est vite le jour J.","La régularité bat le talent quand le talent ne s'entraîne pas.","Tu n'as pas besoin d'envie, juste de commencer. L'envie arrive en chemin.","Chaque kilomètre d'aujourd'hui est un kilomètre de moins à craindre le jour de la course.","Fatigué ? Fais-la courte. Pas motivé ? Fais-la quand même.","Le corps progresse pendant le repos, le mental pendant l'effort.","Personne ne regrette une sortie, tout le monde regrette celle qu'il a sautée.","Petit pas, grande saison.","Respire, souris, pédale.","Le vent de face d'aujourd'hui, c'est la force de demain.","Sois fière de la séance, pas seulement du chrono.","On ne monte pas la montagne d'un coup : on enchaîne les virages.","L'équipage avance ensemble : une séance de plus pour toi, une victoire de plus pour le club."]};
// Modèle de prépa : chaque nombre utilisé par le générateur de plan (modifiable dans Coach › Modèle de prépa)
CFG0.m={vol:{deb:60,int:68,conf:75},pic:105,recupN:4,recupPct:70,spec:35,taper1:75,taperFin:55,taperSeul:60,qual:20,longC:32,longV:50,
  tri:{N:20,V:50,CAP:30},pf:5,midi:60,renfo:30,varF:10,maxSes:{deb:4,int:5,conf:6},vise:50,minD:{CAP:30,V:60,N:30},vmaEF:70,vma5k:93,
  zones:{I1:{nom:"Récupération",mot:"tranquille",c:"footing très lent",v:"tourner les jambes",n:"nage souple",fc:[60,75],fcm:[55,68]},
    I2:{nom:"Endurance",mot:"facile",c:"on parle facilement",v:"sortie longue",n:"nage continue facile",fc:[75,85],fcm:[68,78]},
    I3:{nom:"Tempo",mot:"rythme soutenu",c:"rythme marathon à semi",v:"soutenu sur le plat",n:"nage soutenue",fc:[86,92],fcm:[79,86]},
    I4:{nom:"Seuil",mot:"rythme dur",c:"rythme 10 km, tenable 30 à 60 min",v:"effort type contre-la-montre 1 h",n:"allure CSS",fc:[93,100],fcm:[87,92]},
    I5:{nom:"VMA",mot:"vite",c:"rythme 3 000 à 5 000 m, 3 à 8 min",v:"efforts de 3 à 8 min à fond",n:"100 à 200 m rapides",fc:[100,103],fcm:[92,97]},
    I6:{nom:"Anaérobie",mot:"très vite",c:"30 s à 2 min très vite",v:"côtes courtes à bloc",n:"25 à 50 m très vite",fc:[103,106],fcm:[97,100]},
    I7:{nom:"Sprint",mot:"sprint",c:"moins de 20 s à fond",v:"sprint",n:"15 m à fond",fc:[110,110],fcm:[100,100]}},cssEF:115,c10:96};
// Séances de qualité par phase : [Base, Base 2, Spécifique, Affûtage]
CFG0.q={CAP:["dont 6×(1' vite / 1' lent)","dont 3×8' seuil","dont 3×12' allure course","dont 3×5' allure course"],V:["dont 3×10' tempo","dont 3×12' seuil","dont 2×20' allure course","dont 3×8' allure course"],N:["éducatifs + 8×100","5×300","4×400 allure course","4×100 allure course"]};
// Bibliothèque de séances types (calendrier, qualité), indicateurs des athlètes, 3 dernières séances avant l'objectif, messages personnalisés
// Fond : séance continue. Spécifique : échauffement, effort, retour au calme ; ph = phases où le générateur la place (0 Fond, 1 Fond + rythme, 2 Prépa objectif, 3 Affûtage)
const BL=(n,w,i,r)=>[{b:"ech",i:"EF",d:15},{b:"exo",n,d:w,i,r},{b:"rac",i:"EF",d:10}];   // échauffement, exercice, retour au calme
const TF=(nom,s,d,c,cle)=>({nom,s,k:"fond",st:false,d,c,cle:!!cle}),TS=(nom,s,n,w,i,r)=>({nom,s,k:"spe",st:true,bl:BL(n,w,i,r),cle:false}),TL=(nom,s,d,c)=>({nom,s,k:"spe",st:false,d,c,cle:false});
CFG0.types=[TF("Footing","CAP",45,"EF"),TF("Sortie longue course","CAP",90,"EF",1),TF("Vélo","V",90,"EF"),TF("Sortie longue vélo","V",180,"EF",1),TF("Natation","N",45,"continu souple"),TF("Renfo","Renfo",30,"+ gainage"),TF("Enchaînement","V",90,"EF + CAP 20' enchaînée",1),
  TS("Fractionné court","CAP",6,1,"vite",1,[0]),TS("Seuil course","CAP",3,8,"seuil",2,[1]),TS("Allure objectif course","CAP",3,12,"allure course",3,[2]),TS("Rappel allure course","CAP",3,5,"allure course",2,[3]),
  TS("Tempo vélo","HT",3,10,"tempo",5,[0]),TS("Seuil vélo","HT",3,12,"seuil",4,[1]),TS("Allure objectif vélo","V",2,20,"allure course",5,[2]),TS("Rappel allure vélo","V",3,8,"allure course",3,[3]),
  TL("Natation technique","N",45,"éducatifs + 8×100",[0]),TL("Natation seuil","N",45,"5×300",[1]),TL("Natation allure objectif","N",45,"4×400 allure course",[2]),TL("Rappel natation","N",40,"4×100 allure course",[3])];
CFG0.ind=[["vma","VMA","km/h","Demi-Cooper : après 20 min d'échauffement, cours 6 min le plus loin possible (sur piste si possible). VMA (km/h) = distance en mètres ÷ 100. Exemple : 1 500 m → 15 km/h."],
  ["fcmax","FC max","bpm","Après 20 min d'échauffement, 3 min en côte en accélérant jusqu'à être à fond. La FC la plus haute affichée est ta FC max. À défaut : la plus haute FC vue en course."],
  ["fcseuil","FC seuil course","bpm","Après 20 min d'échauffement, 30 min seul, à fond mais régulier. FC moyenne des 20 dernières minutes = FC seuil."],
  ["fcseuilv","FC seuil vélo","bpm","Sur home trainer ou route plate, après 20 min d'échauffement : 20 min à fond, régulier. FC moyenne des 20 min = FC seuil vélo (souvent 5 à 10 bpm sous celle de la course). Pas besoin de capteur de puissance."],
  ["css","CSS natation","min/100 m","Après échauffement : 400 m à fond, récup 5 min, 200 m à fond. CSS (par 100 m) = (temps du 400 − temps du 200) ÷ 2. Exemple : 7:20 et 3:30 → 1:55 /100 m."],
  ["obj","Rythme d'objectif","min/km ou km/h","Le rythme visé le jour de l'objectif : min/km en course, km/h à vélo. Remplace le calcul automatique du rythme d'objectif."]].map(([id,nom,u,aide])=>({id,nom,u,aide}));
// Clé d'un indicateur dans entrainement_athletes.allures (la VMA garde « vma » : elle sert au calcul des allures)
const indKey=x=>x.id==="vma"?"vma":"i_"+(x.id||x.nom);
CFG0.fin={run:["CAP 35' EF","CAP 30' dont 3×3' allure course","Activation 20'"],bike:["V 1h EF","V 45' dont 3×3' allure course","Activation 20'"],tri:["N 20' + V 30' souples","CAP 25' dont 3×3' allure course","Activation 20'"]};CFG0.msg={};
const REF0=["leg","prot","sun","bar","moon","bed","eau"];   // anciens index → identifiants
const rid=x=>/^\d+$/.test(String(x))?(CFG.habits[+x]?.id??REF0[+x]):String(x);
const habDe=k=>CFG.habits.find(h=>h.id===k);
const refsDe=a=>(a?.reflexes||[]).map(rid).filter(k=>habDe(k));
let CFG=JSON.parse(JSON.stringify(CFG0));
const citationDuJour=(d=auj())=>{const l=(CFG.citations||[]).filter(x=>x&&x.trim());if(!l.length)return"";const n=Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate()))/864e5);const s=(((n*2654435761)>>>0)^((n*2654435761)>>>13))>>>0;return l[s%l.length]};
const BT=[["velo","Vélo ≥ min"],["cap","Course ≥ min"],["sem","Semaines pleines"],["ref","Jours réflexes"],["obj","Objectif atteint"]];
const HIC={leg:'<circle cx="24" cy="26" r="18"/><path d="M24 8v36M24 26h18"/>',prot:'<ellipse cx="24" cy="26" rx="12" ry="15"/><path d="M18 22c2-3 5-4 8-3"/>',sun:'<circle cx="16" cy="18" r="7"/><path d="M16 5v3M5 18h3M7 9l2 2M25 9l-2 2"/><path d="M38 30a8 8 0 1 1-8-10 6 6 0 0 0 8 10z"/>',bar:'<rect x="16" y="10" width="16" height="30" rx="4"/><path d="M19 10V6h10v4M16 20h16"/>',moon:'<path d="M30 10a14 14 0 1 0 8 22 11 11 0 0 1-8-22z"/><path d="M12 38l24-24"/>',bed:'<path d="M6 32h36M8 32V18M40 32v-8a6 6 0 0 0-6-6H20v14"/><circle cx="14" cy="22" r="3"/>',eau:'<path d="M14 8h20l-3 32H17z"/><path d="M15 18h18"/>',fruit:'<circle cx="24" cy="28" r="13"/><path d="M24 15c0-4 3-7 7-7"/>'};

// ---------- aides (popups) ----------
const INFO={goals:"Le principal fixe la fin du plan. Les autres : semaine allégée et veille tranquille.",off:"Pas de séance ces jours-là. La date de fin ne change pas.",
  plan:"Rouge = séance clé. Touche une séance pour la modifier, la déplacer ou la supprimer. Toute retouche oblige à republier.",
  sim:"Volume si l'athlète fait ce % de séances. Sous le seuil haut, le plan stagne ; sous le seuil bas, il recule.",
  xp:"Noir : points gagnés. Rouge : si tout est fait. Orange : si 70 % est fait. Pointillés : grades.",
  badges:"Ils se gagnent seuls : séance longue faite, semaines pleines d'affilée, jours à 2 réflexes tenus, objectif passé.",
  habsC:"Réflexes proposés. Chaque athlète en a 3, choisis dans sa fiche › Paramétrage. Touche l'icône pour la changer.",
  feux:"Rouge : repos à la place de la séance suivante. Orange : séance suivante facile et plus courte. Bonus : rien ne change.",
  loop:"1. La séance du jour. 2. Tu la fais et tu dis comment ça s'est passé. 3. Tu gagnes des points. 4. Cap sur la suivante.",
  fuel:"Plus l'assiette est grande, plus le repas compte. Jour d'effort : gros petit-déjeuner et déjeuner, dîner léger.",
  habs:"Coche un réflexe quand tu l'as tenu aujourd'hui. Remise à zéro à minuit.",
  allures:"Allure facile et allure à fond sur une courte distance. Le reste est calculé. Exemples : 27 (km/h), 6:00 (min par km ou par 100 m). Vide si inconnu.",
  phases:`<b>Fond</b> : surtout du facile.<br><b>Fond + rythme</b> : un peu d'intensité en plus.<br><b>Prépa objectif</b> : au rythme du jour J.<br><b>Récup</b> : semaine plus légère, une sur quatre.<br><b>On allège</b> : moins de volume pour arriver frais.<br><b>Objectif</b> : la semaine du jour J.`,
  jd:"Sports possibles ce jour-là (rien coché = tous) et moment. Une séance d'un autre sport est convertie, durée équivalente. Midi : 1 h max, sauf sortie longue.",
  renfo:"30 min de gainage et renforcement ce jour-là, en plus de la séance. Pris sur le temps par semaine. Pas de renfo la semaine de l'objectif.",
  aplan:"Ton coach prépare le plan. Touche une séance pour le détail. Un empêchement ? Propose de la décaler ou de l'échanger."};
// Lexique : chaque terme s'ouvre avec (i)
const GLO0=[["EF","facile","Tu peux parler sans être essoufflé. C'est la majorité de l'entraînement."],["souple","tranquille","Encore plus facile que facile."],
  ["tempo","rythme soutenu","Tu peux encore dire quelques mots, pas plus."],["seuil","rythme dur","Tu ne peux plus parler. Tenable environ 30 min."],
  ["allure course","rythme d'objectif","Le rythme prévu le jour de l'objectif."],["vite","vite","Presque à fond, sur un temps court."],["anaérobie","très vite","30 s à 2 min, presque au maximum."],["sprint","sprint","Moins de 20 s, à fond."],
  ["×","séries","3×8 min : 3 efforts de 8 min, avec quelques minutes faciles entre chaque."],
  ["HT","vélo d'intérieur","Home trainer ou vélo de salle."],["éducatifs","exercices de technique","Exercices pour nager mieux : jambes seules, un bras après l'autre, respiration…"],
  ["enchaînée","juste après","Tu cours dès la fin du vélo, sans pause."],["Renfo","renfo","Gainage, squats, fentes, pompes. Sans matériel."],
  ["Activation","réveil musculaire","Séance courte avec quelques accélérations, la veille de l'objectif."],["clé","séance clé","La plus importante de la semaine : ne la saute pas."]];
const KZ={souple:"I1",EF:"I2",tempo:"I3",seuil:"I4",vite:"I5","anaérobie":"I6",sprint:"I7"};   // intensité → zone (le rythme d'objectif dépend de la distance)
const lex=k=>(KZ[k]&&CFG.m?.zones?.[KZ[k]]?.mot)||GLO0.find(g=>g[0]===k)?.[1]||k;   // mot affiché : terme courant de la zone, sinon lexique
const GLO=()=>GLO0.map(g=>KZ[g[0]]?[g[0],lex(g[0]),g[2]]:g);
const maj=t=>t.charAt(0).toUpperCase()+t.slice(1);
const momentDe=(id,s)=>{const J=athOf(id)?.jours_detail||{},di=(pd(s.date).getDay()+6)%7;return(/^Renfo/.test(s.texte)?J[di]?.r:J[di]?.m)||""};
const termes=t=>GLO().filter(g=>g[0]==="×"?/\d×/.test(t):g[0]==="clé"?false:new RegExp(`(^|[^\\p{L}])${g[0]}([^\\p{L}]|$)`,"u").test(t));
const termesH=(t,cle)=>{const l=termes(t);if(cle)l.push(GLO().at(-1));return l.length?`<div class="en-chips">${l.map(g=>`<button type="button" class="en-term" data-en-glo="${esc(g[1])}">${esc(g[1])}<b>i</b></button>`).join("")}</div><p class="en-note en-glo-x" style="margin:0" hidden></p>`:""};
// Texte d'une séance en clair : disciplines en toutes lettres, minutes écrites
// Mots de tous les jours : allure stockée → rythme ressenti
const MOT=()=>[[/éducatifs/g,lex("éducatifs")],[/continu souple/g,`nage ${lex("souple")} sans t'arrêter`],[/allure course/g,lex("allure course")],[/\btempo\b/g,lex("tempo")],[/\bseuil\b/g,lex("seuil")],[/\bsouples\b/g,lex("souple")+"s"],[/\bsouple\b/g,lex("souple")],[/\benchaînée\b/g,lex("enchaînée")+", sans pause"],[/\banaérobie\b/g,lex("anaérobie")],[/\bsprint\b/g,lex("sprint")],[/\bvite\b/g,lex("vite")],[/^Activation/,maj(lex("Activation"))],[/\bEF\b/g,lex("EF")]];
const parts=t=>String(t||"").split(/ \+ (?=(?:N|V|HT|CAP|Renfo) )/);   // « N 40' : éducatifs + 8×100 » reste une seule partie
const mots=t=>MOT().reduce((x,[r,n])=>x.replace(r,n),String(t||""));
const clair=t=>mots(parts(t).map(g=>g.replace(/^N /,"Natation ").replace(/^V /,"Vélo ").replace(/^HT /,"Vélo d'intérieur ").replace(/^CAP /,"Course ")).join(" + ")).replace(/(\d+)'/g,"$1 min").replace(/ : /," | ");
const ZL=new Proxy({},{get:(o,k)=>lex(k)}),ZL0={"allure course":1,souple:1,EF:1,tempo:1,seuil:1,"anaérobie":1,sprint:1,vite:1};
// Zones I1 à I7 : intensité → zone ; % FC seuil et % FC max par zone (Mon modèle › Règles › Zones), et ce que la zone évoque par sport
const ZI={souple:"I1",EF:"I2",tempo:"I3",seuil:"I4","allure course":"I3",vite:"I5","anaérobie":"I6",sprint:"I7"};
const ZR={souple:0,EF:1,tempo:2,"allure course":2.5,seuil:3,vite:4,"anaérobie":5,sprint:6},ix=x=>Object.keys(ZL0).find(k2=>String(x).trim().startsWith(k2))||"EF";
// Blocs d'une séance construite, lus dans le texte : « dont 15' EF, 3×8' seuil récup 2', 3' souple, 10' EF »
const ITEMS=rest=>{if(!/^dont /.test(rest||""))return null;const l=rest.slice(5).split(", ").map(x=>{let m=x.match(/^(\d+)×(\d+)' (.+?) récup (\d+)'$/);if(m)return{n:+m[1],d:+m[2],i:ix(m[3]),r:+m[4]};m=x.match(/^(\d+)' (.+)$/);return m&&ZL0[ix(m[2])]&&m[2].trim().startsWith(ix(m[2]))?{n:1,d:+m[1],i:ix(m[2])}:null});return l.every(Boolean)?l:null};   // ZL.seuil → mot affiché (lexique)
// Repères d'allure (colonne entrainement_athletes.allures)
const ALL=[["v_ef","Vélo | endurance","km/h","27"],["v_max","Vélo | à fond sur 20 km","km/h","33"],["c_ef","Course | endurance","min/km","6:00"],["c_max","Course | à fond sur 5 km","min/km","4:50"],["c_10","Course | à fond sur 10 km","min/km","5:05"],["n_ef","Natation | endurance","min/100 m","2:20"],["n_max","Natation | à fond sur 400 m","min/100 m","1:55"]];
const mmss=s=>{const m=String(s??"").trim().match(/^(\d+)(?:\s*[:'h,.]\s*(\d{1,2}))?/);return m?+m[1]*60+(+(m[2]||0)):null};
const fmss=x=>{const r=Math.round(x);return`${Math.floor(r/60)}:${String(r%60).padStart(2,"0")}`};
const TRI={S:[.75,20,5],M:[1.5,40,10],L:[1.9,90,21.1],XL:[3.8,180,42.2]};
// Allures par intensité : course et natation en s/km ou s/100 m, vélo en km/h
function zones(al,G){al=al||{};const Z={},tri=G?.sport==="tri"?TRI[G.distance]:null;
  let E=mmss(al.c_ef),M=mmss(al.c_max)||(mmss(al.c_10)?mmss(al.c_10)*CFG.m.c10/100:null);const vma=+String(al.vma||"").replace(",",".")||null;if(vma){M??=3600/(vma*CFG.m.vma5k/100);E??=3600/(vma*CFG.m.vmaEF/100)}   // VMA → allures si non saisies
  if(E||M){E??=M*1.25;M??=E*.82;const d=G?.sport==="run"?+G.distance||10:tri?tri[2]:10,rc=M*Math.pow(d/5,.06)*(tri?1.05:1);
    Z.c={u:"/km",EF:E,souple:E*1.06,tempo:M+.5*(E-M),seuil:M+.2*(E-M),vite:M*.95,"anaérobie":M*.88,"allure course":rc,v:3600/E}}
  E=+String(al.v_ef||"").replace(",",".")||null;M=+String(al.v_max||"").replace(",",".")||null;if(E||M){E??=M/1.22;M??=E*1.22;const d=G?.sport==="bike"?+G.distance||100:tri?tri[1]:100,k=d<=40?.75:d<=90?.5:d<=150?.3:.15;
    Z.v={u:" km/h",EF:E,souple:E*.9,tempo:E+.5*(M-E),seuil:E+.85*(M-E),vite:M*1.08,"anaérobie":M*1.2,"allure course":E+k*(M-E),v:E}}
  E=mmss(al.n_ef);M=mmss(al.n_max);const css=mmss(al.i_css);if(css&&!E&&!M){M=css*.97;E=css*CFG.m.cssEF/100}   // CSS → allures natation si non saisies
  if(E||M){E??=M*1.2;M??=E*.83;Z.n={u:"/100 m",EF:E,souple:E*1.05,tempo:M+.5*(E-M),seuil:M+.25*(E-M),vite:M-3,"anaérobie":M-7,"allure course":M+(tri&&tri[0]>=1.9?.55:.3)*(E-M),v:6/E*1000}}
  const ob=al.i_obj,sp=G?.sport==="run"?"c":G?.sport==="bike"?"v":null;if(ob&&sp&&Z[sp]){const v=sp==="v"?+String(ob).replace(",","."):mmss(ob);if(v)Z[sp]["allure course"]=v}   // rythme d'objectif saisi
  return Z}
// Fréquence cardiaque visée : % de la FC seuil (course ou vélo), sinon % de la FC max (Mon modèle › Règles › Zones cardio)
const zoneDe=(x,G)=>x==="allure course"?(G?.sport==="run"&&+G.distance<=10?"I4":"I3"):ZI[x]||"I2";
function fcZ(al,k,x,G){al=al||{};if(k==="n")return"";const s=+(k==="v"?al.i_fcseuilv||al.i_fcseuil*.95:al.i_fcseuil)||0,mx=+al.i_fcmax||0,Z0=CFG.m.zones?.[zoneDe(x,G)],z=s?Z0?.fc:mx?Z0?.fcm:null;
  if(!z||!z[1])return"";const b=s||mx,lo=Math.round(b*z[0]/100),hi=Math.round(b*z[1]/100);return`${lo===hi?Math.min(lo,mx||lo):lo+"–"+hi} bpm`}
const zf=(z,k)=>z.u===" km/h"?`${dec(z[k],z[k]<10?1:0)} km/h`:`${fmss(z[k])}${z.u}`;
const ZK=["EF","tempo","seuil","allure course"],ZN={c:"Course",v:"Vélo",n:"Natation"};
const paceH=(al,G)=>{const Z=zones(al,G),k=Object.keys(Z);return k.length?`<div class="en-pace"><span></span>${["EF","seuil","allure course"].map(x=>`<span class="hint">${ZL[x]}</span>`).join("")}${k.map(s=>`<b>${ZN[s]}</b>${["EF","seuil","allure course"].map(x=>`<span>${zf(Z[s],x)}</span>`).join("")}`).join("")}</div>`:`<span class="hint">Renseigne au moins une allure pour voir les repères.</span>`};
// Cible principale d'une séance pour les aperçus : « I4 ≈ 4:28/km | 155–162 bpm »
const KI=["sprint","anaérobie","vite","allure course","seuil","tempo","souple"];
function cible(al,G,t){t=String(t||"");const m=t.match(/^(N|V|HT|CAP) (?:\d+h\d*|\d+')\s*:?\s*(.*)$/);if(!m)return"";const k=DK[m[1]],it=ITEMS(m[2]),x=it?it.reduce((b,y)=>ZR[y.i]>ZR[b]?y.i:b,"souple"):KI.find(y=>new RegExp(`\\b${y}\\b`).test(t))||"EF";
  const z=zones(al,G)[k],p=x==="sprint"?"":z&&z[x]?zf(z,x):"",c=fcZ(al,k,x,G);return`${zoneDe(x,G)} ${lex(x)}${p||c?" ≈ "+[p,c].filter(Boolean).join(" | "):""}`}
const cibleDe=(id,t)=>{const a=athOf(id);return a?cible(a.allures,mainG(goalsOf(id)),t):""};
// Détail d'une séance : déroulé, allures, distance estimée, lexique
const DK={N:"n",V:"v",HT:"v",CAP:"c"};
const fmn=m=>m>=60?fm(m):`${m} min`;
function detailH(s,id){const a=athOf(id),G=mainG(goalsOf(id)),Z=zones(a?.allures,G),t=s.texte,L=[];let km=0;
  if(/OBJECTIF/.test(t))return`<h2 style="text-transform:none">${esc(t.replace("OBJECTIF : ","Objectif : "))}</h2><span class="hint">Le jour J. Échauffe-toi 15 à 20 min, pars prudemment, mange et bois tôt.</span>`;
  parts(t).forEach(g=>{const m=g.match(/^(N|V|HT|CAP|Renfo) (\d+h\d*|\d+')\s*:?\s*(.*)$/);if(!m){L.push(esc(clair(g)));return}const k=DK[m[1]],z=Z[k],d=dur(m[2]),rest=m[3],nm={N:"Natation",V:"Vélo",HT:"Home trainer",CAP:"Course"}[m[1]];
    if(z)km+=d/60*z.v;const al=x=>{const p=x==="sprint"?"à fond":z&&z[x]?zf(z,x):"",c=fcZ(a?.allures,k,x,G);return` <b>${zoneDe(x,G)}${p||c?" ≈ "+[p,c].filter(Boolean).join(" | "):""}</b>`};
    const it=ITEMS(rest);   // séance construite : blocs les uns après les autres
    if(it){const ez=x=>ZR[x]<=1,txt=it.map((b,j)=>b.n>1?`<b>${b.n} × ${b.d} min ${lex(b.i)}</b>${al(b.i)} avec ${b.r} min ${lex("souple")} entre chaque`:ez(b.i)?`${b.d} min ${lex(b.i)}${al(b.i)}${j===0?" pour te chauffer":j===it.length-1?" pour finir":" pour récupérer"}`:`<b>${b.d} min ${lex(b.i)}</b>${al(b.i)}`);
      L.push(`${nm} ${fmn(d)} : ${txt.join(", puis ")}.`);return}
    const q=rest.match(/(\d+)×\((\d+)' vite \/ (\d+)' lent\)/)||rest.match(/(\d+)×(\d+)'\s*(tempo|seuil|allure course|vite)/),sw=k==="n"&&rest.match(/(\d+)×(\d+)/);
    if(m[1]==="Renfo"){L.push(`Renforcement ${fmn(d)} : 3 tours de gainage 30 s, squats, fentes, pompes.`);return}
    if(sw){const zz=/allure course/.test(rest)?"allure course":/éducatifs/.test(rest)?"tempo":"seuil";L.push(`Natation ${fmn(d)} : 200 m tranquille pour te chauffer${/éducatifs/.test(rest)?", 4×50 m d'exercices de technique":""}, puis <b>${sw[1]}×${sw[2]} m</b> au ${ZL[zz]}${al(zz)} avec 20 s de pause entre chaque, 100 m tranquille pour finir.`);return}
    if(q){const n=+q[1],w=+q[2],x=q[3]&&isNaN(q[3])?q[3]:"vite",r=q[3]&&!isNaN(q[3])?+q[3]:Math.max(1,Math.round(w/2)),blk=n*w+(n-1)*r,free=Math.max(0,d-blk),wu=Math.max(5,Math.round(free*.6/5)*5);
      L.push(`${nm} ${fmn(d)} : ${wu} min faciles pour te chauffer${al("EF")}, puis <b>${n} × ${w} min ${x==="vite"?"vite":"au "+ZL[x]}</b>${al(x)} avec ${r} min faciles entre chaque, ${Math.max(0,d-wu-blk)} min faciles pour finir.`);return}
    const x=/souple/.test(rest)?"souple":/enchaînée/.test(rest)?"EF":/allure course/.test(rest)?"allure course":"EF";L.push(`${nm} ${fmn(d)} ${x==="allure course"?"au "+ZL[x]:"à rythme "+ZL[x]}${al(x)}${/enchaînée/.test(rest)?", juste après le vélo, sans pause":""}.`)});
  const lv=s.effort>=8?"maximal":s.effort>=7?"dur":s.effort>=5?"soutenu":"facile";
  return`<span class="sect">${fdl(pd(s.date))}${momentDe(id,s)?" | "+momentDe(id,s):""} | ${disc(t)}${s.cle?" | séance clé":""}</span><h2 style="text-transform:none">${esc(clair(t))}</h2>
  <span class="hint">${fmn(s.duree||0)} | effort visé ${s.effort}/10 (${lv})${km>=1?` | environ ${dec(km,0)} km`:""}</span>
  ${L.map((x,i)=>`<div class="en-step"><i>${i+1}</i><span>${x}</span></div>`).join("")}${!Object.keys(Z).length?`<span class="hint">Allures pas encore renseignées par ton coach.</span>`:""}${termesH(t,s.cle)}`}
const info=k=>ouvrirPanel(`<div style="display:grid;gap:12px"><p style="margin:0;line-height:1.45">${CFG.info?.[k]?esc(CFG.info[k]).replace(/\n/g,"<br>"):INFO[k]}</p><button class="btn pri" data-close>OK</button></div>`);
const glo=k=>{const g=GLO().find(x=>x[1]===k);if(g)ouvrirPanel(`<div style="display:grid;gap:12px"><h2>${esc(g[1])}</h2><p style="margin:0">${esc(g[2])}</p><button class="btn pri" data-close>OK</button></div>`)};
// clic sur un terme du lexique, où qu'il soit (onglets ou panneau)
document.addEventListener("click",e=>{const b=e.target.closest("[data-en-glo]");if(!b)return;e.stopPropagation();e.preventDefault();const x=b.closest(".en-chips")?.nextElementSibling,g=GLO().find(y=>y[1]===b.dataset.enGlo);
  if(x?.classList.contains("en-glo-x")&&g){x.hidden=false;x.innerHTML=`<b>${esc(g[1])}</b> : ${esc(g[2])}`}else glo(b.dataset.enGlo)},true);

// ---------- générateur de plan ----------
const SPORT={run:{n:"Course à pied",d:[["5","5 km"],["10","10 km"],["21","Semi"],["42","Marathon"],["50","50 km"],["60","60 km"],["70","70 km"]],free:1},tri:{n:"Triathlon",d:[["S","S"],["M","M"],["L","L"],["XL","XL"]]},bike:{n:"Vélo",d:[50,75,100,125,150,175,200,225,250].map(k=>[String(k),k+" km"]),free:1}};
const DEFD={run:"21",tri:"M",bike:"100"},LEVEL=[["deb","Débutant"],["int","Intermédiaire"],["conf","Confirmé"]];
const gLabel=g=>g.sport==="run"?(g.distance==="21"?"Semi-marathon":g.distance==="42"?"Marathon":+g.distance>42?`Ultra ${g.distance} km`:`${g.distance} km`):g.sport==="tri"?`Triathlon ${g.distance}`:`Vélo ${g.distance} km`;
const dur=s=>String(s).split("+").reduce((a,g)=>{const m=g.match(/(?<![×\d])(\d+)h(\d{2})?|(?<![×\d])(\d+)'/);return a+(m?(m[1]?m[1]*60+(+m[2]||0):+m[3]):0)},0);
const effort=s=>/OBJECTIF/.test(s)?8:/seuil|test \d|vite/.test(s)?7:/tempo|allure/.test(s)?5:3;
const disc=s=>/^N /.test(s)?"Natation":/^CAP/.test(s)?"Course":/^Renfo/.test(s)?"Renfo":/^OBJECTIF/.test(s)?"Objectif":"Vélo";
const soften=t=>t.split(" + ").filter((g,i)=>!i||/^(N|CAP|HT|V) |^renfo/i.test(g)).map(g=>/^renfo/i.test(g)?g:(m=>m?`${m[1]} ${fm(Math.max(20,Math.round(dur(g)*(1-CFG.cut/100)/5)*5))} EF`:g)(g.match(/^(N|CAP|HT|V) /))).join(" + ");
const RAISONS=[["fatigue","Fatigue"],["motivation","Pas motivé·e"],["temps","Pas le temps"],["douleur","Douleur"]],RLAB=Object.fromEntries(RAISONS);
const RMSG0={fatigue:"La séance suivante sera plus courte.",motivation:"La séance suivante sera un peu plus longue.",temps:"On ne rattrape pas. La suite ne change pas.",douleur:"Repos. Plus de 3 jours : consulte un médecin."};
// Applique les messages du coach (CFG.msg) par-dessus les textes d'origine
function appliquerMsg(){for(const k in FEU0)FEU[k][2]=FEU0[k][2];for(const k in RMSG0)RMSG[k]=RMSG0[k]}   // messages d'origine
const RMSG={fatigue:"La séance suivante sera plus courte.",motivation:"La séance suivante sera un peu plus longue.",temps:"On ne rattrape pas. La suite ne change pas.",douleur:"Repos. Plus de 3 jours : consulte un médecin."};
const boost=(t,plus)=>t.replace(/^(N|CAP|HT|V) (\d+h\d*|\d+')/,(m0,dsc,d0)=>`${dsc} ${fm(dur(d0)+plus)}`);
// Séance suivante selon le ressenti du jour : douleur ou feu rouge → repos ; fatigue ou feu orange → plus courte ; manque de motivation → un peu plus longue
function adaptSuite(nx,r,se){if(!r||!nx)return{t:nx?.texte,pq:""};const f=r.faite?r.feu:null,ra=r.raison;
  if(ra==="douleur"||f==="rouge")return{t:"Repos ou 20' de mobilité",pq:ra==="douleur"?"douleur":"feu rouge"};
  if(ra==="fatigue"||f==="orange")return{t:soften(nx.texte),pq:ra==="fatigue"?"fatigue":"feu orange"};
  if(ra==="motivation"){const manque=(se?.duree||0)-(r.faite?(r.duree_reelle??se.duree):0),plus=Math.min(Math.round(manque/2/5)*5,Math.round((nx.duree||0)*.25/5)*5);if(plus>0)return{t:boost(nx.texte,plus),pq:`+${fm(plus)} pour compenser`}}
  return{t:nx.texte,pq:""}}
const mainG=gs=>gs.find(g=>g.principal)||gs[0];
// Nombre de séances par semaine : le plus petit de (jours dispo, maximum du niveau, temps ÷ durée visée), 3 minimum
const nbSeances=a=>{const j=(a.jours||[]).length,M_=CFG.m;return Math.min(j,Math.max(3,Math.min(M_.maxSes[a.niveau]??j,Math.floor((+a.heures||0)*60/Math.max(15,M_.vise)))))};
// Jours remplis : le jour long d'abord, puis le jour le plus éloigné des jours déjà pris (séances bien réparties)
function choisirJours(l,L,n){if(n>=l.length)return l;const pris=[L],ec=(x,y)=>{const d=Math.abs(x-y);return Math.min(d,7-d)};
  while(pris.length<n){const r=l.filter(d=>!pris.includes(d));pris.push(r.reduce((b,d)=>Math.min(...pris.map(p=>ec(d,p)))>Math.min(...pris.map(p=>ec(b,p)))?d:b))}
  return pris.sort((x,y)=>x-y)}
function gen(a,goals,offs){const M_=CFG.m,G=mainG(goals),st0=monday(pd(a.debut)),race=pd(G.date),N=Math.max(4,Math.round((monday(race)-st0)/6048e5)+1),raceDi=(race.getDay()+6)%7,km=+G.distance||0;
  const big=G.sport==="tri"?["L","XL"].includes(G.distance):G.sport==="run"?km>=42:km>=150,taper=big||(G.sport==="tri"?G.distance==="M":G.sport==="run"?km>=21:km>=100)?2:1,R=N-1-taper,base=R-Math.round(R*M_.spec/100);
  const ph=[],rN=Math.max(2,M_.recupN|0);for(let i=0;i<N;i++){let x=i===N-1?"Course":i>=R?"Affûtage":i>=base?"Spécifique":base>=6&&i>=Math.ceil(base/2)?"Base 2":base>=6?"Base 1":"Base";if(i<R-1&&i%rN===rN-1)x="Récup";ph.push(x)}
  const f0=(M_.vol[a.niveau]??65)/100,pk=M_.pic/100,load=ph.map((x,i)=>i).filter(i=>!["Récup","Affûtage","Course"].includes(ph[i])),H=+a.heures,vol=[];let ll=H*f0;
  ph.forEach((x,i)=>{if(load.includes(i)){ll=H*(f0+(pk-f0)*load.indexOf(i)/Math.max(1,load.length-1));vol.push(ll)}else if(x==="Récup")vol.push(ll*M_.recupPct/100);else if(x==="Affûtage")vol.push(H*pk*(i===R?(taper===1?M_.taperSeul:M_.taper1):M_.taperFin)/100);else vol.push(H*.35)});
  const dispo=[...a.jours].sort((x,y)=>x-y),L=dispo.includes(a.jour_long)?a.jour_long:dispo.at(-1),sp=G.sport,days=choisirJours(dispo,L,nbSeances(a));   // jours dispo ≠ jours remplis
  // Préférences par jour (jours_detail) : s = sports possibles (vide = tous), m = moment, r = renfo (moment) ; midi = 1h max
  const JD=a.jours_detail||{},ok=(di,k)=>{const l=JD[di]?.s;return!l?.length||l.includes(k==="HT"?"V":k)},RF=[0,1,2,3,4,5,6].filter(di=>JD[di]?.r),srt=k=>l=>[...l.filter(d=>ok(d,k)),...l.filter(d=>!ok(d,k))];
  const weeks=ph.map((x,i)=>{const m=Math.max(vol[i]*60*.5,vol[i]*60-(x==="Course"?0:M_.renfo*RF.length)),ses=[],q2=!["Récup","Course"].includes(x),g=x==="Base 1"||x==="Base"?0:x==="Base 2"?1:x==="Spécifique"?2:3;
    const intDe=t=>t.st?(t.bl||[]).filter(b=>b.b==="exo").reduce((x,b)=>ZR[b.i]>ZR[x]?b.i:x,"EF"):KI.find(y=>new RegExp(`\\b${y}\\b`).test(t.c||""))||"EF",PI=[["vite","tempo","anaérobie","sprint"],["seuil","tempo"],["allure course"],["allure course","seuil"]][g];
    const deSport=(t,sp0)=>sp0==="V"?["V","HT"].includes(t.s):t.s===sp0;
    const QT=(sp0,d)=>{const L0=(CFG.types||[]).filter(t=>["spe","both"].includes(t.k)&&deSport(t,sp0)),L1=L0.filter(t=>PI.includes(intDe(t))),t=(L1.length?L1:L0)[i%Math.max(1,(L1.length?L1:L0).length)];
      if(!t){const c=CFG0.q[sp0==="HT"?"V":sp0][g];return sp0==="N"?`N ${fm(d)} : ${c}`:`${sp0==="V"?"HT":sp0} ${fm(d)} ${c}`}
      if(!t.st)return t.s==="N"?`N ${fm(d)} : ${t.c}`:`${t.s} ${fm(d)} ${t.c}`;
      return txtType(ajuste(t,d))};   // échauffement et retour au calme ajustés au temps de la séance
    const VF=(+M_.varF||0)/100,rnd=x=>{const y=Math.sin(x)*43758.5453;return(y-Math.floor(y))*2-1},sd=String(a.membre_id??"")+a.debut,h0=[...sd].reduce((h,c)=>(h*31+c.charCodeAt(0))%9973,7);
    const vf=(k,j,n)=>{const r=rnd(h0+i*97.3+k*13.7+j*7.1),sg=(j+(rnd(h0+i*31.7+k*5.3)>0?1:0))%2?1:-1;return n>1?1+VF*sg*(.5+Math.abs(r)/2)*(n%2&&j===n-1?0:1):1+VF*r};   // une plus longue, une plus courte (± 50 à 100 % de varF) ; stable à chaque calcul
    let nf=0;const FT=(sp0,d,def)=>{const L=(CFG.types||[]).filter(t=>["fond","both"].includes(t.k)&&!t.cle&&deSport(t,sp0));if(!L.length)return def;const t=L[(i+nf++)%L.length];
      if(!t.st)return t.s==="N"?`N ${fm(d)} : ${t.c||"continu souple"}`:`${t.s} ${fm(d)} ${t.c||"EF"}`;return txtType(ajuste(t,d))};
    const others=srt(sp==="run"?"CAP":sp==="bike"?"V":"N")(days.filter(d=>d!==L)),after=days.includes((L+1)%7)&&ok((L+1)%7,"CAP")?(L+1)%7:null,add=(di,t,mn,cle)=>ses.push({di,t,min:mn,cle});
    if(sp==="run"){const lg=Math.min(km<=10?80:km<=21?110:km<=42?150:Math.min(240,150+(km-42)*3),m*M_.longC/100),n=others.length-1;add(L,`CAP ${fm(r5(lg))} EF`,r5(lg),true);
      if(others.length){const d=r5(m*M_.qual/100);add(others[0],q2?QT("CAP",d):`CAP ${fm(d)} EF`,d,q2)}others.slice(1).forEach((di,j)=>{const d=r5(Math.min(lg*.85,(m-lg-m*M_.qual/100)/Math.max(1,n))*vf(1,j,n));add(di,FT("CAP",d,`CAP ${fm(d)} EF`),d,false)})}
    else if(sp==="bike"){const lg=Math.min(Math.min(420,Math.max(120,km*2.2)),m*M_.longV/100),n=others.length-1;add(L,`V ${fm(r5(lg))} EF`,r5(lg),true);
      if(others.length){const d=r5(m*M_.qual/100);add(others[0],q2?QT("V",d):`V ${fm(d)} souple`,d,q2)}others.slice(1).forEach((di,j)=>{const rf=!RF.length&&j===n-1&&g<2,d=r5(Math.min(lg*.85,(m-lg-m*M_.qual/100)/Math.max(1,n))*vf(2,j,n));add(di,rf?`Renfo ${M_.renfo}' + gainage`:FT("V",d,`V ${fm(d)} EF`),rf?M_.renfo:d,false)})}
    else{const sh={N:M_.tri.N/100,V:M_.tri.V/100,CAP:M_.tri.CAP/100},k={Natation:"N",Vélo:"V","Course à pied":"CAP"}[a.point_faible];if(k){sh[k]+=M_.pf/100;sh[k==="V"?"CAP":"V"]-=M_.pf/100}
      const rot=others.filter(d=>d!==after).map((d,j)=>[d,["N","CAP","V","N","CAP"][j%5]]);
      rot.forEach((r,j)=>{if(ok(r[0],r[1]))return;const l=rot.findIndex((z,y)=>y>j&&ok(r[0],z[1])&&ok(z[0],r[1]));if(l>0)[r[1],rot[l][1]]=[rot[l][1],r[1]];else r[1]=["N","CAP","V"].find(k2=>ok(r[0],k2))||r[1]});   // sport du jour selon les préférences
      const nN=rot.filter(r=>r[1]==="N").length||1,nV=rot.filter(r=>r[1]==="V").length,nC=rot.filter(r=>r[1]==="CAP").length;
      const Vt=m*sh.V,Ct=m*sh.CAP,brick=r5(Math.min(G.distance==="XL"?60:45,Math.max(10,Ct*.15))),vL=r5(nV?Vt*.7:Vt),cL=after!=null?r5((Ct-brick)*.45):0;
      add(L,`V ${fm(vL)} EF + CAP ${fm(brick)} enchaînée`,vL+brick,true);if(after!=null)add(after,`CAP ${fm(cL)} EF`,cL,true);let qN=0,qC=0,qV=0,jN=0,jC=0,jV=0;
      rot.forEach(([di,kk])=>{if(kk==="N"){const d=r5(m*sh.N/nN*vf(3,jN++,nN));add(di,!qN&&q2?QT("N",d):FT("N",d,`N ${fm(d)} : continu souple`),d,!qN);qN=1}
        else if(kk==="CAP"){const d=r5((Ct-brick-cL)/Math.max(1,nC)*vf(4,jC++,nC));add(di,!qC&&q2?QT("CAP",d):FT("CAP",d,`CAP ${fm(d)} EF`),d,false);qC=1}
        else{const d=r5(Math.min(vL*.85,(Vt-vL)/Math.max(1,nV))*vf(5,jV++,nV));add(di,!qV&&q2?QT("V",d):FT("V",d,`V ${fm(d)} EF`),d,false);qV=1}})}
    // sport non souhaité ce jour → autre sport possible, durée équivalente ; midi → 1h max (hors sortie longue)
    ses.forEach((s,j)=>{const mm=s.t.match(/^(N|V|HT|CAP) (\d+h\d*|\d+')\s*:?\s*(.*)$/);if(!mm||parts(s.t).length>1)return;let k=mm[1],d=dur(mm[2]),t=s.t;
      if(!ok(s.di,k)){const al=["CAP","V","N"].find(z=>ok(s.di,z)),q=/dont|×/.test(mm[3]);d=r5(d*({CAP:{V:1.3,N:.8},V:{CAP:.7,N:.6},HT:{CAP:.7,N:.6},N:{V:1.4,CAP:1}}[k][al]||1));k=al;
        t=q?QT(al,d):al==="N"?`N ${fm(d)} : continu souple`:`${al} ${fm(d)} EF`}
      if(JD[s.di]?.m==="midi"&&s.di!==L&&d>M_.midi){t=t.replace(/^(N|V|HT|CAP) (\d+h\d*|\d+')/,(z0,z)=>`${z} ${fm(M_.midi)}`);d=M_.midi}
      const mn=M_.minD[k==="HT"?"V":k];if(mn&&d<mn){t=t.replace(/^(N|V|HT|CAP) (\d+h\d*|\d+')/,(z0,z)=>`${z} ${fm(mn)}`);d=mn}   // durée minimale du sport
      ses[j]={...s,t,min:d}});
    if(x!=="Course")RF.forEach(di=>add(di,`Renfo ${M_.renfo}' + gainage`,M_.renfo,false));ses.sort((p,q)=>p.di-q.di||/^Renfo/.test(p.t)-/^Renfo/.test(q.t));
    if(x==="Course"){ses.length=0;days.filter(d=>d<raceDi).slice(-3).forEach((di,j)=>{const t=(CFG.fin[sp]||CFG.fin.tri||[])[j%3]||"";add(di,t,dur(t)||25,false)});add(raceDi,`OBJECTIF : ${G.titre}`,0,true)}
    return{w:i+1,mon:addD(st0,i*7),phase:x,ses}});
  goals.filter(g=>g!==G).forEach(g=>{const d=pd(g.date),wi=Math.round((monday(d)-st0)/6048e5);if(wi<0||wi>=N-1)return;const w=weeks[wi],gd=(d.getDay()+6)%7;
    w.ses=w.ses.filter(s=>s.di<gd).map(s=>{const t=s.di===gd-1?`${s.t.split(" ")[0]} 30' souple`:soften(s.t);return{...s,t,min:dur(t),cle:false}});w.ses.push({di:gd,t:`OBJECTIF : ${g.titre}`,min:0,cle:true})});
  offs.forEach(o=>{if(!o.du||!o.au)return;const a1=pd(o.du),b1=pd(o.au);weeks.forEach(w=>{w.ses=w.ses.filter(s=>{const dd=addD(w.mon,s.di);return dd<a1||dd>b1||/OBJECTIF/.test(s.t)})})});
  return weeks}

// ---------- données ----------
let D={ath:[],obj:[],off:[],ses:[],res:[],ref:[],dem:[],drp:[]};
E.charger=async()=>{if(!sb)return;const t=n=>sb.from(n).select("*").then(r=>r.error?[]:r.data||[],()=>[]);
  const [rg,ath,obj,off,ses,res,ref,dem,drp]=await Promise.all(["reglages_entrainement","entrainement_athletes","objectifs","indisponibilites","seances","ressentis","reflexes_jours","demandes_seances","demandes_reperes"].map(t));
  CFG=Object.assign(JSON.parse(JSON.stringify(CFG0)),rg[0]?.data||{});const M0=JSON.parse(JSON.stringify(CFG0.m)),m1=CFG.m||{};
  CFG.m={...M0,...m1};for(const k of ["vol","tri","maxSes","minD"])CFG.m[k]={...M0[k],...(m1[k]||{})};CFG.q={...CFG0.q,...(CFG.q||{})};if(!Array.isArray(CFG.glo))CFG.glo=JSON.parse(JSON.stringify(GLO0));CFG.info=CFG.info||{};CFG.msg=CFG.msg||{};CFG.glo.forEach(g=>{if(g[0]==="allure course"&&g[1]==="rythme de course")g[1]="rythme d'objectif"});
  CFG.m.zones=Object.fromEntries(Object.entries(M0.zones).map(([z,v])=>[z,{...v,...(m1.zones?.[z]||{})}]));if(!(CFG.m.zones.I7.fcm[1]>0))CFG.m.zones.I7={...CFG.m.zones.I7,fc:[110,110],fcm:[100,100]};for(const k of ["types","ind"])if(!Array.isArray(CFG[k]))CFG[k]=JSON.parse(JSON.stringify(CFG0[k]));
  if(Array.isArray(CFG.fin))CFG.fin={...JSON.parse(JSON.stringify(CFG0.fin)),tri:CFG.fin};else CFG.fin={...JSON.parse(JSON.stringify(CFG0.fin)),...(CFG.fin||{})};
  CFG.types.forEach(t=>{if(!t.k)t.k=t.st||/dont|×/.test(t.c||"")?"spe":"fond";if(t.st&&!t.bl){t.bl=[{b:"ech",i:"EF",d:+t.ech||15},{b:"exo",n:+t.n||1,d:+t.w||10,i:t.i||"EF",r:+t.r||2},{b:"rac",i:"EF",d:+t.rac||10}];["ech","n","w","i","r","rac"].forEach(k=>delete t[k])}});   // anciennes séances types
for(const id of ["obj","vma"])if(!CFG.ind.some(x=>x.id===id))CFG.ind.unshift(JSON.parse(JSON.stringify(CFG0.ind.find(x=>x.id===id))));appliquerMsg();CFG.habits.forEach((h,i)=>{if(!h.id)h.id=REF0[i]&&!CFG.habits.some(x=>x.id===REF0[i])?REF0[i]:"h"+i+"_"+(h.ic||"x")});
  ref.forEach(r=>{if(r.ref==null&&r.idx!=null)r.ref=REF0[r.idx]});D={ath,obj,off,ses:ses.sort((a,b)=>a.date.localeCompare(b.date)),res,ref,dem:dem.sort((a,b)=>String(b.cree_le).localeCompare(String(a.cree_le))),drp:drp.sort((a,b)=>String(b.cree_le).localeCompare(String(a.cree_le)))};
  if(window.MOCK&&!window.MOCK.enDemo)demo()};
E.coachVue=()=>!!S.moi?.coach;
E.apercu=null;const AID=()=>E.apercu??me();
E.athleteVue=()=>E.apercu!=null||D.ath.some(a=>a.membre_id===me()&&a.statut!=="brouillon");
const athOf=id=>D.ath.find(a=>a.membre_id===id),goalsOf=id=>D.obj.filter(o=>o.membre_id===id).sort((a,b)=>a.date.localeCompare(b.date)),offsOf=id=>D.off.filter(o=>o.membre_id===id),sesOf=id=>D.ses.filter(s=>s.membre_id===id),resOf=sid=>D.res.find(r=>r.seance_id===sid),demOf=id=>D.dem.filter(x=>x.membre_id===id),attente=id=>demOf(id).filter(x=>x.statut==="en_attente");

// ---------- feux, points, badges ----------
const feu=c=>c.douleur||c.fatigue>=CFG.fatRed||(c.fatigue>=CFG.fatOrange&&c.sommeil==="mauvais")?"rouge":c.effort-c.x>=CFG.orangeUp||c.fatigue>=CFG.fatOrange||c.sommeil==="mauvais"?"orange":c.x-c.effort>=CFG.bonusDown&&c.fatigue<=2?"bonus":"vert";
const FEU0={vert:["Feu vert","var(--ok)","La suite ne change pas."],orange:["Feu orange","var(--warn)","La séance suivante sera facile et plus courte."],rouge:["Feu rouge","var(--red)","Repos ou 20 min d'étirements. Douleur plus de 3 jours : médecin."],bonus:["Bonus","#2b5f8a","C'était facile : la suite ne change pas."]};
const FEU={vert:["Feu vert","var(--ok)","La suite ne change pas."],orange:["Feu orange","var(--warn)","La séance suivante sera facile et plus courte."],rouge:["Feu rouge","var(--red)","Repos ou 20 min d'étirements. Douleur plus de 3 jours : médecin."],bonus:["Bonus","#2b5f8a","C'était facile : la suite ne change pas."]};
const fait=s=>(r=>r?.faite?(r.duree_reelle??s.duree??0):0)(resOf(s.id));
const xpOf=(s,m)=>CFG.xpBase+Math.round((m??s.duree??0)/CFG.xpDiv);
const grade=x=>{const G=[...CFG.grades].sort((a,b)=>a[1]-b[1]),g=G.filter(g=>x>=g[1]).pop()||G[0];return{g,n:G[G.indexOf(g)+1]}};
function suiviDe(id){const a=athOf(id),ses=sesOf(id),t0=auj(),st0=monday(pd(a?.debut||iso(t0))),wk=s=>Math.floor((pd(s.date)-st0)/6048e5)+1,TW=Math.floor((t0-st0)/6048e5)+1;
  const passe=ses.filter(s=>pd(s.date)<t0&&s.duree>0),ok1=s=>resOf(s.id)?.faite,wks=[];
  for(let w=1;w<TW;w++){const l=passe.filter(s=>wk(s)===w);if(!l.length)continue;const pl=l.reduce((x,s)=>x+s.duree*s.effort,0),re=l.filter(ok1).reduce((x,s)=>x+fait(s)*(resOf(s.id).effort||s.effort),0);wks.push({w,pl,re,ok:l.filter(ok1).length,n:l.length,hp:l.reduce((x,s)=>x+s.duree,0)/60,hr:l.reduce((x,s)=>x+fait(s),0)/60,km:l.reduce((x,s)=>x+(+resOf(s.id)?.km||0),0)})}
  let streak=0;wks.forEach(w=>streak=w.ok>=w.n-1?streak+1:0);
  const l2=passe.filter(s=>wk(s)>=TW-2),l4=passe.filter(s=>wk(s)>=TW-4),reg=l2.length?l2.filter(ok1).length/l2.length:1,reg4=l4.length?Math.round(100*l4.filter(ok1).length/l4.length):null;
  const refs=D.ref.filter(r=>r.membre_id===id),byDay={};refs.forEach(r=>byDay[r.jour]=(byDay[r.jour]||0)+1);const habDays=Object.values(byDay).filter(n=>n>=2).length;
  const xp=passe.filter(ok1).reduce((x,s)=>x+xpOf(s,fait(s)),0)+wks.filter(w=>w.ok>=w.n-1).length*CFG.xpWeek+refs.length*CFG.xpHab;
  const fx=passe.map(s=>{const r=resOf(s.id);return r?.faite?{s,f:r.feu,p:r.duree_reelle!=null&&r.duree_reelle<s.duree}:{s,f:null}});const last=[...fx].reverse().find(x=>x.f);
  const orange=fx.filter(x=>wk(x.s)===TW-1&&x.f==="orange").length;
  return{a,ses,TW,wk,wks,streak,reg,reg4,habDays,xp,fx,last:last?.f||null,orange,st0}}
const decision=s=>s.orange>=3?["Semaine de récup","3 feux orange","var(--warn)"]:s.reg<CFG.regLow/100?["Semaine refaite",`assiduité < ${CFG.regLow} %`,"var(--red)"]:s.reg<CFG.regHigh/100?["Volume maintenu",`assiduité ${CFG.regLow}-${CFG.regHigh} %`,"var(--warn)"]:["Progression normale",`assiduité ${Math.round(s.reg*100)} %`,"var(--ok)"];
function badges(id){const s=suiviDe(id),faits=s.ses.filter(x=>resOf(x.id)?.faite),B=[];
  CFG.badges.forEach(b=>{if(b.t==="velo"||b.t==="cap"){const re=b.t==="velo"?/^V (\S+)/:/^CAP (\S+)/,hit=l=>l.some(x=>{const m=x.texte.match(re);return m&&dur(m[1])>=b.v});if(hit(s.ses))B.push({n:b.n,s:fm(b.v),ok:hit(faits)})}
    else if(b.t==="sem")B.push({n:b.n,s:"×"+b.v,ok:s.streak>=b.v});else if(b.t==="ref")B.push({n:b.n,s:b.v+"j",ok:s.habDays>=b.v});else goalsOf(id).forEach(g=>B.push({n:`${b.n} : ${g.titre}`,s:"★",ok:jx(g.date)<0}))});return B}
const medals=B=>B.length?`<div class="en-medals">${B.map(b=>`<div class="en-medal ${b.ok?"ok":"no"}"><i>${esc(b.s)}</i><span>${esc(b.n)}</span></div>`).join("")}</div>`:`<p class="hint">Aucun badge.</p>`;

// ---------- écritures ----------
async function sauverAthlete(id,draft){const a={membre_id:id,coach_id:me(),heures:draft.heures,jours:draft.jours,jour_long:draft.jour_long,niveau:draft.niveau,point_faible:draft.point_faible,debut:draft.debut,reflexes:(draft.reflexes||["leg","prot","sun"]).map(rid),allures:draft.allures||{},jours_detail:draft.jours_detail||{},statut:athOf(id)?.statut||"brouillon"};
  await q(sb.from("entrainement_athletes").upsert(a),"Athlète");
  await q(sb.from("objectifs").delete().eq("membre_id",id),"Objectifs");if(draft.goals.length)await q(sb.from("objectifs").insert(draft.goals.map(g=>({membre_id:id,titre:g.titre,sport:g.sport,distance:g.distance,date:g.date,principal:!!g.principal}))),"Objectifs");
  await q(sb.from("indisponibilites").delete().eq("membre_id",id),"Indisponibilités");const of=draft.offs.filter(o=>o.du&&o.au);if(of.length)await q(sb.from("indisponibilites").insert(of.map(o=>({membre_id:id,du:o.du,au:o.au,motif:o.motif||null}))),"Indisponibilités")}
// Recalcule les séances à partir de demain (passé et ressentis gardés). Plan déjà publié → « modifié » (visible), sinon brouillon.
async function generer(id,draft){const weeks=gen(draft,draft.goals,draft.offs),t0=iso(auj()),st=athOf(id)?.statut;
  await q(sb.from("seances").delete().eq("membre_id",id).gt("date",t0),"Séances");
  const rows=weeks.flatMap(w=>w.ses.map(s=>({membre_id:id,date:iso(addD(w.mon,s.di)),texte:s.t,duree:s.min,effort:effort(s.t),cle:!!s.cle,phase:w.phase,modifiee:false}))).filter(r=>r.date>t0);
  if(rows.length)await q(sb.from("seances").insert(rows),"Séances");await statut(id,st==="publie"||st==="modifie"?"modifie":"brouillon")}
const statut=(id,s)=>q(sb.from("entrainement_athletes").update({statut:s}).eq("membre_id",id),"Statut");
const sauverCfg=()=>q(sb.from("reglages_entrainement").upsert({id:1,data:CFG}),"Réglages");
async function rel(){try{await E.charger()}catch(e){}render()}

// =====================================================================
// COACH
// =====================================================================
const C={det:new Set(),top:"ath",sel:null,sub:"suivi",draft:null,sim:100};
const chipsH=(opts,on,attr,dis)=>`<div class="en-chips">${opts.map(o=>`<button type="button" ${attr}="${esc(o[0])}" aria-pressed="${on(o[0])}" ${dis&&dis(o[0])?"disabled":""}>${esc(o[1])}</button>`).join("")}</div>`;
function draftDe(id){const a=athOf(id)||{},g=goalsOf(id);return{heures:+a.heures||6,jours:a.jours||[1,3,6],jour_long:a.jour_long??6,niveau:a.niveau||"deb",point_faible:a.point_faible||"Aucun",debut:a.debut||iso(monday(addD(auj(),7))),reflexes:a.membre_id?refsDe(a):["leg","prot","sun"],allures:{...(a.allures||{})},jours_detail:JSON.parse(JSON.stringify(a.jours_detail||{})),
  goals:g.length?g.map(x=>({...x})):[{titre:"Mon objectif",sport:"run",distance:"21",date:iso(addD(auj(),112)),principal:true}],offs:offsOf(id).map(o=>({...o}))}}
E.renderCoach=()=>{const el=$("#coach");if(!el)return;E.apercu=null;
  if(C.top!=="modele")C.top="ath";
  let h=`<div class="en-tabs" role="tablist"><button data-en-top="ath" aria-selected="${C.top==="ath"}">Mes athlètes</button><button data-en-top="modele" aria-selected="${C.top==="modele"}">Mon modèle${mdSale()?" •":""}</button></div>`;
  h+=C.top==="modele"?monModele():C.sel==null?coachListe():coachFiche();el.innerHTML=h;plier(el);dessiner()};
function plier(root){root.querySelectorAll("[data-en-fold]").forEach(c=>{const k=c.dataset.enFold,d=document.createElement("details"),s=document.createElement("summary"),head=c.firstElementChild,h2=head.tagName==="H2"?head:head.querySelector("h2");
  d.className="card en-det";d.dataset.enDet=k;d.open=C.det.has(k);s.appendChild(h2);if(head!==h2&&!head.textContent.trim()&&!head.querySelector("button"))head.remove();d.appendChild(s);while(c.firstChild)d.appendChild(c.firstChild);c.replaceWith(d)})}
document.addEventListener("toggle",e=>{const d=e.target;if(d.dataset?.enDet){d.open?C.det.add(d.dataset.enDet):C.det.delete(d.dataset.enDet);if(d.open)requestAnimationFrame(dessiner)}},true);
function coachListe(){const l=D.ath.filter(a=>a.coach_id===me()||S.moi?.coach);
  return l.map(a=>{const s=suiviDe(a.membre_id),G=mainG(goalsOf(a.membre_id));return`<button class="card" style="text-align:left;width:100%" data-en-ath="${a.membre_id}"><div class="en-ttl"><h2>${esc(prenomDe(a.membre_id))}</h2><span style="display:flex;gap:6px;flex-wrap:wrap;justify-content:flex-end">${attente(a.membre_id).length?`<span class="pill" style="background:var(--warn);color:#fff">${attente(a.membre_id).length} demande${attente(a.membre_id).length>1?"s":""}</span>`:""}<span class="pill">${a.statut==="publie"?"Publié":a.statut==="modifie"?"À republier":"Brouillon"}</span></span></div>
    <span class="hint">${G?`${esc(G.titre)} | J-${jx(G.date)}`:"Objectif à définir"}</span><div class="en-kpi"><span><strong>${s.reg4==null?"–":s.reg4+" %"}</strong>assiduité</span><span><strong>${s.last?`<span class="en-dot" style="background:${FEU[s.last][1]}"></span>`:"–"}</strong>dernier feu</span><span><strong>${s.streak}</strong>sem. pleines</span></div></button>`}).join("")
    +`<button class="btn sec" data-en-add>+ Ajouter un athlète</button>`}
function membresAjout(){const base=S.complets?.length?S.complets:S.membres;return base.filter(m=>(m.actif??true)&&!athOf(m.id))}
function coachFiche(){const id=C.sel,a=athOf(id),G=mainG(goalsOf(id));
  let h=`<button class="btn sec small" style="justify-self:start" data-en-back>‹ Mes athlètes</button><div class="en-hero"><div><h2>${esc(prenomDe(id))}</h2><span class="hint">${G?esc(G.titre+" | "+gLabel(G)):""}</span></div><div class="en-j">${G?"J-"+jx(G.date):""}</div></div>
  <button class="btn sec" data-en-voir="${id}">Voir son onglet Entraînement</button>${demandesCoach(id)}${demandesRep(id)}<div class="en-tabs">${[["suivi","Suivi"],["obj","Paramétrage"],["plan","Plan généré"],["cal","Calendrier"]].map(x=>`<button data-en-sub="${x[0]}" aria-selected="${C.sub===x[0]}">${x[1]}</button>`).join("")}</div>`;
  if(C.sub==="suivi")h+=coachSuivi(id);else if(C.sub==="obj")h+=coachObj(id);else if(C.sub==="cal")h+=coachCal(id);else h+=coachPlan(id,a);return h}
function coachSuivi(id){const s=suiviDe(id),D2=decision(s),cnt=f=>s.fx.filter(x=>x.f===f).length;let h="";
  if(s.wks.length){const mx=Math.max(...s.wks.map(w=>Math.max(w.pl,w.re)))||1;
    h+=`<div class="card" style="border-left:5px solid ${D2[2]}"><span class="sect">Semaine prochaine</span><h2>${D2[0]}</h2><span class="hint">${D2[1]}</span></div>
    <div class="card"><div class="en-kpi"><span><strong>${s.reg4??"–"} %</strong>assiduité 4 sem.</span><span><strong>${s.fx.filter(x=>x.f).length}/${s.fx.length}</strong>séances</span><span><strong>${cnt("vert")+cnt("bonus")}|${cnt("orange")}|${cnt("rouge")}</strong>feux V|O|R</span></div></div>
    <div class="card"><h2>Charge prévue / réalisée</h2>${s.wks.map(w=>`<div class="en-row"><b>S${w.w}<small style="display:block;font:500 11px var(--mono);color:var(--muted)">${fwk(addD(s.st0,(w.w-1)*7))}</small></b><div class="en-bar"><u style="width:${100*w.pl/mx}%"></u><i style="width:${100*w.re/mx}%"></i></div><span style="text-align:right">${w.ok}/${w.n}</span></div>`).join("")}<span class="hint">Clair : charge prévue (durée × effort). Rouge : réalisée. À droite : séances faites.</span></div>
    <div class="card"><h2>Derniers ressentis</h2>${s.fx.slice(-5).reverse().map(x=>`<div><span class="hint">${fdl(pd(x.s.date))}</span><br>${esc(clair(x.s.texte))}<br><span class="en-dot" style="background:${x.f?FEU[x.f][1]:"var(--red)"}"></span>${x.f?FEU[x.f][0]+(x.p?" | en partie":""):"Manquée"}${resOf(x.s.id)?.raison?` | ${RLAB[resOf(x.s.id).raison].toLowerCase()}`:""}</div>`).join("")}</div>`}
  else h+=`<div class="card"><p class="hint" style="margin:0">Pas encore de ressenti.</p></div>`;
  if(sesOf(id).length)h+=`<div class="card" data-en-fold="xp"><div class="en-ttl"><h2>Évolution des points</h2></div><div class="en-fig" style="min-height:220px"><svg id="en-xp"></svg></div>
    <span class="hint"><span class="en-dot" style="background:var(--ink)"></span>réalisé <span class="en-dot" style="background:var(--red)"></span>projection 100 % <span class="en-dot" style="background:var(--warn)"></span>70 %</span></div>
    <div class="card" data-en-fold="cvol"><div class="en-ttl"><h2>Volume par semaine</h2>${chipsH([["h","Heures"],["km","Km"]],v=>A.unit===v,"data-en-unit")}</div><div class="en-fig" style="min-height:200px"><svg id="en-cvol"></svg></div><span class="hint" id="en-cvol-l"></span></div>
    <div class="card" data-en-fold="cbd"><h2>Badges</h2>${medals(badges(id))}</div>
    ${s.wks.length?`<div class="card" data-en-fold="cfx"><h2>Feux semaine par semaine</h2><div class="en-fg">${s.wks.map(w=>`<div><span style="width:auto;height:auto">S${w.w}</span>${s.fx.filter(x=>s.wk(x.s)===w.w).map(x=>`<span style="background:${x.f?FEU[x.f][1]:"transparent"};${x.f?"":"border:2px solid var(--red)"}"></span>`).join("")}</div>`).join("")}</div><span class="hint">Cercle vide : séance manquée.</span></div>`:""}`;
  return h}
// Demandes de l'athlète (décaler, intervertir) : le coach accepte ou refuse
const libDem=x=>{const s=D.ses.find(y=>y.id==x.seance_id),o=D.ses.find(y=>y.id==x.autre_seance_id);if(!s)return"Séance supprimée";
  return`<b>${fdl(pd(s.date))}</b> | ${esc(clair(s.texte))}<br>${x.type==="intervertir"?`⇄ échanger avec <b>${o?fdl(pd(o.date)):"?"}</b>${o?` | ${esc(clair(o.texte))}`:""}`:`→ décaler au <b>${x.nouvelle_date?fdl(pd(x.nouvelle_date)):"?"}</b>`}${x.motif?`<br><span class="hint">« ${esc(x.motif)} »</span>`:""}`};
function demandesCoach(id){const l=attente(id);return l.length?`<div class="card"><h2>Demandes de ${esc(prenomDe(id))}</h2>${l.map(x=>`<div class="en-dem">${libDem(x)}<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn acc small" data-en-dok="${x.id}">Accepter</button><button class="btn sec small" data-en-dko="${x.id}">Refuser</button></div></div>`).join("")}<span class="hint">Accepter déplace la séance tout de suite, sans republier.</span></div>`:""}
async function traiterDem(x,ok){const s=D.ses.find(y=>y.id==x.seance_id),o=D.ses.find(y=>y.id==x.autre_seance_id);
  if(ok&&s){if(x.type==="intervertir"&&o){await q(sb.from("seances").update({date:o.date,modifiee:true}).eq("id",s.id),"Séance");await q(sb.from("seances").update({date:s.date,modifiee:true}).eq("id",o.id),"Séance")}
    else if(x.nouvelle_date)await q(sb.from("seances").update({date:x.nouvelle_date,modifiee:true}).eq("id",s.id),"Séance")}
  await q(sb.from("demandes_seances").update({statut:ok?"acceptee":"refusee",traite_le:new Date().toISOString()}).eq("id",x.id),"Demande")}
function coachObj(id){const d=C.draft||(C.draft=draftDe(id));
  return`<div class="en-ttl"><span class="sect">Objectifs</span></div>
  ${d.goals.map((g,i)=>`<div class="en-goal ${g.principal?"main":""}"><div class="en-ttl"><input data-en-g="${i}" data-en-k="titre" value="${esc(g.titre)}" aria-label="Titre">${d.goals.length>1?`<button class="en-x" data-en-delg="${i}" aria-label="Supprimer">✕</button>`:""}</div>
    ${chipsH(Object.entries(SPORT).map(([k,v])=>[k,v.n]),v=>g.sport===v,`data-en-sport="${i}" data-en-v`)}${chipsH(SPORT[g.sport].d,v=>g.distance===v,`data-en-dist="${i}" data-en-v`)}
    ${SPORT[g.sport].free?`<label>Autre distance (km)<input type="number" min="1" data-en-g="${i}" data-en-k="distance" value="${SPORT[g.sport].d.some(x=>x[0]===g.distance)?"":esc(g.distance)}"></label>`:""}
    <div class="en-2"><input type="date" data-en-g="${i}" data-en-k="date" value="${g.date}" aria-label="Date"><button class="btn ${g.principal?"pri":"sec"}" data-en-main="${i}">${g.principal?"Principal":"Mettre principal"}</button></div></div>`).join("")}
  <button class="btn sec" data-en-addg>+ Objectif</button>
  <div class="en-ttl"><span class="sect">Indisponibilités</span></div>
  ${d.offs.map((o,i)=>`<div class="en-goal"><div class="en-2"><input type="date" data-en-o="${i}" data-en-k="du" value="${o.du||""}" aria-label="Du"><input type="date" data-en-o="${i}" data-en-k="au" value="${o.au||""}" aria-label="Au"></div><div class="en-ttl"><input data-en-o="${i}" data-en-k="motif" value="${esc(o.motif||"")}" placeholder="Motif" aria-label="Motif"><button class="en-x" data-en-delo="${i}" aria-label="Supprimer">✕</button></div></div>`).join("")}
  <button class="btn sec" data-en-addo>+ Période</button>
  <span class="sect">Disponibilités</span>
  <label>Début du plan<input type="date" data-en-d="debut" value="${d.debut}"></label>
  <label>Temps par semaine : ${String(d.heures).replace(".",",")} h<input type="range" min="3" max="14" step="0.5" data-en-d="heures" value="${d.heures}"></label>
  <label>Jours possibles</label>${chipsH(WK.map((x,i)=>[i,x]),v=>d.jours.includes(+v),"data-en-day")}
  <label>Jour de la sortie longue</label>${chipsH(WK.map((x,i)=>[i,x]),v=>d.jour_long===+v,"data-en-long",v=>!d.jours.includes(+v))}
  <div class="en-ttl"><span class="sect">Préférences par jour</span></div>
  ${[...d.jours].sort((x,y)=>x-y).map(di=>{const j=d.jours_detail?.[di]||{};return`<div class="en-goal"><b>${WL[di]}${di===d.jour_long?" | sortie longue":""}</b>${chipsH([["N","Natation"],["V","Vélo"],["CAP","Course"]],v=>(j.s||[]).includes(v),`data-en-jds="${di}" data-en-v`)}${chipsH([["","Sans préférence"],["matin","Matin"],["midi","Midi"],["soir","Soir"]],v=>(j.m||"")===v,`data-en-jdm="${di}" data-en-v`)}</div>`}).join("")}
  <div class="en-ttl"><span class="sect">Renforcement musculaire (${CFG.m.renfo} min max)</span></div>
  <div style="display:grid;gap:6px">${WK.map((x,di)=>`<div class="en-rfr"><b>${x}</b>${chipsH([["","Non"],["matin","Matin"],["midi","Midi"],["soir","Soir"]],v=>(d.jours_detail?.[di]?.r||"")===v,`data-en-jdr="${di}" data-en-v`)}</div>`).join("")}</div>
  <label>Niveau</label>${chipsH(LEVEL,v=>d.niveau===v,"data-en-lvl")}
  ${mainG(d.goals).sport==="tri"?`<label>Point faible</label>${chipsH([["Natation","Natation"],["Vélo","Vélo"],["Course à pied","Course"],["Aucun","Aucun"]],v=>d.point_faible===v,"data-en-weak")}`:""}
  <div class="en-ttl"><span class="sect">Repères</span></div>
  <b>Allures</b>
  <div class="en-2">${ALL.map(([k,l,u,ph])=>`<label>${l} <span class="hint">(${u})</span><input data-en-al="${k}" value="${esc(d.allures?.[k]??"")}" placeholder="${ph}" inputmode="decimal" autocomplete="off"></label>`).join("")}</div>
  <div class="card" id="en-pace">${paceH(d.allures,mainG(d.goals))}</div>
  ${(CFG.ind||[]).length?`<b>Indicateurs</b><div class="en-2">${CFG.ind.map((x,i)=>`<label><span class="en-ind">${esc(x.nom)}${x.u?` <span class="hint">(${esc(x.u)})</span>`:""}${x.aide?`<button type="button" class="en-i" data-en-test="${i}" aria-label="Comment faire le test">?</button>`:""}</span><input data-en-al="${esc(indKey(x))}" value="${esc(d.allures?.[indKey(x)]??"")}" inputmode="decimal" autocomplete="off"></label>`).join("")}</div><span class="hint">Touche ? pour le test à faire. Les allures et FC des séances se calculent depuis ces repères. Liste modifiable dans Mon modèle › Indicateurs.</span>`:""}
  <span class="sect">Réflexes de la semaine (3 maximum)</span>${chipsH(CFG.habits.map(h=>[h.id,h.n]),v=>(d.reflexes||[]).includes(v),"data-en-ref")}
  <div class="card" id="en-sum">${resume(d)}</div>
  <button class="btn acc" data-en-save>Enregistrer</button><span class="hint">Recalcule les séances à partir de demain.</span>
  ${athOf(C.sel)?`<details class="card en-dem-l en-danger"><summary><h2>Supprimer</h2></summary><span class="hint">Supprimer le plan : toutes ses séances, ressentis et demandes ; le paramétrage reste. Retirer l'athlète : tout, y compris objectifs et paramétrage.</span>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="btn del" data-en-delplan>Supprimer le plan</button><button type="button" class="btn del" data-en-delath>Retirer l'athlète du suivi</button></div></details>`:""}`}
function resume(d){const G=mainG(d.goals);if(d.jours.length<3||!G?.date||pd(G.date)<=pd(d.debut))return`<span style="color:var(--red)">3 jours minimum et une date d'objectif après le début.</span>`;
  const w=gen(d,d.goals,d.offs),vol=w.map(x=>x.ses.reduce((a,s)=>a+s.min,0)/60);return`<span class="sect">Aperçu du plan recalculé</span><h2>${w.length} semaines | pic ${dec(Math.max(...vol))} h</h2><span class="hint">${d.goals.length} objectif${d.goals.length>1?"s":""} | ${nbSeances(d)} séances par semaine sur ${d.jours.length} jours dispo | ${w.reduce((a,x)=>a+x.ses.length,0)} séances</span>`}
function semaines(id){const a=athOf(id),st0=monday(pd(a?.debut||iso(auj()))),W={};sesOf(id).forEach(s=>{const w=Math.floor((pd(s.date)-st0)/6048e5)+1;(W[w]??={w,mon:addD(st0,(w-1)*7),phase:s.phase,ses:[]}).ses.push(s)});return Object.values(W).sort((x,y)=>x.w-y.w)}
function coachPlan(id,a){if(!a)return`<div class="card"><p class="hint" style="margin:0">Renseigne d'abord l'onglet « Paramétrage ».</p></div>`;const W=semaines(id),TW=suiviDe(id).TW;
  const lab={publie:"Publié",modifie:"Modifié, à republier",brouillon:"Brouillon, non visible"}[a.statut]||"Brouillon";
  return`<div class="en-ttl"><span class="pill">${lab}</span><span style="display:flex;gap:8px;align-items:center"><button class="btn pri" data-en-pub>Publier</button></span></div>
  ${W.length?`<div class="card"><div class="en-ttl"><h2>Volume par semaine</h2></div><div class="en-fig" style="min-height:200px"><svg id="en-vol"></svg></div><div class="en-leg">${[["Base 1","var(--wash)"],["Base 2","#d9cdb8"],["Spécifique","var(--warn)"],["Récup","var(--ok-soft)"],["Affûtage","#2b5f8a"],["Course","var(--red)"]].map(([n,c])=>`<span><i style="background:${c}"></i>${phn(n)}</span>`).join("")}<span><b style="color:var(--red)">✕</b> objectif</span><span><i style="background:var(--red);height:3px;border:0"></i>volume adapté (curseur)</span></div>
  <label>Assiduité simulée : ${C.sim} %<input type="range" min="40" max="100" step="5" value="${C.sim}" data-en-sim></label></div>`:`<p class="hint">Aucune séance : renseigne l'onglet « Paramétrage » puis touche Enregistrer.</p>`}
  ${W.map(w=>`<details class="en-wk" ${w.w===Math.max(1,TW)?"open":""}><summary><b>S${w.w}</b><span><span class="hint" style="color:var(--ink);font-weight:600">${fwk(w.mon)}</span><br><span class="pill">${esc(phn(w.phase))}</span></span><span>${w.ses.some(s=>/OBJECTIF/.test(s.texte))?`<b style="color:var(--red);font-size:14px">objectif</b>`:dec(w.ses.reduce((x,s)=>x+(s.duree||0),0)/60)+" h"}</span></summary>
    ${w.ses.map(s=>`<button class="en-ses ${s.cle?"cle":""}" data-en-ses="${s.id}"><span>${WK[(pd(s.date).getDay()+6)%7]}${momentDe(id,s)?`<br>${momentDe(id,s)}`:""}</span><span>${esc(clair(s.texte))}${resOf(s.id)?` <span class="en-dot" style="background:${resOf(s.id).faite?FEU[resOf(s.id).feu]?.[1]:"var(--red)"}"></span>`:""}${cibleDe(id,s.texte)?`<small class="en-cible">${esc(cibleDe(id,s.texte))}</small>`:""}</span></button>`).join("")}
    <button class="btn sec small" style="margin:6px 14px 12px" data-en-addses="${iso(w.mon)}">+ Séance</button></details>`).join("")}`}
function adapted(vols,phases,a){let reach=null,peak=0;return vols.map((v,i)=>{const ld=!["Récup","Affûtage","Course"].includes(phases[i]);if(reach==null)reach=v;
  if(ld){reach=a>=CFG.regHigh/100?v:a>=CFG.regLow/100?Math.min(v,reach):Math.min(v,reach*.97);peak=v;return reach}return v*(peak?reach/peak:1)})}
function editerSeance(id,sid,lundi){const s=sid?D.ses.find(x=>x.id==sid):{date:lundi,texte:"CAP 45' EF",duree:45,cle:false,phase:""};
  const m=s.texte.match(/^(N|V|HT|CAP|Renfo) (\d+h\d*|\d+')\s*:?\s*(.*)$/),f={d:m?m[1]:"Autre",min:m?dur(m[2]):s.duree,txt:m?m[3]:s.texte,date:s.date,cle:!!s.cle};
  const lun=monday(pd(s.date)),txt=()=>f.d==="Autre"?f.txt:`${f.d} ${fm(+f.min||0)}${f.d==="N"&&f.txt?" :":""}${f.txt?" "+f.txt:""}`;
  const draw=()=>ouvrirPanel(`<div style="display:grid;gap:12px" id="en-edit"><h2>${sid?"Modifier la séance":"Nouvelle séance"}</h2>
    <label>Jour</label>${chipsH(WK.map((x,i)=>[iso(addD(lun,i)),x]),v=>f.date===v,"data-en-ed-day")}
    <label>Discipline</label>${chipsH([["N","Natation"],["V","Vélo"],["HT","Home trainer"],["CAP","Course"],["Renfo","Renfo"],["Autre","Autre"]],v=>f.d===v,"data-en-ed-d")}
    <div class="en-2"><label>Durée (min)<input type="number" min="0" step="5" id="en-ed-min" value="${f.min}"></label><label style="align-self:end;display:flex;gap:8px;align-items:center"><input type="checkbox" id="en-ed-cle" style="width:22px;height:22px" ${f.cle?"checked":""}> Séance clé</label></div>
    <label>Contenu<input id="en-ed-txt" value="${esc(f.txt)}" placeholder="EF, dont 3×8' seuil…"></label><span class="hint" id="en-ed-prev">${esc(txt())}</span>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn acc" id="en-ed-ok">Enregistrer</button>${sid?`<button class="btn del" id="en-ed-del">Supprimer</button>`:""}<button class="btn sec" data-close>Annuler</button></div></div>`);
  draw();const p=$("#panel");
  p.onclick=async e=>{const b=e.target.closest("button");if(!b||!p.querySelector("#en-edit"))return;
    if(b.dataset.enEdDay){f.date=b.dataset.enEdDay;return draw()}if(b.dataset.enEdD){f.d=b.dataset.enEdD;return draw()}
    if(b.id==="en-ed-ok"){const t=txt(),row={membre_id:id,date:f.date,texte:t,duree:dur(t)||+f.min||0,effort:effort(t),cle:f.cle,phase:s.phase,modifiee:true};occupe(b,true);
      try{sid?await q(sb.from("seances").update(row).eq("id",sid),"Séance"):await q(sb.from("seances").insert(row),"Séance");await marquerModifie(id);fermer();toast("Séance enregistrée");rel()}catch(er){occupe(b,false)}}
    if(b.id==="en-ed-del"){occupe(b,true);try{await q(sb.from("seances").delete().eq("id",sid),"Séance");await marquerModifie(id);fermer();toast("Séance supprimée");rel()}catch(er){occupe(b,false)}}};
  p.oninput=e=>{if(!p.querySelector("#en-edit"))return;if(e.target.id==="en-ed-min")f.min=+e.target.value;if(e.target.id==="en-ed-txt")f.txt=e.target.value;if(e.target.id==="en-ed-cle")f.cle=e.target.checked;const pv=p.querySelector("#en-ed-prev");if(pv)pv.textContent=txt()};
  p.onchange=e=>{if(e.target.id==="en-ed-cle")f.cle=e.target.checked}}
const marquerModifie=id=>athOf(id)?.statut==="publie"?statut(id,"modifie"):null;
// événements du coach
const coachEl=()=>$("#coach");
document.addEventListener("click",async e=>{const root=e.target.closest("#coach");if(!root)return;const b=e.target.closest("button");if(!b)return;const d=b.dataset,dr=C.draft;e.stopPropagation();
  const re=()=>E.renderCoach();
  if(d.enTop){C.top=d.enTop;return re()}if(d.enInfo)return info(d.enInfo);
  if(d.enVoir){E.apercu=+d.enVoir;A.sub="today";A.phase="signal";vue="entrainement";render();scrollTo(0,0);return toast(`Aperçu : l'onglet de ${prenomDe(E.apercu)}`)}
  if(d.enAth){C.sel=+d.enAth;C.sub="suivi";C.draft=null;return re()}if("enBack" in d){C.sel=null;C.draft=null;return re()}if(d.enSub){C.sub=d.enSub;return re()}
  if("enAdd" in d){const l=membresAjout();return ouvrirPanel(`<div style="display:grid;gap:12px"><h2>Ajouter un athlète</h2><span class="hint">Membres actifs du club.</span>${l.length?`<div class="en-chips">${l.map(m=>`<button data-en-pick="${m.id}" ${m.user_id===null?"disabled":""}>${esc(prenomDe(m.id))}${m.user_id===null?" | sans compte":""}</button>`).join("")}</div>`:`<p class="hint">Tous les membres sont déjà suivis.</p>`}<button class="btn sec" data-close>Fermer</button></div>`)}
  if(dr&&d.enSport!==undefined){const g=dr.goals[+d.enSport];g.sport=d.enV;g.distance=DEFD[d.enV];return re()}
  if(dr&&d.enDist!==undefined){dr.goals[+d.enDist].distance=d.enV;return re()}
  if(dr&&d.enMain!==undefined){dr.goals.forEach((g,i)=>g.principal=i===+d.enMain);return re()}
  if(dr&&d.enDelg!==undefined){const w=dr.goals.splice(+d.enDelg,1)[0];if(w.principal&&dr.goals[0])dr.goals[0].principal=true;return re()}
  if(dr&&"enAddg" in d){dr.goals.push({titre:"Objectif",sport:"bike",distance:"100",date:iso(addD(pd(mainG(dr.goals).date),-42)),principal:false});return re()}
  if(dr&&"enAddo" in d){const x=addD(auj(),28);dr.offs.push({du:iso(x),au:iso(addD(x,6)),motif:""});return re()}
  if(dr&&d.enDelo!==undefined){dr.offs.splice(+d.enDelo,1);return re()}
  if(dr&&d.enDay!==undefined){const v=+d.enDay;dr.jours=dr.jours.includes(v)?dr.jours.filter(x=>x!==v):[...dr.jours,v];if(!dr.jours.includes(dr.jour_long))dr.jour_long=dr.jours.at(-1);return re()}
  if(dr&&d.enLong!==undefined){dr.jour_long=+d.enLong;return re()}if(dr&&d.enLvl){dr.niveau=d.enLvl;return re()}if(dr&&d.enWeak){dr.point_faible=d.enWeak;return re()}
  if(dr&&d.enJds!==undefined){const j=(dr.jours_detail[d.enJds]??={}),s=j.s||[];j.s=s.includes(d.enV)?s.filter(x=>x!==d.enV):[...s,d.enV];return re()}
  if(dr&&d.enJdm!==undefined){const j=(dr.jours_detail[d.enJdm]??={});j.m=d.enV||null;return re()}
  if(dr&&d.enJdr!==undefined){(dr.jours_detail[d.enJdr]??={}).r=d.enV||null;return re()}
  if(dr&&d.enRef!==undefined){const k=d.enRef,r=dr.reflexes||[];if(r.includes(k))dr.reflexes=r.filter(x=>x!==k);else{if(r.length>=3)return toast("3 réflexes maximum");dr.reflexes=[...r,k]}return re()}
  if(d.enUnit){A.unit=d.enUnit;return re()}
  // Enregistrer = paramètres + recalcul des séances à partir de demain (confirmation si des séances retouchées à la main vont être remplacées)
  if("enSave" in d&&dr){const G=mainG(dr.goals);if(dr.jours.length<3)return toast("3 jours minimum");if(!G?.date||pd(G.date)<=pd(dr.debut))return toast("La date de l'objectif doit être après le début");
    const t=iso(auj()),man=sesOf(C.sel).filter(s=>s.modifiee&&s.date>t).length;
    if(man&&!b.dataset.ok){b.dataset.ok=1;b.textContent=`${man} séance${man>1?"s":""} retouchée${man>1?"s":""} à la main ${man>1?"seront remplacées":"sera remplacée"} : toucher pour confirmer`;return}
    occupe(b,true);try{await sauverAthlete(C.sel,dr);await generer(C.sel,dr);const st=athOf(C.sel)?.statut;C.sub="plan";C.draft=null;toast(st==="publie"||st==="modifie"?"Enregistré | séances recalculées à partir de demain":"Enregistré | plan en brouillon, à publier");await rel()}catch(er){occupe(b,false)}return}
  if(d.enDok||d.enDko){const x=D.dem.find(y=>y.id==(d.enDok||d.enDko));if(!x)return;occupe(b,true);try{await traiterDem(x,!!d.enDok);toast(d.enDok?"Demande acceptée, séance déplacée":"Demande refusée");await rel()}catch(er){occupe(b,false)}return}
  if("enPub" in d){occupe(b,true);try{await statut(C.sel,"publie");toast("Publié");await rel()}catch(er){occupe(b,false)}return}
  if(d.enSes)return editerSeance(C.sel,d.enSes);if(d.enAddses)return editerSeance(C.sel,null,d.enAddses);
  if("enMraz" in d){if(!b.dataset.ok){b.dataset.ok=1;b.textContent="Toucher pour confirmer : règles, séances et lexique d'origine";return}
    CFG.m=JSON.parse(JSON.stringify(CFG0.m));CFG.q=JSON.parse(JSON.stringify(CFG0.q));CFG.glo=JSON.parse(JSON.stringify(GLO0));CFG.info={};try{await sauverCfg();toast("Modèle d'origine remis")}catch(er){}return re()}
  let ch=1;if(d.enGrd!==undefined)CFG.grades.splice(+d.enGrd,1);else if("enGradd" in d){const l=[...CFG.grades].sort((x,y)=>x[1]-y[1]).at(-1);CFG.grades.push(["Nouveau grade",l[1]+800])}
  else if(d.enBd!==undefined)CFG.badges.splice(+d.enBd,1);else if("enBadd" in d)CFG.badges.push({n:"Nouveau badge",t:"velo",v:150});
  else if(d.enHd!==undefined){const k=CFG.habits[+d.enHd].id;CFG.habits.splice(+d.enHd,1);for(const a of D.ath){const r=(a.reflexes||[]).map(rid);if(r.includes(k)){a.reflexes=r.filter(x=>x!==k);sb.from("entrainement_athletes").update({reflexes:a.reflexes}).eq("membre_id",a.membre_id).then(()=>{})}}}
  else if(d.enCitd!==undefined)CFG.citations.splice(+d.enCitd,1);else if("enCitadd" in d){(CFG.citations??=[]).push("");C.det.add("ct")}else if("enHadd" in d)CFG.habits.push({id:"h"+Date.now().toString(36),n:"Nouveau réflexe",ic:"fruit"});else if(d.enHic!==undefined){const h=CFG.habits[+d.enHic],k=Object.keys(HIC);h.ic=k[(k.indexOf(h.ic)+1)%k.length]}else ch=0;
  if(ch){try{await sauverCfg();toast("Réglage enregistré")}catch(er){}re()}},true);
document.addEventListener("click",async e=>{const b=e.target.closest("[data-en-pick]");if(!b)return;e.stopPropagation();const id=+b.dataset.enPick,dr=draftDe(id);occupe(b,true);
  try{await sauverAthlete(id,dr);fermer();C.top="ath";C.sel=id;C.sub="obj";C.draft=null;toast(`${prenomDe(id)} ajouté·e`);await rel()}catch(er){occupe(b,false)}},true);
document.addEventListener("input",e=>{const t=e.target;if(!t.closest("#coach"))return;const d=t.dataset,dr=C.draft;
  if(dr&&d.enG!==undefined){const g=dr.goals[+d.enG];if(d.enK==="distance"){if(+t.value>0)g.distance=String(+t.value)}else g[d.enK]=t.value}
  else if(dr&&d.enO!==undefined)dr.offs[+d.enO][d.enK]=t.value;else if(dr&&d.enD){dr[d.enD]=d.enD==="heures"?+t.value:t.value;if(d.enD==="heures"){const l=t.closest("label");if(l)l.firstChild.textContent=`Temps par semaine : ${String(dr.heures).replace(".",",")} h`}}
  else if(dr&&d.enAl){dr.allures[d.enAl]=t.value.trim();const p=$("#en-pace");if(p)p.innerHTML=paceH(dr.allures,mainG(dr.goals));return}
  else if(d.enSim!==undefined){C.sim=+t.value;const l=t.closest("label");if(l)l.firstChild.textContent=`Assiduité simulée : ${C.sim} %`;return dessiner()}else return;const s=$("#en-sum");if(s)s.innerHTML=resume(dr)});
document.addEventListener("change",async e=>{const t=e.target;if(!t.closest("#coach"))return;const d=t.dataset;let ch=1;
  if(d.enM){const p=d.enM.split("."),o=p.length>1?CFG.m[p[0]]:CFG.m,v=+t.value;if(!(v>=0))return E.renderCoach();o[p.at(-1)]=v}
  else if(d.enQ){const[sp,g]=d.enQ.split(":");CFG.q[sp]=[...CFG.q[sp]];CFG.q[sp][+g]=t.value.trim()||CFG0.q[sp][+g]}
  else if(d.enGl){CFG.glo??=JSON.parse(JSON.stringify(GLO0));const[i,j]=d.enGl.split(":").map(Number);CFG.glo[i][j]=t.value.trim()||GLO0[i]?.[j]||""}
  else if(d.enInf){CFG.info??={};const v=t.value.trim();if(v)CFG.info[d.enInf]=v;else delete CFG.info[d.enInf]}
  else if(d.enCfg)CFG[d.enCfg]=+t.value;else if(d.enGrn!==undefined)CFG.grades[+d.enGrn][0]=t.value;else if(d.enGrv!==undefined)CFG.grades[+d.enGrv][1]=+t.value;
  else if(d.enBn!==undefined)CFG.badges[+d.enBn].n=t.value;else if(d.enBt!==undefined)CFG.badges[+d.enBt].t=t.value;else if(d.enBv!==undefined)CFG.badges[+d.enBv].v=+t.value;else if(d.enHn!==undefined)CFG.habits[+d.enHn].n=t.value;else if(d.enCit!==undefined)CFG.citations[+d.enCit]=t.value.trim();
  else if(d.enG!==undefined||d.enO!==undefined||d.enD||d.enAl)return;else ch=0;if(ch){try{await sauverCfg();toast("Réglage enregistré")}catch(er){}E.renderCoach()}});

// =====================================================================
// COACH › MON MODÈLE : brouillon modifiable, enregistré seulement sur « Enregistrer »
// MD = brouillon (copie de CFG). Champs : data-md="chemin" (ex. m.vol.deb, q.CAP.1, types.3.nom).
// L'exemple en direct génère un plan avec MD (et avec CFG pour comparer « avant »).
// =====================================================================
const clone=o=>JSON.parse(JSON.stringify(o));
const getP=(o,p)=>p.split(".").reduce((x,k)=>x?.[k],o);
const setP=(o,p,v)=>{const k=p.split("."),last=k.pop();const t=k.reduce((x,y)=>x[y]??={},o);t[last]=v};
let MD=null;const MDX={sec:"regles",obj:"run21",niv:"int",h:6,j:[1,3,5,6],wk:null};
const mdInit=()=>{if(!MD)MD=clone(CFG)};
const canon=o=>Array.isArray(o)?o.map(canon):o&&typeof o==="object"?Object.keys(o).sort().reduce((r,k)=>(r[k]=canon(o[k]),r),{}):o;   // comparaison sans tenir compte de l'ordre des clés
const mdSale=()=>MD&&JSON.stringify(canon(MD))!==JSON.stringify(canon(CFG));
const avecCfg=(c,f)=>{const sv=CFG;CFG=c;try{return f()}finally{CFG=sv}};   // exécute f avec un autre modèle (brouillon)
const SPQ={CAP:"Course",V:"Vélo",N:"Natation"},PHQ=["Base","Base 2","Spécifique","Affûtage"];
const SPT=[["CAP","Course"],["V","Vélo"],["HT","Home trainer"],["N","Natation"],["Renfo","Renfo"],["Autre","Autre"]];
const blMin=b=>b.b==="exo"&&+b.n>1?+b.n*(+b.d||0)+(+b.n-1)*(+b.r||0):+b.d||0;
const totType=t=>t.st?(t.bl||[]).reduce((x,b)=>x+blMin(b),0):+t.d||0;
const corpsType=t=>{if(!t.st)return t.c;const l=t.bl||[];if(!l.length)return"";if(l.length===1&&!(+l[0].n>1)&&l[0].i==="EF")return"EF";
  return"dont "+l.map(b=>b.b==="exo"&&+b.n>1?`${+b.n}×${+b.d||0}' ${b.i||"EF"} récup ${+b.r||0}'`:`${+b.d||0}' ${b.i||"EF"}`).join(", ")};
// Ajuste échauffement et retour au calme au temps de la séance
const ajuste=(t,d)=>{if(!t.st)return t;const bl=(t.bl||[]).map(b=>({...b})),E_=bl.find(b=>b.b==="ech"),R_=[...bl].reverse().find(b=>b.b==="rac"),corps=bl.filter(b=>b!==E_&&b!==R_).reduce((x,b)=>x+blMin(b),0),reste=Math.max(15,d-corps);
  if(E_&&R_){E_.d=Math.max(10,r5(reste*.6));R_.d=Math.max(5,reste-E_.d)}else if(E_)E_.d=reste;else if(R_)R_.d=reste;return{...t,bl}};
const txtType=t=>{const c=corpsType(t);return t.s==="Autre"?c||t.nom:`${t.s} ${fm(totType(t))}${t.s==="N"&&c?" :":""}${c?" "+c:""}`};
const INT=["souple","EF","tempo","seuil","vite","anaérobie","sprint","allure course"];
const optI=(v,M)=>INT.map(k=>`<option value="${k}"${(v||"EF")===k?" selected":""}>${k==="allure course"?"Rythme d'objectif (I3 ou I4)":`${KZ[k]} | ${esc(M.m.zones[KZ[k]].mot||k)}`}</option>`).join("");
const BK=[["ech","Échauffement"],["exo","Exercice"],["rec","Récup entre deux exercices"],["rac","Retour au calme"]];
// Réglages chiffrés, groupés par étape du schéma : [chemin, libellé, unité, explication]
const RG=[["1. Phases",[["m.spec","Part de la phase spécifique","%","Semaines à l'allure de l'objectif, avant l'affûtage"],["m.recupN","Récup toutes les","sem.","Une semaine allégée toutes les N semaines"],["m.recupPct","Volume de la semaine de récup","%","En % de la semaine précédente"],["m.taper1","Affûtage, 1re semaine","%","Objectif long : 2 semaines d'affûtage"],["m.taperFin","Affûtage, dernière semaine","%","La semaine juste avant l'objectif"],["m.taperSeul","Affûtage sur une seule semaine","%","Objectif court"]]],
 ["2. Volume",[["m.vol.deb","Départ débutant","%","1re semaine, en % du temps dispo"],["m.vol.int","Départ intermédiaire","%",""],["m.vol.conf","Départ confirmé","%",""],["m.pic","Pic","%","Volume maximal, en % du temps dispo"]]],
 ["3. Nombre de séances",[["m.maxSes.deb","Maximum débutant","/sem.",""],["m.maxSes.int","Maximum intermédiaire","/sem.",""],["m.maxSes.conf","Maximum confirmé","/sem.",""],["m.vise","Durée visée par séance","min","Temps dispo ÷ cette durée = séances possibles"],["m.minD.CAP","Minimum course","min",""],["m.minD.V","Minimum vélo","min",""],["m.minD.N","Minimum natation","min",""]]],
 ["4. Répartition",[["m.qual","Séance de qualité","%","Part du temps de la semaine"],["m.longC","Sortie longue course (max)","%",""],["m.longV","Sortie longue vélo (max)","%",""],["m.tri.N","Triathlon : natation","%","Total des 3 = 100 %"],["m.tri.V","Triathlon : vélo","%",""],["m.tri.CAP","Triathlon : course","%",""],["m.pf","Bonus point faible","%","Ajouté au sport le plus faible"],["m.midi","Séance du midi (max)","min",""],["m.renfo","Renfo (durée max)","min",""],["m.varF","Variation des séances","± %","Durées qui changent d'une séance et d'une semaine à l'autre (0 = toutes égales)"]]],

 ["Feux et suivi",[["orangeUp","Orange si effort ≥ visé +","",""],["bonusDown","Bonus si effort ≤ visé −","",""],["fatOrange","Orange si fatigue ≥","/5",""],["fatRed","Rouge si fatigue ≥","/5",""],["cut","Orange : séance suivante raccourcie de","%",""],["regLow","Semaine refaite sous","%","Assiduité des 2 dernières semaines"],["regHigh","Progression dès","%",""]]]];
const PTS=[["xpBase","Points par séance faite",""],["xpDiv","+1 point toutes les","min"],["xpWeek","Bonus semaine pleine",""],["xpHab","Réflexe tenu (par jour)",""]];
const INFOL={goals:"Objectifs",off:"Indisponibilités",plan:"Plan généré (coach)",sim:"Simulation d'assiduité",xp:"Évolution des points",badges:"Badges",habsC:"Réflexes (coach)",feux:"Feux",loop:"Boucle du jour (athlète)",fuel:"Assiette du jour",habs:"Réflexes (athlète)",allures:"Repères",phases:"Phases",jd:"Préférences par jour",renfo:"Renfo",aplan:"Mon plan (athlète)"};
const EXO=[["run21","Semi"],["run42","Marathon"],["triM","Triathlon M"],["bike100","Vélo 100 km"]];
// Plan d'exemple (16 semaines) avec un modèle donné
function planEx(c){const o=MDX.obj,g={titre:"Objectif",sport:o.startsWith("run")?"run":o.startsWith("tri")?"tri":"bike",distance:o.replace(/^(run|tri|bike)/,""),date:iso(addD(monday(auj()),7*15+6)),principal:true};
  const a={heures:MDX.h,jours:MDX.j,jour_long:MDX.j.at(-1),niveau:MDX.niv,point_faible:"Aucun",debut:iso(monday(auj())),jours_detail:{}};
  return avecCfg(c,()=>{const w=gen(a,[g],[]);return{w,n:nbSeances(a),pic:Math.max(...w.map(x=>x.ses.reduce((t,s)=>t+s.min,0)))/60}})}
function exempleH(){const P=planEx(MD),A=mdSale()?planEx(CFG):null,wk=MDX.wk??Math.min(P.w.length-1,Math.floor(P.w.length*.55)),W=P.w[wk],mx=Math.max(...P.w.map(x=>x.ses.reduce((t,s)=>t+s.min,0)))||1;
  const av=(v,o,f=x=>x)=>A&&f(o)!==f(v)?` <s class="hint">${f(o)}</s>`:"";
  return`<div class="en-ttl"><h2>Exemple en direct</h2><span class="hint">${mdSale()?"avec tes modifs":"modèle enregistré"}</span></div>
  ${chipsH(EXO,v=>MDX.obj===v,"data-mdx-obj")}${chipsH(LEVEL,v=>MDX.niv===v,"data-mdx-niv")}
  <label class="md-h">Temps dispo : <b id="md-h-v">${dec(MDX.h)} h</b> par semaine<input type="range" min="3" max="14" step="0.5" value="${MDX.h}" data-mdx-h></label>
  ${chipsH(WK.map((x,i)=>[i,x]),v=>MDX.j.includes(+v),"data-mdx-j")}
  <div class="en-kpi"><span><strong>${P.n}${av(P.n,A?.n)}</strong>séances / sem.</span><span><strong>${dec(P.pic)} h${av(P.pic,A?.pic,x=>dec(x))}</strong>au pic</span><span><strong>${P.w.length}</strong>semaines</span></div>
  <div class="md-vol">${P.w.map((x,i)=>{const v=x.ses.reduce((t,s)=>t+s.min,0);return`<button type="button" data-mdx-wk="${i}" aria-pressed="${i===wk}" title="S${i+1} | ${esc(phn(x.phase))} | ${fm(v)}"><i style="height:${Math.max(6,v/mx*100)}%;background:${PHC[x.phase]}"></i></button>`}).join("")}</div>
  <div class="md-wk"><b>S${wk+1} | ${esc(phn(W.phase))} | ${fm(W.ses.reduce((t,s)=>t+s.min,0))}</b>${avecCfg(MD,()=>W.ses.map(s=>`<div class="md-s${s.cle?" cle":""}"><span>${WK[s.di]}</span><span>${esc(clair(s.t))}${(c0=>c0?`<small class="en-cible">${esc(c0)}</small>`:"")(cible(ALEX,{sport:MDX.obj.startsWith("run")?"run":MDX.obj.startsWith("tri")?"tri":"bike",distance:MDX.obj.replace(/^(run|tri|bike)/,"")},s.t))}</span><span>${s.min?fm(s.min):""}</span></div>`).join(""))||`<span class="hint">Aucune séance.</span>`}</div>
  <span class="hint">Touche une barre pour voir la semaine. Chiffres barrés : modèle enregistré. Cibles calculées pour un athlète type (VMA 15, FC seuil 170, FC seuil vélo 160, CSS 1:55).</span>`}
const ALEX={vma:"15",i_fcseuil:"170",i_fcseuilv:"160",i_css:"1:55"};
const ligneNum=(p,l,u,h)=>{const v=getP(MD,p),c=getP(CFG,p);return`<label class="md-row${v!==c?" md-mod":""}"><span><b>${esc(l)}</b>${h?`<small>${esc(h)}</small>`:""}</span><span class="md-in"><input type="number" inputmode="decimal" data-md="${p}" data-num value="${v??""}">${esc(u)}</span></label>`};
const ligneTxt=(p,ph="",big=false)=>big?`<textarea data-md="${p}" rows="2" placeholder="${esc(ph)}">${esc(getP(MD,p)??"")}</textarea>`:`<input data-md="${p}" value="${esc(getP(MD,p)??"")}" placeholder="${esc(ph)}">`;
const suppr=p=>`<button type="button" class="en-x" data-md-del="${p}" aria-label="Supprimer">✕</button>`;
function secRegles(){const M_=MD.m,tot=M_.tri.N+M_.tri.V+M_.tri.CAP;
  const et=(n,t,x,e)=>`<div class="md-et"><i>${n}</i><div><b>${t}</b><p>${x}</p>${e?`<p class="md-eg">Exemple : ${e}</p>`:""}</div></div>`;
  const P=planEx(MD),ph={},w0=P.w[0],pk=P.w.reduce((b,x)=>x.ses.reduce((t,s)=>t+s.min,0)>b.ses.reduce((t,s)=>t+s.min,0)?x:b,P.w[0]),vh=x=>fm(x.ses.reduce((t,s)=>t+s.min,0));P.w.forEach(x=>ph[x.phase]=(ph[x.phase]||0)+1);
  const nomEx=EXO.find(x=>x[0]===MDX.obj)?.[1]||"",niv=LEVEL.find(x=>x[0]===MDX.niv)?.[1]?.toLowerCase()||"";
  return`<div class="card md-how"><h2>Comment le plan est construit</h2><span class="hint">Exemples calculés avec l'athlète de l'exemple en direct : ${esc(nomEx)} dans ${P.w.length} semaines, ${esc(niv)}, ${dec(MDX.h)} h par semaine, ${MDX.j.length} jours.</span>
    ${et(1,"Les phases",`Du lundi de début jusqu'au jour de l'objectif, le plan enchaîne : <b>${phn("Base")}</b> (endurance), <b>${phn("Base 2")}</b>, <b>${phn("Spécifique")}</b> (${M_.spec} % des semaines), <b>${phn("Affûtage")}</b> (1 ou 2 semaines), puis la semaine de l'objectif. Toutes les ${M_.recupN} semaines, une semaine allégée à ${M_.recupPct} %.`,
      Object.entries(ph).map(([k,n])=>`${n} sem. ${phn(k).toLowerCase()}`).join(", ")+".")}
    ${et(2,"Le volume de chaque semaine",`Départ à ${M_.vol.deb} % (débutant), ${M_.vol.int} % (intermédiaire) ou ${M_.vol.conf} % (confirmé) du temps disponible, montée régulière jusqu'à ${M_.pic} % au pic. Affûtage : ${M_.taper1} %, puis ${M_.taperFin} % la dernière semaine.`,
      `1re semaine ${vh(w0)}, pic ${vh(pk)} (semaine ${pk.w}), sur ${dec(MDX.h)} h disponibles.`)}
    ${et(3,"Le nombre de séances",`Le plus petit de : jours disponibles, maximum du niveau (${M_.maxSes.deb} / ${M_.maxSes.int} / ${M_.maxSes.conf}), temps disponible ÷ ${M_.vise} min. Jamais moins de 3.`,
      `${MDX.j.length} jours, maximum ${M_.maxSes[MDX.niv]}, ${dec(MDX.h)} h ÷ ${M_.vise} min = ${Math.floor(MDX.h*60/M_.vise)} → <b>${P.n} séances</b> par semaine.`)}
    ${et(4,"Le contenu de la semaine",`Le jour long reçoit la sortie longue (au plus ${M_.longC} % du temps en course, ${M_.longV} % à vélo). Une <b>séance spécifique</b> par sport (${M_.qual} % du temps), prise dans tes séances types ; les autres jours, tes séances de fond, de durées variées (± ${M_.varF} % autour d'une base qui ne dépasse pas 85 % de la sortie longue). Durée minimale : ${M_.minD.CAP} min en course, ${M_.minD.V} min à vélo, ${M_.minD.N} min en natation.`,
      avecCfg(MD,()=>pk.ses.map(x=>`${WK[x.di]} ${clair(x.t)}`).join(" ; "))+".")}</div>
  ${tot!==100?`<div class="card md-alerte">Triathlon : natation + vélo + course = ${tot} %. Il faut 100 %.</div>`:""}
  ${RG.map(([t,l])=>`<div class="card"><h2>${t}</h2>${l.map(r=>ligneNum(...r)).join("")}</div>`).join("")}
  <div class="card"><h2>Allures d'entraînement</h2><span class="hint">Ce qui sert à calculer les allures de chaque athlète, par ordre de priorité (fiche › Paramétrage › Repères).</span>
    <div class="md-pr"><b>Course</b><ol><li>Allure « à fond sur 5 km » saisie</li><li>Sinon allure « à fond sur 10 km » × ${MD.m.c10} %</li><li>Sinon la VMA : 5 km = ${MD.m.vma5k} % VMA, endurance = ${MD.m.vmaEF} % VMA</li></ol>
      <b>Vélo</b><ol><li>Vitesses saisies (endurance, à fond sur 20 km)</li><li>Sinon pas de vitesse : la FC seuil vélo (ou FC max) donne les bpm</li></ol>
      <b>Natation</b><ol><li>Allures saisies (endurance, à fond sur 400 m)</li><li>Sinon la CSS : endurance = CSS × ${MD.m.cssEF} %</li></ol>
      <b>Toujours</b><ol><li>Rythme d'objectif saisi : remplace le calcul automatique</li><li>FC seuil (sinon FC max) : bpm de chaque zone</li></ol></div>
    ${ligneNum("m.vma5k","5 km depuis la VMA","% VMA","")}${ligneNum("m.vmaEF","Endurance depuis la VMA","% VMA","")}${ligneNum("m.c10","5 km depuis l'allure 10 km","%","Allure 5 km = allure 10 km × ce %")}${ligneNum("m.cssEF","Endurance natation depuis la CSS","%","")}</div>
  <div class="card"><h2>Zones I1 à I7</h2><span class="hint">Chaque séance indique sa zone, l'allure et la FC. Terme courant : le mot affiché aux athlètes. FC : % de la FC seuil (si connue), sinon de la FC max.</span>
    ${Object.keys(MD.m.zones).map(z=>{const p="m.zones."+z,Z=MD.m.zones[z],pc=(k,l)=>`<label>${l}<span class="md-in"><input type="number" data-md="${p}.${k}.0" data-num value="${Z[k][0]}">–<input type="number" data-md="${p}.${k}.1" data-num value="${Z[k][1]}"></span></label>`;
      return`<div class="md-zr"><div class="md-zh"><b>${z}</b><label>Nom${ligneTxt(p+".nom")}</label><label>Terme courant${ligneTxt(p+".mot")}</label></div>
      <div class="md-zd"><label>Course${ligneTxt(p+".c")}</label><label>Vélo${ligneTxt(p+".v")}</label><label>Natation${ligneTxt(p+".n")}</label></div>
      <div class="md-zi">${pc("fc","% FC seuil")}${pc("fcm","% FC max")}</div></div>`}).join("")}</div>`}
const KT=[["fond","Fond"],["spe","Spécifique"],["both","Fond/Spécifique"]];
function secSeances(){const T=MD.types;
  const carte=(t,i)=>`<details class="md-type md-td" data-md-open="${i}"${MDX.op?.[i]?" open":""}><summary><span><b data-md-nm="types.${i}">${esc(t.nom||"Sans nom")}</b><small>${esc(SPT.find(x=>x[0]===t.s)?.[1]||t.s)} | ${fm(totType(t))}${t.cle?" | clé":""}</small></span></summary>
    <div class="md-type-h">${ligneTxt(`types.${i}.nom`,"Nom")}${suppr("types."+i)}</div>
    <div class="md-type-g"><select data-md="types.${i}.s">${SPT.map(([k,l])=>`<option value="${k}"${t.s===k?" selected":""}>${l}</option>`).join("")}</select>
      ${t.st?`<span class="md-in">${totType(t)} min</span>`:`<label class="md-in"><input type="number" data-md="types.${i}.d" data-num value="${t.d??45}">min</label>`}
      <label class="md-ck"><input type="checkbox" data-md="types.${i}.cle" data-bool${t.cle?" checked":""}> clé</label></div>
    <div class="en-chips">${KT.map(([k,l])=>`<button type="button" data-md-k2="${i}:${k}" aria-pressed="${(t.k||"fond")===k}">${l}</button>`).join("")}</div>
    <div class="en-chips">${[["1","Avec exercices"],["0","Sans exercices"]].map(([v,l])=>`<button type="button" data-md-st="${i}:${v}" aria-pressed="${!!t.st===(v==="1")}">${l}</button>`).join("")}</div>
    ${t.st?`<div class="md-bls">${(t.bl||[]).map((b,j)=>{const p=`types.${i}.bl.${j}`;return`<div class="md-bl md-bl-${b.b}"><div class="md-bl-h"><select data-md="${p}.b" data-md-re>${BK.map(([k,l])=>`<option value="${k}"${b.b===k?" selected":""}>${l}</option>`).join("")}</select>
        <span class="md-bl-o">${j?`<button type="button" class="en-x" data-md-up="${i}:${j}" aria-label="Monter">↑</button>`:""}${suppr(p)}</span></div>
      <div class="md-bl-g">${b.b==="exo"?`<label>Répétitions<span class="md-in"><input type="number" data-md="${p}.n" data-num value="${b.n??1}">×</span></label>`:""}
        <label>Temps<span class="md-in"><input type="number" data-md="${p}.d" data-num value="${b.d??10}">min</span></label>
        <label>Intensité<select data-md="${p}.i">${optI(b.i,MD)}</select></label>
        ${b.b==="exo"?`<label>Récup entre<span class="md-in"><input type="number" data-md="${p}.r" data-num value="${b.r??2}">min</span></label>`:""}</div></div>`}).join("")}
      <button type="button" class="btn sec small" data-md-addbl="${i}">+ Bloc</button></div>`:ligneTxt(`types.${i}.c`,"Contenu : EF, continu souple, 5×300…")}
    <small data-md-prev="types.${i}">${esc(avecCfg(MD,()=>clair(txtType(t))))}</small><small class="en-cible" data-md-cib="types.${i}">${esc(avecCfg(MD,()=>cible(ALEX,null,txtType(t))))}</small></details>`;
  const bloc=(k,titre,txt)=>{const l=T.map((t,i)=>[t,i]).filter(([t])=>(t.k||"fond")===k);return`<div class="card"><div class="en-ttl"><h2>${titre}</h2><span class="pill">${l.length}</span></div><span class="hint">${txt}</span>${l.map(([t,i])=>carte(t,i)).join("")}<button type="button" class="btn sec" data-md-add="types" data-md-k="${k}">+ Séance</button></div>`};
  return bloc("spe","Séances spécifiques","Le plan en place une par semaine et par sport : intensités vite ou tempo en Fond, seuil en Fond + rythme, rythme d'objectif ensuite. Échauffement et retour au calme s'ajustent au temps de la séance.")
    +bloc("fond","Séances de fond","Le plan les utilise les autres jours (sauf les séances clés, réservées au calendrier). Sans séance de fond pour un sport : « facile ».")
    +bloc("both","Fond/Spécifique","Utilisables en séance spécifique et en séance de fond.")
    +`<div class="card"><h2>Semaine de l'objectif</h2><span class="hint">Les 3 dernières séances avant le jour J, par sport.</span>
    ${[["run","Course à pied"],["bike","Vélo"],["tri","Triathlon"]].map(([k,l])=>`<b class="md-sp">${l}</b>${["J-3","J-2","J-1"].map((j,n)=>`<label class="md-q"><span>${j}</span>${ligneTxt(`fin.${k}.${n}`)}<small data-md-prev="fin.${k}.${n}">${esc(avecCfg(MD,()=>clair(MD.fin[k]?.[n]||"")))}</small></label>`).join("")}`).join("")}</div>`}
function secInd(){return`<div class="card"><h2>Indicateurs des athlètes</h2><span class="hint">Repères chroniques ou spécifiques. Fiche de l'athlète › Paramétrage › Repères, et son onglet Entraînement (bouton ? = le test). VMA, FC seuil, FC max, CSS et rythme d'objectif servent au calcul des allures et FC des séances.</span>
  ${MD.ind.map((x,i)=>`<div class="md-type"><div class="md-type-h">${ligneTxt(`ind.${i}.nom`,"Nom")}${suppr("ind."+i)}</div><div class="md-type-g">${ligneTxt(`ind.${i}.u`,"Unité")}</div>${ligneTxt(`ind.${i}.aide`,"Le test à faire (affiché avec le bouton ?)",true)}</div>`).join("")}
  <button type="button" class="btn sec" data-md-add="ind">+ Indicateur</button></div>`}
function secJeu(){return`<div class="card"><h2>Points</h2>${PTS.map(([p,l,u])=>ligneNum(p,l,u,"")).join("")}</div>
  <div class="card"><h2>Grades</h2>${MD.grades.map((g,i)=>`<div class="md-type-h">${ligneTxt(`grades.${i}.0`,"Grade")}<label class="md-in"><input type="number" data-md="grades.${i}.1" data-num value="${g[1]}"${i?"":" disabled"}>pts</label>${i?suppr("grades."+i):""}</div>`).join("")}<button type="button" class="btn sec" data-md-add="grades">+ Grade</button></div>
  <div class="card"><h2>Badges</h2>${MD.badges.map((b,i)=>`<div class="md-type"><div class="md-type-h">${ligneTxt(`badges.${i}.n`,"Badge")}${suppr("badges."+i)}</div><div class="md-type-g"><select data-md="badges.${i}.t">${BT.map(t=>`<option value="${t[0]}"${b.t===t[0]?" selected":""}>${t[1]}</option>`).join("")}</select><label class="md-in"><input type="number" data-md="badges.${i}.v" data-num value="${b.v}">seuil</label></div></div>`).join("")}<button type="button" class="btn sec" data-md-add="badges">+ Badge</button></div>
  <div class="card"><h2>Réflexes</h2>${MD.habits.map((h,i)=>`<div class="md-type-h"><button type="button" class="en-x" data-md-ic="${i}" aria-label="Changer l'icône"><svg viewBox="0 0 48 48" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">${HIC[h.ic]||""}</svg></button>${ligneTxt(`habits.${i}.n`,"Réflexe")}${suppr("habits."+i)}</div>`).join("")}<button type="button" class="btn sec" data-md-add="habits">+ Réflexe</button></div>
  <div class="card"><h2>Citations</h2>${MD.citations.map((c,i)=>`<div class="md-type-h">${ligneTxt("citations."+i,"Citation",true)}${suppr("citations."+i)}</div>`).join("")}<button type="button" class="btn sec" data-md-add="citations">+ Citation</button></div>`}
const SECS=[["regles","Règles"],["seances","Séances"],["ind","Indicateurs"],["jeu","Jeu"]];
function monModele(){mdInit();if(MDX.sec==="mots")MDX.sec="regles";const s=MDX.sec;
  return`<div class="md-bar${mdSale()?" sale":""}" id="md-bar">${barreH()}</div>
  <div class="card md-ex" id="md-ex">${exempleH()}</div>
  <div class="en-tabs md-nav">${SECS.map(([k,l])=>`<button data-md-sec="${k}" aria-selected="${s===k}">${l}</button>`).join("")}</div>
  ${s==="regles"?secRegles():s==="seances"?secSeances():s==="ind"?secInd():secJeu()}
  <button type="button" class="btn sec" data-md-origine>Tout remettre comme à l'origine</button>`}
function barreH(){return mdSale()?`<span><b>Modifications non enregistrées</b><small>Elles comptent pour le prochain plan généré une fois enregistrées.</small></span><span class="md-bt"><button type="button" class="btn sec small" data-md-annuler>Annuler</button><button type="button" class="btn acc small" data-md-save>Enregistrer</button></span>`
  :`<span><b>Modèle enregistré</b><small>Il s'applique à chaque plan généré (fiche › Enregistrer).</small></span>`}
// Met à jour la barre, l'exemple et les aperçus sans redessiner les champs (le curseur reste en place)
function mdMaj(){const b=$("#md-bar");if(b){b.className="md-bar"+(mdSale()?" sale":"");b.innerHTML=barreH()}const x=$("#md-ex");if(x)x.innerHTML=exempleH();
  document.querySelectorAll("[data-md-nm]").forEach(el=>{el.textContent=getP(MD,el.dataset.mdNm)?.nom||"Sans nom"});
  document.querySelectorAll("[data-md-cib]").forEach(el=>{el.textContent=avecCfg(MD,()=>cible(ALEX,null,txtType(getP(MD,el.dataset.mdCib))))});
  document.querySelectorAll("[data-md-prev]").forEach(el=>{const p=el.dataset.mdPrev;el.textContent=avecCfg(MD,()=>/^types\.\d+$/.test(p)?clair(txtType(getP(MD,p))):clair(getP(MD,p)||""))});
  const t=document.querySelector('[data-en-top="modele"]');if(t)t.textContent="Mon modèle"+(mdSale()?" •":"")}
const NEUF={types:k=>k==="fond"?{nom:"Nouvelle séance de fond",s:"CAP",k:"fond",st:false,d:45,c:"EF",cle:false}:{nom:"Nouvelle séance",s:"CAP",k:k||"spe",st:true,bl:BL(3,8,"seuil",2),cle:false},ind:()=>({id:"i"+Date.now().toString(36),nom:"Nouvel indicateur",u:"",aide:""}),glo:()=>["nouveau mot","nouveau mot",""],grades:()=>["Nouveau grade",(MD.grades.at(-1)?.[1]||0)+800],badges:()=>({n:"Nouveau badge",t:"velo",v:150}),habits:()=>({id:"h"+Date.now().toString(36),n:"Nouveau réflexe",ic:"fruit"}),citations:()=>""};
document.addEventListener("input",e=>{const t=e.target;if(!t.closest("#coach")||!MD)return;
  if(/^glo\.\d+\.1$/.test(t.dataset.md||"")){const i=+t.dataset.md.split(".")[1];if(!GLO0.some(x=>x[0]===MD.glo[i][0]))MD.glo[i][0]=t.value}
  if(t.dataset.md!==undefined){let v=t.dataset.bool!==undefined?t.checked:t.dataset.num!==undefined?(t.value===""?null:+t.value):t.value;if(v===null)return;setP(MD,t.dataset.md,v);t.closest(".md-row")?.classList.toggle("md-mod",v!==getP(CFG,t.dataset.md));return mdMaj()}
  if(t.dataset.mdxH!==undefined){MDX.h=+t.value;const v=$("#md-h-v");if(v)v.textContent=dec(MDX.h)+" h"}});
document.addEventListener("change",e=>{const t=e.target;if(!t.closest("#coach")||!MD)return;if(t.dataset.mdxH!==undefined)return mdMaj();
  if(t.dataset.md===undefined)return;if(t.tagName==="SELECT"||t.type==="checkbox"){setP(MD,t.dataset.md,t.dataset.bool!==undefined?t.checked:t.value);if(t.dataset.mdRe!==undefined)return E.renderCoach();mdMaj()}});
document.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b||!b.closest("#coach")||!MD)return;const d=b.dataset,re=()=>E.renderCoach();
  if(d.mdSec){MDX.sec=d.mdSec;return re()}
  if(d.mdxObj){MDX.obj=d.mdxObj;MDX.wk=null;return mdMaj()}if(d.mdxNiv){MDX.niv=d.mdxNiv;return mdMaj()}if(d.mdxWk!==undefined){MDX.wk=+d.mdxWk;return mdMaj()}
  if(d.mdxJ!==undefined){const v=+d.mdxJ;if(MDX.j.includes(v)){if(MDX.j.length<=3)return toast("3 jours minimum");MDX.j=MDX.j.filter(x=>x!==v)}else MDX.j=[...MDX.j,v].sort();return mdMaj()}
  if(d.mdAddbl){const ty=MD.types[+d.mdAddbl];(ty.bl??=[]);const r=ty.bl.findLastIndex(b=>b.b==="rac");ty.bl.splice(r<0?ty.bl.length:r,0,{b:"exo",n:1,d:5,i:"tempo",r:2});return re()}
  if(d.mdUp){const[i,j]=d.mdUp.split(":").map(Number),l=MD.types[i].bl;[l[j-1],l[j]]=[l[j],l[j-1]];return re()}
  if(d.mdK2){const[i,k]=d.mdK2.split(":");MD.types[+i].k=k;return re()}
  if(d.mdSt){const[i,v]=d.mdSt.split(":");const ty=MD.types[+i];ty.st=v==="1";if(!ty.st&&!ty.c)ty.c="EF";if(ty.st&&!ty.bl?.length)ty.bl=BL(1,+ty.d>30?+ty.d-25:10,"EF",2);return re()}
  if(d.mdAdd==="types")(MDX.op??={})[MD.types.length]=true;   // nouvelle séance : ouverte
  if(d.mdAdd){(MD[d.mdAdd]??=[]).push(NEUF[d.mdAdd](d.mdK));re();const l=document.querySelectorAll(`[data-md^="${d.mdAdd}.${MD[d.mdAdd].length-1}"]`)[0];l?.focus();l?.select?.();return}
  if(d.mdDel){const p=d.mdDel.split("."),i=+p.pop(),arr=getP(MD,p.join("."));if(!b.dataset.ok){b.dataset.ok=1;b.textContent="Sûr ?";return}arr.splice(i,1);return re()}
  if(d.mdIc!==undefined){const h=MD.habits[+d.mdIc],k=Object.keys(HIC);h.ic=k[(k.indexOf(h.ic)+1)%k.length];return re()}
  if(d.mdRaz){setP(MD,d.mdRaz,clone(getP(CFG0,d.mdRaz)));return re()}
  if("mdAnnuler" in d){MD=clone(CFG);toast("Modifications annulées");return re()}
  if("mdOrigine" in d){if(!b.dataset.ok){b.dataset.ok=1;b.textContent="Toucher pour confirmer (il faudra ensuite enregistrer)";return}const keep={habits:MD.habits};MD=clone(CFG0);MD.glo=clone(GLO0);MD.info={};MD.msg={};MD.habits=keep.habits;toast("Modèle d'origine chargé : enregistre pour l'appliquer");return re()}
  if("mdSave" in d){const m=MD.m,tot=m.tri.N+m.tri.V+m.tri.CAP;if(tot!==100)return toast(`Triathlon : le total fait ${tot} %, il faut 100 %`);
    MD.citations=(MD.citations||[]).map(x=>String(x).trim()).filter(Boolean);for(const k of Object.keys(MD.msg||{}))if(!String(MD.msg[k]).trim())delete MD.msg[k];for(const k of Object.keys(MD.info||{}))if(!String(MD.info[k]).trim())delete MD.info[k];
    const parti=CFG.habits.map(h=>h.id).filter(k=>!MD.habits.some(h=>h.id===k)),ancien=CFG;CFG=clone(MD);appliquerMsg();occupe(b,true);
    try{await sauverCfg();for(const a of D.ath){const r=(a.reflexes||[]).map(rid);if(r.some(k=>parti.includes(k))){a.reflexes=r.filter(k=>!parti.includes(k));sb.from("entrainement_athletes").update({reflexes:a.reflexes}).eq("membre_id",a.membre_id).then(()=>{})}}
      MD=null;toast("Modèle enregistré : il servira au prochain plan généré");re()}catch(er){CFG=ancien;appliquerMsg();occupe(b,false)}}},true);

document.addEventListener("click",e=>{const b=e.target.closest?.("[data-en-test]");if(!b)return;e.preventDefault();e.stopPropagation();const x=CFG.ind?.[+b.dataset.enTest];if(!x)return;
  ouvrirPanel(`<div style="display:grid;gap:12px"><h2>${esc(x.nom)}${x.u?` <span class="hint">(${esc(x.u)})</span>`:""}</h2><p style="margin:0;line-height:1.5">${esc(x.aide||"Pas encore de test décrit.").replace(/\n/g,"<br>")}</p><button class="btn pri" data-close>OK</button></div>`)},true);
async function supprimerPlan(id,tout){const ids=sesOf(id).map(s=>s.id);
  await q(sb.from("demandes_seances").delete().eq("membre_id",id),"Demandes");if(tout)await q(sb.from("demandes_reperes").delete().eq("membre_id",id),"Demandes");await q(sb.from("ressentis").delete().eq("membre_id",id),"Ressentis");await q(sb.from("seances").delete().eq("membre_id",id),"Séances");
  if(tout){await q(sb.from("reflexes_jours").delete().eq("membre_id",id),"Réflexes");await q(sb.from("objectifs").delete().eq("membre_id",id),"Objectifs");await q(sb.from("indisponibilites").delete().eq("membre_id",id),"Indisponibilités");await q(sb.from("entrainement_athletes").delete().eq("membre_id",id),"Athlète")}
  else await statut(id,"brouillon");return ids.length}
document.addEventListener("click",async e=>{const b=e.target.closest?.("[data-en-delplan],[data-en-delath]");if(!b||!b.closest("#coach")||C.sel==null)return;e.stopPropagation();const tout=b.dataset.enDelath!==undefined,id=C.sel;
  if(!b.dataset.ok){b.dataset.ok=1;b.textContent=tout?`Toucher pour retirer ${prenomDe(id)} (définitif)`:"Toucher pour supprimer toutes les séances (définitif)";return}
  occupe(b,true);try{const n=await supprimerPlan(id,tout);toast(tout?`${prenomDe(id)} n'est plus suivi·e`:`Plan supprimé (${n} séance${n>1?"s":""})`);if(tout){C.sel=null;C.draft=null}else C.sub="obj";await rel()}catch(er){occupe(b,false)}},true);
// Demandes de modification des repères (athlète → coach)
const demandesRep=id=>{const l=D.drp.filter(x=>x.membre_id===id&&x.statut==="en_attente"),al=athOf(id)?.allures||{};return l.length?`<div class="card"><h2>Repères proposés par ${esc(prenomDe(id))}</h2>${l.map(x=>`<div class="en-dem"><span>${esc(x.nom)} : <b>${esc(x.valeur)}</b> (actuel : ${esc(al[x.cle]||"–")})${x.motif?`<br><span class="hint">${esc(x.motif)}</span>`:""}</span><div style="display:flex;gap:8px"><button class="btn acc small" data-drp-ok="${x.id}">Accepter</button><button class="btn sec small" data-drp-ko="${x.id}">Refuser</button></div></div>`).join("")}</div>`:""};
document.addEventListener("click",async e=>{const b=e.target.closest?.("[data-drp-ok],[data-drp-ko]");if(!b||!b.closest("#coach"))return;e.stopPropagation();const okk=b.dataset.drpOk!==undefined,x=D.drp.find(y=>y.id==(b.dataset.drpOk||b.dataset.drpKo));if(!x)return;occupe(b,true);
  try{if(okk){const a=athOf(x.membre_id),al={...(a?.allures||{}),[x.cle]:x.valeur};await q(sb.from("entrainement_athletes").update({allures:al}).eq("membre_id",x.membre_id),"Repère");if(a)a.allures=al;C.draft=null}
    await q(sb.from("demandes_reperes").update({statut:okk?"acceptee":"refusee",traite_le:new Date().toISOString()}).eq("id",x.id),"Demande");toast(okk?`${x.nom} mis à jour`:"Demande refusée");await rel()}catch(er){occupe(b,false)}},true);
document.addEventListener("toggle",e=>{const o=e.target?.dataset?.mdOpen;if(o!=null)(MDX.op??={})[o]=e.target.open},true);   // séance type ouverte ou fermée : gardé au réaffichage
// =====================================================================
// COACH › FICHE › CALENDRIER : glisser une séance type sur un jour, déplacer une séance, compteurs par semaine
// =====================================================================
C.cal=null;C.pick=null;
const SPC={N:"#2b8a9a",V:"#2b5f8a",HT:"#2b5f8a",CAP:"var(--red)",Renfo:"#7a6a4f",Objectif:"var(--ink)",Autre:"var(--muted)"};
const spDe=t=>/^OBJECTIF/.test(t)?"Objectif":(t.match(/^(N|V|HT|CAP|Renfo)\b/)||[])[1]||"Autre";
function ciblesDe(id){const a=athOf(id);if(!a||!goalsOf(id).length)return{};try{const d=draftDe(id),w=gen(d,d.goals,d.offs),o={};w.forEach(x=>{const l=x.ses.filter(s=>!/OBJECTIF/.test(s.t));o[iso(x.mon)]={min:l.reduce((t,s)=>t+s.min,0),n:l.length,q:l.filter(s=>effort(s.t)>=5).length,ph:x.phase}});return o}catch(e){return{}}}
function coachCal(id){const t0=auj(),m0=C.cal||(C.cal=new Date(t0.getFullYear(),t0.getMonth(),1)),fin=new Date(m0.getFullYear(),m0.getMonth()+1,0),deb=monday(m0),cib=ciblesDe(id),ses=sesOf(id),T=CFG.types||[];
  const sem=[];for(let d=deb;d<=fin;d=addD(d,7))sem.push(d);
  const etat=(v,c,tol)=>c==null?"":Math.abs(v-c)<=tol?"ok":v<c?"bas":"haut";
  return`<div class="card cal-pal"><div class="en-ttl"><h2>Séances types</h2><span class="hint">${C.pick!=null?"Touche un jour pour la poser":"Glisse sur un jour, ou touche puis touche un jour"}</span></div>
    ${SPT.map(([k,l])=>{const g=T.map((t,i)=>[t,i]).filter(([t])=>(SPT.some(x=>x[0]===t.s)?t.s:"Autre")===k);return g.length?`<b class="cal-sp" style="--c:${SPC[k]||SPC.Autre}">${l}</b><div class="cal-types">${g.map(([t,i])=>`<button type="button" draggable="true" class="cal-t" data-cal-type="${i}" aria-pressed="${C.pick===i}" style="--c:${SPC[t.s]||SPC.Autre}"><b>${esc(t.nom)}</b><small>${esc(fm(dur(txtType(t))||+t.d||0))}${t.cle?" | clé":""}</small></button>`).join("")}</div>`:""}).join("")||`<span class="hint">Ajoute des séances types dans Mon modèle › Séances.</span>`}</div>
  <div class="cal-nav"><button type="button" class="btn sec small" data-cal-m="-1">‹</button><b>${m0.toLocaleDateString("fr-FR",{month:"long",year:"numeric"})}</b><button type="button" class="btn sec small" data-cal-m="1">›</button></div>
  <div class="cal">${WK.map(x=>`<span class="cal-j">${x}</span>`).join("")}
  ${sem.map(lun=>{const l=ses.filter(s=>{const d=pd(s.date);return d>=lun&&d<addD(lun,7)&&!/OBJECTIF/.test(s.texte)}),c=cib[iso(lun)],tot=l.reduce((t,s)=>t+(s.duree||0),0),q=l.filter(s=>(s.effort||0)>=5).length;
    const e1=etat(tot,c?.min,Math.max(20,(c?.min||0)*.15)),e2=etat(l.length,c?.n,0),e3=etat(q,c?.q,0),ok=c&&[e1,e2,e3].every(x=>x==="ok");
    return[0,1,2,3,4,5,6].map(i=>{const d=addD(lun,i),di=iso(d),js=ses.filter(s=>s.date===di);return`<div class="cal-d${d.getMonth()!==m0.getMonth()?" hors":""}${di===iso(t0)?" auj":""}" data-cal-day="${di}"><span class="cal-n">${d.getDate()}</span>${js.map(s=>`<button type="button" draggable="true" class="cal-s${s.cle?" cle":""}" data-cal-ses="${s.id}" style="--c:${SPC[spDe(s.texte)]}" title="${esc(clair(s.texte))}">${/OBJECTIF/.test(s.texte)?"Obj.":`${{CAP:"C",V:"V",HT:"HT",N:"N",Renfo:"R"}[spDe(s.texte)]||""} ${fm(s.duree||0)}`}</button>`).join("")}</div>`}).join("")
    +`<div class="cal-c ${c?ok?"ok":"ko":""}"><span>${c?`${ok?"✓":"!"} ${esc(phn(c.ph))}`:"Hors plan"}</span><span class="${e1}">${fm(tot)}${c?` / ${fm(c.min)}`:""}</span><span class="${e2}">${l.length}${c?` / ${c.n}`:""} séance${l.length>1?"s":""}</span><span class="${e3}">${q}${c?` / ${c.q}`:""} qualité</span></div>`}).join("")}</div>
  <button type="button" class="btn sec" data-cal-types>Créer ou modifier mes séances types ›</button>
  <span class="hint">Compteurs : réalisé dans le calendrier / prévu par le modèle pour cette semaine. ✓ quand le temps (à 15 % près), le nombre de séances et de séances de qualité correspondent. Touche une séance pour la modifier ou la supprimer.</span>`}
async function poserType(id,i,date){const t=CFG.types[i];if(!t)return;const tx=txtType(t),ph=sesOf(id).find(s=>monday(pd(s.date))-monday(pd(date))===0&&s.phase)?.phase||"";
  try{await q(sb.from("seances").insert({membre_id:id,date,texte:tx,duree:dur(tx)||+t.d||0,effort:effort(tx),cle:!!t.cle,phase:ph,modifiee:true}),"Séance");await marquerModifie(id);toast(`${t.nom} : ${fdl(pd(date))}`);rel()}catch(e){}}
async function deplacer(id,sid,date){const s=D.ses.find(x=>x.id==sid);if(!s||s.date===date)return;try{await q(sb.from("seances").update({date,modifiee:true}).eq("id",sid),"Séance");await marquerModifie(id);toast(`Séance déplacée : ${fdl(pd(date))}`);rel()}catch(e){}}
document.addEventListener("dragstart",e=>{const b=e.target.closest?.("[data-cal-type],[data-cal-ses]");if(!b)return;e.dataTransfer.setData("text/plain",b.dataset.calType!==undefined?"t:"+b.dataset.calType:"s:"+b.dataset.calSes);e.dataTransfer.effectAllowed="copyMove"});
document.addEventListener("dragover",e=>{const d=e.target.closest?.("[data-cal-day]");if(!d)return;e.preventDefault();document.querySelectorAll(".cal-d.vise").forEach(x=>x!==d&&x.classList.remove("vise"));d.classList.add("vise")});
document.addEventListener("dragleave",e=>{const d=e.target.closest?.("[data-cal-day]");if(d&&!d.contains(e.relatedTarget))d.classList.remove("vise")});
document.addEventListener("drop",e=>{const d=e.target.closest?.("[data-cal-day]");if(!d||C.sel==null)return;e.preventDefault();d.classList.remove("vise");const v=e.dataTransfer.getData("text/plain");
  if(v.startsWith("t:"))poserType(C.sel,+v.slice(2),d.dataset.calDay);else if(v.startsWith("s:"))deplacer(C.sel,v.slice(2),d.dataset.calDay)});
document.addEventListener("click",e=>{if(!e.target.closest("#coach")||C.sub!=="cal")return;const b=e.target.closest("[data-cal-types],[data-cal-type],[data-cal-ses],[data-cal-m],[data-cal-day]");if(!b)return;e.stopPropagation();
  if(b.dataset.calTypes!==undefined){C.top="modele";MDX.sec="seances";E.renderCoach();return scrollTo(0,0)}
  if(b.dataset.calM){C.cal=new Date(C.cal.getFullYear(),C.cal.getMonth()+(+b.dataset.calM),1);return E.renderCoach()}
  if(b.dataset.calType!==undefined){const i=+b.dataset.calType;C.pick=C.pick===i?null:i;return E.renderCoach()}
  if(b.dataset.calSes)return editerSeance(C.sel,b.dataset.calSes);
  if(b.dataset.calDay&&C.pick!=null){const i=C.pick;C.pick=null;return poserType(C.sel,i,b.dataset.calDay)}},true);

// =====================================================================
// ATHLÈTE
// =====================================================================
const A={raison:null,mode:"complet",dmin:30,km:"",unit:"h",sub:"today",phase:"signal",tok:-Math.PI/2,c:{fatigue:2,sommeil:"bon",douleur:false},rpe:4,dt:0,si:0};
const DAYT=[{n:"Sortie longue le matin",sess:8.5,len:3,m:[[1,[.55,.15,.3],"Flocons ou pain, œufs ou fromage blanc, fruit"],[.45,[.7,.3,0],"Ravito : barre, compote, boisson"],[1,[.4,.3,.3],"Féculents, viande ou poisson, légumes"],[.45,[.5,.2,.3],"Yaourt, fruit, amandes"],[.6,[.2,.5,.3],"Soupe ou légumes, œufs ou poisson"]]},
  {n:"Séance l'après-midi",sess:14.5,len:1.25,m:[[.9,[.45,.2,.35],"Pain complet, œufs ou fromage blanc, fruit"],[.3,[.3,.5,.2],"Fruit ou yaourt"],[.75,[.45,.3,.25],"Tôt (12h) et digeste"],[.7,[.5,.2,.3],"Récup : laitage, fruit, pain"],[.8,[.3,.4,.3],"Assiette complète"]]},
  {n:"Séance le soir",sess:18,len:1.25,m:[[.8,[.45,.2,.35],"Pain complet, œufs, fruit"],[.3,[0,.6,.4],"Fruit ou yaourt"],[.9,[.35,.35,.3],"Assiette équilibrée"],[.6,[.65,.15,.2],"Banane, pain, chocolat : 1h30 avant"],[.7,[.3,.4,.3],"Féculents, légumes, protéines"]]},
  {n:"Repos",sess:null,m:[[.7,[.35,.25,.4],"Pain complet, œufs, fruit"],[.2,[0,1,0],"Un fruit si faim"],[.8,[.2,.5,.3],"Moitié légumes, protéines"],[.25,[0,.5,.5],"Yaourt"],[.6,[.15,.55,.3],"Légumes, protéines, peu de féculents"]]}];
const MEALS=["7h","10h","12h30","16h30","19h30"],MN=["Petit-déj","Collation","Déjeuner","Goûter","Dîner"],FC=["var(--warn)","var(--ok)","var(--red)"];
E.renderAthlete=()=>{const el=$("#entrainement");if(!el)return;const id=AID(),s=suiviDe(id),G=mainG(goalsOf(id)),{g,n}=grade(s.xp);
  el.innerHTML=`${E.apercu!=null?`<div class="apercu-m" style="display:flex;justify-content:space-between;align-items:center;gap:10px"><span>Aperçu de ${esc(prenomDe(id))} | rien n'est enregistré</span><button data-en-quit type="button">Quitter l'aperçu</button></div>`:""}<div class="en-hero"><div><h2>${G?`Cap sur ${esc(G.titre)}`:"Mon entraînement"}</h2><span class="hint">${G?`${esc(gLabel(G))} | ${fds(pd(G.date))}`:""}</span></div><div class="en-j">${G?"J-"+jx(G.date):""}<small>semaine ${Math.max(1,s.TW)}</small></div></div>
  ${echelle(s)}
  <div class="en-tabs">${[["today","Ma séance"],["plan","Mon plan"],["bilan","Mon bilan"],["fuel","Mes repas"],["jeu","Le jeu"]].map(x=>`<button data-en-a="${x[0]}" aria-selected="${A.sub===x[0]}">${x[1]}</button>`).join("")}</div>`
  +(({today:aToday,plan:aPlan,bilan:aBilan,fuel:aFuel,jeu:aJeu})[A.sub]||aToday)(id,s);dessiner()};
// Échelle des grades : du plus bas au plus haut, position actuelle en rouge
function echelle(s){const G=[...CFG.grades].sort((a,b)=>a[1]-b[1]),{g,n}=grade(s.xp),k=G.indexOf(g),f=n?(s.xp-g[1])/(n[1]-g[1]):1;
  return`<div class="en-lad" style="--n:${G.length}"><div class="en-form">Assiduité + sommeil + nutrition <b>= performance et progrès</b></div><div class="en-lad-b">${G.map((x,i)=>`<span><i style="width:${i<k?100:i===k?Math.round(100*f):0}%"></i></span>`).join("")}</div>
  <div class="en-lad-l">${G.map((x,i)=>`<span class="${i<k?"on":i===k?"cur":""}">${esc(x[0])}<small>${x[1]} pts</small></span>`).join("")}</div>
  <span class="hint"><b style="color:var(--ink)">${s.xp} pts</b>${n?` | ${n[1]-s.xp} pts avant ${esc(n[0])}`:" | grade maximum"} | série de ${s.streak} semaine${s.streak>1?"s":""} pleine${s.streak>1?"s":""}</span></div>`}
function jourSeances(id){const t=iso(auj()),l=sesOf(id),p=A.past!=null&&l.find(s=>s.id==A.past);if(p)return{td:[p],nx:l.find(s=>s.date>t),se:p};const td=l.filter(s=>s.date===t).sort((p,q)=>/^Renfo/.test(p.texte)-/^Renfo/.test(q.texte)),nx=l.find(s=>s.date>t);return{td,nx,se:td[A.si]||td[0]}}
// Séances des 2 derniers jours sans ressenti : l'athlète peut encore les valider
const aValider=id=>{const t=iso(auj()),t2=iso(addD(auj(),-2));return sesOf(id).filter(s=>s.date>=t2&&s.date<t&&s.duree>0&&!/OBJECTIF/.test(s.texte)&&!resOf(s.id))};
function aToday(id,s){const{td,nx,se}=jourSeances(id),r=se&&resOf(se.id),lastF=[...s.fx].reverse().find(x=>x.f)?.f,cit=citationDuJour(),av=A.past!=null?[]:aValider(id);
  let h=cit&&A.past==null?`<div class="en-cit"><span>Citation du jour</span><p>${esc(cit)}</p></div>`:"";
  if(av.length)h+=`<div class="card en-dem"><b>Oublié de valider ?</b><span class="hint">Tu peux encore donner ton ressenti sur les 2 derniers jours.</span><div style="display:grid;gap:6px">${av.map(x=>`<button class="btn sec" style="text-align:left" data-en-past="${x.id}">${fdl(pd(x.date))} | ${esc(clair(x.texte))}</button>`).join("")}</div></div>`;
  if(A.past!=null)h+=`<button class="btn sec small" style="justify-self:start" data-en-auj>‹ Retour à aujourd'hui</button>`;
  h+=`<div class="card">`;if(td.length>1)h+=`<div class="en-tabs">${td.map((x,i)=>`<button data-en-si="${i}" aria-selected="${x===se}">${esc(disc(x.texte))}${momentDe(id,x)?" | "+momentDe(id,x):""}</button>`).join("")}</div>`;if(!se)h+=`<span class="sect">${fdl(auj())}</span><h2>Repos</h2><span class="hint">Récupère bien.</span>`;
  else{h+=`<span class="sect">${A.past!=null?"À valider | ":""}${fdl(pd(se.date))}${momentDe(id,se)?" | "+momentDe(id,se):""} | ${disc(se.texte)} | effort visé ${se.effort}/10</span><h2 style="text-transform:none">${esc(clair(se.texte))}</h2>${cibleDe(id,se.texte)?`<span class="en-cible">${esc(cibleDe(id,se.texte))}</span>`:""}<button class="btn sec small" style="justify-self:start" data-en-sd="${se.id}">Détails, allures et lexique</button>`;
    if(r)h+=`<div class="en-res" style="border-color:${r.faite?FEU[r.feu][1]:"var(--muted)"}"><b>${r.faite?FEU[r.feu][0]+(r.duree_reelle!=null&&r.duree_reelle<se.duree?` | fait ${fm(r.duree_reelle)} sur ${fm(se.duree)}`:"")+(r.km?` | ${String(r.km).replace(".",",")} km`:""):"Pas faite"}</b> | ${r.raison?`Raison : ${RLAB[r.raison].toLowerCase()}. `:""}${r.faite&&["rouge","orange"].includes(r.feu)?FEU[r.feu][2]:r.raison?RMSG[r.raison]:r.faite?FEU[r.feu][2]:"On ne rattrape pas."}</div><button class="btn sec small" style="justify-self:start" data-en-redo>Modifier mon ressenti</button>`;
    else if(A.phase==="action")h+=`${A.mode==="partiel"?`<label>Durée faite (min) sur ${se.duree}<input type="number" min="5" step="5" max="${se.duree}" value="${A.dmin}" data-en-dmin></label><label>Pourquoi moins que prévu ?</label>${chipsH(RAISONS,v=>A.raison===v,"data-en-rs")}`:""}<label>Distance (km, facultatif)<input type="number" min="0" step="0.1" inputmode="decimal" value="${A.km}" data-en-km></label><label>Effort ressenti : ${A.rpe}/10<input type="range" min="1" max="10" value="${A.rpe}" data-en-rpe></label>
      <label>Fatigue générale</label>${chipsH([[1,"1 fraîche"],[2,"2"],[3,"3"],[4,"4"],[5,"5 vidée"]],v=>A.c.fatigue==v,"data-en-fat")}
      <label>Sommeil de la nuit précédente</label>${chipsH([["bon","Bon"],["moyen","Moyen"],["mauvais","Mauvais"]],v=>A.c.sommeil===v,"data-en-sl")}
      <label>Douleur qui gêne</label>${chipsH([["0","Non"],["1","Oui"]],v=>A.c.douleur===(v==="1"),"data-en-pain")}<button class="btn acc" data-en-send>Valider</button>`;
    else if(A.phase==="skip")h+=`<label>Pourquoi pas faite ?</label>${chipsH(RAISONS,v=>A.raison===v,"data-en-rs")}<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn acc" data-en-skipok>Valider</button><button class="btn sec" data-en-cancel>Annuler</button></div>`;
    else h+=`<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn acc" data-en-done>Faite</button><button class="btn sec" data-en-part>En partie</button><button class="btn sec" data-en-skip>Pas faite</button></div>`}
  h+=`</div>${aReflexes(id)}<div class="card"><div class="en-ttl"><h2>Ma boucle</h2></div><div class="en-fig" style="min-height:270px"><svg id="en-loop"></svg></div></div>`;
  if(nx){const{t,pq}=adaptSuite(nx,r,se);h+=`<div class="card"><span class="sect">Prochaine séance | ${fdl(pd(nx.date))}${t!==nx.texte?" | adaptée":""}</span><b>${esc(clair(t))}</b>${t!==nx.texte?`<span class="hint">Prévu : ${esc(clair(nx.texte))} | ${esc(pq)}</span>`:""}<button class="btn sec small" style="justify-self:start" data-en-sd="${nx.id}">Détails ou empêchement</button></div>`}
  return h}
// Repères de l'athlète (indicateurs remplis par le coach)
// Repères de l'athlète : valeurs, test à faire, demande de modification au coach
const REP=()=>[...ALL.map(([k,l,u])=>({k,nom:l,u})),...(CFG.ind||[]).map((x,i)=>({k:indKey(x),nom:x.nom,u:x.u,ti:x.aide?i:null}))];
const mesReperes=id=>{const al=athOf(id)?.allures||{},l=REP().filter(x=>al[x.k]),dp=D.drp.filter(x=>x.membre_id===id).slice(0,6);if(!(CFG.ind||[]).length&&!l.length)return"";
  return`<details class="card en-dem-l"${dp.some(x=>x.statut==="en_attente")?" open":""}><summary><h2>Mes repères</h2><span class="pill">${l.length}</span></summary><div class="en-pace" style="grid-template-columns:minmax(0,1fr) auto auto">${l.map(x=>`<b>${esc(x.nom)}</b><span>${esc(al[x.k])} ${esc(x.u||"")}</span>${x.ti!=null?`<button type="button" class="en-i" data-en-test="${x.ti}" aria-label="Comment faire le test">?</button>`:"<span></span>"}`).join("")||`<span class="hint">Pas encore de repère.</span>`}</div>
  ${dp.map(x=>`<div class="en-dem" style="border-color:${x.statut==="acceptee"?"var(--ok)":x.statut==="refusee"?"var(--line)":"var(--warn)"}"><span>${esc(x.nom)} : <b>${esc(x.valeur)}</b>${x.motif?` | ${esc(x.motif)}`:""}</span><b>${x.statut==="acceptee"?"Acceptée":x.statut==="refusee"?"Refusée":"En attente du coach"}</b></div>`).join("")}
  <button type="button" class="btn sec" data-en-drp>Envoyer une demande de modification</button></details>`};
function demanderRepere(id){const al=athOf(id)?.allures||{},R=REP(),f={k:R[0]?.k,v:"",m:""};
  const draw=()=>ouvrirPanel(`<div style="display:grid;gap:12px" id="en-drp-f"><h2>Modifier un repère</h2><span class="hint">Ta demande part au coach, qui l'accepte ou la refuse.</span>
    <label>Repère<select id="drp-k">${R.map(x=>`<option value="${esc(x.k)}"${x.k===f.k?" selected":""}>${esc(x.nom)}${al[x.k]?` (actuel : ${esc(al[x.k])})`:""}</option>`).join("")}</select></label>
    <label>Nouvelle valeur<input id="drp-v" value="${esc(f.v)}" inputmode="decimal" placeholder="${esc(R.find(x=>x.k===f.k)?.u||"")}"></label>
    <label>Message (test fait, date…)<textarea id="drp-m" rows="2">${esc(f.m)}</textarea></label>
    <div style="display:flex;gap:8px"><button class="btn acc" id="drp-ok">Envoyer</button><button class="btn sec" data-close>Annuler</button></div></div>`);
  draw();const p=$("#panel");
  p.onchange=e=>{if(e.target.id==="drp-k")f.k=e.target.value};p.oninput=e=>{if(e.target.id==="drp-v")f.v=e.target.value;if(e.target.id==="drp-m")f.m=e.target.value};
  p.onclick=async e=>{const b=e.target.closest("#drp-ok");if(!b)return;if(!f.v.trim())return toast("Indique la nouvelle valeur");if(E.apercu!=null)return toast("Aperçu : rien n'est enregistré");
    const row={membre_id:id,cle:f.k,nom:R.find(x=>x.k===f.k)?.nom||f.k,valeur:f.v.trim(),motif:f.m.trim()||null,statut:"en_attente"};occupe(b,true);
    try{const r=await q(sb.from("demandes_reperes").insert(row).select(),"Demande");D.drp.unshift(r?.[0]||{...row,cree_le:new Date().toISOString()});fermer();toast("Demande envoyée au coach");E.renderAthlete()}catch(er){occupe(b,false)}}}
// Calendrier du mois (athlète, lecture seule) : toucher une séance ouvre son détail
function aCal(id){const t0=auj(),m0=A.cal||(A.cal=new Date(t0.getFullYear(),t0.getMonth(),1)),fin=new Date(m0.getFullYear(),m0.getMonth()+1,0),deb=monday(m0),ses=sesOf(id),sem=[];for(let d=deb;d<=fin;d=addD(d,7))sem.push(d);
  return`<div class="cal-nav"><button type="button" class="btn sec small" data-acal-m="-1">‹</button><b>${m0.toLocaleDateString("fr-FR",{month:"long",year:"numeric"})}</b><button type="button" class="btn sec small" data-acal-m="1">›</button></div>
  <div class="cal">${WK.map(x=>`<span class="cal-j">${x}</span>`).join("")}${sem.map(lun=>[0,1,2,3,4,5,6].map(i=>{const d=addD(lun,i),di=iso(d),js=ses.filter(s=>s.date===di);
    return`<div class="cal-d${d.getMonth()!==m0.getMonth()?" hors":""}${di===iso(t0)?" auj":""}"><span class="cal-n">${d.getDate()}</span>${js.map(s=>{const r=resOf(s.id);return`<button type="button" class="cal-s${s.cle?" cle":""}${r?" fait":""}" data-en-sd="${s.id}" style="--c:${SPC[spDe(s.texte)]}" title="${esc(clair(s.texte))}">${/OBJECTIF/.test(s.texte)?"Obj.":`${{CAP:"C",V:"V",HT:"HT",N:"N",Renfo:"R"}[spDe(s.texte)]||""} ${fm(s.duree||0)}`}${r?` <span class="en-dot" style="background:${r.faite?FEU[r.feu]?.[1]:"var(--red)"}"></span>`:""}</button>`}).join("")}</div>`}).join("")).join("")}</div>`}
function aPlan(id){const W=semaines(id),TW=suiviDe(id).TW,t=iso(auj()),dm=demOf(id).slice(0,4);if(!W.length)return`<div class="card"><p class="hint" style="margin:0">Ton coach n'a pas encore publié ton plan.</p></div>`;
  const vue=A.pv||"sem";
  return`<div class="en-tabs">${[["sem","Semaines"],["cal","Calendrier"]].map(([k,l])=>`<button data-en-pv="${k}" aria-selected="${vue===k}">${l}</button>`).join("")}</div>
  ${vue==="cal"?`<div class="card">${aCal(id)}<span class="hint">Touche une séance pour son détail. Pastille : ton ressenti.</span></div>${mesReperes(id)}`:`<div class="card"><div class="en-ttl"><h2>Mes semaines</h2></div><div class="en-fig" style="min-height:200px"><svg id="en-avol"></svg></div>
  <div class="en-leg">${[["Base","var(--wash)"],["Base 2","#d9cdb8"],["Spécifique","var(--warn)"],["Récup","var(--ok-soft)"],["Affûtage","#2b5f8a"],["Course","var(--red)"]].map(([n,c])=>`<span><i style="background:${c}"></i>${phn(n)}</span>`).join("")}<span><b style="color:var(--red)">✕</b> objectif</span></div>
  <span class="hint">Hauteur : heures prévues. Contour rouge : cette semaine.</span></div>
  ${mesReperes(id)}
  ${dm.length?`<details class="card en-dem-l"><summary><h2>Mes demandes</h2><span class="pill">${dm.length}</span></summary>${dm.map(x=>`<div class="en-dem" style="border-color:${x.statut==="acceptee"?"var(--ok)":x.statut==="refusee"?"var(--line)":"var(--warn)"}">${libDem(x)}<b>${x.statut==="acceptee"?"Acceptée":x.statut==="refusee"?"Refusée":"En attente du coach"}</b></div>`).join("")}</details>`:""}
  ${W.map(w=>`<details class="en-wk" ${w.w===Math.max(1,TW)?"open":""}><summary><b>S${w.w}</b><span><span class="hint" style="color:var(--ink);font-weight:600">${fwk(w.mon)}</span><br><span class="pill">${esc(phn(w.phase))}</span></span><span>${w.ses.some(s=>/OBJECTIF/.test(s.texte))?`<b style="color:var(--red);font-size:14px">objectif</b>`:dec(w.ses.reduce((x,s)=>x+(s.duree||0),0)/60)+" h"}</span></summary>
    ${w.ses.map(s=>{const r=resOf(s.id),p=attente(id).some(x=>x.seance_id==s.id||x.autre_seance_id==s.id);return`<button class="en-ses ${s.cle?"cle":""}" data-en-sd="${s.id}"><span>${WK[(pd(s.date).getDay()+6)%7]}${momentDe(id,s)?`<br>${momentDe(id,s)}`:""}</span><span>${esc(clair(s.texte))}${r?` <span class="en-dot" style="background:${r.faite?FEU[r.feu]?.[1]:"var(--red)"}"></span>`:""}${cibleDe(id,s.texte)?`<small class="en-cible">${esc(cibleDe(id,s.texte))}</small>`:""}${p?`<small>demande en attente</small>`:s.date===t?`<small>aujourd'hui</small>`:""}</span></button>`}).join("")}</details>`).join("")}`}`}
function aBilan(id,s){const D2=decision(s),faites=s.fx.filter(x=>x.f).length,h=s.wks.reduce((a,w)=>a+w.hr,0),km=s.wks.reduce((a,w)=>a+w.km,0),B=badges(id),G=[...CFG.grades].sort((a,b)=>a[1]-b[1]);
  return`<div class="card"><h2>Mon bilan</h2><div class="en-kpi"><span><strong>${faites}/${s.fx.length}</strong>séances faites</span><span><strong>${dec(h)} h</strong>${km?`| ${dec(km,0)} km`:"d'effort"}</span><span><strong>${s.reg4??"–"}${s.reg4==null?"":" %"}</strong>assiduité 4 sem.</span></div>
    ${s.wks.length?`<div class="en-note" style="border-color:${D2[2]}"><b>Semaine prochaine : ${D2[0].toLowerCase()}</b> (${D2[1]}).</div>`:""}<span class="hint">${B.filter(x=>x.ok).length} badge${B.filter(x=>x.ok).length>1?"s":""} sur ${B.length} | ${s.xp} points</span></div>
  <div class="card"><div class="en-fig" style="min-height:340px"><svg id="en-track"></svg></div><span class="hint">Un point par semaine. Rouge : cette semaine.</span></div>
  <div class="card"><div class="en-ttl"><h2>Mon volume</h2>${chipsH([["h","Heures"],["km","Km"]],v=>A.unit===v,"data-en-unit")}</div><div class="en-fig" style="min-height:200px"><svg id="en-mvol"></svg></div><span class="hint" id="en-mvol-l"></span></div>
  <div class="card"><h2>Mes badges</h2>${medals(B)}</div>
`}
function aJeu(){const G=[...CFG.grades].sort((a,b)=>a[1]-b[1]);return`<div class="card"><h2>La règle du jeu</h2><div class="en-rule">
    <p><span class="k">1. Après chaque séance</span>, dis comment ça s'est passé. Tu obtiens un feu :</p>
    ${["vert","bonus","orange","rouge"].map(k=>`<p><span class="en-dot" style="background:${FEU[k][1]}"></span><b style="color:${FEU[k][1]}">${FEU[k][0]}</b> : ${FEU[k][2]}</p>`).join("")}
    <p><span class="k">2. Séance ratée ?</span> On ne la rattrape pas.</p>
    <p><span class="k">3. Sur 2 semaines</span>, la part de séances faites décide de la suite :</p>
    <p><span class="en-dot" style="background:var(--ok)"></span>${CFG.regHigh} % ou plus : <b style="color:var(--ok)">le plan avance</b>.</p>
    <p><span class="en-dot" style="background:var(--warn)"></span>${CFG.regLow} à ${CFG.regHigh} % : <b style="color:var(--warn)">même volume</b>.</p>
    <p><span class="en-dot" style="background:var(--red)"></span>Moins de ${CFG.regLow} % : <b style="color:var(--red)">semaine à refaire</b>.</p>
    <p>3 feux orange dans la semaine : semaine plus légère.</p>
    <p><span class="k">4. Points.</span> Séance faite : ${CFG.xpBase} + 1 par tranche de ${CFG.xpDiv} min. Semaine pleine (1 séance ratée max) : +${CFG.xpWeek}. Réflexe tenu : +${CFG.xpHab} par jour.</p>
    <p><span class="k">5. Grades.</span> ${G.map(g=>`${esc(g[0])} (${g[1]})`).join(" → ")}.</p>
    <p><span class="k">6. Badges.</span> Ils se gagnent seuls : séances longues, semaines pleines, réflexes, objectif.</p></div></div>`}
function aFuel(id){const a=athOf(id),D2=DAYT[A.dt],lun=monday(auj()),td=(auj().getDay()+6)%7;
  return`<div class="card"><div class="en-ttl"><h2>Ma journée en assiettes</h2></div><div class="en-dt">${chipsH(DAYT.map((x,i)=>[i,x.n]),v=>A.dt==v,"data-en-dt")}</div><div class="en-fig" style="min-height:190px"><svg id="en-day"></svg></div>
  ${MEALS.map((m,i)=>`<div class="en-meal"><span>${m}</span><span><b>${MN[i]}</b> ${D2.m[i][2]}</span></div>`).join("")}<span class="hint"><span class="en-dot" style="background:var(--warn)"></span>Féculents <span class="en-dot" style="background:var(--ok)"></span>Légumes, fruits <span class="en-dot" style="background:var(--red)"></span>Protéines</span></div>
`}
function aReflexes(id){const a=athOf(id),lun=monday(auj()),td=(auj().getDay()+6)%7;
  return`<div class="en-ttl"><h2>Mes 3 réflexes</h2></div><div class="en-habs">${(()=>{const sem=[0,1,2,3,4,5,6].map(k=>iso(addD(lun,k))),cur=refsDe(a).slice(0,3),anc=[...new Set(D.ref.filter(r=>r.membre_id===id&&sem.includes(r.jour)).map(r=>r.ref))].filter(k=>!cur.includes(k));
    const carte=(k,actif)=>{const h=habDe(k)||{n:"Ancien réflexe",ic:"fruit"},on=j=>D.ref.some(r=>r.membre_id===id&&r.ref===k&&r.jour===sem[j]);
      return`<${actif?"button":"div"} class="en-hab" ${actif?`data-en-hab="${esc(k)}" aria-pressed="${on(td)}"`:'style="opacity:.6"'}><svg viewBox="0 0 48 48">${HIC[h.ic]||""}</svg><span class="hn"><b>${esc(h.n)}</b>${actif?"":`<span class="hint">plus suivi cette semaine</span>`}</span>${actif?'<span class="ck"></span>':""}<span class="en-wd">${[0,1,2,3,4,5,6].map(j=>`<i class="${on(j)?"on":""}${j===td?" td":""}" title="${WK[j]}"></i>`).join("")}</span></${actif?"button":"div"}>`};
    return cur.map(k=>carte(k,1)).join("")+anc.map(k=>carte(k,0)).join("")||`<p class="hint">Pas de réflexe cette semaine.</p>`})()}</div>`}
async function ressenti(id,se,faite){const c={...A.c,effort:A.rpe,x:se.effort},row={seance_id:se.id,membre_id:id,faite,raison:(!faite||A.mode==="partiel")?A.raison:null,duree_reelle:faite&&A.mode==="partiel"?Math.min(se.duree,+A.dmin||0):null,km:faite&&+A.km>0?+A.km:null,effort:faite?A.rpe:null,fatigue:faite?A.c.fatigue:null,sommeil:faite?A.c.sommeil:null,douleur:faite?A.c.douleur:null,feu:faite?feu(c):null};
  await q(sb.from("ressentis").upsert(row),"Ressenti");const i=D.res.findIndex(r=>r.seance_id===se.id);i>=0?D.res[i]=row:D.res.push(row);return row}
document.addEventListener("click",async e=>{if(!e.target.closest("#entrainement"))return;const b=e.target.closest("button");if(!b)return;e.stopPropagation();const d=b.dataset,id=AID(),re=()=>E.renderAthlete();
  if("enQuit" in d){E.apercu=null;vue="coach";render();scrollTo(0,0);return}
  if(E.apercu!=null&&("enSend" in d||"enSkipok" in d||"enRedo" in d||d.enHab!==undefined))return toast("Aperçu : rien n'est enregistré");
  if(d.enA){A.sub=d.enA;return re()}if(d.enInfo)return info(d.enInfo);
  if(d.enSi){A.si=+d.enSi;A.phase="signal";return re()}
  if("enDrp" in d)return demanderRepere(id);
  if(d.enPv){A.pv=d.enPv;return re()}if(d.acalM){A.cal=new Date(A.cal.getFullYear(),A.cal.getMonth()+(+d.acalM),1);return re()}
  if(d.enPast){A.past=d.enPast;A.phase="signal";scrollTo(0,0);return re()}if("enAuj" in d){A.past=null;A.phase="signal";return re()}
  const se=jourSeances(id).se;
  if("enDone" in d||"enPart" in d){A.phase="action";A.mode="enPart" in d?"partiel":"complet";A.raison=null;if(se)A.dmin=Math.round(se.duree/2/5)*5;A.km="";moveTok(0);return re()}
  if("enSkip" in d&&se){A.phase="skip";A.raison=null;return re()}if("enCancel" in d){A.phase="signal";return re()}if(d.enRs){A.raison=A.raison===d.enRs?null:d.enRs;return re()}
  if("enSkipok" in d&&se){try{await ressenti(id,se,false);A.phase="envie";moveTok(Math.PI);if(A.past!=null){A.past=null;A.phase="signal";toast("Séance validée")}}catch(er){}return re()}
  if("enRedo" in d&&se){A.phase="action";D.res=D.res.filter(r=>r.seance_id!==se.id);return re()}
  if(d.enFat){A.c.fatigue=+d.enFat;return re()}if(d.enSl){A.c.sommeil=d.enSl;return re()}if(d.enPain){A.c.douleur=d.enPain==="1";return re()}
  if("enSend" in d&&se){occupe(b,true);try{const r=await ressenti(id,se,true);A.phase="reward";moveTok(Math.PI/2);toast(`${FEU[r.feu][0]} | +${xpOf(se,r.duree_reelle??se.duree)} pts`);if(A.past!=null){A.past=null;A.phase="signal"}else setTimeout(()=>{A.phase="envie";moveTok(Math.PI)},1200)}catch(er){occupe(b,false)}return re()}
  if(d.enUnit){A.unit=d.enUnit;return re()}if(d.enDt){A.dt=+d.enDt;return re()}if(d.enSd)return ouvrirSeance(id,+d.enSd);
  if(d.enHab!==undefined){const k=d.enHab,j=iso(auj()),ex=D.ref.find(r=>r.membre_id===id&&r.ref===k&&r.jour===j);
    try{if(ex){await q(sb.from("reflexes_jours").delete().eq("membre_id",id).eq("jour",j).eq("ref",k),"Réflexe");D.ref=D.ref.filter(r=>r!==ex)}else{const r={membre_id:id,jour:j,ref:k};await q(sb.from("reflexes_jours").upsert(r),"Réflexe");D.ref.push(r)}}catch(er){}return re()}},true);
document.addEventListener("input",e=>{const t=e.target;if(!t.closest("#entrainement"))return;if(t.dataset.enDmin!==undefined)A.dmin=+t.value;if(t.dataset.enKm!==undefined)A.km=t.value;if(t.dataset.enRpe!==undefined){A.rpe=+t.value;const l=t.closest("label");if(l)l.firstChild.textContent=`Effort ressenti : ${A.rpe}/10`}});
// Détail d'une séance (lecture seule) + demande de changement au coach : décaler ou intervertir
function ouvrirSeance(id,sid){const s=D.ses.find(x=>x.id==sid);if(!s)return;const t=iso(auj()),lun=monday(pd(s.date)),f={type:null,date:null,autre:null,motif:""};
  const libre=s.date>=t&&!/OBJECTIF/.test(s.texte)&&!attente(id).some(x=>x.seance_id==s.id||x.autre_seance_id==s.id);
  const autres=sesOf(id).filter(x=>x.id!==s.id&&x.date>=t&&!/OBJECTIF/.test(x.texte)&&pd(x.date)>=lun&&pd(x.date)<addD(lun,14));
  const draw=()=>ouvrirPanel(`<div style="display:grid;gap:12px" id="en-sdp">${detailH(s,id)}
    ${libre?`<span class="sect">Un empêchement ?</span>${chipsH([["decaler","Décaler à un autre jour"],["intervertir","Échanger avec une autre séance"]],v=>f.type===v,"data-en-dt2")}
      ${f.type==="decaler"?`<label>Nouveau jour</label>${chipsH([...Array(14)].map((_,i)=>addD(lun,i)).filter(d=>iso(d)>=t&&iso(d)!==s.date).map(d=>[iso(d),`${WK[(d.getDay()+6)%7]} ${d.getDate()}`]),v=>f.date===v,"data-en-dd")}`:""}
      ${f.type==="intervertir"?(autres.length?`<label>Avec la séance du</label><div style="display:grid;gap:6px">${autres.map(x=>`<button type="button" class="btn ${f.autre===x.id?"pri":"sec"} small" style="text-align:left" data-en-da="${x.id}">${fdl(pd(x.date))} | ${esc(clair(x.texte))}</button>`).join("")}</div>`:`<span class="hint">Pas d'autre séance à venir sur ces deux semaines.</span>`):""}
      ${f.type?`<label>Pourquoi ? <span class="hint">(facultatif)</span><input id="en-dm" maxlength="140" value="${esc(f.motif)}" placeholder="Réunion tardive, enfant malade…"></label><button class="btn acc" id="en-dsend">Envoyer la demande au coach</button>`:""}`
    :s.date>=t&&!/OBJECTIF/.test(s.texte)?`<span class="hint">Une demande est déjà en attente pour cette séance.</span>`:""}
    <button class="btn sec" data-close>Fermer</button></div>`);
  draw();const p=$("#panel");
  p.oninput=e=>{if(e.target.id==="en-dm")f.motif=e.target.value};
  p.onclick=async e=>{const b=e.target.closest("button");if(!b||!p.querySelector("#en-sdp"))return;const d=b.dataset;
    if(d.enDt2){f.type=d.enDt2;return draw()}if(d.enDd){f.date=d.enDd;return draw()}if(d.enDa){f.autre=+d.enDa;return draw()}
    if(b.id==="en-dsend"){if(E.apercu!=null)return toast("Aperçu : rien n'est enregistré");if(f.type==="decaler"&&!f.date)return toast("Choisis le nouveau jour");if(f.type==="intervertir"&&!f.autre)return toast("Choisis la séance à échanger");
      const row={membre_id:id,seance_id:s.id,type:f.type,nouvelle_date:f.type==="decaler"?f.date:null,autre_seance_id:f.type==="intervertir"?f.autre:null,motif:f.motif.trim()||null,statut:"en_attente"};occupe(b,true);
      try{const r=await q(sb.from("demandes_seances").insert(row).select(),"Demande");D.dem.unshift(r?.[0]||{...row,cree_le:new Date().toISOString()});fermer();toast("Demande envoyée au coach");E.renderAthlete()}catch(er){occupe(b,false)}}}}

// =====================================================================
// DESSINS
// =====================================================================
function dessiner(){drawMy();drawVol();drawXP();drawLoop();drawTrack();drawDay()}
let ro=null;function observer(){if(ro)ro.disconnect();ro=new ResizeObserver(()=>dessiner());document.querySelectorAll("#coach .en-fig,#entrainement .en-fig").forEach(f=>ro.observe(f))}
function drawMy(){volFait("en-mvol",AID());if(C.sel!=null)volFait("en-cvol",C.sel)}
// Volume par semaine : prévu (clair) et fait (rouge), en heures ou en km
function volFait(sid,id){const s=$("#"+sid);if(!s)return;const W=s.clientWidth,H=s.clientHeight;if(!W)return;const st=suiviDe(id),Wk=semaines(id),km=A.unit==="km";
  const rows=Wk.filter(w=>w.w<=st.TW+4).map(w=>{const z=st.wks.find(x=>x.w===w.w);return{w:w.w,p:w.ses.reduce((a,x)=>a+(x.duree||0),0)/60,r:z?(km?z.km:z.hr):null,fut:w.w>=st.TW}});if(!rows.length)return;
  const mx=Math.max(...rows.map(r=>km?(r.r||0):Math.max(r.p,r.r||0)),1)*1.12,L=28,B=22,T=10,bw=(W-L-4)/rows.length,Y=v=>T+(1-v/mx)*(H-T-B);let h="";
  [0,Math.round(mx/2),Math.floor(mx)].forEach(y=>h+=`<line x1="${L}" x2="${W}" y1="${Y(y)}" y2="${Y(y)}" stroke="var(--line)"/><text x="${L-5}" y="${Y(y)+4}" text-anchor="end" fill="var(--muted)" font-size="13">${y}</text>`);
  rows.forEach((r,i)=>{const x=L+i*bw;if(!km)h+=`<rect x="${x+1}" y="${Y(r.p)}" width="${Math.max(2,bw-2)}" height="${Y(0)-Y(r.p)}" fill="var(--wash)" ${r.fut?'stroke="var(--line)" stroke-dasharray="3 3"':""}/>`;
    if(r.r!=null)h+=`<rect x="${x+bw*.22}" y="${Y(r.r)}" width="${Math.max(2,bw*.56)}" height="${Y(0)-Y(r.r)}" fill="var(--red)"/>`;if(i%(W<420?4:2)===0||i===rows.length-1)h+=`<text x="${x+bw/2}" y="${H-5}" text-anchor="middle" fill="var(--muted)" font-size="13">S${r.w}</text>`});
  s.innerHTML=h;const tot=st.wks.reduce((a,z)=>a+(km?z.km:z.hr),0),l=$("#"+sid+"-l");if(l)l.textContent=km?`${dec(tot,0)} km au total (saisis dans tes ressentis).`:`${dec(tot)} h faites au total. Clair : prévu, rouge : fait.`;observer()}
const PHN={"Base":"Fond","Base 1":"Fond","Base 2":"Fond + rythme","Spécifique":"Prépa objectif","Récup":"Récup","Affûtage":"On allège","Course":"Objectif"},phn=p=>PHN[p]||p||"";
const PHC={"Base":"var(--wash)","Base 1":"var(--wash)","Base 2":"#d9cdb8","Spécifique":"var(--warn)","Récup":"var(--ok-soft)","Affûtage":"#2b5f8a","Course":"var(--red)"};
function drawVol(){if(C.sel!=null)volPlan("en-vol",C.sel,C.sim);volPlan("en-avol",AID(),100)}
// Volume prévu par semaine, coloré par phase ; sim < 100 : courbe du volume adapté
function volPlan(sid,id,sim){const s=$("#"+sid);if(!s)return;const W=s.clientWidth,H=s.clientHeight;if(!W)return;const Wk=semaines(id),TW=suiviDe(id).TW,v=Wk.map(w=>w.ses.reduce((a,x)=>a+(x.duree||0),0)/60),ph=Wk.map(w=>w.phase),ad=adapted(v,ph,sim/100),mx=Math.max(...v,1)*1.1,L=26,B=22,T=8,bw=(W-L-4)/Math.max(1,v.length),Y=y=>T+(1-y/mx)*(H-T-B);
  let h="";[0,Math.round(mx/2),Math.floor(mx)].forEach(y=>h+=`<line x1="${L}" x2="${W}" y1="${Y(y)}" y2="${Y(y)}" stroke="var(--line)"/><text x="${L-5}" y="${Y(y)+4}" text-anchor="end" fill="var(--muted)" font-size="13">${y}</text>`);
  v.forEach((y,i)=>{const cur=sid==="en-avol"&&Wk[i].w===TW;h+=`<rect x="${L+i*bw+1}" y="${Y(y)}" width="${Math.max(2,bw-2)}" height="${Y(0)-Y(y)}" fill="${PHC[ph[i]]||"var(--wash)"}" stroke="${cur?"var(--red)":"var(--ink)"}" stroke-width="${cur?2.5:.6}"/>`;if(Wk[i].ses.some(x=>/OBJECTIF/.test(x.texte)))h+=X_(L+i*bw+bw/2,Y(y)-10,6,"var(--red)");if(i%(W<420?6:4)===0)h+=`<text x="${L+i*bw+bw/2}" y="${H-5}" text-anchor="middle" fill="var(--muted)" font-size="13">S${Wk[i].w}</text>`});
  if(sim<100)h+=`<polyline points="${ad.map((y,i)=>`${L+i*bw+bw/2},${Y(y)}`).join(" ")}" fill="none" stroke="var(--red)" stroke-width="3"/>`;s.innerHTML=h;observer()}
function drawXP(){const s=$("#en-xp");if(!s||C.sel==null)return;const W=s.clientWidth,H=s.clientHeight;if(!W)return;const st=suiviDe(C.sel),Wk=semaines(C.sel),n=Wk.length;if(!n)return;
  const proj=k=>{let x=0;return Wk.map(w=>{if(w.w<st.TW){const ww=st.wks.find(z=>z.w===w.w);x+=w.ses.filter(z=>resOf(z.id)?.faite).reduce((a,z)=>a+xpOf(z),0)+(ww&&ww.ok>=ww.n-1?CFG.xpWeek:0)}else{const l=w.ses.filter(z=>z.duree);x+=l.reduce((a,z)=>a+xpOf(z),0)*k+(k>=(l.length-1)/Math.max(1,l.length)?CFG.xpWeek:0)+14*CFG.xpHab*k/3}return x})};
  const p1=proj(1),p7=proj(.7),G=[...CFG.grades].sort((a,b)=>a[1]-b[1]),mx=Math.max(p1.at(-1),G.at(-1)[1])*1.05,L=6,R=6,T=10,B=22,X=i=>L+(i+.5)/n*(W-L-R),Y=v=>T+(1-v/mx)*(H-T-B);let h="";
  G.forEach(g=>{if(g[1]>0)h+=`<line x1="${L}" x2="${W-R}" y1="${Y(g[1])}" y2="${Y(g[1])}" stroke="var(--line)" stroke-dasharray="4 4"/><text x="${W-R}" y="${Y(g[1])-5}" text-anchor="end" fill="var(--muted)" font-size="13">${esc(g[0])} | ${g[1]}</text>`});
  const real=Wk.filter(w=>w.w<st.TW).length,line=(arr,from,col,dash)=>`<polyline points="${arr.slice(from).map((v,i)=>`${X(i+from)},${Y(v)}`).join(" ")}" fill="none" stroke="${col}" stroke-width="3" ${dash?'stroke-dasharray="6 5"':""}/>`;
  const f=Math.max(0,real-1);h+=line(p7,f,"var(--warn)",1)+line(p1,f,"var(--red)",1);if(real)h+=line(p1.slice(0,real),0,"var(--ink)");
  [0,Math.floor(n/2),n-1].forEach(i=>h+=`<text x="${X(i)}" y="${H-5}" text-anchor="middle" fill="var(--muted)" font-size="13">S${Wk[i].w}</text>`);s.innerHTML=h;observer()}
const STN=[["Rappel",-Math.PI/2],["Séance",0],["Récompense",Math.PI/2],["Prochain cap",Math.PI]],PH=["signal","action","reward","envie"];
function drawLoop(){const s=$("#en-loop");if(!s)return;const W=s.clientWidth,H=s.clientHeight;if(!W)return;const x=suiviDe(AID()).xp,cx=W/2,cy=H/2,nw=W<480,rx=Math.min(W/2-(nw?46:100),210),ry=Math.min(H/2-46,105),pt=a=>[cx+rx*Math.cos(a),cy+ry*Math.sin(a)],act=PH.indexOf(A.phase);
  let h=`<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="var(--wash)" stroke-width="22"/><ellipse class="en-flow" cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-dasharray="6 14"/>`;
  STN.forEach(([n,a],i)=>{const[px,py]=pt(a),on=i===act,lx=nw?px:i===1?px+26:i===3?px-26:px,ly=i===0||(nw&&i%2)?py-26:i===2?py+36:py+5,an=nw?"middle":i===1?"start":i===3?"end":"middle";
    h+=`<circle cx="${px}" cy="${py}" r="16" fill="${on?"var(--red)":"var(--ink)"}" stroke="var(--card)" stroke-width="3"/><text class="n" x="${px}" y="${py+5}" text-anchor="middle" fill="${on?"#fff":"var(--paper)"}" font-weight="800" font-size="14">${i+1}</text><text x="${lx}" y="${ly}" text-anchor="${an}" fill="var(--ink)" font-weight="700" font-size="14">${nw&&i===3?"Cap":n}</text>`});
  const[tx,ty]=pt(A.tok);h+=X_(tx,ty,11,"var(--red)")+`<text x="${cx}" y="${cy+2}" text-anchor="middle" fill="var(--ink)" font-family="Barlow Condensed" font-weight="800" font-size="${Math.min(42,ry*.42)}">${x} pts</text><text x="${cx}" y="${cy+25}" text-anchor="middle" fill="var(--muted)" font-size="14">${esc(grade(x).g[0])}</text>`;s.innerHTML=h;observer()}
function moveTok(to){const from=A.tok,end=to<=from?to+2*Math.PI:to,t0=performance.now(),D2=matchMedia("(prefers-reduced-motion:reduce)").matches?1:650;const step=t=>{const k=Math.min(1,(t-t0)/D2);A.tok=from+(end-from)*(1-(1-k)**3);drawLoop();if(k<1)requestAnimationFrame(step);else A.tok=end%(2*Math.PI)};requestAnimationFrame(step)}
const CP=[[.1,.55],[.12,.25],[.3,.1],[.48,.24],[.62,.1],[.86,.14],[.92,.42],[.76,.55],[.9,.8],[.68,.92],[.46,.76],[.28,.9],[.1,.84]];
function drawTrack(){const s=$("#en-track");if(!s)return;const W=s.clientWidth,H=s.clientHeight;if(!W)return;const id=AID(),Wk=semaines(id),N=Math.max(1,Wk.length),TW=suiviDe(id).TW,m=26,p=CP.map(([x,y])=>[m+x*(W-2*m),m+y*(H-2*m)]),n=p.length;
  let d=`M${p[0]}`;for(let i=0;i<n;i++){const a=p[(i-1+n)%n],b=p[i],c=p[(i+1)%n],e=p[(i+2)%n];d+=`C${b[0]+(c[0]-a[0])/6},${b[1]+(c[1]-a[1])/6} ${c[0]-(e[0]-b[0])/6},${c[1]-(e[1]-b[1])/6} ${c[0]},${c[1]}`}
  s.innerHTML=`<path id="en-pth" d="${d}" fill="none" stroke="var(--ink)" stroke-width="2" stroke-dasharray="7 7"/>`;const pth=s.querySelector("#en-pth"),L=pth.getTotalLength(),at=i=>pth.getPointAtLength(i/N*L);
  let h=`<path d="${d}" fill="none" stroke="var(--red)" stroke-width="4" stroke-linecap="round" stroke-dasharray="${Math.max(0,TW-1)/N*L} ${L}"/>`;
  Wk.forEach((w,i)=>{const q2=at(i),g=w.ses.find(x=>/OBJECTIF/.test(x.texte));if(w.w===TW)h+=`<circle cx="${q2.x}" cy="${q2.y}" r="14" fill="var(--red)" stroke="var(--card)" stroke-width="3"/><text class="n" x="${q2.x}" y="${q2.y+5}" text-anchor="middle" fill="#fff" font-weight="800" font-size="13">${w.w}</text>`;
    else if(g)h+=X_(q2.x,q2.y,11,w.w<TW?"var(--ink)":"var(--red)")+`<text x="${q2.x+15}" y="${q2.y-10}" fill="var(--red)" font-weight="700" font-size="13">${esc(g.texte.replace("OBJECTIF : ",""))}</text>`;
    else h+=`<circle cx="${q2.x}" cy="${q2.y}" r="4.5" fill="${w.w<TW?"var(--ink)":"var(--card)"}" stroke="var(--ink)" stroke-width="2"/>`});
  s.insertAdjacentHTML("beforeend",h);observer()}
function drawDay(){const s=$("#en-day");if(!s)return;const W=s.clientWidth,H=s.clientHeight;if(!W)return;const D2=DAYT[A.dt],L=22,R=22,X=t=>L+(t-6)/15.5*(W-L-R),cy=H*.56,rmax=Math.min(38,(X(12.5)-X(10))*.42),tm=[7,10,12.5,16.5,19.5];
  let h=`<line x1="${L}" x2="${W-R}" y1="${cy}" y2="${cy}" stroke="var(--ink)" stroke-width="2" stroke-dasharray="6 6"/>`;
  if(D2.sess){const x0=X(D2.sess),x1=X(D2.sess+D2.len),yb=cy-rmax-20;h+=`<path d="M${x0},${yb+8}V${yb}H${x1}V${yb+8}" fill="none" stroke="var(--red)" stroke-width="3"/><text x="${(x0+x1)/2}" y="${yb-7}" text-anchor="middle" fill="var(--red)" font-weight="700" font-size="13">séance</text>`}
  tm.forEach((t,i)=>{const[sz,cp]=D2.m[i],r=Math.max(9,rmax*Math.sqrt(sz)),x=X(t);h+=`<circle cx="${x}" cy="${cy}" r="${r+4}" fill="var(--card)" stroke="var(--line)" stroke-width="1.5"/>`;let a=-Math.PI/2;
    cp.forEach((p,k)=>{if(p<=0)return;if(p>=.999){h+=`<circle cx="${x}" cy="${cy}" r="${r}" fill="${FC[k]}"/>`;return}const b=a+p*2*Math.PI;h+=`<path d="M${x},${cy}L${x+r*Math.cos(a)},${cy+r*Math.sin(a)}A${r},${r} 0 ${p>.5?1:0} 1 ${x+r*Math.cos(b)},${cy+r*Math.sin(b)}Z" fill="${FC[k]}" stroke="var(--card)" stroke-width="1.5"/>`;a=b});
    h+=`<text x="${x}" y="${cy+r+22}" text-anchor="middle" fill="var(--ink)" font-weight="700" font-size="13">${MEALS[i]}</text>`});s.innerHTML=h;observer()}
// =====================================================================
// APERÇU ?demo : un plan et des ressentis fictifs pour Léa
// =====================================================================
function demo(){const M=window.MOCK;M.enDemo=1;const db=M.db;if(db.seances.length)return;const a=db.entrainement_athletes.find(x=>x.statut==="publie");if(!a)return;
  const w=gen(a,db.objectifs.filter(o=>o.membre_id===a.membre_id),db.indisponibilites.filter(o=>o.membre_id===a.membre_id));let id=5000,seed=11;const rnd=()=>(seed=seed*16807%2147483647)/2147483647,t=iso(auj());
  w.forEach(x=>x.ses.forEach(s=>{const r={id:++id,membre_id:a.membre_id,date:iso(addD(x.mon,s.di)),texte:s.t,duree:s.min,effort:effort(s.t),cle:!!s.cle,phase:x.phase,modifiee:false};db.seances.push(r);
    if(r.date<t&&r.duree){const f=rnd()>.08,c={effort:Math.max(1,Math.min(10,r.effort+[-1,0,0,1][Math.floor(rnd()*4)])),fatigue:2+Math.floor(rnd()*2),sommeil:"bon",douleur:false,x:r.effort};db.ressentis.push({seance_id:r.id,membre_id:a.membre_id,faite:f,duree_reelle:f&&rnd()<.12?Math.round(r.duree*.6/5)*5:null,km:f&&/^(V|CAP)/.test(r.texte)?Math.round(r.duree*(/^V/.test(r.texte)?.45:.17)):null,effort:f?c.effort:null,fatigue:f?c.fatigue:null,sommeil:f?"bon":null,douleur:f?false:null,feu:f?feu(c):null})}}));
  if(!db.seances.some(s=>s.membre_id===a.membre_id&&s.date===t&&s.duree)){const nx=db.seances.find(s=>s.membre_id===a.membre_id&&s.date>t&&s.duree&&!/OBJECTIF/.test(s.texte));if(nx)nx.date=t}   // aperçu : toujours une séance le jour même
  const fu=db.seances.filter(s=>s.membre_id===a.membre_id&&s.date>t&&s.duree&&!/OBJECTIF/.test(s.texte));if(fu[1]&&!db.demandes_seances.length)db.demandes_seances.push({id:++id,membre_id:a.membre_id,seance_id:fu[0].id,type:"intervertir",autre_seance_id:fu[1].id,nouvelle_date:null,motif:"Réunion tardive",statut:"en_attente",cree_le:new Date().toISOString()});
  const lun=monday(auj());for(let k=1;k<=24;k++)["leg","sun"].forEach(i=>db.reflexes_jours.push({membre_id:a.membre_id,jour:iso(addD(lun,-k)),ref:i}));
  D.ses=db.seances.filter(s=>s.membre_id===me()||S.moi?.coach).map(x=>({...x})).sort((x,y)=>x.date.localeCompare(y.date));D.res=db.ressentis.filter(r=>r.membre_id===me()||S.moi?.coach).map(x=>({...x}));D.ref=db.reflexes_jours.filter(r=>r.membre_id===me()||S.moi?.coach).map(x=>({...x}));D.dem=db.demandes_seances.filter(r=>r.membre_id===me()||S.moi?.coach).map(x=>({...x}))}
})();


// #####################################################################
// SECTION 4 | DONNÉES
// #####################################################################
// ================= Données =================
async function charger(){
  const B=bureau();
  if(Date.now()-S.charge>6*3600e3)S.urls={};
  const doux=q=>q.then(r=>r.error?null:r.data,()=>null);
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
  await signer();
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


// #####################################################################
// SECTION 5 | CONNEXION
// #####################################################################
// ================= Connexion par code e-mail =================
function renderLogin(){if(window.MOCK)setTimeout(()=>{const b=$('#login-in');if(b&&!b.querySelector('.demo-note'))b.insertAdjacentHTML('beforeend',`<div class="msg demo-note"><b>Aperçu</b> | données fictives, rien n'est enregistré. Adresses : <b>bbellier.perso@gmail.com</b> (bureau) ou <b>lea@exemple.fr</b> (membre). Code : <b>123456</b>.</div>`)});
  const e=L,box=$("#login-in");
  const tete=`<img class="logo-n" src="img/logo-noir.png" alt="Logo de ${CLUB}"><img class="logo-b" src="img/logo-blanc.png" alt="Logo de ${CLUB}">
    <h1>L'Équipage Cycliste<span>de Marsilly</span></h1>`;
  if(!configOK){box.innerHTML=tete+`<div class="msg ko">App pas encore configurée : renseigne SUPABASE_URL et SUPABASE_KEY en haut du fichier index.html.</div>`;return}
  if(e.etape==="inconnu"){box.innerHTML=tete+`<div class="msg ko">L'adresse <b>${esc(e.email)}</b> n'est pas inscrite au club. Demande à un membre du bureau de t'ajouter, puis reconnecte-toi.</div><button class="btn sec" id="l-out">Utiliser une autre adresse</button>`;
    $("#l-out").onclick=async()=>{await sb.auth.signOut();L={etape:"email"};renderLogin()};return}
  if(e.etape==="code"){
    box.innerHTML=tete+`<p class="lead">Code envoyé à <b>${esc(e.email)}</b>. Regarde tes e-mails (et les spams).</p>
      <form id="fcode"><label for="l-code">Code reçu par e-mail<input id="l-code" class="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6,10}" maxlength="10" required placeholder="••••••"></label>
      <button class="cta" id="l-ok">Me connecter</button></form>
      ${e.erreur?`<div class="msg ko">${esc(e.erreur)}</div>`:""}
      <div class="row" style="justify-content:center"><button class="linkbtn" id="l-renv">Renvoyer un code</button><button class="linkbtn" id="l-chg">Changer d'adresse</button></div>`;
    $("#l-code").focus();
    $("#fcode").onsubmit=async ev=>{ev.preventDefault();const b=$("#l-ok");occupe(b,true);
      const {error}=await sb.auth.verifyOtp({email:e.email,token:$("#l-code").value.trim(),type:"email"});
      if(error){occupe(b,false);L={...e,erreur:/expired|invalid/i.test(error.message)?"Code incorrect ou expiré. Vérifie le dernier e-mail reçu ou demande un nouveau code.":error.message};renderLogin();return}
      await entrer()};
    $("#l-renv").onclick=()=>envoyerCode(e.email,$("#l-renv"));
    $("#l-chg").onclick=()=>{L={etape:"email",email:e.email};renderLogin()};
    return;
  }
  box.innerHTML=tete+`<p class="lead">Entre l'adresse e-mail donnée au bureau. Tu reçois un code à 6 chiffres, pas de mot de passe.</p>
    <p class="hint" style="text-align:center;margin:0">Première connexion : si l'e-mail contient un lien au lieu d'un code, touche-le, il te connecte directement.</p>
    <form id="flog"><label for="l-email">Adresse e-mail<input id="l-email" type="email" required autocomplete="email" inputmode="email" placeholder="prenom@exemple.fr" value="${esc(e.email||"")}"></label>
    <button class="cta" id="l-env">Recevoir mon code</button></form>${e.erreur?`<div class="msg ko">${esc(e.erreur)}</div>`:""}`;
  $("#flog").onsubmit=ev=>{ev.preventDefault();envoyerCode($("#l-email").value.trim().toLowerCase(),$("#l-env"))};
}
async function envoyerCode(email,btn){
  occupe(btn,true);
  const {error}=await sb.auth.signInWithOtp({email,options:{shouldCreateUser:true}});
  occupe(btn,false);
  if(error){L={etape:L.etape,email,erreur:/rate|seconds/i.test(error.message)?"Trop de demandes : attends une minute avant de redemander un code.":error.message};renderLogin();return}
  L={etape:"code",email};renderLogin();toast("Code envoyé");
}
async function entrer(){
  try{
    const id=await ok(sb.rpc("lier_mon_compte"),"Connexion");
    if(!id){const {data}=await sb.auth.getUser();L={etape:"inconnu",email:data?.user?.email||""};S.moi=null;render();return}
    S.moi=await ok(sb.from("membres").select("*").eq("id",id).single(),"Connexion");
    await charger();L={etape:"email"};render();
  }catch(e){S.moi=null;render()}
}
async function deconnecter(){vueMembre=false;await sb.auth.signOut();S.moi=null;L={etape:"email"};fermer();render()}


// #####################################################################
// SECTION 6 | GPX ET CARTES
// #####################################################################
// ================= GPX =================
function lireGPX(txt){
  const doc=new DOMParser().parseFromString(txt,"application/xml");
  const pts=[...doc.querySelectorAll("trkpt,rtept")].map(p=>({lat:+p.getAttribute("lat"),lon:+p.getAttribute("lon"),ele:+(p.querySelector("ele")?.textContent||0)})).filter(p=>!isNaN(p.lat)&&!isNaN(p.lon));
  if(pts.length<2)return null;
  let d=0,dp=0;const cum=[0];
  for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],r=Math.PI/180,x=(b.lon-a.lon)*r*Math.cos((a.lat+b.lat)/2*r),y=(b.lat-a.lat)*r;d+=6371*Math.hypot(x,y);cum.push(d);if(b.ele>a.ele)dp+=b.ele-a.ele}
  return {pts,cum,km:d,dplus:dp,altmax:Math.max(...pts.map(p=>p.ele))};
}
function traceSVG(g,sansTrace){
  const W=320,H=200,P=12,lat0=g.pts[0].lat*Math.PI/180;
  const step=Math.max(1,Math.floor(g.pts.length/800)),pts=g.pts.filter((_,i)=>i%step===0),cum=g.cum.filter((_,i)=>i%step===0);
  const xs=pts.map(p=>p.lon*Math.cos(lat0)),ys=pts.map(p=>-p.lat);
  const [x0,x1,y0,y1]=[Math.min(...xs),Math.max(...xs),Math.min(...ys),Math.max(...ys)],k=Math.min((W-2*P)/(x1-x0||1),(H-2*P)/(y1-y0||1));
  const ox=(W-(x1-x0)*k)/2,oy=(H-(y1-y0)*k)/2,X=x=>(ox+(x-x0)*k).toFixed(1),Y=y=>(oy+(y-y0)*k).toFixed(1);
  const path=xs.map((x,i)=>`${i?"L":"M"}${X(x)},${Y(ys[i])}`).join("");
  const PW=320,PH=80,e=pts.map(p=>p.ele),emin=Math.min(...e),emax=Math.max(...e),ky=(PH-18)/((emax-emin)||1);
  const prof=pts.map((p,i)=>`${(cum[i]/(g.km||1)*PW).toFixed(1)},${(PH-4-(p.ele-emin)*ky).toFixed(1)}`).join(" L");
  return `${sansTrace?"":`<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Tracé du parcours"><path d="${path}" fill="none" stroke="var(--ink)" stroke-width="3" stroke-linejoin="round"/>
    <text x="${X(xs[0])}" y="${Y(ys[0])}" text-anchor="middle" dominant-baseline="central" font-size="20" font-weight="700" fill="var(--red)">×</text></svg>`}
  <svg viewBox="0 0 ${PW} ${PH}" role="img" aria-label="Profil altimétrique"><path d="M0,${PH} L${prof} L${PW},${PH}Z" fill="color-mix(in srgb,var(--ink) 14%,transparent)"/><path d="M${prof}" fill="none" stroke="var(--ink)" stroke-width="1.6"/><text x="4" y="11" font-size="10" font-family="var(--mono)" fill="var(--muted)">${Math.round(emax)} m</text></svg>
  <div class="stats"><div><b>${g.km.toFixed(1).replace(".",",")}</b><span>km</span></div><div><b>${Math.round(g.dplus)}</b><span>m D+</span></div><div><b>${Math.round(g.altmax)}</b><span>alt. max</span></div></div>`;
}
// ================= Cartes =================
const WMTS=(couche,format)=>`https://data.geopf.fr/wmts?SERVICE=WMTS&REQUEST=GetTile&VERSION=1.0.0&LAYER=${couche}&STYLE=normal&TILEMATRIXSET=PM&FORMAT=${format}&TILEMATRIX={z}&TILEROW={y}&TILECOL={x}`;
const FONDS={
  "Plan IGN":[WMTS("GEOGRAPHICALGRIDSYSTEMS.PLANIGNV2","image/png"),{maxNativeZoom:19,maxZoom:19,attribution:"Plan IGN © IGN-Géoplateforme"}],
  "Photos aériennes":[WMTS("ORTHOIMAGERY.ORTHOPHOTOS","image/jpeg"),{maxNativeZoom:19,maxZoom:19,attribution:"Photos © IGN-Géoplateforme"}],
  "OpenStreetMap":["https://tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© contributeurs OpenStreetMap"}],
  "Relief":["https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",{maxNativeZoom:17,maxZoom:18,attribution:"© OpenStreetMap, SRTM | style © OpenTopoMap (CC-BY-SA)"}]
};
const cartesOK=()=>!!window.L;
let laCarte=null;
function initCarte(el,{trace,point}){
  if(laCarte){laCarte.remove();laCarte=null}
  const Lf=window.L;if(!Lf||!el)return;
  let choix="Plan IGN";try{choix=localStorage.getItem("fond")||choix}catch(e){}
  const couches={};for(const [n,[u,o]] of Object.entries(FONDS))couches[n]=Lf.tileLayer(u,o);
  laCarte=Lf.map(el,{scrollWheelZoom:false,tap:true});
  (couches[choix]||couches["Plan IGN"]).addTo(laCarte);
  Lf.control.layers(couches,null,{position:"topright"}).addTo(laCarte);
  laCarte.attributionControl.setPrefix(`<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>`);
  laCarte.on("baselayerchange",ev=>{try{localStorage.setItem("fond",ev.name)}catch(e){}});
  const rouge=getComputedStyle(document.documentElement).getPropertyValue("--red").trim()||"#c4362c";
  const croix=Lf.divIcon({className:"croix",html:"×",iconSize:[24,24],iconAnchor:[12,12]});
  if(trace&&trace.length>1){
    const pas=Math.max(1,Math.floor(trace.length/1500)),ll=trace.filter((_,i)=>i%pas===0).map(p=>[p.lat,p.lon]);
    const pl=Lf.polyline(ll,{color:rouge,weight:4,opacity:.9}).addTo(laCarte);
    Lf.marker(ll[0],{icon:croix,title:"Départ"}).addTo(laCarte);
    laCarte.fitBounds(pl.getBounds(),{padding:[18,18]});
  }else if(point){Lf.marker(point,{icon:croix}).addTo(laCarte);laCarte.setView(point,13)}
  setTimeout(()=>laCarte&&laCarte.invalidateSize(),80);
}
const itineraire=e=>e.lieu_lat!=null?`https://www.google.com/maps/dir/?api=1&destination=${e.lieu_lat},${e.lieu_lon}`:e.lieu?`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(e.lieu)}`:"";
// Complétion des lieux : Géoplateforme (France, gratuit, sans clé) puis Photon (monde entier)
async function chercherLieux(q){
  const r=[],aj=x=>{if(!r.some(y=>y.label===x.label))r.push(x)};let ko=0;chercherLieux.erreur=false;
  try{const j=await (await fetch(`https://data.geopf.fr/geocodage/search?q=${encodeURIComponent(q)}&limit=5&autocomplete=1`)).json();
    for(const f of j.features||[]){const p=f.properties||{},c=f.geometry?.coordinates;if(!c)continue;
      aj({label:p.label||p.name,detail:p.type==="municipality"?(p.context||""):[p.postcode,p.city].filter(Boolean).join(" "),lat:c[1],lon:c[0]})}}catch(e){ko++;console.warn("Géocodage IGN",e)}
  if(r.length<3){try{const j=await (await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(q)}&limit=5&lang=fr`)).json();
    for(const f of j.features||[]){const p=f.properties||{},c=f.geometry?.coordinates;if(!c)continue;
      const rue=p.street?(p.housenumber?p.housenumber+" ":"")+p.street:"";
      aj({label:[p.name,rue].filter(Boolean).join(", ")||p.city,detail:[p.postcode,p.city!==p.name?p.city:"",p.country].filter(Boolean).join(" | "),lat:c[1],lon:c[0]})}}catch(e){ko++;console.warn("Géocodage Photon",e)}}
  chercherLieux.erreur=!r.length&&ko>0;
  return r.slice(0,6);
}
function brancherLieu(){
  const inp=$("#f-lieu"),box=$("#f-lieu-sug"),lat=$("#f-lat"),lon=$("#f-lon"),ok=$("#f-lieu-ok");if(!inp)return;
  let t,der="",liste=[];
  const fermerSug=()=>{box.hidden=true;box.innerHTML=""};
  inp.addEventListener("input",()=>{lat.value=lon.value="";ok.hidden=true;clearTimeout(t);const q=inp.value.trim();
    if(q.length<3)return fermerSug();
    box.innerHTML=`<button type="button" disabled>Recherche…</button>`;box.hidden=false;
    t=setTimeout(async()=>{der=q;const l=await chercherLieux(q);if(der!==q||inp.value.trim()!==q)return;liste=l;
      if(!l.length){box.innerHTML=`<button type="button" disabled>${chercherLieux.erreur?"Service de lieux injoignable : vérifie ta connexion":"Aucun lieu trouvé, tu peux le taper librement"}</button>`;return}
      box.innerHTML=l.map((x,i)=>`<button type="button" data-sug="${i}">${esc(x.label)}${x.detail?`<small>${esc(x.detail)}</small>`:""}</button>`).join("");box.hidden=false},300)});
  box.addEventListener("mousedown",e=>e.preventDefault());
  box.addEventListener("click",e=>{const b=e.target.closest("[data-sug]");if(!b)return;const x=liste[+b.dataset.sug];
    inp.value=x.label;lat.value=x.lat;lon.value=x.lon;ok.hidden=false;fermerSug()});
  inp.addEventListener("blur",()=>setTimeout(fermerSug,150));
  inp.addEventListener("keydown",e=>{if(e.key==="Escape")fermerSug()});
}

async function chargerGPX(p){
  if(S.gpx[p.id]!==undefined)return;
  S.gpx[p.id]=null;
  const {data,error}=await sb.storage.from("club").download(p.gpx);
  S.gpx[p.id]=error?false:lireGPX(await data.text())||false;
  rafraichirPanel();
}


// #####################################################################
// SECTION 7 | AGENDA
// #####################################################################
// ================= Agenda =================
// Filtres par famille (au lieu d'un filtre par type) : Club, Vélo, Course à pied, Triathlon, Autres
const FAM=[["club","Club"],["velo","Vélo"],["course","Course à pied"],["triathlon","Triathlon"],["autre","Autres"]];
const famille=e=>/club/i.test(e.type||"")?"club":disciplineDe(e.type);
const filtreOK=e=>filtre==="Tous"||famille(e)===filtre;
// Mois repliables : le mois en cours est ouvert, les autres s'ouvrent avec le triangle rouge (MO garde les choix)
const MO={},DEFM={},moisAuj=()=>J(0).slice(0,7),moisOuvert=c=>{const[id,k]=c.split(":");return MO[c]??(k===DEFM[id])};
const enteteMois=(c,titre,n)=>`<button type="button" class="mois" data-mois="${c}" aria-expanded="${moisOuvert(c)}"><span>${titre}</span><small>${n}</small><i aria-hidden="true"></i></button>`;
function parMois(id,l,rendu){const g=[];DEFM[id]=l.some(e=>e.date_debut.slice(0,7)===moisAuj())?moisAuj():l[0]?.date_debut.slice(0,7);for(const e of l){const k=e.date_debut.slice(0,7);if(!g.length||g.at(-1).k!==k)g.push({k,l:[]});g.at(-1).l.push(e)}
  return g.map(({k,l})=>{const c=id+":"+k;return enteteMois(c,fmt(k+"-01",{month:"long",year:"numeric"}),l.length)+(moisOuvert(c)?l.map(rendu).join(""):"")}).join("")}
const qui=e=>{const p=S.part[e.id]||{};return {oui:S.membres.filter(m=>p[m.id]===true),non:S.membres.filter(m=>p[m.id]===false),sans:S.membres.filter(m=>p[m.id]===undefined),r:p[me()]}};
const plage=e=>!e.date_debut?"Date à définir":e.date_fin&&e.date_fin!==e.date_debut?`du ${fmt(e.date_debut,{day:"numeric",month:"short"})} au ${fmt(e.date_fin,{day:"numeric",month:"short",year:"numeric"})}`:fmt(e.date_debut,{weekday:"long",day:"numeric",month:"long",year:"numeric"});
const boutons=e=>{const q=qui(e);return `<div class="answer"><button class="y" data-rep="${e.id}:1" aria-pressed="${q.r===true}">✓ Je viens <span class="count">${q.oui.length}</span></button><button class="n" data-rep="${e.id}:0" aria-pressed="${q.r===false}">✕ Je ne viens pas <span class="count">${q.non.length}</span></button></div>`};
const bib=e=>{if(!e.date_debut)return `<div class="bib"><div class="d">?</div><div class="m">date</div><div class="j">À DÉF.</div></div>`;const n=jours(e.date_debut),passe=jours(e.date_fin)<0;return `<div class="bib${!passe&&n<=14?" soon":""}"><div class="d">${dt(e.date_debut).getDate()}</div><div class="m">${fmt(e.date_debut,{month:"short"}).replace(".","")}</div><div class="j">${n===0?"AUJ.":n<0?(passe?"FAIT":"EN COURS"):"J-"+n}</div></div>`};
const tags=(l,c)=>l.map(m=>`<span class="tag ${c}${m.id===me()?" me":""}">${esc(prenom(m.id))}</span>`).join("")||`<span class="hint">personne</span>`;
function carte(e){
  const passe=jours(e.date_fin)<0,q=qui(e);
  const ps=parcoursDe(e.id);let pt="";
  if(ps.length===1)pt=[distP(ps[0]),ps[0].gpx_dplus?ps[0].gpx_dplus+" m D+":""].filter(Boolean).join(" | ");
  else if(ps.length>1){const k=ps.map(p=>+(p.km||p.gpx_km)).filter(Boolean);pt=`${ps.length} parcours`+(k.length>1&&Math.min(...k)!==Math.max(...k)?` | ${fmtKm(Math.min(...k))} à ${fmtKm(Math.max(...k))} km`:"")}
  const hs=[...new Set(ps.map(p=>p.heure_depart).filter(Boolean))].sort(),hd=hs.length?(hs.length>1?`Départs ${heure(hs[0])} – ${heure(hs[hs.length-1])}`:"Départ "+heure(hs[0])):e.heure_depart?"Départ "+heure(e.heure_depart):"";
  const ks=ps.map(p=>+(p.km||p.gpx_km)).filter(Boolean),dm=Math.max(0,...ps.map(p=>+p.gpx_dplus||0));   // km | D+ (plusieurs parcours : de … à … km)
  const dp=[ks.length?(Math.min(...ks)===Math.max(...ks)?fmtKm(ks[0])+" km":`${fmtKm(Math.min(...ks))} à ${fmtKm(Math.max(...ks))} km`):"",dm?dm+" m D+":""].filter(Boolean).join(" | ");
  const extras=passe?[`Réalisé | ${q.oui.length} participant${q.oui.length>1?"s":""}`,dp].filter(Boolean):[hd,pt,e.tarif,e.lien&&"Inscription en ligne"].filter(Boolean);
  return `<article class="card tap" data-open="${e.id}">
    <div class="top">${bib(e)}
      <div class="info"><h2>${esc(e.evenement)}</h2>
        <div class="meta">${e.type?`<span class="type">${esc(e.type)}</span>`:""}${e.lieu?`<span>${esc(e.lieu)}</span>`:""}</div>
        ${extras.length?`<div class="extras">${extras.map(x=>`<span class="pill">${esc(x)}</span>`).join("")}</div>`:""}
      </div></div>
    ${passe?"":boutons(e)}
    <span class="more">Voir la fiche ›</span>
  </article>`;
}
function renderAgenda(){
  const up=tab==="up";
  const base=S.evts.filter(e=>up?jours(e.date_fin)>=0:jours(e.date_fin)<0),adBase=up?S.aDefinir:[];
  const fams=FAM.filter(([k])=>[...base,...adBase].some(e=>famille(e)===k));if(filtre!=="Tous"&&!fams.some(([k])=>k===filtre))filtre="Tous";
  let l=base.filter(filtreOK);
  l.sort((a,b)=>up?a.date_debut.localeCompare(b.date_debut):b.date_debut.localeCompare(a.date_debut));
  const nb=k=>[...base,...adBase].filter(e=>k==="Tous"||famille(e)===k).length;
  $("#chips").innerHTML=fams.length>1?[["Tous","Tous"],...fams].map(([k,t])=>`<button data-f="${k}" aria-pressed="${k===filtre}">${t} <small>${nb(k)}</small></button>`).join(""):"";
  let html=parMois("a-"+tab,l,carte);
  const ad=adBase.filter(filtreOK);
  if(ad.length)html+=enteteMois("a-up:adef","Date à définir",ad.length)+(moisOuvert("a-up:adef")?ad.map(carte).join(""):"");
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
      <dt>Date</dt><dd>${plage(e)}${e.date_debut&&jours(e.date_debut)>0?` | J-${jours(e.date_debut)}`:""}</dd>
      ${e.heure_depart&&!ps.some(x=>x.heure_depart)?`<dt>Départ</dt><dd>${heure(e.heure_depart)}</dd>`:""}
      ${e.lieu?`<dt>Lieu</dt><dd>${esc(e.lieu)} | <a href="${esc(itineraire(e))}" target="_blank" rel="noopener">Itinéraire ↗</a></dd>`:""}
      ${e.type?`<dt>Type</dt><dd>${esc(e.type)}</dd>`:""}
      ${e.tarif?`<dt>Tarif</dt><dd>${esc(e.tarif)}</dd>`:""}
      ${e.commentaires?`<dt>Infos</dt><dd>${esc(e.commentaires)}</dd>`:""}
    </dl>
    ${lien&&!passe?`<a class="cta" href="${esc(lien)}" target="_blank" rel="noopener">S'inscrire sur le site de l'organisateur ↗</a>`:""}
    ${e.lien_resultats?`<a class="btn sec" href="${esc(lienSur(e.lien_resultats))}" target="_blank" rel="noopener">Site des résultats ↗</a>`:""}
    ${aRes?`<button class="btn acc" data-res="${e.id}">Résultats et photos</button>`:""}
    ${p?`<div class="gpx"><div class="row"><b>${ps.length>1?ps.length+" parcours":"Parcours"}</b>${p.gpx?`<button class="btn sec small" data-dlgpx="${p.id}">Télécharger le GPX</button>`:""}</div>
      ${ps.length>1?`<div class="chips">${ps.map(x=>`<button data-selp="${e.id}:${x.id}" aria-pressed="${x.id===p.id}">${esc(labelP(x))}</button>`).join("")}</div>`:""}
      <dl class="facts">${p.nom?`<dt>Nom</dt><dd>${esc(p.nom)}</dd>`:""}<dt>Type</dt><dd>${DISC[p.discipline]||""}${distP(p)?" | "+distP(p):""}</dd>${p.heure_depart?`<dt>Départ</dt><dd>${heure(p.heure_depart)}</dd>`:""}</dl>
      ${p.gpx&&g&&cartesOK()?'<div class="carte" id="carte"></div>':""}
      ${p.gpx?(g?traceSVG(g,cartesOK()):g===false?`<span class="hint">Tracé illisible, le fichier reste téléchargeable.</span>`:`<span class="hint">Chargement du parcours…</span>`):""}</div>`:""}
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
    <span class="hint">${esc(e.evenement)} | ${plage(e)}</span>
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
    ${p.gpx&&!p.retirerGpx?`<div class="row" style="justify-content:flex-start;gap:8px"><span class="hint">Trace actuelle : ${esc(p.gpx_nom||"GPX")}</span><button type="button" class="btn del small" data-rmgpx="${i}">Retirer la trace</button></div>`:p.retirerGpx?`<span class="hint">Trace « ${esc(p.gpx_nom||"GPX")} » retirée à l'enregistrement | <button type="button" class="lien-btn" data-rmgpx="${i}">annuler</button></span>`:""}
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
    <div class="grid2"><label for="f-tarif">Tarif<input id="f-tarif" name="tarif" value="${esc(e.tarif)}" placeholder="25 €"></label>
      <label for="f-lien">Site d'inscription<input id="f-lien" type="url" name="lien" value="${esc(e.lien)}" placeholder="https://…"></label></div>
    <label for="f-lr">Site des résultats<input id="f-lr" type="url" name="lien_resultats" value="${esc(e.lien_resultats)}" placeholder="https://…"></label>
    <label for="f-aff">${e.affiche?"Remplacer l'affiche":"Affiche (image)"}<input id="f-aff" type="file" accept="image/*"></label>
    ${e.affiche?`<label class="check" for="f-affx"><input id="f-affx" type="checkbox" name="retirer_affiche"> Retirer l'affiche actuelle</label>`:""}
    <div class="sect">Parcours, distances et horaires</div>
    <span class="hint">Un parcours par distance ou format, chacun avec son heure de départ et son GPX. Pour une simple sortie, un seul parcours suffit pour indiquer l'heure.</span>
    <div id="bp" style="display:grid;gap:10px">${editeurParcours()}</div>
    <label for="f-com">Commentaires<textarea id="f-com" name="commentaires" rows="2">${esc(e.commentaires)}</textarea></label>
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
        tarif:nul(d.tarif),lien:nul(d.lien),lien_resultats:nul(d.lien_resultats),commentaires:nul(d.commentaires),lieu_lat:d.lieu_lat?+d.lieu_lat:null,lieu_lon:d.lieu_lon?+d.lieu_lon:null};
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


// #####################################################################
// SECTION 8 | RÉSULTATS
// #####################################################################
// ================= Résultats =================
const enSecondes=t=>{if(!t)return Infinity;const p=t.split(":").map(Number);return p.some(isNaN)?Infinity:p.reduce((a,b)=>a*60+b,0)};
const resOK=mid=>porteeRes==="club"||+mid===+(membreRes||me());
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
      <button class="bilan-t${bilanMasque()?" ferme":""}" data-toggle-bilan aria-expanded="${!bilanMasque()}" title="${bilanMasque()?"Afficher":"Masquer"} le bilan">${bilanMasque()?"Afficher le bilan ▸":"Masquer le bilan ▾"}</button></div></div>`;
}
// Bilan : club (évènements, participations…) ou individuel (un membre)
function renderBilan(){
  const evs=evsSaison(),passes=S.evts.filter(e=>evs.has(e.id)&&jours(e.date_debut)<=0),indiv=porteeRes==="indiv",cible=+(membreRes||me());
  let nev=0,part=0,fin=0,t1=0,t3=0,t10=0;const parM={},moi={evts:0,d:{}};
  for(const e of passes){
    const r=S.res[e.id]||{},p=S.part[e.id]||{};
    const venus=new Set([...Object.entries(p).filter(([,v])=>v===true).map(([m])=>+m),...Object.keys(r).map(Number)]);
    if(indiv){if(venus.has(cible))nev++}else{nev++;part+=venus.size;venus.forEach(m=>parM[m]=(parM[m]||0)+1)}
    if(venus.has(me())){moi.evts++;const k=disciplineDe(e.type);moi.d[k]=(moi.d[k]||0)+1}
    for(const [mid,x] of Object.entries(r)){if(x.abandon||!resOK(mid))continue;const rg=rangDe(x);
      fin++;if(rg&&rg<=10)t10++;if(rg&&rg<=3)t3++;if(rg===1)t1++}
  }
  const t=(v,l,c="")=>`<div class="tile ${c}"><b>${v}</b><span>${l}</span></div>`;
  const cases=t(fin,"finishers")+t(t10,"top 10")+t(t3,"top 3","acc")+t(t1,"top 1","acc");
  const DL={course:"course à pied",velo:"vélo",triathlon:"triathlon",autre:"autre"},det=Object.entries(moi.d).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`${n} en ${DL[k]}`);
  if(indiv)return `<article class="card"><div class="row"><h2>Bilan ${esc(prenom(cible))}</h2><span class="annee-t">${anneeRes==="Toutes"?"∞":anneeRes}</span></div>
    <div class="tiles t5">${t(nev,"évènements")+cases}</div></article>`;
  const ass=Object.entries(parM).filter(([m])=>S.membres.some(x=>x.id==m)).sort((a,b)=>b[1]-a[1]||prenom(a[0]).localeCompare(prenom(b[0]))).slice(0,5),maxA=Math.max(1,...ass.map(a=>a[1]));
  return `<article class="card"><div class="row"><h2>Bilan du club</h2><span class="annee-t">${anneeRes==="Toutes"?"∞":anneeRes}</span></div>
    <div class="tiles">${t(nev,"évènements")+t(part,"participations")+cases}</div>
    <div class="moi-bilan"><b>Ton bilan :</b> ${moi.evts} évènement${moi.evts>1?"s":""}${det.length?" dont "+det.join(", "):""}.</div>
    ${ass.length?`<div class="sect">Les plus assidus</div><div class="assidus">${ass.map(([m,n])=>`<div>${avatar(+m,"s")}<b>${esc(prenom(m))}</b><span class="n">${n}</span><span></span><span class="bar-a" style="width:${n/maxA*100}%"></span></div>`).join("")}</div>`:""}
  </article>`;
}
function renderResultats(){
  const evsA=evsSaison(),cib=+(membreRes||me()),l=S.evts.filter(e=>jours(e.date_debut)<=0&&evsA.has(e.id)&&(porteeRes==="club"||S.part[e.id]?.[cib]===true||S.res[e.id]?.[cib])).sort((a,b)=>b.date_debut.localeCompare(a.date_debut));
  const masque=bilanMasque();
  $("#results").innerHTML=renderSaisons()
    +(masque?"":renderBilan())
    +(l.length?`<div class="sect">Évènements${porteeRes==="indiv"?" de "+esc(prenom(cib)):""}${anneeRes!=="Toutes"?" | "+anneeRes:""}</div>`:"")+(parMois("r-"+porteeRes,l,e=>{const r=S.res[e.id]||{},m=S.medias[e.id]||[],q=qui(e),nr=Object.keys(r).length;
    return `<article class="card tap" data-res="${e.id}">
      <div class="top">${bib(e)}<div class="info"><h2>${esc(e.evenement)}</h2>
        <div class="meta">${e.type?`<span class="type">${esc(e.type)}</span>`:""}${e.lieu?`<span>${esc(e.lieu)}</span>`:""}</div>
        <div class="extras"><span class="pill">${q.oui.length} participant${q.oui.length>1?"s":""}</span><span class="pill">${nr} résultat${nr>1?"s":""}</span></div></div></div>
      ${m.length?`<div class="thumbs">${m.slice(-3).map(x=>{const u=S.urls["medias/"+x.chemin];return u?(x.type==="video"?`<video src="${esc(u)}#t=0.1" muted playsinline preload="metadata"></video>`:`<img src="${esc(u)}" alt="${esc(x.legende||"Photo")}" loading="lazy">`):""}).join("")}</div>`:""}
      <span class="more">${jours(e.date_debut)===0?"C'est aujourd'hui | ajoute ton résultat ›":"Voir les résultats ›"}</span>
    </article>`})||`<div class="empty"><b>Pas encore de résultats</b>Les évènements apparaissent ici dès leur jour J.</div>`);
}
// ---------- E-mails à la demande (bureau) : la demande est déposée, la tâche GitHub l'envoie dans les 15 minutes ----------
async function envoiMail(id){
  const e=evt(id);if(!e)return;const passe=e.date_fin&&e.date_fin<J(0)||e.date_debut&&e.date_debut<J(0);
  const venus=Object.values(S.part[id]||{}).filter(v=>v===true).length,tous=S.complets.filter(x=>x.actif&&x.email).length;
  ouvrirPanel(`<form id="fen"><div class="ph"><h3>Envoyer un e-mail</h3><button type="button" class="x" data-close aria-label="Fermer">✕</button></div>
    <p class="hint" style="margin:0">${esc(e.evenement)}${e.date_debut?" | "+fmt(e.date_debut,{day:"numeric",month:"long",year:"numeric"}):""}</p>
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
    z.innerHTML=`<span class="sect" style="padding:0">Dernières demandes</span><ul class="lignes">${data.map(x=>`<li><span>${x.type==="bilan"?"Bilan":"Rappel"} → ${C[x.cible]}<br><small class="hint">${new Date(x.demande_le||Date.now()).toLocaleString("fr-FR",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})}${x.detail?" | "+esc(x.detail):""}</small></span><b>${St[x.statut||"en_attente"]}${x.statut==="envoye"&&x.nb!=null?` (${x.nb})`:""}</b></li>`).join("")}</ul>`};
  histo();
}
function ficheResultats(id){
  const e=evt(id);if(!e)return fermer();
  const r=S.res[id]||{},m=S.medias[id]||[],q=qui(e),moi=me();
  const ids=[...new Set([...q.oui.map(x=>x.id),...Object.keys(r).map(Number)])].sort((a,b)=>enSecondes(r[a]?.temps)-enSecondes(r[b]?.temps)||(rangDe(r[a])||1e9)-(rangDe(r[b])||1e9)||prenom(a).localeCompare(prenom(b)));
  const peut=mid=>mid===moi||bureau();let rang=0;
  ouvrirPanel(`<div class="ph"><h3>${esc(e.evenement)}</h3><button class="x" data-close aria-label="Fermer">✕</button></div>
    <span class="hint">${plage(e)}${e.lieu?" | "+esc(e.lieu):""}</span>
    ${lienSur(e.lien_resultats)?`<a class="cta" href="${esc(lienSur(e.lien_resultats))}" target="_blank" rel="noopener">Résultats officiels de l'organisateur ↗</a>`:""}
    ${peutModifier(e)?`<form id="flr" class="row" style="align-items:end"><label for="lr-u" style="flex:1">${e.lien_resultats?"Modifier le lien":"Lien vers les résultats officiels"}<input id="lr-u" type="url" inputmode="url" value="${esc(e.lien_resultats)}" placeholder="https://…"></label><button class="btn sec" id="lr-ok">Enregistrer</button></form>`:""}
    <div class="sect">Résultats du club</div>
    <div>${ids.map(mid=>{const x=r[mid],rg=!x?.abandon&&(x?.temps||rangDe(x))?++rang:"";return `<div class="res">
      <div class="rank">${rg||"–"}</div>
      <div class="nm"><b>${avatar(mid,"s")}${esc(prenom(mid))}${mid===moi?" (moi)":""}${x&&infosRes(id,x).ultra?` <span class="ultra">ULTRA</span>`:""}${x?.abandon?` <span class="ab">ABANDON</span>`:""}</b><span>${x?[placeTxt(x),infosRes(id,x).lib,x.commentaire].filter(Boolean).map(esc).join(" | ")||"Résultat enregistré":"Pas encore de résultat"}</span></div>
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
    <span class="hint">La place alimente le palmarès ; le parcours ou la distance alimente les finishers d'ultra.</span>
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
    <span class="hint">Ajouté par ${esc(prenom(x.auteur_id))}${l.length>1?" | glisse ou utilise les flèches pour passer d'une photo à l'autre":""}</span>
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


// #####################################################################
// SECTION 9 | SONDAGES
// #####################################################################
// ================= Sondages =================
function carteSondage(s){
    const clos=jours(s.limite)<0,mes=S.votes[s.id]?.[me()]||[],st=S.stats[s.id]||{},nv=+st.votants||0;
    const tot=s.options.map((_,i)=>+(st.totaux?.[i]||0)),max=Math.max(1,...tot),voir=mes.length||clos||bureau();
    return `<article class="card">
      <div class="info"><h2>${esc(s.question)}</h2>${s.archive?`<span class="pill" style="justify-self:start">Archivé</span>`:""}
        <span class="hint">${clos?"Clos le "+fmt(s.limite,{day:"numeric",month:"long"}):"Jusqu'au "+fmt(s.limite,{day:"numeric",month:"long"})+" | tu peux modifier ta réponse jusqu'à la clôture"}</span></div>
      ${s.fichier?`<button class="pj" data-pj="${s.id}"><span class="ic">${esc(ext(s.fichier_nom||"PDF"))}</span><span class="nm"><small>Document à consulter</small><b>${esc(s.fichier_nom||"Pièce jointe")}</b></span><span class="go">Ouvrir</span></button>`:""}
      <div class="opts">${s.options.map((o,i)=>`<button class="opt${s.multiple?"":" radio"}" data-vote="${s.id}:${i}" aria-pressed="${mes.includes(i)}"${clos?" disabled":""}>
        <span class="fill" style="width:${voir?tot[i]/max*100:0}%"></span>
        <span class="lab"><span class="box">${mes.includes(i)?"✓":""}</span>${esc(o)}</span>${voir?`<span class="n">${tot[i]}</span>`:""}</button>`).join("")}</div>
      ${!clos&&!mes.length?`<span class="hint">Réponds pour voir les résultats.</span>`:""}
      ${bureau()?`<details><summary class="more">Détail des réponses (bureau)</summary><div class="who" style="margin-top:8px">${s.options.map((o,i)=>`<div><span class="lbl">${esc(o)}</span>${S.membres.filter(m=>(S.votes[s.id]?.[m.id]||[]).includes(i)).map(m=>`<span class="tag y">${esc(prenom(m.id))}</span>`).join("")||`<span class="hint">personne</span>`}</div>`).join("")}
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


// #####################################################################
// SECTION 10 | BOUTIQUE
// #####################################################################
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
    <div class="art-k"><b>${mes.length?"Dans ta commande":"Article à commander"}</b>${mes.length?"":ouv&&a.actif?`<span>À toi de choisir</span>`:""}</div>
    ${ph.length?`<div class="galerie" data-galerie="${a.id}">${ph.map((u,i)=>`<img src="${esc(u)}" alt="${esc(a.nom)}${ph.length>1?` (${i+1}/${ph.length})`:""}" loading="lazy" data-zoom="${a.id}:${i}">`).join("")}</div>
      ${ph.length>1?`<div class="points" data-points="${a.id}">${ph.map((_,i)=>`<i class="${i?"":"on"}"></i>`).join("")}</div>`:""}`:""}
    <div class="row"><h2>${esc(a.nom)}</h2>${a.prix!=null?`<span class="prix">${eur(a.prix)}</span>`:""}</div>
    ${a.actif?"":`<span class="pill" style="justify-self:start">Masqué aux membres</span>`}
    ${a.description?`<p class="desc">${esc(a.description)}</p>`:""}
    ${mes.length?`<div class="mes">${mes.map(c=>`<span class="tag y">${ouv?pas(c):`${c.quantite} ×`} ${c.taille?"Taille "+esc(c.taille):"Sans taille"}${ouv?`<button class="x-mini" data-delligne="${c.id}" aria-label="Tout retirer : ${esc(libLigne(c))}">✕</button>`:""}</span>`).join("")}</div>`:""}
    ${ouv&&a.actif?`<div class="ajout" data-art="${a.id}">
      ${opts.length?`<select data-at="taille" aria-label="Taille">${def?"":'<option value="">Taille…</option>'}${liste.map(t=>`<option${t===def?" selected":""}>${esc(t)}</option>`).join("")}</select>`:""}
      <select data-at="q" aria-label="Quantité">${[1,2,3,4,5].map(n=>`<option value="${n}">${n}</option>`).join("")}</select>
      <button class="btn pri small" data-ajart="${a.id}">Ajouter</button></div>
      ${a.taille==="maillot"||a.taille==="cuissard"?`<span class="hint">${def?`Taille ${a.taille} de ton profil : <b>${esc(def)}</b>`:`Taille ${a.taille} pas encore renseignée`} | <button class="lien-btn" data-v="profil">mes tailles</button>${guidePdf()?` | <button class="lien-btn" data-gtailles>guide des tailles</button>`:""}</span>`:""}`:""}
    ${bureau()?`<button class="btn sec small" data-article="${a.id}" style="justify-self:start">✎ Modifier l'article</button>`:""}
  </article>`;
}
const designsVisibles=()=>{const b=S.boutique||{};return (b.designs||[]).length>0&&(b.designs_visible||bureau())};
function carteDesigns(){
  const b=S.boutique,ph=(b.designs||[]).map(p=>S.urls["club/"+p]).filter(Boolean);
  return `<article class="card da"><div class="da-t"><img src="img/logo-blanc.png" alt=""><div><span class="da-k">${esc(CLUB)}</span><h2>${esc(b.designs_titre||"Les tenues du club")}</h2></div></div>
    ${bureau()&&!b.designs_visible?`<span class="pill" style="justify-self:start">Masqué aux membres</span>`:""}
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
  return `<article class="card"><div class="row"><h2>Ma commande</h2>${l.length?`<span class="pill">${su.remis?"Remise ✓":su.paye&&du>0?"Reste "+eur(du):su.paye?"Payée ✓":"À payer"}</span>`:""}</div>
    ${l.length?`<ul class="lignes">${l.map(c=>`<li><span>${ouv?`${pas(c)} ${esc(article(c.article_id)?.nom||"article retiré")}${c.taille?" ("+esc(c.taille)+")":""}`:esc(libLigne(c))}</span><b>${eur(prixL(c))}</b></li>`).join("")}<li class="tot"><span>Total</span><b>${eur(tot)}</b></li></ul>`
      :`<span class="hint">${ouv?"Rien pour l'instant : choisis tes articles ci-dessous.":"Tu n'as rien commandé."}</span>`}
    ${sansSexe?`<div class="attente" style="border-color:var(--red);color:var(--ink)">Indique ton sexe (coupe homme ou femme) dans ton <button class="lien-btn" data-v="profil">profil</button> : le club en a besoin pour commander la bonne coupe.</div>`:""}
    ${l.length&&du>0&&b.rib&&!b.rib_visible?`<div class="attente">${B0()?"RIB caché aux membres : coche « Afficher le RIB » dans Réglages quand les paniers sont validés.":"Le RIB et le montant à payer s'afficheront ici quand le bureau aura validé les paniers."}</div>`:""}
    ${l.length&&du>0&&b.rib&&b.rib_visible?`<div class="paiement"><h3>Paiement par virement</h3>
      ${blocRib(b.rib,du,ref,su.paye)}
      <span class="hint">Le RIB du club n'est donné que dans l'app : ignore tout autre RIB reçu par mail ou message.</span></div>`:""}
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
  return `<article class="card"><div class="row"><h2>Bilan de la commande</h2><span class="role">bureau</span></div>
    <div class="tiles t4">${t(ids.length,"membres")+t(pieces,"pièces")+t(eur(tot),"à encaisser")+t(eur(paye),"déjà payé",paye<tot?"acc":"")}</div>
    ${lignes.length?`<span class="sect">À commander</span><div class="tw"><table class="acmd"><thead><tr><th>Article</th><th>Sexe</th><th>Taille</th><th>Qté</th><th>Tot. sexe</th><th>Tot. article</th></tr></thead><tbody>${tableauACommander(lignes)}</tbody></table></div>
    ${lignes.some(x=>!x.sx)?`<span class="hint">« ? » : sexe non renseigné pour ${[...new Set((S.commandes||[]).filter(c=>!S.profils[c.membre_id]?.sexe).map(c=>c.membre_id))].map(i=>`<button class="lien-btn" data-sexe-rapide="${i}">${esc(prenom(i))}</button>`).join(", ")} : touche un nom pour le renseigner.</span>`:""}
    <button class="btn pri" data-recap>Copier le récap pour le fournisseur</button>`:`<span class="hint">Aucune commande pour l'instant.</span>`}
    ${formPourMembre()}
    ${lignes.length?`
    <span class="sect">Par membre | ${ids.filter(i=>S.suivi[i]?.paye).length}/${ids.length} payés | ${remis}/${ids.length} remis</span>
    <div class="recap-m">${ids.map(i=>{const su=S.suivi[i]||{},l=lignesDe(i),reste=resteDu(i),nb=l.reduce((t,c)=>t+c.quantite,0);
      return `<details class="rm"${recapOuverts.has(i)?" open":""} data-rm="${i}"><summary>
          <span class="rm-n"><b>${esc(nomComplet(i))}</b><small>${SEXE[S.profils[i]?.sexe]||`<span class="status warn">sexe ?</span>`} | ${nb} pièce${nb>1?"s":""}</small></span>
          <span class="rm-t">${eur(totalDe(l))}</span>
          <span class="rm-s">${su.remis?`<i class="ok">Remis</i>`:su.paye&&reste>0?`<i class="warn">+${eur(reste)}</i>`:su.paye?`<i class="ok">Payé</i>`:`<i>À payer</i>`}</span></summary>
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
    <div class="grid2"><label for="cb-m">Membre<select id="cb-m">${ms.map(x=>`<option value="${x.id}"${x.id===m0?" selected":""}>${esc(nomComplet(x.id))}${x.user_id?"":x.email?" | jamais connecté":" | sans e-mail"}</option>`).join("")}</select></label>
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
  return [`${b.titre||"Commande"} | ${CLUB}`,"",...groupesACommander(lignes).flatMap(g=>[`${g.a?.nom||"?"} : ${g.q} au total`,...g.sx.flatMap(h=>[`  ${SEXE[h.sx]||"Sexe ?"} : ${h.q}`,...h.l.map(x=>`    ${x.t?"taille "+x.t:"sans taille"} : ${x.q}`)]),""]),"",`Total : ${(S.commandes||[]).reduce((t,c)=>t+c.quantite,0)} pièces`,"","Détail par membre :",...ids.map(i=>`${nomComplet(i)} (${SEXE[S.profils[i]?.sexe]||"sexe ?"}) : ${lignesDe(i).map(libLigne).join(", ")}`)].join("\n");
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
  $("#boutique").innerHTML=`<article class="card"><div class="row"><h2>${esc(b.titre||"Boutique du club")}</h2>${B?`<button class="btn sec small" data-reglages>Réglages</button>`:""}</div>
      <div class="extras"><span class="pill">${ouv?(b.limite?`Commandes ouvertes jusqu'au ${fmt(b.limite,{day:"numeric",month:"long"})}`:"Commandes ouvertes"):"Commandes fermées"}</span>${B&&!b.visible?`<span class="pill">Onglet caché aux membres</span>`:""}</div>
      <button class="tuto-btn" data-tuto-boutique><span class="q">?</span><span><b>Comment préparer ma commande</b><small>Les étapes, du choix des articles à la réception</small></span></button>
      ${b.infos?`<p class="desc">${esc(b.infos)}</p>`:""}
      ${guidePdf()?`<button class="pj" data-gtailles><span class="ic">PDF</span><span class="nm"><small>Avant de choisir</small><b>Guide des tailles</b></span><span class="go">Ouvrir</span></button>`:bureau()?`<span class="hint">Pas encore de guide des tailles : ajoute le PDF dans <button class="lien-btn" data-reglages>Réglages</button>.</span>`:""}</article>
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
    <span class="hint">★ = visuel affiché en premier | ✕ = retirer. Le bureau voit l'encadré même masqué.</span>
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
  z.innerHTML=VG.ordre.map((x,i)=>`<div class="vignette${x.off?" off":""}"><img src="${esc(x.u||urlPhoto(x.p)||"")}" alt=""><button type="button" class="v-1${i===0?" on":""}" data-vphoto="${i}:1" aria-label="Mettre en premier">★</button><button type="button" class="v-x" data-vphoto="${i}:x" aria-label="${x.off?"Garder":"Retirer"}">${x.off?"↺":"✕"}</button></div>`).join("")||`<span class="hint">Aucune photo.</span>`;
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
    <span class="hint">★ = photo affichée en premier | ✕ = retirer. Plusieurs photos possibles (face, dos, détail…).</span>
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


// #####################################################################
// SECTION 11 | PROFIL ET BUREAU
// #####################################################################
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
        ${bureau()?`<button class="btn sec small" data-lien="${l.id}" aria-label="Modifier ${esc(l.titre)}">✎</button>`:""}</div></div>`}).join("")||`<span class="hint">Aucun lien pour l'instant.</span>`}</div>
    ${bureau()?`<button class="btn sec" data-lien="nouveau">+ Ajouter un lien</button>`:""}
  </article>`;
}
function formLien(id){
  const l=S.liens.find(x=>x.id==id)||{};
  ouvrirPanel(`<form id="fl"><div class="ph"><h3>${l.id?"Modifier le lien":"Nouveau lien"}</h3><button type="button" class="x" data-close aria-label="Fermer">✕</button></div>
    <label for="lk-t">Titre<input id="lk-t" name="titre" required maxlength="60" value="${esc(l.titre)}" placeholder="Club Strava"></label>
    <label for="lk-u">Adresse web ou e-mail<input id="lk-u" name="url" required value="${esc((l.url||"").replace(/^mailto:/i,""))}" placeholder="https://… ou club@exemple.fr"></label>
    <span class="hint">Instagram, Strava et Facebook apparaissent aussi en boutons en haut de la carte du club.</span>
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
  return `<article class="card notes-b"><div class="row"><h2>Notes du bureau</h2><span class="role">bureau</span></div>
    <div>${S.notes.map(n=>`<div class="note" data-note="${n.id}" role="button" tabindex="0"><b>${esc(n.titre)}</b>${n.texte?`<p>${esc(n.texte)}</p>`:""}<small>${esc(prenom(n.auteur_id))} | ${quand(n.maj_le)}</small></div>`).join("")||`<span class="hint">Aucune note.</span>`}</div>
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
  $("#profil").innerHTML=`${bureau()?renderNotes():""}
  <article class="card">
    <div class="photo-row">${avatar(m.id,"l")}<div style="display:grid;gap:6px;justify-items:start">
      <h2>${esc(m.prenom)} ${esc(p.nom||"")}</h2>
      <div class="row" style="justify-content:flex-start;gap:6px"><label class="btn sec small" for="p-photo" style="cursor:pointer;color:var(--ink);font-size:14px">${p.photo?"Changer la photo":"Ajouter une photo"}<input id="p-photo" type="file" accept="image/*" hidden></label>${p.photo?`<button class="btn sec small" id="p-nophoto">Retirer</button>`:""}</div></div></div>
    <span class="hint">Connecté avec ${esc(m.email)}${m.role==="bureau"?" | membre du bureau":""}</span>
    <div style="display:grid;gap:6px"><span class="sect">Statut au club</span>${stat.length?`<div class="statut">${stat.map(l=>`<span class="${l==="Adhérent"?"adh":""}">${l==="Adhérent"?"Adhérent":"Licencié "+esc(l)}</span>`).join("")}${S.moi.licences_saison?`<span class="adh">Saison ${esc(S.moi.licences_saison)}</span>`:""}</div>`:`<span class="hint">Pas encore renseigné par le bureau.</span>`}</div>
    <form id="fp" style="display:grid;gap:10px">
      <div class="grid2"><label for="p-pre">Prénom<input id="p-pre" name="prenom" required maxlength="40" value="${esc(m.prenom)}" autocomplete="given-name"></label><label for="p-nom">Nom<input id="p-nom" name="nom" value="${esc(p.nom)}" autocomplete="family-name"></label></div>
      <div class="grid2"><label for="p-tel">Téléphone<input id="p-tel" name="tel" type="tel" value="${esc(p.tel)}" autocomplete="tel"></label><label for="p-urg">Contact d'urgence<input id="p-urg" name="urgence" value="${esc(p.urgence)}" placeholder="Nom et téléphone"></label></div>
      <span class="sect">Fédérations</span>
      <div class="grid2" style="gap:8px 12px">${FEDS.map(f=>`<label class="check" for="p-${f}"><input id="p-${f}" type="checkbox" name="fed" value="${f}"${(p.federations||[]).includes(f)?" checked":""}> Licence ${f}</label>`).join("")}</div>
      <span class="sect">Tailles de tenue</span>
      <div class="grid2"><label for="p-sx">Sexe (coupe des tenues)<select id="p-sx" name="sexe"><option value=""${!p.sexe?" selected":""}>—</option><option value="H"${p.sexe==="H"?" selected":""}>Homme</option><option value="F"${p.sexe==="F"?" selected":""}>Femme</option></select></label><span></span></div>
      <div class="grid2"><label for="p-tm">Maillot<select id="p-tm" name="taille_maillot">${TAILLES.map(t=>`<option${t===(p.taille_maillot||"")?" selected":""}>${t}</option>`).join("")}</select></label><label for="p-tc">Cuissard<select id="p-tc" name="taille_cuissard">${TAILLES.map(t=>`<option${t===(p.taille_cuissard||"")?" selected":""}>${t}</option>`).join("")}</select></label></div>
      ${guidePdf()?`<span class="hint"><button type="button" class="lien-btn" data-gtailles>Guide des tailles (PDF)</button></span>`:""}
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
  <article class="card"><h2>Mes documents</h2><span class="hint">Visibles uniquement par toi et le bureau.</span>
    ${DOCS.map(([c,t])=>bloc(c,t)).join("")}
    ${anciens.length?`<div style="display:grid;gap:6px"><span class="sect">Licence (ancien envoi)</span>${anciens.map(d=>fichierHTML(d.nom,taille(d.taille),`<button class="btn sec small" data-doc-open="${d.id}">Ouvrir</button><button class="btn del small" data-deldoc="${d.id}" aria-label="Retirer">✕</button>`)).join("")}</div>`:""}
  </article>
  ${renderLiens()}
  ${bureau()?`<article class="card"><h2>Membres du club</h2>
    <div class="tw"><table><thead><tr><th>Membre</th>${STATUTS.map(([,l])=>`<th>${l}</th>`).join("")}</tr></thead><tbody>${S.complets.map(x=>`<tr data-voirmembre="${x.id}" style="cursor:pointer" class="${x.actif?"":"off"}"><td><span class="cell-m">${avatar(x.id,"s")}<span>${esc(prenom(x.id))}${x.role==="bureau"?` <span class="role">bureau</span>`:""}${!x.actif?` <span class="hint">| retiré</span>`:""}</span></span></td>${STATUTS.map(([k])=>`<td>${(x.licences||[]).includes(k)?`<span class="status ok">✓</span>`:`<span class="hint">–</span>`}</td>`).join("")}</tr>`).join("")}</tbody></table></div>
    <form id="finv" style="display:grid;gap:10px"><span class="sect">Ajouter un membre</span>
      <div class="grid2"><label for="i-p">Prénom<input id="i-p" name="prenom" required maxlength="40"></label><label for="i-r">Rôle<select id="i-r" name="role"><option value="membre">Membre</option><option value="bureau">Bureau</option></select></label></div>
      <label for="i-e">E-mail <span class="hint">(laisser vide pour un membre sans e-mail)</span><input id="i-e" name="email" type="email" placeholder="prenom@exemple.fr"></label>
      <button class="btn pri" id="i-ok">Ajouter au club</button></form>
    <div class="row" style="justify-content:flex-end"><button class="btn sec small" data-copier="${esc(location.origin+location.pathname)}">Copier le lien</button></div>
  </article>`:""}
  ${bureau()?`<button class="btn sec" data-mail-membres>Écrire aux membres</button>`:""}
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
    z.innerHTML=`<span class="sect" style="padding:0">Derniers messages</span>${data.map(x=>`<div class="hint">${esc(x.sujet)} | ${(x.destinataires||[]).length} dest. | ${St[x.statut||"en_attente"]||esc(x.statut)}${x.nb!=null?` (${x.nb})`:""}</div>`).join("")}`};histo();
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
    <dl class="facts">${COLS_DOCS.map(f=>`<dt>${f}</dt><dd>${etatFed(id,f,true)}</dd>`).join("")}<dt>Tél.</dt><dd>${esc(p.tel||"–")}</dd><dt>Urgence</dt><dd>${esc(p.urgence||"–")}</dd><dt>Tailles</dt><dd>Maillot ${esc(p.taille_maillot||"–")} | cuissard ${esc(p.taille_cuissard||"–")}</dd><dt>Rappels</dt><dd>${p.rappels===false?"désactivés":"activés"}</dd></dl>
    ${docs.map(d=>fichierHTML(d.nom,(NOM_DOC[d.type]||"")+" | "+taille(d.taille),`<button class="btn sec small" data-doc-open="${d.id}">Ouvrir</button>`)).join("")||`<span class="hint">Aucun document déposé.</span>`}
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


// #####################################################################
// SECTION 12 | DROIT À L'IMAGE ET GUIDE
// #####################################################################
// ================= Droit à l'image =================
const TEXTE_DROIT=`J'autorise ${CLUB} à utiliser les photos et vidéos sur lesquelles j'apparais, prises lors des sorties, courses et évènements du club, pour sa communication (app, site, réseaux sociaux, affiches, presse locale), sans contrepartie. Je peux changer d'avis à tout moment dans mon profil.`;
function demanderDroitImage(){
  ouvrirPanel(`<div class="ph"><h3>Droit à l'image</h3></div>
    <div class="droit"><p>${esc(TEXTE_DROIT)}</p></div>
    <span class="hint">Ton choix est enregistré avec la date et reste modifiable dans ton profil.</span>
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
  ouvrirPanel(`<div class="ph"><h3>Guide de l'app</h3><button class="x" data-close aria-label="Fermer">✕</button></div>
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


// #####################################################################
// SECTION 13 | PARTENAIRES
// #####################################################################
// ================= Partenaires =================
function renderPartenaires(){
  if(!S.partenaires.length&&!bureau())return "";
  return `<footer class="partners"><div class="sect">Nos partenaires</div>
    ${S.partenaires.length?`<div class="plogos">${S.partenaires.map(p=>{const u=p.logo&&S.urls["club/"+p.logo],c=u?`<img src="${esc(u)}" alt="${esc(p.nom)}">`:esc(p.nom),cl=classeLogo(p),st=`style="--e:${p.echelle||80}%"`;
      return p.url?`<a class="${cl}" ${st} href="${esc(lienSur(p.url))}" target="_blank" rel="noopener" title="${esc(p.nom)}">${c}</a>`:`<span class="${cl}" ${st} title="${esc(p.nom)}">${c}</span>`}).join("")}</div>`:`<span class="hint">Aucun partenaire pour l'instant.</span>`}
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
    <div>${S.partenaires.map(p=>`<div class="lien"><span class="plogo" style="width:84px;height:48px;flex:none">${p.logo&&S.urls["club/"+p.logo]?`<img src="${esc(S.urls["club/"+p.logo])}" alt="">`:""}</span><div class="t"><b>${esc(p.nom)}</b><span>${esc((p.url||"").replace(/^https?:\/\/(www\.)?/,""))}</span></div><div class="acts"><button class="btn sec small" data-modpart="${p.id}">Modifier</button><button class="btn del small" data-delpart="${p.id}">Retirer</button></div></div>`).join("")||`<span class="hint">Aucun partenaire.</span>`}</div>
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


// #####################################################################
// SECTION 14 | RENDU GÉNÉRAL ET CLICS
// #####################################################################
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
  $("#partners").innerHTML=renderPartenaires();
  $("#apercu-m").hidden=!vueMembre;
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
  const mo=c("[data-mois]");if(mo){const k=mo.dataset.mois;MO[k]=!moisOuvert(k);return render()}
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
  if(c("[data-vue-membre]")&&bureauReel()){vueMembre=!vueMembre;fermer();render();scrollTo(0,0);return toast(vueMembre?"Aperçu membre activé":"Retour au mode bureau")}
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


// #####################################################################
// SECTION 15 | DÉMARRAGE
// #####################################################################
// ================= Démarrage =================
(async()=>{
  if(!configOK)return render();
  const h=new URLSearchParams(location.hash.slice(1));
  if(h.get("error")||h.get("error_code"))L={etape:"email",erreur:"Ce lien de connexion a expiré ou a déjà servi. Entre ton adresse pour recevoir un nouveau code."};
  sb.auth.onAuthStateChange(ev=>{if(ev==="SIGNED_OUT"&&S.moi){S.moi=null;L={etape:"email"};render()}});
  const {data}=await sb.auth.getSession();
  if(location.hash)history.replaceState(null,"",location.pathname+location.search);
  if(data?.session)await entrer();else render();
})();
