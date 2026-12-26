/* Le chat de la maison : il se promène dans le bureau, s'assoit, s'allonge, saute sur le canapé ou sur le rebord de la fenêtre,
   au hasard et sans jamais s'arrêter tout à fait (la queue, le souffle, les oreilles). Il est redessiné à chaque image à partir
   de quelques points : l'échine, les quatre pattes, la queue. Unités en mètres ; il avance vers (sin a, cos a). */
import * as T from "./three.module.min.js";
import { crayon } from "./crayon.js";

const V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), hasard = (a, b) => a + Math.random() * (b - a), borner = (v, a, b) => Math.max(a, Math.min(b, v));
const mix = (a, b, k) => a + (b - a) * k, pente = (a, b, v) => { const t = borner((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }, tour = a => Math.atan2(Math.sin(a), Math.cos(a));

/* Ses attitudes. hanche, epaule : hauteurs ; long : de l'une à l'autre ; tete : devant et au-dessus des épaules ; nez : penché ;
   av, ar : où se posent les pattes, devant leur attache ; plat : le talon touche le sol ; queue : relevée (1) ou au sol (0),
   et enroulée ; rond : l'échine courbée sur le côté ; gros : l'arrière-train tassé ; yeux : ouverts (1) ou clos (0) */
const POSES = {
  debout: { hanche: .236, epaule: .23, long: .25, tx: .115, ty: .085, nez: .1, av: .002, ar: -.004, ecart: .042, plat: 0, queue: 1, boucle: .15, rond: 0, gros: 1, dos: .012, yeux: 1 },
  assis: { hanche: .088, epaule: .212, long: .125, tx: .05, ty: .122, nez: .05, av: -.014, ar: .085, ecart: .04, plat: 1, queue: 0, boucle: 1, rond: 0, gros: 1.16, dos: .03, yeux: 1 },
  couche: { hanche: .08, epaule: .088, long: .215, tx: .085, ty: .1, nez: .05, av: .125, ar: .085, ecart: .05, plat: 1, queue: 0, boucle: .75, rond: .25, gros: 1.12, dos: .012, yeux: 1 },
  dort: { hanche: .074, epaule: .07, long: .2, tx: .105, ty: .012, nez: .3, av: .1, ar: .1, ecart: .045, plat: 1, queue: 0, boucle: 1.15, rond: 1.15, gros: 1.12, dos: .02, yeux: 0 },
  tapi: { hanche: .15, epaule: .14, long: .23, tx: .12, ty: .07, nez: -.25, av: .02, ar: .03, ecart: .045, plat: .5, queue: .3, boucle: .1, rond: 0, gros: 1.05, dos: .02, yeux: 1 },
  bond: { hanche: .2, epaule: .22, long: .29, tx: .13, ty: .06, nez: 0, av: .13, ar: -.15, ecart: .035, plat: 0, queue: .7, boucle: .1, rond: 0, gros: .96, dos: .005, yeux: 1 }
};
const CUISSE = .084, JAMBE = .088, BRAS = .082, AVANT = .092;

/* Un volume fait d'anneaux le long d'une ligne ; tous partagent les mêmes tableaux */
class Etoffe {
  constructor() { this.n = 0; this.lots = []; this.index = []; this.teintes = []; }
  lot(anneaux, cotes, teinte) {
    const l = { d: this.n, A: anneaux, C: cotes }; this.lots.push(l); this.n += anneaux * cotes;
    for (let i = 0; i < anneaux; i++) for (let k = 0; k < cotes; k++) { const g = teinte(i / (anneaux - 1), k / cotes * 2 * Math.PI); this.teintes.push(g, g, g);
      if (i < anneaux - 1) { const a = l.d + i * cotes + k, b = l.d + i * cotes + (k + 1) % cotes, c = a + cotes, e = b + cotes; this.index.push(a, c, b, b, c, e); } }
    return l;
  }
  finir() { const g = this.geo = new T.BufferGeometry(); this.pos = new Float32Array(this.n * 3); g.setAttribute("position", new T.BufferAttribute(this.pos, 3).setUsage(T.DynamicDrawUsage)); g.setAttribute("color", new T.Float32BufferAttribute(this.teintes, 3)); g.setIndex(this.index); return g; }
  /* pts : { p, r (largeur), h (hauteur) } ; cote : la direction de la largeur */
  tendre(l, pts, cote) {
    const n = pts.length - 1, c = V(), t = V(), haut = V(), lat = V();
    for (let i = 0; i < l.A; i++) {
      const u = i / (l.A - 1), w = Math.min(.9999, u) * n, k = Math.floor(w), f = w - k, q = [pts[Math.max(0, k - 1)], pts[k], pts[k + 1], pts[Math.min(n, k + 2)]], f2 = f * f, f3 = f2 * f;
      const b = [(-f3 + 2 * f2 - f) / 2, (3 * f3 - 5 * f2 + 2) / 2, (-3 * f3 + 4 * f2 + f) / 2, (f3 - f2) / 2], e = [(-3 * f2 + 4 * f - 1) / 2, (9 * f2 - 10 * f) / 2, (-9 * f2 + 8 * f + 1) / 2, (3 * f2 - 2 * f) / 2];
      c.set(0, 0, 0); t.set(0, 0, 0); let r = 0, h = 0; q.forEach((o, j) => { c.addScaledVector(o.p, b[j]); t.addScaledVector(o.p, e[j]); r += o.r * b[j]; h += (o.h ?? o.r) * b[j]; });
      const bout = Math.sqrt(Math.max(0, 1 - Math.pow(Math.max(0, 1 - Math.min(u, 1 - u) / l.arrondi), 2))) || .02; r = Math.max(.001, r) * bout; h = Math.max(.001, h) * bout;
      t.normalize(); lat.copy(cote).addScaledVector(t, -cote.dot(t)).normalize(); haut.crossVectors(t, lat);
      for (let j = 0; j < l.C; j++) { const a = j / l.C * 2 * Math.PI, s = Math.sin(a) * r, o = Math.cos(a) * h, d = (l.d + i * l.C + j) * 3; this.pos[d] = c.x + lat.x * s + haut.x * o; this.pos[d + 1] = c.y + lat.y * s + haut.y * o; this.pos[d + 2] = c.z + lat.z * s + haut.z * o; }
    }
  }
}

/* Son pelage : un tigré gris, le ventre, le museau et les pattes clairs */
const CLAIR = .97, MOYEN = .6, SOMBRE = .2;
const raye = (v, n, dec = 0) => pente(.35, .8, Math.sin(v * n * 2 * Math.PI + dec));
const TEINTES = {
  corps: (u, a) => { const dessus = Math.cos(a), g = mix(MOYEN, SOMBRE, raye(u + .02 * Math.sin(a * 3), 8.5, Math.abs(a - Math.PI) * -.7) * pente(-.35, .2, dessus)), dos = pente(.94, .99, dessus); return mix(CLAIR, mix(g, SOMBRE, dos * .8), pente(-.72, -.35, dessus) * (1 - .8 * pente(.8, .95, u) * pente(.1, -.4, dessus))); },
  patte: u => mix(mix(MOYEN, SOMBRE, raye(u, 6) * .75), CLAIR, pente(.74, .84, u)),
  queue: u => mix(mix(MOYEN, SOMBRE, raye(u, 7)), SOMBRE, pente(.86, .92, u))
};

/* La tête : une boule remodelée (front, joues, museau), puis les oreilles, les yeux, la truffe et les moustaches */
function construireTete(matiere, contour, noir) {
  const g = new T.Group(), b = new T.SphereGeometry(1, 40, 28), p = b.attributes.position, c = [], q = V();
  for (let i = 0; i < p.count; i++) {
    q.fromBufferAttribute(p, i); const { x, y, z } = q, face = pente(.1, 1, z), museau = Math.exp(-((x * x) / .16 + (y + .32) ** 2 / .1)) * pente(.3, .9, z), joue = Math.exp(-((Math.abs(x) - .72) ** 2 / .12 + (y + .25) ** 2 / .14));
    p.setXYZ(i, x * (.05 + .006 * joue - .004 * pente(.2, 1, y)), y * .043 - .002 * face, z * .046 + museau * .017 - .006 * pente(.3, 1, y) * face);
    const raie = raye(x * 1.5 + .125, 2.2) * pente(.25, .55, y) * pente(-.3, .3, z + y * .4), masque = Math.max(museau * 1.3, pente(-.45, -.75, y)), tempe = raye(y + .1 * z, 2.6) * pente(.55, .8, Math.abs(x));
    const v = mix(mix(MOYEN * 1.08, SOMBRE, Math.max(raie, tempe * .8)), CLAIR, borner(masque, 0, 1)); c.push(v, v, v);
  }
  b.setAttribute("color", new T.Float32BufferAttribute(c, 3)); b.computeVertexNormals(); g.add(new T.Mesh(b, matiere), new T.Mesh(b, contour));
  /* Les oreilles : deux cornets, le creux plus clair */
  const oreilles = [-1, 1].map(s => {
    const o = new T.Group(), e = new T.ConeGeometry(.0215, .047, 20, 6, true); e.translate(0, .0235, 0); e.scale(1, 1, .5); { const w = e.attributes.position; for (let i = 0; i < w.count; i++) { const y = w.getY(i) / .047; w.setX(i, w.getX(i) * (1 + .35 * Math.sin(Math.PI * y))); } e.computeVertexNormals(); }
    const n = e.attributes.position.count, col = new Float32Array(n * 3).fill(MOYEN * .8); e.setAttribute("color", new T.BufferAttribute(col, 3));
    const creux = new T.Shape(); creux.moveTo(-.0125, .004); creux.quadraticCurveTo(-.011, .024, 0, .037); creux.quadraticCurveTo(.011, .024, .0125, .004); const f = new T.ShapeGeometry(creux, 8); f.setAttribute("color", new T.BufferAttribute(new Float32Array(f.attributes.position.count * 3).fill(.86), 3)); const m = new T.Mesh(f, matiere); m.position.z = .0098; m.rotation.x = -.13;
    o.add(new T.Mesh(e, matiere), new T.Mesh(e, contour), m); o.position.set(s * .029, .026, -.004); o.userData.s = s; g.add(o); return o;
  });
  const yeux = [-1, 1].map(s => {
    const o = new T.Group(), rond = (r, col, z) => { const m = new T.Mesh(new T.SphereGeometry(r, 18, 12), new T.MeshBasicMaterial({ color: col })); m.scale.z = .35; m.position.z = z; return m; };
    const bord = new T.Mesh(new T.SphereGeometry(.0108, 18, 12), noir); bord.scale.set(1, .92, .35); const iris = rond(.0092, 0xb9c98a, .0012), pupille = rond(.0092, 0x1c1b1b, .0021), eclat = rond(.0022, 0xffffff, .0052); pupille.scale.set(.5, .84, .35); eclat.position.x = .002; eclat.position.y = .003;
    o.add(bord, iris, pupille, eclat); o.position.set(s * .0205, .0045, .0385); o.rotation.set(-.12, s * .42, s * -.12); g.add(o); return o;
  });
  const fil = (pts, r) => g.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => V(...p))), 12, r, 4), noir));
  { const s = new T.Shape(); s.moveTo(-.0062, .003); s.quadraticCurveTo(0, .0052, .0062, .003); s.quadraticCurveTo(.004, -.0025, 0, -.0036); s.quadraticCurveTo(-.004, -.0025, -.0062, .003); const n = new T.Mesh(new T.ExtrudeGeometry(s, { depth: .002, bevelEnabled: true, bevelSize: .0008, bevelThickness: .001, bevelSegments: 2 }), noir); n.position.set(0, -.0085, .0592); n.rotation.x = -.35; g.add(n); }
  fil([[0, -.012, .0605], [0, -.0165, .0597]], .0006); for (const s of [-1, 1]) fil([[0, -.0165, .0597], [s * .005, -.0205, .0578], [s * .0115, -.0185, .0535]], .0006);
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) fil([[s * .013, -.013 - i * .003, .053], [s * .04, -.008 - i * .007, .052], [s * .068, -.011 - i * .012, .04]], .00033);
  return { g, oreilles, yeux };
}

