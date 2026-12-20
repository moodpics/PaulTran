/* Logique du site : pas besoin de modifier ce fichier. */
function echapper(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function dateFr(d) {
  return d ? new Date(d).toLocaleDateString("fr-FR", {day:"numeric", month:"long", year:"numeric"}) : "";
}
function paragraphes(t) {
  return echapper(t).split(/\n+/).map(p => `<p>${p}</p>`).join("");
}

/* ---------- Galerie + visionneuse ---------- */
let photosVisionneuse = [], indexVisionneuse = 0;

function remplirGalerie(id, photos) {
  const zone = document.getElementById(id);
  if (!zone) return;
  if (!photos.length) { zone.innerHTML = ""; return; }
  zone.innerHTML = photos.map((p, i) => `
    <figure class="vignette" tabindex="0" data-galerie="${id}" data-index="${i}">
      ${p.document ? `<a class="doc-tuile" href="${echapper(p.document)}" target="_blank" rel="noopener">📄<span>Ouvrir le document</span></a>` : `<img src="${echapper(p.vignette || p.image)}" alt="${echapper(p.legende)}" loading="lazy">`}
      ${p.legende || p.annee ? `<figcaption>${echapper(p.legende)}${p.annee ? ` <span>${echapper(p.annee)}</span>` : ""}</figcaption>` : ""}
    </figure>`).join("");
  zone.querySelectorAll(".vignette").forEach(v => {
    if (photos[+v.dataset.index].document) return;
    const ouvrir = () => ouvrirVisionneuse(photos, +v.dataset.index);
    v.addEventListener("click", ouvrir);
    v.addEventListener("keydown", e => { if (e.key === "Enter") ouvrir(); });
  });
}

function ouvrirVisionneuse(photos, i) {
  photosVisionneuse = photos; indexVisionneuse = i;
  document.getElementById("visionneuse").hidden = false;
  afficherVisionneuse();
}
function afficherVisionneuse() {
  const v = document.getElementById("visionneuse"), p = photosVisionneuse[indexVisionneuse];
  v.querySelector("img").src = p.image;
  v.querySelector("img").alt = p.legende || "";
  v.querySelector("figcaption").textContent = [p.legende, p.annee, p.credit].filter(Boolean).join(" · ");
}
function brancherVisionneuse() {
  const v = document.getElementById("visionneuse");
  if (!v) return;
  const fermer = () => { v.hidden = true; };
  const aller = d => { indexVisionneuse = (indexVisionneuse + d + photosVisionneuse.length) % photosVisionneuse.length; afficherVisionneuse(); };
  v.querySelector(".fermer").onclick = fermer;
  v.querySelector(".prec").onclick = () => aller(-1);
  v.querySelector(".suiv").onclick = () => aller(1);
  v.addEventListener("click", e => { if (e.target === v) fermer(); });
  document.addEventListener("keydown", e => {
    if (v.hidden) return;
    if (e.key === "Escape") fermer();
    if (e.key === "ArrowLeft") aller(-1);
    if (e.key === "ArrowRight") aller(1);
  });
}

/* ---------- Messages en post-it ---------- */
function signature(m) {
  return [m.prenom, m.nom].filter(Boolean).map(echapper).join(" ");
}
function rencontre(m) {
  if (!m.rencontre_date && !m.rencontre_lieu) return "";
  return "Rencontré " + [m.rencontre_date ? "en " + echapper(m.rencontre_date) : "", m.rencontre_lieu ? "à " + echapper(m.rencontre_lieu) : ""].filter(Boolean).join(" ");
}
function contenuPostit(m) {
  return `${m.image ? `<img class="postit-photo" src="${echapper(m.image)}" alt="">` : ""}
    <div class="postit-texte">${paragraphes(m.texte || "")}</div>
    <div class="postit-pied"><strong>${signature(m)}</strong>${rencontre(m) ? `<span>${rencontre(m)}</span>` : ""}<span class="postit-date">${dateFr(m.date)}</span></div>`;
}
function afficherPostits() {
  const zone = document.getElementById("postits");
  if (!zone || typeof MESSAGES === "undefined") return;
  if (!MESSAGES.length) { zone.innerHTML = "<p><em>Les premiers mots arriveront bientôt.</em></p>"; return; }
  zone.innerHTML = MESSAGES.map((m, i) => `<article class="postit" tabindex="0" role="button" aria-label="Lire le message de ${signature(m)}" data-i="${i}">${contenuPostit(m)}</article>`).join("");
  const grand = document.getElementById("postit-grand"), voile = document.getElementById("voile-postit");
  let dernier = null;
  const fermer = () => { grand.hidden = true; voile.hidden = true; document.body.style.overflow = ""; if (dernier) dernier.focus(); };
  const ouvrir = el => {
    dernier = el;
    grand.innerHTML = `<button class="fermer-feuille" type="button">✕ Fermer</button>` + contenuPostit(MESSAGES[+el.dataset.i]);
    grand.hidden = false; voile.hidden = false; document.body.style.overflow = "hidden";
    grand.querySelector("button").onclick = fermer; grand.querySelector("button").focus();
  };
  zone.querySelectorAll(".postit").forEach(el => {
    el.addEventListener("click", () => ouvrir(el));
    el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ouvrir(el); } });
  });
  voile.addEventListener("click", fermer);
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !grand.hidden) fermer(); });
}

