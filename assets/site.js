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
  if (!photos.length) { zone.innerHTML = id === "galerie-proches" ? "<p><em>Aucun souvenir partagé pour le moment.</em></p>" : ""; return; }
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

/* ---------- Témoignages et livre d'or ---------- */
function afficherTemoignages() {
  const zone = document.getElementById("liste-temoignages");
  if (!zone) return;
  zone.innerHTML = !TEMOIGNAGES.length ? "" : TEMOIGNAGES.map(t => `
    <article class="temoignage">
      ${t.image ? `<img class="photo-temoignage" src="${echapper(t.image)}" alt="Photo partagée par ${echapper(t.nom)}" loading="lazy">` : ""}
      <div>
        ${paragraphes(t.texte)}
        ${t.document ? `<p><a class="document" href="${echapper(t.document)}" target="_blank" rel="noopener">Voir le document joint</a></p>` : ""}
        <p class="signature">${[echapper(t.nom), echapper(t.lien), dateFr(t.date)].filter(Boolean).join(" · ")}</p>
      </div>
    </article>`).join("");

  const livre = document.getElementById("liste-livre-or");
  livre.innerHTML = LIVRE_OR.length ? LIVRE_OR.map(m => `
    <div class="mot"><p>« ${echapper(m.texte)} »</p><p class="signature">${echapper(m.nom)}${m.date ? " · " + dateFr(m.date) : ""}</p></div>`).join("")
    : (TEMOIGNAGES.length ? "" : "<p><em>Le livre d'or attend ses premiers mots.</em></p>");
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
      const inactif = !CONFIG.adresseFormulaire || (champFichier && (!CONFIG.cloudinaryCompte || !CONFIG.cloudinaryPreset));
      if (inactif) { retour.textContent = "L'envoi n'est pas encore activé. Merci de revenir un peu plus tard."; return; }
      const bouton = form.querySelector("button");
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
afficherTemoignages();
brancherFormulaires();
