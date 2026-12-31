/* Le carnet de recettes de Thinh, ouvert au bord du comptoir de la cuisine. Ses pages sont les photos des vraies pages
   (recettes.js), en couleur ; la spirale, la pile de feuilles et la couverture sont au crayon. On le feuillette sur place. */
import * as T from "./three.module.min.js";
import { toile, texture, ombre } from "./dessin.js";
import { crayon } from "./crayon.js";
import { RECETTES } from "./recettes.js";

const L = .149, H = L * 2424 / 1800, HAUT = .0135, BAS = .0062, N = 28;      // HAUT, BAS : le dessus des pages, à droite et à gauche
const trous = Array.from({ length: 17 }, (_, i) => .058 + i * .0554);        // de haut en bas, là où passe la spirale sur les photos
const PAGES = RECETTES.flatMap(r => r.pages.map(src => ({ ...r, src })));

/* Ce qui ne bouge pas ; m : le milieu de la spirale, posé sur le comptoir */
export function poserCarnet({ boite, ajouter, poser }, m) {
  const pile = (sens, bas, haut, mat) => { const s = new T.Shape(), r = L * .06, X = sens * L, h = H / 2, q = sens * r; s.moveTo(0, -h); s.lineTo(X - q, -h); s.quadraticCurveTo(X, -h, X, -h + r); s.lineTo(X, h - r); s.quadraticCurveTo(X, h, X - q, h); s.lineTo(0, h);
    ajouter(mat, new T.ExtrudeGeometry(s, { depth: haut - bas, bevelEnabled: false, curveSegments: 6 }), m.clone().multiply(poser(0, bas, 0, -Math.PI / 2))); };
  for (const [s, haut] of [[1, HAUT], [-1, BAS]]) { boite("gris", L + .001, .0022, H + .006, s * (L / 2 + .003), .0013, 0, { parent: m, e: .0012 }); pile(s, .0025, haut - .0006, "creme"); }
  const y = (HAUT + BAS) / 2; for (const t of trous) for (const d of [-.0009, .0009]) ajouter("alu", new T.TorusGeometry(.0078, .00055, 5, 16, Math.PI), m.clone().multiply(poser(0, y, (t - .5) * H + d, 0, 0, Math.atan2(HAUT - BAS, .0156))));
}

/* Le dos des feuilles : du papier réglé, nu */
function verso() {
  const [c, x] = toile(700, 943), W = 700, P = 943; x.beginPath(); x.roundRect(0, 0, W, P, [0, 41, 41, 0]); x.clip();
  const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, "#b4b1ae"); g.addColorStop(.12, "#d0ceca"); g.addColorStop(1, "#dad8d5"); x.fillStyle = g; x.fillRect(0, 0, W, P);
  x.fillStyle = "rgba(45,44,50,.6)"; for (let i = 0; i < 31; i++) x.fillRect(30, 78 + i * 27.1, W - 90, 1.3);
  x.fillStyle = "#4a4744"; for (const t of trous) x.fillRect(13, t * P - 9, 20, 18); return texture(c);
}

export function construireCarnet(groupe, [x, y, z, a], { charger, demander }) {
  const g = new T.Group(); g.position.set(x, y, z); g.rotation.y = a; groupe.add(g);
  const dos = verso(), mat = (map, side = T.FrontSide) => new T.MeshBasicMaterial({ map, alphaTest: .5, side }), feuille = (m, haut, sens = 1) => { const q = new T.PlaneGeometry(L, H); q.rotateX(-Math.PI / 2); q.translate(L / 2, 0, 0); const f = new T.Mesh(q, m); f.position.y = haut; f.scale.x = sens; g.add(f); return f; };
  const droite = feuille(mat(dos), HAUT); feuille(mat(dos, T.DoubleSide), BAS, -1);
  const o = new T.Mesh(new T.PlaneGeometry(L * 2.9, H * 1.45), crayon(new T.MeshBasicMaterial({ map: ombre(), transparent: true, depthWrite: false, opacity: .7 }), "ombre")); o.rotation.x = -Math.PI / 2; o.position.set(0, .0008, .004); g.add(o);
  /* La feuille qu'on tourne : elle se courbe un peu en passant */
  const geo = new T.PlaneGeometry(L, H, N, 1), pos = geo.attributes.position, recto = new T.Mesh(geo, mat(dos)), arriere = new T.Mesh(geo, mat(dos, T.BackSide)), leve = new T.Group(); leve.add(recto, arriere); leve.visible = false; g.add(leve);
  const courber = e => {
    let X = 0, Y = HAUT + .0005 + (BAS - HAUT) * e; const pli = Math.sin(Math.PI * e) * 1.1;
    for (let i = 0; i <= N; i++) { const t = Math.max(0, Math.min(Math.PI, Math.PI * e + pli * (.45 - i / N))); if (i) { X += Math.cos(t) * L / N; Y += Math.sin(t) * L / N; } pos.setXYZ(i, X, Y, -H / 2); pos.setXYZ(i + N + 1, X, Y, H / 2); }
    pos.needsUpdate = true; geo.computeBoundingSphere();
  };
  const photos = [], photo = i => PAGES[i] && (photos[i] ||= charger(PAGES[i].src));
  let page = 0, geste = null, pret = false;
  const poserPage = i => { page = i; droite.material.map = photo(i); photo(i + 1); demander(); };
  /* Ce qu'on touche : la page de droite, à plat, un peu au-dessus */
  const touche = new T.Mesh(new T.PlaneGeometry(L, H), new T.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); touche.rotation.x = -Math.PI / 2; touche.position.set(L / 2, HAUT + .002, 0); g.add(touche);
  const zone = new T.Mesh(new T.BoxGeometry(L * 2 + .02, .04, H + .02), touche.material); zone.position.y = .015; g.add(zone); groupe.updateMatrixWorld(true);
  const c = touche.getWorldPosition(new T.Vector3()).toArray();
  return {
    zone, c, get page() { return page; },
    /* Les photos ne sont chargées que lorsqu'on s'approche de la cuisine */
    charger() { if (!pret) { pret = true; poserPage(page); } },
    /* Une vue par page, pour la lecture de près */
    documents: () => PAGES.map(({ titre, note }, i) => ({ mesh: touche, c, l: L * 1.08, h: H, a, p: -88 * Math.PI / 180, loupe: true, titre, note, dit: `<p>${titre}. ${note}. Photo de la page manuscrite.</p>`, tourner: () => { if (geste) finir(); if (i !== page) geste = { de: page, vers: i, t: 0 }; } })),
    vivre(dt, net) {
      if (!geste) return; const q = geste, avance = q.vers > q.de, neuf = !q.t; q.t = net ? 1 : Math.min(1, q.t + dt / 1.15); if (q.t >= 1) return finir();
      if (neuf) { recto.material.map = photo(Math.min(q.de, q.vers)); droite.material.map = photo(Math.max(q.de, q.vers)); leve.visible = true; }
      const e = q.t * q.t * (3 - 2 * q.t); courber(avance ? e : 1 - e); demander();
    }
  };
  function finir() { const { vers } = geste; geste = null; leve.visible = false; poserPage(vers); }
}
