/* Le journal posé sur le bureau : ses pages (dessinées sur des canvas) et le geste de les tourner. */
import * as T from "./three.module.min.js";
import { toile, texture, papier, ecrire, filet, police, ENCRE, GRIS } from "./dessin.js";
import { Rouleau, blocsDe } from "./rouleau.js";
import { CHAPITRES, RECIT } from "./contenu.js";
import { crayon } from "./crayon.js";

export const LP = .37, HP = .37 * 2000 / 1400, LARGE = LP;      // largeur et hauteur d'une page, en mètres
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
  ecrire(x, "Lire les mots, laisser le vôtre", W * 3 / 4 - G / 2, 1784, { taille: 48, style: "italic", couleur: GRIS, align: "center", largeur: 520, ligne: 1.08 });
  z.push({ r: [W / 2, 1674, U / 2, 226], nom: "Livre d'or", act: "livre" });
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
function recit(x, I, soi) {
  ecrire(x, "Son récit", G, 70, { taille: 126, graisse: 500 }); ecrire(x, "par Paul Trân lui-même, en 2013", G, 222, { taille: 60, style: "italic", couleur: GRIS });
  filet(x, G, 320, U, 6); filet(x, G, 331, U, 2);
  ecrire(x, "Faites défiler le texte, touchez-le pour le lire en plus gros", W / 2, H - 92, { taille: 46, style: "italic", couleur: GRIS, align: "center" });
  const z = [{ r: [0, 340, W, H - 340], nom: "Lire son récit", act: "recit" }];
  z.rouleau = soi.recit ||= new Rouleau([G, 356, U + 34, H - 356 - 110]).composer(x, blocsDe(RECIT, 68)); return z;
}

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

/* ---------- Le sommaire détaché ----------
   Dès qu'on dépasse le sommaire, sa page se détache, rapetisse et reste à cheval sur le bord gauche du journal :
   on change de chapitre en la touchant. Sur téléphone, elle se resserre en un marque-page (chiffre et année). */
const chapitreDe = s => 2 * s >= NB ? -1 : DEBUT_CHAPITRE.findLastIndex(n => n <= 2 * s);
const MARQUE = { large: { k: .62, l: .62 * LP, h: .62 * HP, bord: .028, W: 980, H: 1400 }, etroit: { l: .085, h: .42, bord: .016, W: 300, H: 1482 } };
/* Entre les mains de Thinh, il est calé en haut du bord, et la main gauche descend un peu (main) pour ne pas le cacher */
const EN_MAINS = { large: { ...MARQUE.large, haut: .045, main: .115 }, etroit: { ...MARQUE.etroit, l: .061, h: .3, bord: .012, haut: .014, main: .125 } };
export const debordMarque = etroit => { const m = etroit ? MARQUE.etroit : MARQUE.large; return m.l - m.bord; };
function dessinerMarque(x, etroit, ici) {
  const { W: w, H: h } = etroit ? MARQUE.etroit : MARQUE.large; let z; x.save(); papier(x, w, h);
  const fond = (X, Y, l, e, b) => { x.fillStyle = "rgba(35,34,34,.1)"; x.fillRect(X, Y, l, e); x.fillStyle = ENCRE; x.fillRect(X, Y, b, e); };
  if (etroit) {
    const c = (h - 132) / CHAPITRES.length; ecrire(x, "Sommaire", w / 2, 34, { taille: 62, style: "italic", align: "center", largeur: w }); filet(x, 24, 128, w - 48, 5);
    z = CHAPITRES.map((q, i) => { const y = 132 + i * c; if (i === ici) fond(0, y, w, c, 14); ecrire(x, ROMAIN[i], w / 2, y + 34, { taille: 124, graisse: 500, align: "center", largeur: w }); ecrire(x, q.annees.match(/\d{4}/)?.[0] || "", w / 2, y + 172, { taille: 60, align: "center", largeur: w, couleur: GRIS }); if (i) filet(x, 24, y, w - 48, 2); return { r: [0, y, w, c], act: "chapitre", i }; });
    z.push({ r: [0, 0, w, 132], act: "sommaire" });
  } else {
    const k = w / W; x.scale(k, k); if (ici >= 0) fond(0, 346 + ici * 306, W, 298, 22);
    z = [...sommaire(x).map(q => ({ ...q, r: q.r.map(v => v * k) })), { r: [0, 0, w, 340 * k], act: "sommaire" }];
  }
  x.restore(); x.strokeStyle = "rgba(35,34,34,.55)"; x.lineWidth = 4; x.strokeRect(2, 2, w - 4, h - 4); return z;
}

