/* Le crayon de papier : tout ce qui est en volume passe par ce dessin.
   La lumière et la couleur d'un objet donnent un gris, et ce gris devient des hachures de graphite sur papier blanc.
   Les hachures tiennent aux objets, mais leur épaisseur reste la même à l'écran, de près comme de loin. */
import * as T from "./three.module.min.js";

const trameImage = await new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = "assets/bureau/img/trame.png"; });
const trame = new T.Texture(trameImage || undefined);
trame.wrapS = trame.wrapT = T.RepeatWrapping; trame.anisotropy = 4; trame.needsUpdate = !!trameImage;
export const ecran = { uTrame: { value: trame }, uTaille: { value: new T.Vector2(1, 1) }, uTrait: { value: 1 } };

/* ---------- La nuit ----------
   Quand on éteint, tout ce qui est dans la pièce (jamais dehors, ni la cuisine) s'assombrit, sauf autour des petites
   lumières. uLampes : place et force ; uLueurs : 0 éclaire autour d'elle, sinon un cône vers le bas (cosinus du bord).
   uNuit : de 0 (allumé) à 1 (éteint) ; uNuitPapier : la même chose pour les papiers, moins forte pendant qu'on lit. */
export const LAMPES = 11;
/* Ses yeux, dans le dessin du visage (1664 × 1872) : l'iris glisse entre les paupières, le reste du dessin ne bouge pas */
const YEUX = `vec2 regarder(vec2 uv) { vec2 p = uv * vec2(1664., 1872.), a = abs(p - vec2(754., 547.)), b = abs(p - vec2(1042., 532.)), e = a.x < b.x ? a : b;
  return uv - uRegard * (1. - smoothstep(24., 54., e.x)) * (1. - smoothstep(13., 27., e.y)) / vec2(1664., 1872.); }\n`;
export const nuit = { uNuit: { value: 0 }, uNuitPapier: { value: 0 }, uLampes: { value: Array.from({ length: LAMPES }, () => new T.Vector4(0, 9, 0, 0)) }, uLueurs: { value: new Float32Array(LAMPES) } };
export const NUIT = `
uniform float uNuit, uNuitPapier; uniform vec4 uLampes[${LAMPES}]; uniform float uLueurs[${LAMPES}];
vec3 lueur(vec3 p, vec3 n, float grain) {
  vec3 L = vec3(.215, .225, .285); float sans = step(dot(n, n), .01);
  for (int i = 0; i < ${LAMPES}; i++) {
    vec3 v = uLampes[i].xyz - p; float d2 = dot(v, v), f = uLampes[i].w / (1. + .9 * d2); v /= sqrt(d2 + 1e-5);
    f *= mix(.25 + .75 * max(0., dot(n, v)), .7, sans); if (uLueurs[i] > 0.) f *= smoothstep(uLueurs[i], 1., v.y);
    L += f * vec3(1., .915, .77);
  }
  float g = dot(L, vec3(.34)); L *= 1. + (grain - .5) * .55 * (1. - smoothstep(.5, 1., g)); return min(L / max(1., g * 1.02), vec3(1.06, 1., .95));
}
bool dedans(vec3 p) { return p.z > -3.3 && p.z < 3.72; }
`;
/* Les papiers et les photos, qui ne passent pas par le crayon, suivent la même lumière. brille : écrans et lampes, qui éclairent eux-mêmes */
T.Material.prototype.onBeforeCompile = function (s) {
  if (this.userData.brille || !s.vertexShader.includes("#include <begin_vertex>")) return; Object.assign(s.uniforms, nuit);
  s.vertexShader = s.vertexShader.replace("void main() {", "varying vec3 vPlace, vVers;\nvoid main() {").replace("#include <begin_vertex>", "#include <begin_vertex>\nvPlace = (modelMatrix * vec4(position, 1.)).xyz; vVers = mat3(modelMatrix) * normal;");
  s.fragmentShader = s.fragmentShader.replace("void main() {", "varying vec3 vPlace, vVers;" + NUIT + "void main() {").replace("#include <colorspace_fragment>", "#include <colorspace_fragment>\nif (uNuitPapier > 0. && dedans(vPlace)) gl_FragColor.rgb *= mix(vec3(1.), lueur(vPlace, dot(vVers, vVers) > 1e-8 ? normalize(vVers) * (gl_FrontFacing ? 1. : -1.) : vec3(0.), .5), uNuitPapier);");
};
T.Material.prototype.customProgramCacheKey = function () { return this.userData.brille ? "brille" : "papier"; };

