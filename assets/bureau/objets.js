/* Les objets de Paul : ce qui est posé sur le bureau et sur l'étagère, et le canapé.
   Chaque objet que l'on peut approcher est rendu avec le cadrage qui le montre bien. */
import * as T from "./three.module.min.js";
import { toile, texture, papier, ecrire, filet, alea, police, ENCRE, GRIS } from "./dessin.js";
import { crayon } from "./crayon.js";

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
/* Un trait de crayon : il tremble un peu, et on repasse dessus */
function trace(x, X0, Y0, X1, Y1, e = 3, { f = .7, tremble = 2.2, passes = 2 } = {}) {
  const n = Math.max(2, Math.ceil(Math.hypot(X1 - X0, Y1 - Y0) / 34)); x.strokeStyle = ENCRE; x.lineCap = x.lineJoin = "round";
  for (let k = 0; k < passes; k++) { x.globalAlpha = f * alea(.6, 1); x.lineWidth = e * alea(.6, 1.15); x.beginPath(); for (let i = 0; i <= n; i++) x.lineTo(X0 + (X1 - X0) * i / n + alea(-tremble, tremble), Y0 + (Y1 - Y0) * i / n + alea(-tremble, tremble)); x.stroke(); }
  x.globalAlpha = 1;
}
/* Des hachures dans un rectangle ; dense(u, v) dit où appuyer, de 0 à 1 */
function hachures(x, X, Y, l, h, pas, { e = 2.4, f = .6, pente = .7, dense = () => 1 } = {}) {
  x.save(); x.beginPath(); x.rect(X, Y, l, h); x.clip(); x.strokeStyle = ENCRE; x.lineCap = "round";
  for (let d = -h * pente; d < l; d += pas * alea(.7, 1.3)) for (let v = alea(-.1, 0); v < 1;) { const q = alea(.1, .24), u = (d + (v + q / 2) * h * pente) / l, k = dense(u, v + q / 2); if (k > .05 && u > -.1 && u < 1.1) { x.globalAlpha = Math.min(1, f * k * alea(.7, 1.2)); x.lineWidth = e * (.6 + .6 * k); x.beginPath(); x.moveTo(X + d + v * h * pente + alea(-2, 2), Y + v * h); x.lineTo(X + d + (v + q) * h * pente + alea(-2, 2), Y + (v + q) * h); x.stroke(); } v += q * .92; }
  x.restore(); x.globalAlpha = 1;
}
/* Une de journal, dessinée au crayon : le titre seul est lisible, les colonnes sont griffonnées, sans faux articles */
function gazette(titre, style, graisse, sous, n) {
  const L = 1160, H = 800, [c, x] = toile(L, H); papier(x, L, H);
  /* Papier fatigué : bords salis, pli du milieu, coin corné */
  hachures(x, 0, 0, L, H, 15, { e: 5, f: .24, pente: .8, dense: (u, v) => Math.max(0, 1 - 7 * Math.min(u, 1 - u, v, 1 - v)) + .22 });
  for (const [a, b, d, e] of [[4, 5, L - 4, 4], [L - 5, 4, L - 4, H - 4], [L - 4, H - 5, 4, H - 4], [4, H - 4, 5, 4]]) trace(x, a, b, d, e, 5, { f: .85, tremble: 2.6, passes: 3 });
  /* Le titre : lettres remplies de hachures serrées, puis repassées au trait */
  let t = sous ? 138 : 134; do { x.font = police(t, style, graisse); t -= 4; } while (x.measureText(titre).width > 1050);
  { const [m, g] = toile(L, 200); ecrire(g, titre, 580, 6, { taille: t, style, graisse, align: "center", largeur: 1150 }); g.globalCompositeOperation = "source-atop"; g.fillStyle = "#b3b0ad"; g.fillRect(0, 0, L, 200); hachures(g, 0, 0, L, 200, 8, { e: 5.4, f: 1, pente: .55 }); hachures(g, 0, 0, L, 200, 17, { e: 4, f: .85, pente: -.4 });
    x.save(); x.translate(alea(-3, 3), 0); x.rotate(alea(-.004, .004)); x.drawImage(m, 0, 0); x.strokeStyle = ENCRE; x.font = police(t, style, graisse); x.textAlign = "center"; for (let k = 0; k < 3; k++) { x.globalAlpha = .6; x.lineWidth = 2; x.strokeText(titre, 580 + alea(-3, 3), 6 + t * .8 + alea(-3, 3)); } x.restore(); }
  if (sous) ecrire(x, sous, 580, 134, { taille: 66, style: "italic", align: "center" });
  const y0 = sous ? 232 : 176; trace(x, 40, y0 - 12, 1120, y0 - 12, 5, { passes: 3 }); trace(x, 40, y0 - 2, 1120, y0 - 3, 2);
  /* L'image de une : un paysage en croquis, différent sur chaque journal */
  { const X = 410, Y = y0 + 20, l = 340, h = 230, loin = u => .42 + .12 * Math.sin(u * 6 + n * 2) + .04 * Math.sin(u * 17), pres = u => .72 + .09 * Math.sin(u * 4 + n + 2), sujet = (u, v) => v > pres(u) ? 1 : v > loin(u) ? .55 : Math.hypot((u - .74) * 1.48, v - .2) < .1 ? 0 : .2;
    hachures(x, X, Y, l, h, 7, { e: 3.6, f: .9, dense: sujet }); hachures(x, X, Y, l, h, 10, { e: 3.4, f: .8, pente: -.6, dense: (u, v) => Math.max(0, sujet(u, v) - .45) * 1.6 });
    for (const f of [loin, pres]) for (let k = 0; k < 2; k++) { x.strokeStyle = ENCRE; x.lineWidth = 3; x.globalAlpha = .7; x.beginPath(); for (let u = 0; u <= 1.001; u += .05) x.lineTo(X + u * l, Y + f(u) * h + alea(-3, 3)); x.stroke(); } x.globalAlpha = 1;
    for (const [a, b, d, e] of [[0, 0, l, 0], [l, 0, l, h], [l, h, 0, h], [0, h, 0, 0]]) trace(x, X + a, Y + b, X + d, Y + e, 3, { f: .85 }); }
  /* Les colonnes : intertitres appuyés, lignes griffonnées d'une main pressée */
  for (let k = 0; k < 3; k++) { const X = 40 + k * 370, haut = y0 + (k === 1 ? 276 : 26);
    for (const d of [0, 7]) trace(x, X, haut + d, X + alea(230, 310), haut + d, 8, { f: .8, tremble: 2.5 });
    for (let y = haut + 36; y < 772; y += 18) { const fin = alea() < .14 ? alea(110, 260) : alea(318, 342); x.strokeStyle = ENCRE; x.globalAlpha = alea(.38, .72); x.lineWidth = alea(2.2, 4); x.beginPath(); for (let u = 0; u < fin; u += alea(5, 11)) { if (alea() < .13) { u += 9; x.moveTo(X + u, y); } x.lineTo(X + u, y + alea(-4.2, 4.2)); } x.stroke(); }
    if (k) trace(x, X - 15, y0 + 14, X - 15, 775, 1.8, { f: .5 }); }
  x.globalAlpha = 1;
  { const y = H * .52, g = x.createLinearGradient(0, y - 26, 0, y + 26); g.addColorStop(0, "rgba(40,39,38,0)"); g.addColorStop(.48, "rgba(40,39,38,.2)"); g.addColorStop(.52, "rgba(255,255,255,.4)"); g.addColorStop(1, "rgba(255,255,255,0)"); x.fillStyle = g; x.fillRect(0, y - 26, L, 52); trace(x, 6, y, L - 6, y + 2, 2, { f: .45 }); }
  { const q = 74, d = n % 2 ? 1 : -1; x.save(); if (d < 0) { x.translate(L, 0); x.scale(-1, 1); } x.fillStyle = "#d9d6d2"; x.beginPath(); x.moveTo(L - q, H); x.lineTo(L, H - q); x.lineTo(L - q * .92, H - q * .86); x.closePath(); x.fill(); x.fillStyle = "#77746f"; x.beginPath(); x.moveTo(L - q, H); x.lineTo(L, H - q); x.lineTo(L, H); x.fill(); trace(x, L - q, H, L, H - q, 3); trace(x, L - q, H, L - q * .92, H - q * .86, 3); trace(x, L - q * .92, H - q * .86, L, H - q, 3); x.restore(); }
  return c;
}

