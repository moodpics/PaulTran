/* Les objets de Paul : ce qui est posé sur le bureau et sur l'étagère, et le canapé.
   Chaque objet que l'on peut approcher est rendu avec le cadrage qui le montre bien. */
import * as T from "./three.module.min.js";
import { toile, texture, papier, ecrire, filet, alea, police, ENCRE, GRIS } from "./dessin.js";

const V = (x, y, z) => new T.Vector3(x, y, z);

/* Une feuille imprimée, posée à plat (ou tournée par la matrice m) */
function imprime(scene, l, h, c, m) {
  const p = new T.Mesh(new T.PlaneGeometry(l, h), new T.MeshBasicMaterial({ map: texture(c) })); p.applyMatrix4(m); scene.add(p); return p;
}
function enveloppe(i) {
  const [c, x] = toile(880, 440); papier(x, 880, 440); x.strokeStyle = GRIS; x.lineWidth = 3; x.strokeRect(2, 2, 876, 436);
  if (i % 3 === 1) for (let k = 0; k < 44; k++) { x.fillStyle = k % 2 ? "#bdbbb8" : "#4a4948"; for (const y of [4, 422]) { x.beginPath(); x.moveTo(k * 20 + 6, y); x.lineTo(k * 20 + 16, y); x.lineTo(k * 20 + 10, y + 14); x.lineTo(k * 20, y + 14); x.fill(); } }
  /* Timbre dentelé et cachet */
  x.fillStyle = "#fff"; x.fillRect(736, 34, 104, 124); x.strokeStyle = ENCRE; x.lineWidth = 3; x.setLineDash([7, 5]); x.strokeRect(736, 34, 104, 124); x.setLineDash([]); x.fillStyle = "#a9a7a4"; x.fillRect(750, 48, 76, 96);
  x.strokeStyle = "rgba(35,34,34,.65)"; for (const r of [52, 40]) { x.beginPath(); x.arc(690, 100, r, 0, 7); x.stroke(); } for (let k = 0; k < 4; k++) { x.beginPath(); for (let u = 0; u < 130; u += 6) x.lineTo(520 + u, 70 + k * 20 + Math.sin(u / 14) * 5); x.stroke(); }
  ecrire(x, "Monsieur\nTrân Van Thinh", 300, 200, { taille: 78, style: "italic", largeur: 560, ligne: 1.1 }); filet(x, 300, 384, 300, 2, GRIS);
  return c;
}
/* Une de journal : le titre seul est lisible, les colonnes sont des lignes de gris, sans faux articles */
function gazette(titre, style, graisse, sous) {
  const [c, x] = toile(1160, 800); papier(x, 1160, 800); x.strokeStyle = GRIS; x.lineWidth = 3; x.strokeRect(2, 2, 1156, 796);
  let t = sous ? 138 : 128; do { x.font = police(t, style, graisse); t -= 4; } while (x.measureText(titre).width > 1060);
  ecrire(x, titre, 580, 6, { taille: t, style, graisse, align: "center", largeur: 1150 });
  if (sous) ecrire(x, sous, 580, 134, { taille: 66, style: "italic", align: "center" }); const y0 = sous ? 232 : 176; filet(x, 40, y0 - 14, 1080, 5);
  x.fillStyle = "#b4b2af"; x.fillRect(410, y0 + 20, 340, 230); x.strokeStyle = ENCRE; x.lineWidth = 2; x.strokeRect(410, y0 + 20, 340, 230);
  for (let k = 0; k < 3; k++) { filet(x, 40 + k * 370, y0 + (k === 1 ? 276 : 24), 300, 14, "#4a4948"); for (let y = y0 + (k === 1 ? 312 : 60); y < 770; y += 17) filet(x, 40 + k * 370, y, alea() < .12 ? alea(120, 280) : 340, 5, "#a3a19e"); }
  return c;
}

