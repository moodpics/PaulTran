/* Paul Trân Van Thinh dans son fauteuil. Deux volumes (le visage, puis le corps et le fauteuil) qui portent les traits mêmes
   des dessins au crayon : chaque sommet connaît sa place dans le portrait et dans le dessin du corps (pu), et la part qu'il en reçoit (part). */
import * as T from "./three.module.min.js";
import { crayon } from "./crayon.js";
const I = "assets/bureau/img/", V = "?v=8";
/* Près du mur des mots, le tapis libre devant lui, tourné vers l'étagère */
export const THINH = { x: -2.75, z: .35, a: Math.PI / 2 + .12, k: .67 };
/* L'angle d'où chaque dessin voit la tête, par rapport au fauteuil */
const FACE = -.21, TROIS_QUARTS = .4;
/* Les quatre coins des deux cartes de cheveux dressés, une par dessin */
const MECHES = [[[0.0311, 0.97634, -0.19125], [0.22948, 0.95156, -0.14572], [0.01326, 0.84371, -0.18571], [0.21164, 0.81893, -0.14018]], [[-0.01394, 0.9788, -0.1133], [0.22398, 0.97639, -0.2341], [0.00508, 0.80062, -0.07227], [0.24301, 0.79821, -0.19307]]];
/* Ses lunettes, relevées sur son portrait : deux cercles, le pont, puis les deux branches jusque derrière les oreilles */
const LUNETTES = [[[0.1007,0.8534,-0.0647],[0.0997,0.8498,-0.0641],[0.0979,0.8464,-0.0636],[0.0954,0.8434,-0.0632],[0.0923,0.8409,-0.063],[0.0887,0.8389,-0.0629],[0.0847,0.8376,-0.0629],[0.0806,0.8371,-0.0631],[0.0764,0.8372,-0.0635],[0.0723,0.8381,-0.064],[0.0685,0.8397,-0.0646],[0.0651,0.8419,-0.0652],[0.0623,0.8446,-0.066],[0.0602,0.8478,-0.0668],[0.0587,0.8513,-0.0676],[0.0581,0.855,-0.0683],[0.0583,0.8587,-0.069],[0.0593,0.8623,-0.0696],[0.0611,0.8657,-0.0701],[0.0635,0.8687,-0.0705],[0.0666,0.8712,-0.0708],[0.0702,0.8732,-0.0709],[0.0742,0.8745,-0.0708],[0.0783,0.875,-0.0706],[0.0825,0.8749,-0.0703],[0.0866,0.874,-0.0698],[0.0904,0.8725,-0.0692],[0.0938,0.8703,-0.0685],[0.0966,0.8675,-0.0678],[0.0988,0.8643,-0.067],[0.1002,0.8608,-0.0662],[0.1009,0.8571,-0.0654]],[[0.1617,0.8498,-0.0594],[0.1607,0.8462,-0.0587],[0.159,0.8427,-0.0582],[0.1566,0.8397,-0.0578],[0.1537,0.8371,-0.0575],[0.1503,0.8352,-0.0574],[0.1466,0.8339,-0.0574],[0.1428,0.8332,-0.0576],[0.1389,0.8334,-0.0579],[0.1351,0.8342,-0.0584],[0.1316,0.8357,-0.059],[0.1285,0.8379,-0.0596],[0.1259,0.8406,-0.0603],[0.124,0.8438,-0.0611],[0.1227,0.8473,-0.0619],[0.1222,0.851,-0.0626],[0.1224,0.8547,-0.0633],[0.1234,0.8583,-0.0639],[0.1251,0.8617,-0.0645],[0.1275,0.8648,-0.0649],[0.1304,0.8673,-0.0651],[0.1338,0.8693,-0.0653],[0.1375,0.8707,-0.0652],[0.1413,0.8713,-0.0651],[0.1452,0.8712,-0.0647],[0.149,0.8703,-0.0643],[0.1525,0.8688,-0.0637],[0.1556,0.8666,-0.0631],[0.1582,0.8639,-0.0623],[0.1602,0.8607,-0.0616],[0.1615,0.8572,-0.0608],[0.162,0.8535,-0.0601]],[[0.1011,0.8581,-0.0656],[0.1049,0.8621,-0.0633],[0.1129,0.8634,-0.0606],[0.1199,0.861,-0.0619],[0.1233,0.8576,-0.0638]],[[0.0591,0.8612,-0.0694],[0.0565,0.8609,-0.0724],[0.0496,0.8589,-0.0867],[0.0463,0.8568,-0.1001],[0.0445,0.8546,-0.1134],[0.0439,0.8523,-0.1266],[0.0439,0.85,-0.1397],[0.0444,0.8476,-0.1528],[0.045,0.8452,-0.1658],[0.0475,0.8363,-0.1763],[0.0489,0.8166,-0.1815]],[[0.1624,0.8528,-0.0599],[0.1654,0.8521,-0.0623],[0.1735,0.8499,-0.0754],[0.1785,0.848,-0.0877],[0.1822,0.8463,-0.1001],[0.1852,0.8446,-0.1125],[0.1876,0.8429,-0.125],[0.1897,0.8412,-0.1376],[0.1917,0.8396,-0.1501],[0.1899,0.831,-0.161],[0.1868,0.8115,-0.1665]]];
export function poserThinh(scene, { poser }, charger, pret) {
  const { x, z, a, k } = THINH, g0 = new T.Group(); g0.applyMatrix4(poser(x, 0, z, 0, a)); g0.scale.setScalar(k); scene.add(g0);
  const image = n => { const t = charger(I + n + V); t.flipY = false; t.anisotropy = 8; return t; }, brut = n => { const t = image(n); t.colorSpace = T.NoColorSpace; return t; };
  const dessins = [brut("thinh-visage-dessin.webp"), brut("thinh-corps-dessin.webp"), { value: 0 }, { value: 0 }, { value: 0 }], voile = dessins[4];
  /* Le visage ne porte que son portrait, puis ses profils dessinés quand on passe sur le côté : jamais deux dessins à la fois.
     Pour la veste et le col, le portrait mène de face, le dessin assis de trois quarts */
  const tete = new T.Vector3(.111, 1.2, -.252).applyAxisAngle(new T.Vector3(0, 1, 0), a).add(new T.Vector3(x, 0, z)), tour = v => Math.atan2(Math.sin(v), Math.cos(v));
  const angle = cam => tour(Math.atan2(cam.position.x - tete.x, cam.position.z - tete.z) - a), cote = cam => dessins[2].value = T.MathUtils.smoothstep((angle(cam) - FACE) / (TROIS_QUARTS - FACE), .4, .58);
  fetch(I + "thinh.bin" + V).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)).then(d => {
    let o = 0; const lire = (Type, q) => { const v = new Type(d, o, q); o += Math.ceil(v.byteLength / 4) * 4; return v; };
    for (const nom of ["visage", "corps"]) {
      const [n, t] = lire(Uint32Array, 2), g = new T.BufferGeometry(), at = (c, v, s, norme) => g.setAttribute(c, new T.BufferAttribute(v, s, norme));
      at("position", Float32Array.from(lire(Int16Array, n * 3), v => v / 15000), 3); at("uv", lire(Uint16Array, n * 2), 2, true); at("normal", lire(Int8Array, n * 4), 4, true); at("pu", lire(Uint16Array, n * 4), 4, true); at("part", lire(Uint8Array, n * 4), 4, true);
      g.setIndex(new T.BufferAttribute(lire(n > 65535 ? Uint32Array : Uint16Array, t * 3), 1));
      const m = new T.Mesh(g, crayon(new T.MeshLambertMaterial({ map: image(`thinh-${nom}.webp`), side: T.DoubleSide }), "portrait", { net: .55, dessins: nom === "visage" ? [dessins[0], dessins[1], { value: 0 }, dessins[3], voile] : dessins, tour: nom === "visage" ? brut("thinh-visage.webp") : null })); m.castShadow = true; m.onBeforeRender = (r, s, cam) => { cote(cam); if (g0.userData.lunettes) g0.userData.lunettes.visible = voile.value < .4; const v = angle(cam); dessins[3].value = T.MathUtils.smoothstep(Math.max(FACE - v, v - FACE - .72), 0, .3); }; g0.add(m);
    }
    const lunettes = g0.userData.lunettes = new T.Group(); g0.add(lunettes);
    for (const [i, points] of LUNETTES.entries()) {
      const cercle = i < 2, c = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p).multiplyScalar(2)), cercle, "centripetal"), l = new T.Mesh(new T.TubeGeometry(c, cercle ? 72 : 40, cercle ? .0011 : i === 2 ? .0013 : .0018, 7, cercle), crayon(new T.MeshBasicMaterial(), "trait"));
      lunettes.add(l);
    }
    MECHES.forEach((coins, i) => {
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(coins.flat().map(v => v * 2), 3)); g.setAttribute("uv", new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2)); g.setIndex([0, 2, 1, 1, 2, 3]);
      const c = new T.Mesh(g, new T.MeshBasicMaterial({ map: image(i ? "thinh-meche-2.webp" : "thinh-meche.webp"), transparent: true, depthWrite: false, side: T.DoubleSide })); c.renderOrder = 5; g0.add(c);
      c.onBeforeRender = (r, s, cam) => { const v = cote(cam), e = Math.abs(tour(angle(cam) - (i ? TROIS_QUARTS : FACE))); c.material.opacity = (i ? v : 1 - v) * (1 - T.MathUtils.smoothstep(e, .55, .95)) * (1 - voile.value); };
    }); pret();
  }).catch(e => console.warn("Thinh", e));
  return { nom: "Paul Trân Van Thinh", c: [x, .72, z], t: [.8, 1.25, .8], l: 1.3, h: 1.5, a: a + .3, p: -.2, voile };
}
