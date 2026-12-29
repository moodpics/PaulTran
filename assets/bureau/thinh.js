/* Paul Trân Van Thinh dans son fauteuil. Deux volumes (le visage, puis le corps et le fauteuil) qui portent les traits mêmes
   des dessins au crayon : chaque sommet connaît sa place dans le portrait et dans le dessin du corps (pu), et la part qu'il en reçoit (part).
   Chaque endroit garde toujours le même dessin : la tête ne se dédouble pas quand on tourne autour de lui. */
import * as T from "./three.module.min.js";
import { crayon, nuit, NUIT } from "./crayon.js";
const I = "assets/bureau/img/", V = "?v=15";
/* Dans le coin des médailles, entre la fenêtre et le mur des mots, tourné vers la pièce et un peu vers la fenêtre (Seb, 29/12) */
export const THINH = { x: -2.8, z: -1.46, a: 1.8, k: .67 };
/* La boîte qui contient ses cheveux courts (coin, étendue) ; les mèches sont dans thinh-cheveux.bin */
const CHEVEUX = [[0.03921,0.77047,-0.24284],[0.15755,0.16939,0.12307]];
/* Ses lunettes, relevées sur son portrait : deux cercles, le pont, puis les deux branches jusque derrière les oreilles */
const LUNETTES = [[[0.1012,0.8564,-0.0646],[0.1009,0.8603,-0.0653],[0.0998,0.8641,-0.0661],[0.0981,0.8676,-0.067],[0.0956,0.8706,-0.0679],[0.0926,0.8731,-0.0688],[0.0892,0.875,-0.0697],[0.0855,0.8761,-0.0704],[0.0816,0.8765,-0.0711],[0.0776,0.8761,-0.0717],[0.0738,0.875,-0.0721],[0.0703,0.8731,-0.0724],[0.0672,0.8706,-0.0725],[0.0646,0.8676,-0.0724],[0.0626,0.8641,-0.0721],[0.0614,0.8603,-0.0716],[0.0609,0.8564,-0.0711],[0.0612,0.8525,-0.0704],[0.0622,0.8487,-0.0696],[0.064,0.8452,-0.0687],[0.0664,0.8422,-0.0678],[0.0694,0.8397,-0.0669],[0.0728,0.8378,-0.066],[0.0766,0.8367,-0.0653],[0.0805,0.8363,-0.0646],[0.0844,0.8367,-0.064],[0.0882,0.8378,-0.0636],[0.0918,0.8397,-0.0633],[0.0949,0.8422,-0.0632],[0.0975,0.8452,-0.0633],[0.0994,0.8487,-0.0636],[0.1007,0.8525,-0.064]],[[0.1604,0.8537,-0.0648],[0.16,0.8575,-0.0653],[0.1589,0.8612,-0.0657],[0.157,0.8646,-0.066],[0.1545,0.8676,-0.0663],[0.1515,0.87,-0.0664],[0.1481,0.8718,-0.0664],[0.1444,0.8729,-0.0663],[0.1405,0.8733,-0.0661],[0.1367,0.8729,-0.0659],[0.133,0.8718,-0.0655],[0.1296,0.87,-0.065],[0.1266,0.8676,-0.0645],[0.1242,0.8646,-0.064],[0.1224,0.8612,-0.0634],[0.1213,0.8575,-0.0629],[0.121,0.8537,-0.0624],[0.1214,0.8499,-0.0619],[0.1225,0.8462,-0.0615],[0.1244,0.8428,-0.0611],[0.1269,0.8398,-0.0609],[0.1299,0.8374,-0.0608],[0.1333,0.8356,-0.0607],[0.137,0.8345,-0.0608],[0.1409,0.8341,-0.061],[0.1447,0.8345,-0.0613],[0.1484,0.8356,-0.0617],[0.1518,0.8374,-0.0621],[0.1548,0.8398,-0.0626],[0.1572,0.8428,-0.0632],[0.159,0.8462,-0.0637],[0.1601,0.8499,-0.0643]],[[0.1006,0.8625,-0.0661],[0.1058,0.8658,-0.0666],[0.1113,0.8669,-0.0674],[0.1166,0.8645,-0.0682],[0.122,0.8599,-0.0694]],[[0.0626,0.8631,-0.0738],[0.0566,0.8627,-0.0748],[0.0525,0.8614,-0.08],[0.0477,0.8579,-0.0933],[0.0456,0.8543,-0.1067],[0.0441,0.851,-0.12],[0.0426,0.8479,-0.1333],[0.0411,0.8449,-0.1467],[0.0399,0.8418,-0.1599]],[[0.1601,0.8604,-0.062],[0.1649,0.8604,-0.0593],[0.1671,0.8594,-0.0623],[0.1751,0.8557,-0.0764],[0.1805,0.8519,-0.0905],[0.1851,0.8481,-0.1057],[0.1895,0.8444,-0.1215],[0.1934,0.8406,-0.1373],[0.1974,0.8367,-0.1531],[0.2,0.833,-0.1692]]];
export function poserThinh(scene, { poser }, charger, pret) {
  const { x, z, a, k } = THINH, g0 = new T.Group(); g0.applyMatrix4(poser(x, 0, z, 0, a)); g0.scale.setScalar(k); scene.add(g0);
  const image = n => { const t = charger(I + n + V); t.flipY = false; t.anisotropy = 8; return t; }, brut = n => { const t = image(n); t.colorSpace = T.NoColorSpace; return t; };
  const dessins = [brut("thinh-visage-dessin.webp"), brut("thinh-corps-dessin.webp"), { value: 0 }], voile = dessins[2];
  /* Ce qui bouge (lecture.js) : la tête, les bras, le souffle, les yeux (uRegard, en points du dessin) ; uMoi : on est à sa place, on ne voit plus que ses jambes */
  const vie = { uTourne: { value: new T.Matrix4() }, uBrasD: { value: new T.Vector3() }, uBrasG: { value: new T.Vector3() }, uSouffle: { value: 0 }, uRegard: { value: new T.Vector2() }, uMoi: { value: 0 } }, tourne = new T.Group(); tourne.matrixAutoUpdate = false; g0.add(tourne);
  const tete = new T.Vector3(.111, 1.2, -.252).applyAxisAngle(new T.Vector3(0, 1, 0), a).add(new T.Vector3(x, 0, z));
  let la = false;
  Promise.all(["thinh.bin", "thinh-cheveux.bin"].map(n => fetch(I + n + V).then(r => r.ok ? r.arrayBuffer() : Promise.reject(r.status)))).then(([d, meches]) => {
    let o = 0; const lire = (Type, q) => { const v = new Type(d, o, q); o += Math.ceil(v.byteLength / 4) * 4; return v; };
    const lunettes = new T.Group();
    for (const nom of ["visage", "corps"]) {
      const [n, t] = lire(Uint32Array, 2), g = new T.BufferGeometry(), at = (c, v, s, norme) => g.setAttribute(c, new T.BufferAttribute(v, s, norme));
      at("position", Float32Array.from(lire(Int16Array, n * 3), v => v / 15000), 3); at("uv", lire(Uint16Array, n * 2), 2, true); at("normal", lire(Int8Array, n * 4), 4, true); at("pu", lire(Uint16Array, n * 4), 4, true); at("part", lire(Uint8Array, n * 4), 4, true);
      g.setIndex(new T.BufferAttribute(lire(n > 65535 ? Uint32Array : Uint16Array, t * 3), 1));
      const m = new T.Mesh(g, crayon(new T.MeshLambertMaterial({ map: image(`thinh-${nom}.webp`), side: T.DoubleSide }), "portrait", { net: .55, dessins, vie, tour: nom === "visage" ? brut("thinh-visage.webp") : null })); m.castShadow = true; m.onBeforeRender = () => { lunettes.visible = voile.value < .4 && vie.uMoi.value < .4; }; g0.add(m);
    }
    tourne.add(lunettes);
    for (const [i, points] of LUNETTES.entries()) {
      const cercle = i < 2, c = new T.CatmullRomCurve3(points.map(p => new T.Vector3(...p).multiplyScalar(2)), cercle, "centripetal");
      lunettes.add(new T.Mesh(new T.TubeGeometry(c, cercle ? 72 : 40, i < 3 ? .0012 : .0018, i < 3 ? 7 : 10, cercle), i < 3 ? crayon(new T.MeshBasicMaterial(), "trait", { force: .82 }) : ecaille()));
    }
    cheveux(meches, voile, tourne, vie.uMoi); la = true; pret();
  }).catch(e => console.warn("Thinh", e));
  return { nom: "Paul Trân Van Thinh", c: [x, .72, z], t: [.8, 1.25, .8], l: 1.3, h: 1.5, a: a + .3, p: -.2, voile, vie: { ...vie, tourne }, corps: g0, pret: () => la,
    /* De près : le buste, et la vue tourne doucement autour de lui (angles de part et d'autre de la face, en radians) */
    tour: { c: [tete.x + .05 * Math.sin(a), 1.04, tete.z + .05 * Math.cos(a)], l: .82, h: .86, a: a - .14, p: -.13, bras: 1.05 } };
}

