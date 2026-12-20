/* Langue du site : français (par défaut) ou anglais.
   - Le choix se garde d'une page à l'autre (localStorage) et peut se forcer par ?lang=en / ?lang=fr.
   - Textes fixes : attribut data-en="…" sur l'élément (son contenu est remplacé en anglais),
     data-en-placeholder, data-en-aria (aria-label), data-en-href.
   - Discours : les traductions sont des éléments .trad (cachés en français).
   - Les messages des visiteurs ne sont jamais traduits. */
const LANGUE = (function () {
  let l = "fr";
  try {
    const p = new URLSearchParams(location.search).get("lang");
    if (p === "en" || p === "fr") localStorage.setItem("hommageLangue", p);
    l = localStorage.getItem("hommageLangue") === "en" ? "en" : "fr";
  } catch (e) {}
  document.documentElement.lang = l;
  document.documentElement.classList.toggle("en", l === "en");
  return l;
})();
const EN = LANGUE === "en";
function tr(fr, en) { return EN && en ? en : fr; }

/* Dates d'archives : « 3 avril 1976 » → « 3 April 1976 », « vers 1988 » → « c. 1988 » */
const MOIS_EN = { janvier: "January", février: "February", mars: "March", avril: "April", mai: "May", juin: "June", juillet: "July", août: "August", septembre: "September", octobre: "October", novembre: "November", décembre: "December" };
function dateTr(d) {
  if (!EN || !d) return d || "";
  return d.replace(/\bvers\b/, "c.").replace(/\b(janvier|février|mars|avril|mai|juin|juillet|août|septembre|octobre|novembre|décembre)\b/g, m => MOIS_EN[m]);
}

document.addEventListener("DOMContentLoaded", function () {
  if (EN) {
    document.querySelectorAll("[data-en]").forEach(el => { el.innerHTML = el.dataset.en; });
    document.querySelectorAll("[data-en-placeholder]").forEach(el => { el.placeholder = el.dataset.enPlaceholder; });
    document.querySelectorAll("[data-en-aria]").forEach(el => { el.setAttribute("aria-label", el.dataset.enAria); });
    document.querySelectorAll("[data-en-href]").forEach(el => { el.href = el.dataset.enHref; });
  }
  // Bouton de langue dans l'en-tête. Un simple lien : la page se recharge dans l'autre langue.
  const entete = document.querySelector("header.site .inner");
  if (entete) {
    const a = document.createElement("a");
    a.className = "choix-langue";
    a.href = location.pathname + "?lang=" + (EN ? "fr" : "en") + location.hash;
    a.lang = EN ? "fr" : "en";
    a.textContent = EN ? "Français" : "English";
    a.setAttribute("aria-label", EN ? "Lire le site en français" : "Read this site in English");
    entete.appendChild(a);
  }
});
