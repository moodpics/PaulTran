/* La cuisine secrète, derrière la porte du bureau : de grandes fenêtres sur l'espace, et un dragon qui prépare un phở.
   Elle est dans son propre groupe : tant que la porte est fermée, rien n'en est dessiné. */
import * as T from "./three.module.min.js";
import { toile, texture, alea, aPart, ombre } from "./dessin.js";
import { crayon } from "./crayon.js";
import { SERRURE } from "./serrure.js";
import { poserCarnet, construireCarnet } from "./carnet.js";

export const CUISINE = { x0: -3.3, x1: .6, z0: 3.8, z1: 7.4, h: 2.9 };
/* La porte : x0, x1 = les bords du passage ; elle tourne autour de son bord gauche et s'ouvre vers la cuisine */
export const PORTE = { x0: -3.05, x1: -2.15, z: 3.7, h: 2.08 };
const ILOT = { x0: -2.15, x1: -.15, z0: 5.3, z1: 5.95, y: .9 }, DRAGON = { x: -1.15, z: 6.5, k: .94 };
/* Le carnet de recettes : le milieu de sa spirale, et son angle ; ouvert vers le visiteur, entre la radio et le bol */
const CARNET = [-1.657, ILOT.y, 5.418, Math.PI + .035];
/* Ce qu'on ne traverse pas : l'îlot et le dragon, le tabouret, le meuble de droite, la porte ouverte */
export const OBSTACLES_CUISINE = [[ILOT.x0, ILOT.x1, ILOT.z0, CUISINE.z1], [-1.4, -1.05, 4.8, 5.15], [0, CUISINE.x1, CUISINE.z0, CUISINE.z1]];

/* Un petit poste de radio : façade à lamelles, cadran, deux boutons, poignée et antenne */
export function poserRadio({ boite, rond, ajouter, poser }, x, y, z, a, k = 1) {
  const m = poser(x, y, z, 0, a).scale(new T.Vector3(k, k, k)), b = (mat, l, h, p, X, Y, Z, e = .0016, r) => boite(mat, l, h, p, X, Y, Z, { parent: m, e, r }), c = (mat, r, h, X, Y, Z, e = .0014) => rond(mat, r, r, h, X, Y, Z, { parent: m, e, r: [Math.PI / 2, 0, 0] });
  b("noyer", .25, .135, .075, 0, .0735, 0, .0025); b("creme", .232, .117, .004, 0, .0735, .0385);
  b("noir", .118, .094, .002, -.05, .0735, .0408, 0); for (let i = 0; i < 9; i++) b("aluclair", .116, .0045, .003, -.05, .0335 + i * .01, .0425, 0);
  c("aluclair", .031, .004, .06, .088, .0415); for (let i = 0; i < 11; i++) { const t = -2.2 + i * .44; b("noir", .0011, i % 5 ? .005 : .008, .0008, .06 + Math.sin(t) * .025, .088 + Math.cos(t) * .025, .0438, 0, [0, 0, -t]); }
  b("rouge", .0016, .026, .001, .066, .096, .0442, 0, [0, 0, -.6]); c("laiton", .0045, .006, .06, .088, .0445, .0008);
  for (const X of [.043, .078]) { c("noyer", .0095, .012, X, .035, .046); b("creme", .0012, .008, .001, X, .038, .0525, 0); }
  for (const X of [-1, 1]) { b("noir", .012, .006, .03, X * .1, .003, 0, 0); b("laiton", .006, .026, .012, X * .092, .153, 0, .001); } b("cuir", .19, .008, .018, 0, .168, 0, .0016);
  rond("alu", .0016, .0016, .27, .1, .262, -.03, { parent: m, e: 0, r: [0, 0, -.32] }); ajouter("alu", new T.SphereGeometry(.0038, 10, 8), m.clone().multiply(poser(.143, .391, -.03)));
  return { c: [x, y + .085 * k, z], t: [.27 * k, .2 * k, .14 * k], l: .46 * k, h: .34 * k, a, p: -.16 };
}

