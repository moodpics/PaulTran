# Site hommage à Paul Trân Van Thinh

Site statique (HTML, CSS, un peu de JavaScript), sans outil de construction. Il s'héberge gratuitement sur GitHub Pages.

## Contenu
- `index.html` : arrivée, choix de la version
- `accueil.html` : accueil (photo, dates, sa vie, les obsèques)
- `galerie.html` : photos de la famille + photos envoyées par les proches, avec visionneuse plein écran
- `discours.html` : les discours de la cérémonie
- `temoignages.html` : témoignages (avec photo ou PDF joint), livre d'or, formulaire
- `assets/contenu.js` : **le seul fichier à modifier au quotidien** (photos, témoignages, livre d'or, réglages)
- `assets/site.js`, `assets/style.css` : logique et style
- `assets/envoi.js` : envoi d'un mot (fichiers, publication, copie par e-mail), commun au Livre d'or classique et au bureau 3D (`assets/bureau/plume.js`)

Tout ce qui est surligné en jaune ou marqué [Exemple] est à remplacer avant publication.

## Version interactive (bureau en 3D)
`index.html` est l'arrivée, en deux moitiés : à gauche les deux portraits, le nom et les dates (version classique, `accueil.html`, où se trouvent les chapitres), à droite son bureau (version interactive, `bureau.html`). Dans les autres pages, « Accueil » mène à `accueil.html`.
- `assets/bureau/` : le code du bureau (three.js, sans outil de construction) et ses images. Photos et archives sont celles du site.
- `messages.js` lit le Livre d'or en direct, comme `mots-souvenirs.html`.
- Après un changement dans `assets/contenu.js`, `histoire.html` ou `discours.html` : `node assets/bureau/fabriquer-contenu.mjs`.
- Après tout changement dans `assets/bureau/` : augmenter les `?v=` dans `bureau.html`.
- Carnet de recettes de la cuisine : ses pages sont des photos, dans `assets/recettes/` ; la liste est dans `assets/bureau/recettes.js`.
- Le bureau est en français seulement.

## Messages et fichiers des visiteurs
1. Le visiteur choisit « livre d'or » (mot court) ou « témoignage » (texte long + photo/PDF facultatif, 10 Mo max).
2. Le fichier part sur Cloudinary (offre gratuite, préréglage d'envoi « unsigned », dossier `hommage-a-moderer`).
3. Le texte, avec le lien du fichier, part sur Formspree (offre gratuite) qui l'envoie par e-mail à la famille.
4. La famille relit et ajoute le message dans `assets/contenu.js`. Rien n'est publié automatiquement.

Pourquoi deux services : l'envoi de fichiers n'est pas inclus dans l'offre gratuite de Formspree (réservé aux offres payantes).

Activation : remplir `CONFIG` en haut de `assets/contenu.js`.

## Publier sur GitHub Pages
1. Créer un dépôt (par ex. `hommage-paul`) et y déposer ces fichiers.
2. Settings > Pages > Source : branche `main`, dossier `/ (root)`.
3. Le site est en ligne à `https://<compte>.github.io/hommage-paul/`.

Attention : sur un compte GitHub gratuit, le dépôt doit être public pour utiliser Pages. La balise `noindex` limite le référencement par les moteurs de recherche, mais le site reste accessible à quiconque a le lien.

## Code d'accès
Chaque page demande un code (empreinte SHA-256 dans `assets/code.js`, saisie insensible à la casse, redemandée à chaque visite (mémorisée seulement le temps de l'onglet)). C'est une barrière de discrétion, pas une protection : le dépôt est public, donc les textes et les photos restent lisibles directement sur GitHub ou par leur adresse.
Pour changer de code : remplacer `EMPREINTE` par le SHA-256 du nouveau code en majuscules.
