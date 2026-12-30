/* Thinh lit « L'histoire d'une vie » dans son fauteuil : le journal entre ses mains, ses yeux qui se lèvent vers la fenêtre,
   la page qu'il tourne de temps en temps ; et, quand on se met à sa place, ses mains telles qu'il les voit. */
import * as T from "./three.module.min.js";
import { Journal, LP } from "./journal.js";
import { THINH } from "./thinh.js";

/* Dans le repère de son corps (celui de thinh.bin) : le milieu du journal, le sens où ses pages regardent, sa taille ; et le pivot du cou */
const MILIEU = new T.Vector3(.046, 1.184, .28), REGARD = new T.Vector3(.193, .651, -.734).normalize(), TAILLE = .919, COU = new T.Vector3(.2, 1.5, -.33);
/* Où il regarde : [lacet, tangage] ; [0, 0] est son portrait, menton haut : il ne bouge qu'à peine autour de lui (Seb, 25/12) */
const LIRE = [0, .1], DEHORS = [-.07, .02], ACCUEIL = [0, .01];
const entre = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); }, hasard = (a, b) => a + Math.random() * (b - a);

/* Le geste de la main qui tourne, vu de la pièce : instant, puis écart vers le dehors, vers le haut du journal, vers lui.
   Elle remonte le long du bord, soulève le coin de la page, puis redescend : elle ne passe jamais derrière le journal */
const GESTE = [[0, 0, 0, 0], [.1, .04, .02, 0], [.27, .04, .11, .02], [.42, .015, .13, .04], [.6, .03, .08, .02], [.82, .025, .015, 0], [1, 0, 0, 0]];
/* Passe en douceur par tous les points de l : [instant, valeurs…] */
export const chemin = (l, t) => { const i = Math.max(1, l.findIndex(q => q[0] >= t)), a = l[i - 1], b = l[i], p = l[i - 2], q = l[i + 1], d = b[0] - a[0], u = (t - a[0]) / d, u2 = u * u, u3 = u2 * u;
  return a.slice(1).map((_, n) => { const k = n + 1; const A = p ? (b[k] - p[k]) / (b[0] - p[0]) * d : 0, B = q ? (q[k] - a[k]) / (q[0] - a[0]) * d : 0; return (2 * u3 - 3 * u2 + 1) * a[k] + (u3 - 2 * u2 + u) * A + (3 * u2 - 2 * u3) * b[k] + (u3 - u2) * B; }); };