/* Le manche de l'opinel, vu de dessus (20 points par millimètre) : hêtre clair, marque et main couronnée au fer */
function manche() {
  const L = 2320, H = 520, [c, x] = toile(L, H); x.fillStyle = "#d3d0cc"; x.fillRect(0, 0, L, H);
  for (let i = 0; i < 80; i++) { const Y = alea(0, H), X = alea(-200, L * .8); trace(x, X, Y, X + alea(300, 1300), Y + alea(-8, 8), alea(2.5, 6), { f: .5, tremble: 3, passes: 1 }); }
  hachures(x, 0, H * .7, L, H * .3, 13, { e: 4, f: .5, pente: .5, dense: (u, v) => v });
  x.save(); x.translate(470, 262); x.strokeStyle = x.fillStyle = "#1f1e1e"; x.lineCap = x.lineJoin = "round";
  /* La main : trois doigts levés, deux repliés ; la couronne au-dessus */
  x.lineWidth = 17; for (const [a, b, d, e] of [[-24, 40, -26, -28], [-3, 40, -3, -38], [18, 40, 20, -28], [-30, 62, -56, 26]]) { x.beginPath(); x.moveTo(a, b); x.lineTo(d, e); x.stroke(); }
  x.beginPath(); x.moveTo(-34, 38); x.lineTo(40, 38); x.lineTo(34, 88); x.lineTo(22, 112); x.lineTo(-20, 112); x.lineTo(-30, 86); x.fill();
  x.beginPath(); x.moveTo(-38, -58); x.lineTo(-48, -104); x.lineTo(-22, -80); x.lineTo(0, -116); x.lineTo(22, -80); x.lineTo(48, -104); x.lineTo(38, -58); x.fill(); x.restore();
  x.fillStyle = "#1f1e1e"; x.textAlign = "left"; x.textBaseline = "middle"; x.font = '700 190px "Nunito Sans", Arial, sans-serif'; x.fillText("OPINEL", 590, 268, 780); x.font = '600 120px "Nunito Sans", Arial, sans-serif'; x.fillText("N°8", 1440, 272, 260);
  return c;
}

