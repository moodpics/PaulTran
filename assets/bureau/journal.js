/* Le journal posé sur le bureau : ses pages (dessinées sur des canvas) et le geste de les tourner. */
import * as T from "./three.module.min.js";
import { toile, texture, papier, ecrire, filet, police, ENCRE, GRIS } from "./dessin.js";
import { Rouleau, blocsDe } from "./rouleau.js";
import { CHAPITRES, RECIT } from "./contenu.js";
import { crayon } from "./crayon.js";

export const LP = .37, HP = .37 * 2000 / 1400;      // largeur et hauteur d'une page, en mètres
const W = 1400, H = 2000, G = 80, U = W - 2 * G;     // page en pixels, marge, largeur utile
const ROMAIN = ["I", "II", "III", "IV", "V"];

/* ---------- Les images des pages ---------- */
const cache = new Map();
const image = src => { if (!cache.has(src)) cache.set(src, new Promise(ok => { const i = new Image(); i.crossOrigin = "anonymous"; i.onload = () => ok(i); i.onerror = () => { cache.delete(src); ok(null); }; i.src = src; })); return cache.get(src); };
const cadre = (x, a, b, w, h) => { x.fillStyle = "#eeedea"; x.fillRect(a, b, w, h); };

/* ---------- Le sommaire du journal : une fonction par page ----------
   Chaque fonction dessine sa page et rend ses zones à toucher. */
function une(x, I) {
  const z = [];
  ecrire(x, "Paul", W / 2, 62, { taille: 104, align: "center" });
  ecrire(x, "Trân Van Thinh", W / 2, 158, { taille: 192, graisse: 500, align: "center" });
  filet(x, G, 392, U, 6); filet(x, G, 403, U, 2);
  ecrire(x, "5.02.1929 – 14.12.2026", G, 420, { taille: 52 }); ecrire(x, "Binh Duc, Viêt Nam – Paris, France", W - G, 420, { taille: 52, align: "right" });
  filet(x, G, 490, U, 2);
  const p = I("assets/bureau/img/portrait-double-mobile.jpg");
  if (p) { const h = U * 1085 / 1600; x.save(); x.globalCompositeOperation = "multiply"; x.drawImage(p, 0, 0, 1600, 1085, G, 506, U, h); x.restore(); }
  ecrire(x, "« Privilégier le cœur en complément de l'intelligence »", W / 2, 1356, { taille: 57, style: "italic", align: "center", largeur: U });
  filet(x, G, 1440, U, 6); filet(x, G, 1451, U, 2);
  ecrire(x, "L'histoire d'une vie", W / 2, 1462, { taille: 106, graisse: 500, align: "center" });
  ecrire(x, "Son récit, ses photos, ses archives", W / 2, 1580, { taille: 58, style: "italic", couleur: GRIS, align: "center" });
  z.push({ r: [G, 1440, U, 226], nom: "L'histoire d'une vie", act: "histoire" });
  filet(x, G, 1672, U, 2); filet(x, W / 2 - 1, 1690, 2, 206);
  ecrire(x, "Discours d'adieu", W / 4 + G / 2, 1688, { taille: 80, graisse: 500, align: "center" });
  ecrire(x, "Les mots prononcés à la cérémonie", W / 4 + G / 2, 1784, { taille: 48, style: "italic", couleur: GRIS, align: "center", largeur: 520, ligne: 1.08 });
  z.push({ r: [G, 1674, U / 2, 226], nom: "Discours d'adieu", act: "discours" });
  ecrire(x, "Livre d'or", W * 3 / 4 - G / 2, 1688, { taille: 80, graisse: 500, align: "center" });
  ecrire(x, "Se promener le long du mur, parmi vos mots", W * 3 / 4 - G / 2, 1784, { taille: 48, style: "italic", couleur: GRIS, align: "center", largeur: 520, ligne: 1.08 });
  z.push({ r: [W / 2, 1674, U / 2, 226], nom: "Livre d'or", act: "mur" });
  filet(x, G, 1906, U, 2);
  ecrire(x, "En mémoire de Paul Trân Van Thinh · 1929 – 2026", G, 1920, { taille: 42, couleur: GRIS }); ecrire(x, "Contact", W - G, 1920, { taille: 46, align: "right" });
  z.push({ r: [W - G - 200, 1905, 240, 90], nom: "Contact", act: "contact" });
  return z;
}
une.images = ["assets/bureau/img/portrait-double-mobile.jpg"];