export function construireCuisine({ boite, rond, ajouter, poser, trait }) {
  const { x0, x1, z0, z1, h } = CUISINE, L = x1 - x0, P = z1 - z0, xc = (x0 + x1) / 2, zc = (z0 + z1) / 2, V = (x, y, z) => new T.Vector3(x, y, z), I = new T.Matrix4();
  /* Sol en damier, plafond, murs ; la fenêtre du fond et celle de côté occupent presque tout leur mur */
  boite("sol", L + .4, .1, P + .4, xc, -.052, zc, { e: 0, ech: 2 });
  const c = .39; for (let i = 0; i * c < L; i++) for (let k = 0; k * c < P; k++) if ((i + k) % 2) { const l = Math.min(c, L - i * c), p = Math.min(c, P - k * c); boite("cuir", l, .004, p, x0 + i * c + l / 2, -.001, z0 + k * c + p / 2, { e: 0 }); }
  boite("plafond", L + .4, .1, P + .4, xc, h + .05, zc, { e: 0, ech: 4 }); boite("mur", .2, h, P, x1 + .1, h / 2, zc, { e: 0, ech: 4 });
  const fenetre = (long, m, b0, b1, y0, y1, n) => {     // un mur de longueur « long », percé de b0 à b1 ; m le place
    const o = { parent: m, e: 0, ech: 4 }, cad = { parent: m, e: .006 }, lf = b1 - b0, hf = y1 - y0, cx = (b0 + b1) / 2, cy = (y0 + y1) / 2;
    boite("mur", b0 + long / 2, h, .2, (b0 - long / 2) / 2, h / 2, 0, o); boite("mur", long / 2 - b1, h, .2, (b1 + long / 2) / 2, h / 2, 0, o); boite("mur", lf, y0, .2, cx, y0 / 2, 0, o); boite("mur", lf, h - y1, .2, cx, (h + y1) / 2, 0, o);
    for (const s of [-1, 1]) boite("chene", .09, hf + .18, .26, cx + s * (lf / 2 + .035), cy, 0, cad); boite("chene", lf + .16, .09, .26, cx, y1 + .035, 0, cad); boite("chene", lf + .26, .055, .34, cx, y0 - .02, .02, cad);
    for (let i = 1; i < n; i++) boite("chene", .045, hf, .07, b0 + lf * i / n, cy, 0, cad);
  };
  fenetre(L + .4, poser(xc, 0, z1 + .1, 0, Math.PI), -1.78, 1.78, .72, 2.68, 3);
  fenetre(P, poser(x0 - .1, 0, zc, 0, Math.PI / 2), -1.62, .7, .72, 2.68, 2);
  const d = .004; for (const [x, z] of [[x0 + d, z0 + d], [x1 - d, z0 + d], [x1 - d, z1 - d], [x0 + d, z1 - d]]) trait(V(x, 0, z), V(x, h, z), .007, I);
  for (const y of [d, h - d]) for (const [p, q] of [[[x0, z1 - d], [x1, z1 - d]], [[x1 - d, z0], [x1 - d, z1]], [[x0 + d, z0], [x0 + d, z1]]]) trait(V(p[0], y, p[1]), V(q[0], y, q[1]), .007, I);
  for (const z of [4.9, 6.4]) boite("noyer", L, .13, .14, xc, h - .065, z, { e: .007 });

  /* L'îlot, avec son feu et sa grande marmite */
  const lx = ILOT.x1 - ILOT.x0, lz = ILOT.z1 - ILOT.z0, ix = (ILOT.x0 + ILOT.x1) / 2, iz = (ILOT.z0 + ILOT.z1) / 2, y = ILOT.y;
  boite("chene", lx - .1, y - .14, lz - .1, ix, (y - .14) / 2 + .09, iz); boite("noir", lx - .16, .09, lz - .18, ix, .045, iz, { e: 0 }); boite("plateau", lx, .05, lz, ix, y - .025, iz, { ech: 1.3 });
  for (let i = 0; i < 4; i++) { const X = ILOT.x0 + .05 + (i + .5) * (lx - .1) / 4; boite("chene", .43, .62, .02, X, .45, ILOT.z0 + .045, { e: .005 }); rond("laiton", .013, .013, .025, X + (i % 2 ? .16 : -.16), .66, ILOT.z0 + .025, { r: [Math.PI / 2, 0, 0], e: .002 }); }
  const mx = -.62, mz = 5.66; boite("noir", .5, .012, .46, mx, y + .006, mz, { e: .003 }); rond("gris", .15, .15, .012, mx, y + .018, mz, { e: .003 }); for (let i = 0; i < 3; i++) boite("gris", .36, .012, .012, mx, y + .028, mz, { r: [0, i * Math.PI / 3, 0], e: 0 });
  rond("alu", .165, .155, .25, mx, y + .16, mz, { e: .005 }); rond("aluclair", .172, .172, .014, mx, y + .285, mz, { e: .003 }); rond("gris", .152, .152, .004, mx, y + .2905, mz, { e: 0 });
  for (const s of [-1, 1]) { const g = new T.TorusGeometry(.034, .008, 8, 20, Math.PI); ajouter("noir", g, poser(mx + s * .165, y + .22, mz, Math.PI / 2, 0, 0).multiply(poser(0, 0, 0, 0, 0, s > 0 ? -Math.PI / 2 : Math.PI / 2))); }
  /* Dans la marmite : os à moelle, badiane, oignon grillé */
  for (const [X, Z, r] of [[-.05, .03, .035], [.06, -.04, .03], [.02, .08, .026]]) { rond("creme", r, r * .9, .02, mx + X, y + .294, mz + Z, { r: [.2, 0, .15], e: .002 }); rond("cuir", r * .45, r * .45, .003, mx + X, y + .306, mz + Z, { r: [.2, 0, .15], e: 0 }); }
  for (let i = 0; i < 8; i++) boite("noir", .018, .005, .005, mx - .07 + Math.cos(i * .785) * .011, y + .295, mz - .07 + Math.sin(i * .785) * .011, { r: [0, -i * .785, 0], e: 0 });

  /* Le grand bol de phở : bouillon, vermicelles de riz, tranches de bœuf, herbes */
  const bx = -1.22, bz = 5.52, profil = [[.058, 0], [.062, .008], [.075, .014], [.12, .045], [.15, .09], [.157, .112], [.151, .112], [.143, .092], [.115, .05], [0, .03]].map(([a, b]) => new T.Vector2(a, b));
  ajouter("bol", new T.LatheGeometry(profil, 44), poser(bx, y, bz)); for (const [r, Y] of [[.1545, .112], [.153, .1], [.147, .086]]) { const g = new T.TorusGeometry(r, .0016, 4, 48); g.rotateX(Math.PI / 2); ajouter("encre", g, poser(bx, y + Y, bz)); }
  rond("bouillon", .1435, .13, .004, bx, y + .088, bz, { e: 0 });
  for (let i = 0; i < 54; i++) { const a0 = alea(0, 6.28), r0 = alea(.012, .075), cx = alea(-.045, .045), cz = alea(-.045, .045), tour = alea(1.6, 4), pts = []; for (let k = 0; k <= 8; k++) { const a = a0 + tour * k / 8, r = r0 * (1 + .25 * Math.sin(k * 1.3 + i)); pts.push(V(bx + cx + Math.cos(a) * r, y + .0885 + .013 * Math.sin(Math.PI * k / 8) * (1 - r0 * 5) + i * .00022, bz + cz + Math.sin(a) * r)); }
    ajouter(i % 4 ? "nouille" : "nouille2", new T.TubeGeometry(new T.CatmullRomCurve3(pts), 26, .0026, 5), new T.Matrix4()); }
  for (let i = 0; i < 6; i++) { const a = .5 + i * .42, g = new T.CylinderGeometry(.036, .033, .0035, 18, 1); g.scale(1, 1, .68); const q = poser(bx + Math.cos(a) * .088, y + .104 + i * .0018, bz + Math.sin(a) * .08, .22, -a, .1); ajouter(i % 2 ? "cuir" : "tissu", g, q); }
  const herbe = (X, Y, Z, n, e, k = 1) => { for (let i = 0; i < n; i++) { const s = new T.Shape(), l = alea(.02, .034) * k, w = l * .34; s.moveTo(0, 0); s.quadraticCurveTo(w, l * .4, 0, l); s.quadraticCurveTo(-w, l * .4, 0, 0); ajouter(i % 2 ? "feuille" : "livre1", new T.ShapeGeometry(s, 5), poser(X + alea(-e, e), Y + alea(0, .012) * k, Z + alea(-e, e), -Math.PI / 2 + alea(-.1, .7), alea(0, 6.28), 0)); } };
  herbe(bx - .05, y + .108, bz - .05, 16, .03); for (let i = 0; i < 9; i++) { const g = new T.TorusGeometry(.0065, .0014, 5, 14); ajouter("feuille", g, poser(bx + alea(-.07, .05), y + .109, bz + alea(-.02, .06), -Math.PI / 2 + alea(-.3, .3), 0, 0)); }
  /* Baguettes et cuillère, devant le bol ; l'assiette d'herbes, de citron vert et de piment ; la petite sauce */
  for (const s of [0, 1]) boite("noyer", .0065, .0065, .24, bx - .235 - s * .014, y + .012, bz + .01, { r: [.025, .05 + s * .02, 0], e: .001 }); boite("creme", .05, .012, .014, bx - .242, y + .006, bz - .075, { e: .001 });
  { const X = bx + .235, Z = bz - .1; rond("creme", .098, .06, .014, X, y + .009, Z, { e: .002 }); herbe(X - .02, y + .02, Z + .015, 34, .045, 1.5); for (let i = 0; i < 3; i++) { const g = new T.SphereGeometry(.021, 16, 8, 0, Math.PI); g.scale(1, 1, .8); ajouter("livre4", g, poser(X + .05, y + .026, Z - .045 + i * .034, -Math.PI / 2, i * .5, 0)); } for (let i = 0; i < 2; i++) { const g = new T.ConeGeometry(.006, .06, 8); g.rotateZ(Math.PI / 2); ajouter("rouge", g, poser(X - .02, y + .03, Z - .055 - i * .014, 0, .3 + i * .3, 0)); } }
  rond("creme", .036, .024, .024, bx - .13, y + .012, bz + .17, { e: .002 }); rond("noir", .03, .03, .002, bx - .13, y + .0235, bz + .17, { e: 0 });

  aPart(() => poserCarnet({ boite, ajouter, poser }, poser(...CARNET.slice(0, 3), 0, CARNET[3])));

  /* Un tabouret l'attend, devant le bol */
  { const X = -1.22, Z = 4.98; rond("chene", .17, .17, .035, X, .63, Z, { e: .005 }); for (let i = 0; i < 4; i++) { const a = Math.PI / 4 + i * Math.PI / 2; boite("noyer", .032, .62, .032, X + Math.cos(a) * .125, .31, Z + Math.sin(a) * .125, { r: [Math.sin(a) * -.06, 0, Math.cos(a) * .06], e: .003 }); } for (const s of [-1, 1]) { boite("noyer", .19, .02, .02, X, .22, Z + s * .1, { e: .002 }); boite("noyer", .02, .02, .19, X + s * .1, .3, Z, { e: .002 }); } }

  /* À droite : meuble bas, évier, étagères de bols, casseroles pendues */
  const ex = x1 - .3; boite("chene", .56, .74, P - .1, ex + .01, .46, zc); boite("noir", .5, .09, P - .1, ex + .04, .045, zc, { e: 0 }); boite("plateau", .62, .045, P - .02, ex, .85, zc, { ech: 1.3 });
  for (let i = 0; i < 6; i++) { const Z = z0 + .1 + (i + .5) * (P - .2) / 6; boite("chene", .02, .62, .53, ex - .275, .46, Z, { e: .005 }); rond("laiton", .013, .013, .025, ex - .295, .68, Z + (i % 2 ? .2 : -.2), { r: [0, 0, Math.PI / 2], e: .002 }); }
  boite("gris", .4, .004, .56, ex, .874, 5.5, { e: .004 }); boite("noir", .33, .003, .48, ex, .877, 5.5, { e: .003 }); { const g = new T.TubeGeometry(new T.CatmullRomCurve3([V(ex + .22, .87, 5.5), V(ex + .22, 1.12, 5.5), V(ex + .14, 1.2, 5.5), V(ex + .05, 1.16, 5.5), V(ex + .04, 1.1, 5.5)]), 24, .011, 8); ajouter("alu", g, new T.Matrix4()); }
  for (const [Y, l] of [[1.5, 3], [1.92, 3]]) { boite("noyer", .24, .03, l, x1 - .12, Y, zc, { e: .005 }); for (const s of [-1.2, 0, 1.2]) boite("noyer", .2, .14, .025, x1 - .1, Y - .08, zc + s, { e: .003 });
    for (let Z = zc - l / 2 + .14; Z < zc + l / 2 - .1; Z += alea(.2, .27)) { const q = alea(), X = x1 - .12; if (q < .5) for (let i = 0, n = 2 + Math.floor(alea(0, 3)); i < n; i++) rond("bol", .078, .042, .05, X, Y + .04 + i * .024, Z, { e: .0025 }); else if (q < .8) { rond(["livre4", "livre2", "aluclair"][Math.floor(alea(0, 3))], .058, .058, .15, X, Y + .09, Z, { e: .003 }); rond("noyer", .05, .05, .025, X, Y + .178, Z, { e: .002 }); } else { rond("terrecuite", .04, .055, .17, X, Y + .1, Z, { e: .003 }); rond("terrecuite", .018, .034, .05, X, Y + .21, Z, { e: .002 }); } } }
  boite("laiton", .014, .014, 1.5, x1 - .2, 1.33, 6.3, { e: 0 }); for (let i = 0; i < 4; i++) { const r = .09 + i * .014, Z = 5.72 + i * .36; boite("gris", .012, .17, .02, x1 - .2, 1.24, Z, { e: .002 }); rond(i % 2 ? "gris" : "alu", r, r * .92, .045, x1 - .2, 1.155 - r, Z, { r: [0, 0, Math.PI / 2], e: .003 }); }
  /* Lampe au-dessus de l'îlot, tresse d'ail près de la fenêtre */
  rond("noir", .004, .004, .72, ix, h - .36, 5.6, { e: 0 }); rond("abat", .05, .2, .17, ix, h - .78, 5.6, { e: .005 });
  for (let i = 0; i < 9; i++) ajouter("creme", new T.SphereGeometry(.03, 10, 8), poser(x1 - .3 + (i % 2 ? .022 : -.022), 2.35 - i * .045, z1 - .05)); boite("chene", .008, .35, .008, x1 - .3, 2.5, z1 - .05, { e: 0 });

  return { ...poserRadio({ boite, rond, ajouter, poser }, -1.985, y, 5.52, Math.PI - .12, 1.12), nom: "La radio de la cuisine", radio: "cuisine", cuisine: true };
}

