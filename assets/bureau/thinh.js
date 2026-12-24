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
const CHEVEUX = [[0.02741,0.78752,-0.24733],[0.17643,0.18609,0.16687]];
/* Ses lunettes, relevées sur son portrait : deux cercles, le pont, puis les deux branches jusque derrière les oreilles */
const LUNETTES = [[[0.0949,0.8455,-0.0498],[0.0946,0.849,-0.0497],[0.0936,0.8524,-0.0498],[0.0919,0.8555,-0.0499],[0.0897,0.8582,-0.0502],[0.0871,0.8604,-0.0507],[0.0841,0.862,-0.0512],[0.0808,0.863,-0.0518],[0.0774,0.8633,-0.0526],[0.074,0.863,-0.0534],[0.0708,0.8619,-0.0542],[0.0678,0.8602,-0.0551],[0.0652,0.858,-0.0558],[0.063,0.8552,-0.0565],[0.0614,0.8521,-0.0571],[0.0605,0.8488,-0.0575],[0.0602,0.8453,-0.0577],[0.0605,0.8418,-0.0577],[0.0615,0.8384,-0.0575],[0.0631,0.8354,-0.0572],[0.0653,0.8327,-0.0566],[0.0679,0.8305,-0.056],[0.0709,0.8289,-0.0553],[0.0742,0.8279,-0.0545],[0.0775,0.8276,-0.0537],[0.0809,0.8279,-0.053],[0.0842,0.829,-0.0523],[0.0872,0.8306,-0.0516],[0.0898,0.8329,-0.051],[0.092,0.8356,-0.0506],[0.0936,0.8387,-0.0502],[0.0946,0.842,-0.0499]],[[0.142,0.8453,-0.0461],[0.1417,0.8488,-0.046],[0.1406,0.8521,-0.0459],[0.139,0.8552,-0.0458],[0.1367,0.858,-0.0457],[0.134,0.8602,-0.0457],[0.1309,0.8619,-0.0458],[0.1276,0.863,-0.0458],[0.1241,0.8633,-0.046],[0.1206,0.863,-0.0462],[0.1173,0.862,-0.0465],[0.1142,0.8604,-0.0468],[0.1116,0.8582,-0.0472],[0.1094,0.8555,-0.0475],[0.1078,0.8524,-0.0478],[0.1068,0.849,-0.048],[0.1065,0.8455,-0.0481],[0.1068,0.842,-0.0482],[0.1078,0.8387,-0.0482],[0.1095,0.8356,-0.0481],[0.1117,0.8329,-0.048],[0.1144,0.8307,-0.0478],[0.1174,0.829,-0.0476],[0.1208,0.8279,-0.0474],[0.1243,0.8276,-0.0471],[0.1277,0.8279,-0.047],[0.1311,0.8289,-0.0468],[0.1341,0.8305,-0.0467],[0.1368,0.8327,-0.0466],[0.1391,0.8354,-0.0464],[0.1407,0.8385,-0.0463],[0.1417,0.8418,-0.0462]],[[0.0942,0.8505,-0.0497],[0.0976,0.854,-0.0477],[0.1004,0.8551,-0.047],[0.1033,0.854,-0.0469],[0.1071,0.8505,-0.0479]],[[0.0607,0.8497,-0.0574],[0.0564,0.8501,-0.0583],[0.0524,0.8502,-0.0613],[0.053,0.8492,-0.0652],[0.0466,0.8507,-0.0825],[0.0408,0.8521,-0.0997],[0.0382,0.8536,-0.1165],[0.036,0.8551,-0.1333],[0.034,0.8566,-0.15],[0.0409,0.8581,-0.1654],[0.0476,0.8532,-0.1742],[0.051,0.8433,-0.1797]],[[0.1415,0.8498,-0.046],[0.1458,0.8501,-0.0457],[0.1505,0.8502,-0.0475],[0.151,0.8492,-0.0514],[0.1605,0.8507,-0.0665],[0.1696,0.8522,-0.0816],[0.1762,0.8537,-0.0971],[0.1826,0.8552,-0.1127],[0.1886,0.8567,-0.1283],[0.1918,0.8582,-0.1442],[0.1918,0.8534,-0.154],[0.19,0.8434,-0.1602]]];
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
  return { nom: "Paul Trân Van Thinh", c: [x, .72, z], t: [.8, 1.25, .8], l: 1.3, h: 1.5, a: a + .3, p: -.2, voile,
    /* De près : le buste, et la vue tourne doucement autour de lui (angles de part et d'autre de la face, en radians) */
    tour: { c: [tete.x + .05, 1.04, tete.z], l: .82, h: .86, a: a - .14, p: -.13, bras: 1.05 } };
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
        o.xyz += c / max(length(c), 1e-6) * trait.x * (trait.z > .7 ? .00045 : .00036) * (1.05 - trait.y * .85); gl_Position = projectionMatrix * o; }`,
    fragmentShader: `uniform float voile; varying vec2 vT;
      void main() { gl_FragColor = vec4(vec3(vT.y * vT.y), (1. - smoothstep(.55, 1., vT.x) * .75) * (vT.y > .7 ? .85 : .7) * (1. - voile));
        #include <colorspace_fragment>
      }` }));
  m.renderOrder = 5; m.raycast = () => {}; groupe.add(m);
}