function sommaire(x) {
  const z = []; ecrire(x, "L'histoire d'une vie", G, 70, { taille: 126, graisse: 500 });
  ecrire(x, "Choisissez une période", G, 222, { taille: 60, style: "italic", couleur: GRIS }); filet(x, G, 320, U, 6); filet(x, G, 331, U, 2);
  CHAPITRES.forEach((c, i) => {
    const y = 344 + i * 306;
    ecrire(x, ROMAIN[i], G + 60, y + 58, { taille: 96, align: "center", couleur: GRIS });
    const b = ecrire(x, c.titre, G + 170, y + 26, { taille: 98, graisse: 500, largeur: U - 180, ligne: 1 });
    ecrire(x, c.annees + (c.lieux ? " · " + c.lieux : ""), G + 170, b + 6, { taille: 66, style: "italic", couleur: GRIS, largeur: U - 170 });
    filet(x, G, y + 300, U, 2); z.push({ r: [0, y, W, 300], nom: `${c.titre}, ${c.annees}`, act: "chapitre", i });
  });
  return z;
}
function recit(x) {
  ecrire(x, "Son récit", G, 70, { taille: 126, graisse: 500 }); ecrire(x, "par Paul Trân lui-même, en 2013", G, 222, { taille: 60, style: "italic", couleur: GRIS });
  filet(x, G, 320, U, 6); filet(x, G, 331, U, 2);
  ecrire(x, "Faites défiler le texte, touchez-le pour le lire en plus gros", W / 2, H - 92, { taille: 46, style: "italic", couleur: GRIS, align: "center" });
  const z = [{ r: [0, 340, W, H - 340], nom: "Lire son récit", act: "recit" }];
  z.rouleau = leRecit ||= new Rouleau([G, 356, U + 34, H - 356 - 110]).composer(x, blocsDe(RECIT, 68)); return z;
}
let leRecit = null;

