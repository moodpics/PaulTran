/* La clé de la cuisine : dans la bibliothèque, un coffret de bois porte seize touches de couleur. Quand on y tape
   le bon mot, sa trappe s'ouvre sur une clé dorée ; cette clé ouvre la porte du fond. */
import * as T from "./three.module.min.js";
import { toile, texture } from "./dessin.js";
import { crayon } from "./crayon.js";

const MOT = "THINH", EFFACER = "←", LETTRES = [..."ABCEGHILNOPRSTU", EFFACER];
const TEINTES = ["#ff8078", "#ffb066", "#ffdc5a", "#8fdc84", "#6ad6ca", "#86bffa", "#bfa4f5", "#f7a0ca"], teinte = i => TEINTES[(i % 4 + (i >> 2) * 3) % 8];
/* Le coffret, au bout de la rangée de livres : milieu, bas de l'étagère ; sa façade regarde la pièce (x = 3,66) */
const COFFRET = { x: 3.66, y: 1.465, z: 1.31, l: .27, h: .385, p: .19 }, TRAPPE = { l: .2, y0: .014, y1: .098 }, TOUCHE = { l: .049, h: .046, px: .057, py: .0525, y: .289 };
/* La serrure, sur le battant de la porte (repère du battant), côté bureau */
export const SERRURE = { x: .813, y: .93 };

/* Retenu le temps de la visite : on peut passer sur une autre page du site et revenir */
const CLE = "hommageCuisine", lire = () => { try { return sessionStorage.getItem(CLE) || ""; } catch { return ""; } }, garder = v => { try { sessionStorage.setItem(CLE, v); } catch {} };

/* Ce qui ne bouge pas : la caisse en bois */
export function poserCoffret({ boite, poser }) {
  const { x, y, z, l, h, p } = COFFRET, m = poser(x, y, z, 0, -Math.PI / 2), b = (mat, w, hh, d, X, Y, Z, e = .0025) => boite(mat, w, hh, d, X, Y, Z, { parent: m, e, ech: 1 }), bord = (l - TRAPPE.l) / 2;
  b("chene", l, h, .01, 0, h / 2, .005 - p); for (const s of [-1, 1]) { b("chene", .012, h, p - .012, s * (l / 2 - .006), h / 2, -p / 2, 0); b("chene", bord, TRAPPE.y1, .012, s * (l - bord) / 2, TRAPPE.y1 / 2, -.006, 0); }
  b("chene", l, .012, p, 0, h - .006, -p / 2); b("chene", l, TRAPPE.y0, p, 0, TRAPPE.y0 / 2, -p / 2);
  b("chene", l, h - TRAPPE.y1, .012, 0, (h + TRAPPE.y1) / 2, -.006);                                   // la façade, au-dessus de la trappe
  b("noir", TRAPPE.l + .02, TRAPPE.y1, .004, 0, TRAPPE.y1 / 2 + .006, -.085, 0); b("gris", TRAPPE.l, .002, .075, 0, TRAPPE.y0 + .001, -.048, 0);      // la cachette
}

/* La clé, couchée le long de x : l'anneau à gauche, le panneton à droite */
function forgerCle({ rond, ajouter, poser }) {
  const g = new T.TorusGeometry(.0155, .0036, 10, 30); ajouter("or", g, poser(-.036, 0, 0)); for (const a of [-1, 0, 1]) ajouter("or", new T.SphereGeometry(.0052, 12, 8), poser(-.036 - .0165 * Math.cos(a), .0165 * Math.sin(a), 0));
  const t = { r: [0, 0, Math.PI / 2], e: 0 }; rond("or", .0036, .0036, .07, .014, 0, 0, t); rond("or", .0058, .0058, .006, -.017, 0, 0, t); rond("or", .005, .005, .004, -.009, 0, 0, t);
  for (const [x, h] of [[.031, .017], [.0375, .012], [.044, .019]]) ajouter("or", new T.BoxGeometry(.0048, h, .0042), poser(x, -h / 2 - .002, 0));
}

