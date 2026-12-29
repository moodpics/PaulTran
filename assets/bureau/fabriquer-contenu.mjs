/* Fabrique contenu.js (photos, archives, récit et discours du bureau en 3D) à partir des pages du site.
   À relancer après un changement dans assets/contenu.js, histoire.html ou discours.html :
   node assets/bureau/fabriquer-contenu.mjs
   Les messages du Livre d'or n'y sont pas : messages.js les lit en direct. */
import fs from "node:fs"; import path from "node:path"; import vm from "node:vm";
const ici = import.meta.dirname, repo = path.resolve(ici, "../..");
const bac = {}; vm.runInNewContext(fs.readFileSync(repo + "/assets/contenu.js", "utf8") + ";this.r={GALERIE_FAMILLE,CHAPITRES}", bac);
const { GALERIE_FAMILLE: G, CHAPITRES } = bac.r;
const taille = f => { // dimensions d'un JPEG
  const b = fs.readFileSync(f); let i = 2;
  while (i < b.length) { const m = b[i + 1], l = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + l; }
};
const image = src => src.split("?")[0];
const sansAnglais = h => h.replace(/\s*<(p|h3|h4|blockquote|span|div)\b[^>]*class="[^"]*\btrad\b[^"]*"[^>]*>[\s\S]*?<\/\1>/g, "").replace(/<!--[\s\S]*?-->/g, "").replace(/ (id|tabindex|role|aria-expanded)="[^"]*"/g, "").trim();
const chapitres = CHAPITRES.map(c => ({
  titre: c.titre, annees: c.annees, lieux: c.lieux || "",
  photos: c.photos.map(n => { const p = G[n - 1], src = image(p.image); const [w, h] = taille(path.join(repo, src)); return { src, v: image(p.vignette), w, h, legende: p.legende, annee: p.annee, credit: p.credit || "" }; }),
  archives: c.archives.map(a => a.id ? { titre: a.titre, source: a.source, date: a.date, v: `assets/archives/v-${a.id}.jpg`, pages: Array.from({ length: a.pages }, (_, i) => `assets/archives/${a.id}-${i + 1}.jpg`) } : { titre: a.titre, source: a.source, date: a.date, lien: a.lien || "", texte: a.texte || "" })
}));
const hist = fs.readFileSync(repo + "/histoire.html", "utf8"), disc = fs.readFileSync(repo + "/discours.html", "utf8");
const entre = (s, a, b) => { const i = s.indexOf(a); const j = s.indexOf(">", i) + 1; return s.slice(j, s.indexOf(b, j)); };
const recit = sansAnglais(entre(hist, '<article class="discours feuille archive-texte"', "</article>"));
const discours = ["sebastien", "aurelie", "herve", "francoise", "joseph", "laurent"].map(id => { const h = sansAnglais(entre(disc, `<article class="discours feuille" tabindex="0" role="button" aria-expanded="false" id="discours-${id}"`, "</article>")); return { id, nom: h.match(/class="nom">([^<]+)/)[1], lien: h.match(/class="lien-parente">([^<]+)/)[1], html: h }; });
const ecrire = (n, v) => `export const ${n} = ${JSON.stringify(v, null, 1)};\n`;
fs.writeFileSync(path.join(ici, "contenu.js"), "/* Fabriqué par fabriquer-contenu.mjs à partir du site : ne pas modifier à la main. */\n" + ecrire("CHAPITRES", chapitres) + ecrire("RECIT", recit) + ecrire("DISCOURS", discours));
console.log(chapitres.map(c => [c.titre, c.photos.length, c.archives.length]), recit.length, discours.map(d => [d.nom, d.lien, d.html.length]));
