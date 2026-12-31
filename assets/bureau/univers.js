/* Se déplacer dans le bureau de Paul : caméra, doigts, clavier, et ce qui s'ouvre quand on touche. */
import * as T from "./three.module.min.js";
import { construirePiece, PIECE, OBSTACLES, BUREAU, ORDI, CUISINE, PORTE, OBSTACLES_CUISINE } from "./piece.js";
import { RADIOS } from "./musique.js";
import { Rouleau, blocsDe } from "./rouleau.js";
import { CANAPE } from "./objets.js";
import { Journal, pageChapitre, debordMarque } from "./journal.js";
import { toile, texture, papier, ecrire, filet, police, alea, ENCRE, GRIS } from "./dessin.js";
import { CHAPITRES, RECIT, DISCOURS } from "./contenu.js";
import { MESSAGES, ajouterMessage } from "./messages.js";
import { ouvrirPlume, plumeOuverte } from "./plume.js";
import { PAGES_LIVRE, RELIURE, composerLivre, pageAEcrire, pageMot, nomDe, dateFr, photosDe, rencontre } from "./livre.js";
import { crayon, ecran } from "./crayon.js";
import { Lecture } from "./lecture.js";
import { Chat } from "./chat.js";
import { INTERRUPTEURS } from "./lumieres.js";

const $ = id => document.getElementById(id);
const doux = matchMedia("(prefers-reduced-motion: reduce)");
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const rad = Math.PI / 180;
const TEL = { x: .965, z: -2.5, a: -.16 };
const ECRIRE = { texte: "✎ Laisser un mot", href: "mots-souvenirs.html#partager" };
/* ---------- Scène ---------- */
const canvas = $("scene");
const rendu = new T.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
rendu.shadowMap.enabled = true; rendu.shadowMap.type = T.PCFSoftShadowMap; rendu.shadowMap.autoUpdate = false; rendu.shadowMap.needsUpdate = true;
const scene = new T.Scene(); scene.background = new T.Color("#fbfaf8"); scene.userData.ombrer = () => { rendu.shadowMap.needsUpdate = true; };
const cam = new T.PerspectiveCamera(60, 1, .03, 130); cam.rotation.order = "YXZ";
let mode = "attente", sale = true;
const demander = () => { sale = true; };
const images = new T.TextureLoader(); let imagesAttendues = 0; images.manager.onStart = images.manager.onProgress = (u, faites, total) => { imagesAttendues = total - faites; }; images.manager.onLoad = () => { imagesAttendues = 0; };
const charger = u => { const t = images.load(u, demander); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 4; return t; };
await Promise.race([Promise.all(["400 40px", "500 40px", "italic 400 40px"].map(f => document.fonts.load(`${f} "EB Garamond"`, "Thinhâêœ")).concat(["400", "600", "700"].map(g => document.fonts.load(`${g} 30px "Nunito Sans"`, "Gmailéî")))).catch(() => {}), new Promise(r => setTimeout(r, 4000))]);
const piece = construirePiece(scene, charger, demander);
/* Deux exemplaires du journal : sur le bureau, et entre les mains de Thinh ; « journal » est celui qu'on lit */
const surBureau = new Journal(scene, piece.ombre, demander), thinh = piece.objets.find(o => o.voile), lecture = new Lecture(thinh, piece.ombre, charger, demander);
let journal = surBureau;
/* Le livre d'or, à droite des discours, avec le courrier et le téléphone : il s'ouvre et se feuillette comme le journal */
const LIVRE = { x: .775, z: -2.21, l: .2 }, livre = new Journal(scene, piece.ombre, demander, false, { ...LIVRE, pages: PAGES_LIVRE, livre: RELIURE });
const relie = () => journal !== surBureau;      // le livre d'or et le journal que tient Thinh restent ouverts : ni une, ni dos

/* ---------- Feuilles de papier (discours, mots, cadres) ---------- */
const plan = (l, h, map, o = {}) => new T.Mesh(new T.PlaneGeometry(l, h), new T.MeshBasicMaterial({ map, ...o }));
const ombreSous = (l, h, op = .75) => { const o = plan(l * 1.42, h * 1.42, piece.ombre, { transparent: true, depthWrite: false, opacity: op }); crayon(o.material, "ombre"); return o; };
const plein = color => crayon(new T.MeshLambertMaterial({ color }));
const cibles = [];       // tout ce qui se touche : { mesh, act(uv) }

/* La petite feuille des discours, à côté du journal */
const FEUILLE = { l: .2, h: .2 * 1300 / 920, x: .49, z: -2.4, r: -.06 };
const zonesFeuille = []; let feuilleDiscours;
{
  const g = new T.Group(); g.position.set(FEUILLE.x, BUREAU.y + .0008, FEUILLE.z); g.rotation.set(-Math.PI / 2, 0, FEUILLE.r); scene.add(g);
  const [c, x] = toile(920, 1300); papier(x, 920, 1300);
  const serre = DISCOURS.length > 3, tn = serre ? 60 : 80, ecart = serre ? 24 : 46;   // au-delà de trois noms, tout se resserre ; chaque nom suit le précédent
  let y = ecrire(x, "Église protestante unie de Pentemont-Luxembourg, Paris 7e", 460, serre ? 56 : 80, { taille: serre ? 34 : 44, style: "italic", couleur: GRIS, align: "center", largeur: serre ? 860 : 760 });
  y = ecrire(x, `Discours d'adieu${serre ? " " : "\n"}du 18.12.2026`, 460, y + (serre ? 16 : 34), { taille: serre ? 64 : 100, graisse: 500, align: "center", ligne: 1.08 }); filet(x, 370, y + (serre ? 18 : 34), 180, 3); y += serre ? 52 : 100;
  DISCOURS.forEach((d, i) => {
    const Y = y, long = d.lien.length > 24, b = ecrire(x, d.nom, 460, Y, { taille: tn, graisse: 500, align: "center", largeur: 860 }); x.font = police(tn, "", 500); const w = x.measureText(d.nom).width; filet(x, 460 - w / 2, b + 2, w, serre ? 2 : 3);
    y = ecrire(x, d.lien, 460, b + (serre ? 8 : 14), { taille: serre ? 38 : long ? 46 : 60, style: "italic", couleur: GRIS, align: "center", largeur: serre ? 700 : 760 }) + ecart;
    zonesFeuille.push({ r: [0, Y - ecart / 2, 920, y - Y], nom: `Discours ${/^[HAEIOUÉ]/.test(d.nom) ? "d'" : "de "}${d.nom}, ${d.lien}`, act: "lireDiscours", i });
  });
  ecrire(x, "Touchez un nom pour lire le discours", 460, serre ? 1226 : 1190, { taille: serre ? 38 : 48, couleur: GRIS, align: "center", largeur: 840 });
  const dessous = plan(FEUILLE.l, FEUILLE.h, null, { color: 0xe4e2df }); dessous.rotation.z = .07; dessous.position.set(.008, -.005, .0004);
  const o = ombreSous(FEUILLE.l, FEUILLE.h); o.position.set(.004, -.004, .0001); o.renderOrder = -1;
  const f = plan(FEUILLE.l, FEUILLE.h, texture(c)); f.position.z = .0012; g.add(o, dessous, f); feuilleDiscours = f;
  cibles.push({ mesh: f, act: uv => vue?.type === "feuille" ? toucherZone(zonesFeuille, uv, 920, 1300) : allerFeuille() });
}
/* Le chat : il contourne le canapé et la chaise, que le visiteur traverse */
const chat = new Chat(scene, piece.ombre, PIECE, [...OBSTACLES, [CANAPE.x - CANAPE.l / 2, CANAPE.x + CANAPE.l / 2, CANAPE.z - CANAPE.p / 2, CANAPE.z + CANAPE.p / 2], [-.3, .3, -1.75, -1.1]]);
cibles.push({ mesh: chat.touche, act: () => { chat.saluer(); aider("Le chat vous regarde et ronronne"); } });
/* Les objets de Paul : on les touche pour s'en approcher ; le canapé, pour s'y asseoir */
const invisible = new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false });
const toucheur = ([l, h, p], c, a, act, cuisine, voile, efface) => { const m = new T.Mesh(new T.BoxGeometry(l, h, p), invisible); m.position.set(...c); m.rotation.y = a; scene.add(m); cibles.push({ mesh: m, act, cuisine, voile, efface }); };
for (const o of piece.objets) toucheur(o.t, o.c, o.p < -.5 ? o.a : 0, () => mode === "objet" && vue.o === o ? (o === thinh ? prendreSaPlace() : o.digicode ? toucherDigicode() : reculer()) : o.livre ? allerLivre() : allerObjet(o), o.cuisine, o.voile, o.efface);
toucheur([PORTE.x1 - PORTE.x0, PORTE.h, .1], [(PORTE.x0 + PORTE.x1) / 2, PORTE.h / 2, PORTE.z - .06], 0, () => dansCuisine() ? sortirCuisine() : allerCuisine());
cibles.push({ mesh: piece.carnet.zone, act: ouvrirCarnet, cuisine: true });
toucheur([CANAPE.l, .8, CANAPE.p], [CANAPE.x, .42, CANAPE.z], 0, asseoir);
for (const [x, y, z, a] of INTERRUPTEURS) toucheur([.34, .34, .1], [x, y, z], a, basculer);
/* Le téléphone et l'écran de l'ordinateur */
let telephone;      // relit les messages quand il y en a un nouveau
{
  /* Tous les messages défilent dans l'écran du téléphone */
  const [c, x] = toile(700, 1400), tex = texture(c), fond = () => { x.fillStyle = "#f6f5f3"; x.fillRect(0, 0, 700, 1400); }; fond();
  ecrire(x, "Messages", 350, 50, { taille: 84, graisse: 500, align: "center" }); filet(x, 40, 178, 620, 3);
  const blocs = () => MESSAGES.flatMap(m => [{ t: nomDe(m), taille: 56, graisse: 600, apres: 4 }, { t: dateFr(m.date), taille: 42, style: "italic", couleur: GRIS, apres: 10 }, { t: (m.texte || "").replace(/\n+/g, "\n"), taille: 50, apres: 70 }]), fil = new Rouleau([44, 196, 700 - 44 - 20, 1170]).composer(x, blocs()).attacher(x, fond, () => { tex.needsUpdate = true; demander(); });
  telephone = () => fil.composer(x, blocs()).dessiner();
  const t = new T.Group(); t.position.set(TEL.x, BUREAU.y, TEL.z); t.rotation.y = TEL.a; scene.add(t);
  const corps = new T.Mesh(new T.BoxGeometry(.078, .009, .156), plein(0x2a2a2a)); corps.position.y = .0045; const e = plan(.07, .14, tex); e.rotation.x = -Math.PI / 2; e.position.y = .0094;
  const o = ombreSous(.078, .156); o.rotation.x = -Math.PI / 2; o.position.set(.003, .0006, .003); t.add(o, corps, e); cibles.push({ mesh: corps, act: () => ouvrirDoc([{ mesh: corps, c: [TEL.x, BUREAU.y + .0094, TEL.z], l: .078, h: .156, a: TEL.a, p: -88 * rad, rouleau: [fil, 1400 / .14], titre: "Les messages reçus", lien: ECRIRE }]) });
  /* À l'écran, la page d'accueil de wtocreation.org (une image) ; de près, le vrai site prend sa place */
  const m = new T.Group(); m.position.set(ORDI.x, BUREAU.y, ORDI.z); m.rotation.y = ORDI.r; m.scale.setScalar(ORDI.k); scene.add(m); const s = plan(.316, .2, charger("assets/bureau/img/wtocreation.jpg")); s.rotation.x = -.3; s.position.set(0, .1182, -.1522); m.add(s); m.updateMatrixWorld(true);
  cibles.push({ mesh: s, act: () => ouvrirDoc([{ mesh: s, c: s.getWorldPosition(new T.Vector3()).toArray(), l: .316 * ORDI.k, h: .2 * ORDI.k, a: ORDI.r, p: -.3, site: "https://www.wtocreation.org/", lien: { texte: "Nouvel onglet ↗", href: "https://www.wtocreation.org/" } }]) });
}
/* Cadres au mur du fond et à droite */
const cadre = (src, l, h, x, y, z, ry, titre, toileNue) => {
  const bord = toileNue ? .004 : .12;
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = ry; const b = new T.Mesh(new T.BoxGeometry(l + bord, h + bord, .035), plein(0x4a4a4a)), p = plan(l + bord / 2, h + bord / 2, null, { color: 0xfbfaf8 }), i = plan(l, h, charger(src));
  b.position.z = .018; p.position.z = .0365; i.position.z = .038; const o = ombreSous(l + bord, h + bord, .5); o.position.set(.02, -.03, .002); g.add(o, b, p, i); scene.add(g);
  const k = l > .3 && !toileNue ? .12 : .01; cibles.push({ mesh: i, act: () => ouvrirDoc([{ mesh: i, c: [x, y, z], l: l + k, h: h + k, a: ry, p: 0, titre, loupe: true }]) });
};
{
  const ph = n => CHAPITRES.flatMap(c => c.photos).find(p => p.src.endsWith(n));
  /* Le triptyque aux cavaliers, au-dessus du canapé : trois toiles sans cadre */
  { const l = 2.42, h = l * 984 / 2998; cadre("assets/bureau/img/cavaliers.jpg", l, h, CANAPE.x, 1.76, PIECE.z1, Math.PI, "Les cavaliers, triptyque", true); }
  /* Thinh le dragon et Brigitte : au mur du fond, au-dessus du fauteuil, à la hauteur du triptyque */
  cadre("assets/bureau/img/dragon.jpg", 1.08, 1.08 * 1359 / 2048, 2.72, 1.76, PIECE.z1, Math.PI, "Thinh le dragon et Brigitte");
  /* Ses décorations, remises à Paris le 3 juillet 1992 : au mur du fond, entre la porte et le triptyque */
  /* Les deux portraits, au mur de droite, juste à droite de l'étagère */
  cadre("assets/bureau/img/portrait-double.jpg", 1.5, 1.5 * 1025 / 2400, PIECE.x1, 1.75, 2.55, -Math.PI / 2, "Portraits dessinés de Paul Trân Van Thinh");
  /* La photo de famille, au mur de droite, à côté de la fenêtre et au-dessus de l'imprimante */
  { const p = ph("cahier-60.jpg"), h = .56; if (p) cadre(p.src, h * p.w / p.h, h, PIECE.x1, 1.72, -2.3, -Math.PI / 2, p.legende); }
}

