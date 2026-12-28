/**
 * Les thèmes écrits pour Centom, par familles. Une ligne : titre | à 1 | à 100 | rayons de
 * mots de la réserve (facultatif). `@nom` désigne un groupe de rayons.
 *
 * Règles d'écriture : les deux bouts se comprennent sans le titre, un enfant ou un
 * grand-parent a quelque chose à dire au milieu, et aucun thème ne demande de classer des
 * gens par origine, corps, croyance ou argent.
 */
export interface Famille {
  id: string;
  nom: string;
  /** Une phrase pour savoir ce qu'on coche. */
  aide: string;
  /** Cochée d'office. */
  depart: boolean;
  lignes: string;
}

export const GROUPES: Readonly<Record<string, readonly string[]>> = {
  betes: ['animaux', 'marins', 'insectes', 'oiseaux', 'ferme', 'animaux-savane', 'animaux-foret', 'felins', 'primates'],
  manger: ['cuisine', 'desserts', 'fruits-legumes', 'fromages', 'cuisine-du-monde', 'street-food'],
  objets: ['objets', 'maison', 'ustensiles', 'bricolage'],
  dehors: ['lieux', 'nature', 'plage', 'montagne', 'monuments-du-monde'],
  legendes: ['contes', 'mythologie', 'halloween-monstres', 'magie-sorcellerie'],
  sports: ['sport', 'jeux-olympiques', 'sports-extremes', 'sports-de-glisse', 'sports-d-hiver'],
  jadis: ['moyen-age', 'pirates', 'prehistoire', 'far-west', 'annees-folles'],
  roule: ['transports', 'avions-aviation', 'bateaux-navires', 'trains-metro'],
};

