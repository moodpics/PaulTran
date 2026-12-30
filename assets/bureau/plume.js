/* Écrire un mot sans quitter le bureau : une feuille se soulève de la page blanche du livre d'or, on la remplit,
   et elle retourne dans le livre une fois envoyée. L'envoi lui-même est commun au site classique (assets/envoi.js). */
const $ = id => document.getElementById(id);
const plume = $("plume"), feuille = $("feuille"), form = $("mot"), message = form.elements.message, retour = $("plume-retour"), envoyer = $("plume-envoyer"), choix = $("plume-fichier"), apercus = $("plume-photos");
const doux = matchMedia("(prefers-reduced-motion: reduce)"), MAX = 10, BROUILLON = "hommageBrouillon";
let page = null, rappels = {}, envoi = false, avant = null, fichiers = [];

export const plumeOuverte = () => !plume.hidden;
/* rect : où est la page blanche à l'écran ; envoye(mot) : le mot est publié ; ferme() : la feuille est rangée */
export function ouvrirPlume(rect, r = {}) {
  if (plumeOuverte()) return; page = rect; rappels = r; avant = document.activeElement; if (!envoi) dire("");
  plume.hidden = false; document.body.classList.add("plume"); feuille.scrollTop = 0; ajuster(); mouvement(false);
  /* Sur un écran tactile, le clavier cacherait la feuille avant qu'on l'ait vue : on laisse toucher la ligne */
  (matchMedia("(pointer: coarse)").matches ? feuille : message).focus({ preventScroll: true });
}
export async function fermerPlume() {
  if (!plumeOuverte() || envoi || plume.classList.contains("part")) return;
  plume.classList.add("part"); await mouvement(true); plume.classList.remove("part"); plume.hidden = true; document.body.classList.remove("plume"); avant?.focus?.({ preventScroll: true }); rappels.ferme?.();
}
/* La feuille part de la page du livre et y retourne */
function mouvement(retour) {
  if (doux.matches || !page) return; const f = feuille.getBoundingClientRect(), k = page.width / f.width, x = page.left + page.width / 2 - f.left - f.width / 2, y = page.top + page.height / 2 - f.top - f.height / 2;
  const loin = { transform: `translate(${x}px, ${y}px) scale(${k}, ${page.height / f.height})`, opacity: 0 }, pres = { transform: "none", opacity: 1 }, o = { duration: retour ? 620 : 760, easing: "cubic-bezier(.45, .05, .25, 1)", fill: retour ? "forwards" : "none" };
  const voile = [{ backgroundColor: "rgba(35, 34, 34, 0)" }, { backgroundColor: getComputedStyle(plume).backgroundColor }]; plume.animate(retour ? voile.reverse() : voile, o);
  const a = feuille.animate(retour ? [pres, { opacity: 1, offset: .5 }, loin] : [loin, { opacity: 1, offset: .45 }, pres], o);
  return a.finished.catch(() => {}).then(() => { if (retour) for (const q of [...feuille.getAnimations(), ...plume.getAnimations()]) q.cancel(); });
}
/* Le clavier du téléphone couvre le bas de l'écran : la feuille tient dans ce qui reste */
function ajuster() { const v = window.visualViewport; if (!v || !plumeOuverte() || v.scale > 1.05) return; plume.style.top = v.offsetTop + "px"; plume.style.height = v.height + "px"; }
window.visualViewport?.addEventListener("resize", ajuster); window.visualViewport?.addEventListener("scroll", ajuster);

const dire = (t, erreur) => { retour.textContent = t; retour.classList.toggle("erreur", !!erreur); if (t) retour.scrollIntoView({ block: "nearest" }); };
const grandir = () => { const y = feuille.scrollTop; message.style.height = "auto"; message.style.height = message.scrollHeight + "px"; feuille.scrollTop = y; };

/* Ce qu'on a commencé reste là si l'on referme la feuille, ou si la page se recharge (sauf les photos) */
const garder = () => { try { sessionStorage.setItem(BROUILLON, JSON.stringify([...new FormData(form)].filter(([n, v]) => typeof v === "string" && v))); } catch {} };
try { for (const [n, v] of JSON.parse(sessionStorage.getItem(BROUILLON) || "[]")) if (form.elements[n]) form.elements[n].value = v; } catch {}
form.addEventListener("input", e => { e.target.closest("label")?.classList.remove("manque"); if (e.target === message) grandir(); garder(); });

