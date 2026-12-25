/* Paul Trân Van Thinh dans son fauteuil. Deux volumes : la tête, puis le corps et le fauteuil. Les dessins au crayon y sont reportés
   une fois pour toutes : ni le visage ni le vêtement ne changent avec l'angle de vue. */
import * as T from "./three.module.min.js";
import { crayon } from "./crayon.js";
const I = "assets/bureau/img/", V = "?v=12";
/* Sur la gauche du tapis, tourné vers la fenêtre */
export const THINH = { x: -1.05, z: .45, a: Math.PI / 2 + .8, k: .67 };
/* La boîte qui contient ses cheveux (coin, étendue) ; les mèches sont dans thinh-cheveux.bin */
const CHEVEUX = [[0.0235,0.7562,-0.25399],[0.19103,0.18877,0.14474]];
/* Ses lunettes, relevées sur son portrait : deux cercles, le pont, puis les deux branches jusque derrière les oreilles */
const LUNETTES = [[[0.0964,0.8545,-0.0645],[0.0962,0.8583,-0.0658],[0.0953,0.8619,-0.0672],[0.0937,0.8653,-0.0687],[0.0914,0.8682,-0.0702],[0.0885,0.8707,-0.0716],[0.0852,0.8725,-0.0729],[0.0815,0.8736,-0.074],[0.0776,0.874,-0.0749],[0.0736,0.8736,-0.0755],[0.0697,0.8725,-0.0759],[0.0661,0.8707,-0.076],[0.0629,0.8683,-0.0758],[0.0602,0.8654,-0.0753],[0.0581,0.862,-0.0746],[0.0567,0.8584,-0.0736],[0.0561,0.8546,-0.0724],[0.0562,0.8508,-0.0711],[0.0571,0.8471,-0.0696],[0.0588,0.8438,-0.0682],[0.0611,0.8408,-0.0667],[0.0639,0.8384,-0.0653],[0.0673,0.8366,-0.064],[0.071,0.8355,-0.0629],[0.0749,0.8351,-0.062],[0.0789,0.8354,-0.0613],[0.0827,0.8365,-0.061],[0.0863,0.8383,-0.0609],[0.0895,0.8407,-0.0611],[0.0922,0.8437,-0.0616],[0.0943,0.847,-0.0623],[0.0957,0.8507,-0.0633]],[[0.1607,0.8537,-0.0516],[0.1606,0.8575,-0.0529],[0.1597,0.8611,-0.0544],[0.158,0.8645,-0.0558],[0.1557,0.8675,-0.0573],[0.1528,0.8699,-0.0587],[0.1495,0.8717,-0.06],[0.1458,0.8728,-0.0611],[0.1419,0.8732,-0.062],[0.1379,0.8728,-0.0627],[0.1341,0.8717,-0.063],[0.1305,0.87,-0.0631],[0.1272,0.8675,-0.0629],[0.1245,0.8646,-0.0624],[0.1224,0.8612,-0.0617],[0.1211,0.8576,-0.0607],[0.1204,0.8538,-0.0595],[0.1205,0.85,-0.0582],[0.1214,0.8464,-0.0568],[0.1231,0.843,-0.0553],[0.1254,0.84,-0.0538],[0.1283,0.8376,-0.0524],[0.1316,0.8358,-0.0511],[0.1353,0.8347,-0.05],[0.1392,0.8343,-0.0491],[0.1432,0.8347,-0.0485],[0.147,0.8358,-0.0481],[0.1506,0.8376,-0.048],[0.1538,0.84,-0.0482],[0.1565,0.8429,-0.0487],[0.1586,0.8463,-0.0494],[0.16,0.8499,-0.0504]],[[0.0958,0.8606,-0.0667],[0.1022,0.8644,-0.065],[0.1088,0.866,-0.0637],[0.1153,0.8641,-0.0623],[0.1218,0.8599,-0.0614]],[[0.0578,0.8612,-0.0744],[0.0529,0.8613,-0.0753],[0.0522,0.8604,-0.0803],[0.0505,0.8573,-0.0935],[0.0489,0.8541,-0.1068],[0.0472,0.851,-0.12],[0.0448,0.8479,-0.1333],[0.0411,0.8449,-0.1467],[0.0399,0.8418,-0.1599],[0.04,0.8386,-0.173],[0.043,0.8315,-0.1833],[0.0468,0.8169,-0.1887]],[[0.1599,0.8604,-0.054],[0.1648,0.8604,-0.0531],[0.1661,0.8594,-0.0579],[0.1704,0.8557,-0.0738],[0.1747,0.8519,-0.0898],[0.1793,0.8481,-0.1057],[0.1848,0.8444,-0.1215],[0.1911,0.8406,-0.1373],[0.1974,0.8367,-0.1531],[0.2,0.833,-0.1692],[0.1949,0.8262,-0.1801],[0.1912,0.8117,-0.1861]]];
export function poserThinh(scene, { poser }, charger, pret) {
  const { x, z, a, k } = THINH, g0 = new T.Group(); g0.applyMatrix4(poser(x, 0, z, 0, a)); g0.scale.setScalar(k); scene.add(g0);
  const image = n => { const t = charger(I + n + V); t.flipY = false; t.anisotropy = 8; return t; }, brut = n => { const t = image(n); t.colorSpace = T.NoColorSpace; return t; };
  const voile = { value: 0 }, dessin = brut("thinh-corps-dessin.webp"), traits = brut("thinh-visage.webp");
  const tete = new T.Vector3(.111, 1.2, -.252).applyAxisAngle(new T.Vector3(0, 1, 0), a).add(new T.Vector3(x, 0, z));
  Promise.all(["thinh.bin", "thinh-cheveux.bin"].map(n => fetch(I + n + V).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)))).then(([d, meches]) => {
    let o = 0; const lire = (Type, q) => { const v = new Type(d, o, q); o += Math.ceil(v.byteLength / 4) * 4; return v; };
    const lunettes = new T.Group();
    for (const nom of ["visage", "corps"]) {
      const [n, t] = lire(Uint32Array, 2), g = new T.BufferGeometry(), at = (c, v, s, norme) => g.setAttribute(c, new T.BufferAttribute(v, s, norme));
      at("position", Float32Array.from(lire(Int16Array, n * 3), v => v / 15000), 3); at("uv", lire(Uint16Array, n * 2), 2, true); at("normal", lire(Int8Array, n * 4), 4, true); at("pu", lire(Uint16Array, n * 4), 4, true); at("part", lire(Uint8Array, n * 4), 4, true);
      g.setIndex(new T.BufferAttribute(lire(n > 65535 ? Uint32Array : Uint16Array, t * 3), 1));
      const m = new T.Mesh(g, crayon(new T.MeshLambertMaterial({ map: nom === "visage" ? traits : image("thinh-corps.webp"), side: T.DoubleSide }), "portrait", { net: .55, dessin, voile, tour: nom === "visage" ? traits : null }));
      m.castShadow = true; m.onBeforeRender = () => { lunettes.visible = voile.value < .4; }; g0.add(m);
    }
    for (const [i, points] of LUNETTES.entries()) {
      const cercle = i < 2, c = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p).multiplyScalar(2)), cercle, "centripetal");
      lunettes.add(new T.Mesh(new T.TubeGeometry(c, cercle ? 72 : 40, i < 3 ? .0012 : .0018, i < 3 ? 7 : 10, cercle), i < 3 ? crayon(new T.MeshBasicMaterial(), "trait", { force: .82 }) : ecaille()));
    }
    g0.add(lunettes); cheveux(meches, voile, g0); pret();
  }).catch(e => console.warn("Thinh", e));
  return { nom: "Paul Trân Van Thinh", c: [x, .72, z], t: [.8, 1.25, .8], l: 1.3, h: 1.5, a: a + .3, p: -.2, voile,
    /* De près : le buste, et la vue tourne doucement autour de lui (angles de part et d'autre de la face, en radians) */
    tour: { c: [tete.x + .05 * Math.sin(a), 1.04, tete.z + .05 * Math.cos(a)], l: .82, h: .86, a: a - .14, p: -.13, bras: 1.05 } };
}

