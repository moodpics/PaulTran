/* Dessin : papiers, bois, lavis et textes peints sur des canvas, puis utilisés comme textures. */
import * as T from "./three.module.min.js";

export const ENCRE = "#232222", GRIS = "#565452", PAPIER = "#fbfaf8";
let graine = 7;
export const alea = (a = 0, b = 1) => { graine = (graine * 16807) % 2147483647; return a + (graine / 2147483647) * (b - a); };
/* Ajouter quelque chose au décor sans changer le hasard de tout ce qui est dessiné ensuite */
export function aPart(f) { const g = graine, r = f(); graine = g; return r; }
export function toile(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; const x = c.getContext("2d"); x.imageSmoothingQuality = "high"; return [c, x]; }
export function texture(c, repete) {
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  if (repete) t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
}
/* Tache d'aquarelle : plusieurs contours irréguliers superposés, bord un peu plus foncé */
function tache(x, cx, cy, r, couleur, force) {
  const n = 22, rayons = Array.from({ length: n }, () => r * alea(.72, 1.15));
  for (let k = 0; k < 3; k++) {
    x.beginPath();
    for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, q = rayons[i % n] * (1 - k * .09) * alea(.97, 1.03); x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q); }
    x.closePath(); x.globalAlpha = force / 3; x.fillStyle = couleur; x.fill();
    if (!k) { x.globalAlpha = force * .4; x.strokeStyle = couleur; x.lineWidth = 2.5; x.stroke(); }
  }
  x.globalAlpha = 1;
}
export function lavis(w, h, base, teintes, { nombre = 26, force = .1, rayon = .22, grain = .05 } = {}) {
  const [c, x] = toile(w, h); x.fillStyle = base; x.fillRect(0, 0, w, h);
  for (let i = 0; i < nombre; i++) {
    const cx = alea(0, w), cy = alea(0, h), r = alea(.35, 1) * rayon * w, t = teintes[i % teintes.length], g = graine;
    for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) if (cx + dx > -r * 1.3 && cx + dx < w + r * 1.3 && cy + dy > -r * 1.3 && cy + dy < h + r * 1.3) { graine = g; tache(x, cx + dx, cy + dy, r, t, force); }
  }
  grainer(x, w, h, grain); return c;
}
let motif = null;
export function grainer(x, w, h, force) {
  if (!motif) {
    const [c, g] = toile(256, 256), d = g.createImageData(256, 256);
    for (let i = 0; i < d.data.length; i += 4) { const v = alea() < .5 ? 0 : 255; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = alea(0, 255); }
    g.putImageData(d, 0, 0); motif = c;
  }
  x.save(); x.globalAlpha = force; x.fillStyle = x.createPattern(motif, "repeat"); x.fillRect(0, 0, w, h); x.restore();
}
export function bois(base, veine, lattes = 0) {
  const W = 1024, H = 1024, c = lavis(W, H, base, [veine, "#ffffff", veine], { nombre: 18, force: .13, rayon: .3, grain: .04 }), x = c.getContext("2d");
  const bandes = lattes || 1, hb = H / bandes;
  for (let b = 0; b < bandes; b++) {
    x.save(); x.beginPath(); x.rect(0, b * hb, W, hb); x.clip();
    if (lattes) { x.globalAlpha = alea(.02, .2); x.fillStyle = alea() < .6 ? veine : "#ffffff"; x.fillRect(0, b * hb, W, hb); }
    for (let i = 0; i < (lattes ? 9 : 60); i++) {
      const y0 = b * hb + alea(0, hb), a = alea(2, 9), f = alea(.5, 1.6), p = alea(0, 6.28), deb = alea(-300, W), lon = alea(250, W * 1.3);
      x.globalAlpha = alea(.12, .4); x.strokeStyle = veine; x.lineWidth = alea(.8, 3); x.beginPath();
      for (let u = deb; u <= deb + lon; u += 16) x.lineTo(u, y0 + Math.sin(u / W * 6.283 * Math.round(f + 1) + p) * a);
      x.stroke();
    }
    x.restore();
    if (lattes) { x.globalAlpha = .75; x.strokeStyle = "#1c1b1b"; x.lineWidth = 3; x.beginPath(); x.moveTo(0, b * hb); x.lineTo(W, b * hb); const j = alea(100, W - 100); x.moveTo(j, b * hb); x.lineTo(j, (b + 1) * hb); x.stroke(); }
  }
  x.globalAlpha = 1; return c;
}
export function papier(x, w, h) {
  x.fillStyle = PAPIER; x.fillRect(0, 0, w, h);
  const g = x.createLinearGradient(0, 0, w, h); g.addColorStop(0, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(120,118,115,.04)"); x.fillStyle = g; x.fillRect(0, 0, w, h);
  grainer(x, w, h, .018);
}
export const police = (px, style = "", graisse = 400) => `${style} ${graisse} ${px}px "EB Garamond", Georgia, serif`;
/* Écrit un texte en revenant à la ligne ; rend la position sous le texte. */
export function ecrire(x, texte, X, Y, { taille = 60, style = "", graisse = 400, couleur = ENCRE, largeur = 1240, ligne = 1.18, align = "left", max = 99, suite = "…" } = {}) {
  x.font = police(taille, style, graisse); x.fillStyle = couleur; x.textAlign = align; x.textBaseline = "alphabetic";
  const lignes = [];
  for (const par of String(texte).split("\n")) {
    let l = "";
    for (const m of par.split(" ")) { const e = l ? l + " " + m : m; if (l && x.measureText(e).width > largeur) { lignes.push(l); l = m; } else l = e; }
    lignes.push(l);
  }
  if (lignes.length > max) { lignes.length = max; let d = lignes[max - 1]; while (d && x.measureText(d + suite).width > largeur) d = d.replace(/\s*\S+$/, ""); lignes[max - 1] = d.replace(/[\s,;:.]+$/, "") + suite; }
  lignes.forEach((l, i) => x.fillText(l, X, Y + taille * .8 + i * taille * ligne));
  return Y + lignes.length * taille * ligne;
}
export function filet(x, X, Y, w, e = 3, c = ENCRE) { x.fillStyle = c; x.fillRect(X, Y, w, e); }
/* Ombre douce posée sous une feuille (sans ctx.filter, absent de Safari) */
export function ombre() {
  const [c, x] = toile(256, 256); x.shadowColor = "rgba(0,0,0,.75)"; x.shadowBlur = 34; x.shadowOffsetX = 1000; x.fillRect(-1000 + 40, 40, 176, 176);
  return texture(c);
}
