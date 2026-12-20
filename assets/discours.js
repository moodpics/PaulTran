/* Discours : aperçu « feuille » ; un clic l'ouvre en grand, Échap ou ✕ la referme. */
(function(){
  const voile=document.getElementById("voile");
  let ouvert=null;
  function ouvrir(f){
    if(ouvert) return;
    ouvert=f; f.classList.add("ouverte"); f.setAttribute("aria-expanded","true");
    voile.hidden=false; document.body.style.overflow="hidden"; f.scrollTop=0;
    const b=document.createElement("button"); b.className="fermer-feuille"; b.type="button";
    const en=document.documentElement.classList.contains("en");
    b.setAttribute("aria-label",en?"Close":"Fermer"); b.textContent=en?"✕ Close":"✕ Fermer";
    b.addEventListener("click",e=>{e.stopPropagation();fermer();});
    f.prepend(b); b.focus();
  }
  function fermer(){
    if(!ouvert) return;
    const f=ouvert; ouvert=null;
    f.classList.remove("ouverte"); f.setAttribute("aria-expanded","false");
    f.querySelector(".fermer-feuille")?.remove();
    voile.hidden=true; document.body.style.overflow=""; f.scrollTop=0;
    f.focus({preventScroll:true}); const r=f.getBoundingClientRect(); if(r.top<0||r.top>innerHeight*.6) f.scrollIntoView({block:"start",behavior:"smooth"});
  }
  document.querySelectorAll(".feuille").forEach(f=>{
    f.addEventListener("click",()=>ouvrir(f));
    f.addEventListener("keydown",e=>{ if((e.key==="Enter"||e.key===" ")&&!ouvert){e.preventDefault();ouvrir(f);} });
  });
  voile.addEventListener("click",fermer);
  document.addEventListener("keydown",e=>{ if(e.key==="Escape") fermer(); });
})();