const FONCTIONS = NUIT + `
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
   "portrait" (Thinh) : là où un dessin d'origine voit le volume, ses propres traits (uPortrait d'abord, puis uCorps, puis uTour pour l'arrière de la tête), toujours le même dessin au même endroit, quel que soit l'angle de vue ; ailleurs, les hachures. uVoile : de 0 à 1, il s'efface trait par trait.
   net : part de l'image gardée lisse sous les hachures, pour que les détails restent lisibles */
export function crayon(m, sorte = "face", { angle = -.85, force = 1, ech = [1, 1], net = 0, dessins = null, tour = null, vie = null, brille = false, voiles = null } = {}) {
  const uv = `vMapUv * vec2(${ech.map(v => v.toFixed(3))})`, q = sorte === "fil" ? uv : sorte === "image" || sorte === "ombre" ? uv : "surFace()", a = (sorte === "fil" ? 0 : angle).toFixed(3), f = force.toFixed(3);
  const fin = sorte === "trait" ? `float h = seuil(tourner(surFace(), .7)); gl_FragColor = vec4(mix(PAPIER, MINE, ${f} * bords() * (.62 + .38 * smoothstep(.15, .5, h))), 1.);`
    : sorte === "couleur" ? `float h = seuil(tourner(${uv}, ${a})), t = smoothstep(.2, .8, h); gl_FragColor.rgb = mix(gl_FragColor.rgb * .9, gl_FragColor.rgb * 1.08 + .012, t);`
    : sorte === "ombre" ? `gl_FragColor = vec4(MINE, mine(gl_FragColor.a * .95 * ${f}, ${q}, ${a}) * bords());`
    : sorte === "laque" ? `vec3 n = normalize(vFace); float b = bords(), creux = vColor.g * vColor.g, jour = clamp(dot(n, normalize(vec3(.25, .62, -.75))), 0., 1.), reflet = pow(clamp(dot(n, normalize(vec3(.42, .5, -.76))), 0., 1.), 14.);
      float g = (.12 + .88 * jour) * mix(.35, 1., creux), dn = clamp(1.02 - .3 * g - .5 * reflet * creux, 0., 1.) * b, dd = clamp(1.12 - 1.15 * g, 0., 1.) * b;
      vec3 noir = mix(PAPIER, MINE, mix(mine(dn, ${q}, ${a}), dn, .5)), dore = mix(mix(PAPIER, mix(vec3(.96, .78, .36), vec3(.70, .60, .45), smoothstep(.5, .62, usure(vLieu * 13. + 7.)) * .75), b * (1. - .5 * reflet)), vec3(.27, .165, .04), mix(mine(dd, ${q}, ${a}), dd, .5)); gl_FragColor.rgb = mix(noir, dore, smoothstep(-.035, .035, vColor.r - usure(vLieu * 21.)));`
    : `float d = clamp((1. - dot(gl_FragColor.rgb, vec3(.3, .59, .11))) * ${f}, 0., 1.); d = max(0., d * 1.1 - .1) * bords(); gl_FragColor.rgb = mix(PAPIER, MINE, mix(mine(d, ${q}, ${a}), d * .85, ${net.toFixed(2)}));`;
  const portrait = sorte === "portrait", deb = portrait ? "varying vec4 vPu; varying vec2 vPart; varying float vBras, vHaut, vLarge;\n" : "";
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, ecran, nuit, portrait ? { uPortrait: { value: dessins[0] }, uCorps: { value: dessins[1] }, uVoile: dessins[2], uTour: { value: tour }, uTete: { value: tour ? 1 : 0 }, ...vie } : {});
    s.vertexShader = s.vertexShader.replace("void main() {", "varying vec3 vLieu, vFace;\nvoid main() {").replace("#include <begin_vertex>", "#include <begin_vertex>\nvLieu = (modelMatrix * vec4(position, 1.)).xyz; vFace = mat3(modelMatrix) * normal;");
    s.fragmentShader = s.fragmentShader.replace("void main() {", FONCTIONS + "void main() {").replace("#include <colorspace_fragment>", "#include <colorspace_fragment>\n" + fin + (portrait ? `
      { float v = max(uVoile, uMoi * (uTete > .5 ? 1. : max(smoothstep(.02, .08, vBras), max(smoothstep(1.24, 1.32, vHaut), smoothstep(.76, .8, vHaut) * smoothstep(.185, .21, vLarge))))); if (v > 0. && seuil(tourner(surFace(), .7)) < v * 1.02) discard; }
      if (uTete > .5) gl_FragColor.rgb = mix(PAPIER, MINE, clamp((1. - texture2D(uTour, vMapUv).r) * 1.06, 0., 1.) * bords());
      { vec2 t = clamp((1. - vec2(texture2D(uPortrait, regarder(vPu.xy)).r, texture2D(uCorps, vPu.zw).r)) * 1.06, 0., 1.) * bords(), k = smoothstep(.2, .8, vPart);
        gl_FragColor.rgb = mix(mix(gl_FragColor.rgb, mix(PAPIER, MINE, t.y), k.y), mix(PAPIER, MINE, t.x), k.x); }
      /* Les mains : les éclats blancs laissés par l'ancien journal prennent le ton de la peau */
      if (uTete < .5) gl_FragColor.rgb = mix(gl_FragColor.rgb, min(gl_FragColor.rgb, mix(PAPIER, MINE, mix(.17, .4, smoothstep(.25, .75, seuil(tourner(surFace(), -.85)))))), smoothstep(.16, .26, vBras));
      /* L'intérieur de la tête, visible par une fente près du nez : le ton de la peau */
      if (uTete > .5 && !gl_FrontFacing) gl_FragColor.rgb = mix(PAPIER, MINE, .12 * bords());
      /* Un trait de contour là où la tête tourne, pour la détacher du mur */
      if (uTete > .5 && gl_FrontFacing) { float v = abs(dot(normalize(vFace), normalize(cameraPosition - vLieu)));
        gl_FragColor.rgb = mix(gl_FragColor.rgb, MINE, (1. - smoothstep(1., 3.5, v / max(fwidth(v), 1e-4) / uTrait)) * (1. - smoothstep(.1, .22, v)) * .5 * bords()); }` : "") + `
      if (uNuit > 0. && dedans(vLieu)) gl_FragColor.rgb *= mix(vec3(1.), ${brille ? "vec3(1., .94, .8)" : "lueur(vLieu, normalize(vFace) * (gl_FrontFacing ? 1. : -1.), seuil(tourner(surFace(), -.85)))"}, uNuit);`);
    /* voiles : deux valeurs de 0 à 1 ; l'objet s'efface au crayon avec la plus forte */
    if (voiles) { Object.assign(s.uniforms, { uVoileA: voiles[0], uVoileB: voiles[1] }); s.fragmentShader = s.fragmentShader.replace("void main() {", "uniform float uVoileA, uVoileB;\nvoid main() {\n{ float v = max(uVoileA, uVoileB); if (v > 0. && seuil(tourner(surFace(), .7)) < v * 1.02) discard; }"); }
    if (portrait) { /* Il bouge : la tête tourne sur le cou, chaque bras suit sa main (part.z, part.w), la poitrine se soulève */
      s.vertexShader = "attribute vec4 pu; attribute vec4 part; uniform float uTete, uSouffle; uniform mat4 uTourne; uniform vec3 uBrasD, uBrasG;\n" + deb + s.vertexShader.replace("#include <begin_vertex>", `#include <begin_vertex>
        vPu = pu; vPart = part.xy; vBras = max(part.z, part.w); vHaut = position.y; vLarge = abs(position.x - .1) * step(position.z, .32);
        float cou = uTete * smoothstep(1.47, 1.565, position.y); transformed = mix(position, (uTourne * vec4(position, 1.)).xyz, cou) + uBrasD * part.z + uBrasG * part.w;
        transformed += vec3(0., .35, 1.) * uSouffle * (1. - uTete) * smoothstep(.95, 1.2, position.y) * (1. - smoothstep(1.32, 1.46, position.y)) * smoothstep(-.35, -.1, position.z) * (1. - vBras);`).replace("mat3(modelMatrix) * normal;", "mat3(modelMatrix) * mix(normal, mat3(uTourne) * normal, uTete * smoothstep(1.47, 1.565, position.y));").replace("vLieu = (modelMatrix * vec4(position, 1.)).xyz;", "").replace("#include <project_vertex>", "vLieu = (modelMatrix * vec4(transformed, 1.)).xyz;\n#include <project_vertex>"); s.fragmentShader = "uniform sampler2D uPortrait, uCorps; uniform float uTete, uVoile, uMoi; uniform sampler2D uTour; uniform vec2 uRegard;\n" + YEUX + "" + deb + s.fragmentShader; }
  };
  m.customProgramCacheKey = () => sorte + a + f + ech + net + brille + !!voiles; return m;
}
