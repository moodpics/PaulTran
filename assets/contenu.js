/* =====================================================================
 * CONTENU DU SITE : c'est le seul fichier à modifier au quotidien.
 * Pour ajouter un élément : copier un bloc { ... }, le coller en haut
 * de la liste concernée, le remplir. Les éléments [Exemple] sont à supprimer.
 * ===================================================================== */

/* Services utilisés par le formulaire (laisser vide tant que non configuré) */
const CONFIG = {
  // Formspree : reçoit le texte des messages et vous l'envoie par e-mail.
  adresseFormulaire: "https://formspree.io/f/myejngkw",          // ex. "https://formspree.io/f/abcdwxyz"
  // Cloudinary : reçoit les photos et documents envoyés par les visiteurs.
  cloudinaryCompte: "",           // ex. "hommage-paul"
  cloudinaryPreset: "",           // préréglage d'envoi « unsigned »
  tailleMaxMo: 10,
  // Firebase Firestore : les messages s'affichent aussitôt envoyés (collection « messages »).
  firebaseCle: "AIzaSyAODzrfjseXzkOzsaS76kQ70w3flEk2jnQ",                // apiKey
  firebaseProjet: "hommage-tvt"              // projectId
};

/* Galerie de la famille : photos tirées du « Cahier de photos », dans l'ordre du cahier */
const GALERIE_FAMILLE = [
  {"image": "assets/galerie/cahier-01.jpg", "vignette": "assets/galerie/v-cahier-01.jpg", "legende": "Paul Trân adolescent à Saïgon", "annee": ""},
  {"image": "assets/galerie/cahier-02.jpg", "vignette": "assets/galerie/v-cahier-02.jpg", "legende": "Trân van Truc, le père et Vo Thi My, la mère", "annee": ""},
  {"image": "assets/galerie/cahier-03.jpg", "vignette": "assets/galerie/v-cahier-03.jpg", "legende": "Lycée Pétrus Ký à Saïgon où Trân a étudié", "annee": ""},
  {"image": "assets/galerie/cahier-04.jpg", "vignette": "assets/galerie/v-cahier-04.jpg", "legende": "Théâtre Municipal de Saïgon où Trân a joué le rôle du CID de Corneille lorsqu’il était encore à l’école", "annee": ""},
  {"image": "assets/galerie/cahier-05.jpg", "vignette": "assets/galerie/v-cahier-05.jpg", "legende": "Saïgon rue du Catinat", "annee": ""},
  {"image": "assets/galerie/cahier-06.jpg", "vignette": "assets/galerie/v-cahier-06.jpg", "legende": "Le cinéma Le Majestic à Saïgon où le père de Trân se rendait une fois par semaine, toujours assis à la même place. C’est Trân qui allait lui acheter le ticket mais sans jamais pouvoir y entrer.", "annee": ""},
  {"image": "assets/galerie/cahier-07.jpg", "vignette": "assets/galerie/v-cahier-07.jpg", "legende": "Troupes d'occupation japonaises à bicyclette à Saïgon", "annee": "1942"},
  {"image": "assets/galerie/cahier-08.jpg", "vignette": "assets/galerie/v-cahier-08.jpg", "legende": "L'Île-de-France sur lequel Trân a voyagé avec des soldats dans la cale de Saïgon jusqu’à Toulon en passant par Ceylan, Aden, le Canal de Suez et Pompéi", "annee": ""},
  {"image": "assets/galerie/cahier-09.jpg", "vignette": "assets/galerie/v-cahier-09.jpg", "legende": "Collège Cévenol situé au Chambon-sur-Lignon en Haute-Loire où Trân a étudié à peine arrivé en France", "annee": ""},
  {"image": "assets/galerie/cahier-10.jpg", "vignette": "assets/galerie/v-cahier-10.jpg", "legende": "Le professeur de philosophie Paul Ricoeur qui va marquer Trân à vie au Collège Cévenol", "annee": ""},
  {"image": "assets/galerie/cahier-11.jpg", "vignette": "assets/galerie/v-cahier-11.jpg", "legende": "Les parents assis, de gauche à droite debout Agnès, Thinh et Lan", "annee": "1954"},
  {"image": "assets/galerie/cahier-12.jpg", "vignette": "assets/galerie/v-cahier-12.jpg", "legende": "Paul Trân de sa chambre de bonne durant ses études, avenue de l’Observatoire à Paris", "annee": ""},
  {"image": "assets/galerie/cahier-13.jpg", "vignette": "assets/galerie/v-cahier-13.jpg", "legende": "21 juin 1954 – Mariage avec Paule Vimon", "annee": "1954"},
  {"image": "assets/galerie/cahier-14.jpg", "vignette": "assets/galerie/v-cahier-14.jpg", "legende": "André Philip, farouche partisan du tiers monde et militant passionné de la construction européenne qui deviendra le mentor de Paul Trân. « C’est lui qui m’a donné une seconde naissance »", "annee": ""},
  {"image": "assets/galerie/cahier-15.jpg", "vignette": "assets/galerie/v-cahier-15.jpg", "legende": "Journaliste aux « Nouvelles de l’Europe » auprès d’André Philip", "annee": "1956"},
  {"image": "assets/galerie/cahier-16.jpg", "vignette": "assets/galerie/v-cahier-16.jpg", "legende": "Laurence Trân, sa première fille", "annee": ""},
  {"image": "assets/galerie/cahier-17.jpg", "vignette": "assets/galerie/v-cahier-17.jpg", "legende": "Avec Maria Vittorio di Martino à la deuxième conférence de la CNUCED", "annee": "1968"},
  {"image": "assets/galerie/cahier-18.jpg", "vignette": "assets/galerie/v-cahier-18.jpg", "legende": "Equipe négociation textiles en visite en Allemagne. A droite de Trân, Camille Blum, secrétaire général du textile et habillement européen.", "annee": "1978"},
  {"image": "assets/galerie/cahier-19.jpg", "vignette": "assets/galerie/v-cahier-19.jpg", "legende": "Visite usine Levi Strauss en Belgique près de Gand", "annee": "1979"},
  {"image": "assets/galerie/cahier-20.jpg", "vignette": "assets/galerie/v-cahier-20.jpg", "legende": "Conférence sur les Préférences Tarifaires Généralisées", "annee": "1973"},
  {"image": "assets/galerie/cahier-21.jpg", "vignette": "assets/galerie/v-cahier-21.jpg", "legende": "Décoration thaïlandaise “Eléphant Blanc” remise par l’Ambassadeur Sanopianbut Somboon", "annee": "1972"},
  {"image": "assets/galerie/cahier-22.jpg", "vignette": "assets/galerie/v-cahier-22.jpg", "legende": "Thinh et Brigitte dans les Alpes", "annee": ""},
  {"image": "assets/galerie/cahier-23.jpg", "vignette": "assets/galerie/v-cahier-23.jpg", "legende": "Avec Brigitte lors d’un voyage au Tibet", "annee": "1980"},
  {"image": "assets/galerie/cahier-24.jpg", "vignette": "assets/galerie/v-cahier-24.jpg", "legende": "Ferme « Vecchio », lieu-dit Le Bout-du-Monde à Vessy", "annee": ""},
  {"image": "assets/galerie/cahier-25.jpg", "vignette": "assets/galerie/v-cahier-25.jpg", "legende": "Au bureau à la Représentation Permanente de la CEE à Genève", "annee": "vers 1981"},
  {"image": "assets/galerie/cahier-26.jpg", "vignette": "assets/galerie/v-cahier-26.jpg", "legende": "Photo dédicacée par Etienne Davignon en reconnaissance de « l’aventure textile »", "annee": "1985"},
  {"image": "assets/galerie/cahier-27.jpg", "vignette": "assets/galerie/v-cahier-27.jpg", "legende": "Parents de Paul en France", "annee": ""},
  {"image": "assets/galerie/cahier-28.jpg", "vignette": "assets/galerie/v-cahier-28.jpg", "legende": "Photo de famille à Vessy", "annee": "1988"},
  {"image": "assets/galerie/cahier-29.jpg", "vignette": "assets/galerie/v-cahier-29.jpg", "legende": "Centre William-Rappard, siège de l’OMC à Genève", "annee": ""},
  {"image": "assets/galerie/cahier-30.jpg", "vignette": "assets/galerie/v-cahier-30.jpg", "legende": "Brigitte et Arthur Dunkel Directeur Général du GATT", "annee": ""},
  {"image": "assets/galerie/cahier-31.jpg", "vignette": "assets/galerie/v-cahier-31.jpg", "legende": "L’équipe de négociation de Trân de gauche à droite Karl Falkenberg, Jean-Jacques Boufflet, Lars Berner, Helmut Stadler, Trân et John Beck", "annee": ""},
  {"image": "assets/galerie/cahier-32.jpg", "vignette": "assets/galerie/v-cahier-32.jpg", "legende": "Peter Sutherland, Directeur Général du GATT en réunion dans la fameuse Green Room", "annee": ""},
  {"image": "assets/galerie/cahier-33.jpg", "vignette": "assets/galerie/v-cahier-33.jpg", "legende": "En session des Parties Contractantes au Centre International des Conférences de Genève (CICG)", "annee": ""},
  {"image": "assets/galerie/cahier-34.jpg", "vignette": "assets/galerie/v-cahier-34.jpg", "legende": "En conférence", "annee": ""},
  {"image": "assets/galerie/cahier-35.jpg", "vignette": "assets/galerie/v-cahier-35.jpg", "legende": "Interviewé par un journaliste de Europe 1 lors des négociations de l’Uruguay Round", "annee": ""},
  {"image": "assets/galerie/cahier-36.jpg", "vignette": "assets/galerie/v-cahier-36.jpg", "legende": "À Vessy avec Kika de la Garza, membre du Congrès Démocrate des Etats-Unis et François Guillaume, Ministre français de l’Agriculture", "annee": "1990"},
  {"image": "assets/galerie/cahier-37.jpg", "vignette": "assets/galerie/v-cahier-37.jpg", "legende": "Carla Anderson Hills, United States Trade Representative (USTR)", "annee": ""},
  {"image": "assets/galerie/cahier-38.jpg", "vignette": "assets/galerie/v-cahier-38.jpg", "legende": "Portrait de Paul Trân Van Thinh", "annee": "", "credit": "© Organisation mondiale du commerce"},
  {"image": "assets/galerie/cahier-39.jpg", "vignette": "assets/galerie/v-cahier-39.jpg", "legende": "3 juillet 1992 – Remise de l’Ordre de la Légion d’Honneur et de Commandeur dans l’Ordre du Mérite Agricole à Paris", "annee": "1992"},
  {"image": "assets/galerie/cahier-40.jpg", "vignette": "assets/galerie/v-cahier-40.jpg", "legende": "Une des centaines interminables réunions durant l’Uruguay Round", "annee": "", "credit": "© Organisation mondiale du commerce"},
  {"image": "assets/galerie/cahier-41.jpg", "vignette": "assets/galerie/v-cahier-41.jpg", "legende": "Avec Peter Sutherland, dernier Directeur Général de l’OMC", "annee": "1994"},
  {"image": "assets/galerie/cahier-42.jpg", "vignette": "assets/galerie/v-cahier-42.jpg", "legende": "11 février 1994 – Inauguration de la Salle Paul Trân dans les bureaux du Conseil de l’Union Européenne", "annee": "1994"},
  {"image": "assets/galerie/cahier-43.jpg", "vignette": "assets/galerie/v-cahier-43.jpg", "legende": "Mariage au “Moulin de Valaurie – le Colombier » dans la Drôme Provençale", "annee": "2000"},
  {"image": "assets/galerie/cahier-44.jpg", "vignette": "assets/galerie/v-cahier-44.jpg", "legende": "15 décembre 1993 – Conclusion du Cycle de l’Uruguay dans le Centre International de Conférences à Genève", "annee": "1993", "credit": "© Organisation mondiale du commerce"},
  {"image": "assets/galerie/cahier-45.jpg", "vignette": "assets/galerie/v-cahier-45.jpg", "legende": "20 novembre 2009 – Avec le Premier Ministre Wen Jiabao", "annee": "2009"},
  {"image": "assets/galerie/cahier-46.jpg", "vignette": "assets/galerie/v-cahier-46.jpg", "legende": "Avec Phan Van Dông Premier Ministre du Viêtnam de 1954 à 1976 Palais Doumer à Hanoï", "annee": ""},
  {"image": "assets/galerie/cahier-47.jpg", "vignette": "assets/galerie/v-cahier-47.jpg", "legende": "Inauguration d'une vidéothèque à Saïgon", "annee": "1991"},
  {"image": "assets/galerie/cahier-48.jpg", "vignette": "assets/galerie/v-cahier-48.jpg", "legende": "A Hanoï avec le Général GIAP, vainqueur des Français à Diên Biên Phu en 1954", "annee": ""},
  {"image": "assets/galerie/cahier-49.jpg", "vignette": "assets/galerie/v-cahier-49.jpg", "legende": "Nông Duc Manh, Secrétaire Général du Parti Communiste Viêtnamien", "annee": "2000"},
  {"image": "assets/galerie/cahier-50.jpg", "vignette": "assets/galerie/v-cahier-50.jpg", "legende": "Réception d'adieux pour Arthur Dunkel en présence de B. K. Zutshi, Ambassadeur de l’Inde", "annee": "1993", "credit": "© Organisation mondiale du commerce"},
  {"image": "assets/galerie/cahier-51.jpg", "vignette": "assets/galerie/v-cahier-51.jpg", "legende": "Signature à Marrakech de la création de l'OMC avec Peter Sutherland", "annee": "1995", "credit": "© Organisation mondiale du commerce"},
  {"image": "assets/galerie/cahier-52.jpg", "vignette": "assets/galerie/v-cahier-52.jpg", "legende": "15 avril 1994 – Signature par Mickey Kantor, USTR américain, des accords de Marrakech instituant l'OMC", "annee": "1994", "credit": "© Organisation mondiale du commerce"},
  {"image": "assets/galerie/cahier-53.jpg", "vignette": "assets/galerie/v-cahier-53.jpg", "legende": "Signature des accords de l'OMC à Marrakech en présence du Roi du Maroc Hassan II, lors d'une très froide soirée", "annee": "1994", "credit": "© Organisation mondiale du commerce"},
  {"image": "assets/galerie/cahier-54.jpg", "vignette": "assets/galerie/v-cahier-54.jpg", "legende": "Bill Clinton à la Maison Blanche juste après la signature par le Sénat américain des accords de l'OMC", "annee": "1994"},
  {"image": "assets/galerie/cahier-55.jpg", "vignette": "assets/galerie/v-cahier-55.jpg", "legende": "Le Centre international de conférences de Genève (CICG)", "annee": "", "credit": "© Organisation mondiale du commerce"},
  {"image": "assets/galerie/cahier-56.jpg", "vignette": "assets/galerie/v-cahier-56.jpg", "legende": "Ouverture du procès de José Bové à Millau", "annee": "2000"},
  {"image": "assets/galerie/cahier-57.jpg", "vignette": "assets/galerie/v-cahier-57.jpg", "legende": "30 novembre 1999 – Démonstration monstre à Seattle des altermondialistes", "annee": "1999"},
  {"image": "assets/galerie/cahier-58.jpg", "vignette": "assets/galerie/v-cahier-58.jpg", "legende": "« Le Moulin de Valaurie » dans la Drôme Provençale", "annee": "1985-2001"},
  {"image": "assets/galerie/cahier-59.jpg", "vignette": "assets/galerie/v-cahier-59.jpg", "legende": "Avenue Lepoutre à Bruxelles", "annee": "2004"},
  {"image": "assets/galerie/cahier-60.jpg", "vignette": "assets/galerie/v-cahier-60.jpg", "legende": "La famille Trân au complet. 92 années d’écart entre Thinh et ses deux petits-enfants.", "annee": "2021"}
];

