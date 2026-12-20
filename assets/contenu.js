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
  cloudinaryCompte: "phnizrrw",   // nom du compte (cloud name)
  cloudinaryPreset: "hommage-paul", // préréglage d'envoi « unsigned » (dossier hommage-a-moderer)
  tailleMaxMo: 10,
  // Firebase Firestore : les messages s'affichent aussitôt envoyés (collection « messages »).
  firebaseCle: "AIzaSyAODzrfjseXzkOzsaS76kQ70w3flEk2jnQ",                // apiKey
  firebaseProjet: "hommage-tvt"              // projectId
};

/* Galerie de la famille : photos tirées du « Cahier de photos », dans l'ordre du cahier */
const GALERIE_FAMILLE = [
  {"image": "assets/galerie/cahier-01.jpg", "vignette": "assets/galerie/v-cahier-01.jpg", "legende": "Paul Trân adolescent à Saïgon", "legende_en": "Paul Trân as a teenager in Saigon", "annee": ""},
  {"image": "assets/galerie/cahier-02.jpg", "vignette": "assets/galerie/v-cahier-02.jpg", "legende": "Trân van Truc, le père et Vo Thi My, la mère", "legende_en": "Trân van Truc, his father, and Vo Thi My, his mother", "annee": ""},
  {"image": "assets/galerie/cahier-03.jpg", "vignette": "assets/galerie/v-cahier-03.jpg", "legende": "Lycée Pétrus Ký à Saïgon où Trân a étudié", "legende_en": "Pétrus Ký high school in Saigon, where Trân studied", "annee": ""},
  {"image": "assets/galerie/cahier-04.jpg", "vignette": "assets/galerie/v-cahier-04.jpg", "legende": "Théâtre Municipal de Saïgon où Trân a joué le rôle du CID de Corneille lorsqu’il était encore à l’école", "legende_en": "Saigon Municipal Theatre, where Trân played the title role in Corneille's Le Cid while still at school", "annee": ""},
  {"image": "assets/galerie/cahier-05.jpg", "vignette": "assets/galerie/v-cahier-05.jpg", "legende": "Saïgon rue du Catinat", "legende_en": "Rue Catinat, Saigon", "annee": ""},
  {"image": "assets/galerie/cahier-06.jpg", "vignette": "assets/galerie/v-cahier-06.jpg", "legende": "Le cinéma Le Majestic à Saïgon où le père de Trân se rendait une fois par semaine, toujours assis à la même place. C’est Trân qui allait lui acheter le ticket mais sans jamais pouvoir y entrer.", "legende_en": "The Majestic cinema in Saigon, where Trân's father went once a week, always in the same seat. Trân bought his ticket for him but was never allowed in.", "annee": ""},
  {"image": "assets/galerie/cahier-07.jpg", "vignette": "assets/galerie/v-cahier-07.jpg", "legende": "Troupes d'occupation japonaises à bicyclette à Saïgon", "legende_en": "Japanese occupation troops on bicycles in Saigon", "annee": "1942"},
  {"image": "assets/galerie/cahier-08.jpg", "vignette": "assets/galerie/v-cahier-08.jpg", "legende": "L'Île-de-France sur lequel Trân a voyagé avec des soldats dans la cale de Saïgon jusqu’à Toulon en passant par Ceylan, Aden, le Canal de Suez et Pompéi", "legende_en": "The Île-de-France, on which Trân sailed with soldiers in the hold from Saigon to Toulon, by way of Ceylon, Aden, the Suez Canal and Pompeii", "annee": ""},
  {"image": "assets/galerie/cahier-09.jpg", "vignette": "assets/galerie/v-cahier-09.jpg", "legende": "Collège Cévenol situé au Chambon-sur-Lignon en Haute-Loire où Trân a étudié à peine arrivé en France", "legende_en": "Collège Cévenol at Le Chambon-sur-Lignon, Haute-Loire, where Trân studied as soon as he arrived in France", "annee": ""},
  {"image": "assets/galerie/cahier-10.jpg", "vignette": "assets/galerie/v-cahier-10.jpg", "legende": "Le professeur de philosophie Paul Ricoeur qui va marquer Trân à vie au Collège Cévenol", "legende_en": "The philosophy teacher Paul Ricoeur, who left a lifelong mark on Trân at Collège Cévenol", "annee": ""},
  {"image": "assets/galerie/cahier-11.jpg", "vignette": "assets/galerie/v-cahier-11.jpg", "legende": "Les parents assis, de gauche à droite debout Agnès, Thinh et Lan", "legende_en": "His parents seated; standing, from left to right, Agnès, Thinh and Lan", "annee": "1954"},
  {"image": "assets/galerie/cahier-12.jpg", "vignette": "assets/galerie/v-cahier-12.jpg", "legende": "Paul Trân de sa chambre de bonne durant ses études, avenue de l’Observatoire à Paris", "legende_en": "Paul Trân in his maid's room during his studies, avenue de l'Observatoire, Paris", "annee": ""},
  {"image": "assets/galerie/cahier-13.jpg", "vignette": "assets/galerie/v-cahier-13.jpg", "legende": "21 juin 1954 – Mariage avec Paule Vimon", "legende_en": "21 June 1954 – Marriage to Paule Vimon", "annee": "1954"},
  {"image": "assets/galerie/cahier-14.jpg", "vignette": "assets/galerie/v-cahier-14.jpg", "legende": "André Philip, farouche partisan du tiers monde et militant passionné de la construction européenne qui deviendra le mentor de Paul Trân. « C’est lui qui m’a donné une seconde naissance »", "legende_en": "André Philip, fierce champion of the developing world and passionate builder of Europe, who became Paul Trân's mentor. “He gave me a second birth”", "annee": ""},
  {"image": "assets/galerie/cahier-15.jpg", "vignette": "assets/galerie/v-cahier-15.jpg", "legende": "Journaliste aux « Nouvelles de l’Europe » auprès d’André Philip", "legende_en": "Journalist at “Les Nouvelles de l'Europe” alongside André Philip", "annee": "1956"},
  {"image": "assets/galerie/cahier-16.jpg", "vignette": "assets/galerie/v-cahier-16.jpg", "legende": "Laurence Trân, sa première fille", "legende_en": "Laurence Trân, his first daughter", "annee": ""},
  {"image": "assets/galerie/cahier-17.jpg", "vignette": "assets/galerie/v-cahier-17.jpg", "legende": "Avec Maria Vittorio di Martino à la deuxième conférence de la CNUCED", "legende_en": "With Maria Vittorio di Martino at the second UNCTAD conference", "annee": "1968"},
  {"image": "assets/galerie/cahier-18.jpg", "vignette": "assets/galerie/v-cahier-18.jpg", "legende": "Equipe négociation textiles en visite en Allemagne. A droite de Trân, Camille Blum, secrétaire général du textile et habillement européen.", "legende_en": "The textile negotiating team visiting Germany. On Trân's right, Camille Blum, secretary-general of the European textile and clothing industry.", "annee": "1978"},
  {"image": "assets/galerie/cahier-19.jpg", "vignette": "assets/galerie/v-cahier-19.jpg", "legende": "Visite usine Levi Strauss en Belgique près de Gand", "legende_en": "Visit to a Levi Strauss factory near Ghent, Belgium", "annee": "1979"},
  {"image": "assets/galerie/cahier-20.jpg", "vignette": "assets/galerie/v-cahier-20.jpg", "legende": "Conférence sur les Préférences Tarifaires Généralisées", "legende_en": "Conference on the Generalised System of Preferences", "annee": "1973"},
  {"image": "assets/galerie/cahier-21.jpg", "vignette": "assets/galerie/v-cahier-21.jpg", "legende": "Décoration thaïlandaise “Eléphant Blanc” remise par l’Ambassadeur Sanopianbut Somboon", "legende_en": "Thai “White Elephant” decoration presented by Ambassador Sanopianbut Somboon", "annee": "1972"},
  {"image": "assets/galerie/cahier-22.jpg", "vignette": "assets/galerie/v-cahier-22.jpg", "legende": "Thinh et Brigitte dans les Alpes", "legende_en": "Thinh and Brigitte in the Alps", "annee": ""},
  {"image": "assets/galerie/cahier-23.jpg", "vignette": "assets/galerie/v-cahier-23.jpg", "legende": "Avec Brigitte lors d’un voyage au Tibet", "legende_en": "With Brigitte on a trip to Tibet", "annee": "1980"},
  {"image": "assets/galerie/cahier-24.jpg", "vignette": "assets/galerie/v-cahier-24.jpg", "legende": "Ferme « Vecchio », lieu-dit Le Bout-du-Monde à Vessy", "legende_en": "The “Vecchio” farm, at the place called Le Bout-du-Monde, Vessy", "annee": ""},
  {"image": "assets/galerie/cahier-25.jpg", "vignette": "assets/galerie/v-cahier-25.jpg", "legende": "Au bureau à la Représentation Permanente de la CEE à Genève", "legende_en": "At his desk at the EEC Permanent Delegation in Geneva", "annee": "vers 1981"},
  {"image": "assets/galerie/cahier-26.jpg", "vignette": "assets/galerie/v-cahier-26.jpg", "legende": "Photo dédicacée par Etienne Davignon en reconnaissance de « l’aventure textile »", "legende_en": "Photo signed by Étienne Davignon in recognition of “the textile adventure”", "annee": "1985"},
  {"image": "assets/galerie/cahier-27.jpg", "vignette": "assets/galerie/v-cahier-27.jpg", "legende": "Parents de Paul en France", "legende_en": "Paul's parents in France", "annee": ""},
  {"image": "assets/galerie/cahier-28.jpg", "vignette": "assets/galerie/v-cahier-28.jpg", "legende": "Photo de famille à Vessy", "legende_en": "Family photo at Vessy", "annee": "1988"},
  {"image": "assets/galerie/cahier-29.jpg", "vignette": "assets/galerie/v-cahier-29.jpg", "legende": "Centre William-Rappard, siège de l’OMC à Genève", "legende_en": "Centre William Rappard, WTO headquarters in Geneva", "annee": ""},
  {"image": "assets/galerie/cahier-30.jpg", "vignette": "assets/galerie/v-cahier-30.jpg", "legende": "Brigitte et Arthur Dunkel Directeur Général du GATT", "legende_en": "Brigitte with Arthur Dunkel, Director-General of the GATT", "annee": ""},
  {"image": "assets/galerie/cahier-31.jpg", "vignette": "assets/galerie/v-cahier-31.jpg", "legende": "L’équipe de négociation de Trân de gauche à droite Karl Falkenberg, Jean-Jacques Boufflet, Lars Berner, Helmut Stadler, Trân et John Beck", "legende_en": "Trân's negotiating team, from left to right: Karl Falkenberg, Jean-Jacques Boufflet, Lars Berner, Helmut Stadler, Trân and John Beck", "annee": ""},
  {"image": "assets/galerie/cahier-32.jpg", "vignette": "assets/galerie/v-cahier-32.jpg", "legende": "Peter Sutherland, Directeur Général du GATT en réunion dans la fameuse Green Room", "legende_en": "Peter Sutherland, Director-General of the GATT, meeting in the famous Green Room", "annee": ""},
  {"image": "assets/galerie/cahier-33.jpg", "vignette": "assets/galerie/v-cahier-33.jpg", "legende": "En session des Parties Contractantes au Centre International des Conférences de Genève (CICG)", "legende_en": "In session of the Contracting Parties at the Geneva International Conference Centre (CICG)", "annee": ""},
  {"image": "assets/galerie/cahier-34.jpg", "vignette": "assets/galerie/v-cahier-34.jpg", "legende": "En conférence", "legende_en": "At a conference", "annee": ""},
  {"image": "assets/galerie/cahier-35.jpg", "vignette": "assets/galerie/v-cahier-35.jpg", "legende": "Interviewé par un journaliste de Europe 1 lors des négociations de l’Uruguay Round", "legende_en": "Interviewed by a journalist from Europe 1 during the Uruguay Round negotiations", "annee": ""},
  {"image": "assets/galerie/cahier-36.jpg", "vignette": "assets/galerie/v-cahier-36.jpg", "legende": "À Vessy avec Kika de la Garza, membre du Congrès Démocrate des Etats-Unis et François Guillaume, Ministre français de l’Agriculture", "legende_en": "At Vessy with Kika de la Garza, Democratic member of the US Congress, and François Guillaume, French Minister of Agriculture", "annee": "1990"},
  {"image": "assets/galerie/cahier-37.jpg", "vignette": "assets/galerie/v-cahier-37.jpg", "legende": "Carla Anderson Hills, United States Trade Representative (USTR)", "legende_en": "Carla Anderson Hills, United States Trade Representative (USTR)", "annee": ""},
  {"image": "assets/galerie/cahier-38.jpg", "vignette": "assets/galerie/v-cahier-38.jpg", "legende": "Portrait de Paul Trân Van Thinh", "legende_en": "Portrait of Paul Trân Van Thinh", "annee": "", "credit": "© Organisation mondiale du commerce"},
  {"image": "assets/galerie/cahier-39.jpg", "vignette": "assets/galerie/v-cahier-39.jpg", "legende": "3 juillet 1992 – Remise de l’Ordre de la Légion d’Honneur et de Commandeur dans l’Ordre du Mérite Agricole à Paris", "legende_en": "3 July 1992 – Investiture as Knight of the Legion of Honour and Commander of the Order of Agricultural Merit, Paris", "annee": "1992"},
  {"image": "assets/galerie/cahier-40.jpg", "vignette": "assets/galerie/v-cahier-40.jpg", "legende": "Une des centaines interminables réunions durant l’Uruguay Round", "legende_en": "One of the hundreds of endless meetings of the Uruguay Round", "annee": "", "credit": "© Organisation mondiale du commerce"},
  {"image": "assets/galerie/cahier-41.jpg", "vignette": "assets/galerie/v-cahier-41.jpg", "legende": "Avec Peter Sutherland, dernier Directeur Général de l’OMC", "legende_en": "With Peter Sutherland, the last Director-General of the GATT", "annee": "1994"},
  {"image": "assets/galerie/cahier-42.jpg", "vignette": "assets/galerie/v-cahier-42.jpg", "legende": "11 février 1994 – Inauguration de la Salle Paul Trân dans les bureaux du Conseil de l’Union Européenne", "legende_en": "11 February 1994 – Opening of the Paul Trân Room in the offices of the Council of the European Union", "annee": "1994"},
  {"image": "assets/galerie/cahier-43.jpg", "vignette": "assets/galerie/v-cahier-43.jpg", "legende": "Mariage de Paul et Brigitte au « Moulin de Valaurie – le Colombier » dans la Drôme Provençale", "legende_en": "Wedding of Paul and Brigitte at the “Moulin de Valaurie – le Colombier”, Drôme Provençale", "annee": "2000"},
  {"image": "assets/galerie/cahier-44.jpg", "vignette": "assets/galerie/v-cahier-44.jpg", "legende": "15 décembre 1993 – Conclusion du Cycle de l’Uruguay dans le Centre International de Conférences à Genève", "legende_en": "15 December 1993 – Conclusion of the Uruguay Round at the Geneva International Conference Centre", "annee": "1993", "credit": "© Organisation mondiale du commerce"},
  {"image": "assets/galerie/cahier-45.jpg", "vignette": "assets/galerie/v-cahier-45.jpg", "legende": "20 novembre 2009 – Avec le Premier Ministre Wen Jiabao", "legende_en": "20 November 2009 – With Premier Wen Jiabao", "annee": "2009"},
  {"image": "assets/galerie/cahier-46.jpg", "vignette": "assets/galerie/v-cahier-46.jpg", "legende": "Avec Phan Van Dông Premier Ministre du Viêt Nam de 1954 à 1976 Palais Doumer à Hanoï", "legende_en": "With Phạm Văn Đồng, Prime Minister of Vietnam from 1954 to 1976, Doumer Palace, Hanoi", "annee": ""},
  {"image": "assets/galerie/cahier-47.jpg", "vignette": "assets/galerie/v-cahier-47.jpg", "legende": "Inauguration d'une vidéothèque à Saïgon", "legende_en": "Opening of a video library in Saigon", "annee": "1991"},
  {"image": "assets/galerie/cahier-48.jpg", "vignette": "assets/galerie/v-cahier-48.jpg", "legende": "A Hanoï avec le Général GIAP, vainqueur des Français à Diên Biên Phu en 1954", "legende_en": "In Hanoi with General Giap, victor over the French at Điện Biên Phủ in 1954", "annee": ""},
  {"image": "assets/galerie/cahier-49.jpg", "vignette": "assets/galerie/v-cahier-49.jpg", "legende": "Nông Duc Manh, Secrétaire Général du Parti Communiste Viêtnamien", "legende_en": "Nông Đức Mạnh, General Secretary of the Communist Party of Vietnam", "annee": "2000"},
  {"image": "assets/galerie/cahier-50.jpg", "vignette": "assets/galerie/v-cahier-50.jpg", "legende": "Réception d'adieux pour Arthur Dunkel en présence de B. K. Zutshi, Ambassadeur de l’Inde", "legende_en": "Farewell reception for Arthur Dunkel, with B. K. Zutshi, Ambassador of India", "annee": "1993", "credit": "© Organisation mondiale du commerce"},
  {"image": "assets/galerie/cahier-51.jpg", "vignette": "assets/galerie/v-cahier-51.jpg", "legende": "Signature à Marrakech de la création de l'OMC avec Peter Sutherland", "legende_en": "Signing in Marrakesh of the founding of the WTO, with Peter Sutherland", "annee": "1995", "credit": "© Organisation mondiale du commerce"},
  {"image": "assets/galerie/cahier-52.jpg", "vignette": "assets/galerie/v-cahier-52.jpg", "legende": "15 avril 1994 – Signature par Mickey Kantor, USTR américain, des accords de Marrakech instituant l'OMC", "legende_en": "15 April 1994 – Mickey Kantor, US Trade Representative, signs the Marrakesh Agreement establishing the WTO", "annee": "1994", "credit": "© Organisation mondiale du commerce"},
  {"image": "assets/galerie/cahier-53.jpg", "vignette": "assets/galerie/v-cahier-53.jpg", "legende": "Signature des accords de l'OMC à Marrakech en présence du Roi du Maroc Hassan II, lors d'une très froide soirée", "legende_en": "Signing of the WTO agreements in Marrakesh in the presence of King Hassan II of Morocco, on a very cold evening", "annee": "1994", "credit": "© Organisation mondiale du commerce"},
  {"image": "assets/galerie/cahier-54.jpg", "vignette": "assets/galerie/v-cahier-54.jpg", "legende": "Bill Clinton à la Maison Blanche juste après la signature par le Sénat américain des accords de l'OMC", "legende_en": "Bill Clinton at the White House just after the US Senate approved the WTO agreements", "annee": "1994"},
  {"image": "assets/galerie/cahier-55.jpg", "vignette": "assets/galerie/v-cahier-55.jpg", "legende": "Le Centre international de conférences de Genève (CICG)", "legende_en": "The Geneva International Conference Centre (CICG)", "annee": "", "credit": "© Organisation mondiale du commerce"},
  {"image": "assets/galerie/cahier-56.jpg", "vignette": "assets/galerie/v-cahier-56.jpg", "legende": "Ouverture du procès de José Bové à Millau", "legende_en": "Opening of José Bové's trial in Millau", "annee": "2000"},
  {"image": "assets/galerie/cahier-57.jpg", "vignette": "assets/galerie/v-cahier-57.jpg", "legende": "30 novembre 1999 – Démonstration monstre à Seattle des altermondialistes", "legende_en": "30 November 1999 – Huge alter-globalisation demonstration in Seattle", "annee": "1999"},
  {"image": "assets/galerie/cahier-58.jpg", "vignette": "assets/galerie/v-cahier-58.jpg", "legende": "« Le Moulin de Valaurie » dans la Drôme Provençale", "legende_en": "“Le Moulin de Valaurie”, Drôme Provençale", "annee": "1985-2001"},
  {"image": "assets/galerie/cahier-59.jpg", "vignette": "assets/galerie/v-cahier-59.jpg", "legende": "Avenue Lepoutre à Bruxelles", "legende_en": "Avenue Lepoutre, Brussels", "annee": "2004"},
  {"image": "assets/galerie/cahier-60.jpg", "vignette": "assets/galerie/v-cahier-60.jpg", "legende": "La famille Trân au complet. 92 années d’écart entre Thinh et ses deux petits-enfants.", "legende_en": "The whole Trân family. 92 years between Thinh and his two grandchildren.", "annee": "2021"},
  {"image": "assets/galerie/portrait-journal.jpg", "vignette": "assets/galerie/v-portrait-journal.jpg?v=2", "legende": "Portrait de Paul Trân Van Thinh", "legende_en": "Portrait of Paul Trân Van Thinh", "annee": ""},
  {"image": "assets/galerie/paul-brigitte-paris.jpg", "vignette": "assets/galerie/v-paul-brigitte-paris.jpg", "legende": "Brigitte et Thinh à Paris", "legende_en": "Brigitte and Thinh in Paris", "annee": "2024"}
];

