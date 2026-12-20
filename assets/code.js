/* Code d'accès au site. Barrière de discrétion seulement : voir README. */
(function(){
  const EMPREINTE="33b601fd2b0ca21298a53ffd6ace53b954d809c066dc491a360fe782f861423f"; // SHA-256 du code, en majuscules
  const CLE="hommageAcces";
  const h=document.documentElement;
  // Le code n'est pas redemandé seulement quand on passe d'une page du site à une autre.
  // Toute arrivée depuis l'extérieur (lien, favori, adresse tapée, onglet rouvert) le redemande.
  const base=location.origin+location.pathname.replace(/[^/]*$/,"");
  const depuisLeSite=document.referrer && document.referrer.indexOf(base)===0;
  let ok=false; try{localStorage.removeItem(CLE); ok=depuisLeSite && sessionStorage.getItem(CLE)===EMPREINTE;}catch(e){}
  if(ok) return;
  let en=false; try{const q=new URLSearchParams(location.search).get("lang"); en=q?q==="en":localStorage.getItem("hommageLangue")==="en";}catch(e){}
  h.classList.add("verrouille");
  const st=document.createElement("style"); st.id="style-porte";
  st.textContent="html.verrouille,html.verrouille body{overflow:hidden!important;height:100%}html.verrouille body>*:not(#porte){display:none!important}#porte{position:fixed;inset:0;z-index:2147483647;background:#fafafa;display:flex;align-items:center;justify-content:center;padding:24px;box-sizing:border-box;font-family:'Source Sans 3','Helvetica Neue',Arial,sans-serif;color:#111}#porte form{max-width:320px;width:100%;text-align:center;background:#fff;border:1px solid #d6d6d6;border-radius:10px;padding:28px 24px;box-sizing:border-box;box-shadow:0 10px 30px rgba(0,0,0,.08)}#porte .porte-nom{font-family:'Cormorant Garamond',Georgia,serif;font-size:1.6rem;margin:0}#porte .porte-dates{font-family:'Cormorant Garamond',Georgia,serif;font-size:1.15rem;color:#3d3d3d;margin:.1em 0 1.1em}#porte label{display:block;font-size:1.05rem}#porte input{display:block;width:100%;box-sizing:border-box;text-align:center;font-size:1.4rem;letter-spacing:.2em;margin-top:10px;padding:10px;border:2px solid #8a8a8a;border-radius:6px}#porte button{display:block;width:100%;margin-top:12px;font-size:1.1rem;padding:12px;background:#111;color:#fff;border:0;border-radius:6px;cursor:pointer}#porte .porte-erreur{color:#a4161a;font-weight:600;margin:10px 0 0;font-size:.95rem}#porte .porte-erreur:empty{display:none}";
  document.head.appendChild(st);
  async function empreinte(t){
    const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t));
    return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
  }
  document.addEventListener("DOMContentLoaded",()=>{
    const p=document.createElement("div");
    p.id="porte";
    p.innerHTML='<form><p class="porte-nom">Paul Trân Van Thinh</p><p class="porte-dates">1929 – 2026</p>'+
      '<label for="code-acces">'+(en?"To enter, please type the access code":"Pour entrer, saisissez le code d\'accès")+'</label>'+
      '<input id="code-acces" autocomplete="off" autocapitalize="characters" spellcheck="false">'+
      '<button type="submit">'+(en?"Enter":"Entrer")+'</button><p class="porte-erreur" role="alert"></p></form>';
    document.body.prepend(p);
    const champ=p.querySelector("input"), err=p.querySelector(".porte-erreur");
    champ.focus();
    p.querySelector("form").addEventListener("submit",async e=>{
      e.preventDefault();
      if(await empreinte(champ.value.trim().toUpperCase())===EMPREINTE){
        try{sessionStorage.setItem(CLE,EMPREINTE);}catch(e){}
        h.classList.remove("verrouille"); p.remove(); st.remove();
      } else { err.textContent=en?"This code is not correct. Please try again.":"Ce code n'est pas le bon. Merci de réessayer."; champ.select(); }
    });
  });
})();
