/* Bouton « Agrandir le texte » : le choix est mémorisé sur l'appareil du visiteur. */
(function(){
  const b=document.getElementById("taille-texte"), h=document.documentElement;
  const appliquer=g=>{h.classList.toggle("grand",g);b.setAttribute("aria-pressed",g);b.textContent=g?"A− Texte normal":"A+ Agrandir le texte";};
  let g=false; try{g=localStorage.getItem("texteGrand")==="1";}catch(e){}
  appliquer(g);
  b.addEventListener("click",()=>{g=!g;appliquer(g);try{localStorage.setItem("texteGrand",g?"1":"0");}catch(e){}});
})();
