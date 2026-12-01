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
  "Relief":["https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",{maxNativeZoom:17,maxZoom:18,attribution:"© OpenStreetMap, SRTM · style © OpenTopoMap (CC-BY-SA)"}]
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
  laCarte.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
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
      aj({label:[p.name,rue].filter(Boolean).join(", ")||p.city,detail:[p.postcode,p.city!==p.name?p.city:"",p.country].filter(Boolean).join(" · "),lat:c[1],lon:c[0]})}}catch(e){ko++;console.warn("Géocodage Photon",e)}}
  chercherLieux.erreur=!r.length&&ko>0;
  return r.slice(0,6);
}
function brancherLieu(){
  const inp=$("#f-lieu"),box=$("#f-lieu-sug"),lat=$("#f-lat"),lon=$("#f-lon"),ok=$("#f-lieu-ok");if(!inp)return;
  let t,der="",liste=[];
  const fermerSug=()=>{box.hidden=true;box.innerHTML=""};
  inp.addEventListener("input",()=>{lat.value=lon.value="";ok.hidden=true;clearTimeout(t);const q=inp.value.trim();
    if(q.length<3)return fermerSug();
    box.innerHTML='<button type="button" disabled>Recherche…</button>';box.hidden=false;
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