/* ---------- Le journal en volume ---------- */
/* mains : le même journal, plus mince et courbé, tenu à la main (lecture.js) ; ses pages sont dessinées en petit tant qu'on ne les lit pas */
const pli = x => .3 * x * x;
export class Journal {
  constructor(scene, ombre, demander, mains = false, { pages = PAGES, l: LP = LARGE, x: X = 0, z = -2.43, livre = null } = {}) {
    const HP = LP * H / W; Object.assign(this, { LP, HP, X, pages, livre, nb: pages.length - 1 });
    this.demander = demander; this.mains = mains; this.fin = mains ? .4 : 1; this.groupe = new T.Group(); this.groupe.position.set(X, livre ? .7645 : .7605, z); scene.add(this.groupe);
    this.ouvert = 0; this.memoire = new Map(); this.feuille = null;      // ouvert = numéro de la double page (0 = la une)
    this.maxS = this.nb / 2;
    const plats = [-1, 1].map(c => { const g = new T.PlaneGeometry(LP, HP, mains ? 14 : 1, 1).rotateX(-Math.PI / 2), p = g.attributes.position; if (mains) for (let i = 0; i < p.count; i++) p.setY(i, pli(p.getX(i) + c * LP / 2)); return g; });
    const page = x => { const m = new T.Mesh(plats[x > 0 ? 1 : 0], new T.MeshBasicMaterial()); m.position.x = x; this.groupe.add(m); return m; };
    this.droite = page(LP / 2); this.gauche = page(-LP / 2);
    /* Le livre d'or a une couverture rigide, qui dépasse un peu autour des pages */
    if (livre) this.plats = [-1, 1].map(c => { const m = new T.Mesh(new T.BoxGeometry(LP + .005, .0035, HP + .01), crayon(new T.MeshLambertMaterial({ color: livre.cuir }))); m.position.set(c * (LP + .005) / 2, -.0017, 0); this.groupe.add(m); return m; });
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
    /* Le sommaire détaché : p = 0 posé à sa place dans le journal, 1 rangé sur le côté ; op = présence */
    const mq = this.marque = { g: new T.Group(), p: 0, butP: 0, op: 0, butOp: 0, x: 0, butX: 0, cle: "", zones: [], surPlace: false }, bas = () => new T.PlaneGeometry(1, 1, mains ? 24 : 1, 1).rotateX(-Math.PI / 2);
    mq.page = new T.Mesh(bas(), new T.MeshBasicMaterial({ transparent: true })); mq.page.visible = false; mq.page.renderOrder = 21;
    mq.ombre = new T.Mesh(bas(), new T.MeshBasicMaterial({ map: ombre, transparent: true, depthWrite: false })); mq.ombre.scale.set(1.42, 1, 1.42); mq.ombre.position.set(.02, -.0008, .014); mq.ombre.renderOrder = 20;
    mq.g.add(mq.ombre, mq.page); mq.g.visible = false; this.groupe.add(mq.g); if (mains) mq.page.frustumCulled = mq.ombre.frustumCulled = false;
    { const [c, x] = toile(70, 100); papier(x, 70, 100); this.blanc = texture(c); }
    /* Tenu à la main, on voit aussi le dehors : la une et le dos */
    if (mains) this.dehors = [[-LP / 2, 1], [LP / 2, this.nb]].map(([x, n], i) => { const g = plats[i].clone(), u = g.attributes.uv; for (let k = 0; k < u.count; k++) u.setX(k, 1 - u.getX(k)); g.attributes.normal.array.forEach((v, k, a) => { a[k] = -v; }); const p = this.peindre(n, .4), m = new T.Mesh(g, new T.MeshBasicMaterial({ map: p.tex, side: T.BackSide })); m.position.set(x, -.002, 0); this.groupe.add(m); return m; });
    this.montrer(mains ? 1 : 0);
  }
  /* Tenu à la main : pages nettes pendant qu'on lit par ses yeux, petites le reste du temps */
  affiner(oui) { const f = oui ? 1 : .4; if (f === this.fin) return; this.fin = f; const vieilles = [...this.memoire.values()]; this.memoire.clear(); this.montrer(this.ouvert); for (const v of vieilles) { v.tex.dispose(); v.tex.image.width = 0; } }
  /* Où doit être le sommaire quand on regarde la double page s (cote : page vue sur téléphone) */
  marquer(s, etroit, cote) {
    if (this.livre) return;
    const { LP } = this, m = this.marque, surPlace = s === 1 && (!etroit || !cote), voulu = s > 1 || (s === 1 && !surPlace), d = (this.mains ? EN_MAINS : MARQUE)[etroit ? "etroit" : "large"];
    m.d = d; m.butX = (etroit && cote && s < this.maxS ? 0 : -LP) + d.bord - d.l / 2;
    if (voulu) {
      const ici = chapitreDe(s), cle = `${etroit} ${ici}`;
      if (cle !== m.cle) { m.cle = cle; const [c, x] = toile(d.W, d.H); m.zones = dessinerMarque(x, etroit, ici); m.page.material.map?.dispose(); m.page.material.map = texture(c); m.page.material.needsUpdate = true; }
      if (!m.op) { m.x = m.butX; m.p = m.surPlace ? 0 : 1; m.op = m.surPlace ? 1 : 0; }
      m.butP = 1; m.butOp = 1;
    } else if (m.op) { if (surPlace) m.butP = 0; else m.butOp = 0; }
    m.surPlace = surPlace; this.placerMarque();
  }
  /* On ne lit plus ce journal : son sommaire détaché s'efface */
  demarquer() { this.marque.butOp = 0; this.marque.surPlace = false; }
  vivre(dt, net) {
    const m = this.marque; if (!m.op && !m.butOp) return; const vers = (v, b, k) => net ? b : v < b ? Math.min(b, v + dt * k) : Math.max(b, v - dt * k);
    const avant = m.p + m.op * 2 + m.x; m.p = vers(m.p, m.butP, .95); m.op = vers(m.op, m.butOp, 1.8); m.x = net || Math.abs(m.butX - m.x) < .0005 ? m.butX : m.x + (m.butX - m.x) * (1 - Math.exp(-dt * 5));
    if (!m.butP && !m.p) m.op = m.butOp = 0;
    if (avant !== m.p + m.op * 2 + m.x || m.tourne !== this.recto.visible) this.placerMarque();
  }
  placerMarque() {
    const { LP, HP } = this, m = this.marque, { p, op, d } = m, e = p * p * p * (p * (6 * p - 15) + 10), mix = (a, b) => a + (b - a) * e; m.tourne = this.recto.visible;
    m.g.visible = m.page.visible = op > 0; const g = this.gauche; if (g.userData.page?.n === 2) g.material.map = op > 0 ? this.blanc : g.userData.page.tex;
    if (op > 0) {
      m.g.position.set(mix(-LP / 2, m.x), .0165 + .05 * Math.sin(Math.PI * e), mix(0, this.mains ? (d.h - HP) / 2 + d.haut : -.012)); m.g.rotation.y = .035 * e; m.g.scale.set(mix(LP, d.l), 1, mix(HP, d.h));
      if (this.mains) this.galber(m);
      m.page.material.opacity = op; m.ombre.material.opacity = .85 * op * Math.min(1, e * 3);
      m.page.material.depthTest = m.ombre.material.depthTest = !m.tourne;      // la feuille qui tourne passe dessous
    }
    this.demander();
  }
  /* Tenu à la main, le sommaire suit la courbe des pages et la prolonge au-delà du bord ; son ombre s'arrête au papier */
  galber({ g, page, ombre }) {
    const { LP, HP } = this, X = g.position.x, l = g.scale.x, Z = g.position.z, h = g.scale.z, sin = Math.sin(g.rotation.y), leve = g.position.y - .0165, courbe = x => x < -LP ? pli(LP) - .6 * LP * (x + LP) : pli(x); g.position.y = 0;
    for (const [m, haut] of [[page, .0036], [ombre, .0022]]) {
      const P = m.geometry.attributes.position, U = m.geometry.attributes.uv, k = m.scale.x, dx = m.position.x, kz = m.scale.z, dz = m.position.z; m.position.y = 0;
      for (let i = 0, n = P.count / 2; i < 2 * n; i++) {
        let v = i < n ? -.5 : .5, b = h * (dz + kz * v), a = l * (dx + k * (i % n / (n - 1) - .5));      // a, b : dans le sommaire, à peine tourné
        if (m === ombre) { b = Math.max(b, -HP / 2 - Z); v = (b / h - dz) / kz; a = Math.max(a, -LP - X - b * sin); }
        const u = (a / l - dx) / k; P.setXYZ(i, u, courbe(X + a + b * sin) + haut + leve, v); U.setXY(i, u + .5, .5 - v);
      }
      P.needsUpdate = U.needsUpdate = true; m.geometry.computeBoundingSphere();
    }
  }
  /* Texture d'une page ; dessinée tout de suite, puis complétée quand ses images arrivent */
  page(n) {
    if (n < 1 || n > this.nb) return null;
    let p = this.memoire.get(n);
    if (p) { this.memoire.delete(n); this.memoire.set(n, p); return p; }
    p = this.peindre(n, this.fin);
    this.memoire.set(n, p);
    /* On ne garde que quelques pages : la mémoire d'un téléphone est comptée */
    for (const [k, v] of this.memoire) { if (this.memoire.size <= 7) break; if (k === n || this.utilisees?.has(k)) continue; v.tex.dispose(); v.tex.image.width = 0; this.memoire.delete(k); }
    return p;
  }
  peindre(n, fin) {
    const [c, x] = toile(W * fin, H * fin), f = this.pages[n], p = { zones: [], tex: texture(c), n }; x.scale(fin, fin);
    const fond = I => { papier(x, W, H); if (I) p.zones = f(x, I, this) || []; const g = x.createLinearGradient(n % 2 ? 0 : W, 0, n % 2 ? 90 : W - 90, 0); g.addColorStop(0, "rgba(35,34,34,.26)"); g.addColorStop(1, "rgba(35,34,34,0)"); x.fillStyle = g; x.fillRect(0, 0, W, H); }, fait = () => { p.tex.needsUpdate = true; this.demander(); };
    const peindre = I => { fond(I); p.rouleau = p.zones.rouleau?.attacher(x, () => fond(), fait); fait(); };
    peindre(() => null);
    if (f.images?.length) Promise.all(f.images.map(image)).then(l => { if (!c.width) return; const t = new Map(f.images.map((s, i) => [s, l[i]])); peindre(s => t.get(s)); });
    return p;
  }
  /* Les pages ont changé (un mot ajouté au livre d'or) : on les redessine, ouvert à la double page s */
  renouveler(s) { this.nb = this.pages.length - 1; this.maxS = this.nb / 2; const vieilles = [...this.memoire.values()]; this.memoire.clear(); this.montrer(s); for (const v of vieilles) { v.tex.dispose(); v.tex.image.width = 0; } }
  poser(m, n) { const p = this.page(n); m.visible = !!p; if (p) { m.material.map = p.tex; m.material.needsUpdate = true; } m.userData.page = p; if (m === this.gauche && this.marque) this.placerMarque(); }
  epaisseurs(s) { const t = this.mains ? .0012 : this.livre ? this.livre.epaisseur : .013, d = Math.max(.0004, t * (1 - s / this.maxS)), g = Math.max(.0004, t * s / this.maxS); return [g, d]; }
  montrer(s) {
    this.ouvert = s; this.utilisees = new Set([2 * s, 2 * s + 1]);
    this.poser(this.gauche, 2 * s); this.poser(this.droite, 2 * s + 1); this.niveaux(s);
    this.recto.visible = this.verso.visible = false; this.demander();
  }
  niveaux(s, g = this.gauche.visible, d = this.droite.visible) {
    /* Fermé, il est centré sur sa place ; il glisse d'une demi-page quand on l'ouvre */
    if (!this.mains) this.groupe.position.x = this.X - this.LP / 2 * (1 - Math.min(1, s)); if (this.plats) this.plats[0].visible = s > .5;
    const [eg, ed] = this.epaisseurs(s); if (this.mains) { this.dehors[0].visible = g; this.dehors[1].visible = d; }
    for (const [pile, page, omb, e, v] of [[this.pileG, this.gauche, this.ombreG, eg, g], [this.pileD, this.droite, this.ombreD, ed, d]]) { pile.visible = omb.visible = v && !this.mains; pile.scale.y = e; pile.position.y = e / 2; page.position.y = e + .0004; }
  }
  get yPage() { return this.groupe.position.y + .01; }
  /* Le bord libre de la feuille qui tourne */
  get bordFeuille() { const p = this.geo.attributes.position, i = this.N * 2; return [p.getX(i), p.getY(i)]; }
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
    const pas = t => { const q = this.mains ? this.mains.geste(t, avant) : t, u = avant ? q : 1 - q; this.niveaux(a + (b - a) * u); this.courber(u, a, b); if (this.mains) this.mains.suivre(t, avant); if (t >= 1) this.montrer(s); };
    pas(0); return pas;
  }
  courber(u, a, b) {
    const { LP, HP } = this, th = u * Math.PI, P = this.geo.attributes.position, C = this.geo.attributes.color, N = this.N, ds = LP / N, y0 = this.epaisseurs(a)[1], y1 = this.epaisseurs(b)[0];
    let x = 0, y = y0 + (y1 - y0) * u + .0012;
    for (let i = 0; i <= N; i++) {
      const q = i / N, ph = th - Math.sin(th) * 1.05 * (q - .25) * (u < .5 ? 1 : .8);
      if (i) { x += Math.cos(ph) * ds; y = Math.max(.001, y + Math.sin(ph) * ds); }
      const l = 1 - .3 * Math.sin(th) * Math.abs(Math.sin(ph));
      for (let j = 0; j < 2; j++) { P.setXYZ(i * 2 + j, x, y + (this.mains ? pli(x) : 0), (j - .5) * HP); C.setXYZ(i * 2 + j, l, l, l); }
    }
    P.needsUpdate = C.needsUpdate = true; this.demander();
  }
}