/* Ce qui bouge : les touches, l'écran, la trappe, la clé. « grouper » réunit les volumes posés dans un groupe */
export function construireSerrure(scene, outils, battant, grouper, demander) {
  const { boite, rond } = outils, { x, y, z, h } = COFFRET, g = new T.Group(); g.position.set(x, y, z); g.rotation.y = -Math.PI / 2; scene.add(g);
  let etat = lire(), saisie = "", bloque = false;           // etat : "" (cachée), "cle" (on l'a), "ouverte" (porte déverrouillée)

  /* Les touches : une seule image pour toutes, une case par lettre ; les côtés prennent la couleur de la case */
  const [c, q] = toile(1024, 1024), touches = []; q.textAlign = "center";
  LETTRES.forEach((n, i) => { const X = i % 4 * 256, Y = (i >> 2) * 256; q.fillStyle = teinte(i); q.fillRect(X, Y, 256, 256); q.strokeStyle = "rgba(35, 34, 34, .8)"; q.lineWidth = 9; q.strokeRect(X + 5, Y + 5, 246, 246); q.fillStyle = "#1c1b1b"; q.font = '700 176px "Nunito Sans", Arial, sans-serif'; q.fillText(n, X + 128, Y + 190); });
  const peau = crayon(new T.MeshLambertMaterial({ map: texture(c) }), "couleur", { ech: [3, 3], brille: true });
  LETTRES.forEach((n, i) => {
    const b = new T.BoxGeometry(TOUCHE.l, TOUCHE.h, .016), uv = b.attributes.uv, u0 = i % 4 / 4, v0 = 1 - (i >> 2) / 4 - .25;
    for (let k = 0; k < uv.count; k++) { const face = k >= 16 && k < 20; uv.setXY(k, u0 + (face ? uv.getX(k) : .12 + uv.getX(k) * .04) / 4, v0 + (face ? uv.getY(k) : .12 + uv.getY(k) * .04) / 4); }
    const m = new T.Mesh(b, peau); m.position.set((i % 4 - 1.5) * TOUCHE.px, TOUCHE.y - (i >> 2) * TOUCHE.py, .008); m.userData = { n, t: 0 }; g.add(m); touches.push(m);
  });

  /* L'écran : cinq cases */
  const [ce, e] = toile(660, 132), tex = texture(ce), ecran = new T.Mesh(new T.PlaneGeometry(.225, .045), new T.MeshBasicMaterial({ map: tex })); ecran.material.userData.brille = true; ecran.position.set(0, .3475, .0015); g.add(ecran);
  const ecrire = (mot, ton) => {
    e.fillStyle = "#232222"; e.fillRect(0, 0, 660, 132); e.textAlign = "center"; e.font = '700 96px "Nunito Sans", Arial, sans-serif';
    for (let i = 0; i < 5; i++) { const X = 70 + i * 130; e.fillStyle = ton || "#8d8a86"; e.fillRect(X - 44, 112, 88, 6); if (mot[i]) { e.fillStyle = ton || teinte(LETTRES.indexOf(mot[i])); e.fillText(mot[i], X, 98); } }
    tex.needsUpdate = true; demander();
  };

  /* La trappe bascule vers nous autour de son bord bas */
  const trappe = new T.Group(); trappe.position.set(0, TRAPPE.y0, -.001); g.add(trappe); { const H = TRAPPE.y1 - TRAPPE.y0 - .003; boite("noyer", TRAPPE.l - .004, H, .009, 0, H / 2, -.0045, { e: .0022, ech: 1 }); rond("laiton", .006, .006, .01, 0, H - .016, .004, { r: [Math.PI / 2, 0, 0], e: .0012 }); } grouper(trappe);
  const cle = new T.Group(); forgerCle(outils); grouper(cle);
  const cachette = () => { g.add(cle); cle.position.set(0, .05, -.045); cle.rotation.set(-.12, 0, .06); cle.scale.setScalar(1.25); cle.visible = true; };
  /* tour : de 0 à 1, la clé tourne dans la serrure */
  const dansSerrure = (recul, tour) => { battant.add(cle); cle.scale.setScalar(1.25); cle.position.set(SERRURE.x, SERRURE.y, -.062 - recul); cle.quaternion.setFromEuler(new T.Euler(0, -Math.PI / 2, 0)).multiply(new T.Quaternion().setFromEuler(new T.Euler(tour * Math.PI / 2, 0, 0))); cle.visible = true; };
  let ouvre = 0, but = etat ? 1 : 0, prise = null, tourne = null;
  const incliner = v => { trappe.rotation.x = 1.75 * v; };
  if (etat) { ouvre = 1; incliner(1); } if (!etat) cachette(); else if (etat === "ouverte") dansSerrure(0, 1); else cle.visible = false;
  ecrire(etat ? MOT : "", etat && "#8fdc84");

  const doux = u => u * u * (3 - 2 * u), P = new T.Vector3(), Q = new T.Quaternion(), D = new T.Vector3();
  const s = {
    lettres: LETTRES, get aCle() { return etat === "cle"; }, get verrou() { return etat !== "ouverte"; }, get trappeOuverte() { return but === 1; }, get prenable() { return but === 1 && !etat && !prise; },
    objet: { nom: "Le digicode", digicode: true, c: [x, y + h / 2, z], t: [.24, h, COFFRET.l], l: .31, h: .42, a: -Math.PI / 2, p: -.04, marges: [74, 84] },
    /* Ce que le rayon rencontre : une lettre, "cle", ou rien */
    viser(rayon) { const t = rayon.intersectObjects([...touches, trappe, cle], true)[0]; if (!t) return null; if (t.object.userData.n) return t.object.userData.n; return s.prenable ? "cle" : null; },
    /* Rend "ouvre", "faux" ou rien */
    taper(n) {
      const m = touches.find(k => k.userData.n === n); if (!m) return; m.userData.t = 1; demander(); if (bloque || but) return;
      saisie = n === EFFACER ? saisie.slice(0, -1) : saisie + n; ecrire(saisie); if (saisie.length < 5) return;
      bloque = true; const juste = saisie === MOT; setTimeout(() => { ecrire(saisie, juste ? "#8fdc84" : "#ff8078"); if (juste) { but = 1; demander(); } }, 220);
      setTimeout(() => { bloque = false; if (!juste) { saisie = ""; ecrire(""); } }, 1100); return juste ? "ouvre" : "faux";
    },
    prendre() { if (!s.prenable) return false; etat = "cle"; garder(etat); prise = { t: 0, p: cle.getWorldPosition(new T.Vector3()), q: cle.getWorldQuaternion(new T.Quaternion()) }; scene.add(cle); demander(); return true; },
    /* La clé entre dans la serrure et tourne ; puis « fin » */
    deverrouiller(fin) { if (etat !== "cle") return; if (tourne) return void tourne.fins.push(fin); prise = null; tourne = { t: 0, fins: [fin] }; dansSerrure(.09, 0); demander(); },
    vivre(dt, net, cam) {
      for (const m of touches) if (m.userData.t) { m.userData.t = net ? 0 : Math.max(0, m.userData.t - dt / .22); m.position.z = .008 - .008 * Math.sin(Math.PI * m.userData.t); demander(); }
      if (ouvre !== but) { ouvre = net ? but : Math.min(1, ouvre + dt / 1.1); incliner(doux(ouvre)); demander(); }
      /* On la prend : elle vient devant les yeux, tourne sur elle-même, puis disparaît dans la poche */
      if (prise) { const u = prise.t = net ? 3 : prise.t + dt, a = doux(Math.min(1, u / 1.1)), r = doux(Math.max(0, Math.min(1, (u - 2) / .6)));
        D.set(0, -.01 - .12 * r, -.3).applyQuaternion(cam.quaternion).add(cam.position); P.lerpVectors(prise.p, D, a); cle.position.copy(P);
        Q.copy(cam.quaternion).multiply(new T.Quaternion().setFromEuler(new T.Euler(0, doux(Math.max(0, Math.min(1, (u - .3) / 1.6))) * Math.PI * 2, .35))); cle.quaternion.slerpQuaternions(prise.q, Q, Math.min(1, a * 1.6)); cle.scale.setScalar(1.25 * (1 - r));
        if (u >= 2.6) { prise = null; cle.visible = false; } demander(); }
      if (tourne) { const u = tourne.t = net ? 9 : tourne.t + dt; dansSerrure(.09 * (1 - doux(Math.min(1, u / .7))), doux(Math.max(0, Math.min(1, (u - .8) / .6)))); demander(); if (u > 1.6) { const { fins } = tourne; tourne = null; etat = "ouverte"; garder(etat); fins.forEach(f => f?.()); } }
    }
  };
  return s;
}