// Les branches en écaille : un ruban haut de quatre millimètres, marbré de clair et de sombre.
const ecaille = () => new T.ShaderMaterial({ uniforms: { ...nuit },
  vertexShader: `varying vec3 vP, vPlace; varying vec2 vU; varying float vN;
    void main() { vU = uv; vN = normal.y; vP = position; float h = .0034 * smoothstep(.03, .12, uv.x); vPlace = (modelMatrix * vec4(position, 1.)).xyz;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position + vec3(0., normal.y * h, 0.), 1.); }`,
  fragmentShader: NUIT + `varying vec3 vP, vPlace; varying vec2 vU; varying float vN;
    float hasard(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
    float nuage(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
      return mix(mix(hasard(i), hasard(i + vec2(1, 0)), f.x), mix(hasard(i + vec2(0, 1)), hasard(i + 1.), f.x), f.y); }
    void main() { float m = nuage(vec2(vU.x * 26. + vN * 1.2, vN * .8 + 3.)) * .7 + nuage(vec2(vU.x * 70., vN * 2. + 9.)) * .3;
      float g = mix(.17, .56, smoothstep(.52, .74, m)) + .2 * smoothstep(.55, .8, vN) * (1. - smoothstep(.85, .97, vN));
      gl_FragColor = vec4(vec3(1., .985, .965) * g * g, 1.);
      #include <colorspace_fragment>
      if (uNuit > 0.) gl_FragColor.rgb *= mix(vec3(1.), lueur(vPlace, vec3(0.), .5), uNuit);
    }` });