/* Chapitres de l'accueil : la galerie est découpée en périodes de vie.
   photos : numéros des photos de GALERIE_FAMILLE (1 = cahier-01), dans l'ordre d'affichage.
   archives : articles et lettres. id = début des fichiers dans assets/archives/ (id-1.jpg, id-2.jpg…),
   pages = nombre de pages. { texte: "texte-histoire" } = texte affiché comme une feuille. */
const CHAPITRES = [
  { titre: "Cochinchine", annees: "1929 – 1946",
    photos: [1, 2, 3, 4, 5, 6, 7, 8],
    archives: [
      { id: "guerilla", pages: 1, titre: "« Ex-Vietnamese Guerilla Is Now a Top Eurocrat »", source: "Far Eastern Economic Review", date: "11 novembre 1993" }
    ] },
  { titre: "La France", annees: "1946 – 1958",
    photos: [9, 10, 11, 12, 13, 14, 15],
    archives: [
      { id: "leenhardt", pages: 1, titre: "Lettre du pasteur Leenhardt, directeur du Collège Cévenol", source: "", date: "1965" },
      { id: "sciencespo", pages: 3, titre: "Certificats de l'Institut d'études politiques de Paris", source: "Sciences Po", date: "1954 – 1955" },
      { id: "chirac", pages: 1, titre: "« Cher Ami » : lettre de Jacques Chirac, son condisciple à Sciences Po", source: "Le Président de la République", date: "19 juin 2003" }
    ] },
  { titre: "Bruxelles", annees: "1958 – 1979",
    photos: [16, 17, 18, 19, 20, 21],
    archives: [
      { id: "businessstandard", pages: 3, titre: "« Chance for textiles in GSP »", source: "Business Standard, Hong Kong", date: "3 avril 1976" },
      { id: "lacroix1977", pages: 1, titre: "« Tran Van Thinh : des accords cousus main »", source: "La Croix", date: "16 décembre 1977" },
      { id: "lemonde1980", pages: 1, titre: "« M. Tran Van Thinh, champion de l'AMF »", source: "Le Monde", date: "2 septembre 1980" }
    ] },
  { titre: "Genève, le GATT", annees: "1979 – 1994",
    photos: [22, 23, 30, 24, 25, 26, 27, 28, 29, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 50, 44, 41, 42, 51, 52, 53, 54, 55],
    archives: [
      { id: "denman", pages: 1, titre: "Avec Roy Denman, et son mot sur la photo parue dans le New York Times", source: "", date: "29 novembre 1982" },
      { id: "express1986", pages: 2, titre: "« Tran Van Thinh l'Européen »", source: "L'Express", date: "10 octobre 1986" },
      { id: "reforme", pages: 2, titre: "« Vers l'Europe de la seconde génération, celle de tous les citoyens »", source: "Réforme", date: "vers 1988" },
      { id: "lacroix-vifargent", pages: 1, titre: "« Paul Tran Van Thinh, vif-argent de l'Europe »", source: "La Croix", date: "vers 1988" },
      { id: "antirambo", pages: 1, titre: "« Paul Trân, l'anti-Rambo du commerce mondial »", source: "Interview", date: "" },
      { id: "delagarza", pages: 1, titre: "Lettre de Kika de la Garza, président de la commission de l'agriculture du Congrès américain", source: "", date: "12 février 1990" },
      { id: "voyeur", pages: 2, titre: "« Voyeur, protestant, asiatique… et ambassadeur de la CEE au GATT »", source: "", date: "2 décembre 1990" },
      { id: "plaidoyer", pages: 2, titre: "« Plaidoyer pour un accord au GATT »", source: "Presse d'Eure-et-Loir", date: "31 janvier 1992" },
      { id: "legiondhonneur", pages: 4, titre: "Son discours pour la Légion d'honneur et le Mérite agricole", source: "", date: "3 juillet 1992" },
      { id: "tribunegeneve", pages: 1, titre: "« Rendons l'Europe aux citoyens », tribune de Paul", source: "Tribune de Genève", date: "2 octobre 1992" },
      { id: "expansion1993", pages: 2, titre: "« Une journée ordinaire de M. Tran »", source: "L'Expansion", date: "décembre 1993" },
      { id: "barnier", pages: 1, titre: "Lettre de Michel Barnier, ministre de l'Environnement", source: "", date: "21 janvier 1994" },
      { id: "nihonkeizai", pages: 2, titre: "« Retirement of Veteran GATT Ambassador »", source: "Nihon Keizai Shimbun", date: "7 mars 1994" },
      { id: "monsieureurope", pages: 2, titre: "« Monsieur Europe quitte Genève »", source: "Courrier du personnel", date: "1994" },
      { id: "delors", pages: 1, titre: "Titre de Directeur général honoraire, signé Jacques Delors", source: "Commission européenne", date: "8 juin 1994" },
      { id: "sutherland", pages: 1, titre: "« A true architect of the Uruguay Round » : dédicace de Peter Sutherland", source: "", date: "3 novembre 1994" }
    ] },
  { titre: "Le Viêtnam et la paix", annees: "1994 – 2026",
    photos: [47, 46, 48, 57, 49, 43, 56, 58, 59, 45, 60],
    archives: [
      { id: "presse-vietnam", pages: 1, titre: "« Một bầu tâm sự nóng hổi »", source: "Thời báo Kinh tế Việt Nam", date: "septembre 1994" },
      { id: "ambassadorsjourney", pages: 1, titre: "« Ambassador's journey »", source: "Vietnam Investment Review", date: "novembre 1995" },
      { id: "tendances1999", pages: 2, titre: "« Van-Thinh Trân, la voix surprenante du sage »", source: "Tendances", date: "16 décembre 1999" },
      { texte: "texte-histoire", titre: "« L'histoire d'une vie », son texte", source: "Hanoï", date: "septembre 2013" },
      { id: "rocard", pages: 1, titre: "Invitation à l'Élysée pour la Grand-Croix de Michel Rocard", source: "", date: "9 octobre 2015" },
      { id: "livre", pages: 2, titre: "« Paul Trân, le prodigieux destin d'un maquisard de Cochinchine », par Louis Frère", source: "Frères Édition", date: "2022" }
    ] }
];

/* Photos et documents envoyés par les proches (après relecture), page « Mots et souvenirs ».
   Photo : { image: "lien", legende: "…" }   Document : { document: "lien du PDF", legende: "…" } */
const GALERIE_PROCHES = [
];

/* Mots et souvenirs : messages affichés en post-it (du plus récent au plus ancien).
   Modèle :
  { prenom: "Marie", nom: "Dupont", rencontre_date: "1985", rencontre_lieu: "Genève",
    date: "2026-12-20", texte: "Premier paragraphe.
Deuxième paragraphe.",
    image: "" }   // facultatif : photo jointe au message
*/
const MESSAGES = [
];