export const FAMILLES: readonly Famille[] = [
  {
    id: 'betes',
    nom: 'Les bêtes',
    aide: 'Du hamster au requin.',
    depart: true,
    lignes: `
Animaux|le plus inoffensif|le plus dangereux|@betes
Animaux, au lit|je dors avec|je dors à l’hôtel|@betes
Animaux à croiser dans sa cuisine|même pas peur|je déménage|@betes
Animaux, à la course|le plus lent|le plus rapide|@betes
Animaux, sur la balance|le plus léger|le plus lourd|@betes
Animaux à porter dans ses bras|une seconde, tout doux|sans espoir|@betes
Animaux, pour garder la maison|il ouvre au voleur|le voleur s’excuse|@betes
Animaux de compagnie|aucun entretien|un travail à plein temps|animaux-compagnie races-de-chiens races-de-chats
Animaux, côté câlin|surtout pas|toute la journée|@betes
Animaux, leur cri|à peine un murmure|réveille tout le quartier|@betes
Animaux, leur odeur|sent la rose|vide une pièce|@betes
Animaux, pour s’y déguiser|en deux minutes|un an de couture|@betes
Bêtes au concours de beauté|lot de consolation|couronne et écharpe|@betes
Bêtes à l’école|au fond, près du radiateur|première de la classe|@betes
Bêtes à dresser|obéit au doigt et à l’œil|n’en fait qu’à sa tête|@betes
Bêtes invitées au mariage|se tient très bien|ruine la photo|@betes
Petites bêtes|adorable|je hurle|insectes papillons-coleopteres
Oiseaux|on l’entend à peine|un réveil sans pitié|oiseaux rapaces-oiseaux-monde oiseaux-de-france
Sous la mer|je nage avec|je sors de l’eau|marins fonds-marins requins-cetaces
À la ferme|ne demande rien|demande tout, tout le temps|ferme
Bêtes à prendre en photo|pose sans bouger|toujours floue|@betes
Bêtes, comme monture|trop petite pour moi|le rêve|@betes
Dinosaures et vieilles bêtes|je le caresse|je cours|dinosaures prehistoire
Animaux, pour un tour de magie|sort du chapeau tout seul|ne rentre pas dans le chapeau|@betes`,
  },
  {
    id: 'table',
    nom: 'À table',
    aide: 'Ce qui se mange, se boit, et se laisse.',
    depart: true,
    lignes: `
Plats|je le laisse au chien|je lèche l’assiette|@manger
Plats, à la cantine|tout le monde soupire|bagarre pour le rab|@manger
À cuisiner soi-même|un enfant y arrive|réservé aux grands chefs|@manger
À manger sans se tacher|chemise blanche, aucun risque|prévoir une bâche|@manger
À manger au petit-déjeuner|jamais de la vie|tous les matins|@manger
Desserts|une petite douceur|je roule jusqu’au canapé|desserts patisserie-boulangerie glaces-sorbets
Desserts|je passe mon tour|je mange la part des autres|desserts patisserie-boulangerie desserts-du-monde
Aliments, sur la langue|très doux|appelez les pompiers|cuisine epices-aromates cuisine-du-monde fruits-legumes
Aliments, au toucher|tout mou|on y laisse une dent|@manger
Aliments, au bruit|silencieux|on n’entend plus le film|@manger
Fruits et légumes|je triche pour l’éviter|j’en mangerais au goûter|fruits-legumes fruits-exotiques
Fromages, à l’odeur|passe inaperçu|dort sur le balcon|fromages fromages-du-monde
Boissons|même pas si j’ai très soif|j’en boirais un litre|boissons cafe-the sodas-boissons
Boissons|froid polaire|brûle la langue|boissons cafe-the
À mettre sur une pizza|une évidence|une déclaration de guerre|@manger
À emporter en pique-nique|parfait|quelle idée|@manger
À manger avec les doigts|c’est fait pour ça|vraiment pas|@manger
À partager au restaurant|sers-toi|touche et je mords|@manger
À manger au cinéma|discret|toute la salle se retourne|@manger
Ce qu’on trouve au fond du frigo|encore bon|il a commencé à parler|@manger
À offrir quand on est invité|un peu radin|on te réinvite à vie|cuisine desserts boissons chocolat-confiserie
Bonbons et goûters|je les donne|je les cache|bonbons-gouters chocolat-confiserie desserts
Sauces et condiments|une larme suffit|j’en mets partout|epices-aromates cuisine
Plats, en plein été|surtout pas|exactement ça|@manger
Ingrédients pour une potion|sirop pour la gorge|transforme en crapaud|epices-aromates fruits-legumes insectes jardin`,
  },
  {
    id: 'maison',
    nom: 'À la maison',
    aide: 'Objets, corvées et tiroirs.',
    depart: true,
    lignes: `
Objets de la maison|ne sert jamais|sert tous les jours|@objets
Objets, à la chute|rebondit gentiment|adieu pour toujours|@objets
Objets, à emprunter au voisin|sans même demander|il change de numéro|@objets
Objets, sur une île déserte|poids mort|me sauve la vie|@objets
Objets, au toucher|un nuage|une punition|@objets
Objets, à emballer en cadeau|trois plis et un ruban|une nuit entière|@objets
Objets, contre un zombie|je suis perdu|le zombie est perdu|@objets
Objets à retrouver dans son lit|pourquoi pas|comment est-ce possible|@objets
Objets à passer à l’aéroport|aucun problème|suivez-moi, monsieur|@objets
Objets pour faire de la musique|une vraie symphonie|un vacarme|ustensiles bricolage objets
Objets, à perdre|je ne m’en aperçois pas|je retourne la maison|@objets
Objets, chez nos arrière-grands-parents|chaque foyer en avait|ils crient au sorcier|@objets
Corvées|presque un plaisir|je fais semblant de dormir|maison ustensiles
Outils|confié à un enfant|confié à un professionnel|bricolage bricolage-outils jardin
Vêtements|pour traîner à la maison|pour épouser une reine|vetements mode-streetwear mode-haute-couture
Vêtements|en pleine canicule|sur la banquise|vetements mode-streetwear
Vêtements, un jour de pluie|bien vu|mauvaise idée|vetements mode-streetwear
Dans la poche d’un manteau|un classique|inexplicable|objets jouets bonbons-gouters
Appareils et machines|muet|le voisin frappe au mur|maison bricolage robots-machines
Au jardin|pousse tout seul|meurt si on le regarde|jardin fleurs-plantes jardinage-potager
Meubles à monter soi-même|dix minutes|il reste des vis et des larmes|maison design-mobilier
À mettre au lave-vaisselle|sans hésiter|catastrophe|@objets
Bruits de la maison, la nuit|berçant|je dors chez un ami|
Taches|l’eau suffit|on jette la nappe|cuisine boissons fruits-legumes
À garder pendant un déménagement|poubelle direct|dans mes bras, tout le trajet|@objets
Cachettes à cache-cache|on voit les pieds|encore introuvable|maison lieux jardin`,
  },
  {
    id: 'dehors',
    nom: 'Voyages et grand air',
    aide: 'Les vacances, la route, le temps qu’il fait.',
    depart: true,
    lignes: `
Endroits où passer ses vacances|remboursez-moi|je ne rentre plus|@dehors pays-villes
Endroits où passer la nuit|comme un bébé|les yeux grands ouverts|@dehors
Endroits, au calme|une mouche vole|on ne s’entend plus|@dehors
Endroits pour un premier rendez-vous|c’est non|c’est oui tout de suite|@dehors
Endroits où perdre un enfant|on le voit d’ici|on lance un avis|@dehors
Endroits à visiter en chaussettes|sans souci|très mauvaise idée|@dehors
Endroits du monde|la porte à côté|le bout du monde|pays-villes capitales-du-monde iles-archipels
Pour aller au travail|raisonnable|je me fais remarquer|@roule
Moyens de transport|escargot|fusée|@roule
Moyens de transport, le mal au cœur|estomac tranquille|un sac, vite|@roule
La météo|on déjeune dehors|on dort à la cave|meteo meteo-extreme
La météo, pour un mariage|merveilleux|on annule tout|meteo
Dans la valise|inutile|j’y retourne si je l’oublie|voyages-aeroports vetements plage objets
En camping|le grand confort|je rentre à pied|camping-randonnee nature insectes
À la plage|de quoi se plaint-on|on replie la serviette|plage marins
À la montagne|promenade digestive|faire son testament|montagne escalade-alpinisme
Souvenirs de vacances à rapporter|très bon goût|la honte sur l’étagère|objets plage pays-villes
Excuses pour rater un train|le contrôleur compatit|le contrôleur rit encore|
Compagnons de voyage|je change de wagon|on ne se quitte plus|contes animaux metiers super-heros-mascottes
Bruits de la nature|une sieste|un film d’horreur|nature meteo animaux
Paysages|une carte postale oubliée|un fond d’écran|nature montagne plage oceans-littoral
Attractions de fête foraine|pour les tout-petits|je signe une décharge|parcs-attractions
Plantes|on se roule dedans|on n’y touche pas|jardin plantes-etranges fleurs-des-champs arbres-forets
À trouver en creusant dans son jardin|banal|je préviens un musée|pierres-mineraux prehistoire objets
Villes et pays|froid|chaud|pays-villes capitales-du-monde poles-antarctique`,
  },
  {
    id: 'ecole',
    nom: 'École et métiers',
    aide: 'Du cahier oublié au métier de rêve.',
    depart: true,
    lignes: `
Métiers|je m’ennuie le premier jour|je ne prends plus de vacances|metiers
Métiers|aucun risque|assurance refusée|metiers
Métiers, en pyjama|personne ne remarque|renvoyé sur-le-champ|metiers
Métiers, chez les enfants|aucun n’en rêve|tous en rêvent|metiers
Métiers, au réveil|grasse matinée|debout avant le coq|metiers
Métiers, dans une île déserte|on s’en passe|le chef de l’île|metiers
Matières à l’école|je dors|je lève la main|ecole-bureau sciences sport culture
Excuses pour un devoir pas rendu|la maîtresse y croit|la maîtresse appelle les parents|
Fournitures|dort au fond du sac|indispensable|ecole-bureau fournitures-rentree
Bêtises à l’école|un sourire en coin|conseil de discipline|
Au bureau|passe inaperçu|convocation chez le patron|ecole-bureau informatique
Objets à poser sur son bureau|sérieux|très suspect|ecole-bureau jouets objets
Choses à apprendre|en une après-midi|toute une vie|loisirs sport instruments langues-ecritures
Sciences|expliqué à un enfant|personne n’a compris|sciences physique mathematiques
Inventions|on s’en serait passé|on n’y survivrait plus|inventions-inventeurs objets
Sorties scolaires|on apporte un livre|on en parle encore|lieux nature culture musees-du-monde
Retards|à peine une minute|tout le monde est rentré|
Mots d’excuse pour sécher le sport|le prof hausse un sourcil|le prof appelle l’ambulance|corps-sante
Cadeaux pour la maîtresse|une politesse|tentative de corruption|desserts jardin objets
Discours|on ne voit pas le temps passer|on compte les carreaux|
Ordinateurs et écrans|un enfant le répare|même l’expert pleure|informatique informatique-code applis-smartphones
Réunions|pliée en cinq minutes|on y est encore|ecole-bureau
Chez le docteur|un pansement et c’est fini|je m’évanouis|corps-sante medecine-hopital`,
  },
  {
    id: 'ecrans',
    nom: 'Écrans, livres et musique',
    aide: 'Films, chansons, séries et jeux.',
    depart: true,
    lignes: `
Films et séries|le pire|le meilleur|cinema films-cultes-francais disney-classiques pixar series-netflix
Films|une sieste|des cauchemars une semaine|cinema halloween-monstres disney-classiques
Films, côté mouchoirs|pas une larme|toute la boîte|disney-classiques pixar cinema
Films à regarder avec ses grands-parents|bonne idée|je change de pièce|cinema films-cultes-francais
Dessins animés|je zappe|je connais les répliques|dessins-animes-enfance disney-classiques pixar
Personnages de dessins animés|je l’éviterais|mon meilleur ami|disney-classiques pixar dessins-animes-enfance
Personnages, comme colocataire|je repars le soir même|bail à vie|disney-classiques super-heros-mascottes contes
Méchants|un petit coquin|le mal absolu|disney-classiques contes mythologie
Instruments|un enfant s’en sort en une heure|dix ans de larmes|instruments
Instruments, chez le voisin du dessus|avec plaisir|je porte plainte|instruments
Instruments, à transporter|dans la poche|un camion|instruments
Musique|pour s’endormir|pour casser le plancher|musique-danse danses instruments
Danses|je peux le faire assis|trois jours de courbatures|danses musique-danse
Chansons à chanter sous la douche|je murmure|l’immeuble en profite|comptines-enfance chansons-disney chanson-francaise
Chansons au karaoké|la salle se vide|la salle se lève|chanson-francaise chansons-disney tubes-annees-2000
Livres|je m’en sers de cale|je le relis chaque année|litterature-jeunesse litterature-francaise contes
Jeux de société|on se réconcilie|on ne se parle plus|jeux jeux-de-societe
Jeux de société, à expliquer|deux phrases|il faut un tableau|jeux jeux-de-societe
Jeux vidéo|détente|la manette vole|consoles-retro jeux-mobiles super-mario
Super-pouvoirs|franchement inutile|le monde à mes pieds|
Super-pouvoirs, pour faire les courses|aucun intérêt|je gagne une heure|
Gadgets d’agent secret|fait rire l’ennemi|sauve la mission|objets objets-connectes ustensiles
Messages d’absence sur un répondeur|très professionnel|qui a enregistré ça|
Mèmes et internet|mamie comprend|personne ne comprend|memes emojis`,
  },
  {
    id: 'fete',
    nom: 'Fêtes et loisirs',
    aide: 'Cadeaux, sport, anniversaires.',
    depart: true,
    lignes: `
Cadeaux d’anniversaire|merci, il ne fallait pas|je pleure de joie|jouets loisirs objets vetements
Cadeaux pour un bébé|parfait|quelle idée, vraiment|jouets objets vetements bricolage
Cadeaux de Noël|revendu le lendemain|gardé toute la vie|noel jouets objets
Déguisements|on ne me reconnaît pas|je suis venu comme d’habitude|contes metiers halloween-monstres animaux
Déguisements|deux minutes chrono|un mois de travail|contes metiers halloween-monstres
Sports|je le fais assis|j’appelle un médecin|@sports
Sports, à regarder à la télé|une excellente sieste|je casse le canapé|@sports
Sports, en costume cravate|élégant|adieu le costume|@sports
Sports, à inscrire aux Jeux olympiques|évident|le comité rit encore|sport loisirs jeux pelote-basque-sports-insolites
Loisirs|deux euros et c’est parti|je vends la voiture|loisirs sport loisirs-creatifs
Loisirs, un dimanche de pluie|pas possible|exactement ça|loisirs jeux loisirs-creatifs
Fêtes de l’année|un jour comme un autre|je l’attends dès janvier|fetes fetes-du-monde
À une fête d’anniversaire|sage|les voisins s’en souviennent|fetes fetes-soirees
Surprises|une petite attention|crise cardiaque|fetes animaux objets
Jouets|joue tout seul|toute la famille s’en mêle|jouets jeux
Jouets, pieds nus dans le noir|une caresse|un cri|jouets objets
Choses à collectionner|très chic|on s’inquiète pour toi|objets figurines-collection fromages insectes
Tours de magie|on voit la ficelle|on appelle un prêtre|magie-illusion
Choses à jongler|un débutant|un inconscient|fruits-legumes ustensiles bricolage
Au cirque|je peux le faire|jamais de la vie|cirque
Paris stupides|je relève tout de suite|même pas pour un million|
Activités entre amis|on regarde l’heure|on ne voit pas la nuit passer|loisirs jeux sport
Record du monde à tenter|avant le dîner|dix ans d’entraînement|loisirs sport cuisine
Feux d’artifice et bruits de fête|un pétillement|le chien est sous le lit|fetes instruments
Batailles|de polochons|je me rends tout de suite|fruits-legumes desserts ustensiles`,
  },
  {
    id: 'gens',
    nom: 'La vie de tous les jours',
    aide: 'Manies, petites hontes et grandes joies.',
    depart: true,
    lignes: `
Petits plaisirs de la vie|sympa|je ferme les yeux de bonheur|
Petits malheurs du quotidien|je hausse les épaules|la journée est fichue|
Mauvaises habitudes|adorable|insupportable|
Choses qu’on fait en cachette|tout le monde le fait|je nierai toujours|
Mensonges|tout petit, tout blanc|le nez touche le mur|
Excuses pour arriver en retard|on y croit|personne n’y croit|
Raisons de se lever le matin|je me recouche|je bondis|
Bonnes nouvelles|tiens, chouette|j’appelle toute la famille|
Mauvaises surprises|bof|je m’assois par terre|
Choses qu’on dit au chien|un ordre|une déclaration d’amour|
Compliments|poli|je rougis pendant une semaine|
Gros mots pour toute la famille|devant mamie|dans un coussin|
Émotions|à l’intérieur|toute la rue le sait|emotions
Choses à dire dans un ascenseur|normal|l’autre prend l’escalier|
Façons de dire bonjour|glacial|on se croit au bout du quai|
Rêves qu’on fait la nuit|ennuyeux|je l’écris au réveil|reves-sommeil contes animaux
Choses à faire avant de dormir|le sommeil vient|nuit blanche|loisirs boissons
Voisins|un bonjour discret|je connais ses chansons|metiers instruments ferme
Cadeaux à refuser poliment|merci mille fois|je crois que je suis allergique|objets animaux vetements
Situations gênantes|un petit toussotement|je change de pays|
Manies|personne ne voit|toute la famille en parle|
Choses qu’on remet à demain|fait dans l’heure|fait l’année prochaine|
Choses à perdre|bon débarras|je n’en dors plus|objets
Phrases de parents|jamais entendue|tous les jours|
Promesses de début d’année|tenue|oubliée le lendemain|loisirs sport
Choses qui font rire|un sourire|j’en ai mal au ventre|
Choses qui énervent|je respire|je crie dans la forêt|
Efforts|sans lever le petit doigt|trois jours au lit|loisirs sport`,
  },
  {
    id: 'legendes',
    nom: 'Monstres, contes et magie',
    aide: 'Le dragon, la fée, et ce qu’il y a sous le lit.',
    depart: true,
    lignes: `
Monstres|je l’adopte|je déménage|halloween-monstres mythologie contes
Monstres, au baby-sitting|excellente référence|plus jamais|halloween-monstres mythologie contes
Personnages de contes|je lui prête ma voiture|je change la serrure|contes andersen-grimm
Personnages de contes, au restaurant|bonnes manières|on nous demande de partir|contes andersen-grimm
Créatures, comme chef|démission|on irait au bout du monde|@legendes
Pouvoirs de sorcier|pour amuser la galerie|interdit par le ministère|magie-sorcellerie
Objets magiques|un porte-clés|plie le monde en deux|magie-sorcellerie contes mythologie
Malédictions|un peu agaçant|sur mille générations|
Vœux à un génie|petit joueur|le génie demande une pause|
Choses sous le lit|un mouton de poussière|je dors debout|halloween-monstres insectes jouets
Déguisements d’Halloween|on me donne un bonbon|on me donne tous les bonbons|halloween-monstres
Maisons hantées|une porte grince|même le fantôme est parti|halloween-monstres maison
Armes contre un dragon|il éclate de rire|il se rend|moyen-age ustensiles bricolage
Dieux et héros|on l’a oublié|on lui bâtit un temple|mythologie dieux-grecs mythologie-nordique
Ingrédients de sorcière|vendu au marché|vendu sous le manteau|insectes jardin epices-aromates halloween-monstres
Au château|je balaie|je règne|moyen-age chevaliers-chateaux
Quêtes|avant le goûter|toute une trilogie|
Sorts ratés|personne n’a vu|le chat parle encore|animaux objets
Extraterrestres|il demande son chemin|il demande la planète|espace
Dans l’espace|la banlieue de la Terre|plus personne ne répond|espace astronomie
Prophéties|il pleuvra peut-être|fin du monde mardi|
Porte-bonheur|un gadget|je ne sors plus sans|superstitions objets
Trésors|de quoi acheter du pain|de quoi acheter une île|pirates pierres-mineraux`,
  },
  {
    id: 'jadis',
    nom: 'Autrefois et plus tard',
    aide: 'Le Moyen Âge, les pirates, l’an prochain.',
    depart: true,
    lignes: `
Époques où vivre|une minute suffit|je n’en reviens pas|@jadis
Au Moyen Âge|une journée tranquille|on allume le bûcher|moyen-age
Chez les pirates|mousse|terreur des mers|pirates
Au Far West|personne ne lève la tête|le pianiste s’arrête|far-west
À la préhistoire|la caverne applaudit|la caverne fuit|prehistoire dinosaures
Objets à montrer à un homme des cavernes|il s’en sert aussitôt|il fonde une religion|objets informatique bricolage
Objets du passé|encore chez mamie|au musée, sous verre|consoles-retro nostalgie-annees-90 objets
Objets à emporter dans le passé|inutile|je deviens roi|objets informatique bricolage
Inventions du futur|la semaine prochaine|dans mille ans|robots-machines espace
Souvenirs d’enfance|un petit sourire|la larme à l’œil|jouets jeux nostalgie-annees-90 bonbons-gouters
Choses à mettre dans une capsule temporelle|ils la rebouchent|ils ouvrent un musée|objets jouets informatique
Chevaliers|le palefrenier|la légende|moyen-age legendes-arthuriennes
Châteaux et palais|on y a froid|on s’y perd de bonheur|monuments-du-monde chevaliers-chateaux
Ce qu’on fera quand on sera vieux|comme aujourd’hui|une révolution|loisirs sport
Nouvelles à crier sur la place du village|on hausse les épaules|on sonne les cloches|
Habits d’autrefois|je le mettrais demain|une torture|vetements moyen-age annees-folles
Punitions d’autrefois|on en rit|on obéit|
Voyages dans le temps|cinq minutes en arrière|jusqu’au premier dinosaure|@jadis
Grandes traversées|on est rentrés dîner|on raconte ça cent ans|grandes-explorations bateaux-navires
Rois et reines, leur caprice|un oreiller de plus|un deuxième Versailles|`,
  },
  {
    id: 'sensations',
    nom: 'À vue de nez',
    aide: 'Le bruit, la taille, l’odeur, le poids.',
    depart: true,
    lignes: `
Bruits|on tend l’oreille|on se bouche les oreilles|instruments animaux transports bricolage
Odeurs|j’en ferais un parfum|j’ouvre toutes les fenêtres|cuisine fromages jardin animaux
Tailles|dans une poche|vu depuis la Lune|animaux objets nature lieux
Poids|une plume|il faut une grue|animaux objets transports instruments
Vitesses|on s’ennuie|on n’a rien vu|transports animaux sport
Températures|on claque des dents|on fond|meteo nature cuisine boissons
Prix|une pièce au fond de la poche|toute une vie d’économies|objets transports vetements cuisine
Solidité|un souffle suffit|indestructible|objets nature bricolage
Couleurs et choses colorées|un matin de brume|ça pique les yeux|fruits-legumes oiseaux jardin vetements
Choses rondes|à peu près|parfaitement|fruits-legumes objets jouets
Choses douces|du papier de verre|un chaton|animaux vetements maison
Choses qui collent|ça glisse|soudé à vie|desserts cuisine bricolage
Choses qui brillent|terne|lunettes de soleil obligatoires|objets nature espace fetes
Durées|un clin d’œil|une éternité|loisirs nature
Choses rares|à tous les coins de rue|une seule au monde|objets animaux nature
Choses fragiles|on peut marcher dessus|on n’ose pas respirer|objets ustensiles nature
Choses propres|à désinfecter|on mangerait dessus|maison lieux ustensiles
Choses hautes|une marche|il faut de l’oxygène|lieux nature monuments-du-monde
Choses profondes|une flaque|sans fond|nature marins grottes-speleologie
Choses piquantes|du coton|aïe|jardin animaux bricolage plantes-etranges
Choses mouillées|sec comme un biscuit|il faut essorer|nature meteo plage maison
Choses électriques|une pile|toute une centrale|maison bricolage robots-machines transports`,
  },
  {
    id: 'absurde',
    nom: 'Franchement absurde',
    aide: 'Pour les tables qui n’ont peur de rien.',
    depart: true,
    lignes: `
Choses à mettre dans une fusée|indispensable|qui a mis ça là|@objets animaux
Choses à lancer depuis un toit|on aurait à peine peur|la rue est évacuée|@objets
Animaux au volant|conduite souple|permis retiré|@betes
Animaux, comme président|on démissionne|réélu à vie|@betes
Animaux, au téléphone|bonne conversation|il a raccroché|@betes
Objets, comme oreiller|une nuit parfaite|réveil en minerve|@objets
Objets, comme chapeau|très élégant|je sors par derrière|ustensiles objets maison
Objets, comme parapluie|bien au sec|trempé|ustensiles objets maison
Choses à dire à un ours|il s’assoit|il s’énerve|
Prénoms pour un poisson rouge|classique|le poisson porte plainte|cuisine objets metiers
Choses à servir au roi|une médaille|le donjon|cuisine desserts insectes fruits-legumes
Façons d’entrer dans une pièce|par la porte|par le plafond|transports danses animaux
Façons de traverser une rivière|sans se mouiller|on a retrouvé une chaussure|transports animaux loisirs
Façons de quitter une fête|un au revoir discret|on en parle encore|transports danses
Raisons d’appeler les pompiers|ils soupirent|toute la caserne arrive|
Choses à trouver dans une soupe|c’est la recette|j’appelle le patron|cuisine objets insectes
Choses à voler dans un musée|personne ne remarque|mon visage est partout|culture objets egypte-ancienne
Sports à inventer|déjà olympique|interdit dans tous les pays|animaux objets ustensiles
Partenaires pour un braquage|parle à la police|un génie du crime|contes animaux metiers
Choses à faire tomber en public|je ramasse|je pars sans ramasser|objets cuisine vetements
Métiers pour un chat|embauché|renvoyé avant midi|metiers
Métiers pour un éléphant|né pour ça|tout est cassé|metiers
Choses à cacher sous un chapeau|ni vu ni connu|le chapeau bouge|fruits-legumes oiseaux objets
Choses à épouser|jamais|dites oui tout de suite|desserts objets contes
Armes pour une bataille de cuisine|les autres rient|les autres fuient|ustensiles cuisine
Choses à gonfler à l’hélium|un ballon|tout l’immeuble s’envole|animaux objets transports
Phrases à tatouer|un poème|un vrai regret|
Bruitages à faire avec la bouche|facile|je crache partout|animaux transports instruments`,
  },
  {
    id: 'petits',
    nom: 'Pour les plus jeunes',
    aide: 'Dès qu’on sait compter jusqu’à cent.',
    depart: true,
    lignes: `
Les animaux|tout petit|énorme|@betes
Les animaux|gentil|qui fait peur|@betes
Ce qu’on mange|beurk|miam|cuisine desserts fruits-legumes
Les jouets|bof|mon préféré|jouets jeux
Ce qui fait du bruit|chut|boum|instruments transports animaux meteo
Ce qui vole|tout bas|tout là-haut|oiseaux insectes espace avions-aviation
Ce qui roule|trottinette de poupée|camion géant|transports voitures
Ce qui est froid|tiède|glacé|meteo montagne glaces-sorbets
Les bêtises|une toute petite|une énorme|
Les bobos|un bisou et c’est fini|à l’hôpital|corps-sante
Les monstres|il fait rire|je me cache|halloween-monstres contes
Les maisons|une niche|un palais|lieux
Ce qu’on fait à la récré|calme|on court partout|jeux loisirs sport
Les habits|pyjama|tenue de fête|vetements
Ce qui sent bon|pouah|encore|cuisine jardin desserts
La mer|un petit poisson|une baleine|marins
Les héros|pas très fort|le plus fort|contes disney-classiques super-heros-mascottes
Ce qui se casse|jamais|tout de suite|objets ustensiles jouets
Les outils|pour jouer|attention les doigts|bricolage
Les légumes|je le cache dans ma serviette|j’en veux encore|fruits-legumes`,
  },
  {
    id: 'piquant',
    nom: 'Le rayon piquant',
    aide: 'Entre adultes : amour, soirées et mauvaise foi.',
    depart: false,
    lignes: `
Phrases de drague|je souris|j’appelle la sécurité|
Premiers rendez-vous|on se revoit|je sors par la fenêtre|lieux loisirs
Premiers rendez-vous, au menu|très bon choix|personne n’embrasse après ça|cuisine fromages street-food
Raisons de rompre|on peut en parler|la valise est déjà prête|
Messages à ne pas envoyer après minuit|un simple coucou|je change de numéro|
Choses à découvrir chez une conquête|bon goût|je remets mes chaussures|objets halloween-monstres insectes jouets
Tenues pour dormir à deux|glacial|torride|vetements
Endroits pour s’embrasser|très sage|on nous a filmés|lieux transports nature
Mensonges de couple|par gentillesse|avocat|
Secrets de famille|un secret de cuisine|le repas de Noël est annulé|
Au dîner avec la belle-famille|je marque des points|on ne m’invite plus|cuisine metiers loisirs
Surnoms amoureux|mignon|on se sépare|animaux desserts fruits-legumes
Choses à dire à son ex|poli|appelle mon avocat|
Choses à faire en télétravail|tout à fait professionnel|surtout, coupe la caméra|loisirs maison
Raisons de se faire renvoyer|une petite erreur|une légende dans la profession|
Pots de départ|un discours et des chips|les ressources humaines enquêtent|fetes-soirees
Lendemains de fête|frais comme un gardon|qui sont ces gens|fetes-soirees
Danses en boîte de nuit|discret|la piste se vide|danses animaux
Photos à ne pas laisser traîner|un peu gênante|je quitte le pays|
Cadeaux de Saint-Valentin|l’amour fou|le canapé pour un mois|objets ustensiles bricolage desserts
Discours de témoin de mariage|on verse une larme|le divorce est prononcé|
Notes de frais|ça passe|ça passe au tribunal|cuisine loisirs transports
Atouts de séduction|un détail|irrésistible|metiers instruments danses
Bruits au lit|un petit ronflement|le voisin applaudit|animaux instruments
Mauvaise foi|un petit oubli|il faudrait un trophée|
Achats qu’on cache à l’autre|quelques pièces|on mange des pâtes trois mois|vetements bricolage-outils jouets
Talents inavouables|on le raconte à table|on l’emporte dans la tombe|
Péchés mignons|un carré de chocolat|je préfère ne rien dire|desserts fromages loisirs`,
  },
];

