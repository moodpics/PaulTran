/* La pièce : murs, fenêtre sur les étoiles, bureau, mobilier. Unités en mètres.
   x : gauche (-) → droite (+) ; z : fenêtre (-) → fond (+) ; y : hauteur. */
import * as T from "./three.module.min.js";
import { lavis, bois, texture, toile, alea, aPart, ombre } from "./dessin.js";
import { poserObjets, poserNikon, poserCanape, poserBouddha, poserBequille, poserMedailles, poserDrapeau, CANAPE } from "./objets.js";
import { poserThinh, THINH } from "./thinh.js";
import { CUISINE, PORTE, OBSTACLES_CUISINE, construireCuisine, construireBattant, animerCuisine, poserRadio } from "./cuisine.js";
import { poserCoffret, construireSerrure } from "./serrure.js";
import { crayon } from "./crayon.js";
import { poserLumieres, allumer } from "./lumieres.js";

export { CUISINE, PORTE, OBSTACLES_CUISINE };
export const PIECE = { x0: -4, x1: 4, z0: -3, z1: 3.6, h: 3.1 };
/* Le MacBook Pro : k agrandit tout, écran compris */
export const ORDI = { x: -1.09, z: -2.6, r: .3, k: 1.34 };
/* Le stylo, posé contre le livre d'or */
const STYLO = { x: 1.035, z: -2.2 };
export const BUREAU = { y: .76, x0: -1.5, x1: 1.5, z0: -2.96, z1: -1.92 };
/* Meubles qu'on ne traverse pas : [x0, x1, z0, z1] */
/* Ce qui arrête le visiteur ; on passe à travers le canapé et la chaise du bureau (Seb, 26/12) */
export const OBSTACLES = [[-1.5, 1.5, -3, -1.92], [3.35, 4, -1.5, 1.5], [THINH.x - .6, THINH.x + .6, THINH.z - .72, THINH.z + .56], [1.55, 1.9, 3, 3.4], [3.4, 4, -2.72, -1.88], [-3.75, -2.95, -2.9, -2.2], [-4, -3.14, 2.74, 3.6]];

const lots = {}, M = new T.Matrix4(), Q = new T.Quaternion(), E = new T.Euler();
function ajouter(mat, geo, m) {
  const g = geo.index ? geo.toNonIndexed() : geo; g.applyMatrix4(m);
  const l = lots[mat] ||= { position: [], normal: [], uv: [] };
  for (const k in l) l[k].push(g.attributes[k].array);
}
/* Réunit les volumes posés jusqu'ici, un seul par matière, dans « parent » */
function reunir(matieres, parent, ombres = true) {
  for (const [n, l] of Object.entries(lots)) {
    const g = new T.BufferGeometry();
    for (const [k, t] of [["position", 3], ["normal", 3], ["uv", 2]]) { const a = new Float32Array(l[k].reduce((s, q) => s + q.length, 0)); let o = 0; for (const q of l[k]) { a.set(q, o); o += q.length; } g.setAttribute(k, new T.BufferAttribute(a, t)); }
    const m = new T.Mesh(g, matieres[n]); m.castShadow = m.receiveShadow = ombres && n !== "encre"; m.matrixAutoUpdate = false; parent.add(m); delete lots[n];
  }
}
const poser = (x, y, z, rx = 0, ry = 0, rz = 0) => new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz, "YXZ")), new T.Vector3(1, 1, 1));
/* Trait d'encre : une baguette très fine, un peu tremblée, comme un contour au crayon */
function trait(p, q, e, m) {
  const a = p.clone().applyMatrix4(m), b = q.clone().applyMatrix4(m), d = b.clone().sub(a), l = d.length(); if (l < 1e-4) return;
  const j = Math.min(e * .8, l * .02), v = () => new T.Vector3(alea(-j, j), alea(-j, j), alea(-j, j)); a.add(v()); b.add(v()); d.copy(b).sub(a);
  ajouter("encre", new T.BoxGeometry(e, e, l + e * 1.5 + (e > .0035 ? Math.min(.03, l * .07) : 0)), M.compose(a.add(b).multiplyScalar(.5), Q.setFromUnitVectors(new T.Vector3(0, 0, 1), d.normalize()), new T.Vector3(1, 1, 1)));
}
function boite(mat, w, h, d, x, y, z, { r = [0, 0, 0], e = .006, ech = 1.6, parent } = {}) {
  const g = new T.BoxGeometry(w, h, d), uv = g.attributes.uv, dims = [[d, h], [d, h], [w, d], [w, d], [w, h], [w, h]];
  dims.forEach(([a, b], f) => { const du = alea(), dv = alea(); for (let i = f * 4; i < f * 4 + 4; i++) { const u = uv.getX(i) * a, v = uv.getY(i) * b; uv.setXY(i, (b > a ? v : u) / ech + du, (b > a ? u : v) / ech + dv); } });
  const m = poser(x, y, z, ...r); if (parent) m.premultiply(parent);
  ajouter(mat, g, m);
  if (e) { const X = w / 2, Y = h / 2, Z = d / 2, P = (a, b, c) => new T.Vector3(a * X, b * Y, c * Z);
    for (const a of [-1, 1]) for (const b of [-1, 1]) { trait(P(-1, a, b), P(1, a, b), e, m); trait(P(a, -1, b), P(a, 1, b), e, m); trait(P(a, b, -1), P(a, b, 1), e, m); } }
}
function rond(mat, r1, r2, h, x, y, z, { e = .005, r = [0, 0, 0], parent } = {}) {
  const m = poser(x, y, z, ...r); if (parent) m.premultiply(parent);
  ajouter(mat, new T.CylinderGeometry(r1, r2, h, 28), m);
  if (e) for (const [q, s] of [[r1, 1], [r2, -1]]) ajouter("encre", new T.TorusGeometry(q, e / 2, 3, 28), m.clone().multiply(poser(0, s * h / 2, 0, Math.PI / 2)));
}