/* Les photos : on peut en ajouter en plusieurs fois, et en retirer */
function montrerPhotos() {
  for (const i of apercus.querySelectorAll("img")) URL.revokeObjectURL(i.src);
  apercus.hidden = !fichiers.length;
  apercus.replaceChildren(...fichiers.map((f, i) => {
    const b = document.createElement("button"); b.type = "button"; b.setAttribute("aria-label", tr(`Retirer ${f.name}`, `Remove ${f.name}`));
    if (f.type.startsWith("image/") && !/hei[cf]/i.test(f.type)) b.append(Object.assign(new Image(), { src: URL.createObjectURL(f), alt: "" })); else b.append(Object.assign(document.createElement("span"), { textContent: f.name }));
    b.append(Object.assign(document.createElement("i"), { textContent: "✕" })); b.onclick = () => { if (envoi) return; fichiers.splice(i, 1); montrerPhotos(); }; return b;
  }));
}
$("plume-ajouter").onclick = () => choix.click();
choix.onchange = () => {
  dire(""); for (const f of choix.files) {
    if (f.size > CONFIG.tailleMaxMo * 1024 * 1024) dire(tr(`« ${f.name} » dépasse ${CONFIG.tailleMaxMo} Mo. Merci d'en choisir un plus léger.`, `“${f.name}” is larger than ${CONFIG.tailleMaxMo} MB. Please choose a smaller one.`), true);
    else if (fichiers.length >= MAX) dire(tr(`${MAX} fichiers maximum par envoi.`, `${MAX} files at most per message.`), true);
    else if (!fichiers.some(g => g.name === f.name && g.size === f.size && g.lastModified === f.lastModified)) fichiers.push(f);
  }
  choix.value = ""; montrerPhotos();
};

form.addEventListener("submit", async e => {
  e.preventDefault(); if (envoi) return;
  for (const [n, t] of [["message", tr("Écrivez un message ou ajoutez une photo.", "Write a message or add a photo.")], ["prenom", tr("Il manque votre prénom.", "Your first name is missing.")], ["nom", tr("Il manque votre nom.", "Your surname is missing.")]])
    if (!form.elements[n].value.trim() && !(n === "message" && fichiers.length)) { dire(t, true); form.elements[n].closest("label")?.classList.add("manque"); form.elements[n].focus(); return; }
  if (!form.reportValidity()) return;
  const donnees = new FormData(form); donnees.append("type", "mot-souvenir"); envoi = true; plume.classList.add("envoi"); form.inert = true; $("plume-fermer").disabled = true;
  let mot = null;
  try { const adresses = await envoyerFichiers(fichiers, donnees, dire); dire(tr("Envoi…", "Sending…")); mot = await publierMot(donnees, adresses); }
  catch { dire(tr("L'envoi n'a pas abouti. Votre mot est toujours là : réessayez dans quelques instants.", "Sending failed. Your message is still here: please try again in a few moments."), true); }
  envoi = false; plume.classList.remove("envoi"); form.inert = false; $("plume-fermer").disabled = false;
  if (!mot) { envoyer.focus({ preventScroll: true }); return; }
  form.reset(); fichiers = []; montrerPhotos(); message.style.height = ""; try { sessionStorage.removeItem(BROUILLON); } catch {}
  dire(""); rappels.envoye?.(mot); fermerPlume();
});
$("plume-fermer").onclick = fermerPlume; plume.addEventListener("click", e => { if (e.target === plume) fermerPlume(); });
/* Le clavier reste à la feuille tant qu'elle est ouverte : la pièce, derrière, ne bouge pas */
plume.addEventListener("keydown", e => {
  if (e.key === "Escape") fermerPlume();
  else if (e.key === "Tab") { const f = [...plume.querySelectorAll("button, input:not([type=file]):not([name=_gotcha]), textarea")].filter(q => !q.disabled && q.offsetParent), k = f.indexOf(document.activeElement); if (e.shiftKey ? k <= 0 : k === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0]?.focus(); } }
  e.stopPropagation();
});
new ResizeObserver(() => { if (plumeOuverte()) grandir(); }).observe(feuille);