/* ---------- Formulaires (livre d'or, souvenirs) ---------- */
async function envoyerFichier(fichier) {
  const fd = new FormData();
  fd.append("file", fichier);
  fd.append("upload_preset", CONFIG.cloudinaryPreset);
  fd.append("folder", "hommage-a-moderer");
  const rep = await fetch(`https://api.cloudinary.com/v1_1/${CONFIG.cloudinaryCompte}/auto/upload`, { method: "POST", body: fd });
  if (!rep.ok) throw new Error("fichier");
  return (await rep.json()).secure_url;
}

function brancherFormulaires() {
  document.querySelectorAll("form.form-envoi").forEach(form => {
    const retour = form.querySelector(".message-form");
    const champFichier = form.querySelector('input[type="file"]');
    const apercu = form.querySelector(".apercu");
    if (champFichier && (!CONFIG.cloudinaryCompte || !CONFIG.cloudinaryPreset)) {
      // Envoi de fichiers pas encore activé : on masque le champ, le message devient obligatoire
      const lab = form.querySelector(`label[for="${champFichier.id}"]`);
      if (lab) lab.style.display = "none";
      champFichier.style.display = "none"; champFichier.disabled = true;
      if (apercu) apercu.hidden = true;
      const aide = form.querySelector('label[for="message"] .aide');
      if (aide) aide.style.display = "none";
    }
    if (champFichier) champFichier.addEventListener("change", () => {
      const f = champFichier.files[0];
      retour.textContent = "";
      if (f && f.size > CONFIG.tailleMaxMo * 1024 * 1024) {
        retour.textContent = `Ce fichier dépasse ${CONFIG.tailleMaxMo} Mo. Merci d'en choisir un plus léger.`;
        champFichier.value = ""; apercu.hidden = true; return;
      }
      if (f && f.type.startsWith("image/")) { apercu.src = URL.createObjectURL(f); apercu.hidden = false; }
      else apercu.hidden = true;
    });
    form.addEventListener("submit", async e => {
      e.preventDefault();
      const avecFichier = champFichier && champFichier.files[0];
      const inactif = !CONFIG.adresseFormulaire || (avecFichier && (!CONFIG.cloudinaryCompte || !CONFIG.cloudinaryPreset));
      if (inactif) { retour.textContent = "L'envoi n'est pas encore activé. Merci de revenir un peu plus tard."; return; }
      const msg = form.querySelector("textarea");
      if (champFichier && msg && !msg.value.trim() && !champFichier.files[0]) {
        retour.textContent = "Écrivez un message ou choisissez un fichier à envoyer."; msg.focus(); return;
      }
      const bouton = form.querySelector('button[type="submit"]');
      bouton.disabled = true;
      try {
        const donnees = new FormData(form);
        donnees.delete("fichier");
        donnees.append("type", form.dataset.type);
        const f = champFichier && champFichier.files[0];
        if (f) { retour.textContent = "Envoi du fichier…"; donnees.append("fichier_joint", await envoyerFichier(f)); }
        retour.textContent = "Envoi…";
        const rep = await fetch(CONFIG.adresseFormulaire, { method: "POST", body: donnees, headers: { "Accept": "application/json" } });
        if (!rep.ok) throw new Error(rep.status);
        form.reset(); if (apercu) apercu.hidden = true;
        retour.textContent = "Merci. Votre envoi est bien parvenu à la famille, qui le publiera après l'avoir vu.";
      } catch (err) {
        retour.textContent = "L'envoi n'a pas abouti. Merci de réessayer dans quelques instants.";
      } finally { bouton.disabled = false; }
    });
  });
}

remplirGalerie("galerie-famille", GALERIE_FAMILLE);
remplirGalerie("galerie-proches", GALERIE_PROCHES);
brancherVisionneuse();
afficherPostits();
brancherFormulaires();
