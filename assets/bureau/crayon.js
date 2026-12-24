/* Le crayon de papier : tout ce qui est en volume passe par ce dessin.
   La lumière et la couleur d'un objet donnent un gris, et ce gris devient des hachures de graphite sur papier blanc.
   Les hachures tiennent aux objets, mais leur épaisseur reste la même à l'écran, de près comme de loin. */
import * as T from "./three.module.min.js";

const trameImage = await new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = "assets/bureau/img/trame.png"; });
const trame = new T.Texture(trameImage || undefined);
trame.wrapS = trame.wrapT = T.RepeatWrapping; trame.anisotropy = 4; trame.needsUpdate = !!trameImage;
export const ecran = { uTrame: { value: trame }, uTaille: { value: new T.Vector2(1, 1) }, uTrait: { value: 1 } };

const FONCTIONS = `
uniform sampler2D uTrame; uniform vec2 uTaille; uniform float uTrait; varying vec3 vLieu, vFace;
float seuil(vec2 q) {
  vec2 dx = dFdx(q), dy = dFdy(q); float n = log2(max(max(length(dx), length(dy)), 1e-7) * 512. / uTrait), k = exp2(-floor(n));
  float v = mix(textureGrad(uTrame, q * k, dx * k * .5, dy * k * .5).r, textureGrad(uTrame, q * k * .5 + .37, dx * k * .25, dy * k * .25).r, fract(n));
  return clamp((v - .5) * 1.25 + .5, 0., 1.);
}
vec2 tourner(vec2 q, float a) { float c = cos(a), s = sin(a); return vec2(c * q.x + s * q.y, c * q.y - s * q.x); }
float mine(float d, vec2 q, float a) {
  float h = seuil(tourner(q, a)), g = seuil(tourner(q, a + .95) + .21);
  return clamp(d * .4 + smoothstep(h - .2, h + .2, d * 1.2 - .1) * (.2 + .38 * d) + smoothstep(g - .2, g + .2, d * 1.5 - .75) * .2, 0., 1.);
}
/* Le dessin s'efface vers les bords de l'écran, comme sur la feuille de l'album */
float bords() { vec2 p = gl_FragCoord.xy / uTaille * 2. - 1.; p *= p; return 1. - .8 * smoothstep(.75, 1.9, p.x + p.y * .8); }
vec2 surFace() { vec3 n = abs(vFace); return n.y > n.x && n.y > n.z ? vLieu.xz : n.x > n.z ? vLieu.zy : vLieu.xy; }
/* Dorure usée : des plaques irrégulières, de 0 à 1 */
float hasard(vec3 p) { p = fract(p * .3183099 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float nuage(vec3 p) { vec3 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); vec2 e = vec2(0., 1.);
  return mix(mix(mix(hasard(i), hasard(i + e.yxx), f.x), mix(hasard(i + e.xyx), hasard(i + e.yyx), f.x), f.y), mix(mix(hasard(i + e.xxy), hasard(i + e.yxy), f.x), mix(hasard(i + e.xyy), hasard(i + e.yyy), f.x), f.y), f.z); }
float usure(vec3 p) { float v = .5 * nuage(p) + .25 * nuage(p * 2.1 + 3.) + .15 * nuage(p * 4.3 + 5.) + .1 * nuage(p * 9.1 + 9.); return clamp((v - .5) * 1.9 + .5, .02, .98); }
const vec3 PAPIER = vec3(.984, .980, .973), MINE = vec3(.125, .122, .122);
`;
/* sorte : "face" (hachures en biais), "fil" (dans le sens du bois), "image" (ciel, planètes), "trait" (contours), "ombre",
   "laque" (le Bouddha : graphite noir, dorure usée au crayon doré),
   "couleur" (dehors : le crayon de couleur, qui garde les teintes de l'image).
   "portrait" (Thinh) : là où le dessin d'origine voit le volume, ses propres traits (uPortrait, ou uCorps quand on se tient de son côté : uCote ; uTour : profils et dos de la tête ; uVoile : de 0 à 1, il s'efface trait par trait) ; ailleurs, les hachures.
   face : la tête de Thinh change d'état selon le côté d'où on la voit (part : 1 de face, 0 de profil ; traits : son dessin de face).
   net : part de l'image gardée lisse sous les hachures, pour que les détails restent lisibles */