/**
 * Les univers : chaque thème de la réserve d'Undertom (One Piece, le rugby, les volcans…)
 * devient un thème de jeu, avec un de ces couples de bouts. `personnes` : quand le rayon
 * parle de gens qui existent, on ne juge que ce qu'on en sait, jamais ce qu'ils valent.
 */
export const AXES = {
  univers: [
    ['vite oublié', 'inoubliable'],
    ['inutile dans la vraie vie', 'très utile dans la vraie vie'],
    ['je le laisse aux autres', 'je le veux chez moi'],
    ['discret', 'impressionnant'],
    ['tout le monde connaît', 'seuls les vrais connaissent'],
    ['un enfant le dessine', 'impossible à dessiner'],
    ['facile à mimer', 'impossible à mimer'],
  ],
  musique: [
    ['pour la sieste', 'pour casser le plancher'],
    ['inconnu à cette table', 'connu de toute la table'],
    ['je n’en sais pas un mot', 'je connais tout par cœur'],
    ['facile à fredonner', 'impossible à fredonner'],
  ],
  sport: [
    ['expliqué en deux mots', 'il faut un tableau'],
    ['inconnu à cette table', 'connu de toute la table'],
    ['facile à mimer', 'impossible à mimer'],
    ['on bâille', 'on saute au plafond'],
  ],
  personnes: [
    ['inconnu à cette table', 'connu de toute la table'],
    ['facile à imiter', 'impossible à imiter'],
    ['on n’en parle jamais', 'on en parle tout le temps'],
  ],
  savoir: [
    ['expliqué en deux mots', 'il faut toute une soirée'],
    ['tout le monde connaît', 'seuls les vrais connaissent'],
    ['un enfant le dessine', 'impossible à dessiner'],
    ['banal', 'incroyable mais vrai'],
  ],
  delices: [
    ['je le laisse aux autres', 'j’en reprends trois fois'],
    ['tout doux', 'il faut s’accrocher'],
    ['un enfant le prépare', 'réservé aux grands chefs'],
  ],
} as const satisfies Record<string, readonly (readonly [string, string])[]>;
