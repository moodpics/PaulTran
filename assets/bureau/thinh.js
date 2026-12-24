/* Paul Trân Van Thinh dans son fauteuil. Deux volumes (le visage, puis le corps et le fauteuil) qui portent les traits mêmes
   des dessins au crayon : chaque sommet connaît sa place dans le portrait et dans le dessin du corps (pu), et la part qu'il en reçoit (part). */
import * as T from "./three.module.min.js";
import { crayon } from "./crayon.js";
const I = "assets/bureau/img/", V = "?v=10";
/* Près du mur des mots, le tapis libre devant lui, tourné vers l'étagère */
export const THINH = { x: -2.75, z: .35, a: Math.PI / 2 + .12, k: .67 };
/* L'angle d'où chaque dessin voit la tête, par rapport au fauteuil */
const FACE = -.14, TROIS_QUARTS = .4;
/* Sa tête a deux états, l'un d'après son portrait (de face), l'autre d'après ses photos de profil. Le volume, les traits, les cheveux
   et les lunettes glissent de l'un à l'autre selon le côté d'où on le regarde : tout de face jusqu'à DE_FACE, tout de profil dès DE_COTE. */
const DE_FACE = .46, DE_COTE = .87;
/* La boîte qui contient ses cheveux (coin, étendue), de profil puis de face ; les mèches sont dans thinh-cheveux.bin et thinh-face.bin */
const CHEVEUX = [[0.02741,0.78752,-0.24733],[0.17643,0.18609,0.16687]], CHEVEUX_FACE = [[0.03461,0.78837,-0.23433],[0.15719,0.17467,0.15353]];
/* Ses lunettes, de profil puis de face : deux cercles, le pont, puis les deux branches jusque derrière les oreilles */
const LUNETTES = [[[0.0949,0.8455,-0.0498],[0.0946,0.849,-0.0497],[0.0936,0.8524,-0.0498],[0.0919,0.8555,-0.0499],[0.0897,0.8582,-0.0502],[0.0871,0.8604,-0.0507],[0.0841,0.862,-0.0512],[0.0808,0.863,-0.0518],[0.0774,0.8633,-0.0526],[0.074,0.863,-0.0534],[0.0708,0.8619,-0.0542],[0.0678,0.8602,-0.0551],[0.0652,0.858,-0.0558],[0.063,0.8552,-0.0565],[0.0614,0.8521,-0.0571],[0.0605,0.8488,-0.0575],[0.0602,0.8453,-0.0577],[0.0605,0.8418,-0.0577],[0.0615,0.8384,-0.0575],[0.0631,0.8354,-0.0572],[0.0653,0.8327,-0.0566],[0.0679,0.8305,-0.056],[0.0709,0.8289,-0.0553],[0.0742,0.8279,-0.0545],[0.0775,0.8276,-0.0537],[0.0809,0.8279,-0.053],[0.0842,0.829,-0.0523],[0.0872,0.8306,-0.0516],[0.0898,0.8329,-0.051],[0.092,0.8356,-0.0506],[0.0936,0.8387,-0.0502],[0.0946,0.842,-0.0499]],[[0.142,0.8453,-0.0461],[0.1417,0.8488,-0.046],[0.1406,0.8521,-0.0459],[0.139,0.8552,-0.0458],[0.1367,0.858,-0.0457],[0.134,0.8602,-0.0457],[0.1309,0.8619,-0.0458],[0.1276,0.863,-0.0458],[0.1241,0.8633,-0.046],[0.1206,0.863,-0.0462],[0.1173,0.862,-0.0465],[0.1142,0.8604,-0.0468],[0.1116,0.8582,-0.0472],[0.1094,0.8555,-0.0475],[0.1078,0.8524,-0.0478],[0.1068,0.849,-0.048],[0.1065,0.8455,-0.0481],[0.1068,0.842,-0.0482],[0.1078,0.8387,-0.0482],[0.1095,0.8356,-0.0481],[0.1117,0.8329,-0.048],[0.1144,0.8307,-0.0478],[0.1174,0.829,-0.0476],[0.1208,0.8279,-0.0474],[0.1243,0.8276,-0.0471],[0.1277,0.8279,-0.047],[0.1311,0.8289,-0.0468],[0.1341,0.8305,-0.0467],[0.1368,0.8327,-0.0466],[0.1391,0.8354,-0.0464],[0.1407,0.8385,-0.0463],[0.1417,0.8418,-0.0462]],[[0.0942,0.8505,-0.0497],[0.0976,0.854,-0.0477],[0.1004,0.8551,-0.047],[0.1033,0.854,-0.0469],[0.1071,0.8505,-0.0479]],[[0.0607,0.8497,-0.0574],[0.0564,0.8501,-0.0583],[0.0524,0.8502,-0.0613],[0.053,0.8492,-0.0652],[0.0466,0.8507,-0.0825],[0.0408,0.8521,-0.0997],[0.0382,0.8536,-0.1165],[0.036,0.8551,-0.1333],[0.034,0.8566,-0.15],[0.0409,0.8581,-0.1654],[0.0476,0.8532,-0.1742],[0.051,0.8433,-0.1797]],[[0.1415,0.8498,-0.046],[0.1458,0.8501,-0.0457],[0.1505,0.8502,-0.0475],[0.151,0.8492,-0.0514],[0.1605,0.8507,-0.0665],[0.1696,0.8522,-0.0816],[0.1762,0.8537,-0.0971],[0.1826,0.8552,-0.1127],[0.1886,0.8567,-0.1283],[0.1918,0.8582,-0.1442],[0.1918,0.8534,-0.154],[0.19,0.8434,-0.1602]]], LUNETTES_FACE = [[[0.0942,0.846,-0.0445],[0.0938,0.8495,-0.0444],[0.0928,0.8528,-0.0445],[0.0912,0.8559,-0.0446],[0.089,0.8586,-0.0449],[0.0863,0.8608,-0.0454],[0.0833,0.8625,-0.0459],[0.08,0.8635,-0.0466],[0.0766,0.8638,-0.0473],[0.0733,0.8634,-0.0481],[0.07,0.8624,-0.0489],[0.067,0.8607,-0.0498],[0.0644,0.8584,-0.0505],[0.0623,0.8557,-0.0512],[0.0607,0.8526,-0.0518],[0.0597,0.8492,-0.0522],[0.0594,0.8457,-0.0524],[0.0598,0.8423,-0.0524],[0.0608,0.8389,-0.0522],[0.0624,0.8358,-0.0519],[0.0645,0.8332,-0.0513],[0.0672,0.831,-0.0507],[0.0702,0.8294,-0.05],[0.0734,0.8284,-0.0492],[0.0768,0.828,-0.0484],[0.0802,0.8284,-0.0477],[0.0835,0.8295,-0.047],[0.0865,0.8311,-0.0463],[0.0891,0.8334,-0.0458],[0.0913,0.8361,-0.0453],[0.0929,0.8392,-0.0449],[0.0939,0.8425,-0.0446]],[[0.1413,0.8457,-0.0408],[0.1409,0.8492,-0.0407],[0.1399,0.8526,-0.0406],[0.1382,0.8557,-0.0405],[0.136,0.8584,-0.0405],[0.1333,0.8607,-0.0404],[0.1302,0.8624,-0.0405],[0.1268,0.8634,-0.0406],[0.1233,0.8638,-0.0407],[0.1199,0.8635,-0.0409],[0.1166,0.8625,-0.0412],[0.1135,0.8608,-0.0415],[0.1108,0.8586,-0.0419],[0.1086,0.8559,-0.0422],[0.107,0.8528,-0.0425],[0.106,0.8495,-0.0427],[0.1057,0.846,-0.0428],[0.1061,0.8425,-0.0429],[0.1071,0.8392,-0.0429],[0.1087,0.8361,-0.0428],[0.1109,0.8334,-0.0427],[0.1136,0.8311,-0.0425],[0.1167,0.8295,-0.0423],[0.12,0.8284,-0.0421],[0.1235,0.828,-0.0419],[0.127,0.8284,-0.0417],[0.1303,0.8294,-0.0415],[0.1334,0.831,-0.0414],[0.1361,0.8332,-0.0413],[0.1383,0.8358,-0.0412],[0.14,0.8389,-0.0411],[0.141,0.8423,-0.041]],[[0.0935,0.851,-0.0444],[0.0968,0.8545,-0.0424],[0.0997,0.8555,-0.0422],[0.1026,0.8545,-0.0416],[0.1064,0.851,-0.0426]],[[0.0599,0.8502,-0.0521],[0.0561,0.8501,-0.054],[0.0536,0.8497,-0.0584],[0.0468,0.8497,-0.0755],[0.0415,0.8497,-0.0925],[0.0384,0.8497,-0.1091],[0.0376,0.8497,-0.1254],[0.0388,0.8497,-0.1415],[0.0436,0.8496,-0.157],[0.0463,0.8448,-0.1664],[0.0497,0.8348,-0.1718]],[[0.1407,0.8502,-0.0407],[0.1449,0.8501,-0.0415],[0.1458,0.8498,-0.0454],[0.1538,0.8497,-0.0605],[0.1616,0.8497,-0.0756],[0.1693,0.8497,-0.0907],[0.1767,0.8497,-0.1059],[0.184,0.8497,-0.1211],[0.1909,0.8496,-0.1363],[0.1909,0.8448,-0.146],[0.1891,0.8348,-0.1522]]];
export function poserThinh(scene, { poser }, charger, pret) {
  const { x, z, a, k } = THINH, g0 = new T.Group(); g0.applyMatrix4(poser(x, 0, z, 0, a)); g0.scale.setScalar(k); scene.add(g0);
  const image = n => { const t = charger(I + n + V); t.flipY = false; t.anisotropy = 8; return t; }, brut = n => { const t = image(n); t.colorSpace = T.NoColorSpace; return t; };
  const dessins = [brut("thinh-visage-dessin.webp"), brut("thinh-corps-dessin.webp"), { value: 0 }, { value: 0 }, { value: 0 }], voile = dessins[4], face = { value: 1 };
  /* Le visage ne porte que son portrait, puis ses profils dessinés quand on passe sur le côté : jamais deux dessins à la fois.
     Pour la veste et le col, le portrait mène de face, le dessin assis de trois quarts */
  const tete = new T.Vector3(.111, 1.2, -.252).applyAxisAngle(new T.Vector3(0, 1, 0), a).add(new T.Vector3(x, 0, z)), tour = v => Math.atan2(Math.sin(v), Math.cos(v));
  const angle = cam => tour(Math.atan2(cam.position.x - tete.x, cam.position.z - tete.z) - a), cote = cam => dessins[2].value = T.MathUtils.smoothstep((angle(cam) - FACE) / (TROIS_QUARTS - FACE), .4, .58);
  Promise.all(["thinh.bin", "thinh-cheveux.bin", "thinh-face.bin"].map(n => fetch(I + n + V).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)))).then(([d, meches, autre]) => {
    const lecteur = (d, o = 0) => (Type, q) => { const v = new Type(d, o, q); o += Math.ceil(v.byteLength / 4) * 4; return v; }, lire = lecteur(d), lireFace = lecteur(autre);
    for (const nom of ["visage", "corps"]) {
      const [n, t] = lire(Uint32Array, 2), g = new T.BufferGeometry(), at = (c, v, s, norme) => g.setAttribute(c, new T.BufferAttribute(v, s, norme));
      at("position", Float32Array.from(lire(Int16Array, n * 3), v => v / 15000), 3); at("uv", lire(Uint16Array, n * 2), 2, true); at("normal", lire(Int8Array, n * 4), 4, true); at("pu", lire(Uint16Array, n * 4), 4, true); at("part", lire(Uint8Array, n * 4), 4, true);
      g.setIndex(new T.BufferAttribute(lire(n > 65535 ? Uint32Array : Uint16Array, t * 3), 1));
      if (nom === "visage") { at("versFace", Float32Array.from(lireFace(Int16Array, n * 3), v => v / 15000), 3); at("normaleFace", lireFace(Int8Array, n * 4), 4, true); }
      const m = new T.Mesh(g, crayon(new T.MeshLambertMaterial({ map: image(`thinh-${nom}.webp`), side: T.DoubleSide }), "portrait", { net: .55, dessins: nom === "visage" ? [dessins[0], dessins[1], { value: 0 }, dessins[3], voile] : dessins, tour: nom === "visage" ? brut("thinh-visage.webp") : null, face: nom === "visage" ? { part: face, traits: brut("thinh-face.webp") } : null })); m.castShadow = true; m.onBeforeRender = (r, s, cam) => { cote(cam); if (g0.userData.lunettes) g0.userData.lunettes.visible = voile.value < .4; const v = angle(cam); face.value = 1 - T.MathUtils.smoothstep(Math.abs(tour(v - FACE)), DE_FACE, DE_COTE); dessins[3].value = T.MathUtils.smoothstep(Math.max(FACE - v, v - FACE - .72), 0, .3); }; g0.add(m);
    }
    const lunettes = g0.userData.lunettes = new T.Group(); g0.add(lunettes);
    for (const [i, points] of LUNETTES.entries()) {
      const cercle = i < 2, tube = q => new T.TubeGeometry(new T.CatmullRomCurve3(q.map(p => new T.Vector3(...p).multiplyScalar(2)), cercle, "centripetal"), cercle ? 72 : 40, cercle ? .0014 : i === 2 ? .0015 : .0023, 7, cercle);
      const g = tube(points), p = g.attributes.position.array, l = new T.Mesh(g, crayon(new T.MeshBasicMaterial(), "trait", { face: { part: face } }));
      g.setAttribute("versFace", new T.BufferAttribute(tube(LUNETTES_FACE[i]).attributes.position.array.map((v, k) => v - p[k]), 3));
      lunettes.add(l);
    }
    const nFace = 8700, versProfil = lireFace(Int16Array, nFace * 3), versFace = lireFace(Int16Array, meches.byteLength / 40 * 3);
    cheveux(new Uint16Array(meches), CHEVEUX, versFace, false, face, voile, g0); cheveux(lireFace(Uint16Array, nFace * 20), CHEVEUX_FACE, versProfil, true, face, voile, g0); pret();
  }).catch(e => console.warn("Thinh", e));
  return { nom: "Paul Trân Van Thinh", c: [x, .72, z], t: [.8, 1.25, .8], l: 1.3, h: 1.5, a: a + .3, p: -.2, voile,
    /* De près : le buste, et la vue tourne doucement autour de lui (angles de part et d'autre de la face, en radians) */
    tour: { c: [tete.x + .05, 1.04, tete.z], l: .82, h: .86, a: a - .14, p: -.13, bras: 1.05 } };
}

