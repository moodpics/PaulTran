/* Paul Trân Van Thinh dans son fauteuil. Deux volumes (le visage, puis le corps et le fauteuil) qui portent les traits mêmes
   des dessins au crayon : chaque sommet connaît sa place dans le portrait et dans le dessin du corps (pu), et la part qu'il en reçoit (part). */
import * as T from "./three.module.min.js";
import { crayon } from "./crayon.js";
const I = "assets/bureau/img/", V = "?v=9";
/* Près du mur des mots, le tapis libre devant lui, tourné vers l'étagère */
export const THINH = { x: -2.75, z: .35, a: Math.PI / 2 + .12, k: .67 };
/* L'angle d'où chaque dessin voit la tête, par rapport au fauteuil */
const FACE = -.14, TROIS_QUARTS = .4;
/* La boîte qui contient ses cheveux (coin, étendue) ; les mèches sont dans thinh-cheveux.bin */
const CHEVEUX = [[0.03461,0.78837,-0.23433],[0.15719,0.17467,0.15353]];
/* Ses lunettes, relevées sur son portrait : deux cercles, le pont, puis les deux branches jusque derrière les oreilles */
const LUNETTES = [[[0.0942,0.846,-0.0445],[0.0938,0.8495,-0.0444],[0.0928,0.8528,-0.0445],[0.0912,0.8559,-0.0446],[0.089,0.8586,-0.0449],[0.0863,0.8608,-0.0454],[0.0833,0.8625,-0.0459],[0.08,0.8635,-0.0466],[0.0766,0.8638,-0.0473],[0.0733,0.8634,-0.0481],[0.07,0.8624,-0.0489],[0.067,0.8607,-0.0498],[0.0644,0.8584,-0.0505],[0.0623,0.8557,-0.0512],[0.0607,0.8526,-0.0518],[0.0597,0.8492,-0.0522],[0.0594,0.8457,-0.0524],[0.0598,0.8423,-0.0524],[0.0608,0.8389,-0.0522],[0.0624,0.8358,-0.0519],[0.0645,0.8332,-0.0513],[0.0672,0.831,-0.0507],[0.0702,0.8294,-0.05],[0.0734,0.8284,-0.0492],[0.0768,0.828,-0.0484],[0.0802,0.8284,-0.0477],[0.0835,0.8295,-0.047],[0.0865,0.8311,-0.0463],[0.0891,0.8334,-0.0458],[0.0913,0.8361,-0.0453],[0.0929,0.8392,-0.0449],[0.0939,0.8425,-0.0446]],[[0.1413,0.8457,-0.0408],[0.1409,0.8492,-0.0407],[0.1399,0.8526,-0.0406],[0.1382,0.8557,-0.0405],[0.136,0.8584,-0.0405],[0.1333,0.8607,-0.0404],[0.1302,0.8624,-0.0405],[0.1268,0.8634,-0.0406],[0.1233,0.8638,-0.0407],[0.1199,0.8635,-0.0409],[0.1166,0.8625,-0.0412],[0.1135,0.8608,-0.0415],[0.1108,0.8586,-0.0419],[0.1086,0.8559,-0.0422],[0.107,0.8528,-0.0425],[0.106,0.8495,-0.0427],[0.1057,0.846,-0.0428],[0.1061,0.8425,-0.0429],[0.1071,0.8392,-0.0429],[0.1087,0.8361,-0.0428],[0.1109,0.8334,-0.0427],[0.1136,0.8311,-0.0425],[0.1167,0.8295,-0.0423],[0.12,0.8284,-0.0421],[0.1235,0.828,-0.0419],[0.127,0.8284,-0.0417],[0.1303,0.8294,-0.0415],[0.1334,0.831,-0.0414],[0.1361,0.8332,-0.0413],[0.1383,0.8358,-0.0412],[0.14,0.8389,-0.0411],[0.141,0.8423,-0.041]],[[0.0935,0.851,-0.0444],[0.0968,0.8545,-0.0424],[0.0997,0.8555,-0.0422],[0.1026,0.8545,-0.0416],[0.1064,0.851,-0.0426]],[[0.0599,0.8502,-0.0521],[0.0561,0.8501,-0.054],[0.0536,0.8497,-0.0584],[0.0468,0.8497,-0.0755],[0.0415,0.8497,-0.0925],[0.0384,0.8497,-0.1091],[0.0376,0.8497,-0.1254],[0.0388,0.8497,-0.1415],[0.0436,0.8496,-0.157],[0.0463,0.8448,-0.1664],[0.0497,0.8348,-0.1718]],[[0.1407,0.8502,-0.0407],[0.1449,0.8501,-0.0415],[0.1458,0.8498,-0.0454],[0.1538,0.8497,-0.0605],[0.1616,0.8497,-0.0756],[0.1693,0.8497,-0.0907],[0.1767,0.8497,-0.1059],[0.184,0.8497,-0.1211],[0.1909,0.8496,-0.1363],[0.1909,0.8448,-0.146],[0.1891,0.8348,-0.1522]]];
export function poserThinh(scene, { poser }, charger, pret) {
  const { x, z, a, k } = THINH, g0 = new T.Group(); g0.applyMatrix4(poser(x, 0, z, 0, a)); g0.scale.setScalar(k); scene.add(g0);
  const image = n => { const t = charger(I + n + V); t.flipY = false; t.anisotropy = 8; return t; }, brut = n => { const t = image(n); t.colorSpace = T.NoColorSpace; return t; };
  const dessins = [brut("thinh-visage-dessin.webp"), brut("thinh-corps-dessin.webp"), { value: 0 }, { value: 0 }, { value: 0 }], voile = dessins[4];
  /* Le visage ne porte que son portrait, puis ses profils dessinés quand on passe sur le côté : jamais deux dessins à la fois.
     Pour la veste et le col, le portrait mène de face, le dessin assis de trois quarts */
  const tete = new T.Vector3(.111, 1.2, -.252).applyAxisAngle(new T.Vector3(0, 1, 0), a).add(new T.Vector3(x, 0, z)), tour = v => Math.atan2(Math.sin(v), Math.cos(v));
  const angle = cam => tour(Math.atan2(cam.position.x - tete.x, cam.position.z - tete.z) - a), cote = cam => dessins[2].value = T.MathUtils.smoothstep((angle(cam) - FACE) / (TROIS_QUARTS - FACE), .4, .58);
  Promise.all(["thinh.bin", "thinh-cheveux.bin"].map(n => fetch(I + n + V).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)))).then(([d, meches]) => {
    let o = 0; const lire = (Type, q) => { const v = new Type(d, o, q); o += Math.ceil(v.byteLength / 4) * 4; return v; };
    for (const nom of ["visage", "corps"]) {
      const [n, t] = lire(Uint32Array, 2), g = new T.BufferGeometry(), at = (c, v, s, norme) => g.setAttribute(c, new T.BufferAttribute(v, s, norme));
      at("position", Float32Array.from(lire(Int16Array, n * 3), v => v / 15000), 3); at("uv", lire(Uint16Array, n * 2), 2, true); at("normal", lire(Int8Array, n * 4), 4, true); at("pu", lire(Uint16Array, n * 4), 4, true); at("part", lire(Uint8Array, n * 4), 4, true);
      g.setIndex(new T.BufferAttribute(lire(n > 65535 ? Uint32Array : Uint16Array, t * 3), 1));
      const m = new T.Mesh(g, crayon(new T.MeshLambertMaterial({ map: image(`thinh-${nom}.webp`), side: T.DoubleSide }), "portrait", { net: .55, dessins: nom === "visage" ? [dessins[0], dessins[1], { value: 0 }, dessins[3], voile] : dessins, tour: nom === "visage" ? brut("thinh-visage.webp") : null })); m.castShadow = true; m.onBeforeRender = (r, s, cam) => { cote(cam); if (g0.userData.lunettes) g0.userData.lunettes.visible = voile.value < .4; const v = angle(cam); dessins[3].value = T.MathUtils.smoothstep(Math.max(FACE - v, v - FACE - .72), 0, .3); }; g0.add(m);
    }
    const lunettes = g0.userData.lunettes = new T.Group(); g0.add(lunettes);
    for (const [i, points] of LUNETTES.entries()) {
      const cercle = i < 2, c = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p).multiplyScalar(2)), cercle, "centripetal"), l = new T.Mesh(new T.TubeGeometry(c, cercle ? 72 : 40, cercle ? .0014 : i === 2 ? .0015 : .0023, 7, cercle), crayon(new T.MeshBasicMaterial(), "trait"));
      lunettes.add(l);
    }
    cheveux(meches, voile, g0); pret();
  }).catch(e => console.warn("Thinh", e));
  return { nom: "Paul Trân Van Thinh", c: [x, .72, z], t: [.8, 1.25, .8], l: 1.3, h: 1.5, a: a + .3, p: -.2, voile };
}