// Les branches en écaille : un ruban haut de quatre millimètres, marbré de clair et de sombre.
const ecaille = () => new T.ShaderMaterial({
  vertexShader: `varying vec3 vP; varying vec2 vU; varying float vN;
    void main() { vU = uv; vN = normal.y; vP = position; float h = .0034 * smoothstep(.03, .12, uv.x);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position + vec3(0., normal.y * h, 0.), 1.); }`,
  fragmentShader: `varying vec3 vP; varying vec2 vU; varying float vN;
    float hasard(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
    float nuage(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
      return mix(mix(hasard(i), hasard(i + vec2(1, 0)), f.x), mix(hasard(i + vec2(0, 1)), hasard(i + 1.), f.x), f.y); }
    void main() { float m = nuage(vec2(vU.x * 26. + vN * 1.2, vN * .8 + 3.)) * .7 + nuage(vec2(vU.x * 70., vN * 2. + 9.)) * .3;
      float g = mix(.17, .56, smoothstep(.52, .74, m)) + .2 * smoothstep(.55, .8, vN) * (1. - smoothstep(.85, .97, vN));
      gl_FragColor = vec4(vec3(1., .985, .965) * g * g, 1.);
      #include <colorspace_fragment>
    }` });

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
      void main() { gl_FragColor = vec4(vec3(1., .985, .965) * vT.y * vT.y, (1. - smoothstep(.55, 1., vT.x) * .75) * (vT.y > .7 ? .85 : .7) * (1. - voile));
        #include <colorspace_fragment>
      }` }));
  m.renderOrder = 5; m.raycast = () => {}; groupe.add(m);
}
