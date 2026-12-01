// ================= Connexion par code e-mail =================
function renderLogin(){if(window.MOCK)setTimeout(()=>{const b=$('#login-in');if(b&&!b.querySelector('.demo-note'))b.insertAdjacentHTML('beforeend','<div class="msg demo-note"><b>Aperçu</b> · données fictives, rien n\'est enregistré. Adresses : <b>bbellier.perso@gmail.com</b> (bureau) ou <b>lea@exemple.fr</b> (membre). Code : <b>123456</b>.</div>')});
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
  box.innerHTML=tete+`<p class="lead">${T("connexion.intro","Entre l'adresse e-mail donnée au bureau. Tu reçois un code à 6 chiffres, pas de mot de passe.")}</p>
    <p class="hint" style="text-align:center;margin:0">${T("connexion.premiere","Première connexion : si l'e-mail contient un lien au lieu d'un code, touche-le, il te connecte directement.")}</p>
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
