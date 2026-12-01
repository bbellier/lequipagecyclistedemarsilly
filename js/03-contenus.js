// ================= Textes et blocs modifiables (table contenus) =================
// T("cle","texte par défaut") : affiche le texte du bureau s'il existe, sinon le texte par défaut ; vide si masqué.
// B("cle",html,"nom") : un bloc entier que le bureau peut masquer / réafficher.
// En mode édition (bureau), chaque texte est entouré de pointillés : le toucher ouvre l'éditeur.
const TX={};let edition=false;
const enEdition=()=>edition&&bureau();
const txHtml=s=>esc(s).replace(/\*\*(.+?)\*\*/g,"<b>$1</b>").replace(/\n/g,"<br>");   // **gras** et retours à la ligne
function T(k,def,html=false){const c=TX[k],perso=c?.texte!=null,v=perso?txHtml(c.texte):html?def:txHtml(def);
  if(enEdition())return`<span class="tx${c?.masque?" tx-off":""}${perso?" tx-mod":""}" data-tx="${esc(k)}" data-def="${esc(html?def.replace(/<[^>]+>/g,""):def)}">${v||"…"}</span>`;
  return c?.masque?"":v}
const Tt=(k,def)=>TX[k]?.texte??def;   // version texte brut (attributs, toasts)
function B(k,h,nom){const m=TX[k]?.masque;if(enEdition())return`<div class="txb${m?" tx-off":""}"><button type="button" class="txb-b" data-txb="${esc(k)}">${m?"↺ Réafficher":"✕ Masquer"} · ${esc(nom)}</button>${h}</div>`;return m?"":h}
async function chargerTextes(){if(!sb)return;try{const {data}=await sb.from("contenus").select("*");for(const k in TX)delete TX[k];(data||[]).forEach(r=>TX[r.cle]=r)}catch(e){}}
async function ecrireTexte(k,champs){const row={cle:k,texte:TX[k]?.texte??null,masque:TX[k]?.masque??false,...champs,maj_le:new Date().toISOString()};
  if(row.texte==null&&!row.masque){await ok(sb.from("contenus").delete().eq("cle",k),"Texte");delete TX[k]}
  else{await ok(sb.from("contenus").upsert(row),"Texte");TX[k]=row}
  fermer();render();rafraichirPanel()}
function editerTexte(k,def){const c=TX[k],v=c?.texte??def;
  ouvrirPanel(`<div class="ph"><h3>Modifier le texte</h3><button class="x" data-close aria-label="Fermer">✕</button></div>
  <div style="display:grid;gap:12px"><textarea id="tx-v" rows="5">${esc(v)}</textarea>
  <span class="hint">**mot** pour mettre en gras. Texte d'origine : « ${esc(def)} »</span>
  <button class="btn pri" id="tx-ok">Enregistrer</button>
  <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn sec small" id="tx-m">${c?.masque?"↺ Réafficher":"✕ Masquer ce texte"}</button>${c?.texte!=null?`<button class="btn sec small" id="tx-raz">Revenir au texte d'origine</button>`:""}</div></div>`);
  $("#tx-ok").onclick=()=>{const t=$("#tx-v").value.trim();ecrireTexte(k,{texte:t&&t!==def?t:null})};
  $("#tx-m").onclick=()=>ecrireTexte(k,{masque:!c?.masque});
  if($("#tx-raz"))$("#tx-raz").onclick=()=>ecrireTexte(k,{texte:null})}
// clic en mode édition : sur window, donc avant tous les autres gestionnaires (y compris entrainement.js)
window.addEventListener("click",e=>{if(!enEdition()||e.target.closest("#tx-v,#tx-ok,#tx-m,#tx-raz"))return;const t=e.target.closest("[data-tx]"),b=e.target.closest("[data-txb]");
  if(!t&&!b)return;e.preventDefault();e.stopImmediatePropagation();
  if(b){const k=b.dataset.txb;return ecrireTexte(k,{masque:!TX[k]?.masque})}
  editerTexte(t.dataset.tx,t.dataset.def)},true);
