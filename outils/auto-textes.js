// Rend modifiables tous les textes fixes des gabarits HTML : >Texte< devient >${T("fichier.cle","Texte")}<
// Usage : node auto-textes.js js/07-agenda.js ...   (réécrit les fichiers, affiche le nombre de textes)
const fs=require("fs"),acorn=require("acorn");
const slug=t=>t.normalize("NFD").replace(/[̀-ͯ]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim().split(" ").slice(0,5).join("-")||"texte";
for(const f of process.argv.slice(2)){
  const src=fs.readFileSync(f,"utf8"),pre=f.replace(/^.*\//,"").replace(/^\d+-/,"").replace(/\.js$/,""),vus=new Set(),edits=[];let n=0;
  // clés déjà présentes (T existants) pour éviter les doublons
  for(const m of src.matchAll(/T\("([^"]+)"/g))vus.add(m[1]);
  const cle=t=>{let k=`${pre}.${slug(t)}`,i=2;while(vus.has(k))k=`${pre}.${slug(t)}-${i++}`;vus.add(k);return k};
  // remplace dans un morceau de texte brut ; ignore textarea, style, svg, entités, guillemets échappés
  const traiter=raw=>raw.replace(/>([^<>]*?)</g,(m0,t,off,all)=>{
    const avant=all.slice(0,off);
    if(["textarea","style","option","script","title","svg","select"].some(g=>new RegExp(`<${g}\\b(?![\\s\\S]*<\\/${g}>)`,"i").test(avant)))return m0;
    const s=t.trim();if(!/[A-Za-zÀ-ÿ].*[A-Za-zÀ-ÿ]/.test(s)||/[\\`&{}$]/.test(s))return m0;
    n++;const a=t.slice(0,t.indexOf(s)),b=t.slice(t.indexOf(s)+s.length);
    return `>${a}\${T("${cle(s)}","${s.replace(/"/g,'\\"')}")}${b}<`});
  const ast=acorn.parse(src,{ecmaVersion:"latest",sourceType:"script"});
  (function walk(nd,parent){if(!nd||typeof nd.type!=="string")return;
    if(nd.type==="TemplateLiteral")for(const q of nd.quasis){const r=traiter(q.value.raw);if(r!==q.value.raw)edits.push([q.start,q.end,r])}
    else if(nd.type==="Literal"&&typeof nd.value==="string"&&/<[a-z]/i.test(nd.value)&&!(parent&&parent.type==="CallExpression"&&/querySelector|closest|insertAdjacentHTML/.test(src.slice(parent.start,parent.start+60))&&false)){
      const raw=nd.value.replace(/\\/g,"\\\\").replace(/`/g,"\\`").replace(/\$\{/g,"\\${"),r=traiter(raw);if(r!==raw)edits.push([nd.start,nd.end,"`"+r+"`"])}
    for(const k in nd){if(k==="parent")continue;const v=nd[k];if(Array.isArray(v))v.forEach(x=>walk(x,nd));else if(v&&typeof v.type==="string")walk(v,nd)}})(ast,null);
  let out=src;for(const [a,b,r] of edits.sort((x,y)=>y[0]-x[0]))out=out.slice(0,a)+r+out.slice(b);
  fs.writeFileSync(f,out);console.log(f,n);
}
