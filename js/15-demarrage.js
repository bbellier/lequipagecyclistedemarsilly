// ================= Démarrage =================
(async()=>{
  if(!configOK)return render();
  const h=new URLSearchParams(location.hash.slice(1));
  if(h.get("error")||h.get("error_code"))L={etape:"email",erreur:"Ce lien de connexion a expiré ou a déjà servi. Entre ton adresse pour recevoir un nouveau code."};
  sb.auth.onAuthStateChange(ev=>{if(ev==="SIGNED_OUT"&&S.moi){S.moi=null;L={etape:"email"};render()}});
  await chargerTextes();
  const {data}=await sb.auth.getSession();
  if(location.hash)history.replaceState(null,"",location.pathname+location.search);
  if(data?.session)await entrer();else render();
})();