export function poserObjets(scene, B, { boite, rond, ajouter, poser }) {
  const sur = [], plat = (x, y, z, r) => poser(x, y, z, -Math.PI / 2, 0, r), y = B.y;
  const objet = (nom, x, z, l, h, haut, lv = l, hv = h, a = 0) => sur.push({ nom, c: [x, y + haut / 2, z], t: [l, haut, h], l: lv, h: hv, a, p: -1.05 });

  /* Le courrier, une petite pile à côté du livre d'or : on touche les enveloppes pour l'ouvrir */
  { const cx = .775, cz = -2.52, g = .1; let h = 0;
    for (let i = 0; i < 7; i++) { const e = alea(.003, .0055), r = g + alea(-.05, .05); boite("creme", .22, e, .11, cx + alea(-.004, .004), y + h + e / 2, cz + alea(-.004, .004), { r: [0, r, 0], e: .0012 }); h += e; }
    [[-.022, -.03, .3], [.014, -.014, .06], [0, .006, g]].forEach(([dx, dz, r], i) => { boite("creme", .22, .003, .11, cx + dx, y + h + .0015, cz + dz, { r: [0, r, 0], e: .0012 }); h += .0034; imprime(scene, .22, .11, enveloppe(i), plat(cx + dx, y + h, cz + dz, r)); });
    objet("Le courrier", cx, cz, .25, .15, h, .32, .22, g); sur.at(-1).livre = true; }

  /* Les journaux, en escalier pour que chaque titre se voie, posés à la main : aucun n'est tout à fait droit */
  { const cx = 1.12, r0 = -.08; let h = 0;
    [["Le Monde", "", 600], ["LE FIGARO", "", 500], ["Réforme", "", 600], ["LE MONDE", "", 500, "diplomatique"]].forEach(([t, s, g, sous], i) => { const z = -2.835 + i * .047, r = r0 + [.05, .03, -.045, .015][i], X = cx + [-.006, -.008, .006, 0][i];
      for (const k of [0, 1]) { boite("creme", .29, .0062, .2, X + alea(-.004, .004), y + h + .0031, z + (k ? 0 : .003), { r: [0, r + (k ? 0 : alea(-.02, .02)), 0], e: .0015 }); h += .0066; }
      crayon(imprime(scene, .29, .2, gazette(t, s, g, sous, i && i + 1), plat(X, y + h, z, r)).material, "image", { net: .5, angle: -.6, ech: [1.45, 1] }); });
    objet("Les journaux", cx, -2.765, .31, .36, h, .37, .42, r0); }

  /* Trois boîtes : élastiques, trombones, loupe ; à gauche du bureau (tout est décalé de DX) */
  const DX = -2.417;
  const casier = (x0, z, l, p) => { const x = x0 + DX, h = .03, e = .005; boite("chene", l, e, p, x, y + e / 2, z, { e: .0015 }); for (const s of [-1, 1]) { boite("chene", l, h, e, x, y + h / 2, z + s * (p - e) / 2, { e: .0015 }); boite("chene", e, h, p - 2 * e, x + s * (l - e) / 2, y + h / 2, z, { e: .0015 }); } };
  casier(1.135, -2.08, .13, .11); casier(1.28, -2.08, .13, .11); casier(1.2075, -2.215, .275, .12);
  for (let i = 0; i < 24; i++) { const g = new T.TorusGeometry(alea(.012, .021), .0011, 5, 26); g.scale(1, alea(.6, 1), 1); ajouter(["noir", "gris", "laiton"][i % 3], g, poser(DX + 1.135 + alea(-.034, .034), y + .007 + i * .0007, -2.08 + alea(-.025, .025), -Math.PI / 2 + alea(-.2, .2), 0, alea(0, 3))); }
  for (let i = 0; i < 26; i++) { const k = .0036, pts = [[-3, 1], [2.6, 1], [3.6, 0], [2.6, -1], [-3.6, -1], [-4.6, .25], [-3.6, 1.6], [3.2, 1.6]].map(([a, b]) => V(a * k, b * k, 0));
    ajouter(i % 3 ? "noir" : "gris", new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, "catmullrom", .3), 30, .0007, 4), poser(DX + 1.28 + alea(-.036, .036), y + .0065 + i * .0006, -2.08 + alea(-.03, .03), -Math.PI / 2 + alea(-.15, .15), 0, alea(0, 6.28))); }
  { const m = poser(DX + 1.16, y + .013, -2.215, -Math.PI / 2, 0, -.1), f = (g, mat, n) => ajouter(mat, g, m.clone().multiply(n || new T.Matrix4()));
    f(new T.TorusGeometry(.04, .0042, 8, 40), "noir"); f(new T.CircleGeometry(.038, 36), "aluclair"); f(new T.CylinderGeometry(.0045, .0045, .018, 12), "laiton", poser(.052, 0, 0, 0, 0, Math.PI / 2)); f(new T.CylinderGeometry(.0085, .0065, .095, 14), "noir", poser(.107, 0, 0, 0, 0, Math.PI / 2)); }
  objet("Élastiques, trombones et loupe", DX + 1.2075, -2.15, .29, .26, .034, .33, .29);

  /* L'opinel, fermé, couché sur le flanc et tourné vers le visiteur : manche clair renflé qui se resserre avant le talon,
     virole fendue, et le dos de la lame qui dépasse sur toute la longueur, avec son coup d'ongle. Cotes d'un n° 8, en millimètres. */
  { const k = .001, m = poser(-.432, y + .0118, -2.075, .52, .16), X0 = -55;
    const R = new T.CatmullRomCurve3([[0, 9.7], [14, 9.9], [30, 11], [48, 11.6], [66, 10.9], [84, 9.3], [94, 9.2], [103, 10.7], [108, 11.4]].map(([a, b]) => V(a, b, 0))).getPoints(60).map(q => [q.x, q.y]);
    const profil = [[0, 0], ...R, [109.4, 10.6], [110, 9], [110.2, 0]], biais = (a, z) => a + z * .13 * Math.max(0, (a - 84) / 26);
    /* Le manche : le dessin du bois et la marque sont projetés du côté que l'on voit */
    const g = new T.LatheGeometry(profil.map(([a, b]) => new T.Vector2(b, a)), 40).toNonIndexed(); g.rotateZ(-Math.PI / 2); const q = g.attributes.position, u = g.attributes.uv;
    for (let i = 0; i < q.count; i++) { const a = q.getX(i), z = q.getZ(i); u.setXY(i, (a + 3) / 116, .5 - z / 26); q.setXYZ(i, (biais(a, z) + X0) * k, q.getY(i) * k, z * k); }
    const bois = new T.Mesh(g, crayon(new T.MeshLambertMaterial({ map: texture(manche()), emissive: 0x181818 }), "image", { net: .5, angle: 0, ech: [1.2, .27] })); bois.applyMatrix4(m); bois.castShadow = true; scene.add(bois);
    const encre = (pts, e = .55) => ajouter("encre", new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([a, z, h = 0]) => V((a + X0) * k, h * k, z * k)), false, "catmullrom", .2), pts.length * 3, e * k, 5), m);
    const bord = s => R.filter(([a]) => a > 13).map(([a, b]) => [biais(a, s * b), s * (b + .25)]); encre([...bord(-1), [biais(109.9, -10.9), -10.9], [biais(110.9, -8.6), -8.6], [biais(111, 0), 0], [biais(110.9, 8.6), 8.6], [biais(109.9, 10.9), 10.9], ...bord(1).reverse()], .65);
    encre(Array.from({ length: 33 }, (_, i) => { const t = i * Math.PI / 16, z = 10.9 * Math.cos(t); return [biais(109.6, z), z, 10.9 * Math.sin(t)]; }), .5);
    /* La lame : on n'en voit que le dos, qui file vers le talon */
    const dos = [[9, -14.6], [20, -16], [40, -16.4], [60, -15.6], [76, -13.9], [88, -12.4], [94, -11.8]], s = new T.Shape(); s.moveTo((8 + X0) * k, 0); s.lineTo((8 + X0) * k, 12 * k); s.splineThru(dos.map(([a, z]) => new T.Vector2((a + X0) * k, -z * k))); s.lineTo((94 + X0) * k, 0); s.closePath();
    const l = new T.ExtrudeGeometry(s, { depth: 1.7 * k, bevelEnabled: false }); l.translate(0, 0, -.85 * k); l.rotateX(-Math.PI / 2); ajouter("alu", l, m);
    encre([[8, -10, .9], [8.2, -13.6, .9], ...dos.map(([a, z]) => [a, z, .9]), [95.5, -9.6, .9]], .5); encre([[56, -14.1, 1], [62, -13.7, 1], [68, -13.1, 1]], .55);
    /* La virole, ouverte pour laisser passer la lame, et le rivet */
    const f = .2, tour = (r, a, h, mat) => { const c = new T.CylinderGeometry(r * k, r * k, h * k, 40, 1, mat !== "gris", Math.PI / 2 + f, 2 * Math.PI - 2 * f); c.rotateX(Math.PI / 2); c.rotateY(Math.PI / 2); c.translate((a + X0) * k, 0, 0); ajouter(mat, c, m); };
    tour(10.5, 7, 14, "alu"); for (const a of [.2, 11.4, 14]) { const c = new T.TorusGeometry(10.5 * k, .32 * k, 5, 40); c.rotateY(Math.PI / 2); c.translate((a + X0) * k, 0, 0); ajouter("encre", c, m); }
    encre([[0, 10.5], [14, 10.5]]); encre([[0, -10.5], [14, -10.5]]); { const c = new T.TorusGeometry(1.7 * k, .3 * k, 5, 20); c.rotateX(Math.PI / 2); c.translate((6.4 + X0) * k, 10.5 * k, 0); ajouter("encre", c, m); } }
  objet("L'opinel et le couteau suisse", -.515, -2.08, .3, .16, .03, .35, .235);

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