/* ---------- Le mur des mots ---------- */
/* Un PDF envoyé par un visiteur : on montre sa première page, avec un lien vers le document entier */
const lienPdf = u => /\/upload\/pg_1,f_jpg[^/]*\//.test(u) ? { texte: "Ouvrir le document (PDF)", href: u.replace(/\/upload\/pg_1,f_jpg[^/]*\//, "/upload/").replace(/\.jpg$/i, ".pdf") } : null;
const mots = [];          // { m, z, y, l, h, g }
function accrocherMots() {
  for (const { g, mesh } of mots.splice(0)) { scene.remove(g); mesh.material.map.dispose(); mesh.material.map.image.width = 0; cibles.splice(cibles.findIndex(c => c.mesh === mesh), 1); }
  const tous = MESSAGES, n = tous.length, rangs = n <= 5 ? 1 : n <= 14 ? 2 : 3, col = Math.max(4, Math.ceil(n / rangs)), large = Math.min(rangs === 1 ? .92 : rangs === 2 ? .68 : .5, 6 / col - .1), pas = Math.min(6.1 / col, large + .42);
  tous.forEach((m, k) => {
    const c = Math.floor(k / rangs), r = k % rangs, W = 900, H = 1180, fin = n > 24 ? .6 : 1, [cv, x] = toile(W * fin, H * fin), tex = texture(cv); x.scale(fin, fin); let rouleau = null; papier(x, W, H);
    if (m) {
      const nb = photosDe(m).length, texte = (m.texte || "").replace(/\n+/g, "\n"), court = texte.length < 90, bas = H - 240; let y = ecrire(x, dateFr(m.date), W - 70, 60, { taille: 40, style: "italic", couleur: GRIS, align: "right" }) + 30;
      const essai = new Rouleau([70, y, W - 140 + 34, bas - y]).composer(x, [{ t: texte }]), long = !court && essai.total > bas - y - (nb ? 200 : 0);
      if (long) { rouleau = essai; const lancer = () => rouleau.attacher(x, () => papier(x, W, H), () => { tex.needsUpdate = true; demander(); }); lancer();
        if (nb) Promise.all(photosDe(m).map(src => new Promise(ok => { const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; }))).then(l => { rouleau.composer(x, [{ t: texte }, ...l.filter(Boolean).map(im => ({ im, h: Math.min(700, (W - 140) * im.height / im.width) }))]); lancer(); }); }
      else { y = ecrire(x, texte, 70, court ? (nb ? 130 : 250) : y, { taille: court ? 86 : 54, largeur: W - 140, ligne: 1.25 });
        if (nb) { const y0 = y + 24, hp = bas - y0, lp = (W - 140 - (Math.min(nb, 3) - 1) * 20) / Math.min(nb, 3); if (hp > 160) photosDe(m).slice(0, 3).forEach((src, i) => { const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => { const e = Math.min(lp / im.width, hp / im.height), w = im.width * e, h = im.height * e; x.drawImage(im, 70 + i * (lp + 20) + (lp - w) / 2, y0 + (hp - h) / 2, w, h); tex.needsUpdate = true; demander(); }; im.src = src; }); } }
      filet(x, 70, H - 210, 120, 3); ecrire(x, nomDe(m), 70, H - 190, { taille: 66, graisse: 500, largeur: W - 140, max: 1 }); ecrire(x, m.lien || rencontre(m), 70, H - 108, { taille: 48, style: "italic", couleur: GRIS, largeur: W - 140, max: 1 });
    } else { x.strokeStyle = "rgba(35,34,34,.4)"; x.setLineDash([16, 14]); x.lineWidth = 4; x.strokeRect(50, 50, W - 100, H - 100); ecrire(x, "Votre mot,\nici", W / 2, 230, { taille: 130, style: "italic", align: "center", ligne: 1.1 }); ecrire(x, "Laisser un message ou des photos", W / 2, 610, { taille: 58, align: "center", largeur: 640, couleur: GRIS }); }
    const h = large * H / W, z = ((col - 1) / 2 - c) * pas + .3, y = rangs === 1 ? 1.5 : 1.55 + ((rangs - 1) / 2 - r) * (large * 1.31 + .08), g = new T.Group();
    g.position.set(PIECE.x0 + .004, y + (rangs === 1 ? alea(-.05, .05) : 0), z); g.rotation.set(0, Math.PI / 2, alea(-.035, .035)); scene.add(g);
    const o = ombreSous(large, h, .6); o.position.set(.012, -.02, .002); const f = plan(large, h, tex); f.position.z = .006;
    const punaise = new T.Mesh(new T.SphereGeometry(.013, 14, 10), plein([0x333333, 0x777777, 0xb0b0b0][k % 3])); punaise.position.set(0, h / 2 - .035, .013); g.add(o, f, punaise);
    const mot = { m, mesh: f, k: H / h, y: g.position.y, z, l: large, h, rouleau, g }; mots.push(mot); cibles.push({ mesh: f, act: () => mode === "libre" && pose.x > -1 ? allerMur(mot.z) : lireMot(mots.indexOf(mot)), rouleau: () => mode === "mur" && rouleau ? [rouleau, H / h] : null });
  });
}
accrocherMots();
{
  const [ct, xt] = toile(1600, 300); ecrire(xt, "Vos mots, vos souvenirs", 800, 30, { taille: 170, style: "italic", align: "center", couleur: ENCRE, largeur: 1600 });
  const t = plan(2.5, 2.5 * 300 / 1600, texture(ct), { transparent: true, depthWrite: false }); t.position.set(PIECE.x0 + .003, 2.5, .3); t.rotation.y = Math.PI / 2; scene.add(t);
}

/* ---------- Caméra ---------- */
let W = 1, H = 1, etroit = false, pose = { x: 0, y: 1.6, z: .9, a: 0, p: 0 }, vol = null, vue = null, bouge = null;
const HAUT = 1.6;
/* Sur un appareil qui peine, on dessine un peu moins fin plutôt que de laisser l'image ramer */
let finesse = 1;
function nettete() { const d = Math.min(devicePixelRatio || 1, 2); rendu.setPixelRatio(Math.max(Math.min(1, d), d * finesse)); rendu.setSize(W, H, false); rendu.getDrawingBufferSize(ecran.uTaille.value); ecran.uTrait.value = 2.2 / Math.pow(rendu.getPixelRatio(), .5); demander(); }
const rythme = { n: 0, s: 0 };
function mesurer(ms) {
  if (ms > 400) return; rythme.n++; rythme.s += ms; if (rythme.n < 14) return;
  const moy = rythme.s / rythme.n; rythme.n = rythme.s = 0; if (moy > 48 && rendu.getPixelRatio() > 1) { finesse *= .8; nettete(); }
}
/* On mesure la toile elle-même : quand on retourne un iPhone, la fenêtre annonce encore un moment son ancienne taille, et l'image restait resserrée */
let mesure = "";
function taille() {
  const l = rendu.domElement.clientWidth || innerWidth, h = rendu.domElement.clientHeight || innerHeight, m = [l, h, devicePixelRatio].join(); if (m === mesure) return;
  mesure = m; W = l; H = h; etroit = W / H < 1.05;
  nettete();
  cam.aspect = W / H; cam.fov = etroit ? 72 : 56; cam.updateProjectionMatrix();
  if (journal.ouvert) journal.marquer(journal.ouvert, etroit, cote);
  if (vue) { vol = null; revoir(); placer(cadrer(vue)); poserSite(); } demander();
}
const placer = p => { pose = { ...p }; cam.position.set(p.x, p.y, p.z); cam.rotation.set(p.p, p.a, 0); demander(); };
/* Où se mettre pour qu'un rectangle (centre, largeur, hauteur) remplisse l'écran, hors marges des boutons */
function cadrer(v) {
  const t = Math.tan(cam.fov * rad / 2), [mh, mb] = v.marges || [16, 16], zoom = v.zoom || 1;
  const d0 = Math.max(v.l / (2 * t * cam.aspect * (etroit ? .94 : .9)), v.h / (2 * t * (H - mh - mb) / H)), d = d0 / zoom;
  const e = new T.Euler(v.p, v.a, 0, "YXZ"), av = new T.Vector3(0, 0, -1).applyEuler(e), hautV = new T.Vector3(0, 1, 0).applyEuler(e), dr = new T.Vector3(1, 0, 0).applyEuler(e);
  const dec = (mh - mb) / H * d * t, c = new T.Vector3(...v.c).addScaledVector(dr, v.ox || 0).addScaledVector(hautV, (v.oy || 0) + dec).addScaledVector(av, -d);
  v.d0 = d0; return { x: c.x, y: c.y, z: c.z, a: v.a, p: v.p };
}
/* Comme en apesanteur : on part tout doucement, on arrive en se posant */
const lisse = u => { const t = 1 - Math.pow(1 - u, 1.22); return t * t * t * (t * (6 * t - 15) + 10); };
const LENT = 1.18;
/* S'approcher d'un objet et en repartir : deux fois plus lent que les autres mouvements (Seb, 30/12) */
const POSE = 2;
let cible = null, elanMarche = { x: 0, z: 0, a: 0 };       // cible : où la caméra se laisse glisser quand on tire ou qu'on zoome
const glisser = p => { if (doux.matches) return placer(p); cible = { ...p }; demander(); };
/* Pour passer de la table à la pièce, on recule en gardant les yeux sur ce qu'on lisait : le regard se relève
   peu à peu avec la distance, sans jamais balayer le sol. */
function regard(de, a) {
  if (Math.abs(de.p - a.p) < .6 || Math.abs(a.a - de.a) > .9) return null;
  const raide = de.p < a.p ? de : a, plat = raide === de ? a : de, d = Math.max(.02, (raide.y - BUREAU.y) / Math.tan(-raide.p));
  const viser = (q, D) => ({ x: q.x - Math.sin(q.a) * D, y: q.y + Math.tan(q.p) * D, z: q.z - Math.cos(q.a) * D });
  const A = viser(raide, d), B = viser(plat, Math.max(.3, Math.hypot(A.x - plat.x, A.z - plat.z)));
  return raide === de ? [A, B] : [B, A];
}
function voler(but, duree = 1700, fin, pas) {
  const de = { ...pose }, a = { ...but }; a.a = de.a + Math.atan2(Math.sin(but.a - de.a), Math.cos(but.a - de.a)); cible = null; elanMarche = { x: 0, z: 0, a: 0 };
  if (doux.matches || duree <= 0) { vol = null; placer(a); pas?.(1); fin?.(); return; }
  const yeux = regard(de, a), dist = Math.hypot(a.x - de.x, a.z - de.z), bosse = !yeux && dist > .8 ? Math.max(0, Math.max(HAUT, a.y, de.y) - Math.max(a.y, de.y)) * .9 : 0;
  vol = { de, a, t0: performance.now(), duree: duree * LENT, fin, pas, bosse, yeux }; demander();
}
function volSuite(t) {
  const u = Math.max(0, Math.min(1, (t - vol.t0) / vol.duree)), e = u >= 1 ? 1 : vol.vif ? 1 - Math.pow(1 - Math.pow(u, 1.3), 3) : lisse(u), { de, a, yeux } = vol, m = k => de[k] + (a[k] - de[k]) * e, q = { x: m("x"), y: m("y") + Math.sin(e * Math.PI) * vol.bosse, z: m("z"), a: m("a"), p: m("p") };
  if (yeux && e > 0 && e < 1) { const [A, B] = yeux, l = k => A[k] + (B[k] - A[k]) * e; q.p = Math.atan2(l("y") - q.y, Math.hypot(l("x") - q.x, l("z") - q.z)); }
  if (vol.arc) { const b = Math.sin(e * Math.PI), [X, Y, Z] = vol.arc; q.x += X * b; q.y += Y * b; q.z += Z * b; } placer(q); vol.pas?.(e); if (u >= 1) finirVol();
}
function finirVol() { const { fin, pas } = vol; vol = null; pas?.(1); fin?.(); }
/* On peut toucher autre chose dès que l'arrivée est presque faite */
function occupe() { if (!vol) return enAttente; if (performance.now() - vol.t0 < vol.duree * .72) return true; finirVol(); return !!vol; }
let enAttente = false;