/* Où il aime se tenir. sol : d'où il saute, quand c'est en hauteur ; a : vers où il se tourne ; quoi : ce qu'il y fait */
const LIEUX = [
  { x: -2.45, z: -.9, a: 1, quoi: ["assis", "couche"] },                                      // près de la plante ; c'est là qu'on le trouve en arrivant
  { x: -.1, z: .55, a: 2.7, quoi: ["couche", "dort", "assis"] },
  { x: .75, z: 1.1, a: -2.4, quoi: ["dort", "couche"] },
  { x: -.78, z: -.42, a: -1.1, quoi: ["assis", "couche"] },                                    // aux pieds de Thinh, il le regarde
  { x: 2.35, z: .2, a: -1.7, quoi: ["assis", "couche"] },
  { x: -3.1, z: .9, a: 1.2, quoi: ["assis"] },
  { x: 1.1, z: -1.2, a: .5, quoi: ["assis", "couche"] },
  { x: .42, z: 1.82, y: .462, a: Math.PI, sol: [.42, 1.22], quoi: ["dort", "couche"] },                // le canapé
  { x: 2.35, z: -3.06, y: .945, a: Math.PI / 2, sol: [2.35, -2.3], quoi: ["assis", "couche"], queue: 1 }     // le rebord de la fenêtre
];