export function crayon(m, sorte = "face", { angle = -.85, force = 1, ech = [1, 1], net = 0, dessins = null, tour = null, face = null } = {}) {
  const uv = `vMapUv * vec2(${ech.map(v => v.toFixed(3))})`, q = sorte === "fil" ? uv : sorte === "image" || sorte === "ombre" ? uv : "surFace()", a = (sorte === "fil" ? 0 : angle).toFixed(3), f = force.toFixed(3);
  const fin = sorte === "trait" ? `float h = seuil(tourner(surFace(), .7)); gl_FragColor = vec4(mix(PAPIER, MINE, bords() * (.62 + .38 * smoothstep(.15, .5, h))), 1.);`
    : sorte === "couleur" ? `float h = seuil(tourner(${uv}, ${a})), t = smoothstep(.2, .8, h); gl_FragColor.rgb = mix(gl_FragColor.rgb * .9, gl_FragColor.rgb * 1.08 + .012, t);`
    : sorte === "ombre" ? `gl_FragColor = vec4(MINE, mine(gl_FragColor.a * .95 * ${f}, ${q}, ${a}) * bords());`
    : sorte === "laque" ? `vec3 n = normalize(vFace); float b = bords(), creux = vColor.g * vColor.g, jour = clamp(dot(n, normalize(vec3(.25, .62, -.75))), 0., 1.), reflet = pow(clamp(dot(n, normalize(vec3(.42, .5, -.76))), 0., 1.), 14.);
      float g = (.12 + .88 * jour) * mix(.35, 1., creux), dn = clamp(1.02 - .3 * g - .5 * reflet * creux, 0., 1.) * b, dd = clamp(1.12 - 1.15 * g, 0., 1.) * b;
      vec3 noir = mix(PAPIER, MINE, mix(mine(dn, ${q}, ${a}), dn, .5)), dore = mix(mix(PAPIER, mix(vec3(.96, .78, .36), vec3(.70, .60, .45), smoothstep(.5, .62, usure(vLieu * 13. + 7.)) * .75), b * (1. - .5 * reflet)), vec3(.27, .165, .04), mix(mine(dd, ${q}, ${a}), dd, .5)); gl_FragColor.rgb = mix(noir, dore, smoothstep(-.035, .035, vColor.r - usure(vLieu * 21.)));`
    : `float d = clamp((1. - dot(gl_FragColor.rgb, vec3(.3, .59, .11))) * ${f}, 0., 1.); d = max(0., d * 1.1 - .1) * bords(); gl_FragColor.rgb = mix(PAPIER, MINE, mix(mine(d, ${q}, ${a}), d * .85, ${net.toFixed(2)}));`;
  const portrait = sorte === "portrait", deb = portrait ? "varying vec4 vPu; varying vec2 vPart;\n" : "";
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, ecran, portrait ? { uPortrait: { value: dessins[0] }, uCorps: { value: dessins[1] }, uCote: dessins[2], uLoin: dessins[3], uVoile: dessins[4], uTour: { value: tour }, uTete: { value: tour ? 1 : 0 } } : {}, face ? { uFace: face.part, uTraitsFace: { value: face.traits || null } } : {});
    s.vertexShader = s.vertexShader.replace("void main() {", "varying vec3 vLieu, vFace;\nvoid main() {").replace("#include <begin_vertex>", "#include <begin_vertex>\nvLieu = (modelMatrix * vec4(position, 1.)).xyz; vFace = mat3(modelMatrix) * normal;");
    if (face) s.vertexShader = `attribute vec3 versFace;${face.traits ? " attribute vec4 normaleFace;" : ""} uniform float uFace;\n` + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\ntransformed += versFace * uFace;").replace("vec4(position, 1.)", "vec4(transformed, 1.)").replace("mat3(modelMatrix) * normal;", face.traits ? "mat3(modelMatrix) * mix(normal, normaleFace.xyz, uFace);" : "mat3(modelMatrix) * normal;");
    s.fragmentShader = s.fragmentShader.replace("void main() {", FONCTIONS + "void main() {").replace("#include <colorspace_fragment>", "#include <colorspace_fragment>\n" + fin + (portrait ? `
      if (uVoile > 0. && seuil(tourner(surFace(), .7)) < uVoile * 1.02) discard;
      if (uTete > .5) gl_FragColor.rgb = mix(PAPIER, MINE, clamp((1. - ${face ? "mix(texture2D(uTour, vMapUv).r, texture2D(uTraitsFace, vMapUv).r, uFace)" : "texture2D(uTour, vMapUv).r"}) * 1.06, 0., 1.) * bords());
      { vec2 t = clamp((1. - vec2(texture2D(uPortrait, vPu.xy).r, texture2D(uCorps, vPu.zw).r)) * 1.06, 0., 1.) * bords(), k = smoothstep(.2, .8, vPart); k.x *= 1. - uCote * k.y; if (uTete > .5) k *= 1. - uLoin;
        gl_FragColor.rgb = mix(mix(gl_FragColor.rgb, mix(PAPIER, MINE, t.y), k.y), mix(PAPIER, MINE, t.x), k.x); }
      /* Le visage : quelques hachures par-dessus les tons de la peau, et un trait de contour là où la forme tourne */
      if (uTete > .5) { float d = clamp((.984 - gl_FragColor.r) / .859, 0., 1.), v = abs(dot(normalize(vFace), normalize(cameraPosition - vLieu)));
        d = max(mix(d, mine(clamp(d * 1.05 + .05, 0., 1.), surFace() * 1.6, -.85), ${face ? "mix(.18, .32, uFace)" : ".18"}), (1. - smoothstep(1., 3.5, v / max(fwidth(v), 1e-4) / uTrait)) * (1. - smoothstep(.2, .4, v)) * ${face ? "mix(.55 * (1. - .85 * smoothstep(.03, .17, vPart.x)), .72, uFace)" : ".55"} * bords()); gl_FragColor.rgb = mix(PAPIER, MINE, d); }` : ""));
    if (portrait) { s.vertexShader = "attribute vec4 pu; attribute vec2 part;\n" + deb + s.vertexShader.replace("#include <begin_vertex>", "#include <begin_vertex>\nvPu = pu; vPart = part;"); s.fragmentShader = (face ? "uniform sampler2D uTraitsFace; uniform float uFace;\n" : "") + "uniform sampler2D uPortrait, uCorps; uniform float uCote, uTete, uLoin, uVoile; uniform sampler2D uTour;\n" + deb + s.fragmentShader; }
  };
  m.customProgramCacheKey = () => sorte + a + f + ech + net + !!face; return m;
}