/* ---------- Modes ---------- */
function changer(m) { if (!["journal", "doc"].includes(m)) { quitterSaPlace(); quitterLivre(); } mode = m; if (m === "doc") $("aide").classList.remove("vu"); document.body.classList.toggle("livre", journal === livre); document.body.classList.toggle("autour", m === "objet" && vue?.o === thinh); document.body.classList.toggle("saplace", lecture.moi); cible = null; assis = false; document.body.dataset.mode = m; if (m !== "libre") { cacherRonds(); $("aide").classList.remove("vu"); arreter(); } majBoutons(); }
let cote = 1, motVu = -1, minuterieAide;     // cote : page regardée sur téléphone (0 gauche, 1 droite)
function vueJournal(s = journal.ouvert) {
  const { LP, HP, X } = journal;
  if (lecture.moi) { const k = lecture.echelle, x = etroit ? (cote ? LP / 2 : -LP / 2) : 0, place = s > 1 || (s === 1 && etroit && cote) ? debordMarque(etroit) + .008 : 0, marge = etroit ? LP * .14 : LP * .3, c = journal.groupe.localToWorld(new T.Vector3(x - Math.max(0, place - marge / 2) / 2, .02, etroit ? .03 : .02)); return { type: "journal", c: c.toArray(), l: ((etroit ? LP : LP * 2) + marge + Math.max(0, place - marge / 2)) * k, h: HP * 1.06 * k, a: lecture.a, p: lecture.p, marges: [66, 84], zoom: 1, ox: 0, oy: 0 }; }
  const y = journal.yPage, z = journal.groupe.position.z, une = s === 0, fin = s === journal.maxS, double = !etroit && !une && !fin;
  const c = X + (double || une ? 0 : fin ? -LP / 2 : cote ? LP / 2 : -LP / 2);
  /* Le sommaire détaché dépasse à gauche : on lui fait de la place */
  const place = journal === livre ? 0 : s > 1 || (s === 1 && etroit && cote) ? debordMarque(etroit) + .008 : 0;
  return { type: "journal", c: [c - place / 2, y, z], l: (double ? LP * 2 : LP) + place, h: HP, a: 0, p: -84 * rad, marges: une ? [70, 90] : [68, 92], zoom: 1, ox: 0, oy: 0 };
}
const vueFeuille = () => ({ type: "feuille", c: [FEUILLE.x, BUREAU.y, FEUILLE.z], l: FEUILLE.l * 1.12, h: FEUILLE.h * 1.04, a: FEUILLE.r, p: -84 * rad, marges: [70, 36], zoom: 1, ox: 0, oy: 0 });
const vueMur = z => ({ type: "mur", c: [PIECE.x0, 1.66, z], l: etroit ? 1.25 : 3, h: 2.1, a: Math.PI / 2, p: 0, marges: etroit ? [40, 170] : [20, 20], zoom: 1, ox: 0, oy: 0 });
const vueObjet = o => ({ type: "objet", o, ...(({ c, l, h, a, p }) => ({ c, l, h, a, p }))(o.tour || o), marges: o.marges || [70, 30], zoom: 1, ox: 0, oy: 0 });
/* Autour de Thinh : la vue va et vient lentement d'un profil à l'autre ; en glissant, on la mène soi-même, puis elle reprend */
const ronde = { u: 0, v: 0, main: 0, repos: 0 };
function tournerAutour(dt) {
  const { a, bras } = vue.o.tour, r = ronde;
  if (depart?.bouge) r.repos = 2.5; else if ((r.repos -= dt) < 0 && !doux.matches) { r.v += (1 - r.v) * (1 - Math.exp(-dt * .9)); r.u += dt * r.v * .26; r.main *= Math.exp(-dt * .5); } else r.v = 0;
  const but = a + Math.max(-bras, Math.min(bras, Math.sin(r.u) * bras * .86 + r.main)), ecart = (but - vue.a) * (doux.matches ? 1 : 1 - Math.exp(-dt * 5));
  if (Math.abs(ecart) > 1e-6) { vue.a += ecart; cible = null; placer(cadrer(vue)); }
}
function revoir() { const { zoom, ox, oy } = vue; if (vue.type === "journal") vue = vueJournal(); else if (vue.type === "feuille") vue = vueFeuille(); else if (vue.type === "objet") { const { a } = vue; vue = vueObjet(vue.o); if (vue.o.tour) vue.a = a; } else if (vue.type === "mur") vue = vueMur(vue.c[2]); else if (vue.type === "doc") { if (doc.liste[doc.i].texte) montrer(doc.i, true); else vue = vueDoc(); return; } }

function allerUne() { if (journal.ouvert && (mode === "journal")) return tournerVers(0); cote = 1; journal.montrer(0); vue = vueJournal(0); changer("une"); voler(cadrer(vue)); }
/* Debout devant le bureau, penché sur le journal : c'est là que mène la visite, et là que ramène « Le bureau » */
const devantBureau = () => etroit ? { x: 0, y: 2.6, z: -1.5, a: 0, p: -1.1 } : { x: 0, y: HAUT, z: -1.55, a: 0, p: -.68 };
function allerBureau() { if (dansCuisine()) return sortirCuisine(allerBureau); if (!poste) eteindre(); vue = null; changer("libre"); const loin = Math.hypot(pose.x, pose.z + 1.5); voler(devantBureau(), 1100 + 350 * loin, inviter); }

/* ---------- La visite d'arrivée ----------
   Le dos au mur, sous le triptyque, elle avance tout droit vers le bureau, dans l'axe du journal : regard de face, hauteur constante, sans
   virage ni balancement ; elle passe devant Thinh et ne baisse les yeux qu'à la fin. Un geste suffit pour l'interrompre et marcher. */
const VISITE = [[0, 0, 1.5, 3.42, 0, -.05], [8.6, 0, 1.5, -.55, 0, -.05]], DUREE = 11.6;
let visite = null;
function visiter() { visite = { t: 0 }; changer("visite"); aider("Bienvenue. Touchez l'écran pour vous arrêter et marcher vous-même", 5000); }
function suivreVisite(dt) {
  /* Elle s'élance et se pose en douceur */
  const v = visite, u = v.t; v.t += dt * Math.max(.12, Math.min(1, (u + .3) / 1.6, (DUREE - u) / 1.4)); if (v.t >= DUREE - .02) { visite = null; placer(devantBureau()); changer("libre"); return inviter(); }
  const b = devantBureau(), [, , y0, z0, , p0] = VISITE[0], [t1, , , z1] = VISITE[1], fin = Math.max(0, (v.t - t1) / (DUREE - t1)), e = fin * fin * (3 - 2 * fin);
  placer({ x: 0, y: y0 + (b.y - y0) * e, z: fin ? z1 + (b.z - z1) * fin : z0 + (z1 - z0) * v.t / t1, a: 0, p: p0 + (b.p - p0) * e });
}
/* Le bouton du bas : pendant la visite, il mène droit au journal ; devant la une, il l'ouvre */
function ouvrirLeJournal() { if (mode === "une") return tournerVers(1, etroit ? 0 : 1); visite = null; if (!occupe()) allerJournal(); }
/* On prend la main au milieu de la visite : on reste où l'on est */
function finirVisite() { if (!visite) return; visite = null; changer("libre"); if (!libre(pose.x, pose.z)) degager(); conseiller(); }

/* Au bureau, des ronds battent sur ce qui se touche, jusqu'à ce que le visiteur ait touché quelque chose */
let appris = false, ronds = [], appelJournal = true, journalVu = false;
function inviter() {
  if (appris) return conseiller();
  battre([[FEUILLE.x, BUREAU.y, FEUILLE.z], [LIVRE.x, BUREAU.y, LIVRE.z], [TEL.x, BUREAU.y, TEL.z], [ORDI.x, BUREAU.y + .2, ORDI.z - .05], ...piece.objets.filter(o => !o.cuisine && o.c[2] < -1.8).map(o => o.c)]); if (journalVu || !etroit) aider(journalVu ? "Touchez un objet pour vous en approcher" : "Touchez le journal pour l'ouvrir, ou un objet pour vous en approcher", 12000);
}
/* La même chose sur les titres du journal, la première fois qu'on arrive au sommaire */
function inviterAuJournal() { appelJournal = false; battre([journal.gauche, journal.droite].flatMap(m => m.visible && m.userData.page?.zones || []).filter(z => z.act === "chapitre").map(z => { const [x, y, l, h] = z.r; return place({ ...z, r: [x + l * .85, y, l * .06, h] }).c; }));      // au bout de la ligne, pour ne pas couvrir le titre
  aider("Touchez un titre pour l'ouvrir, ou les flèches pour tourner la page", 5000); }
