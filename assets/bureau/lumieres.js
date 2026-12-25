/* Les lumières du bureau : le plafonnier, les lampes, les petits points lumineux sur les poutres, et les deux interrupteurs.
   Allumé, on voit la pièce comme dans le dessin ; éteint, elle passe en mode nuit (les calculs sont dans crayon.js). */
import * as T from "./three.module.min.js";
import { nuit } from "./crayon.js";
import { toile, texture } from "./dessin.js";

export const LISEUSE = { x: -1.42, z: 1.12, dx: .3, dz: -.2 }, DOUCHE = { x: -.62, z: .55 };
const PLAFONNIER = { x: .62, z: .3, y: 2.2 }, APPLIQUES = [[-1.72, 1.86], [1.32, 1.86]], POINTS = [-1.5, .3, 2.1].flatMap(z => (z === .3 ? [-3.2, -2.1, 1.7, 2.9] : [-3.2, -1.6, 0, 1.6, 3.2]).map(x => [x, z]));
/* Près de la porte, et à gauche de la fenêtre : place, puis sens où il regarde */
export const INTERRUPTEURS = [[-1.93, 1.14, 3.594, Math.PI], [-2.83, 1.14, -2.994, 0]];

/* Les volumes ; « luit » est la matière des abat-jour et des ampoules, claire même la nuit */
export function poserLumieres({ boite, rond, poser }) {
  const { x, z, y } = PLAFONNIER;
  rond("laiton", .055, .055, .02, x, 2.93, z, { e: .003 }); rond("noir", .004, .004, 2.92 - y - .11, x, (2.92 + y + .11) / 2, z, { e: 0 }); rond("laiton", .03, .045, .05, x, y + .125, z, { e: .002 }); rond("vert", .06, .27, .2, x, y, z, { e: .006 }); rond("luit", .05, .05, .05, x, y - .05, z, { e: 0 });
  const l = LISEUSE; rond("laiton", .13, .14, .02, l.x, .011, l.z, { e: .004 }); rond("laiton", .009, .009, 1.5, l.x, .77, l.z, { e: 0 });
  const bras = poser(l.x + l.dx / 2, 1.555, l.z + l.dz / 2, 0, Math.atan2(l.dx, l.dz)); boite("laiton", .012, .012, .38, 0, 0, 0, { r: [.18, 0, 0], e: .001, parent: bras }); rond("luit", .06, .12, .13, l.x + l.dx, 1.53, l.z + l.dz, { e: .004 });
  for (const [X, Y] of APPLIQUES) { boite("laiton", .07, .13, .015, X, Y - .05, 3.592, { e: .003 }); rond("laiton", .006, .006, .09, X, Y - .06, 3.55, { r: [Math.PI / 2, 0, 0], e: 0 }); rond("luit", .055, .085, .14, X, Y + .02, 3.5, { e: .004 }); }
  for (const [X, Z] of POINTS) { rond("laiton", .012, .012, .02, X, 2.93, Z, { e: 0 }); rond("luit", .016, .012, .03, X, 2.905, Z, { e: .0015 }); }
  rond("laiton", .05, .06, .05, DOUCHE.x, 2.915, DOUCHE.z, { e: .003 }); rond("luit", .042, .042, .004, DOUCHE.x, 2.888, DOUCHE.z, { e: 0 });
  for (const [X, Y, Z, a] of INTERRUPTEURS) { const m = poser(X, Y, Z, 0, a); boite("livre3", .095, .095, .012, 0, 0, 0, { parent: m, e: .0035 }); boite("creme", .04, .062, .012, 0, 0, .006, { parent: m, r: [.12, 0, 0], e: .0028 }); }
}