// Cheveux : cinq points par mèche (x, y, z, gris), en rubans toujours tournés vers l'œil.
function cheveux(octets, voile, groupe) {
  const q = new Uint16Array(octets), n = q.length / 20, [coin, etendue] = CHEVEUX, p = [], sens = [], trait = [], faces = [];
  const lire = (m, i) => [0, 1, 2].map(k => 2 * (coin[k] + q[(m * 5 + i) * 4 + k] / 65535 * etendue[k]));
  for (let m = 0; m < n; m++) for (let i = 0; i < 5; i++) {
    const a = lire(m, Math.max(i - 1, 0)), b = lire(m, Math.min(i + 1, 4)), c = lire(m, i), s = (m * 5 + i) * 2;
    for (const bord of [-1, 1]) { p.push(...c); sens.push(b[0] - a[0], b[1] - a[1], b[2] - a[2]); trait.push(bord, i / 4, q[m * 20 + 3] / 65535); }
    if (i < 4) faces.push(s, s + 1, s + 2, s + 2, s + 1, s + 3);
  }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("sens", new T.Float32BufferAttribute(sens, 3)); g.setAttribute("trait", new T.Float32BufferAttribute(trait, 3)); g.setIndex(faces);
  const m = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { voile }, transparent: true, side: T.DoubleSide,
    vertexShader: `attribute vec3 sens, trait; varying vec2 vT;
      void main() { vec4 o = modelViewMatrix * vec4(position, 1.); vec3 d = (modelViewMatrix * vec4(sens, 0.)).xyz, c = cross(d, o.xyz); vT = trait.yz;
        o.xyz += c / max(length(c), 1e-6) * trait.x * (trait.z > .7 ? .00058 : .00042) * (1.05 - trait.y * .85); gl_Position = projectionMatrix * o; }`,
    fragmentShader: `uniform float voile; varying vec2 vT;
      void main() { gl_FragColor = vec4(vec3(vT.y * vT.y), (1. - smoothstep(.55, 1., vT.x) * .75) * (vT.y > .7 ? .85 : .7) * (1. - voile));
        #include <colorspace_fragment>
      }` }));
  m.renderOrder = 5; m.raycast = () => {}; groupe.add(m);
}