function battre(points) {
  cacherRonds(); cam.updateMatrixWorld();
  for (const c of points) { const p = new T.Vector3(...c), q = p.clone().project(cam); if (q.z > 1 || Math.abs(q.x) > .9 || Math.abs(q.y) > .8 || ronds.some(r => Math.hypot((r.q.x - q.x) * W, (r.q.y - q.y) * H) < 130)) continue; const b = document.createElement("i"); b.style.animationDelay = `${ronds.length * .28}s`; $("ronds").append(b); ronds.push({ b, p, q }); }
  demander();
}
function cacherRonds() { ronds = []; $("ronds").replaceChildren(); }
/* Tant qu'on n'a pas ouvert le journal posé sur le bureau, son contour bat et son étiquette invite à le toucher */
const contour = $("contour"), coins = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
function montrerJournal() {
  const oui = mode === "libre" && !journalVu && !dansCuisine() && Math.hypot(pose.x - surBureau.X, pose.z + 2.43) < 2.6; contour.classList.toggle("vu", oui); if (!oui) return;
  const pts = coins.map(([i, j]) => { tmp.set(surBureau.X + i * (surBureau.LP / 2 + .008), surBureau.yPage, surBureau.groupe.position.z + j * (surBureau.HP / 2 + .008)).project(cam); return tmp.z < 1 ? `${((tmp.x + 1) / 2 * W).toFixed(1)},${((1 - tmp.y) / 2 * H).toFixed(1)}` : null; });
  if (pts.includes(null)) contour.classList.remove("vu"); else for (const c of contour.children) c.setAttribute("points", pts.join(" "));
}
const placerRonds = () => { for (const { b, p } of ronds) { tmp.copy(p).project(cam); b.style.visibility = tmp.z < 1 ? "" : "hidden"; b.style.left = `${(tmp.x + 1) / 2 * W}px`; b.style.top = `${(1 - tmp.y) / 2 * H}px`; } };
/* Se mettre à la place de Thinh : on passe derrière ses yeux, le journal entre ses mains ; puis on lui rend sa place */
function prendreSaPlace() {
  if (occupe() || lecture.moi) return; lecture.moi = true; journal = lecture.journal; cote = 0; vue = vueJournal(); const but = cadrer(vue); lecture.entrer(but); eteindreSiSeul();
  changer("journal"); voler(but, 2600, () => appelJournal ? inviterAuJournal() : aider(etroit ? "Glissez pour tourner la page" : "Vous voyez le journal par ses yeux. Les flèches tournent la page")); vol && (vol.arc = arc(vol)); majBoutons();
}
function quitterSaPlace() { if (!lecture.moi) return; journal = surBureau; lecture.sortir(); }
function rendreSaPlace() { if (occupe()) return; allerObjet(thinh); vol && (vol.duree = 2600 * LENT, vol.arc = arc(vol)); }
/* Entre lui faire face et être à sa place, on contourne son fauteuil */
function arc({ de, a }) { if (Math.abs(a.a - de.a) < 1.6) return null; const m = (a.a + de.a) / 2; return [Math.sin(m) * .8, .3, Math.cos(m) * .8]; }
const eteindreSiSeul = () => { if (!poste) eteindre(); };
/* Les deux interrupteurs font la même chose */
function basculer() { aider(piece.lumieres.basculer() ? "Lumière éteinte : le bureau est en mode nuit" : "Lumière allumée"); if (mode === "libre") majBoutons(); }
function allerJournal() {
  quitterSaPlace(); quitterLivre(); journalVu = true; vue = vueJournal(); changer(journal.ouvert ? "journal" : "une"); const but = cadrer(vue);
  voler(but, POSE * 1700 + POSE * 380 * Math.max(0, Math.hypot(pose.x - but.x, pose.z - but.z) - 1.5), rappelerRecul);
}
/* Le livre d'or s'ouvre pendant qu'on se penche sur lui, à son sommaire ou à la page n ; il se referme quand on s'en va */
let fermeture = null;
function allerLivre(n = 2) {
  if (occupe()) return; quitterSaPlace(); finirFermeture(); journal = livre; const s = Math.floor(n / 2); cote = n % 2; vue = vueJournal(s); changer("journal"); const pas = livre.tourner(s);
  voler(cadrer(vue), POSE * 2100, () => { majBoutons(); prevoir(); aider(!MESSAGES.length ? "Le livre attend votre mot" : n < pageMot(0) ? "Touchez un nom, ou tournez les pages" : etroit ? "Glissez pour tourner la page" : "Les flèches tournent les pages"); }, pas && (e => pas(Math.max(0, Math.min(1, (e - .3) / .7))))); majBoutons(s);
}
/* Laisser un mot : le livre s'ouvre à sa page blanche, et une feuille s'en soulève pour qu'on y écrive (plume.js) */
function ecrireUnMot() {
  if (occupe() || plumeOuverte()) return; const n = pageAEcrire();
  if (mode === "doc") { if (doc.volet) doc.volet.but = 0; document.body.classList.remove("seul"); $("lecture").innerHTML = ""; doc = null; }      // on vient du téléphone
  if (journal === livre && mode === "journal") allerPage(n); else allerLivre(n);
  const ouvrir = () => { if (journal === livre && mode === "journal") ouvrirPlume(surEcran(n % 2 ? livre.droite : livre.gauche), { envoye: recevoirMot, ferme: rangerPlume }); };
  if (vol) { const { fin } = vol; vol.fin = () => { fin?.(); ouvrir(); }; } else ouvrir();
}
/* Le rectangle qu'une page du livre occupe à l'écran */
function surEcran(m) {
  cam.updateMatrixWorld(); m.updateWorldMatrix(true, false); const p = [[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([i, j]) => { const q = m.localToWorld(new T.Vector3(i * livre.LP / 2, 0, j * livre.HP / 2)).project(cam); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H]; }), x = p.map(q => q[0]), y = p.map(q => q[1]);
  return { left: Math.min(...x), top: Math.min(...y), width: Math.max(...x) - Math.min(...x), height: Math.max(...y) - Math.min(...y) };
}
/* Le mot envoyé s'écrit aussitôt sur sa page du livre, au mur et dans le téléphone */
let motRecu = false, aRecharger = false;
function recevoirMot(m) {
  ajouterMessage(m); motRecu = true; composerLivre(); const n = pageMot(MESSAGES.length - 1); cote = n % 2; livre.renouveler(Math.floor(n / 2)); vue = vueJournal(); placer(cadrer(vue)); majBoutons();
  accrocherMots(); telephone();
}
function rangerPlume() { if (aRecharger) return location.reload(); if (motRecu) aider("Merci. Votre mot est dans le livre", 9000); motRecu = false; }
function quitterLivre() { if (journal !== livre) return; journal = surBureau; const pas = livre.tourner(0); if (pas) { fermeture = { pas, t: 0 }; if (doux.matches) finirFermeture(); } }
function finirFermeture() { fermeture?.pas(1); fermeture = null; }
function refermerLivre(dt) { if (!fermeture) return; fermeture.t += dt / 1.1; if (fermeture.t >= 1) finirFermeture(); else fermeture.pas(fermeture.t); }
function allerFeuille() { vue = vueFeuille(); changer("feuille"); voler(cadrer(vue), POSE * 1200, rappelerRecul); }
function allerObjet(o) { vue = vueObjet(o); Object.assign(ronde, { u: 0, v: 0, main: 0, repos: .6 }); changer("objet"); voler(cadrer(vue), POSE * 1400, () => { if (o.radio) ecouter(o.radio); else aider(o.digicode ? conseilDigicode() : o.tour ? "Glissez pour tourner autour de lui" : avecRecul(o.nom), o.digicode ? 9000 : undefined); }); if (!o.radio && !poste) eteindre(); }
/* Sortir d'un élément : on se retrouve debout, juste un peu en retrait de lui et tourné vers lui */
function retrait({ c: [x, y, z], a }) {
  const loin = Math.max(.95, Math.hypot(pose.x - x, pose.z - z) + .4), pas = [...Array(30).keys()].map(i => loin + i * .1).concat([...Array(30).keys()].map(i => loin - i * .1).filter(d => d > .4));
  for (const d of pas) for (const o of [0, .2, -.2, .45, -.45, .8, -.8]) {
    const A = a + o, q = { x: x + Math.sin(A) * d, z: z + Math.cos(A) * d }; if (dansCuisine(q) === dansCuisine() && libre(q.x, q.z)) return { ...q, y: HAUT, a: A, p: Math.max(-.6, Math.min(.35, Math.atan2(y - HAUT, d))) };
  }
  return { ...pose, y: HAUT, p: 0 };
}
function sortirDe(v) { const but = retrait(v); vue = null; changer("libre"); if (!poste) eteindre(); voler(but, POSE * 1100, conseiller); }
function reculer() { if (occupe()) return; if (mode === "doc") return fermerDoc(); if (lecture.moi) return rendreSaPlace(); if (vue) sortirDe(vue); }
const revenir = () => occupe() ? undefined : lecture.moi ? rendreSaPlace() : mode === "journal" && journal !== livre ? allerUne() : vue ? reculer() : allerBureau();
let assis = false;
function asseoir() { if (assis) return; vue = null; if (mode !== "libre") changer("libre"); voler({ x: CANAPE.x, y: 1.12, z: CANAPE.z - .12, a: 0, p: .06 }, 1900, () => { assis = true; aider("Avancez pour vous relever"); }); }
function seLever() { assis = false; voler({ ...pose, y: HAUT, z: CANAPE.z - CANAPE.p / 2 - .4 }, 900); }
const bordMur = () => { const z = mots.length ? mots.map(m => m.z) : [.3]; return [Math.min(...z), Math.max(...z)]; };
function allerMur(z) { const [a, b] = bordMur(); vue = vueMur(z ?? (etroit ? b : (a + b) / 2)); motVu = -1; changer("mur"); voler(cadrer(vue), 2600, () => aider(etroit ? "Glissez de côté pour longer le mur, de haut en bas pour lire un mot" : "Glissez de côté pour longer le mur, touchez un mot pour y entrer")); }
/* ---------- La cuisine secrète ---------- */
const xPorte = (PORTE.x0 + PORTE.x1) / 2, dansCuisine = (p = pose) => p.z > PORTE.z, SEUIL = { x: xPorte, y: HAUT, z: 2.85, a: Math.PI, p: -.02 }, ENTREE = { x: xPorte + .03, y: HAUT, z: 4.2, a: Math.PI + .42, p: -.12 };
const entree = () => ({ ...ENTREE, a: ENTREE.a + (etroit ? .3 : 0) });      // sur un écran étroit, on se tourne davantage vers le dragon
/* La porte est fermée à clé ; la clé se trouve dans le coffret de la bibliothèque (serrure.js) */
const { serrure } = piece, DEVANT_SERRURE = { x: -2.4, y: 1.5, z: 2.8, a: Math.PI + .18, p: -.52 }; let prevenu = false;
const majCle = () => document.body.classList.toggle("cle", serrure.aCle); majCle();
const refuser = () => { piece.porte.secouer(); aider("La porte est fermée à clé. La clé est cachée quelque part dans la bibliothèque", 9000); };
const ouvrirSerrure = fin => serrure.deverrouiller(() => { majCle(); piece.porte.ouvrir(true); fin?.(); });
const conseilDigicode = () => serrure.prenable ? "Touchez la clé pour la prendre" : serrure.trappeOuverte ? "La trappe est vide : la clé a déjà été prise" : "Il faut taper un mot de cinq lettres";
function taperLettre(n) {
  const r = serrure.taper(n); if (r === "faux") aider("Ce n'est pas le bon mot. Un indice : c'est son prénom vietnamien", 9000);
  if (r === "ouvre") setTimeout(() => { if (vue?.o === serrure.objet) aider("Une trappe s'ouvre ! Touchez la clé pour la prendre", 12000); majBoutons(); }, 1100);
}
function prendreCle() { if (!serrure.prendre()) return; majCle(); majBoutons(); aider("Vous avez la clé. La porte de la cuisine est au fond, près du Bouddha", 12000); }
function toucherDigicode() { const n = serrure.viser(rayon); if (n === "cle") prendreCle(); else if (n) taperLettre(n); }
/* On se place devant la porte, elle s'ouvre, puis on entre */
function allerCuisine() {
  vue = null; if (mode !== "libre") changer("libre"); piece.porte.approcher(); const loin = Math.hypot(pose.x - SEUIL.x, pose.z - SEUIL.z), temps = loin < .5 ? 500 : 900 + loin * 260;
  if (serrure.aCle) return voler(DEVANT_SERRURE, temps, () => { enAttente = true; ouvrirSerrure(() => { enAttente = false; if (mode === "libre" && !vol && !dansCuisine()) allerCuisine(); }); });
  if (serrure.verrou) { prevenu = true; return voler(SEUIL, temps, refuser); }
  voler(SEUIL, temps, () => { piece.porte.ouvrir(true); voler({ ...SEUIL, z: SEUIL.z + .05 }, 700, () => voler(entree(), 2100, inviterCuisine)); });
}
/* Dans la cuisine, un rond bat sur le carnet de recettes tant qu'on ne l'a pas ouvert */
let carnetVu = false, convie = false;
function inviterCuisine() { convie = true; majBoutons(); if (carnetVu) return aider("La cuisine secrète"); battre([piece.carnet.c]); aider("La cuisine secrète. Sur le comptoir, touchez le carnet de recettes de Thinh", 9000); }
function ouvrirCarnet() { if (occupe()) return; carnetVu = true; ouvrirDoc(piece.carnet.documents(), piece.carnet.page); }
/* Ressortir par la porte, puis continuer (suite) */
function sortirCuisine(suite = () => {}) {
  vue = null; if (mode !== "libre") changer("libre"); const dehors = () => voler({ ...SEUIL, a: 0, z: 2.75 }, 1300, suite);
  if (pose.x > xPorte + .35 || pose.z > 5) voler({ ...ENTREE, a: 0, p: -.05 }, 1000, dehors); else dehors();
}
/* La porte s'ouvre quand on arrive devant en marchant, et se referme derrière soi */
function veillerPorte() { if (dansCuisine() !== convie && mode === "libre" && !vol) { if (convie) { convie = false; cacherRonds(); majBoutons(); } else inviterCuisine(); } const d = Math.hypot(pose.x - xPorte, pose.z - PORTE.z); if (dansCuisine() || (mode === "libre" && d < 1.35 && !vol)) { if (serrure.aCle) ouvrirSerrure(); else if (!serrure.verrou) piece.porte.ouvrir(true); else if (!prevenu) { prevenu = true; refuser(); } } else if (d > 2.1) { prevenu = false; if (piece.porte.but) piece.porte.ouvrir(false); } if (mode === "libre" && d < 3.2) piece.porte.approcher(); }

/* ---------- Les radios ---------- */
/* Le lecteur de Spotify n'est chargé que lorsqu'on touche une radio ; il continue de jouer pendant qu'on se promène */
let poste = null;
function ecouter(nom) {
  const q = (RADIOS[nom] || "").match(/open\.spotify\.com\/(?:intl-[a-z]+\/)?(playlist|album|track|artist|episode|show)\/(\w+)/), r = $("radio"), src = q && `https://open.spotify.com/embed/${q[1]}/${q[2]}?utm_source=generator&theme=0`; r.hidden = false;
  if (src && poste === src) return; poste = src || null; $("lecteur").replaceChildren();
  if (!src) { const p = document.createElement("p"); p.textContent = "La musique arrive bientôt."; $("lecteur").append(p); return; }
  const f = document.createElement("iframe"); f.title = "Lecteur Spotify"; f.allow = "autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"; f.src = src; $("lecteur").append(f);
}
function eteindre() { poste = null; $("radio").hidden = true; $("lecteur").replaceChildren(); }
$("eteindre").onclick = eteindre;
const conseiller = () => aider(matchMedia("(pointer: coarse)").matches ? "Poussez le rond pour avancer, glissez ailleurs pour regarder" : "Flèches pour avancer, souris pour regarder");
function aider(t, duree = 6000) { $("aide").textContent = t; $("aide").classList.add("vu"); clearTimeout(minuterieAide); minuterieAide = setTimeout(() => $("aide").classList.remove("vu"), duree); }

/* Tant qu'on n'a pas reculé d'un geste, on le rappelle en arrivant sur un élément */
const avecRecul = (t = "") => saitReculer ? t : [t, matchMedia("(pointer: coarse)").matches ? "Pincez l'écran pour reculer" : "Pour reculer, pincez le pavé tactile ou appuyez sur la flèche du bas"].filter(Boolean).join(". ");
const rappelerRecul = () => { if (!saitReculer) aider(avecRecul()); };

