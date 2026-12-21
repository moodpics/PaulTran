/* Logique du site : pas besoin de modifier ce fichier. */
function echapper(s) {
  return String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function dateFr(d) {
  return d ? new Date(d).toLocaleDateString(EN ? "en-GB" : "fr-FR", {day:"numeric", month:"long", year:"numeric"}) : "";
}
function paragraphes(t) {
  return echapper(t).split(/\n+/).map(p => `<p>${p}</p>`).join("");
}

/* ---------- Version anglaise : on remplace les textes du contenu par leur traduction ---------- */
if (EN) {
  if (typeof GALERIE_FAMILLE !== "undefined") GALERIE_FAMILLE.forEach(p => { if (p.legende_en) p.legende = p.legende_en; });
  if (typeof CHAPITRES !== "undefined") CHAPITRES.forEach(c => {
    c.titre = tr(c.titre, c.titre_en); c.lieux = tr(c.lieux, c.lieux_en);
    (c.archives || []).forEach(a => { a.titre = tr(a.titre, a.titre_en); a.source = tr(a.source, a.source_en); a.date = dateTr(a.date); });
  });
}

/* ---------- Galerie + visionneuse ---------- */
let photosVisionneuse = [], indexVisionneuse = 0;

function remplirGalerie(id, photos) {
  const zone = document.getElementById(id);
  if (!zone) return;
  if (!photos.length) { zone.innerHTML = ""; return; }
  zone.innerHTML = photos.map((p, i) => `
    <figure class="vignette" tabindex="0" data-galerie="${id}" data-index="${i}">
      ${p.document ? `<a class="doc-tuile" href="${echapper(p.document)}" target="_blank" rel="noopener">📄<span>${tr("Ouvrir le document", "Open the document")}</span></a>` : `<img src="${echapper(p.vignette || p.image)}" alt="${echapper(p.legende)}" loading="lazy">`}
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
  v.classList.toggle("mode-lecture", !!p.lecture);
  v.classList.toggle("une-seule", photosVisionneuse.length < 2);
  v.querySelector("figure").scrollTop = 0;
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
  // « Rencontre avec Thinh en 1985 à Genève », « … le 3 mai 1985 … », sinon le texte tel quel (« vers 1985 »)
  const d = (m.rencontre_date || "").trim().replace(/^(en|le|in|on) /i, "");
  const quand = !d ? "" : /^\d{4}$/.test(d) ? tr("en ", "in ") + echapper(d)
    : /^\d{1,2}(er)?[\s\/.-]/.test(d) ? tr("le ", "on ") + echapper(d) : echapper(d);
  return tr("Rencontre avec Thinh ", "Met Thinh ") + [quand, m.rencontre_lieu ? tr("à ", "in ") + echapper(m.rencontre_lieu) : ""].filter(Boolean).join(" ");
}
function contenuPostit(m) {
  // « image » peut contenir plusieurs adresses séparées par des espaces (plusieurs fichiers envoyés)
  const imgs = (m.image || "").split(/\s+/).filter(Boolean);
  const photos = imgs.length ? `<div class="postit-photos" data-nb="${imgs.length}">${imgs.map(u => {
      const pdf = lienPdf(u);
      return `<figure class="postit-fig"><img class="postit-photo" src="${echapper(u)}" alt="">${pdf ? `<a class="postit-doc" href="${echapper(pdf)}" target="_blank" rel="noopener">${tr("Ouvrir le document (PDF)", "Open the document (PDF)")}</a>` : ""}</figure>`;
    }).join("")}${imgs.length > 1 ? `<span class="postit-plus">+${imgs.length - 1}</span>` : ""}</div>` : "";
  return `${photos}
    <div class="postit-texte">${paragraphes(m.texte || "")}</div>
    <div class="postit-pied"><strong>${signature(m)}</strong>${m.lien ? `<span>${echapper(m.lien)}</span>` : ""}${rencontre(m) ? `<span>${rencontre(m)}</span>` : ""}<span class="postit-date">${dateFr(m.date)}</span></div>`;
}
/* Messages en ligne (Firestore, API REST) */
const FIRESTORE = () => `https://firestore.googleapis.com/v1/projects/${CONFIG.firebaseProjet}/databases/(default)/documents/messages`;
const firebaseActif = () => !!(CONFIG.firebaseCle && CONFIG.firebaseProjet);
async function lireMessagesEnLigne() {
  if (!firebaseActif()) return [];
  const liste = [];
  let jeton = "";
  do {
    const rep = await fetch(`${FIRESTORE()}?key=${CONFIG.firebaseCle}&pageSize=300${jeton ? "&pageToken=" + encodeURIComponent(jeton) : ""}`, { cache: "no-store" });
    if (!rep.ok) throw new Error(rep.status);
    const json = await rep.json();
    (json.documents || []).forEach(d => {
      const m = { cree: d.createTime };
      for (const [k, v] of Object.entries(d.fields || {})) m[k] = v.stringValue || "";
      liste.push(m);
    });
    jeton = json.nextPageToken || "";
  } while (jeton);
  return liste;
}
async function ecrireMessageEnLigne(m) {
  const fields = {};
  const toujours = ["prenom", "nom", "texte", "date"];
  for (const [k, v] of Object.entries(m)) if (v || toujours.includes(k)) fields[k] = { stringValue: v || "" };
  const poster = f => fetch(`${FIRESTORE()}?key=${CONFIG.firebaseCle}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fields: f }) });
  let rep = await poster(fields);
  if (rep.status === 403 && fields.image && /\s/.test(fields.image.stringValue)) {
    // Règles Firestore qui n'acceptent qu'une adresse : on garde la première (toutes partent par e-mail)
    fields.image = { stringValue: fields.image.stringValue.split(/\s+/)[0] };
    rep = await poster(fields);
  }
  if (rep.status === 403 && fields.lien) {
    // Règles Firestore pas encore à jour pour le champ « lien » : on l'ajoute au texte
    const f2 = { ...fields }; delete f2.lien;
    f2.texte = { stringValue: `(${m.lien})\n${m.texte || ""}`.trim() };
    rep = await poster(f2);
  }
  if (!rep.ok) throw new Error(rep.status);
}
let MESSAGES_AFFICHES = [];
async function afficherPostits() {
  const zone = document.getElementById("postits");
  if (!zone || typeof MESSAGES === "undefined") return;
  let enLigne = [], echec = false;
  for (let essai = 0; essai < 3; essai++) {
    try { enLigne = await lireMessagesEnLigne(); echec = false; break; }
    catch (e) { echec = true; await new Promise(r => setTimeout(r, 800 * (essai + 1))); }
  }
  if (echec && !MESSAGES.length) { zone.innerHTML = `<p><em>${tr("Les messages n'ont pas pu être chargés. Rechargez la page dans un instant.", "The messages could not be loaded. Please reload the page in a moment.")}</em></p>`; return; }
  TOUS_MESSAGES = [...enLigne, ...MESSAGES];
  if (!TOUS_MESSAGES.length) { zone.innerHTML = `<p><em>${tr("Les premiers mots arriveront bientôt.", "The first messages will arrive soon.")}</em></p>`; return; }
  const barreTri = document.querySelector(".tri-postits");
  if (barreTri && !barreTri.dataset.branche) {
    barreTri.dataset.branche = "1";
    try { const t = localStorage.getItem("hommageTri"); if (t && TRIS[t]) TRI_ACTUEL = t; } catch (e) {}
    const menu = barreTri.querySelector(".tri-menu"), ouvreMenu = barreTri.querySelector(".tri-ouvrir");
    const basculer = ouvrir => { if (!menu || !ouvreMenu) return; menu.hidden = !ouvrir; ouvreMenu.setAttribute("aria-expanded", String(ouvrir)); };
    if (ouvreMenu) ouvreMenu.addEventListener("click", e => { e.stopPropagation(); basculer(menu.hidden); });
    document.addEventListener("click", e => { if (menu && !menu.hidden && !barreTri.contains(e.target)) basculer(false); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") basculer(false); });
    barreTri.addEventListener("click", e => {
      const b = e.target.closest("button[data-tri]"); if (!b) return;
      TRI_ACTUEL = b.dataset.tri;
      try { localStorage.setItem("hommageTri", TRI_ACTUEL); } catch (e) {}
      basculer(false);
      rendrePostits();
    });
  }
  rendrePostits();
}
/* Ordre d'affichage des post-its (liens discrets « Classer : … ») ; « liste des noms » = colonne de noms cliquables */
let TOUS_MESSAGES = [], TRI_ACTUEL = "arrivee";
const quandEnvoye = m => m.cree || m.date || "";
const anneeRencontre = m => { const a = (m.rencontre_date || "").match(/\d{4}/); return a ? +a[0] : null; };
const comparerTexte = (x, y) => (x || "").localeCompare(y || "", "fr", { sensitivity: "base" });
const TRIS = {
  arrivee: (a, b) => quandEnvoye(a).localeCompare(quandEnvoye(b)),
  recents: (a, b) => quandEnvoye(b).localeCompare(quandEnvoye(a)),
  nom: (a, b) => comparerTexte(a.nom, b.nom) || comparerTexte(a.prenom, b.prenom),
  rencontre: (a, b) => { const x = anneeRencontre(a), y = anneeRencontre(b); return x === null ? (y === null ? 0 : 1) : y === null ? -1 : x - y; },
  lieu: (a, b) => (!a.rencontre_lieu) - (!b.rencontre_lieu) || comparerTexte(a.rencontre_lieu, b.rencontre_lieu)
};
function ouvrirPostit(i, depuis) {
  const grand = document.getElementById("postit-grand"), voile = document.getElementById("voile-postit");
  const fermer = () => { grand.hidden = true; voile.hidden = true; document.body.style.overflow = ""; if (depuis) depuis.focus(); };
  grand.innerHTML = `<button class="fermer-feuille" type="button">${tr("✕ Fermer", "✕ Close")}</button>` + contenuPostit(MESSAGES_AFFICHES[i]);
  grand.hidden = false; voile.hidden = false; document.body.style.overflow = "hidden";
  grand.querySelector("button").onclick = fermer; grand.querySelector("button").focus();
  voile.onclick = fermer;
  grand.onkeydown = e => { if (e.key === "Escape") fermer(); };
}
function rendrePostits() {
  const zone = document.getElementById("postits");
  const cle = TRIS[TRI_ACTUEL] ? TRI_ACTUEL : "arrivee";
  MESSAGES_AFFICHES = [...TOUS_MESSAGES].sort((a, b) => TRIS[cle](a, b) || TRIS.arrivee(a, b));
  const nb = document.getElementById("nb-postits");
  if (nb) nb.textContent = MESSAGES_AFFICHES.length > 1 ? `${MESSAGES_AFFICHES.length} messages` : "";
  const barre = document.querySelector(".tri-postits");
  if (barre) {
    barre.hidden = MESSAGES_AFFICHES.length < 2;
    barre.querySelectorAll("button[data-tri]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.tri === cle)));
  }
  if (cle === "nom") {
    // Liste des noms : une colonne de noms, un clic ouvre le message
    zone.className = "liste-noms";
    zone.innerHTML = `<ul>${MESSAGES_AFFICHES.map((m, i) => `<li><button type="button" data-i="${i}"><span class="ln-nom">${[echapper(m.nom).toUpperCase(), echapper(m.prenom)].filter(Boolean).join(" ")}</span>${m.lien ? `<span class="ln-lien">${echapper(m.lien)}</span>` : ""}</button></li>`).join("")}</ul>`;
    zone.querySelectorAll("button[data-i]").forEach(b => b.addEventListener("click", () => ouvrirPostit(+b.dataset.i, b)));
    return;
  }
  zone.className = "postits";
  zone.innerHTML = MESSAGES_AFFICHES.map((m, i) => `<article class="postit" tabindex="0" role="button" aria-label="${tr("Lire le message de ", "Read the message from ")}${signature(m)}" data-i="${i}">${contenuPostit(m)}</article>`).join("");
  zone.querySelectorAll(".postit").forEach(el => {
    el.addEventListener("click", () => ouvrirPostit(+el.dataset.i, el));
    el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ouvrirPostit(+el.dataset.i, el); } });
  });
}

/* ---------- Formulaires (livre d'or, souvenirs) ---------- */
async function envoyerFichier(fichier) {
  const fd = new FormData();
  fd.append("file", fichier);
  fd.append("upload_preset", CONFIG.cloudinaryPreset);
  fd.append("folder", "hommage-a-moderer");
  const rep = await fetch(`https://api.cloudinary.com/v1_1/${CONFIG.cloudinaryCompte}/auto/upload`, { method: "POST", body: fd });
  if (!rep.ok) throw new Error("fichier");
  const r = await rep.json();
  // Version affichable sur le site : photo allégée (HEIC converti), ou 1re page d'un PDF en image
  const pdf = r.format === "pdf";
  const affichage = r.secure_url.replace("/upload/", pdf ? "/upload/pg_1,f_jpg,q_auto,w_1400/" : "/upload/f_jpg,q_auto,w_1600/")
    .replace(/\.[a-z0-9]+$/i, ".jpg");
  return { original: r.secure_url, affichage };
}
/* Lien vers le PDF d'origine quand la photo affichée est la 1re page d'un PDF */
const lienPdf = url => /\/upload\/pg_1,f_jpg[^/]*\//.test(url || "") ? url.replace(/\/upload\/pg_1,f_jpg[^/]*\//, "/upload/").replace(/\.jpg$/i, ".pdf") : "";

function brancherFormulaires() {
  document.querySelectorAll("form.form-envoi").forEach(form => {
    const retour = form.querySelector(".message-form");
    const champFichier = form.querySelector('input[type="file"]');
    const apercu = form.querySelector(".apercus");
    const MAX_FICHIERS = 10;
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
      const fs = [...champFichier.files];
      retour.textContent = ""; apercu.innerHTML = ""; apercu.hidden = true;
      if (fs.length > MAX_FICHIERS) {
        retour.textContent = tr(`${MAX_FICHIERS} fichiers maximum par envoi.`, `${MAX_FICHIERS} files at most per message.`);
        champFichier.value = ""; return;
      }
      const lourd = fs.find(f => f.size > CONFIG.tailleMaxMo * 1024 * 1024);
      if (lourd) {
        retour.textContent = tr(`« ${lourd.name} » dépasse ${CONFIG.tailleMaxMo} Mo. Merci d'en choisir un plus léger.`, `“${lourd.name}” is larger than ${CONFIG.tailleMaxMo} MB. Please choose a smaller one.`);
        champFichier.value = ""; return;
      }
      fs.forEach(f => {
        const el = f.type.startsWith("image/") && !/hei[cf]/i.test(f.type) ? Object.assign(document.createElement("img"), { src: URL.createObjectURL(f), alt: "" })
          : Object.assign(document.createElement("span"), { className: "apercu-nom", textContent: f.name });
        apercu.appendChild(el);
      });
      apercu.hidden = !fs.length;
    });
    form.addEventListener("submit", async e => {
      e.preventDefault();
      const fichiers = champFichier ? [...champFichier.files] : [];
      const avecFichier = fichiers.length > 0;
      const inactif = (!CONFIG.adresseFormulaire && !firebaseActif()) || (avecFichier && (!CONFIG.cloudinaryCompte || !CONFIG.cloudinaryPreset));
      if (inactif) { retour.textContent = tr("L'envoi n'est pas encore activé. Merci de revenir un peu plus tard.", "Sending is not available yet. Please come back a little later."); return; }
      const msg = form.querySelector("textarea");
      if (champFichier && msg && !msg.value.trim() && !avecFichier) {
        retour.textContent = tr("Écrivez un message ou choisissez un fichier à envoyer.", "Write a message or choose a file to send."); msg.focus(); return;
      }
      const bouton = form.querySelector('button[type="submit"]');
      bouton.disabled = true;
      try {
        const donnees = new FormData(form);
        donnees.delete("fichier");
        donnees.append("type", form.dataset.type);
        const affichages = [];
        for (let i = 0; i < fichiers.length; i++) {
          retour.textContent = fichiers.length > 1 ? tr(`Envoi des fichiers… ${i + 1}/${fichiers.length}`, `Sending files… ${i + 1}/${fichiers.length}`) : tr("Envoi du fichier…", "Sending the file…");
          const env = await envoyerFichier(fichiers[i]);
          donnees.append("fichier_joint", env.original); affichages.push(env.affichage);
        }
        const affichageFichier = affichages.join(" ");
        retour.textContent = tr("Envoi…", "Sending…");
        if (firebaseActif()) {
          const v = n => (donnees.get(n) || "").toString().trim();
          await ecrireMessageEnLigne({
            prenom: v("prenom"), nom: v("nom"), lien: v("lien"), rencontre_date: v("rencontre_date"), rencontre_lieu: v("rencontre_lieu"),
            texte: v("message"), image: affichageFichier, date: new Date().toISOString().slice(0, 10)
          });
          // Copie par e-mail à la famille (sans bloquer si elle échoue)
          if (CONFIG.adresseFormulaire) fetch(CONFIG.adresseFormulaire, { method: "POST", body: donnees, headers: { "Accept": "application/json" } }).catch(() => {});
          form.reset(); if (apercu) { apercu.innerHTML = ""; apercu.hidden = true; }
          retour.textContent = tr("Merci. Votre message est en ligne.", "Thank you. Your message is now online.");
          await afficherPostits();
          setTimeout(() => { const z = document.getElementById("partager"), o = document.getElementById("ouvrir-envoi"); if (z && o) { z.hidden = true; o.parentElement.hidden = false; retour.textContent = ""; document.getElementById("postits").scrollIntoView({ behavior: "smooth" }); } }, 2500);
          return;
        }
        const rep = await fetch(CONFIG.adresseFormulaire, { method: "POST", body: donnees, headers: { "Accept": "application/json" } });
        if (!rep.ok) throw new Error(rep.status);
        form.reset(); if (apercu) { apercu.innerHTML = ""; apercu.hidden = true; }
        retour.textContent = tr("Merci. Votre envoi est bien parvenu à la famille, qui le publiera après l'avoir vu.", "Thank you. The family has received your message and will publish it after reading it.");
      } catch (err) {
        retour.textContent = tr("L'envoi n'a pas abouti. Merci de réessayer dans quelques instants.", "Sending failed. Please try again in a few moments.");
      } finally { bouton.disabled = false; }
    });
  });
}

/* ---------- Accueil en chapitres (photos + archives) ---------- */
/* À augmenter quand on remplace un scan, pour que les navigateurs rechargent les images. */
const VERSION_ARCHIVES = 2;
const CHIFFRES = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
function pagesArchive(a) {
  const legende = [a.titre.replace(/^« |»$/g, "").trim(), a.source, a.date].filter(Boolean).join(" · ");
  return Array.from({ length: a.pages }, (_, i) => ({
    image: `assets/archives/${a.id}-${i + 1}.jpg?v=${VERSION_ARCHIVES}`, lecture: true,
    legende: a.pages > 1 ? `${legende} · page ${i + 1} ${tr("sur", "of")} ${a.pages}` : legende
  }));
}
function remplirChapitres(id) {
  const zone = document.getElementById(id);
  if (!zone || typeof CHAPITRES === "undefined") return false;
  zone.innerHTML = CHAPITRES.map((c, ci) => {
    const photos = c.photos.map(n => GALERIE_FAMILLE[n - 1]).filter(Boolean).map((p, pi) => `
      <figure class="vignette" tabindex="0" data-chapitre="${ci}" data-rang="${pi}">
        <img src="${echapper(p.vignette || p.image)}" alt="${echapper(p.legende)}" loading="lazy">
        <figcaption>${echapper(p.legende)}${p.annee ? ` <span>${echapper(p.annee)}</span>` : ""}</figcaption>
      </figure>`).join("");
    const archives = (c.archives || []).map((a, ai) => `
      <figure class="archive" id="archive-${ci}-${ai}" data-chapitre="${ci}" data-archive="${ai}">
        ${a.lien ? `<a class="archive-lien" href="${echapper(a.lien)}" target="_blank" rel="noopener"><span class="archive-lien-sigle">${tr("OMC", "WTO")}</span><span class="archive-lien-site">${echapper(a.source)}</span><span class="archive-lien-aller">${tr("Ouvrir le site ↗", "Open the website ↗")}</span></a>`
        : a.texte ? `<div class="archive-place" data-texte="${echapper(a.texte)}"></div>`
                  : `<div class="archive-feuille" tabindex="0" role="button" aria-label="${tr("Lire : ", "Read: ")}${echapper(a.titre)}"><img src="assets/archives/v-${echapper(a.id)}.jpg?v=${VERSION_ARCHIVES}" alt="" loading="lazy"></div>`}
        <figcaption><strong>${echapper(a.titre)}</strong>${[a.source, a.date].filter(Boolean).length ? `<span>${echapper([a.source, a.date].filter(Boolean).join(" · "))}</span>` : ""}</figcaption>
      </figure>`).join("");
    return `<section class="chapitre" id="chapitre-${ci + 1}">
      <h2 class="chapitre-titre"><span class="chiffre">${CHIFFRES[ci]}</span><span class="nom-chapitre">${echapper(c.titre)}${c.lieux ? `<span class="lieux-chapitre">${echapper(c.lieux)}</span>` : ""}</span><span class="annees">${echapper(c.annees)}</span></h2>
      <div class="galerie">${photos}</div>
      ${archives ? `<div class="archives">${archives}</div>` : ""}
      <p class="retour-frise"><a href="#frise">${tr("↑ Choisir une autre période", "↑ Choose another period")}</a></p>
    </section>`;
  }).join("");
  zone.classList.remove("galerie");
  zone.querySelectorAll(".vignette").forEach(v => {
    const c = CHAPITRES[+v.dataset.chapitre];
    const photosChapitre = c.photos.map(n => GALERIE_FAMILLE[n - 1]).filter(Boolean);
    const ouvrir = () => ouvrirVisionneuse(photosChapitre, +v.dataset.rang);
    v.addEventListener("click", ouvrir);
    v.addEventListener("keydown", e => { if (e.key === "Enter") ouvrir(); });
  });
  zone.querySelectorAll(".archive").forEach(f => {
    const a = CHAPITRES[+f.dataset.chapitre].archives[+f.dataset.archive];
    const place = f.querySelector(".archive-place");
    if (place) {
      const modele = document.getElementById(a.texte);
      if (modele) place.replaceWith(modele.content.cloneNode(true));
      return;
    }
    const feuille = f.querySelector(".archive-feuille");
    if (!feuille) return;
    const ouvrir = () => ouvrirVisionneuse(pagesArchive(a), 0);
    feuille.addEventListener("click", ouvrir);
    feuille.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); ouvrir(); } });
  });
  return true;
}

