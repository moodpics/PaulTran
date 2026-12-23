/* Paul Trân Van Thinh dans son fauteuil. Deux volumes (le visage, puis le corps et le fauteuil) qui portent les traits mêmes
   des dessins au crayon : chaque sommet connaît sa place dans le portrait et dans le dessin du corps (pu), et la part qu'il en reçoit (part). */
import * as T from "./three.module.min.js";
import { crayon } from "./crayon.js";
const I = "assets/bureau/img/", V = "?v=7";
/* Près du mur des mots, le tapis libre devant lui, tourné vers l'étagère */
export const THINH = { x: -2.75, z: .35, a: Math.PI / 2 + .12, k: .67 };
/* L'angle d'où chaque dessin voit la tête, par rapport au fauteuil */
const FACE = -.21, TROIS_QUARTS = .4;
/* Les quatre coins des deux cartes de cheveux dressés, une par dessin */
const MECHES = [[[0.0311, 0.97634, -0.19125], [0.22948, 0.95156, -0.14572], [0.01326, 0.84371, -0.18571], [0.21164, 0.81893, -0.14018]], [[-0.01394, 0.9788, -0.1133], [0.22398, 0.97639, -0.2341], [0.00508, 0.80062, -0.07227], [0.24301, 0.79821, -0.19307]]];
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
      const m = new T.Mesh(g, crayon(new T.MeshLambertMaterial({ map: image(`thinh-${nom}.webp`), side: T.DoubleSide }), "portrait", { net: .55, dessins: nom === "visage" ? [dessins[0], dessins[1], { value: 0 }, dessins[3], voile] : dessins, tour: nom === "visage" ? brut("thinh-visage.webp") : null })); m.castShadow = true; m.onBeforeRender = (r, s, cam) => { cote(cam); const v = angle(cam); dessins[3].value = T.MathUtils.smoothstep(Math.max(FACE - v, v - FACE - .72), 0, .3); }; g0.add(m);
    }
    MECHES.forEach((coins, i) => {
      const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(coins.flat().map(v => v * 2), 3)); g.setAttribute("uv", new T.Float32BufferAttribute([0, 0, 1, 0, 0, 1, 1, 1], 2)); g.setIndex([0, 2, 1, 1, 2, 3]);
      const c = new T.Mesh(g, new T.MeshBasicMaterial({ map: image(i ? "thinh-meche-2.webp" : "thinh-meche.webp"), transparent: true, depthWrite: false, side: T.DoubleSide })); c.renderOrder = 5; g0.add(c);
      c.onBeforeRender = (r, s, cam) => { const v = cote(cam), e = Math.abs(tour(angle(cam) - (i ? TROIS_QUARTS : FACE))); c.material.opacity = (i ? v : 1 - v) * (1 - T.MathUtils.smoothstep(e, .55, .95)) * (1 - voile.value); };
    }); pret();
  }).catch(e => console.warn("Thinh", e));
  return { nom: "Paul Trân Van Thinh", c: [x, .72, z], t: [.8, 1.25, .8], l: 1.3, h: 1.5, a: a + .3, p: -.2, voile };
}