/* Le battant de la porte, autour de son gond (x = 0) */
export function construireBattant({ boite, rond, poser }) {
  const l = PORTE.x1 - PORTE.x0 - .012, h = PORTE.h - .01, x = l / 2 + .006; boite("chene", l, h, .045, x, h / 2 + .006, 0, { ech: 2 });
  for (const s of [-1, 1]) { for (const y of [.55, 1.5]) boite("chene", .62, .78, .016, x, y, s * .028, { e: .005, ech: 2 }); rond("laiton", .028, .028, .045, l - .075, 1.02, s * .045, { r: [Math.PI / 2, 0, 0], e: .003 });
    rond("laiton", .019, .019, .006, SERRURE.x, SERRURE.y, s * .0245, { r: [Math.PI / 2, 0, 0], e: .002 }); rond("noir", .0055, .0055, .001, SERRURE.x, SERRURE.y + .003, s * .028, { r: [Math.PI / 2, 0, 0], e: 0 }); boite("noir", .005, .014, .001, SERRURE.x, SERRURE.y - .005, s * .028, { e: 0 }); }
}

/* Ce qui bouge dans la cuisine ou se voit par ses fenêtres : le ciel, le dragon, la vapeur */
export function animerCuisine(groupe, { charger, basic, astre, pret }) {
  /* Côté cuisine, un autre ciel, plus sombre : une galaxie au loin, dessinée au même crayon, et trois planètes qu'on ne voit pas du bureau.
     Vu du bureau, on n'en garde que le fond (on saute les premières colonnes), pour qu'il ne déborde pas dans la grande fenêtre. */
  const ciel = new T.Mesh(new T.CylinderGeometry(41, 41, 98, 50, 1, true, -170 * Math.PI / 180, 250 * Math.PI / 180), crayon(basic(charger("assets/bureau/img/galaxie.jpg?v=2"), { side: T.BackSide }), "couleur", { ech: [1.83, 1], angle: -.7 })); ciel.position.y = 4; groupe.add(ciel);
  ciel.onBeforeRender = (r, s, cam) => ciel.geometry.setDrawRange(cam.position.z > CUISINE.z0 - .2 ? 0 : 20 * 6, Infinity);
  for (const q of [["jupiter", 195, -3, 27, 5.4], ["mars", 156, 9, 25, 2], ["jade", 238, 5, 24, 4]]) astre(...q, groupe);
  /* L'ombre au sol, sous le dragon et sous l'îlot */
  for (const [x, z, l, p, o] of [[DRAGON.x, DRAGON.z, 1.5, 1.3, .6], [(ILOT.x0 + ILOT.x1) / 2, (ILOT.z0 + ILOT.z1) / 2 - .04, 2.75, 1.05, .7], [-1.22, 4.98, .62, .62, .5]]) { const m = new T.Mesh(new T.PlaneGeometry(l, p), crayon(new T.MeshBasicMaterial({ map: ombre(), transparent: true, depthWrite: false, opacity: o }), "ombre")); m.rotation.x = -Math.PI / 2; m.position.set(x, .004, z); groupe.add(m); }
  /* La vapeur : quelques volutes au crayon */
  const [c, x] = toile(256, 512); x.lineCap = "round"; for (let k = 0; k < 7; k++) { const X = 60 + k * 23, f = alea(0, 6), a = alea(12, 24); for (let i = 0; i < 90; i++) { const u = i / 90, v = (i + 1.4) / 90, q = w => X + Math.sin(w * 7 + f) * a * (.3 + w); x.globalAlpha = Math.sin(Math.PI * u) ** 1.5 * .8; x.strokeStyle = "#5b5957"; x.lineWidth = 2.8; x.beginPath(); x.moveTo(q(u), 500 - u * 480); x.lineTo(q(v), 500 - v * 480); x.stroke(); } }
  const vapeurs = [[-.62, 1.2, 5.66, .3, .62], [-.62, 1.2, 5.66, .3, .62], [-1.22, 1, 5.52, .22, .42], [-1.22, 1, 5.52, .22, .42]].map(([X, Y, Z, l, h], i) => { const m = new T.Mesh(new T.PlaneGeometry(l, h), new T.MeshBasicMaterial({ map: vap ||= texture(c), transparent: true, depthWrite: false, side: T.DoubleSide, opacity: .7 })); m.position.set(X, Y + h / 2, Z); m.userData = { y: Y + h / 2, i: i % 2 / 2 + i * .1 }; m.renderOrder = 3; groupe.add(m); return m; });
  const carnet = construireCarnet(groupe, CARNET, { charger, demander: pret });
  let dragon = null, demande = false;
  return {
    carnet,
    /* Le dragon et les pages du carnet ne sont chargés que lorsqu'on s'approche de la porte */
    charger() {
      carnet.charger(); if (demande) return; demande = true;
      fetch("assets/bureau/img/dragon-cuisinier.bin?v=1").then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(d => {
        let o = 0; const lire = (Type, q) => { const v = new Type(d, o, q); o += Math.ceil(v.byteLength / 4) * 4; return v; }, [n, t] = lire(Uint32Array, 2), g = new T.BufferGeometry();
        g.setAttribute("position", new T.BufferAttribute(Float32Array.from(lire(Int16Array, n * 3), v => v / 15000), 3)); g.setAttribute("uv", new T.BufferAttribute(lire(Uint16Array, n * 2), 2, true)); g.setAttribute("normal", new T.BufferAttribute(lire(Int8Array, n * 4), 4, true)); g.setIndex(new T.BufferAttribute(lire(Uint16Array, t * 3), 1));
        const map = charger("assets/bureau/img/dragon-cuisinier.webp?v=1"); map.flipY = false;
        dragon = new T.Mesh(g, crayon(new T.MeshLambertMaterial({ map, color: 0xd2d2d2, side: T.DoubleSide }), "face", { net: .6 })); dragon.position.set(DRAGON.x, 0, DRAGON.z); dragon.rotation.y = Math.PI; dragon.scale.setScalar(DRAGON.k); groupe.add(dragon); pret();
      }).catch(e => { demande = false; console.warn("Dragon", e); });
    },
    animer(t, cam) {
      for (const m of vapeurs) { const u = (t * .16 + m.userData.i) % 1; m.position.y = m.userData.y + u * .16; m.material.opacity = Math.sin(Math.PI * u) * .85; m.rotation.y = Math.atan2(cam.x - m.position.x, cam.z - m.position.z); }
      if (dragon) { dragon.rotation.set(Math.sin(t * .9) * .008, Math.PI + Math.sin(t * .55) * .055, Math.sin(t * .55 + .6) * .012); dragon.scale.y = DRAGON.k * (1 + Math.sin(t * 1.1) * .004); }
    }
  };
}
let vap;