// Cheveux : cinq points par mèche (x, y, z, gris), en rubans toujours tournés vers l'œil.
function cheveux(octets, voile, groupe, moi) {
  const q = new Uint16Array(octets), n = q.length / 20, [coin, etendue] = CHEVEUX, p = [], sens = [], trait = [], faces = [];
  const lire = (m, i) => [0, 1, 2].map(k => 2 * (coin[k] + q[(m * 5 + i) * 4 + k] / 65535 * etendue[k]));
  for (let m = 0; m < n; m++) for (let i = 0; i < 5; i++) {
    const a = lire(m, Math.max(i - 1, 0)), b = lire(m, Math.min(i + 1, 4)), c = lire(m, i), s = (m * 5 + i) * 2;
    for (const bord of [-1, 1]) { p.push(...c); sens.push(b[0] - a[0], b[1] - a[1], b[2] - a[2]); trait.push(bord, i / 4, q[m * 20 + 3] / 65535); }
    if (i < 4) faces.push(s, s + 1, s + 2, s + 2, s + 1, s + 3);
  }
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(p, 3)); g.setAttribute("sens", new T.Float32BufferAttribute(sens, 3)); g.setAttribute("trait", new T.Float32BufferAttribute(trait, 3)); g.setIndex(faces);
  const m = new T.Mesh(g, new T.ShaderMaterial({
    uniforms: { voile, moi, ...nuit }, transparent: true, side: T.DoubleSide,
    vertexShader: `attribute vec3 sens, trait; varying vec2 vT; varying vec3 vPlace;
      void main() { vPlace = (modelMatrix * vec4(position, 1.)).xyz; vec4 o = modelViewMatrix * vec4(position, 1.); vec3 d = (modelViewMatrix * vec4(sens, 0.)).xyz, c = cross(d, o.xyz); vT = trait.yz;
        o.xyz += c / max(length(c), 1e-6) * trait.x * (trait.z > .7 ? .00045 : .00036) * (1.05 - trait.y * .85); gl_Position = projectionMatrix * o; }`,
    fragmentShader: NUIT + `uniform float voile, moi; varying vec2 vT; varying vec3 vPlace;
      void main() { gl_FragColor = vec4(vec3(1., .985, .965) * vT.y * vT.y, (1. - smoothstep(.55, 1., vT.x) * .75) * (vT.y > .7 ? .85 : .7) * (1. - max(voile, moi)));
        #include <colorspace_fragment>
        if (uNuit > 0.) gl_FragColor.rgb *= mix(vec3(1.), lueur(vPlace, vec3(0.), .5), uNuit);
      }` }));
  m.renderOrder = 5; m.raycast = () => {}; groupe.add(m);
}