export function poserObjets(scene, B, { boite, rond, ajouter, poser }) {
  const sur = [], plat = (x, y, z, r) => poser(x, y, z, -Math.PI / 2, 0, r), y = B.y;
  const objet = (nom, x, z, l, h, haut, lv = l, hv = h, a = 0) => sur.push({ nom, c: [x, y + haut / 2, z], t: [l, haut, h], l: lv, h: hv, a, p: -1.05 });

  /* Le courrier, en pile bien droite */
  { const cx = -1.2, cz = -2.12, g = .16; let h = 0;
    for (let i = 0; i < 15; i++) { const e = alea(.003, .0055), r = g + alea(-.05, .05); boite("creme", .22, e, .11, cx + alea(-.004, .004), y + h + e / 2, cz + alea(-.004, .004), { r: [0, r, 0], e: .0012 }); h += e; }
    [[-.022, -.03, .3], [.014, -.014, .06], [0, .006, g]].forEach(([dx, dz, r], i) => { boite("creme", .22, .003, .11, cx + dx, y + h + .0015, cz + dz, { r: [0, r, 0], e: .0012 }); h += .0034; imprime(scene, .22, .11, enveloppe(i), plat(cx + dx, y + h, cz + dz, r)); });
    objet("Le courrier", cx, cz, .27, .2, h, .32, .22, g); }

  /* Les journaux, en escalier pour que chaque titre se voie */
  { const cx = 1.12, r = -.08; let h = 0;
    [["Le Monde", "", 600], ["La Croix", "", 600], ["Réforme", "", 600], ["LE MONDE", "", 500, "diplomatique"]].forEach(([t, s, g, sous], i) => { const z = -2.79 + i * .047;
      for (const k of [0, 1]) { boite("creme", .29, .0065, .2, cx + alea(-.002, .002), y + h + .00325, z + (k ? 0 : .002), { r: [0, r, 0], e: .0013 }); h += .0068; }
      imprime(scene, .29, .2, gazette(t, s, g, sous), plat(cx, y + h, z, r)); });
    objet("Les journaux", cx, -2.72, .31, .35, h, .36, .38, r); }

  /* Trois boîtes : élastiques, trombones, loupe */
  const casier = (x, z, l, p) => { const h = .03, e = .005; boite("chene", l, e, p, x, y + e / 2, z, { e: .0015 }); for (const s of [-1, 1]) { boite("chene", l, h, e, x, y + h / 2, z + s * (p - e) / 2, { e: .0015 }); boite("chene", e, h, p - 2 * e, x + s * (l - e) / 2, y + h / 2, z, { e: .0015 }); } };
  casier(1.135, -2.08, .13, .11); casier(1.28, -2.08, .13, .11); casier(1.2075, -2.215, .275, .12);
  for (let i = 0; i < 24; i++) { const g = new T.TorusGeometry(alea(.012, .021), .0011, 5, 26); g.scale(1, alea(.6, 1), 1); ajouter(["noir", "gris", "laiton"][i % 3], g, poser(1.135 + alea(-.034, .034), y + .007 + i * .0007, -2.08 + alea(-.025, .025), -Math.PI / 2 + alea(-.2, .2), 0, alea(0, 3))); }
  for (let i = 0; i < 26; i++) { const k = .0036, pts = [[-3, 1], [2.6, 1], [3.6, 0], [2.6, -1], [-3.6, -1], [-4.6, .25], [-3.6, 1.6], [3.2, 1.6]].map(([a, b]) => V(a * k, b * k, 0));
    ajouter(i % 3 ? "noir" : "gris", new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, "catmullrom", .3), 30, .0007, 4), poser(1.28 + alea(-.036, .036), y + .0065 + i * .0006, -2.08 + alea(-.03, .03), -Math.PI / 2 + alea(-.15, .15), 0, alea(0, 6.28))); }
  { const m = poser(1.16, y + .013, -2.215, -Math.PI / 2, 0, -.1), f = (g, mat, n) => ajouter(mat, g, m.clone().multiply(n || new T.Matrix4()));
    f(new T.TorusGeometry(.04, .0042, 8, 40), "noir"); f(new T.CircleGeometry(.038, 36), "aluclair"); f(new T.CylinderGeometry(.0045, .0045, .018, 12), "laiton", poser(.052, 0, 0, 0, 0, Math.PI / 2)); f(new T.CylinderGeometry(.0085, .0065, .095, 14), "noir", poser(.107, 0, 0, 0, 0, Math.PI / 2)); }
  objet("Élastiques, trombones et loupe", 1.2075, -2.15, .29, .26, .034, .33, .29);

  /* L'opinel, fermé : la lame rentrée dans le manche, seul son dos dépasse de la fente */
  { const m = poser(.925, y + .0125, -2.33, 0, 1.1);
    const pr = [[0, 0], [.0085, .001], [.0125, .013], [.0112, .052], [.0102, .08], [.011, .1], [.0106, .105], [0, .105]].map(([a, b]) => new T.Vector2(a, b)), g = new T.LatheGeometry(pr, 22); g.rotateZ(Math.PI / 2); g.translate(.0525, 0, 0); ajouter("cuir", g, m);
    const v = new T.CylinderGeometry(.0116, .0116, .014, 22, 1); v.rotateZ(Math.PI / 2); ajouter("aluclair", v, m.clone().multiply(poser(-.044, 0, 0)));
    for (const s of [-1, 1]) boite("noir", .084, .001, .0012, .001, .0112, s * .0019, { e: 0, parent: m });
    const s = new T.Shape(); s.moveTo(-.05, 0); s.lineTo(-.05, .0125); s.lineTo(.02, .0142); s.quadraticCurveTo(.04, .0138, .044, .009); s.lineTo(.044, 0); s.closePath(); const l = new T.ExtrudeGeometry(s, { depth: .0018, bevelEnabled: false }); l.translate(0, 0, -.0009); ajouter("alu", l, m);
    boite("noir", .014, .0011, .0004, .022, .0128, .0011, { e: 0, parent: m }); }
  objet("L'opinel et le couteau suisse", .93, -2.22, .16, .36, .03, .3, .37);

  /* Un carnet et ses lunettes, puis le pot à crayons */
  { boite("livre3", .15, .013, .21, -.83, y + .0065, -2.17, { r: [0, .06, 0], e: .002 }); boite("creme", .146, .009, .206, -.828, y + .0065, -2.169, { r: [0, .06, 0], e: 0 });
    const m = poser(-.83, y + .0165, -2.15, 0, .35), t = (pts, r = .0014) => ajouter("noir", new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p))), 30, r, 6), m);
    for (const s of [-1, 1]) { const g = new T.TorusGeometry(.0225, .0017, 6, 36); g.scale(1.06, 1, 1); ajouter("noir", g, m.clone().multiply(poser(s * .031, .022, 0, -.12))); t([[s * .054, .03, 0], [s * .052, .03, -.006], [s * .01, .012, -.012 - s * .003], [-s * .05, .008, -.013 - s * .003], [-s * .062, .003, -.012]]); }
    t([[-.009, .026, 0], [0, .031, .002], [.009, .026, 0]]); objet("Le carnet et les lunettes", -.83, -2.17, .17, .22, .05, .24, .24, .06); }
  { const px = -.4, pz = -2.8; rond("gris", .036, .036, .095, px, y + .0475, pz, { e: .002 }); rond("noir", .032, .032, .001, px, y + .0955, pz, { e: 0 });
    for (let i = 0; i < 7; i++) { const a = i * .9, l = alea(.15, .185), q = poser(px + Math.cos(a) * .017, y + .012 + l / 2, pz + Math.sin(a) * .017, Math.sin(a) * .13, 0, -Math.cos(a) * .13), mat = ["noir", "aluclair", "gris"][i % 3];
      ajouter(mat, new T.CylinderGeometry(.0037, .0037, l, 7), q); ajouter("chene", new T.CylinderGeometry(.0008, .0037, .016, 7), q.clone().multiply(poser(0, l / 2 + .008, 0))); } }
  return sur;
}