export class Lecture {
  constructor({ vie, corps }, ombre, charger, demander) {
    this.vie = vie; this.demander = demander; this.moi = false; this.echelle = TAILLE * THINH.k;
    const j = this.journal = new Journal(corps, ombre, demander, { geste: t => entre(.17, .74, t), suivre: (t, avant) => this.suivre(t, avant) }), g = j.groupe;
    const a = Math.atan2(REGARD.x, REGARD.z), p = -Math.asin(REGARD.y); this.a = THINH.a + a; this.p = p;
    g.quaternion.setFromEuler(new T.Euler(p, a, 0, "YXZ")).multiply(new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), Math.PI / 2)); g.scale.setScalar(TAILLE);
    this.droite = new T.Vector3(1, 0, 0).applyQuaternion(g.quaternion); this.vers = new T.Vector3(0, 1, 0).applyQuaternion(g.quaternion); this.haut = new T.Vector3(0, 0, -1).applyQuaternion(g.quaternion);
    g.position.copy(MILIEU).addScaledVector(this.droite, -.03);
    /* Ses mains vues par ses yeux : toujours les deux mêmes. Celle qui tourne la page monte le long du bord et son pouce pousse la feuille */
    const carte = (nom, x) => { const g0 = new T.PlaneGeometry(.2845, .512, 24, 36).rotateX(-Math.PI / 2), m = new T.Mesh(g0, new T.MeshBasicMaterial({ map: charger(`assets/bureau/img/main-${nom}.webp?v=3`), transparent: true, opacity: 0, depthTest: false, depthWrite: false, side: T.DoubleSide })); m.position.set(x, .05, .172); m.renderOrder = 30; m.visible = false; m.raycast = () => {}; m.userData.repos = g0.attributes.position.array.slice(); g.add(m); return m; };
    this.basse = 0; this.cartes = { g: carte("gauche", -.427), d: carte("droite", .427) };
    this.tete = [...LIRE]; this.elan = [0, 0]; this.but = LIRE; this.t = 0; this.fin = 7; this.quoi = "lit"; this.page = null; this.oeil = new T.Vector3();
    this.bras(); this.pencher();
  }
  /* Ses bras : chacun tient son bord du journal, et celui qui tourne la page accompagne la feuille jusqu'à mi-chemin */
  bras(d = 0, v = 0, avant = true, h = 0) {
    const { uBrasD, uBrasG } = this.vie; uBrasD.value.copy(this.droite).multiplyScalar(.04); uBrasG.value.copy(this.droite).multiplyScalar(-.09);
    (avant ? uBrasD : uBrasG).value.addScaledVector(this.droite, d).addScaledVector(this.vers, v).addScaledVector(this.haut, h);
  }
  suivre(t, avant) {
    const s = avant ? 1 : -1;
    if (!this.moi) { const [d, h, v] = chemin(GESTE, t); this.bras(s * d, v, avant, h); }
    this.pouce(this.cartes[avant ? "d" : "g"], s, t);
  }
  /* s : 1 pour la main droite, -1 pour la gauche. Le dessin de la main se plie autour du pouce, sans jamais être remplacé */
  pouce(m, s, t) {
    const monte = entre(0, .16, t) * (1 - entre(.5, .95, t)), pousse = entre(.12, .4, t) * (1 - entre(.42, .82, t)), leve = Math.sin(Math.PI * entre(.4, .85, t)), a = m.geometry.attributes.position, r = m.userData.repos;
    m.position.set(s * (.427 + .006 * monte), .05 + .01 * leve, .172 - .05 * monte + (s < 0 ? this.basse : 0));
    /* La base du pouce, dans le dessin, et sa direction jusqu'à l'ongle */
    const X = -s * .075, Z = -.115, tourne = -s * (.42 * pousse - .16 * leve), c = Math.cos(tourne), n = Math.sin(tourne);
    for (let i = 0; i < a.count; i++) { const x = r[3 * i], z = r[3 * i + 2], dedans = -s * x, k = entre(.056, .078, dedans) * (1 - entre(-.17, -.1, z)), dx = x - X, dz = z - Z; a.setXYZ(i, x + k * (dx * c - dz * n - dx), .012 * k * leve, z + k * (dx * n + dz * c - dz)); }
    a.needsUpdate = true; this.mains();
  }
  mains() { const v = entre(.45, 1, this.vie.uMoi.value); for (const c of Object.values(this.cartes)) { c.material.opacity = v; c.visible = v > .004; } }
  /* La main gauche glisse le long du bord quand le petit sommaire se range au-dessus d'elle */
  descendre({ d, p, op }) { const b = d ? d.main * entre(0, 1, p) * op : 0; if (b === this.basse) return; this.cartes.g.position.z += b - this.basse; this.basse = b; this.demander(); }
  pencher() {
    const [y, x] = this.tete, m = this.vie.uTourne.value; m.makeRotationFromEuler(new T.Euler(x, y, 0, "YXZ")).setPosition(0, 0, 0); const d = COU.clone().applyMatrix4(m); m.setPosition(COU.x - d.x, COU.y - d.y, COU.z - d.z);
    this.vie.tourne.matrix.copy(m); this.vie.tourne.matrixWorldNeedsUpdate = true;
  }
  /* On prend sa place : oeil = où la caméra va se poser */
  entrer(oeil) { this.page?.(1); this.page = null; this.bras(); this.moi = true; this.oeil.copy(oeil); this.journal.affiner(true); }
  sortir() { if (!this.moi) return; this.moi = false; this.journal.demarquer(); this.journal.affiner(false); this.t = 0; this.fin = 6; }
  /* pose : la caméra ; vivant : on est dans la pièce, et il peut bouger ; accueil : on s'est approché de lui */
  vivre(dt, pose, vivant, accueil, net) {
    const { uMoi, uSouffle, uRegard } = this.vie, loin = Math.hypot(pose.x - this.oeil.x, pose.y - this.oeil.y, pose.z - this.oeil.z), f = 1 - entre(.12, .5, loin), v = this.moi ? Math.max(uMoi.value, f) : Math.min(uMoi.value, f);
    if (v !== uMoi.value) { uMoi.value = v; this.mains(); this.demander(); }
    this.descendre(this.journal.marque);
    if (this.moi || !vivant && !this.page) return;
    if (net) { const b = accueil ? ACCUEIL : LIRE; if (this.tete[0] !== b[0] || this.tete[1] !== b[1]) { this.tete = [...b]; this.pencher(); this.demander(); } return; }
    this.t += dt; const j = this.journal;
    if (this.page) { this.tp += dt / 3.4; this.page(Math.min(1, this.tp)); if (this.tp >= 1) { this.page = null; this.bras(); } }
    if (this.t > this.fin) {
      this.t = 0; this.tours = (this.tours || 0) + 1;
      if (this.quoi === "lit" && this.tours % 3 !== 2) { this.quoi = "dehors"; this.fin = hasard(5, 8); }
      else { if (this.quoi === "lit" && !accueil) { this.page = j.tourner(j.ouvert + 1 < j.maxS ? j.ouvert + 1 : 2); this.tp = 0; } this.quoi = "lit"; this.fin = hasard(8, 13); }
    }
    /* Il salue d'abord celui qui s'approche, puis reprend sa lecture */
    if (accueil && !this.salue) { this.salue = true; this.quoi = "salue"; this.t = 0; this.fin = 9; } if (!accueil) this.salue = false;
    const b = this.quoi === "dehors" ? DEHORS : this.quoi === "salue" ? ACCUEIL : LIRE, lit = b === LIRE ? 1 : 0, s = performance.now() / 1000;
    const but = [b[0] + lit * .018 * Math.sin(s * .9) + .012 * Math.sin(s * .37), b[1] + lit * .012 * Math.sin(s * .23) + .008 * Math.sin(s * .51)];
    for (const i of [0, 1]) { this.elan[i] += ((but[i] - this.tete[i]) * 4 - this.elan[i] * 4) * dt; this.tete[i] += this.elan[i] * dt; }
    /* Les yeux vont plus vite que la tête : ils suivent les lignes, se lèvent vers la fenêtre, se posent sur le visiteur */
    const ligne = s * .42 % 1, vise = lit ? [ligne < .82 ? -10 + 20 * ligne / .82 : 10 - 20 * (ligne - .82) / .18, 7] : this.quoi === "dehors" ? [-13 - 3 * Math.sin(s * .7), -1] : [4 * Math.sin(s * .6) * Math.sin(s * .23), 0];
    const oeil = uRegard.value, k = Math.min(1, dt * 11); oeil.x += (vise[0] - oeil.x) * k; oeil.y += (vise[1] - oeil.y) * k;
    uSouffle.value = .004 * Math.sin(s * 1.45); this.pencher(); if (accueil) this.demander();      // ailleurs, la pièce se redessine déjà d'elle-même, à son rythme
  }
}