export class Chat {
  /* obstacles : [x0, x1, z0, z1] ; piece : les murs */
  constructor(scene, ombre, piece, obstacles) {
    const matiere = crayon(new T.MeshLambertMaterial({ vertexColors: true, side: T.DoubleSide }), "face", { net: .3 }), noir = crayon(new T.MeshBasicMaterial(), "trait"), contour = crayon(new T.MeshBasicMaterial({ side: T.BackSide, polygonOffset: true, polygonOffsetFactor: 1.5, polygonOffsetUnits: 40 }), "trait"), dessiner = contour.onBeforeCompile;
    contour.onBeforeCompile = s => { dessiner(s); s.vertexShader = s.vertexShader.replace("#include <project_vertex>", "transformed += normalize(normal) * .0022;\n#include <project_vertex>"); }; contour.customProgramCacheKey = () => "contour du chat";
    const e = this.etoffe = new Etoffe(); this.lots = { corps: e.lot(60, 32, TEINTES.corps), queue: e.lot(30, 10, TEINTES.queue), pattes: [0, 1, 2, 3].map(() => e.lot(46, 18, TEINTES.patte)) };
    this.lots.corps.arrondi = .1; this.lots.queue.arrondi = .06; for (const l of this.lots.pattes) l.arrondi = .09;
    const geo = e.finir(), corps = this.corps = new T.Group(); for (const m of [matiere, contour]) { const q = new T.Mesh(geo, m); q.frustumCulled = false; corps.add(q); }
    this.tete = construireTete(matiere, contour, noir); corps.add(this.tete.g); scene.add(corps);
    this.sousLui = new T.Mesh(new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), crayon(new T.MeshBasicMaterial({ map: ombre, transparent: true, depthWrite: false, opacity: .75 }), "ombre")); scene.add(this.sousLui);
    this.touche = new T.Mesh(new T.BoxGeometry(.3, .34, .42), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); scene.add(this.touche);
    this.piece = piece; this.obstacles = obstacles; this.t = 0; this.pose = { ...POSES.assis }; this.vers = "assis"; this.regard = { a: 0, p: 0, but: [0, 0], fin: 0 }; this.cligne = 2; this.pas = 0; this.allure = 0; this.elan = 0; this.queueSol = 0;
    const l = LIEUX[0]; this.lieu = l; this.x = l.x; this.z = l.z; this.y = this.sol(l.x, l.z); this.a = this.aHanche = l.a; this.reste = hasard(13, 16); this.suite = [];
    this.pieds = [0, 1, 2, 3].map(() => ({ p: V(), de: V(), vol: false, leve: 0 })); this.poserPieds(); this.dessiner(0);
  }
  /* Le tapis est un peu plus haut que le plancher */
  sol(x, z) { return x > -1.85 && x < 1.25 && z > -.3 && z < 1.8 ? .0155 : 0; }
  passe(x, z, m = .17) { const p = this.piece; return x > p.x0 + m && x < p.x1 - m && z > p.z0 + m && z < p.z1 - m && !this.obstacles.some(([a, b, c, d]) => x > a - m && x < b + m && z > c - m && z < d + m); }
  /* Le chemin le plus court entre les meubles, sur un quadrillage, puis tendu comme un fil */
  chemin(x1, z1) {
    const k = .2, cle = (i, j) => i * 1000 + j, i0 = Math.round(this.x / k), j0 = Math.round(this.z / k), i1 = Math.round(x1 / k), j1 = Math.round(z1 / k), ouverts = [[0, i0, j0]], cout = new Map([[cle(i0, j0), 0]]), de = new Map();
    const loin = (i, j) => Math.hypot(i - i1, j - j1), libre = (i, j) => i === i1 && j === j1 || Math.hypot(i - i0, j - j0) < 2.1 || this.passe(i * k, j * k); let fini = false;
    while (ouverts.length) {
      let m = 0; for (let q = 1; q < ouverts.length; q++) if (ouverts[q][0] < ouverts[m][0]) m = q; const [, i, j] = ouverts.splice(m, 1)[0]; if (i === i1 && j === j1) { fini = true; break; }
      for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) { if (!a && !b || !libre(i + a, j + b)) continue; const c = cout.get(cle(i, j)) + Math.hypot(a, b), n = cle(i + a, j + b); if (c < (cout.get(n) ?? Infinity) - 1e-6) { cout.set(n, c); de.set(n, [i, j]); ouverts.push([c + loin(i + a, j + b), i + a, j + b]); } }
    }
    if (!fini) return null; const l = [[x1, z1]]; for (let q = de.get(cle(i1, j1)); q && !(q[0] === i0 && q[1] === j0); q = de.get(cle(...q))) l.unshift([q[0] * k, q[1] * k]);
    const droit = ([a, b], [c, d]) => { const n = Math.ceil(Math.hypot(c - a, d - b) / .06); for (let q = 1; q < n; q++) if (!this.passe(a + (c - a) * q / n, b + (d - b) * q / n, .15)) return false; return true; }, fil = []; let ici = [this.x, this.z];
    for (let q = 0; q < l.length; q++) if (q === l.length - 1 || !droit(ici, l[q + 1])) { fil.push(l[q]); ici = l[q]; } return fil;
  }
  /* Choisir un autre endroit et tout ce qu'il faut faire pour y aller */
  partir(ou) {
    const l = ou || LIEUX.filter(q => q !== this.lieu)[Math.floor(Math.random() * (LIEUX.length - 1))], s = [], ici = this.lieu; s.push({ quoi: "pose", pose: "debout", duree: 1.1 });
    if (ici.y) s.push({ quoi: "pivot", a: Math.atan2(ici.sol[0] - ici.x, ici.sol[1] - ici.z) }, { quoi: "saut", vers: [...ici.sol, 0] });
    s.push({ quoi: "marche", vers: l.sol || [l.x, l.z] }); if (l.y) s.push({ quoi: "pivot", a: Math.atan2(l.x - l.sol[0], l.z - l.sol[1]) }, { quoi: "saut", vers: [l.x, l.z, l.y] });
    s.push({ quoi: "pivot", a: l.a + hasard(-.25, .25) }, { quoi: "pose", pose: l.quoi[Math.floor(Math.random() * l.quoi.length)], duree: 1.6, lieu: l }); this.suite = s;
  }
  /* On l'a touché : il ouvre les yeux et regarde le visiteur ; s'il est posé, il reste là encore un peu */
  saluer(cam) { this.visiteur = 5; this.cam = cam; if (!this.suite.length) { this.reste = Math.max(this.reste, 7); if (this.vers === "dort") this.vers = "couche"; } }
  avancer(dt) {
    const e = this.suite[0]; let v = 0, va = 0; this.enLair = null;
    if (!e) { this.vers ||= "assis"; if ((this.reste -= dt) < 0) this.partir(); }
    else if (e.quoi === "pose") { this.vers = e.pose; if (e.lieu) this.lieu = e.lieu; if ((e.duree -= dt) < 0) { this.suite.shift(); if (e.lieu) this.reste = hasard(...(e.pose === "dort" ? [16, 28] : e.pose === "couche" ? [12, 22] : [8, 15])); } }
    else if (e.quoi === "pivot") { this.vers = "debout"; const d = tour(e.a - this.a); if (Math.abs(d) < .05) this.suite.shift(); else va = borner(d * 2.2, -1.5, 1.5); }
    else if (e.quoi === "marche") {
      this.vers = "debout"; e.fil ||= this.chemin(...e.vers); if (!e.fil) { this.suite = []; this.reste = 1; return; }
      const [x, z] = e.fil[0], dx = x - this.x, dz = z - this.z, d = Math.hypot(dx, dz), dernier = e.fil.length === 1; if (d < (dernier ? .05 : .16)) { e.fil.shift(); if (!e.fil.length) this.suite.shift(); }
      else { const ecart = tour(Math.atan2(dx, dz) - this.a); va = borner(ecart * 3.2, -1.9, 1.9); v = .4 * borner(1.15 - Math.abs(ecart) * .95, .05, 1) * (dernier ? borner(d * 2.6, .25, 1) : 1); }
    } else if (e.quoi === "saut") {
      e.t = (e.t || 0) + dt; e.de ||= [this.x, this.y, this.z]; const [x, z, y] = e.vers, haut = y || this.sol(x, z), prep = .55, duree = .42 + .2 * Math.abs(haut - e.de[1]), u = borner((e.t - prep) / duree, 0, 1);
      this.vers = e.t < prep ? "tapi" : u < .75 ? "bond" : "tapi"; if (u > 0) { this.x = mix(e.de[0], x, u); this.z = mix(e.de[2], z, u); this.y = mix(e.de[1], haut, u) + 4 * u * (1 - u) * (.1 + .32 * Math.abs(haut - e.de[1])); this.enLair = u < 1 ? (haut - e.de[1]) * (1 - u) * 1.1 - .55 * u : null; }
      if (e.t > prep + duree + .28) { this.suite.shift(); this.y = haut; }
    }
    this.allure += (v - this.allure) * (1 - Math.exp(-dt * 5)); this.elan += (va - this.elan) * (1 - Math.exp(-dt * 6)); if (!v && this.allure < .01) this.allure = 0;
    this.a += this.elan * dt; const pas = this.allure * dt; this.x += Math.sin(this.a) * pas; this.z += Math.cos(this.a) * pas; if (!(e?.quoi === "saut") && this.y < .3) this.y += (this.sol(this.x, this.z) - this.y) * Math.min(1, dt * 10);
    /* L'arrière-train suit avec un temps de retard : l'échine se courbe dans les virages */
    this.aHanche += tour(this.a - this.aHanche) * (1 - Math.exp(-dt * (2 + this.allure * 7 + Math.abs(this.elan) * 1.5)));
  }
  /* Les quatre attaches, dans la pièce : épaules puis hanches ; pied : où la patte se pose au repos */
  squelette() {
    const q = this.pose, s = Math.sin(this.a), c = Math.cos(this.a), av = V(s, 0, c), dr = V(c, 0, -s), b = this.aHanche - q.rond, avH = V(Math.sin(b), 0, Math.cos(b)), drH = V(Math.cos(b), 0, -Math.sin(b)), m = V(this.x, this.y, this.z), pique = this.enLair ?? 0;
    const E = m.clone().addScaledVector(av, q.long / 2), H = m.clone().addScaledVector(avH, -q.long / 2); E.y += q.epaule + pique * .16; H.y += q.hanche - pique * .16;
    const attache = (P, d, k, r) => P.clone().addScaledVector(d, k * r), pied = (P, a, d, k, r, av) => { const f = P.clone().addScaledVector(a, av).addScaledVector(d, k * r); f.y = this.y + .012; return f; }, g = q.ecart;
    return { E, H, av, dr, avH, drH, hauts: [attache(E, dr, -1, g * .75), attache(E, dr, 1, g * .75), attache(H, drH, -1, g * .85), attache(H, drH, 1, g * .85)], pieds: [pied(E, av, dr, -1, g, q.av), pied(E, av, dr, 1, g, q.av), pied(H, avH, drH, -1, g * mix(1, 1.75, q.plat), q.ar), pied(H, avH, drH, 1, g * mix(1, 1.75, q.plat), q.ar)] };
  }
  poserPieds() { this.squelette().pieds.forEach((p, i) => this.pieds[i].p.copy(p)); }
  /* Chaque patte reste plantée où elle s'est posée, puis se lève et se pose plus loin ; à l'arrêt, elle rejoint sa place */
  marcher(dt, k) {
    const vite = Math.max(this.allure, Math.abs(this.elan) * .13), marche = vite > .035 && this.enLair == null; if (marche) this.pas = (this.pas + dt * (1.05 + vite * 2.4)) % 1; const f = 1.05 + vite * 2.4, LEVE = .36;
    this.pieds.forEach((q, i) => {
      q.leve = 0; const but = k.pieds[i], phase = (this.pas + [.25, .75, 0, .5][i]) % 1;
      if (this.enLair != null) { q.p.copy(but); if (i > 1) q.p.y -= .02; q.vol = false; return; }
      if (marche && phase < LEVE) { if (!q.vol) { q.vol = true; q.de.copy(q.p); } const u = phase / LEVE, e = u * u * (3 - 2 * u); q.leve = Math.sin(Math.PI * Math.min(1, u * 1.15)) * borner(vite * 3, .3, 1) * .7; const x = but.x + k.av.x * this.allure * (1 - LEVE) / 2 / f, z = but.z + k.av.z * this.allure * (1 - LEVE) / 2 / f; q.p.set(mix(q.de.x, x, e), but.y + Math.sin(Math.PI * u) * mix(.022, .042, borner(vite * 2, 0, 1)), mix(q.de.z, z, e)); }
      else if (marche) { q.vol = false; q.p.y = but.y; if (Math.hypot(q.p.x - but.x, q.p.z - but.z) > .16) q.p.lerp(but, .2); }
      else { q.vol = false; q.p.lerp(but, 1 - Math.exp(-dt * 6)); }
    });
  }
  /* Le genou ou le coude : à la bonne distance des deux bouts, plié du côté « vers » */
  plier(A, B, a, b, vers) { const d = B.clone().sub(A), l = borner(d.length(), Math.abs(a - b) + .004, a + b - .002); d.normalize(); const x = (a * a - b * b + l * l) / (2 * l), h = Math.sqrt(Math.max(0, a * a - x * x)), n = vers.clone().addScaledVector(d, -vers.dot(d)).normalize(); return A.clone().addScaledVector(d, x).addScaledVector(n, h); }
  dessiner(dt) {
    const q = this.pose, k = this.squelette(), t = this.t, e = this.etoffe, pt = (p, r, h) => ({ p, r, h }), haut = V(0, 1, 0), souffle = 1 + .022 * Math.sin(t * (q.yeux < .5 ? 1.5 : 2.3)); this.marcher(dt, k);
    const bal = this.allure ? .006 * Math.sin(this.pas * 4 * Math.PI) * borner(this.allure * 3, 0, 1) : 0, roule = this.allure ? .007 * Math.sin(this.pas * 2 * Math.PI) * borner(this.allure * 3, 0, 1) : 0; k.E.y += bal; k.H.y -= bal; k.H.addScaledVector(k.drH, roule);
    /* L'échine, de la croupe à la nuque */
    const m = k.E.clone().add(k.H).multiplyScalar(.5); m.y += q.dos; if (q.rond) m.addScaledVector(k.dr, -q.rond * .035); const g = q.gros, cou = this.a + this.regard.a * .45, tete = k.E.clone().addScaledVector(V(Math.sin(cou), 0, Math.cos(cou)), q.tx); tete.y += q.ty + .003 * Math.sin(t * 1.1);
    if (q.rond) tete.addScaledVector(k.dr, q.rond * .03);
    const croupe = k.H.clone().addScaledVector(k.avH, -.062); croupe.y -= .008 + .02 * q.plat; const nuque = k.E.clone().lerp(tete, .52); nuque.y += .004;
    const poitrail = k.E.clone().addScaledVector(k.av, .028); poitrail.y -= .004;
    e.tendre(this.lots.corps, [pt(croupe, .034 * g, .036 * g), pt(k.H.clone().addScaledVector(k.avH, -.02), .058 * g, .062 * g), pt(k.H.clone().lerp(m, .5).add(V(0, .002, 0)), .06 * g, .066 * g), pt(m, .06 * souffle, .069 * souffle), pt(k.E.clone().lerp(m, .4), .06 * souffle, .072 * souffle), pt(poitrail, .05, .058), pt(nuque, .039, .044), pt(tete.clone().lerp(nuque, .15), .034, .036)], k.dr);
    /* Les pattes */
    const vol = this.enLair != null;
    /* Un pli franc fait une patte de bois : on l'arrondit en tirant chaque point vers ses voisins */
    const adoucir = (l, f) => l.map((o, i) => i && i < l.length - 1 ? { ...o, p: o.p.clone().lerp(l[i - 1].p.clone().add(l[i + 1].p).multiplyScalar(.5), f[i] || 0) } : o);
    this.pieds.forEach(({ p: P, leve }, i) => {
      const d = i < 2, A = k.hauts[i].clone(), ax = d ? k.av : k.avH, dr = d ? k.dr : k.drH, s = i % 2 ? 1 : -1, loin = borner(P.clone().sub(A).dot(ax), -.1, .1); let pts;
      /* En l'air, la patte pend du poignet ; au sol, elle est à plat */
      const bout = P.clone().addScaledVector(ax, .03 - .008 * leve); bout.y -= .018 * leve;
      if (d) {
        A.y -= .02; const plie = pente(.17, .09, q.epaule), W = P.clone().addScaledVector(ax, -.002 - .03 * plie - .25 * loin * (1 - plie) - .014 * leve); W.y += mix(.036, .012, plie) + .004 * leve;
        const C = this.plier(A, W, BRAS, AVANT, ax.clone().negate().addScaledVector(haut, -.15)); C.y = Math.max(C.y, this.y + .02);
        pts = adoucir([pt(A.clone().add(V(0, .016, 0)), .022, .034), pt(A, .025, .035), pt(A.clone().lerp(C, .55), .0225, .029), pt(C, .0185, .0215), pt(C.clone().lerp(W, .5), .0155, .0165), pt(W, .0138, .0142), pt(P.clone().add(V(0, .004, 0)), .0172, .0145), pt(bout, .0165, .0122)], [0, 0, .4, .45, .35, .2, .1]);
      } else {
        const T0 = P.clone().addScaledVector(ax, mix(-.012 - .3 * loin - .008 * leve, -.07, q.plat)); T0.y += mix(.064, .013, q.plat);
        const G = this.plier(A, T0, CUISSE, JAMBE, ax.clone().addScaledVector(haut, mix(.05, .5, q.plat)).addScaledVector(dr, s * .2 * q.plat)); G.addScaledVector(dr, s * .01 * q.plat); const D = A.clone().lerp(G, .5);
        pts = adoucir([pt(A.clone().addScaledVector(haut, .008).addScaledVector(ax, -.006), .03 * g, .05 * g), pt(A.clone().addScaledVector(haut, -.012), .034 * g, .053 * g), pt(D, .032 * g, .045 * g), pt(G, .0235, .0295), pt(G.clone().lerp(T0, .5), .0165, .019), pt(T0, .0128, .0142), pt(T0.clone().lerp(P, .55), .0122, .0128), pt(P.clone().add(V(0, .005, 0)), .0168, .0142), pt(bout, .0165, .0122)], [0, 0, .35, .45, .35, .3, .1, .1]);
      }
      e.tendre(this.lots.pattes[i], pts, dr);
    });
    /* La queue : dressée quand il marche, enroulée au sol quand il est posé ; elle bat toujours un peu */
    { const n = 9, pts = [], c = croupe.clone().addScaledVector(k.avH, .012); c.y += .014; let lac = this.aHanche - q.rond + Math.PI, inc = mix(-.75, .5, q.queue), pas = .029; const pend = this.pend || 0;
      for (let i = 0; i <= n; i++) { const u = i / n; pts.push(pt(c.clone(), mix(.0155, .0105, u))); lac += q.boucle * .34 + Math.sin(t * 1.7 - u * 3.2) * .1 * (.3 + u); inc += q.queue * (.12 + .1 * Math.sin(t * 1.1 - u * 2)) + (u > .5 ? q.queue * -.1 : 0); const bas = this.y + .016; if (q.queue < .6 && !vol && !pend && c.y < bas + .02) inc = Math.max(inc, Math.sin(t * 1.3 - u * 2) * .06 * u); c.x += Math.sin(lac) * Math.cos(inc) * pas; c.z += Math.cos(lac) * Math.cos(inc) * pas; c.y += Math.sin(inc) * pas; if (!vol) c.y = Math.max(c.y, bas + (i === n - 1 ? .012 * (1 + Math.sin(t * 2.1)) * (1 - q.queue) : 0)); }
      e.tendre(this.lots.queue, pts, k.drH); }
    e.geo.attributes.position.needsUpdate = true; e.geo.computeVertexNormals();
    /* La tête se tourne, les oreilles frémissent, les yeux clignent */
    const h = this.tete, r = this.regard; h.g.position.copy(tete).addScaledVector(V(Math.sin(cou), 0, Math.cos(cou)), .012); h.g.rotation.set(q.nez + r.p, this.a + r.a - (q.rond > .9 ? (q.rond - .9) * -1.6 : 0), Math.sin(t * .6) * .03 + .22 * pente(.8, 1.15, q.rond), "YXZ");
    for (const o of h.oreilles) { const s = o.userData.s, f = Math.max(0, Math.sin(t * .83 + s * 1.9) - .93) * 14 * Math.sin(t * 26); o.rotation.set(-.12, s * (.35 + f * .12), -s * (.3 + f * .1)); }
    const clin = this.cligne < .16 ? Math.abs(this.cligne - .08) / .08 : 1, o = Math.max(.1, q.yeux * clin); for (const y of h.yeux) y.scale.y = o;
    const L = q.long + .24; this.sousLui.position.set(this.x, (vol ? this.sol(this.x, this.z) : this.y) + .004, this.z); this.sousLui.rotation.y = this.a; this.sousLui.scale.set(.36, 1, L); this.sousLui.visible = !(vol && this.y > .3);
    this.touche.position.set(this.x, this.y + .16, this.z); this.touche.rotation.y = this.a; this.touche.updateMatrixWorld();
  }
  /* Une image de plus ; cam : le visiteur, qu'il regarde parfois passer */
  vivre(dt, cam) {
    dt = Math.min(.1, dt); this.t += dt; this.avancer(dt); const b = POSES[this.vers], doux = 1 - Math.exp(-dt * (this.enLair != null || this.vers === "tapi" ? 11 : 3.4)); for (const n in b) this.pose[n] += (b[n] - this.pose[n]) * doux;
    this.cligne -= dt; if (this.cligne < 0) this.cligne = hasard(1.8, 5.5); const r = this.regard; r.fin -= dt; this.visiteur = Math.max(0, (this.visiteur || 0) - dt);
    if (r.fin < 0) { r.fin = hasard(1.6, 4.5); r.but = this.suite.length ? [hasard(-.2, .2), hasard(-.05, .1)] : [hasard(-.75, .75), hasard(-.25, .15)]; }
    let [a, p] = r.but; const dx = cam.x - this.x, dz = cam.z - this.z, d = Math.hypot(dx, dz), c = tour(Math.atan2(dx, dz) - this.a); if ((this.visiteur || d < 1.9) && Math.abs(c) < 1.9 && !this.suite.length) { a = borner(c, -1.15, 1.15); p = -Math.atan2(cam.y - this.y - .3, d) * .75; } if (this.pose.yeux < .5) a = p = 0;
    const f = 1 - Math.exp(-dt * 3.5); r.a += (a - r.a) * f; r.p += (p - r.p) * f; this.dessiner(dt);
  }
}