/* ---------- Frise chronologique de l'accueil ---------- */
function annee(t) { const m = String(t || "").match(/\b(1[89]\d\d|20\d\d)\b/); return m ? +m[1] : null; }
function construireFrise(id) {
  const zone = document.getElementById(id);
  if (!zone || typeof CHAPITRES === "undefined") return;
  const bornes = CHAPITRES.map(c => (c.annees.match(/\d{4}/g) || []).map(Number));
  const debut = bornes[0][0], fin = bornes[bornes.length - 1][1], duree = fin - debut;
  const pos = a => ((a - debut) / duree * 100).toFixed(2) + "%";
  const segments = CHAPITRES.map((c, ci) => {
    const [a, b] = bornes[ci];
    return `<a class="frise-segment" href="#chapitre-${ci + 1}" style="left:${pos(a)};width:${((b - a) / duree * 100).toFixed(2)}%">
      <span class="frise-chiffre">${CHIFFRES[ci]}</span>
      <span class="frise-texte"><strong>${echapper(c.titre)}</strong><span>${echapper(c.annees)}</span>${(c.archives || []).filter(a => a.jalon).map(a => `<em class="frise-jalon-int">★ ${echapper(tr(a.jalon, a.jalon_en))}</em>`).join("")}</span></a>`;
  }).join("");
  const reperes = CHAPITRES.flatMap((c, ci) => (c.archives || []).map((a, ai) => ({ a, ci, ai, an: annee(a.date) })))
    .filter(x => x.an).map(x => `<a class="frise-repere" href="#archive-${x.ci}-${x.ai}" style="left:${pos(x.an + .5)}" title="${echapper(x.an + " · " + x.a.titre.replace(/^« |»$/g, ""))}" aria-label="${echapper(x.an + " : " + x.a.titre)}"></a>`).join("");
  const annees = [...new Set(bornes.flat())].map(a => `<span class="frise-annee" style="left:${pos(a)}">${a}</span>`).join("");
  // Grands repères nommés (ex. création de l'OMC) : étiquette sur la frise, et liste sous la frise sur téléphone
  const jalons = CHAPITRES.flatMap((c, ci) => (c.archives || []).map((a, ai) => ({ a, ci, ai, an: annee(a.date) })))
    .filter(x => x.a.jalon && x.an);
  const nomJalon = x => echapper(tr(x.a.jalon, x.a.jalon_en));
  // Un repère qui a un lien (ex. wtocreation.org) ouvre directement ce site dans un nouvel onglet
  const lienJalon = x => `href="#chapitre-${x.ci + 1}" data-jalon-chapitre="${x.ci}"`;
  const milieu = ci => pos((bornes[ci][0] + bornes[ci][1]) / 2);
  const etiquettes = jalons.map(x => `<a class="frise-jalon" ${lienJalon(x)} style="left:${milieu(x.ci)}">${nomJalon(x)}</a>`).join("");
  const listeJalons = jalons.length ? `<p class="frise-jalons-liste">${jalons.map(x => `<a class="frise-jalon-ligne" ${lienJalon(x)}>★ ${nomJalon(x)}</a>`).join("")}</p>` : "";
  zone.innerHTML = `<div class="frise-piste">${etiquettes}<div class="frise-reperes">${reperes}</div><div class="frise-barre">${segments}</div><div class="frise-annees">${annees}</div></div>${listeJalons}<p class="frise-aide"></p>`;
  const conteneur = document.getElementById("galerie-chapitres");
  if (conteneur) conteneur.classList.add("selon-frise");
  const segs = [...zone.querySelectorAll(".frise-segment")];
  segs.forEach(sg => sg.setAttribute("aria-pressed", "false"));
  const aide = zone.querySelector(".frise-aide");
  aide.textContent = tr("Choisissez une période pour voir ses photos et ses documents.", "Choose a period to see its photos and documents.");
  function choisir(ci) {
    // ci = numéro du chapitre (0…4), ou -1 pour tout refermer
    document.querySelectorAll(".chapitre").forEach((c, i) => {
      c.classList.toggle("choisi", i === ci);
      if (i === ci) { c.classList.remove("apparait"); void c.offsetWidth; c.classList.add("apparait"); }
    });
    segs.forEach((sg, i) => { sg.classList.toggle("choisi", i === ci); sg.setAttribute("aria-pressed", String(i === ci)); });
    zone.classList.toggle("une-periode", ci >= 0);
  }
  function aller(cible, bloc) {
    // Les photos se chargent pendant le défilement et décalent la page : on recale la position ensuite.
    // Si la personne fait défiler elle-même entre-temps, on ne la ramène pas de force.
    cible.scrollIntoView({ behavior: "smooth", block: bloc });
    const minuteries = [700, 1400].map(t => setTimeout(() => cible.scrollIntoView({ behavior: "smooth", block: bloc }), t));
    const stop = () => { minuteries.forEach(clearTimeout); ["wheel", "touchstart", "keydown"].forEach(ev => window.removeEventListener(ev, stop)); };
    ["wheel", "touchstart", "keydown"].forEach(ev => window.addEventListener(ev, stop, { passive: true }));
    setTimeout(stop, 1500);
  }
  document.querySelectorAll(".retour-frise a").forEach(a => a.addEventListener("click", e => {
    e.preventDefault(); zone.scrollIntoView({ behavior: "smooth", block: "center" });
  }));
  zone.querySelectorAll("[data-jalon-chapitre]").forEach(j => {
    const sg = segs[+j.dataset.jalonChapitre]; if (!sg) return;
    j.addEventListener("mouseenter", () => sg.classList.add("survol-jalon"));
    j.addEventListener("mouseleave", () => sg.classList.remove("survol-jalon"));
  });
  zone.addEventListener("click", e => {
    const lien = e.target.closest("a"); if (!lien || lien.dataset.externe) return;
    e.preventDefault();
    if (lien.classList.contains("frise-segment")) {
      const ci = segs.indexOf(lien);
      const dejà = lien.classList.contains("choisi");
      choisir(dejà ? -1 : ci);
      if (!dejà) setTimeout(() => aller(document.getElementById("chapitre-" + (ci + 1)), "start"), 60);
      return;
    }
    if (lien.dataset.jalonChapitre !== undefined) {
      // « L'aventure OMC » : ouvre le chapitre Genève
      const ci = +lien.dataset.jalonChapitre;
      choisir(ci); setTimeout(() => aller(document.getElementById("chapitre-" + (ci + 1)), "start"), 60);
      return;
    }
    const cible = document.querySelector(lien.getAttribute("href")); if (!cible) return;
    choisir(+cible.dataset.chapitre);
    setTimeout(() => { aller(cible, "center"); cible.classList.remove("eclaire"); void cible.offsetWidth; cible.classList.add("eclaire"); }, 60);
  });
}

