/* Un texte plus long que son papier : il défile à l'intérieur de la page ou du mot, là où il est posé. */
import { police, ENCRE, GRIS } from "./dessin.js";

export class Rouleau {
  /* r : [x, y, largeur, hauteur] de la fenêtre de texte, en pixels du papier */
  constructor(r) { this.r = r; this.pos = 0; this.lignes = []; this.total = 0; }
  /* blocs : { t, taille, style, graisse, couleur, align, retrait, puce, apres } ou { im, h, apres } */
  composer(x, blocs) {
    const L = this.r[2] - 34; let y = 0; this.lignes = [];
    for (const b of blocs) {
      if (b.im) { this.lignes.push({ im: b.im, y, h: b.h, l: b.h * b.im.width / b.im.height }); y += b.h + (b.apres ?? 30); continue; }
      const { taille = 54, style = "", graisse = 400, couleur = ENCRE, align = "left", retrait = 0, interligne = 1.28 } = b, f = police(taille, style, graisse), h = taille * interligne; x.font = f;
      const poser = t => { this.lignes.push({ t, f, y, h, couleur, taille, x: align === "right" ? L : align === "center" ? L / 2 : retrait, align }); y += h; };
      if (b.puce) this.lignes.push({ t: "•", f, y, h, couleur, taille, x: retrait - taille * .6, align: "left" });
      for (const par of String(b.t).split("\n")) { let l = ""; for (const m of par.split(" ")) { const e = l ? l + " " + m : m; if (l && x.measureText(e).width > L - retrait) { poser(l); l = m; } else l = e; } poser(l); }
      y += b.apres ?? taille * .45;
    }
    this.total = y; return this;
  }
  get max() { return Math.max(0, this.total - this.r[3]); }
  get part() { return this.max ? this.pos / this.max : 0; }
  /* papier : le canvas ; fond : ce qui repeint le papier nu ; fait : prévenir que l'image a changé */
  attacher(x, fond, fait) { this.x = x; this.fond = fond; this.fait = fait; this.dessiner(); return this; }
  dessiner() {
    const { x, r: [X, Y, W, H] } = this; x.save(); x.beginPath(); x.rect(X - 12, Y, W + 24, H); x.clip(); this.fond();
    x.textBaseline = "alphabetic";
    for (const l of this.lignes) { const y = Y + l.y - this.pos; if (y > Y + H || y + l.h < Y) continue;
      /* Le texte pâlit là où il continue ; le curseur montre où l'on en est */
      const haut = this.pos > 2 ? (y + l.h * .7 - Y) / 90 : 1, bas = this.pos < this.max - 2 ? (Y + H - y - l.h * .5) / 130 : 1; x.globalAlpha = l.im ? 1 : Math.max(.06, Math.min(1, haut, bas));
      if (l.im) x.drawImage(l.im, X + (W - 34 - l.l) / 2, y, l.l, l.h); else { x.font = l.f; x.fillStyle = l.couleur; x.textAlign = l.align; x.fillText(l.t, X + l.x, y + l.taille * .86); } }
    x.globalAlpha = 1;
    if (this.max) { const h = Math.max(90, H * H / this.total), y = Y + (H - h) * this.part; x.fillStyle = "rgba(35,34,34,.12)"; x.fillRect(X + W - 7, Y, 6, H); x.fillStyle = GRIS; x.beginPath(); x.roundRect(X + W - 10, y, 12, h, 6); x.fill(); }
    x.restore(); this.fait?.();
  }
  /* Avance de d pixels ; rend faux si l'on est déjà au bout */
  defiler(d) { const p = Math.max(0, Math.min(this.max, this.pos + d)); if (Math.abs(p - this.pos) < .5) return false; this.pos = p; this.dessiner(); return true; }
}
/* Découpe un texte mis en forme (HTML du site) en blocs à composer */
export function blocsDe(html, taille) {
  const d = new DOMParser().parseFromString(html.replace(/<br\s*\/?>/g, "\n"), "text/html"), b = [];
  for (const e of d.querySelectorAll("p, li, blockquote")) { const t = e.textContent.trim().replace(/[ \t]+/g, " ").replace(/ ?\n ?/g, "\n"); if (!t || e.matches(".par-auteur")) continue;
    b.push(e.matches("li") ? { t, taille, puce: true, retrait: taille } : e.matches("blockquote") ? { t, taille, style: "italic", retrait: taille * .8 } : e.matches(".auteur, .signature-texte") ? { t, taille: taille * .9, style: "italic", couleur: GRIS } : { t, taille }); }
  return b;
}