/* Le Nikon, sur l'étagère, objectif vers la pièce */
export function poserNikon(scene, x, y, z, { boite, ajouter, poser }) {
  const m = poser(x, y, z, 0, -Math.PI / 2 + .22), k = 1.12, P = (...a) => m.clone().multiply(poser(...a)), b = (mat, w, h, d, X, Y, Z, e = .002, r) => boite(mat, w * k, h * k, d * k, X * k, Y * k, Z * k, { e, parent: m, r: r || [0, 0, 0] });
  const cyl = (mat, r1, r2, h, X, Y, Z, couche) => { const g = new T.CylinderGeometry(r1 * k, r2 * k, h * k, 32); if (couche) g.rotateX(Math.PI / 2); ajouter(mat, g, P(X * k, Y * k, Z * k)); };
  b("noir", .146, .058, .044, 0, .037, 0); b("aluclair", .146, .016, .044, 0, .074, 0); b("aluclair", .146, .009, .044, 0, .0045, 0);
  /* Prisme, molettes, griffe */
  { const s = new T.Shape(); s.moveTo(-.028 * k, 0); s.lineTo(.028 * k, 0); s.lineTo(.017 * k, .025 * k); s.lineTo(-.017 * k, .025 * k); s.closePath(); const g = new T.ExtrudeGeometry(s, { depth: .046 * k, bevelEnabled: false }); ajouter("noir", g, P(0, .082 * k, -.02 * k)); }
  cyl("alu", .0125, .0125, .011, -.052, .087, 0); cyl("alu", .0105, .0105, .009, .05, .086, 0); cyl("alu", .004, .004, .007, .034, .085, .008); b("alu", .03, .0035, .007, .054, .092, .012, .001, [0, -.4, 0]);
  /* Objectif */
  cyl("alu", .033, .034, .008, 0, .042, .026, 1); cyl("noir", .0305, .0305, .02, 0, .042, .04, 1); cyl("aluclair", .0315, .0315, .005, 0, .042, .0525, 1); cyl("noir", .029, .0305, .017, 0, .042, .0635, 1); cyl("gris", .0225, .0225, .001, 0, .042, .0725, 1);
  ajouter("aluclair", new T.TorusGeometry(.0225 * k, .0011 * k, 6, 36), P(0, .042 * k, .0728 * k)); ajouter("aluclair", new T.CircleGeometry(.006 * k, 16), P(-.007 * k, .049 * k, .0733 * k));
  /* Courroie, posée sur l'étagère */
  for (const d of [0, .004]) ajouter("noir", new T.TubeGeometry(new T.CatmullRomCurve3([[-.074, .066, 0], [-.088, .03, .012], [-.092, .004 + d, .035], [-.05, .003 + d, .072 + d], [.03, .003 + d, .088], [.09, .004 + d, .05 + d], [.09, .03, .012], [.074, .066, 0]].map(p => V(...p.map(q => q * k)))), 60, .0026, 5), m);
  const [c, g] = toile(512, 160); g.fillStyle = "#1f1e1e"; g.fillRect(0, 0, 512, 160); g.font = '700 118px "Nunito Sans", Arial, sans-serif'; g.fillStyle = "#fbfaf8"; g.textAlign = "center"; g.fillText("Nikon", 256, 118, 470);
  imprime(scene, .034 * k, .0106 * k, c, P(0, .0925 * k, .0265 * k));
  return { nom: "L'appareil photo Nikon", c: [x, y + .055, z], t: [.16, .13, .2], l: .3, h: .19, a: -Math.PI / 2, p: -.12 };
}

/* Le canapé, face à la fenêtre, avec de la place pour passer derrière */
export const CANAPE = { x: -.2, z: 1.95, l: 2.06, p: .9 };
export function poserCanape({ boite, poser }) {
  const m = poser(CANAPE.x, 0, CANAPE.z), b = (mat, w, h, d, X, Y, Z, r) => boite(mat, w, h, d, X, Y, Z, { parent: m, r: r || [0, 0, 0], e: .007 });
  b("tissu", 2, .2, .82, 0, .23, 0); b("tissu", 1.76, .5, .18, 0, .58, .33, [.13, 0, 0]);
  for (const s of [-1, 1]) { b("tissu", .17, .46, .86, s * .945, .38, 0); for (const z of [-.34, .34]) b("noyer", .055, .13, .055, s * .9, .065, z); }
  for (const s of [-1, 0, 1]) { b("creme", .572, .13, .62, s * .583, .395, -.1); b("creme", .56, .38, .14, s * .583, .63, .2, [.2, 0, 0]); }
  b("cuir", .36, .34, .1, -.62, .6, .03, [.32, .25, .06]);
}