/* La béquille verte de Paul, d'après les photos de Thierry Loustau : tube vert vif, bague bleue, poignée grise, et le haut
   coudé avec son appui d'avant-bras ouvert devant. Elle est appuyée au mur de droite, entre la bibliothèque et le fauteuil.
   Le bout n'est pas visible sur les photos. */
/* Appuyée sur l'accoudoir droit du fauteuil de Thinh : le pied un peu écarté, le haut penché vers lui ; la poignée regarde devant */
export function poserBequille({ rond, ajouter, poser }, { x, z, a }) {
  const lieu = (dehors, devant, y = 0) => V(x - Math.cos(a) * dehors + Math.sin(a) * devant, y, z + Math.sin(a) * dehors + Math.cos(a) * devant);
  const G = .74, L = 1, pied = lieu(.475, -.02, .012), haut = lieu(.24, -.12), dx = haut.x - pied.x, dz = haut.z - pied.z; haut.y = pied.y + Math.sqrt(L * L - dx * dx - dz * dz);
  const m = new T.Matrix4().compose(pied, new T.Quaternion().setFromUnitVectors(V(0, 1, 0), haut.clone().sub(pied).normalize()).multiply(new T.Quaternion().setFromAxisAngle(V(0, 1, 0), a - Math.PI)), V(1, 1, 1)), r = (mat, a, b, h, y, e = .002, parent = m) => rond(mat, a, b, h, 0, y, 0, { parent, e });
  r("noir", .0145, .02, .05, .025); r("canne", .0115, .0115, G - .12, .045 + (G - .12) / 2, 0); r("etiquette", .0119, .0119, .026, G - .125, .0012);
  for (let i = 0; i < 6; i++) rond("noir", .0022, .0022, .001, 0, .14 + i * .03, -.0114, { parent: m, r: [Math.PI / 2, 0, 0], e: 0 });      // les trous de réglage
  r("gris", .0155, .0145, .1, G - .035); for (const y of [G - .09, G - .078]) r("gris", .0165, .0165, .005, y, .0012);
  /* La poignée, vers l'avant, avec son gros bout rond */
  const p = m.clone().multiply(poser(0, G, 0, Math.PI / 2)); rond("gris", .0165, .0165, .115, 0, -.05, 0, { parent: p, e: 0 }); rond("gris", .0205, .0205, .014, 0, -.112, 0, { parent: p, e: .002 }); ajouter("gris", new T.SphereGeometry(.0165, 18, 12), p.clone().multiply(poser(0, .006, 0)));
  /* Le haut, coudé vers l'arrière, et l'appui d'avant-bras */
  const h = m.clone().multiply(poser(0, G, 0, .27)); r("gris", .0105, .013, .2, .1, 0, h); const c = h.clone().multiply(poser(0, .205, -.034));
  for (const [R, b] of [[.0465, .043], [.0435, .04]]) ajouter("vert", new T.CylinderGeometry(R, b, .062, 30, 1, true, -2.35, 4.7), c.clone());
  for (const [R, y] of [[.045, .031], [.0415, -.031]]) { const t = new T.TorusGeometry(R, .0028, 6, 34, 4.7); t.rotateZ(Math.PI / 2 - 2.35); t.rotateX(Math.PI / 2); ajouter("noir", t, c.clone().multiply(poser(0, y, 0))); }
  return { nom: "La béquille verte", c: lieu(.357, -.07, .5).toArray(), t: [.26, 1, .24], l: .66, h: 1.14, a: Math.atan2(-Math.cos(a), Math.sin(a)) + .2, p: -.12 };
}

