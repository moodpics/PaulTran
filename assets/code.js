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
  st.textContent=`html.verrouille,html.verrouille body{overflow:hidden!important;height:100%}html.verrouille body>*:not(#porte){display:none!important}
#porte{position:fixed;inset:0;z-index:2147483647;background:#f2f1ed;display:flex;align-items:center;justify-content:center;padding:24px 24px 16vh;box-sizing:border-box;overflow:auto;font-family:'EB Garamond',Georgia,serif;font-weight:400;color:#111;text-align:center}
#porte form{width:auto;max-width:none;margin:0;padding:0;border:0;border-radius:0;background:none;box-shadow:none}
#porte .porte-nom{white-space:nowrap;font-size:clamp(28px,9vw,56px);line-height:1.15;margin:0}
#porte .porte-dates{font-size:clamp(21px,5.4vw,28px);line-height:1.3;color:#3d3d3d;margin:.3em 0 1.5em}
#porte input{display:block;width:260px;max-width:100%;box-sizing:border-box;margin:0 auto;padding:10px 12px;border:1px solid #cfccc3;border-radius:30px;background:#fff;box-shadow:0 2px 14px rgba(60,55,40,.09);transition:border-color .3s,box-shadow .3s;color:#111;font:inherit;font-size:22px;text-align:center}
#porte input::placeholder{color:#5c5c5c;opacity:1}
#porte input:focus{outline:none;border-color:#aaa69a;box-shadow:0 0 0 4px rgba(120,112,90,.13),0 2px 14px rgba(60,55,40,.09)}
#porte .porte-erreur{min-height:1.4em;margin:12px 0 0;font-size:19px;line-height:1.4;color:#a4161a}`;
  document.head.appendChild(st);
  async function empreinte(t){
    const b=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(t));
    return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,"0")).join("");
  }
  document.addEventListener("DOMContentLoaded",()=>{
    const p=document.createElement("div");
    p.id="porte";
    // Le nom, les dates, le mot de passe, rien d'autre (Seb, 29/12). Pas de bouton : la page s'ouvre dès que le code est bon.
    const mot=en?"Password":"Mot de passe";
    p.innerHTML='<form><p class="porte-nom">Paul Trân Van Thinh</p><p class="porte-dates">5.02.1929 – 14.12.2026</p>'+
      '<input id="code-acces" aria-label="'+mot+'" placeholder="'+mot+'" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go">'+
      '<p class="porte-erreur" role="alert"></p></form>';
    document.body.prepend(p);
    const champ=p.querySelector("input"), err=p.querySelector(".porte-erreur");
    champ.focus();
    async function essayer(){
      if(await empreinte(champ.value.trim().toUpperCase())!==EMPREINTE) return false;
      if(p.isConnected){
        try{sessionStorage.setItem(CLE,EMPREINTE);}catch(e){}
        champ.blur(); h.classList.remove("verrouille"); p.remove(); st.remove();
      }
      return true;
    }
    champ.addEventListener("input",()=>{ err.textContent=""; essayer(); });
    p.querySelector("form").addEventListener("submit",async e=>{
      e.preventDefault();
      if(champ.value.trim() && !await essayer()){ err.textContent=en?"This is not the right password.":"Ce n'est pas le bon mot de passe."; champ.select(); }
    });
  });
})();
