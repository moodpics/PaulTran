/* L'envoi d'un mot : les fichiers vers Cloudinary, le mot vers Firestore, une copie par e-mail (Formspree).
   Commun au Livre d'or classique (site.js) et au bureau 3D (bureau/plume.js). CONFIG vient de contenu.js, tr de langue.js. */
const FIRESTORE = () => `https://firestore.googleapis.com/v1/projects/${CONFIG.firebaseProjet}/databases/(default)/documents/messages`;
const firebaseActif = () => !!(CONFIG.firebaseCle && CONFIG.firebaseProjet);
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
/* Un fichier déjà parti n'est pas renvoyé quand on réessaie après un échec */
const FICHIERS_PARTIS = new WeakMap();
async function envoyerFichier(fichier) {
  if (FICHIERS_PARTIS.has(fichier)) return FICHIERS_PARTIS.get(fichier);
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
  const parti = { original: r.secure_url, affichage };
  FICHIERS_PARTIS.set(fichier, parti);
  return parti;
}
/* Envoie les fichiers l'un après l'autre ; ajoute leurs adresses à donnees et rend celles à afficher sur le site */
async function envoyerFichiers(fichiers, donnees, dire) {
  const affichages = [];
  for (let i = 0; i < fichiers.length; i++) {
    dire(fichiers.length > 1 ? tr(`Envoi des fichiers… ${i + 1}/${fichiers.length}`, `Sending files… ${i + 1}/${fichiers.length}`) : tr("Envoi du fichier…", "Sending the file…"));
    const env = await envoyerFichier(fichiers[i]);
    donnees.append("fichier_joint", env.original); affichages.push(env.affichage);
  }
  return affichages;
}
/* Publie le mot, puis en envoie une copie à la famille ; rend le mot tel qu'il est publié */
async function publierMot(donnees, affichages) {
  const v = n => (donnees.get(n) || "").toString().trim();
  const mot = {
    prenom: v("prenom"), nom: v("nom"), lien: v("lien"), rencontre_date: v("rencontre_date"), rencontre_lieu: v("rencontre_lieu"),
    texte: v("message"), image: affichages.join(" "), date: new Date().toISOString().slice(0, 10)
  };
  await ecrireMessageEnLigne(mot);
  // Copie par e-mail à la famille (sans bloquer si elle échoue)
  if (CONFIG.adresseFormulaire) fetch(CONFIG.adresseFormulaire, { method: "POST", body: donnees, headers: { "Accept": "application/json" } }).catch(() => {});
  return mot;
}