function titreChapitre(x, i, sous) {
  const c = CHAPITRES[i];
  let t = 104; do { x.font = police(t, "", 500); t -= 4; } while (x.measureText(c.titre).width > U - 150 && t > 72);
  ecrire(x, ROMAIN[i], G, 62, { taille: 84, couleur: GRIS });
  const b = ecrire(x, c.titre, G + 150, 54, { taille: t, graisse: 500, largeur: U - 150, ligne: 1 });
  const y = ecrire(x, `${c.annees} · ${sous}`, G + 150, b + 4, { taille: 54, style: "italic", couleur: GRIS });
  filet(x, G, y + 14, U, 5); return y + 44;
}
/* Photos entières, rangées en lignes de même hauteur qui remplissent la page */
function ranger(photos, w, h, e) {
  let mieux = null;
  for (let R = 90; R < h; R += 6) {
    const lignes = []; let l = [], s = 0;
    for (const p of photos) { l.push(p); s += p.w / p.h; if (s * R + (l.length - 1) * e >= w) { lignes.push([l, s]); l = []; s = 0; } }
    if (l.length) lignes.push([l, s]);
    const hs = lignes.map(([q, r]) => Math.min((w - (q.length - 1) * e) / r, R * 1.12)), tot = hs.reduce((a, b) => a + b, 0) + (lignes.length - 1) * e;
    if (tot <= h && (!mieux || tot > mieux.tot)) mieux = { tot, lignes, hs };
  }
  const out = []; let y = (h - mieux.tot) / 2;
  mieux.lignes.forEach(([q, r], k) => { const hh = mieux.hs[k]; let X = (w - r * hh - (q.length - 1) * e) / 2; for (const p of q) { const ww = hh * p.w / p.h; out.push([X, y, ww, hh]); X += ww + e; } y += hh + e; });
  return out;
}
function pagePhotos(i, a, b) {
  const liste = CHAPITRES[i].photos, part = liste.slice(a, b), places = ranger(part, U, 1690, 20);
  const src = part.map((p, k) => places[k][2] > 460 ? p.src : p.v);
  const f = (x, I) => {
    const y0 = titreChapitre(x, i, "photos");
    return part.map((p, k) => { const [X, Y, w, h] = places[k], f = Math.min(1, (H - 60 - y0) / 1690), im = I(src[k]), q = [G + X * f + U * (1 - f) / 2, y0 + Y * f, w * f, h * f];
      cadre(x, ...q); if (im) x.drawImage(im, ...q); x.strokeStyle = "rgba(35,34,34,.6)"; x.lineWidth = 2; x.strokeRect(...q); return { r: q, nom: p.legende, act: "photo", i, k: a + k }; });
  };
  f.images = src; return f;
}
function pageArchives(i, a, b) {
  const part = CHAPITRES[i].archives.slice(a, b), n = part.length, col = n <= 2 ? 1 : n <= 6 ? 2 : 3, lig = Math.ceil(n / col), e = 34;
  const src = part.map(p => p.pages ? (col < 3 ? p.pages[0] : p.v) : null);
  const f = (x, I) => {
    const y0 = titreChapitre(x, i, "presse et archives"), w = (U - (col - 1) * e) / col, h = (H - 50 - y0 - (lig - 1) * e) / lig, t = col === 3 ? 38 : col === 2 ? 45 : 58, bas = t * 3.6;
    return part.map((p, k) => {
      const c = k % col, seul = k === n - 1 && n % col === 1 && col > 1, X = seul ? G + (U - w) / 2 : G + c * (w + e), Y = y0 + Math.floor(k / col) * (h + e), hi = h - bas, im = src[k] && I(src[k]);
      if (p.pages) { cadre(x, X, Y, w, hi); if (im) { const r = Math.max(w / im.width, 0), hs = Math.min(im.height, hi / r); if (hs * r < hi - 1) { const q = hi / im.height; x.drawImage(im, X + (w - im.width * q) / 2, Y, im.width * q, hi); } else x.drawImage(im, 0, 0, im.width, hs, X, Y, w, hs * r); } }
      else { x.fillStyle = p.lien ? "#3a3938" : "#eeedea"; x.fillRect(X, Y, w, hi); ecrire(x, p.lien ? "OMC" : "Son récit", X + w / 2, Y + hi / 2 - 55, { taille: col === 3 ? 90 : 100, graisse: 500, align: "center", couleur: p.lien ? "#fbfaf8" : ENCRE }); }
      x.strokeStyle = "rgba(35,34,34,.6)"; x.lineWidth = 2; x.strokeRect(X, Y, w, hi);
      const yb = ecrire(x, p.titre, X, Y + hi + 8, { taille: t, largeur: w, max: 2, ligne: 1.05, graisse: 500 });
      ecrire(x, [p.source, p.date].filter(Boolean).join(", "), X, yb + 2, { taille: t * .9, style: "italic", couleur: GRIS, largeur: w, max: 1 });
      return { r: [X, Y, w, h], nom: p.titre, act: "archive", i, k: a + k };
    });
  };
  f.images = src.filter(Boolean); return f;
}
function dos(x, I) {
  const p = I("assets/bureau/img/portrait-double.jpg"); if (p) { x.save(); x.globalCompositeOperation = "multiply"; x.globalAlpha = .9; x.drawImage(p, G, 300, U, U * p.height / p.width); x.restore(); }
  ecrire(x, "« Privilégier le cœur en complément de l'intelligence »", W / 2, 960, { taille: 84, style: "italic", align: "center", largeur: 980, ligne: 1.25 });
  filet(x, W / 2 - 90, 1240, 180, 3); ecrire(x, "Revenir à la une", W / 2, 1290, { taille: 92, graisse: 500, align: "center" });
  ecrire(x, "En mémoire de Paul Trân Van Thinh\n1929 – 2026", W / 2, 1760, { taille: 54, couleur: GRIS, align: "center", ligne: 1.3 });
  return [{ r: [G, 1230, U, 230], nom: "Revenir à la une", act: "accueil" }];
}
dos.images = ["assets/bureau/img/portrait-double.jpg"];