export function allumer(scene, demander) {
  /* x, y, z, force ; puis le bord du cône, ou 0 pour une lampe qui éclaire tout autour */
  const L = [[DOUCHE.x, 2.9, DOUCHE.z, 3.1, .86], [LISEUSE.x + LISEUSE.dx, 1.46, LISEUSE.z + LISEUSE.dz, .75, .35], [-.28, 1.42, -2.6, 1.25, .08], [1.72, 1.6, 3.12, .55, 0], ...APPLIQUES.map(([x, y]) => [x, y + .02, 3.42, .5, 0]), [-2.9, 2.75, -1.5, .3, 0], [2.9, 2.75, -1.5, .3, 0], [2.9, 2.75, .3, .3, 0], [0, 2.75, -1.5, .3, 0], [0, 2.75, 2.1, .3, 0]];
  L.forEach(([x, y, z, w, c], i) => { nuit.uLampes.value[i].set(x, y, z, w); nuit.uLueurs.value[i] = c; });
  /* Le halo de chaque point lumineux */
  const [c, x] = toile(128, 128), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); for (const [p, a] of [[0, 1], [.07, .85], [.16, .34], [.4, .1], [1, 0]]) g.addColorStop(p, `rgba(255, 232, 190, ${a})`); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const groupe = new T.Group(), halo = new T.SpriteMaterial({ map: texture(c), transparent: true, depthWrite: false, blending: T.AdditiveBlending, opacity: 0 });
  for (const [X, Y, Z, t] of [...POINTS.map(([X, Z]) => [X, 2.88, Z, .62]), [LISEUSE.x + LISEUSE.dx, 1.5, LISEUSE.z + LISEUSE.dz, .75], ...APPLIQUES.map(([X, Y]) => [X, Y + .02, 3.42, 1.05]), [1.72, 1.6, 3.2, 1.1], [-.6, 1.14, -2.8, .5], [DOUCHE.x, 2.88, DOUCHE.z, .6]]) { const s = new T.Sprite(halo); s.position.set(X, Y, Z); s.scale.setScalar(t); s.renderOrder = 6; s.raycast = () => {}; groupe.add(s); }
  /* La lumière douce qui tombe du plafond : un voile en cône, plus dense vers le haut */
  const H = 2.86, voile = new T.Mesh(new T.CylinderGeometry(.05, 1.12, H, 48, 1, true), new T.ShaderMaterial({ transparent: true, depthWrite: false, side: T.FrontSide, blending: T.AdditiveBlending, uniforms: { force: { value: 0 } },
    vertexShader: "varying vec3 vN, vV; varying float vY; void main() { vec4 m = modelMatrix * vec4(position, 1.); vN = mat3(modelMatrix) * normal; vV = cameraPosition - m.xyz; vY = uv.y; gl_Position = projectionMatrix * viewMatrix * m; }",
    fragmentShader: "uniform float force; varying vec3 vN, vV; varying float vY; void main() { vec2 n = normalize(vN.xz), v = normalize(vV.xz); float b = max(0., dot(n, v)); gl_FragColor = vec4(vec3(1., .9, .72), force * pow(b, 2.4) * (.045 + .2 * vY * vY) * smoothstep(0., .22, vY)); }" }));
  voile.position.set(DOUCHE.x, 2.88 - H / 2, DOUCHE.z); voile.renderOrder = 7; voile.raycast = () => {}; groupe.add(voile); groupe.visible = false; scene.add(groupe);
  const etat = { eteint: false, v: 0,
    basculer() { etat.eteint = !etat.eteint; demander(); return etat.eteint; },
    /* lit : on lit un document ou le mur, qui restent plus clairs ; moi : on est à la place de Thinh, sous la lumière */
    vivre(dt, lit, moi, net) {
      const but = etat.eteint ? 1 : 0, papier = lit ? .3 : 1; if (etat.v === but && etat.papier === papier && etat.moi === moi) return;
      etat.v = net ? but : but > etat.v ? Math.min(1, etat.v + dt / 1.1) : Math.max(0, etat.v - dt / .7); const p = etat.papier ?? 1; etat.papier = net || !etat.v ? papier : papier > p ? Math.min(papier, p + dt * .9) : Math.max(papier, p - dt * .9); etat.moi = moi;
      const e = etat.v * etat.v * (3 - 2 * etat.v); nuit.uNuit.value = e; nuit.uNuitPapier.value = e * etat.papier; halo.opacity = e; voile.material.uniforms.force.value = moi ? 0 : e; groupe.visible = e > 0; demander();
    } };
  return etat;
}
