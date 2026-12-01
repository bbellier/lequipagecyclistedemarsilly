// =====================================================================
// CONFIGURATION : les deux valeurs de Supabase > Project Settings > API
// =====================================================================
const SUPABASE_URL = "https://dmhuhkgnrxgxqxgxqxkf.supabase.co";
const SUPABASE_KEY = "sb_publishable_H07oICbFso7EE1EIz8BgjQ_6Pgzm4xo";   // clé publique, faite pour être visible
const VERSION = "2026-12-01";   // affichée en bas du profil : permet de vérifier que la dernière version est en ligne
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
const COLS_DOCS=[...FEDS,"PPS"];   // colonnes du tableau du bureau (le PPS est un document, pas une fédération)
const CLE_FED={FFC:"licence_ffc",UFOLEP:"licence_ufolep",FFTri:"licence_fftri",PPS:"pps"};
const DOCS=[["licence_ffc","Licence FFC"],["licence_ufolep","Licence UFOLEP"],["licence_fftri","Licence FFTri"],["pps","PPS (Parcours Prévention Santé)"],["certificat","Certificat médical"],["autre","Autres documents"]];
const NOM_DOC={licence:"Licence",licence_ffc:"Licence FFC",licence_ufolep:"Licence UFOLEP",licence_fftri:"Licence FFTri",pps:"PPS",certificat:"Certificat médical",autre:"Autre document"};
const SIL=`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4.6"/><path d="M2.5 24c.6-5.3 4.6-8.6 9.5-8.6s8.9 3.3 9.5 8.6z"/></svg>`;