/* Chapitres de l'accueil : la galerie est découpée en périodes de vie.
   photos : numéros des photos de GALERIE_FAMILLE (1 = cahier-01), dans l'ordre d'affichage.
   archives : articles et lettres. id = début des fichiers dans assets/archives/ (id-1.jpg, id-2.jpg…),
   pages = nombre de pages. { texte: "texte-histoire" } = texte affiché comme une feuille. */
const CHAPITRES = [
  { titre: "Cochinchine", titre_en: "Cochinchina", annees: "1929 – 1946",
    photos: [1, 2, 3, 4, 5, 6, 7, 8],
    archives: [
      { id: "guerilla", pages: 1, titre: "« Ex-Vietnamese Guerilla Is Now a Top Eurocrat »", source: "Far Eastern Economic Review", date: "11 novembre 1993" }
    ] },
  { titre: "La France", titre_en: "France", annees: "1946 – 1958",
    photos: [9, 10, 11, 12, 13, 14, 15],
    archives: [
      { id: "leenhardt", pages: 1, titre: "Lettre du pasteur Leenhardt, directeur du Collège Cévenol", titre_en: "Letter from Pastor Leenhardt, head of the Collège Cévenol", source: "", date: "1965" },
      { id: "sciencespo", pages: 3, titre: "Certificats de l'Institut d'études politiques de Paris", titre_en: "Certificates from the Paris Institute of Political Studies", source: "Sciences Po", date: "1954 – 1955" }
    ] },
  { titre: "Bruxelles", titre_en: "Brussels", annees: "1958 – 1979",
    photos: [16, 17, 18, 19, 20, 21],
    archives: [
      { id: "businessstandard", pages: 3, titre: "« Chance for textiles in GSP »", source: "Business Standard, Hong Kong", date: "3 avril 1976" },
      { id: "lacroix1977", pages: 1, titre: "« Tran Van Thinh : des accords cousus main »", titre_en: "« Tran Van Thinh : des accords cousus main » (Tailor-made agreements)", source: "La Croix", date: "16 décembre 1977" },
      { id: "lemonde1980", pages: 1, titre: "« M. Tran Van Thinh, champion de l'AMF »", titre_en: "« M. Tran Van Thinh, champion de l'AMF » (Champion of the Multifibre Arrangement)", source: "Le Monde", date: "2 septembre 1980" }
    ] },
  { titre: "Genève, GATT et OMC", titre_en: "Geneva, GATT and WTO", annees: "1979 – 1994",
    photos: [22, 23, 30, 24, 25, 26, 27, 28, 29, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40, 50, 44, 41, 42, 51, 52, 53, 54, 55],
    archives: [
      { id: "denman", pages: 1, titre: "Avec Roy Denman, et son mot sur la photo parue dans le New York Times", titre_en: "With Roy Denman, and his note on the photo published in the New York Times", source: "", date: "29 novembre 1982" },
      { id: "express1986", pages: 2, titre: "« Tran Van Thinh l'Européen »", titre_en: "« Tran Van Thinh l'Européen » (Tran Van Thinh the European)", source: "L'Express", date: "10 octobre 1986" },
      { id: "reforme", pages: 2, titre: "« Vers l'Europe de la seconde génération, celle de tous les citoyens »", titre_en: "« Vers l'Europe de la seconde génération… » (Towards a second-generation Europe, the Europe of all citizens)", source: "Réforme", date: "vers 1988" },
      { id: "lacroix-vifargent", pages: 1, titre: "« Paul Tran Van Thinh, vif-argent de l'Europe »", titre_en: "« Paul Tran Van Thinh, vif-argent de l'Europe » (Europe's quicksilver)", source: "La Croix", date: "vers 1988" },
      { id: "antirambo", pages: 1, titre: "« Paul Trân, l'anti-Rambo du commerce mondial »", titre_en: "« Paul Trân, l'anti-Rambo du commerce mondial » (The anti-Rambo of world trade)", source: "Interview", date: "" },
      { id: "delagarza", pages: 1, titre: "Lettre de Kika de la Garza, président de la commission de l'agriculture du Congrès américain", titre_en: "Letter from Kika de la Garza, Chairman of the US House Committee on Agriculture", source: "", date: "12 février 1990" },
      { id: "voyeur", pages: 2, titre: "« Voyeur, protestant, asiatique… et ambassadeur de la CEE au GATT »", titre_en: "« Voyeur, protestant, asiatique… » (Voyeur, Protestant, Asian… and EEC ambassador to the GATT)", source: "", date: "2 décembre 1990" },
      { id: "plaidoyer", pages: 2, titre: "« Plaidoyer pour un accord au GATT »", titre_en: "« Plaidoyer pour un accord au GATT » (A plea for a GATT agreement)", source: "Presse d'Eure-et-Loir", source_en: "Eure-et-Loir press", date: "31 janvier 1992" },
      { id: "legiondhonneur", pages: 4, titre: "Son discours pour la Légion d'honneur et le Mérite agricole", titre_en: "His speech for the Legion of Honour and the Order of Agricultural Merit", source: "", date: "3 juillet 1992" },
      { id: "tribunegeneve", pages: 1, titre: "« Rendons l'Europe aux citoyens », tribune de Paul", titre_en: "« Rendons l'Europe aux citoyens » (Give Europe back to its citizens), an op-ed by Paul", source: "Tribune de Genève", date: "2 octobre 1992" },
      { id: "expansion1993", pages: 2, titre: "« Une journée ordinaire de M. Tran »", titre_en: "« Une journée ordinaire de M. Tran » (An ordinary day for Mr Tran)", source: "L'Expansion", date: "décembre 1993" },
      { id: "barnier", pages: 1, titre: "Lettre de Michel Barnier, ministre de l'Environnement", titre_en: "Letter from Michel Barnier, French Minister of the Environment", source: "", date: "21 janvier 1994" },
      { id: "nihonkeizai", pages: 2, titre: "« Retirement of Veteran GATT Ambassador »", source: "Nihon Keizai Shimbun", date: "7 mars 1994" },
      { id: "monsieureurope", pages: 2, titre: "« Monsieur Europe quitte Genève »", titre_en: "« Monsieur Europe quitte Genève » (Mr Europe leaves Geneva)", source: "Courrier du personnel", source_en: "Staff newsletter", date: "1994" },
      { lien: "https://wtocreation.org", jalon: "Création de l'OMC", jalon_en: "Creation of the WTO", titre: "La création de l'OMC : le récit de ceux qui l'ont négociée", titre_en: "The creation of the WTO, told by those who negotiated it", source: "wtocreation.org", date: "15 avril 1994" },
      { id: "delors", pages: 1, titre: "Titre de Directeur général honoraire, signé Jacques Delors", titre_en: "Title of Honorary Director-General, signed by Jacques Delors", source: "Commission européenne", source_en: "European Commission", date: "8 juin 1994" },
      { id: "sutherland", pages: 1, titre: "« A true architect of the Uruguay Round » : dédicace de Peter Sutherland", titre_en: "“A true architect of the Uruguay Round”: dedication from Peter Sutherland", source: "", date: "3 novembre 1994" }
    ] },
  { titre: "L'après, sa famille et ses rêves d'Humaniste", titre_en: "Afterwards: his family and his humanist dreams",
    lieux: "Genève, Bruxelles, Paris", lieux_en: "Geneva, Brussels, Paris", annees: "1994 – 2026",
    photos: [43, 59, 62, 60, 61, 47, 46, 48, 57, 49, 56, 58, 45],
    archives: [
      { id: "presse-vietnam", pages: 1, titre: "« Một bầu tâm sự nóng hổi »", titre_en: "« Một bầu tâm sự nóng hổi » (A heartfelt conversation)", source: "Thời báo Kinh tế Việt Nam", date: "septembre 1994" },
      { id: "ambassadorsjourney", pages: 1, titre: "« Ambassador's journey »", source: "Vietnam Investment Review", date: "novembre 1995" },
      { id: "tendances1999", pages: 2, titre: "« Van-Thinh Trân, la voix surprenante du sage »", titre_en: "« Van-Thinh Trân, la voix surprenante du sage » (The surprising voice of a wise man)", source: "Tendances", date: "16 décembre 1999" },
      { id: "chirac", pages: 1, titre: "« Cher Ami » : lettre de Jacques Chirac, son condisciple à Sciences Po", titre_en: "“Cher Ami” (Dear Friend): letter from Jacques Chirac, his fellow student at Sciences Po", source: "Le Président de la République", source_en: "The President of the Republic", date: "19 juin 2003" },
      { texte: "texte-histoire", titre: "« L'histoire d'une vie », son texte", titre_en: "“The story of a life”, his own text", source: "Hanoï", source_en: "Hanoi", date: "septembre 2013" },
      { id: "rocard", pages: 1, titre: "Invitation à l'Élysée pour la Grand-Croix de Michel Rocard", titre_en: "Invitation to the Élysée for Michel Rocard's Grand Cross", source: "", date: "9 octobre 2015" },
      { id: "livre", pages: 2, titre: "« Paul Trân, le prodigieux destin d'un maquisard de Cochinchine », par Louis Frère", titre_en: "« Paul Trân, le prodigieux destin d'un maquisard de Cochinchine » (The prodigious destiny of a Cochinchina resistance fighter), by Louis Frère", source: "Frères Édition", date: "2022" }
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