function tournerVers(s, c = 1) {
  if (occupe()) return; cacherRonds(); if (relie()) s = Math.max(1, Math.min(journal.maxS - 1, s)); if (s === journal.ouvert) { if (cote !== c) { cote = c; vue = vueJournal(); const but = cadrer(vue); if (lecture.moi) lecture.oeil.copy(but); voler(but, 450, prevoir); majBoutons(); } return; }
  const pas = journal.tourner(s); if (!pas) return; cote = c; vue = vueJournal(s);
  changer(s ? "journal" : "une"); const but = cadrer(vue); if (lecture.moi) lecture.oeil.copy(but); voler(but, lecture.moi ? 2700 : 1050, () => { prevoir(); if (appelJournal && s === 1 && journal === surBureau) inviterAuJournal(); }, u => { pas(u); if (u >= 1) majBoutons(); }); majBoutons(s);
}
let attentePages; const prevoir = () => { clearTimeout(attentePages); attentePages = setTimeout(() => { if (mode === "journal" && journal.ouvert < journal.maxS && !vol) journal.prevoir(journal.ouvert + 1); }, 350); };
const allerPage = n => tournerVers(Math.floor(n / 2), n % 2);
const pageActuelle = () => etroit ? 2 * journal.ouvert + (journal.ouvert === journal.maxS ? 0 : cote) : 2 * journal.ouvert;
function feuilleter(d) {
  if (occupe()) return;
  if (mode === "doc") { const i = doc.i + d; if (doc.liste[i]) montrer(i); return; }
  if (mode === "mur") { const [a, b] = bordMur(), l = [...new Set(mots.map(m => m.z))].sort((p, q) => q - p); const z = d > 0 ? l.find(q => q < vue.c[2] - .1) : [...l].reverse().find(q => q > vue.c[2] + .1); if (z != null) { vue = vueMur(z); voler(cadrer(vue), 700, majBoutons); } return; }
  if (etroit) { const n = pageActuelle() + d; if (n >= (relie() ? 2 : 1) && n <= journal.nb - (relie() ? 1 : 0)) allerPage(n); } else tournerVers(journal.ouvert + d);
}
function majBoutons(s = journal.ouvert) {
  if (mode === "journal" || mode === "une") journal.marquer(s, etroit, cote);
  const recule = !lecture.moi && vue && (["objet", "feuille", "mur", "une"].includes(mode) || mode === "journal" && journal === livre);
  $("accueil").textContent = lecture.moi ? "← Quitter sa place" : recule ? "← Reculer" : mode === "journal" ? "← La une" : "← Le bureau";
  if (mode === "doc") { const n = doc.liste.length; $("prec").disabled = !doc.i; $("suiv").disabled = doc.i === n - 1; $("compte").textContent = `${doc.i + 1} sur ${n}`; $("zones").replaceChildren(); return; }
  if (mode === "mur") { const [a, b] = bordMur(); $("prec").disabled = vue.c[2] > b - .1; $("suiv").disabled = vue.c[2] < a + .1; $("compte").textContent = ""; }
  else { const m = relie(); $("prec").disabled = m && s === 1 && !(etroit && cote); $("suiv").disabled = m ? s === journal.maxS - 1 && !(etroit && !cote) : s === journal.maxS; $("compte").textContent = etroit || s === journal.maxS ? `Page ${s === journal.maxS ? journal.nb : 2 * s + cote}` : `Pages ${2 * s} et ${2 * s + 1}`; }
  /* Les mêmes zones, atteignables au clavier et par un lecteur d'écran */
  const z = mode === "une" ? journal.page(1).zones : mode === "journal" ? [...[2 * s, 2 * s + 1].flatMap(n => journal.page(n)?.zones || []), ...(s > 1 && journal !== livre ? journal.page(2).zones : [])] : mode === "feuille" ? zonesFeuille : mode === "libre" ? [...(dansCuisine() ? [{ nom: "Ouvrir le carnet de recettes de Thinh", act: "recettes" }] : []), { nom: piece.lumieres.eteint ? "Allumer la lumière" : "Éteindre la lumière", act: "lumiere" }, { nom: "Lire à la place de Thinh", act: "place" }, { nom: "S'approcher du digicode de la bibliothèque", act: "digicode" }, { nom: "Aller à la porte de la cuisine", act: "cuisine" }, { nom: "Ouvrir le livre d'or", act: "livre" }, { nom: "Laisser un mot", act: "ecrire" }] : mode === "objet" && vue?.o?.digicode ? serrure.prenable ? [{ nom: "Prendre la clé", act: "cle" }] : serrure.trappeOuverte ? [] : serrure.lettres.map(n => ({ nom: n === "←" ? "Effacer" : n, act: "lettre", n })) : mode === "mur" ? mots.map((m, i) => ({ nom: `Mot de ${nomDe(m.m)}`, act: "mot", i })) : [];
  $("zones").replaceChildren(...z.map(q => { const b = document.createElement("button"); b.type = "button"; b.textContent = q.nom; b.onclick = () => faire(q); return b; }));
}

/* ---------- Ce qui se passe quand on touche ---------- */
function toucherZone(zones, uv, w, h) { const x = uv.x * w, y = (1 - uv.y) * h, z = zones.find(({ r }) => x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]); if (z) faire(z, [x, y]); return !!z; }
/* Regarder un document de près : la caméra s'approche et s'arrête quand il tient en entier, ses bords visibles dans la
   pièce. liste : { mesh } pour un objet déjà en place (cadre, mot, téléphone), { src } pour une image, { texte } pour
   un long texte ; ces deux derniers se soulèvent du papier touché (ou = son centre, sa taille, son inclinaison). */
let doc = null; const volets = [];
function ouvrirDoc(liste, i = 0, ou) {
  if (occupe()) return;
  doc = { liste, ou, i, avant: { mode, vue: vue && { ...vue }, pose: { ...pose }, assis } };
  montrer(i);
}
const chargerImage = src => new Promise(ok => { const im = new Image(); im.crossOrigin = "anonymous"; im.onload = () => ok(im); im.onerror = () => ok(null); im.src = src; });
const MARGES = () => [76, (doc.liste.length > 1 ? 84 : 20) + (doc.liste[doc.i].lien && !doc.liste[doc.i].site ? 66 : 0) + (doc.liste[doc.i].titre ? $("titre").offsetHeight + 14 : 0)];
function vueDoc() { const { c, l, h, a, p } = doc.cadre; return { type: "doc", c, l: l * 1.03, h: h * 1.05, a, p, marges: MARGES(), zoom: 1, ox: 0, oy: 0 }; }
/* Une feuille soulevée devant le décor ; elle apparaît et disparaît en fondu */
function soulever(map, l, h, ou) {
  const g = new T.Group(); g.position.set(...ou.c); g.rotation.set(ou.p, ou.a, 0, "YXZ");
  const m = plan(l, h, map, { transparent: true, opacity: 0, depthTest: false, depthWrite: false }), o = plan(l * 1.42, h * 1.42, piece.ombre, { transparent: true, opacity: 0, depthTest: false, depthWrite: false }); o.position.set(l * .012, -h * .012, 0); o.renderOrder = 40; m.renderOrder = 41;
  g.add(o, m); scene.add(g); const v = { g, m, o, op: 0, but: 1 }; volets.push(v); return v;
}
/* Pendant qu'on lit le mur des mots, Thinh, assis devant, s'efface au crayon ; il revient dès qu'on se promène */
const voileThinh = piece.objets.find(o => o.voile).voile;
function effacerThinh(dt) {
  const but = (mode === "mur" || mode === "doc") && vue?.c?.[0] < PIECE.x0 + .1 ? 1 : 0; if (voileThinh.value === but) return;
  voileThinh.value = doux.matches ? but : but ? Math.min(1, voileThinh.value + dt * 2.5) : Math.max(0, voileThinh.value - dt * 2.5); demander();
}
function fondre(dt) {
  for (const v of [...volets]) {
    if (v.op === v.but) continue; v.op = doux.matches ? v.but : v.but > v.op ? Math.min(v.but, v.op + dt * 1.5 * (v.vite || 1)) : Math.max(v.but, v.op - dt * 1.5 * (v.vite || 1)); demander();
    const e = v.op * v.op * (3 - 2 * v.op); v.m.material.opacity = e; v.o.material.opacity = e * .7; v.g.scale.setScalar(.94 + .06 * e);
    if (!v.op && !v.but) { scene.remove(v.g); v.m.material.map.dispose(); for (const q of [v.m, v.o]) { q.geometry.dispose(); q.material.dispose(); } volets.splice(volets.indexOf(v), 1); }
  }
}
async function montrer(i, surPlace) {
  const d = doc.liste[i], ou = doc.ou, moi = doc; let im = null;
  if (d.src) { enAttente = true; im = await Promise.race([chargerImage(d.src), new Promise(r => setTimeout(r, 8000))]); enAttente = false; if (doc !== moi) return; }
  doc.volet && (doc.volet.but = 0); doc.volet = null; doc.i = i; d.tourner?.(); if (mode !== "doc") changer("doc");
  document.body.classList.toggle("seul", doc.liste.length < 2); $("titre").hidden = !d.titre; $("titre").innerHTML = esc(d.titre || "") + (d.note ? `<small>${esc(d.note)}</small>` : ""); $("lien").hidden = !d.lien; if (d.lien) { $("lien").textContent = d.lien.texte; $("lien").href = d.lien.href; $("lien").target = d.lien.href.startsWith("http") ? "_blank" : ""; }
  $("lecture").innerHTML = d.texte || d.dit || ""; majBoutons();
  if (d.site) ouvrirSite(d);
  if (d.mesh) { doc.cadre = d; doc.mesh = d.mesh; doc.rouleau = d.rouleau || null; }
  else if (d.texte) feuilleDeTexte(d, ou);
  else {
    /* L'image garde la place et la largeur de celle qu'on a touchée */
    const r = im ? im.height / im.width : 1.3, l = Math.min(ou.l, ou.haut ? 9 : ou.h / r), h = l * r; let map;
    if (im) { map = new T.Texture(im); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8; map.needsUpdate = true; } else { const [c, x] = toile(600, 780); papier(x, 600, 780); ecrire(x, "L'image n'a pas pu être chargée.", 300, 300, { taille: 50, align: "center", largeur: 480 }); map = texture(c); }
    doc.volet = soulever(map, l, h, ou); doc.mesh = doc.volet.m; doc.rouleau = null; doc.cadre = { ...ou, l, h };
  }
  vue = vueDoc(); if (surPlace) return placer(cadrer(vue)); voler(cadrer(vue), i === moi.vu ? 0 : d.texte ? 480 : moi.vu == null ? (["libre", "objet"].includes(moi.avant.mode) ? POSE : 1) * 1500 : 1000, d.site && poserSite); moi.vu = i;
}
/* Un vrai site dans l'écran de l'ordinateur : il se charge pendant que la caméra approche, puis se pose exactement
   sur l'écran. Sur un téléphone l'écran serait trop petit pour lire : le site prend alors presque toute la place. */
let cadreSite = null;
function ouvrirSite(d) {
  fermerSite(); cadreSite = document.createElement("iframe"); cadreSite.id = "site"; cadreSite.title = "wtocreation.org"; cadreSite.src = d.site;
  cadreSite.allow = "fullscreen; autoplay; encrypted-media; picture-in-picture"; document.body.append(cadreSite); document.body.classList.add("site");
}
function poserSite() {
  if (!cadreSite || !doc) return; const { l, h } = doc.cadre; cam.updateMatrixWorld();
  const coin = (x, y) => { const q = doc.mesh.localToWorld(new T.Vector3(x / ORDI.k, y / ORDI.k, 0)).project(cam); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H]; }, [x0, y0] = coin(-l / 2, h / 2), [x1, y1] = coin(l / 2, -h / 2), petit = x1 - x0 < 800 || y1 - y0 < 420;
  cadreSite.classList.toggle("grand", petit); Object.assign(cadreSite.style, petit ? { left: "", top: "", width: "", height: "" } : { left: x0 + "px", top: y0 + "px", width: x1 - x0 + "px", height: y1 - y0 + "px" }); cadreSite.classList.add("la");
}
function fermerSite() { cadreSite?.remove(); cadreSite = null; document.body.classList.remove("site"); }
/* (Un texte à lire s'ouvre vite, et défile sans attendre la fin du mouvement.)
   Une feuille aux proportions de l'écran, écrite assez gros pour être lue, qui défile sur place */
