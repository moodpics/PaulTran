/* Le livre d'or posé sur le bureau : sa couverture, le sommaire des noms, une page par mot, et les pages à remplir.
   Mêmes pages (1400 × 2000) et même geste que le journal : voir la classe Journal (journal.js). */
import { papier, ecrire, filet, police, toile, alea, ENCRE, GRIS } from "./dessin.js";
import { Rouleau } from "./rouleau.js";
import { MESSAGES } from "./messages.js";

const W = 1400, H = 2000, G = 110, U = W - 2 * G, OR = "#b08d3e", LIGNES = 14;

export const nomDe = m => [m.prenom, m.nom].filter(Boolean).join(" ").trim();
export const dateFr = d => d ? new Date(d + "T12:00").toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }) : "";
export const photosDe = m => m.photos || [];
export function rencontre(m) { const d = /\d/.test(m.rencontre_date || "") ? m.rencontre_date.trim() : ""; if (!d && !m.rencontre_lieu) return ""; return "Rencontre avec Thinh" + (d ? (/^\d{4}$/.test(d) ? " en " : " ") + d : "") + (m.rencontre_lieu ? " à " + m.rencontre_lieu : ""); }

/* ---------- La couverture : un cuir sombre au crayon, titre et filets dorés ---------- */
let cuir = null;
function couvrir(x) {
  if (!cuir) {
    const [c, g] = toile(W, H); g.fillStyle = "#3d3b39"; g.fillRect(0, 0, W, H); g.lineCap = "round";
    for (let k = 0; k < 2600; k++) { const X = alea(-100, W), Y = alea(-60, H), l = alea(40, 150); g.globalAlpha = alea(.1, .42); g.strokeStyle = alea() < .6 ? "#191818" : "#8a8683"; g.lineWidth = alea(1.5, 5); g.beginPath(); g.moveTo(X, Y + l * .75); g.lineTo(X + l, Y); g.stroke(); }
    g.globalAlpha = 1; cuir = c;
  }
  x.drawImage(cuir, 0, 0);
}
function cadreDore(x) {
  x.strokeStyle = OR; x.lineJoin = "round";
  for (const [m, e] of [[84, 9], [112, 3]]) { x.lineWidth = e; x.strokeRect(m, m, W - 2 * m, H - 2 * m); }
  for (const [X, Y, a, b] of [[112, 112, 1, 1], [W - 112, 112, -1, 1], [112, H - 112, 1, -1], [W - 112, H - 112, -1, -1]]) for (const r of [70, 110]) { x.lineWidth = r > 80 ? 4 : 7; x.beginPath(); x.moveTo(X + a * r, Y); x.quadraticCurveTo(X + a * r, Y + b * r, X, Y + b * r); x.stroke(); }
}
function couverture(x) {
  couvrir(x); cadreDore(x);
  ecrire(x, "Livre d'or", W / 2, 560, { taille: 250, graisse: 500, couleur: "#dcbb6b", align: "center" });
  filet(x, W / 2 - 170, 900, 340, 6, OR);
  ecrire(x, "Paul Trân Van Thinh", W / 2, 960, { taille: 112, style: "italic", couleur: "#dcbb6b", align: "center" });
  ecrire(x, "1929 – 2026", W / 2, 1110, { taille: 84, couleur: "#dcbb6b", align: "center" });
  return [{ r: [0, 0, W, H], nom: "Ouvrir le livre d'or", act: "livre" }];
}
function dos(x) { couvrir(x); cadreDore(x); return []; }

