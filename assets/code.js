/* Code d'accès au site. Barrière de discrétion seulement : voir README. */
(function(){
  const EMPREINTE="33b601fd2b0ca21298a53ffd6ace53b954d809c066dc491a360fe782f861423f"; // SHA-256 du code, en majuscules
  const CLE="hommageAcces";
  const h=document.documentElement;
  let ok=false; try{ok=localStorage.getItem(CLE)===EMPREINTE;}catch(e){}
  if(ok) return;
  h.classList.add("verrouille");
  async function empreinte(t){
    const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t));
    return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
  }
  document.addEventListener("DOMContentLoaded",()=>{
    const p=document.createElement("div");
    p.id="porte";
    p.innerHTML='<form><p class="porte-nom">Paul Trân Van Thinh</p><p class="porte-dates">1929 – 2026</p>'+
      '<label for="code-acces">Pour entrer, saisissez le code d\'accès</label>'+
      '<input id="code-acces" autocomplete="off" autocapitalize="characters" spellcheck="false">'+
      '<button type="submit">Entrer</button><p class="porte-erreur" role="alert"></p></form>';
    document.body.prepend(p);
    const champ=p.querySelector("input"), err=p.querySelector(".porte-erreur");
    champ.focus();
    p.querySelector("form").addEventListener("submit",async e=>{
      e.preventDefault();
      if(await empreinte(champ.value.trim().toUpperCase())===EMPREINTE){
        try{localStorage.setItem(CLE,EMPREINTE);}catch(e){}
        h.classList.remove("verrouille"); p.remove();
      } else { err.textContent="Ce code n'est pas le bon. Merci de réessayer."; champ.select(); }
    });
  });
})();