function feuilleDeTexte(d, ou) {
  const [mh, mb] = MARGES(), lp = Math.min(W * (etroit ? .9 : .84), 780), hp = (H - mh - mb) / 1.06, k = Math.min(2, 2048 / Math.max(lp, hp)), L = Math.round(lp * k), P = Math.round(hp * k), t = (W < 700 ? 20 : 21) * k, marge = Math.round((W < 700 ? 20 : 54) * k);
  const [c, x] = toile(L, P), map = texture(c), fond = () => papier(x, L, P); fond();
  const part = doc.rouleau?.[2] === d ? doc.rouleau[0].part : d.part || 0, r = new Rouleau([marge, marge * .8, L - 2 * marge + 24 * k, P - marge * 1.6]).composer(x, [{ t: d.entete, taille: t * 1.55, graisse: 500, interligne: 1.1, apres: t * .3 }, { t: d.sous, taille: t, style: "italic", couleur: GRIS, apres: t * 1.1 }, ...blocsDe(d.texte, t).filter(b => b.t !== d.sous)]);
  r.pos = part * r.max; r.attacher(x, fond, () => { map.needsUpdate = true; demander(); });
  const h = ou.h, l = h * L / P; doc.volet = soulever(map, l, h, ou); doc.volet.vite = 2.5; doc.mesh = doc.volet.m; doc.rouleau = [r, P / h, d]; doc.cadre = { ...ou, l, h };
}
function fermerDoc() {
  if (occupe()) return; if (doc.parent) { if (doc.volet) doc.volet.but = 0; doc = doc.parent; montrer(doc.i); return; }
  const { avant, volet } = doc, mot = doc.liste[doc.i].mot, la = vue; if (volet) volet.but = 0; doc.liste[doc.i].fini?.(doc.rouleau?.[0].part); document.body.classList.remove("seul"); fermerSite(); $("lecture").innerHTML = ""; doc = null;
  if (avant.mode === "mur") { vue = vueMur(mot ? mot.z : avant.vue.c[2]); changer("mur"); voler(cadrer(vue), 1200, majBoutons); return; }
  if (!avant.vue) return sortirDe(la);
  vue = avant.vue; changer(avant.mode); if (vue) { vue.zoom = 1; vue.ox = vue.oy = 0; } voler(cadrer(vue), (avant.mode === "objet" ? POSE : 1) * 1200);
}
/* Toucher le document ouvert : une image grossit là où on la touche, puis reprend sa taille ; toucher à côté referme */
function toucherDoc(x, y) {
  viserEcran(x, y); const t = rayon.intersectObject(doc.mesh, false)[0], d = doc.liste[doc.i]; if (!t) return fermerDoc();
  if (d.photos) return ouvrirPhotos(d);
  if (!(d.src || d.loupe)) return;
  if (vue.zoom > 1.05) { vue.zoom = 1; vue.ox = vue.oy = 0; } else { vue.zoom = 2.2; vue.ox = (t.uv.x - .5) * vue.l; vue.oy = (t.uv.y - .5) * vue.h; borneVue(); }
  voler(cadrer(vue), 800);
}
/* Où se trouve, dans la pièce, la zone touchée du journal ou de la feuille des discours */
const meme = (q, z) => q.act === z.act && q.i === z.i && q.k === z.k;
function place(z) {
  const page = [journal.gauche, journal.droite].find(m => m.visible && m.userData.page?.zones.some(q => meme(q, z))), [X, Y, l, h] = z.r, k = page && lecture.moi ? lecture.echelle : 1, [m, L, H0, LX, HY] = page ? [page, journal.LP, journal.HP, 1400, 2000] : [feuilleDiscours, FEUILLE.l, FEUILLE.h, 920, 1300], u = ((X + l / 2) / LX - .5) * L, v = ((Y + h / 2) / HY - .5) * H0;
  const c = m.localToWorld(page ? new T.Vector3(u, k < 1 ? .03 : .002, v) : new T.Vector3(u, -v, .002)); return { c: c.toArray(), l: l / LX * L * k, h: h / HY * H0 * k, a: vue?.a || 0, p: k < 1 ? lecture.p : -84 * rad };
}
const papierEntier = z => { const m = [journal.gauche, journal.droite].find(m => m.visible && m.userData.page?.zones.some(q => meme(q, z))) || feuilleDiscours, c = m.getWorldPosition(new T.Vector3()), k = lecture.moi ? lecture.echelle : 1; c.y += k < 1 ? .02 : .002; return { c: c.toArray(), h: m === feuilleDiscours ? FEUILLE.h : journal.HP * .96 * k, l: journal.LP * k, a: vue?.a || 0, p: k < 1 ? lecture.p : -84 * rad }; };
function faire(z, pt) {
  if (z.act === "histoire") { tournerVers(1, etroit ? 0 : 1); }
  else if (z.act === "discours") allerFeuille(); else if (z.act === "mur") allerMur(); else if (z.act === "livre") allerLivre(); else if (z.act === "ecrire") ecrireUnMot(); else if (z.act === "pageMot") allerPage(pageMot(z.i)); else if (z.act === "lireMotLivre") ouvrirDoc(MESSAGES.map(motEcrit), z.i, papierEntier(z)); else if (z.act === "photosMot") { const m = MESSAGES[z.i]; ouvrirDoc(photosDe(m).map(photoDe(m)), 0, papierEntier(z)); } else if (z.act === "accueil") tournerVers(0);
  else if (z.act === "contact") lire(`<h2>Contact</h2><p>Pour écrire à Sébastien, passez par la page Contact du site.</p><a class="grandlien" href="contact.html">Ouvrir la page Contact</a>`);
  else if (z.act === "chapitre") allerPage(pageChapitre(z.i)); else if (z.act === "sommaire") tournerVers(1, 0); else if (z.act === "recit") { const r = journal.page(3).rouleau; ouvrirDoc([recitDoc(r)], 0, papierEntier(z)); }
  else if (z.act === "photo") ouvrirDoc(CHAPITRES[z.i].photos.map(p => ({ src: p.src, titre: p.legende, note: [p.annee, p.credit].filter(Boolean).join(", ") })), z.k, place(z));
  else if (z.act === "archive") { const a = CHAPITRES[z.i].archives[z.k]; if (a.pages) ouvrirDoc(a.pages.map(src => ({ src, titre: a.titre, note: [a.source, a.date].filter(Boolean).join(", ") })), 0, { ...place(z), haut: true }); else if (a.texte) ouvrirDoc([recitDoc()], 0, papierEntier(z)); else lire(`<h2>${esc(a.titre)}</h2><p>${esc(a.source)}</p><a class="grandlien" href="${esc(a.lien)}" target="_blank" rel="noopener">Ouvrir le site</a>`); }
  else if (z.act === "lireDiscours") ouvrirDoc(DISCOURS.map(d => ({ texte: d.html, entete: titreDe(d.html), sous: `${d.nom}, ${d.lien}` })), z.i, papierEntier(z)); else if (z.act === "mot") lireMot(z.i); else if (z.act === "lumiere") basculer(); else if (z.act === "place") prendreSaPlace(); else if (z.act === "digicode") allerObjet(serrure.objet); else if (z.act === "cuisine") allerCuisine(); else if (z.act === "recettes") ouvrirCarnet(); else if (z.act === "lettre") taperLettre(z.n); else if (z.act === "cle") prendreCle();
}
for (const j of [surBureau, livre, lecture.journal]) for (const m of [j.gauche, j.droite]) { const lu = () => journal === j && (mode === "journal" || mode === "une"); cibles.push({ mesh: m, mains: j.mains, act: uv => lu() ? toucherZone(m.userData.page.zones, uv, 1400, 2000) || mode === "une" && tournerVers(1, etroit ? 0 : 1) : j.mains ? prendreSaPlace() : j.livre ? allerLivre() : allerJournal(), rouleau: () => mode === "journal" && lu() && m.userData.page?.rouleau ? [m.userData.page.rouleau, 2000 / j.HP / (j.mains ? lecture.echelle : 1)] : null }); }
for (const m of lecture.journal.dehors) cibles.push({ mesh: m, mains: true, act: prendreSaPlace });
for (const j of [surBureau, lecture.journal]) cibles.push({ mesh: j.marque.page, mains: j.mains, act: uv => mode === "journal" && journal === j ? toucherZone(j.marque.zones, uv, j.marque.d.W, j.marque.d.H) : j.mains ? prendreSaPlace() : allerJournal() });
const titreDe = html => new DOMParser().parseFromString(html, "text/html").querySelector("h3")?.textContent || "";
/* Le récit reprend là où on l'avait laissé dans la page, et la page suit au retour */
const recitDoc = r => ({ texte: RECIT, entete: "L'histoire d'une vie", sous: "par Paul Trân lui-même, en 2013", part: r?.part, fini: p => { if (r && p != null) { r.pos = p * r.max; r.dessiner(); } } });
const rayon = new T.Raycaster(), solPlan = new T.Plane(new T.Vector3(0, 1, 0), 0);
const viserEcran = (x, y) => rayon.setFromCamera(new T.Vector2(x / W * 2 - 1, 1 - y / H * 2), cam);
function sous(x, y) { viserEcran(x, y); const ici = dansCuisine(), tous = rayon.intersectObjects(cibles.filter(c => c.mesh.visible && !(lecture.moi && c.voile) && !((c.voile || c.efface)?.value > .3) && (ici ? c.cuisine || c.mesh.position.z === PORTE.z - .06 : !c.cuisine)).map(c => c.mesh), false).map(t => ({ ...t, cible: cibles.find(c => c.mesh === t.object) })); /* Le journal qu'il tient passe avant lui */ return tous[0]?.cible.voile && tous.find(t => t.cible.mains) || tous[0]; }
function toucher(x, y) {
  if (occupe()) return; if (mode === "doc") return toucherDoc(x, y);
  const plein = etiquetteSous(x, y); if (plein?.b.classList.contains("ecrire")) { appris = true; cacherRonds(); return plein.act(); }      // posée sur le livre, qu'elle cache : elle passe avant lui
  const t = sous(x, y);
  if (t && !(mode === "libre" && t.distance > 7)) { appris = true; cacherRonds(); return t.cible.act(t.uv); }
  const e = etiquetteSous(x, y); if (e) { cacherRonds(); return e.act(); }
  /* Toucher à côté de ce qu'on regarde : on recule. Pas au mur des mots ni au digicode, où l'on vise de petites choses */
  if (["objet", "feuille", "une", "journal"].includes(mode) && !vue.o?.digicode) return sortirVite();
  if (mode === "libre") { const p = rayon.ray.intersectPlane(solPlan, new T.Vector3()); if (p && rayon.ray.origin.distanceTo(p) < 8 && libre(p.x, p.z) && dansCuisine(p) === dansCuisine()) assis = false, voler({ ...pose, y: HAUT, x: p.x, z: p.z }, 600 + 480 * Math.hypot(p.x - pose.x, p.z - pose.z)); }
}

/* ---------- Doigts et souris ---------- */
const doigts = new Map(); let depart = null;
const borneVue = () => { const m = 1 - 1 / vue.zoom; vue.ox = Math.max(-vue.l / 2 * m, Math.min(vue.l / 2 * m, vue.ox)); vue.oy = Math.max(-vue.h / 2 * m, Math.min(vue.h / 2 * m, vue.oy)); };
const parPixel = () => 2 * (vue.d0 / vue.zoom) * Math.tan(cam.fov * rad / 2) / H;
/* Un pincement, du premier au dernier mouvement des doigts (ou de la molette). On suit l'écartement total depuis le début :
   le tremblement des doigts ne compte pas. Dézoomer quand l'élément tient déjà en entier l'éloigne sous les doigts, puis on
   en sort ; si on lâche avant, il revient. Un geste qui a d'abord grossi, ou qui finit de dézoomer une image, ne fait pas
   sortir. Un geste ne fait sortir qu'une fois. */
