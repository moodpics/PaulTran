/* Les messages du Livre d'or, lus en direct (Firestore), comme sur mots-souvenirs.html.
   CONFIG vient de assets/contenu.js. Au bout de 6 secondes sans réponse, le bureau s'ouvre sans eux. */
const adresse = `https://firestore.googleapis.com/v1/projects/${CONFIG.firebaseProjet}/databases/(default)/documents/messages?key=${CONFIG.firebaseCle}&pageSize=300`;
async function lire() {
  const liste = []; let jeton = "";
  do {
    const rep = await fetch(adresse + (jeton && "&pageToken=" + encodeURIComponent(jeton)), { cache: "no-store" });
    if (!rep.ok) throw new Error(rep.status);
    const json = await rep.json();
    for (const d of json.documents || []) {
      const m = { cree: d.createTime };
      for (const [k, v] of Object.entries(d.fields || {})) m[k] = v.stringValue || "";
      if (!/^\d{4}-\d\d-\d\d$/.test(m.date || "")) m.date = m.cree.slice(0, 10);
      m.photos = (m.image || "").split(/\s+/).filter(u => u.startsWith("https://res.cloudinary.com/"));
      liste.push(m);
    }
    jeton = json.nextPageToken || "";
  } while (jeton);
  return liste.sort((a, b) => a.cree.localeCompare(b.cree));
}
export const MESSAGES = await Promise.race([lire().catch(() => lire()), new Promise((_, non) => setTimeout(non, 6000))]).catch(() => []);