export function construirePiece(scene, charger, demander) {
  const { x0, x1, z0, z1, h } = PIECE, L = x1 - x0, P = z1 - z0, zc = (z0 + z1) / 2;
  /* Murs, sol, plafond */
  boite("sol", L, .1, P, 0, -.05, zc, { e: 0, ech: 2 });
  boite("plafond", L + .4, .1, P + .4, 0, h + .05, zc, { e: 0, ech: 4 });
  boite("mur", .2, h, P + .4, x0 - .1, h / 2, zc, { e: 0, ech: 4 });
  boite("mur", .2, h, P + .4, x1 + .1, h / 2, zc, { e: 0, ech: 4 });
  /* Le mur du fond, percé d'une porte */
  boite("mur", PORTE.x0 - x0, h, .2, (x0 + PORTE.x0) / 2, h / 2, PORTE.z, { e: 0, ech: 4 }); boite("mur", x1 - PORTE.x1, h, .2, (x1 + PORTE.x1) / 2, h / 2, PORTE.z, { e: 0, ech: 4 }); boite("mur", PORTE.x1 - PORTE.x0, h - PORTE.h, .2, (PORTE.x0 + PORTE.x1) / 2, (h + PORTE.h) / 2, PORTE.z, { e: 0, ech: 4 });
  const f = { x0: -2.6, x1: 3.1, y0: .93, y1: 2.78 }, zf = z0 - .1, fl = f.x1 - f.x0, fh = f.y1 - f.y0;
  boite("mur", f.x0 - x0, h, .2, (x0 + f.x0) / 2, h / 2, zf, { e: 0, ech: 4 });
  boite("mur", x1 - f.x1, h, .2, (x1 + f.x1) / 2, h / 2, zf, { e: 0, ech: 4 });
  boite("mur", fl, f.y0, .2, (f.x0 + f.x1) / 2, f.y0 / 2, zf, { e: 0, ech: 4 });
  boite("mur", fl, h - f.y1, .2, (f.x0 + f.x1) / 2, (h + f.y1) / 2, zf, { e: 0, ech: 4 });
  /* Les angles de la pièce, tracés comme le reste */
  { const V = (x, y, z) => new T.Vector3(x, y, z), I = new T.Matrix4(), a = x0 + .004, b = x1 - .004, c = z0 + .004, d = z1 - .004, H = h - .004;
    for (const [x, z] of [[a, c], [b, c], [b, d], [a, d]]) trait(V(x, 0, z), V(x, H, z), .007, I);
    for (const [p, q] of [[V(a, H, c), V(b, H, c)], [V(b, H, c), V(b, H, d)], [V(b, H, d), V(a, H, d)], [V(a, H, d), V(a, H, c)], [V(a, .004, c), V(b, .004, c)]]) trait(p, q, .007, I); }
  /* Fenêtre */
  const c = .11;
  boite("chene", fl + c * 2, c, .3, (f.x0 + f.x1) / 2, f.y1 + c / 2 - .02, zf + .02);
  boite("chene", fl + c * 2 + .1, .06, .36, (f.x0 + f.x1) / 2, f.y0 - .02, zf + .03);
  boite("chene", c, fh, .3, f.x0 - c / 2 + .02, (f.y0 + f.y1) / 2, zf + .02);
  boite("chene", c, fh, .3, f.x1 + c / 2 - .02, (f.y0 + f.y1) / 2, zf + .02);
  boite("creme", fl, .025, .05, (f.x0 + f.x1) / 2, f.y0 + .022, zf - .06, { e: .004 });
  /* Plinthes, poutres */
  boite("chene", .03, .12, P, x0 + .015, .06, zc, { e: .005 }); boite("chene", .03, .12, P, x1 - .015, .06, zc, { e: .005 }); for (const [a, b] of [[x0, PORTE.x0 - .06], [PORTE.x1 + .06, x1]]) boite("chene", b - a, .12, .03, (a + b) / 2, .06, z1 - .015, { e: .005 });
  for (const z of [-1.5, .3, 2.1]) boite("noyer", L, .16, .16, 0, h - .08, z, { e: .008 });

  /* Bureau */
  const b = BUREAU, bw = b.x1 - b.x0, bd = b.z1 - b.z0, bz = (b.z0 + b.z1) / 2;
  boite("plateau", bw, .045, bd, 0, b.y - .0225, bz, { e: .005, ech: 1.3 });
  boite("noyer", bw - .1, .1, bd - .08, 0, b.y - .095, bz, { e: .005 });
  for (const x of [-1, 1]) {
    boite("noyer", .5, .56, bd - .1, x * (bw / 2 - .3), .36, bz, { e: .006 });
    for (const y of [.19, .37, .55]) { boite("chene", .42, .155, .02, x * (bw / 2 - .3), y, b.z1 - .05, { e: .004 }); rond("laiton", .014, .014, .03, x * (bw / 2 - .3), y, b.z1 - .03, { r: [Math.PI / 2, 0, 0], e: .002 }); }
  }
  /* Ordinateur */
  const ordi = poser(ORDI.x, b.y, ORDI.z, 0, ORDI.r).scale(new T.Vector3(ORDI.k, ORDI.k, ORDI.k));
  boite("alu", .34, .012, .235, 0, .006, 0, { e: .003, parent: ordi }); boite("noir", .286, .001, .112, 0, .0124, -.045, { e: 0, parent: ordi });
  for (const x of [-1, 1]) boite("gris", .014, .0006, .108, x * .156, .0124, -.045, { e: 0, parent: ordi });
  for (let i = 0; i < 6; i++) for (let k = 0; k < 14; k++) if (i < 5 || k < 4 || k > 8) boite("gris", .0172, .002, i ? .0155 : .009, -.13 + k * .02, .0138, (i ? -.081 : -.095) + (i ? i - 1 : 0) * .0185, { e: 0, parent: ordi });
  boite("gris", .094, .002, .0155, 0, .0138, -.007, { e: 0, parent: ordi });
  boite("aluclair", .135, .0008, .078, 0, .0124, .063, { e: .0014, parent: ordi });
  boite("alu", .34, .225, .004, 0, .1175, -.1575, { e: .003, r: [-.3, 0, 0], parent: ordi }); boite("noir", .334, .219, .003, 0, .1178, -.1545, { e: 0, r: [-.3, 0, 0], parent: ordi });
  /* La souris sur son tapis */
  { const t = poser(-.665, b.y, -2.49, 0, .12); boite("gris", .235, .004, .2, 0, .002, 0, { e: .0025, parent: t });
    const c = t.clone().multiply(poser(.012, .004, .01, 0, .1)), g = new T.SphereGeometry(1, 28, 14, 0, 6.2832, 0, Math.PI / 2); g.scale(.0325, .021, .058); ajouter("livre3", g, c);
    const o = new T.TorusGeometry(1, .035, 4, 40); o.rotateX(Math.PI / 2); o.scale(.0328, .03, .0583); ajouter("noir", o, c.clone().multiply(poser(0, .001, 0)));
    boite("noir", .0012, .0006, .05, 0, .0195, -.022, { e: 0, r: [-.13, 0, 0], parent: c });
    /* Son fil, jusqu'au flanc de l'ordinateur */
    const fil = new T.CatmullRomCurve3([[-.659, .011, -2.533], [-.655, .0065, -2.575], [-.668, .0062, -2.64], [-.73, .003, -2.69], [-.8, .003, -2.668], [-.85, .004, -2.69], [-.893, .009, -2.722]].map(([x, y, z]) => new T.Vector3(x, b.y + y, z)));
    ajouter("noir", new T.TubeGeometry(fil, 60, .0021, 6), new T.Matrix4()); }
  /* Couteau suisse */
  const cout = poser(-.61, b.y + .012, -2.09, 0, .5);
  { const g = new T.CapsuleGeometry(.0125, .066, 4, 14).toNonIndexed(); g.rotateZ(Math.PI / 2); g.scale(1, .8, 1); ajouter("rouge", g, cout);
    boite("alu", .07, .006, .027, 0, 0, 0, { e: 0, parent: cout });
    boite("creme", .011, .0006, .0035, .018, .0102, 0, { e: 0, parent: cout }); boite("creme", .0035, .0006, .011, .018, .0102, 0, { e: 0, parent: cout });
    [[.036, .062, -.75], [-.034, .05, .55], [-.01, .042, 1.2]].forEach(([x, l, a]) => { const s = new T.Shape(); s.moveTo(0, -.004); s.lineTo(l * .8, -.004); s.quadraticCurveTo(l, -.002, l, .003); s.lineTo(0, .005); const q = new T.ExtrudeGeometry(s, { depth: .0012, bevelEnabled: false }); q.rotateX(-Math.PI / 2); if (x < 0) q.rotateY(Math.PI); ajouter("alu", q, cout.clone().multiply(poser(x, 0, -.008, 0, a))); }); }
  /* Stylo, crayon, tasse */
  rond("bleu", .0042, .0042, .13, STYLO.x, b.y + .005, STYLO.z, { r: [Math.PI / 2, .35, 0], e: .001 }); rond("laiton", .0005, .0042, .016, STYLO.x - Math.sin(.35) * .073, b.y + .005, STYLO.z - Math.cos(.35) * .073, { r: [-Math.PI / 2, .35, 0], e: 0 });
  rond("creme", .04, .034, .085, -.2, b.y + .043, -2.82, { e: .002 }); rond("noir", .035, .035, .002, -.2, b.y + .082, -2.82, { e: 0 });
  ajouter("creme", new T.TorusGeometry(.024, .005, 6, 18), poser(-.155, b.y + .043, -2.82));
  /* Lampe de bureau */
  rond("laiton", .075, .08, .02, -.6, b.y + .01, -2.8, { e: .003 }); rond("laiton", .008, .008, .4, -.6, b.y + .2, -2.8, { e: 0 });
  rond("vert", .05, .13, .12, -.6, b.y + .43, -2.8, { e: .004 });

  const outils = { boite, rond, ajouter, poser }, objets = poserObjets(scene, b, outils); poserCanape(outils); objets.push(poserMedailles(scene, outils, charger), poserDrapeau(scene, b, outils)); objets.push(poserBouddha(scene, outils, () => { scene.userData.ombrer?.(); demander(); })); objets.push(poserThinh(scene, outils, charger, () => { scene.userData.ombrer?.(); demander(); }));

  /* Chaise, devant le bureau, un peu de biais */
  const ch = poser(0, 0, -1.42, 0, .42);
  boite("chene", .43, .04, .42, 0, .45, 0, { parent: ch }); boite("tissu", .39, .035, .38, 0, .487, 0, { parent: ch, e: .004 });
  for (const x of [-.19, .19]) { boite("chene", .036, .44, .036, x, .22, -.18, { parent: ch }); boite("chene", .036, .92, .036, x, .46, .19, { parent: ch }); }
  for (const y of [.62, .74, .86]) boite("chene", .36, .05, .02, 0, y, .19, { parent: ch });

  /* Imprimante sur son petit meuble, dans le coin droit près de la fenêtre ; face tournée vers la pièce */
  { const m = poser(3.7, 0, -2.3, 0, -Math.PI / 2), i = m.clone().multiply(poser(0, .66, -.01));
    boite("noyer", .74, .6, .5, 0, .33, 0, { parent: m }); boite("noyer", .78, .03, .54, 0, .645, 0, { parent: m, e: .004 });
    for (const x of [-.18, .18]) { boite("chene", .34, .54, .015, x, .33, .255, { parent: m, e: .004 }); rond("laiton", .011, .011, .02, x * .25, .36, .27, { r: [Math.PI / 2, 0, 0], parent: m, e: .0015 }); }
    boite("aluclair", .46, .1, .37, 0, .05, 0, { parent: i, e: .004 }); boite("aluclair", .46, .075, .3, 0, .1975, -.035, { parent: i, e: .004 }); boite("noir", .4, .065, .3, 0, .1295, -.03, { parent: i, e: 0 });
    for (const x of [-1, 1]) boite("aluclair", .035, .065, .34, x * .2125, .1295, -.01, { parent: i, e: .003 });
    boite("gris", .4, .012, .3, 0, .241, -.035, { parent: i, e: .003 });                                    // vitre du scanner
    boite("noir", .15, .004, .055, .12, .2, .118, { r: [Math.PI / 2 - .25, 0, 0], parent: i, e: 0 });          // écran de commande
    boite("gris", .3, .006, .2, 0, .102, .235, { r: [.06, 0, 0], parent: i, e: .003 }); boite("livre3", .21, .003, .27, 0, .11, .2, { r: [.06, 0, 0], parent: i, e: .002 });      // la feuille qui sort
    boite("gris", .27, .2, .008, 0, .3, -.2, { r: [-.3, 0, 0], parent: i, e: .003 }); boite("livre3", .21, .25, .006, 0, .325, -.193, { r: [-.3, 0, 0], parent: i, e: .002 }); }  // le papier en réserve

  /* Bibliothèque */
  const bx = 3.82, bh = 2.35;
  boite("noyer", .34, .06, 3, bx, .1, 0); boite("noyer", .36, .06, 3.06, bx, bh, 0); boite("noyer", .02, bh, 3, 3.985, bh / 2, 0, { e: 0 });
  for (const z of [-1.5, -.5, .5, 1.5]) boite("noyer", .34, bh, .04, bx, bh / 2, z);
  const teintes = ["livre1", "livre2", "livre3", "livre4", "livre5", "livre6"];
  for (let e = 0; e < 5; e++) { const y = .13 + e * .445; if (e) boite("noyer", .33, .03, 2.96, bx, y - .015, 0);
    for (let k = 0; k < 3; k++) { let z = -1.47 + k; const nikon = e === 3 && k === 1, fin = z + (nikon ? .52 : alea() < .35 ? .6 : .93); if (nikon) objets.push(poserNikon(scene, bx - .07, y, .27, outils));
      while (z < fin) { const ep = alea(.022, .055), H = alea(.24, .36), pr = alea(.18, .23); if (z + ep > -1.47 + k + .94) break; const t = teintes[Math.floor(alea(0, 6))];
        boite(t, pr, H, ep, bx - .03, y + H / 2, z + ep / 2, { e: .003 }); if (alea() < .6) boite("laiton", .001, .012, ep * .7, bx - .031 - pr / 2, y + H * alea(.6, .85), z + ep / 2, { e: 0 }); z += ep + .001; } } }
  aPart(() => poserCoffret(outils));
  /* Lampadaire */
  rond("laiton", .14, .15, .025, 1.72, .013, 3.2); rond("laiton", .011, .011, 1.5, 1.72, .76, 3.2, { e: 0 }); rond("luit", .13, .21, .25, 1.72, 1.6, 3.2);
  poserLumieres(outils);
  /* Tapis */
  boite("tapis", 3.1, .012, 2.1, -.3, .006, .75, { e: .012, ech: 2.6 }); boite("tapisbord", 2.8, .002, 1.8, -.3, .013, .75, { e: .007, ech: 2.6 }); boite("tapis", 2.6, .002, 1.6, -.3, .0145, .75, { e: 0, ech: 2.6 });
  /* Plante, à gauche de la fenêtre */
  rond("terrecuite", .2, .15, .34, -3.35, .17, -2.55); rond("noir", .185, .185, .01, -3.35, .338, -2.55, { e: 0 });
  for (let i = 0; i < 17; i++) { const s = new T.Shape(), l = alea(.45, .85), w = alea(.05, .085); s.moveTo(0, 0); s.quadraticCurveTo(w, l * .45, 0, l); s.quadraticCurveTo(-w, l * .45, 0, 0);
    const g = new T.ShapeGeometry(s, 8), p = g.attributes.position, pen = alea(.15, .9); for (let k = 0; k < p.count; k++) { const v = p.getY(k); p.setZ(k, pen * v * v * .9); p.setY(k, v * (1 - pen * .35 * v)); } g.computeVertexNormals(); ajouter(i % 3 ? "feuille" : "feuille2", g, poser(-3.35, .33, -2.55, 0, i * 2.4)); }
  /* L'encadrement de la porte, au fond à gauche. Il dépasse un peu du mur dans l'ouverture : exactement au même plan, bois et mur clignotaient */
  for (const s of [-1, 1]) boite("noyer", .064, PORTE.h + .06, .24, (s < 0 ? PORTE.x0 : PORTE.x1) + s * .028, (PORTE.h + .06) / 2, PORTE.z); boite("noyer", PORTE.x1 - PORTE.x0 + .124, .0645, .246, (PORTE.x0 + PORTE.x1) / 2, PORTE.h + .02975, PORTE.z);
  objets.push({ ...poserRadio(outils, .3, b.y, -2.8, -.06), nom: "La radio", radio: "bureau" });

  /* Matières : des gris seulement, que le crayon transforme en hachures */
  const veine = "#8a8886", bo = texture(bois("#dcdad7", veine), true), pl = texture(bois("#efedea", "#a19f9c"), true), so = texture(bois("#eceae7", "#a5a3a0", 8), true), ti = texture(lavis(512, 512, "#ffffff", ["#c4c4c4", "#ffffff", "#d8d8d8"], { nombre: 26, force: .22, rayon: .3, grain: 0 }), true);
  const mat = (map, color = 0xffffff, sorte = "face", o) => crayon(new T.MeshLambertMaterial({ map, color, ...o }), sorte), deux = { side: T.DoubleSide };
  const matieres = { sol: mat(so, 0xffffff, "fil"), plafond: mat(ti, 0xffffff), mur: mat(ti, 0xffffff), chene: mat(bo, 0xf4f4f4, "fil"), noyer: mat(bo, 0xb4b4b4, "fil"), plateau: mat(pl, 0xffffff, "fil"), creme: mat(ti, 0xdcdcdc), alu: mat(ti, 0xd8d8d8), aluclair: mat(ti, 0xececec), noir: mat(ti, 0x2e2e2e), gris: mat(ti, 0x6a6a6a), laiton: mat(ti, 0xbdbdbd), rouge: mat(ti, 0x585858), bleu: mat(ti, 0x444444), vert: mat(ti, 0x777777, "face", deux),
    tissu: mat(ti, 0xa8a8a8), cuir: mat(ti, 0x868686), abat: mat(ti, 0xffffff), luit: crayon(new T.MeshLambertMaterial({ map: ti, side: T.DoubleSide }), "face", { brille: true }), tapis: mat(ti, 0x8c8c8c), tapisbord: mat(ti, 0xf0f0f0), terrecuite: mat(ti, 0xb0b0b0), feuille: mat(ti, 0x808080, "face", deux), feuille2: mat(ti, 0xb4b4b4, "face", deux),
    livre1: mat(ti, 0x4c4c4c), livre2: mat(ti, 0x6e6e6e), livre3: mat(ti, 0xf2f2f2), livre4: mat(ti, 0x969696), livre5: mat(ti, 0xc6c6c6), livre6: mat(ti, 0x383838), canne: mat(ti, 0x74f04c, "couleur"), or: mat(ti, 0xf2bd3a, "couleur"), etiquette: mat(ti, 0x5567b8, "couleur"), bol: mat(ti, 0xf6f6f6, "face", deux), bouillon: mat(ti, 0x9a9a9a), nouille: mat(ti, 0xffffff), nouille2: mat(ti, 0xd4d4d4), encre: crayon(new T.MeshBasicMaterial(), "trait") };
  reunir(matieres, scene);
  /* La béquille, contre le fauteuil : elle s'efface en même temps que Thinh */
  { const th = objets.find(o => o.voile), voiles = [th.voile, th.vie.uMoi], v = (color, sorte = "face", o) => crayon(new T.MeshLambertMaterial({ map: ti, color, ...o }), sorte, { voiles }), g = new T.Group(); scene.add(g); objets.push({ ...poserBequille(outils, THINH), efface: th.voile });
    reunir({ canne: v(0x74f04c, "couleur"), etiquette: v(0x5567b8, "couleur"), noir: v(0x2e2e2e), gris: v(0x6a6a6a), vert: v(0x777777, "face", deux), encre: crayon(new T.MeshBasicMaterial(), "trait", { voiles }) }, g); }
  /* Le battant de la porte, puis la cuisine secrète, chacun dans son groupe */
  const battant = new T.Group(), cuisine = new T.Group(); battant.position.set(PORTE.x0, 0, PORTE.z + .02); cuisine.visible = false; scene.add(battant, cuisine);
  aPart(() => construireBattant(outils)); reunir(matieres, battant, false); const serrure = aPart(() => construireSerrure(scene, outils, battant, g => reunir(matieres, g, false), demander)); objets.push(serrure.objet); objets.push(construireCuisine({ ...outils, trait })); reunir(matieres, cuisine, false);

  /* Lumière : le soleil entre par la fenêtre, comme dans le dessin */
  scene.add(new T.HemisphereLight(0xffffff, 0xc4c4c4, 2.5));
  const s = new T.DirectionalLight(0xffffff, 1.7); s.position.set(-4.2, 6.4, -9); s.target.position.set(.4, 0, .4); s.castShadow = true;
  s.shadow.mapSize.set(2048, 2048); Object.assign(s.shadow.camera, { left: -6, right: 6, top: 5, bottom: -5, near: 1, far: 22 }); s.shadow.bias = -.0006; s.shadow.normalBias = .02; s.shadow.radius = 3;
  scene.add(s, s.target);
  const l = new T.PointLight(0xffffff, .8, 5, 1.4); l.position.set(1.72, 1.55, 3.05); scene.add(l);

  /* Dehors : un ciel de nuit bleu sombre au crayon de couleur, puis les planètes à des distances différentes */
  const basic = (map, o) => new T.MeshBasicMaterial({ map, ...o });
  const ciel = new T.Mesh(new T.CylinderGeometry(42, 42, 98, 40, 1, true, Math.PI - 1.75, 3.5), crayon(basic(charger("assets/bureau/img/ciel.jpg"), { side: T.BackSide }), "couleur", { ech: [1.5, 1], angle: -.7 })); ciel.position.y = 4; scene.add(ciel);
  const planetes = [];
  const astre = (nom, az, el, dist, taille, rapport = 1, parent = scene) => { const a = az * Math.PI / 180, e = el * Math.PI / 180, m = new T.Mesh(new T.PlaneGeometry(taille * rapport, taille), crayon(basic(charger(`assets/bureau/img/${nom}.webp`), { transparent: true, depthWrite: false }), "couleur", { ech: [rapport, 1], angle: -.9 }));
    m.position.set(Math.sin(a) * Math.cos(e) * dist, 1.6 + Math.sin(e) * dist, -Math.cos(a) * Math.cos(e) * dist); m.lookAt(0, 1.6, 0); m.renderOrder = -dist; m.userData = { y: m.position.y, p: alea(0, 6), a: taille * .025 }; planetes.push(m); parent.add(m); return m; };
  astre("saturne", 33, -1, 34, 7.2, 512 / 271); astre("terre", -34, 13, 30, 4.6); /* La planète du Petit Prince, au loin, dans le cercle des douze étoiles du drapeau européen */
  { const p = astre("prince", -16.5, 7, 30, 4.3, 512 / 596), [c, g] = toile(560, 560); g.scale(560 / 1024, 560 / 1024); g.lineCap = g.lineJoin = "round";
    /* Chaque étoile est coloriée à la main : contour un peu tremblé, hachures jaunes et ocre qui laissent voir le papier */
    let graine = 12; const main = (a, b) => { graine = (graine * 16807) % 2147483647; return a + graine / 2147483647 * (b - a); };
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6, X = 512 + Math.sin(a) * 440, Y = 512 - Math.cos(a) * 440, t = main(-.09, .09), k0 = main(.93, 1.07), bord = [];
      for (let k = 0; k < 10; k++) { const q = (k % 2 ? 27 : 57) * k0 * main(.88, 1.1), b = k * Math.PI / 5 + t + main(-.07, .07); bord.push([X + Math.sin(b) * q, Y - Math.cos(b) * q]); }
      const tracer = d => { g.beginPath(); bord.forEach(([x, y], k) => { const [u, v] = bord[(k + 9) % 10]; if (!k) g.moveTo(x, y); else g.quadraticCurveTo((x + u) / 2 + main(-d, d), (y + v) / 2 + main(-d, d), x, y); }); g.closePath(); };
      g.save(); tracer(5); g.fillStyle = "rgba(250, 226, 156, .75)"; g.fill(); g.clip();
      for (let h = -80; h < 80; h += 4.2) { g.strokeStyle = ["rgba(255, 233, 160, .95)", "rgba(246, 208, 112, .8)", "rgba(255, 246, 214, .9)", "rgba(236, 190, 96, .5)"][Math.floor(main(0, 3.99))]; g.lineWidth = main(1.6, 4); const o = h + main(-2, 2); g.beginPath(); g.moveTo(X + o - 60, Y + 62); g.lineTo(X + o + 60 + main(-5, 5), Y - 62); g.stroke(); }
      g.restore(); g.strokeStyle = "rgba(250, 224, 156, .5)"; for (let n = 0; n < 2; n++) { g.lineWidth = main(2, 5); tracer(5); g.stroke(); }
    }
    const e = new T.Mesh(new T.PlaneGeometry(8.6, 8.6), crayon(basic(texture(c), { transparent: true, depthWrite: false }), "couleur", { ech: [2, 2], angle: -.9 })); e.position.y = -.2; e.renderOrder = -29; p.add(e); }
   astre("lune", 27, 15, 26, 2.8); astre("rose", 43, 8, 24, 2.2); astre("renard", 5, 5, 15, 5.6, 778 / 816);
  for (const [az, el, t] of [[-29, 3, .9], [-9, 17, .7], [16, 16, .6], [-25, -3, .8], [21, -4, .55], [38, 18, .8], [-45, 14, .8]]) astre("etoile", az, el, 36, t);

  const vie = animerCuisine(cuisine, { charger, basic, astre: (nom, az, el, dist, taille, parent) => astre(nom, az, el, dist, taille, 1, parent), pret: demander });

  /* La porte : v va de 0 (fermée) à 1 (ouverte) */
  const porte = { v: 0, but: 0, refus: 0, approcher: vie.charger, ouvrir(o) { if (o && serrure.verrou) return; porte.but = o ? 1 : 0; if (o) vie.charger(); demander(); },
    /* Fermée à clé, elle remue un peu quand on essaie de l'ouvrir */
    secouer() { porte.refus = 1; demander(); },
    vivre(dt, net) { if (porte.refus) { porte.refus = net ? 0 : Math.max(0, porte.refus - dt / .7); battant.rotation.y = -.012 * porte.refus * Math.abs(Math.sin(porte.refus * 14)); demander(); } if (porte.v === porte.but) return; porte.v = net ? porte.but : porte.but > porte.v ? Math.min(1, porte.v + dt / 1.3) : Math.max(0, porte.v - dt / 1.3); battant.rotation.y = -1.62 * porte.v * porte.v * (3 - 2 * porte.v); cuisine.visible = porte.v > 0; demander(); } };
  return { objets, matieres, lumieres: allumer(scene, demander), planetes, porte, serrure, carnet: vie.carnet, animer(t, cam) { for (const m of planetes) m.position.y = m.userData.y + Math.sin(t * .35 + m.userData.p) * m.userData.a; if (cuisine.visible) vie.animer(t, cam); }, ombre: ombre() };
}