/* Les médailles, au mur à gauche de la fenêtre, dans un cadre de bois. Le fond de velours porte le dessin
   (img/decorations.webp : couronnes, feuillages, légendes) ; croix, médaillons et rubans sont en relief par-dessus. */
export function poserMedailles(scene, { boite, ajouter, poser }, charger) {
  /* k = un pixel du dessin en mètres ; RELIEF grossit l'épaisseur des pièces */
  const x = -3.2, y = 1.68, z = -3 + .03, k = .00034, W = 1500, H = 1720, pw = W * k, ph = H * k, RELIEF = 2.6, m0 = poser(x, y - ph / 2, z), m = m0.clone().multiply(new T.Matrix4().makeScale(1, 1, RELIEF));
  const B = (w, hh, d, X, Y, Z) => boite("noyer", w, hh, d, X, Y, Z, { parent: m0, e: .003 });
  B(pw + .05, ph + .05, .02, 0, ph / 2, -.014); for (const s of [-1, 1]) { B(.028, ph + .072, .05, s * (pw / 2 + .018), ph / 2, .004); B(pw + .064, .028, .05, 0, ph / 2 + s * (ph / 2 + .018), .004); }
  const carte = charger("assets/bureau/img/decorations.webp"), couleur = (o = {}) => crayon(new T.MeshLambertMaterial({ map: carte, emissiveMap: carte, emissive: 0x808080, side: T.DoubleSide, ...o }), "couleur", { ech: [1.5, 1.7] });
  /* Sous chaque pièce, son ombre portée sur le velours, à plat et décalée */
  const ombre = new T.MeshBasicMaterial({ color: 0x14151a, transparent: true, opacity: .42, depthFunc: T.LessDepth, side: T.DoubleSide });
  const pose = (g, mt, z0 = 0) => { const q = new T.Mesh(g, mt); q.applyMatrix4(m.clone().multiply(poser(0, 0, z0))); q.castShadow = true; scene.add(q); if (z0 || g.type !== "PlaneGeometry") { const o = new T.Mesh(g, ombre); o.applyMatrix4(m0.clone().multiply(new T.Matrix4().makeTranslation(.0045, -.006, .0012)).multiply(new T.Matrix4().makeScale(1, 1, 1e-6))); scene.add(o); } return q; }, px = (X, Y) => [(X - W / 2) * k, (H - Y) * k];
  const uvImage = g => { const q = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < q.count; i++) u.setXY(i, q.getX(i) / (W * k) + .5, q.getY(i) / (H * k)); return g; };
  pose(new T.PlaneGeometry(pw, ph).translate(0, ph / 2, 0), couleur({ emissive: 0xa8a8a8 }));
  const forme = pts => new T.Shape(pts.map(([X, Y]) => new T.Vector2(...px(X, Y))));
  /* Rubans : l'étoffe, un peu bombée */
  const bombe = (g, f) => { const q = g.attributes.position; for (let i = 0; i < q.count; i++) q.setZ(i, q.getZ(i) + f(q.getX(i) / k + W / 2, H - q.getY(i) / k)); g.computeVertexNormals(); return g; };
  const etoffe = pts => uvImage(new T.ExtrudeGeometry(forme(pts), { depth: .0022, bevelEnabled: true, bevelSize: .0004, bevelThickness: .0006, bevelSegments: 2 }));
  pose(etoffe([[254, 94], [577, 94], [577, 470], [440, 562], [392, 562], [254, 470]]), couleur(), .0025);
  pose(etoffe([[612, 162], [702, 95], [812, 95], [900, 212], [985, 390], [1036, 535], [972, 562], [840, 445], [715, 312]]), couleur(), .002); pose(etoffe([[1042, 545], [1028, 480], [1075, 360], [1150, 212], [1232, 95], [1336, 95], [1405, 142], [1405, 208], [1330, 310], [1205, 440], [1072, 562]]), couleur(), .0048);
  const uni = (c, e = 0x222222) => crayon(new T.MeshLambertMaterial({ map: carteUnie(), color: c, emissive: e }), "couleur", { ech: [1, 1] });
  const email = uni(0xf6f4ee, 0x7c7b76), or = uni(0xd9a93a, 0x6e4f12), argent = uni(0xb9bcc2, 0x5a5c60), vert = uni(0x2f8a4c, 0x174a28);
  /* Une croix à n branches doubles, bordée de métal, avec ses boules et son médaillon */
  const croix = (cx, cy, n, R, da, creux, r0, demi, metal, couronne, feuille) => {
    const [X, Y] = px(cx, cy), branche = (marge, ep, z0, mt) => { for (let i = 0; i < n; i++) { const t = i * 2 * Math.PI / n, f = (r, w) => { const A = t + w; return new T.Vector2(X + Math.sin(A) * r * k, Y + Math.cos(A) * r * k); }, s = new T.Shape([f(r0, demi / r0), f(R - marge * 1.9, da - marge / R * .9), f(creux - marge, 0), f(R - marge * 1.9, -da + marge / R * .9), f(r0, -demi / r0)]); pose(new T.ExtrudeGeometry(s, { depth: ep, bevelEnabled: true, bevelSize: .0008, bevelThickness: .0011, bevelSegments: 3 }), mt, z0); } };
    branche(0, .0022, .004, metal); branche(9, .0012, .0072, email);
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const A = i * 2 * Math.PI / n + s * da, g = new T.SphereGeometry(13 * k, 16, 12); g.translate(X + Math.sin(A) * R * k, Y + Math.cos(A) * R * k, .006); pose(g, metal); }
    const rm = r0 * 1.02 * k, d = new T.CylinderGeometry(rm, rm * 1.04, .004, 48); d.rotateX(Math.PI / 2); d.translate(X, Y, .0095); pose(d, or); const c = new T.CircleGeometry(rm * .98, 48); c.translate(X, Y, .0117); pose(uvImage(c), couleur({ emissive: 0xa8a8a8 })); const an = new T.TorusGeometry(rm * .99, .0009, 8, 48); an.translate(X, Y, .0115); pose(an, or);
    /* La couronne de la bélière */
    const [cX, cY] = px(couronne[0], couronne[1]); for (let i = 0; i < 22; i++) { const A = i * Math.PI / 11, g = new T.SphereGeometry(1, 10, 8); g.scale(6.5 * k, 15 * k, .0013); g.rotateZ(i % 2 ? .5 : -.5); g.translate(0, (couronne[2] + (i % 2 ? 6 : -6)) * k, 0); g.rotateZ(-A); g.translate(cX, cY, .0062); pose(g, feuille); }
    const an2 = new T.TorusGeometry(17 * k, .0011, 8, 26); an2.rotateY(.5); an2.translate(cX, cY + couronne[2] * k + .003, .007); pose(an2, metal);
  };
  croix(415, 898, 5, 203, .361, 161, 66, 26, argent, [418, 637, 58], vert); croix(1020, 925, 6, 293, .302, 230, 88, 32, or, [1020, 597, 52], or);
  return { nom: "Légion d'honneur et Mérite agricole", c: [x, y, z + .04], t: [pw + .16, ph + .16, .16], l: pw + .12, h: ph + .12, a: 0, p: 0 };
}
let unie; const carteUnie = () => unie ||= (() => { const [c, g] = toile(64, 64); g.fillStyle = "#fff"; g.fillRect(0, 0, 64, 64); return texture(c, true); })();