/* ---------- Les pages ---------- */
const titre = (x, t, sous) => { ecrire(x, t, G, 90, { taille: 126, graisse: 500 }); if (sous) ecrire(x, sous, G, 240, { taille: 62, style: "italic", couleur: GRIS, largeur: U }); filet(x, G, 336, U, 5); };
function bouton(x, texte, y) {
  x.font = police(84, "", 500); const l = Math.min(U, x.measureText(texte).width + 150), X = (W - l) / 2; x.fillStyle = ENCRE; x.beginPath(); x.roundRect(X, y, l, 168, 84); x.fill();
  ecrire(x, texte, W / 2, y + 36, { taille: 84, graisse: 500, couleur: "#fbfaf8", align: "center" }); return { r: [X, y, l, 168], nom: texte, act: "ecrire" };
}
/* Les noms, par ordre alphabétique ; on touche un nom pour aller à sa page */
let parNom = []; const classer = () => MESSAGES.map((m, i) => ({ m, i })).sort((a, b) => (a.m.nom || a.m.prenom || "").localeCompare(b.m.nom || b.m.prenom || "", "fr") || (a.m.prenom || "").localeCompare(b.m.prenom || "", "fr"));
const pageSommaire = k => x => {
  const part = parNom.slice(k * LIGNES, (k + 1) * LIGNES), pas = Math.min(190, (H - 350 - 90) / Math.max(part.length, 1)), t = Math.min(92, pas * .66), z = [];
  titre(x, k ? "Sommaire (suite)" : "Sommaire", MESSAGES.length ? "Touchez un nom pour lire son mot" : "Le premier mot sera peut-être le vôtre");
  part.forEach(({ m, i }, r) => {
    const y = 350 + r * pas, n = String(pageMot(i)), sous = m.lien || dateFr(m.date); x.font = police(t, "", 500); const nom = nomDe(m) || "Sans nom", vrai = x.measureText(nom).width, serre = Math.max(.62, Math.min(1, (U - 150) / vrai)), l = vrai * serre;
    ecrire(x, nom, G, y + pas * .2 + t * (1 - serre) * .8, { taille: t * serre * .999, graisse: 500, largeur: U - 150, max: 1 }); x.font = police(t); const ln = x.measureText(n).width; ecrire(x, n, W - G, y + pas * .2, { taille: t, couleur: GRIS, align: "right" });
    const place = U - l - ln - 90; if (sous && place > 260) ecrire(x, sous, G + l + 34, y + pas * .2 + (t - 56) * .8, { taille: 56, style: "italic", couleur: GRIS, largeur: place, max: 1 });
    filet(x, G, y + pas - 2, U, 2, "rgba(35,34,34,.35)"); z.push({ r: [0, y, W, pas], nom: `Le mot de ${nom}`, act: "pageMot", i });
  });
  return z;
};
/* Une page réglée, avec sa plume : c'est ici que le visiteur écrit */
const pageLibre = (t, sous) => x => {
  ecrire(x, t, W / 2, 330, { taille: 150, style: "italic", align: "center", largeur: U, ligne: 1.1 });
  ecrire(x, sous, W / 2, 740, { taille: 74, couleur: GRIS, align: "center", largeur: U - 60, ligne: 1.25 });
  const b = bouton(x, "Écrire un mot", 1130); for (let y = 1420; y < 1860; y += 104) filet(x, G, y, U, 2, "rgba(35,34,34,.32)");
  return [b, { r: [0, 300, W, 1650], nom: "Écrire un mot", act: "ecrire" }];
};
/* Un mot par page ; s'il est long, il défile dans sa page */
function pageDuMot(i) {
  const m = MESSAGES[i], texte = (m.texte || "").replace(/\n+/g, "\n"), ph = photosDe(m).slice(0, 10); let pos = 0, r = null;
  const f = (x, I) => {
    const haut = 210, bas = H - 300, im = ph.map(I).filter(Boolean); if (r) pos = r.pos;
    ecrire(x, dateFr(m.date), W - G, 80, { taille: 58, style: "italic", couleur: GRIS, align: "right" });
    let taille = texte.length < 90 ? 104 : texte.length < 260 ? 80 : 68; const z = [];
    r = new Rouleau([G, haut, U + 34, bas - haut]).composer(x, texte ? [{ t: texte, taille }] : []);
    const reste = bas - haut - r.total - 20;
    if (!ph.length || reste > 420) {
      if (r.total <= bas - haut) { if (texte) ecrire(x, texte, G, haut + 8, { taille, largeur: U, ligne: 1.28 }); }
      if (im.length) { const n = im.length, col = Math.min(n, n > 3 ? 3 : n), lig = Math.ceil(n / col), e = 24, w = (U - (col - 1) * e) / col, h = (reste - (lig - 1) * e) / lig;
        im.forEach((q, k) => { const s = Math.min(w / q.width, h / q.height), a = q.width * s, b = q.height * s, X = G + (k % col) * (w + e) + (w - a) / 2, Y = haut + r.total + 20 + Math.floor(k / col) * (h + e) + (h - b) / 2; x.drawImage(q, X, Y, a, b); }); }
    } else r.composer(x, [...(texte ? [{ t: texte, taille }] : []), ...im.map(q => ({ im: q, h: Math.min(900, U * q.height / q.width) }))]);
    filet(x, G, H - 270, 140, 4); ecrire(x, nomDe(m), G, H - 250, { taille: 86, graisse: 500, largeur: U, max: 1 }); ecrire(x, m.lien || rencontre(m), G, H - 140, { taille: 60, style: "italic", couleur: GRIS, largeur: U - 120, max: 1 }); ecrire(x, String(pageMot(i)), W - G, H - 140, { taille: 60, couleur: GRIS, align: "right" });
    z.push({ r: [0, 0, W, H], nom: ph.length ? `Voir les photos de ${nomDe(m)}` : `Lire en grand le mot de ${nomDe(m)}`, act: ph.length && texte.length < 260 ? "photosMot" : "lireMotLivre", i });
    if (r.max) { r.pos = Math.min(pos, r.max); z.rouleau = r; } return z;
  };
  f.images = ph; return f;
}

let nbSommaires = 1;
export const pageMot = i => 2 + nbSommaires + 1 + i;
/* La page blanche de la fin, où l'on écrit : le mot envoyé prend sa place, et une nouvelle page blanche le suit */
export const pageAEcrire = () => pageMot(MESSAGES.length);
export const PAGES_LIVRE = [];
export function composerLivre() {
  parNom = classer(); nbSommaires = Math.max(1, Math.ceil(MESSAGES.length / LIGNES));
  PAGES_LIVRE.splice(0, Infinity, null, couverture, ...Array.from({ length: nbSommaires }, (_, k) => pageSommaire(k)), pageLibre("Laissez un mot,\nvous aussi", "Un souvenir, une anecdote, quelques lignes ou des photos"), ...MESSAGES.map((_, i) => pageDuMot(i)), pageLibre("Cette page est\npour vous", "Votre mot rejoindra les autres"));
  if (PAGES_LIVRE.length % 2) PAGES_LIVRE.push(() => []);      // les pages vont par deux
  PAGES_LIVRE.push(dos);
}
composerLivre();
/* Le dessous du livre : ses deux plats de couverture */
export const RELIURE = { cuir: 0x3a3836, epaisseur: .021 };