/* « L'histoire d'une vie » toujours visible au-dessus de la frise (en plus de son chapitre) */
document.querySelectorAll(".histoire-permanente .archive-place").forEach(place => {
  const modele = document.getElementById(place.dataset.texte);
  if (modele) place.replaceWith(modele.content.cloneNode(true));
});
if (!remplirChapitres("galerie-chapitres")) remplirGalerie("galerie-famille", GALERIE_FAMILLE);
construireFrise("frise");
remplirGalerie("galerie-proches", GALERIE_PROCHES);
brancherVisionneuse();
afficherPostits();
brancherFormulaires();
(function () {
  const bouton = document.getElementById("ouvrir-envoi"), zone = document.getElementById("partager");
  if (!bouton || !zone) return;
  const ouvrir = () => { zone.hidden = false; bouton.setAttribute("aria-expanded", "true"); bouton.parentElement.hidden = true; const c = zone.querySelector("input"); if (c) c.focus({ preventScroll: true }); zone.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const fermer = () => { zone.hidden = true; bouton.setAttribute("aria-expanded", "false"); bouton.parentElement.hidden = false; };
  bouton.addEventListener("click", e => { e.preventDefault(); ouvrir(); });
  zone.querySelector(".fermer-envoi").addEventListener("click", fermer);
  if (location.hash === "#partager") ouvrir();
})();