/* Le petit drapeau européen, debout sur sa tige et son socle plat, au fond du bureau */
export function poserDrapeau(scene, B, { rond, ajouter, poser }) {
  const x = .57, z = -2.8, H = .33, l = .186, h = l * 2 / 3, y = B.y;
  rond("noyer", .046, .05, .012, x, y + .006, z, { e: .002 }); rond("laiton", .01, .013, .012, x, y + .018, z, { e: .001 }); rond("laiton", .0032, .0032, H, x, y + H / 2, z, { e: 0 }); ajouter("laiton", new T.SphereGeometry(.0075, 16, 12), poser(x, y + H + .004, z));
  const [c, g] = toile(960, 640); g.fillStyle = "#0b3ea8"; g.fillRect(0, 0, 960, 640); g.fillStyle = "#ffcc00";
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, X = 480 + Math.sin(a) * 213, Y = 320 - Math.cos(a) * 213; g.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? 13.6 : 35.6, b = k * Math.PI / 5; g.lineTo(X + Math.sin(b) * r, Y - Math.cos(b) * r); } g.fill(); }
  /* L'étoffe ondule un peu et retombe vers son bord libre */
  const f = new T.PlaneGeometry(l, h, 40, 14), p = f.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / l + .5, v = p.getY(i) / h; p.setXYZ(i, u * l * .97, p.getY(i) - .02 * u * u, Math.sin(u * 7.2 + v * .7) * .0105 * Math.min(1, u * 2.5)); } f.computeVertexNormals();
  const m = new T.Mesh(f, crayon(new T.MeshLambertMaterial({ map: texture(c), side: T.DoubleSide, emissive: 0x1c2c55 }), "couleur", { ech: [1.5, 1] })); m.applyMatrix4(poser(x + .003, y + H - h / 2 - .008, z, 0, .12)); m.castShadow = true; scene.add(m);
  return { nom: "Le drapeau européen", c: [x + .075, y + .17, z], t: [.24, .35, .12], l: .42, h: .4, a: .1, p: -.14 };
}