const PAGES = [null, une, sommaire, recit], DEBUT_CHAPITRE = [];
CHAPITRES.forEach((c, i) => { DEBUT_CHAPITRE[i] = PAGES.length; const gros = c.photos.length > 16, m = Math.ceil(c.photos.length / 2), a = c.archives.length, k = Math.ceil(a / 2);
  if (gros) PAGES.push(pagePhotos(i, 0, m), pagePhotos(i, m), pageArchives(i, 0, k), pageArchives(i, k)); else PAGES.push(pagePhotos(i, 0), pageArchives(i, 0)); });
PAGES.push(dos);
export const NB = PAGES.length - 1, pageChapitre = i => DEBUT_CHAPITRE[i];

/* ---------- Le journal en volume ---------- */
export class Journal {
  constructor(scene, ombre, demander) {
    this.demander = demander; this.groupe = new T.Group(); this.groupe.position.set(0, .7605, -2.43); scene.add(this.groupe);
    this.ouvert = 0; this.memoire = new Map(); this.feuille = null;      // ouvert = numéro de la double page (0 = la une)
    this.maxS = NB / 2;
    const plat = new T.PlaneGeometry(LP, HP); plat.rotateX(-Math.PI / 2);
    const page = x => { const m = new T.Mesh(plat, new T.MeshBasicMaterial()); m.position.x = x; this.groupe.add(m); return m; };
    this.droite = page(LP / 2); this.gauche = page(-LP / 2);
    const pile = x => { const m = new T.Mesh(new T.BoxGeometry(LP - .001, 1, HP - .001), [0xc9c7c4, 0xc9c7c4, 0xe9e7e4, 0xc9c7c4, 0xaeaca9, 0xc9c7c4].map(c => new T.MeshBasicMaterial({ color: c }))); m.position.x = x; this.groupe.add(m); return m; };
    this.pileD = pile(LP / 2); this.pileG = pile(-LP / 2);
    const o = x => { const m = new T.Mesh(new T.PlaneGeometry(LP * 1.42, HP * 1.42), crayon(new T.MeshBasicMaterial({ map: ombre, transparent: true, depthWrite: false, opacity: .8 }), "ombre")); m.rotation.x = -Math.PI / 2; m.position.set(x + .006, .0006, .008); this.groupe.add(m); return m; };
    this.ombreD = o(LP / 2); this.ombreG = o(-LP / 2);
    /* La feuille qui tourne : une grille que l'on courbe */
    const N = this.N = 24, g = this.geo = new T.BufferGeometry(), nv = (N + 1) * 2, ix = [];
    g.setAttribute("position", new T.BufferAttribute(new Float32Array(nv * 3), 3)); g.setAttribute("color", new T.BufferAttribute(new Float32Array(nv * 3).fill(1), 3));
    const uvA = new Float32Array(nv * 2), uvB = new Float32Array(nv * 2);
    for (let i = 0; i <= N; i++) for (let j = 0; j < 2; j++) { const k = (i * 2 + j) * 2; uvA[k] = i / N; uvA[k + 1] = 1 - j; uvB[k] = 1 - i / N; uvB[k + 1] = 1 - j; }
    for (let i = 0; i < N; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); }
    g.setIndex(ix); g.setAttribute("uv", new T.BufferAttribute(uvA, 2)); const g2 = this.geo2 = new T.BufferGeometry(); g2.setIndex(ix); g2.setAttribute("position", g.attributes.position); g2.setAttribute("color", g.attributes.color); g2.setAttribute("uv", new T.BufferAttribute(uvB, 2));
    this.recto = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true })); this.verso = new T.Mesh(g2, new T.MeshBasicMaterial({ vertexColors: true, side: T.BackSide }));
    for (const m of [this.recto, this.verso]) { m.visible = false; m.frustumCulled = false; this.groupe.add(m); }
    this.montrer(0);
  }
  /* Texture d'une page ; dessinée tout de suite, puis complétée quand ses images arrivent */
  page(n) {
    if (n < 1 || n > NB) return null;
    let p = this.memoire.get(n);
    if (p) { this.memoire.delete(n); this.memoire.set(n, p); return p; }
    const [c, x] = toile(W, H), f = PAGES[n]; p = { zones: [], tex: texture(c), n };
    const fond = I => { papier(x, W, H); if (I) p.zones = f(x, I) || []; const g = x.createLinearGradient(n % 2 ? 0 : W, 0, n % 2 ? 90 : W - 90, 0); g.addColorStop(0, "rgba(35,34,34,.26)"); g.addColorStop(1, "rgba(35,34,34,0)"); x.fillStyle = g; x.fillRect(0, 0, W, H); }, fait = () => { p.tex.needsUpdate = true; this.demander(); };
    const peindre = I => { fond(I); p.rouleau = p.zones.rouleau?.attacher(x, () => fond(), fait); fait(); };
    peindre(() => null);
    if (f.images?.length) Promise.all(f.images.map(image)).then(l => { if (this.memoire.get(n) !== p) return; const t = new Map(f.images.map((s, i) => [s, l[i]])); peindre(s => t.get(s)); });
    this.memoire.set(n, p);
    /* On ne garde que quelques pages : la mémoire d'un téléphone est comptée */
    for (const [k, v] of this.memoire) { if (this.memoire.size <= 7) break; if (k === n || this.utilisees?.has(k)) continue; v.tex.dispose(); v.tex.image.width = 0; this.memoire.delete(k); }
    return p;
  }
  poser(m, n) { const p = this.page(n); m.visible = !!p; if (p) { m.material.map = p.tex; m.material.needsUpdate = true; } m.userData.page = p; }
  epaisseurs(s) { const t = .013, d = Math.max(.0004, t * (1 - s / this.maxS)), g = Math.max(.0004, t * s / this.maxS); return [g, d]; }
  montrer(s) {
    this.ouvert = s; this.utilisees = new Set([2 * s, 2 * s + 1]);
    this.poser(this.gauche, 2 * s); this.poser(this.droite, 2 * s + 1); this.niveaux(s);
    this.recto.visible = this.verso.visible = false; this.demander();
  }
  niveaux(s, g = this.gauche.visible, d = this.droite.visible) {
    const [eg, ed] = this.epaisseurs(s);
    for (const [pile, page, omb, e, v] of [[this.pileG, this.gauche, this.ombreG, eg, g], [this.pileD, this.droite, this.ombreD, ed, d]]) { pile.visible = omb.visible = v; pile.scale.y = e; pile.position.y = e / 2; page.position.y = e + .0004; }
  }
  get yPage() { return this.groupe.position.y + .01; }
  prevoir(s) { for (const n of [2 * s, 2 * s + 1]) this.page(n); }
  /* Tourne jusqu'à la double page s ; t va de 0 à 1 */
  tourner(s) {
    if (s === this.ouvert || s < 0 || s > this.maxS) return null;
    const de = this.ouvert, avant = s > de, a = avant ? de : s, b = avant ? s : de;
    this.utilisees = new Set([2 * a, 2 * a + 1, 2 * b, 2 * b + 1]);
    const r = this.page(2 * a + 1), v = this.page(2 * b);
    this.recto.material.map = r.tex; this.verso.material.map = v.tex; this.recto.material.needsUpdate = this.verso.material.needsUpdate = true;
    this.poser(this.gauche, 2 * a); this.poser(this.droite, 2 * b + 1);
    this.recto.visible = this.verso.visible = true;
    const pas = t => { const u = avant ? t : 1 - t; this.niveaux(a + (b - a) * u); this.courber(u, a, b); if (t >= 1) this.montrer(s); };
    pas(0); return pas;
  }
  courber(u, a, b) {
    const th = u * Math.PI, P = this.geo.attributes.position, C = this.geo.attributes.color, N = this.N, ds = LP / N, y0 = this.epaisseurs(a)[1], y1 = this.epaisseurs(b)[0];
    let x = 0, y = y0 + (y1 - y0) * u + .0012;
    for (let i = 0; i <= N; i++) {
      const q = i / N, ph = th - Math.sin(th) * 1.05 * (q - .25) * (u < .5 ? 1 : .8);
      if (i) { x += Math.cos(ph) * ds; y = Math.max(.001, y + Math.sin(ph) * ds); }
      const l = 1 - .3 * Math.sin(th) * Math.abs(Math.sin(ph));
      for (let j = 0; j < 2; j++) { P.setXYZ(i * 2 + j, x, y, (j - .5) * HP); C.setXYZ(i * 2 + j, l, l, l); }
    }
    P.needsUpdate = C.needsUpdate = true; this.demander();
  }
}