const SORTIE = .86; let geste = null, finRoue;
function debuterGeste() { const z = vue?.zoom || 1; geste = { z, haut: z, fait: false }; }
function finirGeste() { clearTimeout(finRoue); geste = null; if (vue && !vol && vue.zoom < 1) { vue.zoom = 1; vue.ox = vue.oy = 0; glisser(cadrer(vue)); } }
/* La molette et le pavé tactile ne disent pas quand on lâche : c'est fini quand plus rien n'arrive */
const garderGeste = () => { clearTimeout(finRoue); finRoue = setTimeout(finirGeste, 350); };
/* L'arrivée sur un élément se termine très doucement : on peut déjà pincer pendant ses derniers instants, sans à-coup */
function saisir() { if (!vol) return !enAttente; if (performance.now() - vol.t0 < vol.duree * .72) return false; const { a, fin, pas } = vol; vol = null; pas?.(1); fin?.(); if (!vol) glisser(a); return !vol; }
function pincer(f, x, y) {
  if (!geste) debuterGeste(); if (geste.fait) return;
  if (promene()) { if (vol) return; if (assis) { if ((geste.z *= f) < SORTIE) { geste.fait = true; seLever(); } return; } return louper(f, x, y); }
  /* On peut renoncer en chemin : pincer pendant l'approche fait repartir en arrière d'où l'on est */
  if (vol && lisible() && !enAttente && !vol.pas && !vol.arc && performance.now() - vol.t0 < vol.duree * .72) { if ((geste.z = Math.min(1, geste.z * f)) < SORTIE) { geste.fait = true; vol = null; sortirVite(); } return; }
  if (lisible() && saisir()) zoomer(f, x, y);
}
/* Sortir d'un geste : le mouvement part tout de suite, dans l'élan des doigts */
let saitReculer = false;
function sortirVite() { if (occupe()) return; saitReculer = true; reculer(); if (vol && !vol.arc) vol.vif = true; }
function zoomer(f, x = W / 2, y = H / 2) {
  const g = geste; g.z = Math.min(4, g.z * f); g.haut = Math.max(g.haut, g.z); const sort = g.haut <= 1.15; if (!sort) g.z = Math.max(1, g.z);
  if (g.z < SORTIE) { g.fait = true; return sortirVite(); }
  if (cadreSite) return;      // le vrai site est posé sur l'écran : l'image ne doit pas bouger dessous
  const av = parPixel(); vue.zoom = g.z; if (vue.zoom <= 1) vue.ox = vue.oy = 0; else { const ap = parPixel(); vue.ox += (x - W / 2) * (av - ap); vue.oy -= (y - H / 2) * (av - ap); borneVue(); } glisser(cadrer(vue));
}
/* Quand on se promène, pincer agit comme une longue-vue : l'image grossit autour des doigts, sans bouger les pieds */
let loupe = 1; const promene = () => mode === "libre";
const grossir = v => { loupe = v; cam.zoom = v; cam.updateProjectionMatrix(); demander(); };
function louper(f, x = W / 2, y = H / 2) {
  const t = Math.tan(cam.fov * rad / 2), u = (x / W * 2 - 1) * t * cam.aspect, v = (1 - y / H * 2) * t, av = loupe, ap = Math.min(4, Math.max(1, av * f)); if (ap === av) return;
  const da = Math.atan(u / ap) - Math.atan(u / av), dp = Math.atan(v / av) - Math.atan(v / ap); grossir(ap);
  const borne = p => Math.max(-1.45, Math.min(1.1, p + dp));
  if (cible) { cible.a += da; cible.p = borne(cible.p); } placer({ ...pose, a: pose.a + da, p: borne(pose.p) });
}
const lisible = () => vue && (["journal", "feuille", "objet", "doc", "mur"].includes(vue.type));
canvas.addEventListener("pointerdown", e => { const arret = !!visite; finirVisite(); canvas.setPointerCapture(e.pointerId); doigts.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (doigts.size === 1) elan = null, depart = { x: e.clientX, y: e.clientY, t: performance.now(), bouge: false, r: rouleauSous(e.clientX, e.clientY), v: 0, arret }; else if (depart) depart.bouge = depart.deux = true; if (doigts.size === 2) debuterGeste(); });
canvas.addEventListener("pointermove", e => {
  const d = doigts.get(e.pointerId);
  if (!d) { if (e.pointerType === "mouse" && !vol && !visite) canvas.classList.toggle("sur", !!(sous(e.clientX, e.clientY) || etiquetteSous(e.clientX, e.clientY))); return; }
  const dx = e.clientX - d.x, dy = e.clientY - d.y; if (depart && Math.hypot(e.clientX - depart.x, e.clientY - depart.y) > 9) depart.bouge = true;
  if (doigts.size === 2) { const [a, b] = [...doigts.values()], av = Math.hypot(a.x - b.x, a.y - b.y) || 1; d.x = e.clientX; d.y = e.clientY; pincer((Math.hypot(a.x - b.x, a.y - b.y) || 1) / av, (a.x + b.x) / 2, (a.y + b.y) / 2); return; }
  d.x = e.clientX; d.y = e.clientY; if (!depart?.bouge || doigts.size > 1) return; canvas.classList.add("tire");
  if (depart.axe == null) depart.axe = Math.abs(e.clientY - depart.y) > Math.abs(e.clientX - depart.x) ? "y" : "x";
  if (depart.r && depart.axe === "y" && !(mode === "mur" && vue.zoom > 1.02)) { const [r, k] = depart.r, pas = -dy * metreParPixel() * k, t = performance.now(); if (r.defiler(pas)) depart.lu = true; depart.v = .6 * depart.v + .4 * pas / Math.max(4, t - (depart.tp || t - 16)); depart.tp = t; return; }
  if (mode === "libre") { if (vol) return depart.deux ? undefined : presser(); const c = cible || pose; glisser({ ...pose, a: c.a + dx * .0042 / loupe, p: Math.max(-1.25, Math.min(1.1, c.p + dy * .0036 / loupe)) }); }
  else if (vol) return;
  else if (mode === "mur" && vue.zoom <= 1.02) { const [a, b] = bordMur(); vue = vueMur(Math.max(a, Math.min(b, vue.c[2] + dx * 2 * (pose.x - PIECE.x0) * Math.tan(cam.fov * rad / 2) / H))); glisser(cadrer(vue)); majBoutons2(); }
  else if (mode === "objet" && vue.o.tour && vue.zoom <= 1.02) { ronde.main = Math.max(-2 * vue.o.tour.bras, Math.min(2 * vue.o.tour.bras, ronde.main - dx * .006)); demander(); }
  else if (lisible() && vue.zoom > 1.02) { const k = parPixel(); vue.ox -= dx * k; vue.oy += dy * k; borneVue(); glisser(cadrer(vue)); }
});
/* Faire défiler le texte sous le doigt ou sous la souris ; il garde un peu d'élan quand on lâche */
let elan = null;
const metreParPixel = () => mode === "mur" ? 2 * (pose.x - PIECE.x0) * Math.tan(cam.fov * rad / 2) / H : parPixel();
function rouleauSous(x, y) { if (mode === "doc" && vol) return doc.rouleau?.[0].max ? doc.rouleau : null; if (mode === "doc") { viserEcran(x, y); return doc.rouleau?.[0].max && rayon.intersectObject(doc.mesh, false)[0] ? doc.rouleau : null; } const r = vol ? null : sous(x, y)?.cible.rouleau?.(); return r && r[0].max ? r : null; }
const majBoutons2 = () => { const [a, b] = bordMur(); $("prec").disabled = vue.c[2] > b - .1; $("suiv").disabled = vue.c[2] < a + .1; };
function lever(e) {
  const deux = doigts.size === 2; if (!doigts.delete(e.pointerId)) return; if (deux) finirGeste();
  if (doigts.size || !depart) return; canvas.classList.remove("tire"); const d = depart; depart = null; if (e.type !== "pointerup") return;
  if (!d.bouge) return d.arret ? undefined : toucher(e.clientX, e.clientY);
  if (d.lu) { if (performance.now() - d.tp < 80 && !doux.matches) { elan = { r: d.r[0], v: d.v }; demander(); } return; }
  const dx = e.clientX - d.x, dy = e.clientY - d.y;
  if (mode === "doc") { if (!d.deux && vue.zoom <= 1.02 && Math.abs(dx) > 45 && Math.abs(dx) > 1.4 * Math.abs(dy)) feuilleter(dx < 0 ? 1 : -1); return; }
  /* Glisser vers le haut ou vers le bas : la suite du journal */
  if (!d.deux && (mode === "journal" || mode === "une") && vue.zoom <= 1.02 && Math.abs(dy) > 60 && Math.abs(dy) > 1.4 * Math.abs(dx)) { if (mode === "journal") feuilleter(dy < 0 ? 1 : -1); else if (dy < 0) tournerVers(1, etroit ? 0 : 1); return; }
  if (!d.deux && (mode === "journal" || mode === "une") && vue.zoom <= 1.02 && Math.abs(dx) > 45 && Math.abs(dx) > 1.4 * Math.abs(dy)) { if (mode === "une") { if (dx < 0) tournerVers(1, etroit ? 0 : 1); } else feuilleter(dx < 0 ? 1 : -1); }
}
canvas.addEventListener("pointerup", lever); canvas.addEventListener("pointercancel", lever);
let pageTournee = 0, molette = { t: 0, cumul: 0, bloque: false, texte: false };
canvas.addEventListener("wheel", e => {
  e.preventDefault(); finirVisite(); const t = performance.now(), repos = t - molette.t > 220, dy = e.deltaY * (e.deltaMode === 1 ? 32 : 1); if (repos) molette = { t, cumul: 0, bloque: false, texte: false }; molette.t = t;
  if (e.ctrlKey) { garderGeste(); return pincer(Math.exp(-dy * .01), e.clientX, e.clientY); }
  if (vol && !(mode === "doc" && doc.rouleau)) { molette.bloque = true; return; }
  const r = rouleauSous(e.clientX, e.clientY);
  if (r && vue.type !== "objet" && !molette.bloque) { if (r[0].defiler(dy * metreParPixel() * r[1])) { molette.texte = true; return; } }
  if (molette.texte || molette.bloque) return;       // arrivé au bout du texte : il faut relancer la molette pour continuer
  if (mode === "mur") { const [a, b] = bordMur(); vue = vueMur(Math.max(a, Math.min(b, vue.c[2] - dy * .0016))); glisser(cadrer(vue)); majBoutons2(); }
  else if (mode === "journal" || mode === "une") {
    if (vue.zoom > 1.02) { vue.oy -= dy * parPixel(); borneVue(); return glisser(cadrer(vue)); }
    molette.cumul += dy; if (Math.abs(molette.cumul) > 60 && t - pageTournee > 700) { pageTournee = t; const s = Math.sign(molette.cumul); molette.cumul = 0; molette.bloque = true; if (mode === "journal") feuilleter(s); else if (s > 0) tournerVers(1, etroit ? 0 : 1); else sortirVite(); }
  } else if (lisible() && !doc?.rouleau) garderGeste(), pincer(Math.exp(-dy * .0012), e.clientX, e.clientY); else if (mode === "libre") elanMarche.z += Math.max(-1, Math.min(1, -dy * .01)) * .9, demander();
}, { passive: false });
/* Safari sur Mac annonce le pincement du pavé tactile par ses propres événements ; sur iPhone et iPad, les doigts sont déjà suivis plus haut */
let ecartement = 0;
for (const g of ["gesturestart", "gesturechange", "gestureend"]) document.addEventListener(g, e => {
  if (e.target.closest?.("#panneau, #plume")) return; e.preventDefault();
  if (g === "gesturestart") { ecartement = e.target === canvas && !doigts.size ? 1 : 0; if (ecartement) { finirVisite(); debuterGeste(); } }
  else if (ecartement && g === "gesturechange") { pincer(e.scale / ecartement, e.clientX, e.clientY); ecartement = e.scale; }
  else if (ecartement) { ecartement = 0; finirGeste(); }
});

/* ---------- Marcher ---------- */
const CORPS = .28;
const hors = (l, x, z) => !l.some(([a, b, c, d]) => x > a - CORPS && x < b + CORPS && z > c - CORPS && z < d + CORPS);
const libre = (x, z) => z > PIECE.z1 - .5 ? x > PORTE.x0 + .24 && x < PORTE.x1 - .24 && z < CUISINE.z0 + .3 ? piece.porte.v > .6 && z < CUISINE.z0 + .4 : z > CUISINE.z0 + .25 && x > CUISINE.x0 + .4 && x < CUISINE.x1 - .4 && z < CUISINE.z1 - .45 && hors(OBSTACLES_CUISINE, x, z) : x > PIECE.x0 + .55 && x < PIECE.x1 - .4 && z > PIECE.z0 + .5 && hors(OBSTACLES, x, z);
function marcher(droite, avant) {
  if (assis) return seLever();
  const s = Math.sin(pose.a), c = Math.cos(pose.a), dx = droite * c - avant * s, dz = -droite * s - avant * c;
  let { x, z } = pose;
  if (!libre(x, z)) return degager();
  if (libre(x + dx, z)) x += dx; if (libre(x, z + dz)) z += dz;
  /* Arrêté net par un meuble : on le contourne, en glissant du côté qui s'ouvre */
  if (Math.hypot(x - pose.x, z - pose.z) < .25 * Math.hypot(dx, dz)) { x = pose.x; z = pose.z; for (const o of [.8, -.8, 1.35, -1.35]) { const X = x + dx * Math.cos(o) - dz * Math.sin(o), Z = z + dx * Math.sin(o) + dz * Math.cos(o); if (libre(X, Z) && libre(X + (X - x) * 12, Z + (Z - z) * 12)) { x = X; z = Z; break; } } }
  if (x !== pose.x || z !== pose.z) placer({ ...pose, x, z });
}
/* Coincé dans un meuble : on rejoint la place libre la plus proche */
function degager() { for (let d = .05; d < 3; d += .05) for (let k = 0; k < 24; k++) { const x = pose.x + d * Math.sin(k * Math.PI / 12), z = pose.z + d * Math.cos(k * Math.PI / 12); if (libre(x, z)) return voler({ ...pose, x, z, y: HAUT }, 350); } }
/* On veut marcher alors que la caméra vole encore : elle finit son trajet tout de suite, sinon on resterait au milieu du bureau */
function presser() { if (vol && !vol.presse) { const { a, fin } = vol; voler(a, 550, fin); if (vol) vol.presse = true; } }
const touches = new Set(); let baton = { x: 0, y: 0 };
const TOUCHES = { ArrowUp: "av", KeyW: "av", ArrowDown: "ar", KeyS: "ar", ArrowLeft: "tg", ArrowRight: "td", KeyA: "g", KeyD: "d" };
const arreter = () => { touches.clear(); baton = { x: 0, y: 0 }; };
{
  const m = $("manette"), r = m.firstElementChild; let id = null;
  const suivre = e => { const b = m.getBoundingClientRect(), R = b.width / 2; let x = (e.clientX - b.left - R) / R, y = (e.clientY - b.top - R) / R; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } baton = { x, y }; r.style.transform = `translate(${x * R * .62}px, ${y * R * .62}px)`; };
  m.addEventListener("pointerdown", e => { e.preventDefault(); if (mode === "mur") sortirDe(vue); presser(); id = e.pointerId; suivre(e); try { m.setPointerCapture(id); } catch {} demander(); });
  m.addEventListener("touchstart", e => e.preventDefault(), { passive: false });
  m.addEventListener("pointermove", e => { if (e.pointerId === id) suivre(e); });
  const fin = e => { if (e.pointerId === id) { id = null; baton = { x: 0, y: 0 }; r.style.transform = ""; } }; m.addEventListener("pointerup", fin); m.addEventListener("pointercancel", fin); m.addEventListener("lostpointercapture", fin);
}
addEventListener("keydown", e => {
  if (plumeOuverte()) return;
  if (!$("panneau").hidden) { if (e.key === "Escape") fermer(); else if (e.key === "Tab") { const f = [...$("panneau").querySelectorAll("button, a")], k = f.indexOf(document.activeElement); if (e.shiftKey ? k <= 0 : k === f.length - 1) { e.preventDefault(); f[e.shiftKey ? f.length - 1 : 0]?.focus(); } } return; }
  if (mode === "doc") { if (e.key === "Escape") fermerDoc(); else if (e.key === "ArrowRight") feuilleter(1); else if (e.key === "ArrowLeft") feuilleter(-1); else if (["ArrowDown", "ArrowUp", "PageDown", "PageUp"].includes(e.key) && doc.rouleau) { e.preventDefault(); const h = doc.rouleau[0].r[3] * (e.key.startsWith("Page") ? .8 : .12); elan = { r: doc.rouleau[0], v: (e.key.endsWith("Down") ? 1 : -1) * h * .0032 }; demander(); } return; }
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (visite && (e.key === "Escape" || TOUCHES[e.code])) finirVisite(); else if (e.key === "Escape") return revenir();
  if (e.key === "ArrowDown" && ["objet", "feuille", "une", "mur"].includes(mode)) { e.preventDefault(); if (!e.repeat) sortirVite(); return; }
  if (mode === "objet" && vue.o.digicode) { const n = e.key === "Backspace" ? "←" : e.key.toUpperCase(); if (serrure.lettres.includes(n)) { e.preventDefault(); if (!occupe()) taperLettre(n); } return; }
  if (mode === "libre") { const t = TOUCHES[e.code]; if (t) { e.preventDefault(); if (e.repeat && vol?.vif) return; presser(); touches.add(t); demander(); } }
  else if (e.key === "ArrowRight") mode === "une" ? tournerVers(1, etroit ? 0 : 1) : (mode === "journal" || mode === "mur") && feuilleter(1); else if (e.key === "ArrowLeft" && (mode === "journal" || mode === "mur")) feuilleter(-1);
});
addEventListener("keyup", e => touches.delete(TOUCHES[e.code])); addEventListener("blur", arreter);