/* Le Bouddha noir à la dorure usée, d'après celui de la famille, sur son petit meuble, dans l'angle entre le mur des mots et la porte.
   La statue est modelée à part (img/bouddha.bin) ; elle arrive un peu après le reste. */
export const BOUDDHA = { x: -3.555, z: 3.155, a: 2.356, h: .7, k: .74 };
export function poserBouddha(scene, { boite, rond, poser }, pret) {
  const { x, z, a, h, k } = BOUDDHA, m = poser(x, 0, z, 0, a), b = (mat, l, H, p, X, Y, Z, e = .004) => boite(mat, l, H, p, X, Y, Z, { parent: m, e });
  b("noyer", .66, .035, .5, 0, h - .0175, 0); b("noyer", .6, .15, .44, 0, h - .11, 0); b("chene", .52, .1, .015, 0, h - .11, .223); rond("laiton", .011, .011, .02, 0, h - .11, .24, { r: [Math.PI / 2, 0, 0], parent: m, e: .0015 });
  for (const X of [-1, 1]) for (const Z of [-1, 1]) b("noyer", .045, h - .18, .045, X * .275, (h - .18) / 2, Z * .195); b("noyer", .58, .022, .42, 0, .17, 0);
  fetch("assets/bureau/img/bouddha.bin?v=3").then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(d => {
    const [n, t] = new Uint32Array(d, 0, 2), g = new T.BufferGeometry(); let o = 8; const lire = (Type, q) => { const v = new Type(d, o, q); o += v.byteLength; return v; };
    g.setAttribute("position", new T.BufferAttribute(Float32Array.from(lire(Int16Array, n * 3), v => v / 25000), 3)); g.setIndex(new T.BufferAttribute(lire(Uint16Array, t * 3), 1)); g.setAttribute("normal", new T.BufferAttribute(lire(Int8Array, n * 3), 3, true));
    const or = lire(Uint8Array, n), creux = lire(Uint8Array, n), c = new Float32Array(n * 3); for (let i = 0; i < n; i++) { c[i * 3] = or[i] / 255; c[i * 3 + 1] = creux[i] / 255; } g.setAttribute("color", new T.BufferAttribute(c, 3));
    const s = new T.Mesh(g, crayon(new T.MeshBasicMaterial({ vertexColors: true }), "laque")); s.applyMatrix4(poser(x, h, z, 0, a)); s.scale.setScalar(k); s.castShadow = true; scene.add(s); pret();
  }).catch(e => console.warn("Bouddha", e));
  return { nom: "Le Bouddha", c: [x, h + .37, z], t: [.66, .86, .6], l: .9, h: .98, a, p: -.1 };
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