// Cheveux : cinq points par mèche (x, y, z, gris), en rubans toujours tournés vers l'œil.
// Chaque chevelure suit le crâne quand il change d'état (glisse), et ne se montre que dans le sien (deFace).
function cheveux(q, [coin, etendue], glisse, deFace, face, voile, groupe) {
  const n = q.length / 20, p = [], sens = [], trait = [], suite = [], faces = [];
  const lire = (m, i) => [0, 1, 2].map(k => 2 * (coin[k] + q[(m * 5 + i) * 4 + k] / 65535 * etendue[k]));
  for (let m = 0; m < n; m++) for (let i = 0; i < 5; i++) {
    const a = lire(m, Math.max(i - 1, 0)), b = lire(m, Math.min(i + 1, 4)), c = lire(m, i), s = (m * 5 + i) * 2;
    for (const bord of [-1, 1]) { p.push(...c); sens.push(b[0] - a[0], b[1] - a[1], b[2] - a[2]); trait.push(bord, i / 4, q[m * 20 + 3] / 65535); suite.push(glisse[m * 3] / 15000, glisse[m * 3 + 1] / 15000, glisse[m * 3 + 2] / 15000); }
    if (i < 4) faces.push(s, s + 1, s + 2, s + 2, s + 1, s + 3);
  }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("sens", new T.Float32BufferAttribute(sens, 3)); g.setAttribute("trait", new T.Float32BufferAttribute(trait, 3)); g.setAttribute("suite", new T.Float32BufferAttribute(suite, 3)); g.setIndex(faces);
  const m = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { voile, face }, transparent: true, side: T.DoubleSide,
    vertexShader: `attribute vec3 sens, trait, suite; uniform float face; varying vec2 vT;
      void main() { vec4 o = modelViewMatrix * vec4(position + suite * ${deFace ? '(1. - face)' : 'face'}, 1.); vec3 d = (modelViewMatrix * vec4(sens, 0.)).xyz, c = cross(d, o.xyz); vT = trait.yz;
        o.xyz += c / max(length(c), 1e-6) * trait.x * (trait.z > .7 ? .00045 : .00036) * (1.05 - trait.y * .85); o.xyz *= 1. - ${deFace ? '.004' : '.016 * face * (1. - face)'} / length(o.xyz); gl_Position = projectionMatrix * o; }`,
    fragmentShader: `uniform float voile, face; varying vec2 vT;
      void main() { gl_FragColor = vec4(vec3(vT.y * vT.y), (1. - smoothstep(.55, 1., vT.x) * .75) * (vT.y > .7 ? .85 : .7) * (1. - voile) * smoothstep(.0, .5, ${deFace ? 'face' : '1. - face'}));
        if (gl_FragColor.a < .01) discard;
        #include <colorspace_fragment>
      }` }));
  m.renderOrder = 5; m.raycast = () => {}; m.frustumCulled = false; groupe.add(m);
}