/* ---------- Lecture ---------- */
let retour = null;
function lire(html) { retour ||= document.activeElement; const c = $("contenu"); c.innerHTML = `<article class="lire">${html}</article>`; c.scrollTop = 0; $("panneau").hidden = false; $("fermer").focus({ preventScroll: true }); }
function fermer() { $("panneau").hidden = true; $("contenu").innerHTML = ""; retour?.focus?.({ preventScroll: true }); retour = null; }
const htmlMot = m => `<p>${esc(nomDe(m))}, ${esc(dateFr(m.date))}</p><p>${esc(m.texte)}</p>`;
const motDoc = q => ({ mot: q, mesh: q.mesh, c: [PIECE.x0, q.y, q.z], l: q.l, h: q.h, a: Math.PI / 2, p: 0, rouleau: q.rouleau && [q.rouleau, q.k], dit: q.m && htmlMot(q.m), photos: q.m && photosDe(q.m).length ? photosDe(q.m) : null, titre: q.m && photosDe(q.m).length ? "Touchez le mot pour voir les photos en grand" : "" });
function lireMot(i) { ouvrirDoc(mots.map(motDoc), i); }
const photoDe = m => src => ({ src, titre: `Photo envoyée par ${nomDe(m)}`, lien: lienPdf(src) });
/* Le même mot, ouvert depuis le livre d'or : écrit en grand sur une feuille */
const motEcrit = m => ({ de: m, texte: `<p>${esc(m.texte).replace(/\n+/g, "<br>")}</p>`, entete: nomDe(m), sous: [m.lien || rencontre(m), dateFr(m.date)].filter(Boolean).join(" · "), photos: photosDe(m).length ? photosDe(m) : null, titre: photosDe(m).length ? "Touchez le mot pour voir les photos en grand" : "" });
/* Les photos jointes à un mot se soulèvent devant lui ; on revient au mot en refermant */
function ouvrirPhotos(d) { const { avant } = doc, parent = doc, { mot } = d, { c, l, h, a, p } = d.c ? d : doc.cadre; doc = { parent, liste: d.photos.map(src => ({ ...photoDe(d.de || mot.m)(src), mot })), ou: { c: d.c ? [c[0] + .03, c[1], c[2]] : [c[0], c[1] + .01, c[2]], l, h, a, p }, i: 0, avant, vu: -1 }; montrer(0); }
$("fermer").onclick = fermer; $("contenu").addEventListener("click", e => { if (e.target === $("contenu")) fermer(); });
$("refermer").onclick = fermerDoc;
/* Sans ce script, ces liens mènent au formulaire du site classique */
for (const id of ["ecrire", "lien"]) $(id).addEventListener("click", e => { if ($(id).getAttribute("href") !== ECRIRE.href) return; e.preventDefault(); ecrireUnMot(); });
$("accueil").onclick = revenir; $("passer").onclick = ouvrirLeJournal;
$("lireavec").onclick = prendreSaPlace; $("cle").onclick = () => { if (!occupe()) allerCuisine(); };
$("prec").onclick = () => feuilleter(-1); $("suiv").onclick = () => feuilleter(1);

/* ---------- Étiquettes qui flottent au-dessus des objets, quand on se promène ----------
   Elles laissent passer le doigt : un objet qui se trouve derrière passe avant elles, sauf « Laisser un mot » (toucher). Au clavier, ce sont des boutons. */
const REPERES = [["Le journal", [0, .98, -2.43], allerJournal, [0, BUREAU.y, -2.43 + surBureau.HP / 2]], ["Discours d'adieu", [FEUILLE.x + .05, .9, FEUILLE.z + .1], allerFeuille, [FEUILLE.x + .01, BUREAU.y, FEUILLE.z + FEUILLE.h / 2]], ["✎ Laisser un mot", [LIVRE.x, .92, LIVRE.z], ecrireUnMot, [LIVRE.x, BUREAU.y, LIVRE.z + .1]], ["Mots et souvenirs", [PIECE.x0 + .05, .78, 1.95], () => allerMur(), [PIECE.x0 + .05, .82, .3]]].map(([nom, p, act, devant]) => { const b = document.createElement("button"); b.type = "button"; b.dataset.nom = b.textContent = nom; b.classList.toggle("ecrire", nom[0] === "✎"); b.onclick = () => { if (!occupe()) act(); }; $("reperes").append(b); return { b, act, p: new T.Vector3(...p), devant: devant && new T.Vector3(...devant) }; });
const tmp = new T.Vector3();
const etiquetteSous = (x, y) => mode !== "libre" || $("reperes").classList.contains("loin") ? null : REPERES.find(({ b }) => { const r = b.getBoundingClientRect(); return x > r.left && x < r.right && y > r.top && y < r.bottom; });
function reperes() {
  { const { b } = REPERES[0]; b.classList.toggle("appel", !journalVu); b.dataset.nom = journalVu ? "Le journal" : "Ouvrir le journal"; }
  const places = [], penche = pose.p < -.4 && pose.z < -.9;      // penché sur le bureau, l'étiquette passe sous l'objet
  $("reperes").classList.toggle("loin", pose.z > PORTE.z - .3); if (pose.z > PORTE.z - .3) return;
  for (const { b, p: p0, devant } of REPERES) {
    const p = penche && devant || p0; tmp.copy(p).project(cam); const vu = tmp.z < 1 && Math.abs(tmp.x) < 1, ecart = Math.atan2(-(p.x - pose.x), -(p.z - pose.z)) - pose.a, gauche = Math.sin(ecart) > 0, haut = penche;
    /* Hors champ : l'étiquette attend au bord de l'écran, du côté où il faut se tourner */
    const nom = vu ? b.dataset.nom : gauche ? `‹ ${b.dataset.nom}` : `${b.dataset.nom} ›`; if (b.textContent !== nom) b.textContent = nom;
    const l = b.offsetWidth, x = vu ? Math.max(l / 2 + 8, Math.min(W - l / 2 - 8, (tmp.x + 1) / 2 * W)) : gauche ? l / 2 + 8 : W - l / 2 - 8; let y = vu ? Math.max(100, Math.min(H - 180, (1 - tmp.y) / 2 * H - (haut && devant ? -30 : 24))) : H * (etroit ? haut ? .2 : .17 : .42);
    for (const q of places) if (Math.abs(q.x - x) < (q.l + l) / 2 + 6 && Math.abs(q.y - y) < 50) y = q.y + 52; places.push({ x, y, l });
    b.style.transform = `translate(${x - l / 2}px, ${y - 22}px)`;
  }
}

/* ---------- Boucle : on ne dessine que lorsque quelque chose change ---------- */
let avantT = 0, dernier = 0;
function boucle(t) {
  requestAnimationFrame(boucle); const ecoule = t - avantT, dt = Math.min(.05, ecoule / 1000), pas = Math.min(.2, ecoule / 1000); avantT = t; if (vol || baton.x || baton.y || touches.size || doigts.size) mesurer(ecoule);
  if (visite) suivreVisite(dt); if (vol) volSuite(t);
  if (cible && !vol) { const k = 1 - Math.exp(-dt * 6), q = { ...pose }; let reste = 0; for (const n of mode === "libre" ? ["a", "p"] : ["x", "y", "z", "a", "p"]) { q[n] += (cible[n] - q[n]) * k; reste += Math.abs(cible[n] - q[n]); } if (reste < 2e-5) cible = null; placer(q); }
  if (loupe !== 1 && (vol || !promene() || baton.x || baton.y || touches.size)) { const v = 1 + (loupe - 1) * Math.exp(-dt * 5); grossir(v < 1.003 ? 1 : v); }
  if (mode === "objet" && vue?.o.tour && vue.zoom <= 1.02 && !vol && !geste && !cible) tournerAutour(dt);
  veillerPorte(); piece.porte.vivre(dt, doux.matches); serrure.vivre(dt, doux.matches, cam); piece.carnet.vivre(dt, doux.matches); fondre(dt); effacerThinh(dt); surBureau.vivre(dt, doux.matches); lecture.journal.vivre(dt, doux.matches); refermerLivre(dt); { const autour = mode === "objet" && vue?.o === thinh, passe = visite && Math.hypot(pose.x - thinh.c[0], pose.z - thinh.c[2]) < 2.1; lecture.vivre(dt, pose, (mode === "libre" || visite || autour) && !dansCuisine(), autour || passe, doux.matches); piece.lumieres.vivre(dt, ["journal", "une", "feuille", "doc", "mur"].includes(mode), lecture.moi, doux.matches); }
  if (elan) { if (Math.abs(elan.v) < .03 || !elan.r.defiler(elan.v * dt * 1000)) elan = null; else elan.v *= Math.exp(-dt * 3.2); }
  if (mode === "libre" && !vol) {
    /* La marche a de l'inertie : elle prend doucement son allure et continue un peu sur sa lancée */
    const k = n => touches.has(n) ? 1 : 0, v = elanMarche, veut = { z: (k("av") - k("ar") - baton.y) * 1.8, x: (k("d") - k("g") + baton.x * .55) * 1.8, a: (k("tg") - k("td") - baton.x * .75) * 1.45 };
    for (const n of ["x", "z", "a"]) { v[n] += (veut[n] - v[n]) * (doux.matches ? 1 : 1 - Math.exp(-pas * (veut[n] ? 2.6 : 2))); if (!veut[n] && Math.abs(v[n]) < .004) v[n] = 0; }
    if (v.a) { placer({ ...pose, a: pose.a + v.a * pas }); if (cible) cible.a += v.a * pas; } if (assis && !veut.x && !veut.z) v.x = v.z = 0; else if (v.x || v.z) marcher(v.x * pas, v.z * pas);
  }
  if (!doux.matches && t - dernier > 32 && (vol || visite || lecture.moi || ["libre", "objet", "mur"].includes(mode))) { piece.animer(t / 1000, pose); if (!dansCuisine() || piece.porte.v) chat.vivre((t - dernier) / 1000, pose); sale = true; }
  if (!sale || document.hidden) return; sale = false; dernier = t;
  rendu.render(scene, cam); if (mode === "libre") reperes(); montrerJournal(); if (ronds.length) placerRonds();
}
addEventListener("resize", taille); addEventListener("pageshow", taille); new ResizeObserver(() => { const avant = mesure; taille(); if (mesure !== avant) rendu.render(scene, cam); }).observe(rendu.domElement); document.addEventListener("visibilitychange", demander);
canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); if (plumeOuverte()) aRecharger = true; else location.reload(); });
taille();
/* La visite attend Thinh et les images, quelques secondes au plus ; sans animations, on arrive directement au bureau */
if (doux.matches) { placer(devantBureau()); changer("libre"); setTimeout(inviter); }
else { for (let i = 0; i < 40 && !(thinh.pret() && !imagesAttendues); i++) await new Promise(ok => setTimeout(ok, 150)); const [, x, y, z, a, p] = VISITE[0]; placer({ x, y, z, a, p }); visiter(); }
rendu.render(scene, cam); $("attente").classList.add("parti"); requestAnimationFrame(t => { avantT = dernier = t; boucle(t); });
setTimeout(() => { if (!vue) journal.prevoir(1); }, 3000);
